export type MaxVideoLengthPref = "under_10" | "10_to_20" | "any";

export interface VideoChapter {
  id: string;
  label: string;
  timestampSeconds: number;
  timestampFormatted: string;
  isSkipFluff?: boolean;
}

export type NoteBlock =
  | {
      type: "heading";
      text: string;
      timestamp?: string;
    }
  | {
      type: "bullet";
      term: string;
      definition: string;
      highYield?: boolean;
      isCoreDefinition?: boolean;
      timestamp?: string;
    }
  | {
      type: "formula";
      label: string;
      latex: string;
      explanation?: string;
      timestamp?: string;
    }
  | {
      type: "callout";
      title: string;
      text: string;
      variant: "exam-trap" | "tip";
      timestamp?: string;
    };

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface StudyTopic {
  id: string;
  moduleId: string;
  title: string;
  durationMinutes: number;
  videoDurationSeconds: number;
  isHighYield: boolean;
  completed: boolean;
  youtubeId: string;
  videoTitle: string;
  channelName: string;
  isOneShot: boolean;
  notesLoaded?: boolean;
  chapters: VideoChapter[];
  summaryLine: string;
  notes: NoteBlock[];
  quiz: QuizQuestion[];
}

export interface StudyModule {
  id: string;
  title: string;
  subtitle: string;
  topics: StudyTopic[];
}

export interface StudyPlan {
  id: string;
  subject: string;
  examTitle: string;
  createdAt: string;
  budgetMinutes: number;
  maxVideoLength: MaxVideoLengthPref;
  source?: "backend" | "local";
  modules: StudyModule[];
}

export interface GeneratePlanRequest {
  syllabusText: string;
  file?: File;
  fileName?: string;
  budgetMinutes: number;
  maxVideoLength: MaxVideoLengthPref;
}

export interface SummarizeVideoResponse {
  youtubeId: string;
  cached?: boolean;
  chapters: VideoChapter[];
  summaryLine: string;
  notes: NoteBlock[];
  quiz: QuizQuestion[];
}

export type MobileTab = "notes" | "syllabus" | "quiz";
