import {
  MaxVideoLengthPref,
  NoteBlock,
  QuizQuestion,
  StudyModule,
  StudyPlan,
  StudyTopic,
  SummarizeVideoResponse,
  VideoChapter,
} from "@/types/study";

const YOUTUBE_ID_RE = /^[A-Za-z0-9_-]{11}$/;
const FALLBACK_YOUTUBE_ID = "EGEwkad_llA";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asNonEmptyString(
  value: unknown,
  fallback: string,
  maxLen = 600
): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, maxLen) : fallback;
}

function asFiniteNumber(
  value: unknown,
  fallback: number,
  min: number,
  max: number
): number {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

export function sanitizeYoutubeId(value: unknown): string {
  if (typeof value === "string" && YOUTUBE_ID_RE.test(value.trim())) {
    return value.trim();
  }
  return FALLBACK_YOUTUBE_ID;
}

export function sanitizeChapters(raw: unknown): VideoChapter[] {
  if (!Array.isArray(raw)) return [];
  const out: VideoChapter[] = [];
  for (let i = 0; i < Math.min(raw.length, 12); i++) {
    const item = raw[i];
    if (!isRecord(item)) continue;
    const secs = asFiniteNumber(item.timestampSeconds, 0, 0, 36000);
    const mins = Math.floor(secs / 60);
    const remSecs = secs % 60;
    const fallbackFmt = `${String(mins).padStart(2, "0")}:${String(remSecs).padStart(2, "0")}`;
    out.push({
      id: asNonEmptyString(item.id, `ch-${i + 1}`, 48),
      label: asNonEmptyString(item.label, `Chapter ${i + 1}`, 140),
      timestampSeconds: secs,
      timestampFormatted: asNonEmptyString(item.timestampFormatted, fallbackFmt, 16),
      isSkipFluff: Boolean(item.isSkipFluff),
    });
  }
  return out;
}

export function sanitizeNotes(raw: unknown): NoteBlock[] {
  if (!Array.isArray(raw)) return [];
  const out: NoteBlock[] = [];
  for (const item of raw.slice(0, 24)) {
    if (!isRecord(item)) continue;
    const ts =
      typeof item.timestamp === "string" && item.timestamp.trim()
        ? item.timestamp.trim().slice(0, 16)
        : undefined;

    switch (item.type) {
      case "heading": {
        const text = asNonEmptyString(item.text, "", 220);
        if (text) {
          out.push({ type: "heading", text, ...(ts ? { timestamp: ts } : {}) });
        }
        break;
      }
      case "bullet": {
        const term = asNonEmptyString(item.term, "", 180);
        const definition = asNonEmptyString(item.definition, "", 900);
        if (term && definition) {
          out.push({
            type: "bullet",
            term,
            definition,
            highYield: Boolean(item.highYield),
            isCoreDefinition: Boolean(item.isCoreDefinition),
            ...(ts ? { timestamp: ts } : {}),
          });
        }
        break;
      }
      case "formula": {
        const label = asNonEmptyString(item.label, "", 180);
        const latex = asNonEmptyString(item.latex, "", 600);
        const explanation =
          typeof item.explanation === "string" && item.explanation.trim()
            ? item.explanation.trim().slice(0, 500)
            : undefined;
        if (label && latex) {
          out.push({
            type: "formula",
            label,
            latex,
            ...(explanation ? { explanation } : {}),
            ...(ts ? { timestamp: ts } : {}),
          });
        }
        break;
      }
      case "callout": {
        const title = asNonEmptyString(item.title, "", 180);
        const text = asNonEmptyString(item.text, "", 900);
        const variant = item.variant === "tip" ? "tip" : "exam-trap";
        if (title && text) {
          out.push({
            type: "callout",
            title,
            text,
            variant,
            ...(ts ? { timestamp: ts } : {}),
          });
        }
        break;
      }
      default:
        break;
    }
  }
  return out;
}

export function sanitizeQuiz(raw: unknown): QuizQuestion[] {
  if (!Array.isArray(raw)) return [];
  const out: QuizQuestion[] = [];
  for (let i = 0; i < Math.min(raw.length, 6); i++) {
    const item = raw[i];
    if (!isRecord(item) || !Array.isArray(item.options)) continue;
    const options = item.options
      .slice(0, 4)
      .map((opt) => (typeof opt === "string" ? opt.trim().slice(0, 260) : ""))
      .filter(Boolean);
    if (options.length < 2) continue;

    const question = asNonEmptyString(item.question, "", 420);
    if (!question) continue;

    const correctIndex = asFiniteNumber(item.correctIndex, 0, 0, options.length - 1);
    out.push({
      id: asNonEmptyString(item.id, `q-${i + 1}`, 48),
      question,
      options,
      correctIndex,
      explanation: asNonEmptyString(
        item.explanation,
        "Review the topic definition above.",
        650
      ),
    });
  }
  return out;
}

export function sanitizeSummarizeResponse(
  raw: unknown
): SummarizeVideoResponse | null {
  if (!isRecord(raw)) return null;
  const chapters = sanitizeChapters(raw.chapters);
  const notes = sanitizeNotes(raw.notes);
  const quiz = sanitizeQuiz(raw.quiz);
  const summaryLine = asNonEmptyString(raw.summaryLine, "", 350);

  if (chapters.length === 0 && notes.length === 0 && quiz.length === 0 && !summaryLine) {
    return null;
  }

  return {
    youtubeId: sanitizeYoutubeId(raw.youtubeId),
    cached: Boolean(raw.cached),
    chapters,
    summaryLine,
    notes,
    quiz,
  };
}

function sanitizeTopic(raw: unknown, moduleId: string, idx: number): StudyTopic | null {
  if (!isRecord(raw)) return null;
  const title = asNonEmptyString(raw.title, "", 180);
  if (!title) return null;

  const durationMinutes = asFiniteNumber(raw.durationMinutes, 12, 1, 180);
  const videoDurationSeconds = asFiniteNumber(
    raw.videoDurationSeconds,
    durationMinutes * 60,
    30,
    36000
  );

  return {
    id: asNonEmptyString(raw.id, `${moduleId}-topic-${idx + 1}`, 64),
    moduleId,
    title,
    durationMinutes,
    videoDurationSeconds,
    isHighYield: Boolean(raw.isHighYield),
    completed: Boolean(raw.completed),
    youtubeId: sanitizeYoutubeId(raw.youtubeId),
    videoTitle: asNonEmptyString(raw.videoTitle, title, 200),
    channelName: asNonEmptyString(raw.channelName, "YouTube Education", 100),
    isOneShot: Boolean(raw.isOneShot),
    notesLoaded: typeof raw.notesLoaded === "boolean" ? raw.notesLoaded : undefined,
    chapters: sanitizeChapters(raw.chapters),
    summaryLine: asNonEmptyString(raw.summaryLine, `Exam summary for ${title}.`, 350),
    notes: sanitizeNotes(raw.notes),
    quiz: sanitizeQuiz(raw.quiz),
  };
}

export function sanitizeStudyPlan(raw: unknown): StudyPlan | null {
  if (!isRecord(raw) || !Array.isArray(raw.modules)) return null;

  const modules: StudyModule[] = [];
  for (let mIdx = 0; mIdx < Math.min(raw.modules.length, 8); mIdx++) {
    const mod = raw.modules[mIdx];
    if (!isRecord(mod) || !Array.isArray(mod.topics)) continue;
    const modId = asNonEmptyString(mod.id, `mod-${mIdx + 1}`, 64);
    const topics: StudyTopic[] = [];
    for (let tIdx = 0; tIdx < Math.min(mod.topics.length, 8); tIdx++) {
      const topic = sanitizeTopic(mod.topics[tIdx], modId, tIdx);
      if (topic) topics.push(topic);
    }
    if (topics.length > 0) {
      modules.push({
        id: modId,
        title: asNonEmptyString(mod.title, `Module ${mIdx + 1}`, 140),
        subtitle: asNonEmptyString(mod.subtitle, "Exam syllabus module", 200),
        topics,
      });
    }
  }

  if (modules.length === 0) return null;

  const prefRaw = raw.maxVideoLength;
  const maxVideoLength: MaxVideoLengthPref =
    prefRaw === "under_10" || prefRaw === "10_to_20" || prefRaw === "any"
      ? prefRaw
      : "10_to_20";

  const subject = asNonEmptyString(raw.subject, "Exam Prep", 120);
  return {
    id: asNonEmptyString(raw.id, `plan-${Date.now()}`, 64),
    subject,
    examTitle: asNonEmptyString(raw.examTitle, `${subject} — Survival Plan`, 160),
    createdAt: asNonEmptyString(raw.createdAt, new Date().toISOString(), 64),
    budgetMinutes: asFiniteNumber(raw.budgetMinutes, 120, 30, 480),
    maxVideoLength,
    source: raw.source === "backend" || raw.source === "local" ? raw.source : undefined,
    modules,
  };
}
