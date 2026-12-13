import json
import os
import re
import time
from datetime import datetime, timezone
from typing import Any, Optional

import fitz  # PyMuPDF
import scrapetube
from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from google.genai import types
from pydantic import BaseModel, Field
from pymongo import MongoClient
from youtube_transcript_api import YouTubeTranscriptApi

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "").strip()
MONGODB_URI = os.getenv("MONGODB_URI", "").strip()
MONGODB_DB_NAME = os.getenv("MONGODB_DB_NAME", "cramdeck").strip()
RAW_ORIGINS = os.getenv(
    "FRONTEND_ORIGINS",
    "http://localhost:3000,http://localhost:3005,https://cramdeck.vercel.app,https://cramdeck-sleepysums-projects.vercel.app",
)
ALLOWED_ORIGINS = [o.strip() for o in RAW_ORIGINS.split(",") if o.strip()]

app = FastAPI(title="CramDeck API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Lazy clients
gemini_client = genai.Client(api_key=GEMINI_API_KEY) if GEMINI_API_KEY else None

mongo_collection = None
if MONGODB_URI:
    try:
        mongo_client = MongoClient(MONGODB_URI, serverSelectionTimeoutMS=4000)
        db = mongo_client[MONGODB_DB_NAME]
        mongo_collection = db["notes_cache"]
        mongo_collection.create_index("video_id", unique=True)
    except Exception:
        mongo_collection = None


class SummarizeVideoRequest(BaseModel):
    video_id: str = Field(..., min_length=5)
    topic_title: str = Field(..., min_length=1)
    subject: str = Field(default="Exam Prep")
    duration_minutes: int = Field(default=15, ge=1)


def parse_duration_seconds(duration_text: str) -> int:
    """Convert YouTube lengthText like '12:51' or '1:04:20' to seconds."""
    if not duration_text:
        return 600
    parts = [int(p) for p in duration_text.strip().split(":") if p.isdigit()]
    if len(parts) == 3:
        return parts[0] * 3600 + parts[1] * 60 + parts[2]
    if len(parts) == 2:
        return parts[0] * 60 + parts[1]
    if len(parts) == 1:
        return parts[0]
    return 600


def format_mm_ss(seconds: int) -> str:
    safe = max(0, int(seconds))
    hrs = safe // 3600
    mins = (safe % 3600) // 60
    secs = safe % 60
    if hrs > 0:
        return f"{hrs}:{mins:02d}:{secs:02d}"
    return f"{mins:02d}:{secs:02d}"


def extract_text_from_pdf(pdf_bytes: bytes) -> str:
    """Extract readable syllabus text from PDF using PyMuPDF (fitz)."""
    doc = fitz.open(stream=pdf_bytes, filetype="pdf")
    pages = []
    for page in doc:
        pages.append(page.get_text("text"))
    doc.close()
    return "\n".join(pages).strip()


def find_best_youtube_video(
    topic_title: str, subject: str, max_minutes: int
) -> dict[str, Any]:
    """Query scrapetube (zero-quota) for top educational video under max_minutes."""
    query = f"{subject} {topic_title} lecture explained"
    fallback = {
        "youtubeId": "EGEwkad_llA",
        "videoTitle": f"{topic_title} — Exam Lecture",
        "channelName": "YouTube Education",
        "videoDurationSeconds": min(max_minutes, 12) * 60,
        "durationMinutes": min(max_minutes, 12),
        "isOneShot": False,
    }

    try:
        results = scrapetube.get_search(query, limit=8)
        best_candidate = None
        for video in results:
            vid = video.get("videoId")
            if not vid:
                continue
            title_runs = video.get("title", {}).get("runs", [])
            v_title = title_runs[0].get("text", topic_title) if title_runs else topic_title
            owner_runs = video.get("ownerText", {}).get("runs", [])
            channel = owner_runs[0].get("text", "YouTube Educator") if owner_runs else "YouTube Educator"
            len_text = video.get("lengthText", {}).get("simpleText", "10:00")
            dur_secs = parse_duration_seconds(len_text)
            dur_mins = max(1, round(dur_secs / 60))

            candidate = {
                "youtubeId": vid,
                "videoTitle": v_title,
                "channelName": channel,
                "videoDurationSeconds": dur_secs,
                "durationMinutes": dur_mins,
                "isOneShot": bool(re.search(r"one\s*shot|crash|quick|summary", v_title, re.I)),
            }

            if best_candidate is None:
                best_candidate = candidate

            if dur_mins <= max_minutes:
                return candidate

        return best_candidate or fallback
    except Exception:
        return fallback


def parse_json_response(text: str) -> dict[str, Any]:
    clean = text.strip()
    if clean.startswith("```"):
        clean = re.sub(r"^```(?:json)?\s*|\s*```$", "", clean, flags=re.S)
    return json.loads(clean)


@app.get("/health")
def health_check() -> dict[str, Any]:
    return {
        "status": "ok",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "gemini_configured": bool(gemini_client),
        "mongo_connected": mongo_collection is not None,
    }


@app.post("/api/generate-plan")
async def generate_plan(
    syllabus_text: str = Form(""),
    budget_minutes: int = Form(120),
    max_video_length: str = Form("10_to_20"),
    file: Optional[UploadFile] = File(None),
) -> dict[str, Any]:
    if not gemini_client:
        raise HTTPException(
            status_code=503,
            detail="GEMINI_API_KEY is not configured on the FastAPI server.",
        )

    extracted_text = syllabus_text.strip()
    image_part = None

    if file is not None:
        raw_bytes = await file.read()
        fname = (file.filename or "").lower()
        ctype = (file.content_type or "").lower()

        if fname.endswith(".pdf") or "pdf" in ctype:
            pdf_text = extract_text_from_pdf(raw_bytes)
            extracted_text = f"{extracted_text}\n{pdf_text}".strip()
        elif ctype.startswith("image/"):
            image_part = types.Part.from_bytes(data=raw_bytes, mime_type=ctype)
        else:
            decoded = raw_bytes.decode("utf-8", errors="ignore").strip()
            extracted_text = f"{extracted_text}\n{decoded}".strip()

    if not extracted_text and image_part is None:
        raise HTTPException(status_code=400, detail="Provide syllabus text or upload a file.")

    max_len_cap = 9 if max_video_length == "under_10" else (18 if max_video_length == "10_to_20" else 35)

    prompt = f"""
You are an expert last-minute exam strategist.
Extract a structured study plan from the syllabus below for a student with {budget_minutes} total minutes left before the exam.
Return strictly valid JSON with this schema:
{{
  "subject": "Short Subject Name",
  "examTitle": "Subject — Last-Minute Survival Plan",
  "modules": [
    {{
      "title": "Module 1: ...",
      "subtitle": "Short focus summary",
      "topics": [
        {{
          "title": "Concise searchable topic title",
          "isHighYield": true,
          "allottedMinutes": 12,
          "summaryLine": "1-sentence exam takeaway"
        }}
      ]
    }}
  ]
}}
Rules:
- Keep 2 to 4 modules and 2 to 4 topics per module.
- Cap each topic's allottedMinutes at <= {max_len_cap} minutes and ensure high-yield topics fit inside {budget_minutes} minutes.
- Mark the highest exam-probability topics with isHighYield: true.

Syllabus content:
{extracted_text}
"""

    contents: list[Any] = [prompt]
    if image_part is not None:
        contents.append(image_part)

    response = gemini_client.models.generate_content(
        model="gemini-2.5-flash",
        contents=contents,
        config=types.GenerateContentConfig(response_mime_type="application/json"),
    )
    parsed = parse_json_response(response.text)

    subject = parsed.get("subject", "Exam Prep")
    modules_out = []

    for m_idx, mod in enumerate(parsed.get("modules", [])):
        mod_id = f"mod-{m_idx + 1}"
        topics_out = []
        for t_idx, topic in enumerate(mod.get("topics", [])):
            t_title = topic.get("title", f"Topic {t_idx + 1}")
            allotted = min(int(topic.get("allottedMinutes", 12)), max_len_cap)
            vid = find_best_youtube_video(t_title, subject, allotted)
            topic_id = f"topic-{m_idx + 1}-{t_idx + 1}"

            topics_out.append(
                {
                    "id": topic_id,
                    "moduleId": mod_id,
                    "title": t_title,
                    "durationMinutes": vid["durationMinutes"],
                    "videoDurationSeconds": vid["videoDurationSeconds"],
                    "isHighYield": bool(topic.get("isHighYield", True)),
                    "completed": False,
                    "youtubeId": vid["youtubeId"],
                    "videoTitle": vid["videoTitle"],
                    "channelName": vid["channelName"],
                    "isOneShot": vid["isOneShot"],
                    "notesLoaded": False,
                    "summaryLine": topic.get(
                        "summaryLine",
                        f"High-yield breakdown of {t_title}.",
                    ),
                    "chapters": [
                        {
                            "id": f"ch-{topic_id}-1",
                            "label": "Skip Intro: Core Concept",
                            "timestampSeconds": 45,
                            "timestampFormatted": "00:45",
                            "isSkipFluff": True,
                        }
                    ],
                    "notes": [
                        {
                            "type": "heading",
                            "text": f"1. {t_title}",
                            "timestamp": "00:45",
                        },
                        {
                            "type": "bullet",
                            "term": t_title,
                            "definition": topic.get(
                                "summaryLine",
                                "Click to load full transcript summary & exam notes.",
                            ),
                            "isCoreDefinition": True,
                            "highYield": bool(topic.get("isHighYield", True)),
                            "timestamp": "00:45",
                        },
                    ],
                    "quiz": [],
                }
            )

        if topics_out:
            modules_out.append(
                {
                    "id": mod_id,
                    "title": mod.get("title", f"Module {m_idx + 1}"),
                    "subtitle": mod.get("subtitle", "Exam syllabus module"),
                    "topics": topics_out,
                }
            )

    return {
        "id": f"plan-{int(time.time())}",
        "subject": subject,
        "examTitle": parsed.get("examTitle", f"{subject} — Survival Plan"),
        "createdAt": datetime.now(timezone.utc).isoformat(),
        "budgetMinutes": budget_minutes,
        "maxVideoLength": max_video_length,
        "modules": modules_out,
    }


@app.post("/api/summarize-video")
def summarize_video(req: SummarizeVideoRequest) -> dict[str, Any]:
    # Task 8: Check MongoDB Atlas cache by video_id first
    if mongo_collection is not None:
        cached = mongo_collection.find_one({"video_id": req.video_id}, {"_id": 0})
        if cached:
            return {
                "youtubeId": req.video_id,
                "cached": True,
                "chapters": cached.get("chapters", []),
                "summaryLine": cached.get("summaryLine", ""),
                "notes": cached.get("notes", []),
                "quiz": cached.get("quiz", []),
            }

    if not gemini_client:
        raise HTTPException(
            status_code=503,
            detail="GEMINI_API_KEY is not configured on the FastAPI server.",
        )

    # Task 7: Fetch captions via youtube-transcript-api
    transcript_lines: list[str] = []
    try:
        ytt_api = YouTubeTranscriptApi()
        fetched = ytt_api.fetch(req.video_id)
        for snippet in fetched[:280]:
            ts = format_mm_ss(int(snippet.start))
            transcript_lines.append(f"[{ts}] {snippet.text}")
    except Exception:
        transcript_lines = [
            f"[00:45] Topic focus: {req.topic_title} ({req.subject}). Captions unavailable; synthesize standard university exam notes."
        ]

    transcript_blob = "\n".join(transcript_lines)[:18000]

    prompt = f"""
You are an elite exam-prep note generator.
Create a concise, timestamped exam cheat sheet and 3 active-recall MCQs for:
Subject: {req.subject}
Topic: {req.topic_title}
Video duration: ~{req.duration_minutes} minutes

Transcript:
{transcript_blob}

Return strictly valid JSON with this schema:
{{
  "summaryLine": "One crisp 1-sentence exam takeaway",
  "chapters": [
    {{
      "id": "ch-1",
      "label": "Skip Fluff: Core Concept",
      "timestampSeconds": 45,
      "timestampFormatted": "00:45",
      "isSkipFluff": true
    }}
  ],
  "notes": [
    {{ "type": "heading", "text": "1. Core Concept", "timestamp": "00:45" }},
    {{ "type": "bullet", "term": "Key Term", "definition": "Concise exam definition", "highYield": true, "isCoreDefinition": true, "timestamp": "01:30" }},
    {{ "type": "formula", "label": "Key Formula", "latex": "A -> B", "explanation": "When to apply", "timestamp": "03:10" }},
    {{ "type": "callout", "title": "2 AM Exam Trap", "text": "Common pitfall to avoid", "variant": "exam-trap", "timestamp": "05:00" }}
  ],
  "quiz": [
    {{
      "id": "q-1",
      "question": "Exam question?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctIndex": 0,
      "explanation": "Why Option A is correct"
    }}
  ]
}}
Generate 3 to 5 chapters, 5 to 8 note blocks (at least 1 formula and 1 exam-trap callout), and exactly 3 MCQs.
"""

    response = gemini_client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt,
        config=types.GenerateContentConfig(response_mime_type="application/json"),
    )
    data = parse_json_response(response.text)

    payload = {
        "video_id": req.video_id,
        "topic_title": req.topic_title,
        "chapters": data.get("chapters", []),
        "summaryLine": data.get("summaryLine", f"Exam summary for {req.topic_title}"),
        "notes": data.get("notes", []),
        "quiz": data.get("quiz", []),
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }

    if mongo_collection is not None:
        try:
            mongo_collection.update_one(
                {"video_id": req.video_id},
                {"$set": payload},
                upsert=True,
            )
        except Exception:
            pass

    return {
        "youtubeId": req.video_id,
        "cached": False,
        "chapters": payload["chapters"],
        "summaryLine": payload["summaryLine"],
        "notes": payload["notes"],
        "quiz": payload["quiz"],
    }
