import {
  GeneratePlanRequest,
  StudyPlan,
  StudyTopic,
  SummarizeVideoResponse,
} from "@/types/study";
import { generateLocalStudyPlan } from "./syllabus-generator";

const FASTAPI_BASE_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");

/**
 * Calls POST /api/generate-plan on the FastAPI + Gemini backend when
 * NEXT_PUBLIC_API_URL is configured, falling back seamlessly to the local
 * syllabus parser when running standalone.
 */
export async function generateStudyPlan(
  request: GeneratePlanRequest
): Promise<{ plan: StudyPlan; source: "backend" | "local" }> {
  if (FASTAPI_BASE_URL) {
    try {
      const formData = new FormData();
      formData.append("syllabus_text", request.syllabusText);
      formData.append("budget_minutes", String(request.budgetMinutes));
      formData.append("max_video_length", request.maxVideoLength);
      if (request.file) {
        formData.append("file", request.file);
      }

      const response = await fetch(`${FASTAPI_BASE_URL}/api/generate-plan`, {
        method: "POST",
        body: formData,
      });

      if (response.ok) {
        const plan = (await response.json()) as StudyPlan;
        return { plan: { ...plan, source: "backend" }, source: "backend" };
      }
    } catch {
      // Fallback to local engine if backend is offline or unreachable
    }
  }

  await new Promise((resolve) => setTimeout(resolve, 650));
  const localPlan = generateLocalStudyPlan(request);
  return {
    plan: { ...localPlan, source: "local" },
    source: "local",
  };
}

/**
 * Calls POST /api/summarize-video to fetch cached (MongoDB Atlas) or freshly
 * Gemini-summarized notes, chapter jumps, formulas, and 3 MCQs for a video.
 */
export async function summarizeTopicVideo(
  topic: StudyTopic,
  subject: string
): Promise<SummarizeVideoResponse | null> {
  if (!FASTAPI_BASE_URL) {
    return null;
  }

  try {
    const response = await fetch(`${FASTAPI_BASE_URL}/api/summarize-video`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        video_id: topic.youtubeId,
        topic_title: topic.title,
        subject,
        duration_minutes: topic.durationMinutes,
      }),
    });

    if (!response.ok) return null;
    return (await response.json()) as SummarizeVideoResponse;
  } catch {
    return null;
  }
}
