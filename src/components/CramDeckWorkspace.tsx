"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import {
  BookOpen,
  Brain,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ListChecks,
  Sparkles,
  Zap,
} from "lucide-react";
import {
  MaxVideoLengthPref,
  MobileTab,
  StudyPlan,
  StudyTopic,
} from "@/types/study";
import { TopCommandBar } from "./TopCommandBar";
import { ModuleSidebar } from "./ModuleSidebar";
import { SeekRequest, VideoStage } from "./VideoStage";
import { CheatSheetPane } from "./CheatSheetPane";
import { QuickQuizSection } from "./QuickQuizSection";
import { SyllabusModal } from "./SyllabusModal";
import { SyllabusIntakeForm } from "./SyllabusIntakeForm";
import { summarizeTopicVideo } from "@/lib/api";
import { formatDurationMinutes } from "@/lib/time";
import { isReadableSyllabusLine } from "@/lib/pdf-extract";

const STORAGE_KEYS = {
  plan: "cramdeck_plan_v1",
  activeTopic: "cramdeck_active_topic_v1",
  countdown: "cramdeck_countdown_v1",
  timerRunning: "cramdeck_timer_running_v1",
} as const;

const emptySubscribe = () => () => {};

type ViewportMode = "desktop" | "tablet" | "mobile";

function subscribeViewport(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mqXl = window.matchMedia("(min-width: 1280px)");
  const mqLg = window.matchMedia("(min-width: 1024px)");
  mqXl.addEventListener("change", callback);
  mqLg.addEventListener("change", callback);
  return () => {
    mqXl.removeEventListener("change", callback);
    mqLg.removeEventListener("change", callback);
  };
}

function getViewportSnapshot(): ViewportMode {
  if (typeof window === "undefined") return "desktop";
  if (window.matchMedia("(min-width: 1280px)").matches) return "desktop";
  if (window.matchMedia("(min-width: 1024px)").matches) return "tablet";
  return "mobile";
}

function getServerViewportSnapshot(): ViewportMode {
  return "desktop";
}

function readStoredPlan(): StudyPlan | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.plan);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StudyPlan;
    if (!parsed?.modules?.length) return null;
    const allTopics = parsed.modules.flatMap((m) => m.topics);
    if (allTopics.length === 0) return null;
    const unreadable = allTopics.filter(
      (t) => !isReadableSyllabusLine(t.title)
    ).length;
    if (unreadable > allTopics.length / 2) {
      window.localStorage.removeItem(STORAGE_KEYS.plan);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function readStoredTopicId(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(STORAGE_KEYS.activeTopic) ?? "";
  } catch {
    return "";
  }
}

function readStoredCountdown(): number {
  if (typeof window === "undefined") return 7200;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.countdown);
    if (raw !== null) {
      const n = Number(raw);
      if (!Number.isNaN(n) && n >= 0) return n;
    }
    const plan = readStoredPlan();
    return (plan?.budgetMinutes ?? 120) * 60;
  } catch {
    return 7200;
  }
}

function readStoredTimerRunning(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.timerRunning);
    return raw === null ? true : raw === "true";
  } catch {
    return true;
  }
}

export function CramDeckWorkspace() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const viewportMode = useSyncExternalStore(
    subscribeViewport,
    getViewportSnapshot,
    getServerViewportSnapshot
  );

  const [plan, setPlan] = useState<StudyPlan | null>(() => readStoredPlan());
  const [activeTopicId, setActiveTopicId] = useState<string>(() =>
    readStoredTopicId()
  );
  const [countdownSeconds, setCountdownSeconds] = useState<number>(() =>
    readStoredCountdown()
  );
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(() =>
    readStoredTimerRunning()
  );
  const [panicMode, setPanicMode] = useState<boolean>(false);
  const [mobileTab, setMobileTab] = useState<MobileTab>("notes");
  const [isSyllabusModalOpen, setIsSyllabusModalOpen] = useState<boolean>(false);
  const [seekRequest, setSeekRequest] = useState<SeekRequest | null>(null);
  const [summarizingTopicId, setSummarizingTopicId] = useState<string | null>(
    null
  );

  useEffect(() => {
    if (!isClient) return;
    try {
      if (plan) {
        window.localStorage.setItem(STORAGE_KEYS.plan, JSON.stringify(plan));
      } else {
        window.localStorage.removeItem(STORAGE_KEYS.plan);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [isClient, plan]);

  useEffect(() => {
    if (!isClient) return;
    try {
      if (activeTopicId) {
        window.localStorage.setItem(STORAGE_KEYS.activeTopic, activeTopicId);
      }
    } catch {
      // Ignore storage errors
    }
  }, [isClient, activeTopicId]);

  useEffect(() => {
    if (!isClient) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.countdown,
        String(countdownSeconds)
      );
    } catch {
      // Ignore storage errors
    }
  }, [isClient, countdownSeconds]);

  useEffect(() => {
    if (!isClient) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.timerRunning,
        String(isTimerRunning)
      );
    } catch {
      // Ignore storage errors
    }
  }, [isClient, isTimerRunning]);

  useEffect(() => {
    if (!plan || !isTimerRunning) return;
    const interval = setInterval(() => {
      setCountdownSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [plan, isTimerRunning]);

  const flatTopics: StudyTopic[] = useMemo(
    () => (plan ? plan.modules.flatMap((m) => m.topics) : []),
    [plan]
  );

  const activeIndex = useMemo(() => {
    if (flatTopics.length === 0) return 0;
    const idx = flatTopics.findIndex((t) => t.id === activeTopicId);
    return idx >= 0 ? idx : 0;
  }, [flatTopics, activeTopicId]);

  const activeTopic = flatTopics[activeIndex];

  const totalPlanMinutes = useMemo(
    () => flatTopics.reduce((acc, t) => acc + t.durationMinutes, 0),
    [flatTopics]
  );

  const completedTopicsCount = useMemo(
    () => flatTopics.filter((t) => t.completed).length,
    [flatTopics]
  );

  const handleSelectBudget = (minutes: number) => {
    setPlan((prev) => (prev ? { ...prev, budgetMinutes: minutes } : prev));
    setCountdownSeconds(minutes * 60);
    setIsTimerRunning(true);
  };

  const handleToggleComplete = (topicId: string) => {
    setPlan((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        modules: prev.modules.map((mod) => ({
          ...mod,
          topics: mod.topics.map((t) =>
            t.id === topicId ? { ...t, completed: !t.completed } : t
          ),
        })),
      };
    });
  };

  const handleSelectTopic = useCallback(
    (topicId: string) => {
      setActiveTopicId(topicId);
      setSeekRequest(null);

      if (!plan) return;
      const target = plan.modules
        .flatMap((m) => m.topics)
        .find((t) => t.id === topicId);

      if (target && target.notesLoaded === false) {
        setSummarizingTopicId(topicId);
        void summarizeTopicVideo(target, plan.subject).then((summary) => {
          setSummarizingTopicId((curr) => (curr === topicId ? null : curr));
          if (!summary) {
            setPlan((prev) => {
              if (!prev) return prev;
              return {
                ...prev,
                modules: prev.modules.map((m) => ({
                  ...m,
                  topics: m.topics.map((t) =>
                    t.id === topicId ? { ...t, notesLoaded: true } : t
                  ),
                })),
              };
            });
            return;
          }

          setPlan((prev) => {
            if (!prev) return prev;
            return {
              ...prev,
              modules: prev.modules.map((m) => ({
                ...m,
                topics: m.topics.map((t) =>
                  t.id === topicId
                    ? {
                        ...t,
                        notesLoaded: true,
                        chapters: summary.chapters.length
                          ? summary.chapters
                          : t.chapters,
                        summaryLine: summary.summaryLine || t.summaryLine,
                        notes: summary.notes.length ? summary.notes : t.notes,
                        quiz: summary.quiz.length ? summary.quiz : t.quiz,
                      }
                    : t
                ),
              })),
            };
          });
        });
      }
    },
    [plan]
  );

  const handleSeek = useCallback((seconds: number) => {
    setSeekRequest((prev) => ({
      seconds,
      nonce: (prev?.nonce ?? 0) + 1,
    }));
  }, []);

  const handlePrevTopic = useCallback(() => {
    if (activeIndex > 0) {
      handleSelectTopic(flatTopics[activeIndex - 1].id);
    }
  }, [activeIndex, flatTopics, handleSelectTopic]);

  const handleNextTopic = useCallback(() => {
    if (activeIndex < flatTopics.length - 1) {
      handleSelectTopic(flatTopics[activeIndex + 1].id);
    }
  }, [activeIndex, flatTopics, handleSelectTopic]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT")
      ) {
        return;
      }
      if (e.key === "[") {
        handlePrevTopic();
      } else if (e.key === "]") {
        handleNextTopic();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handlePrevTopic, handleNextTopic]);

  const handlePlanGenerated = (newPlan: StudyPlan) => {
    setPlan(newPlan);
    setCountdownSeconds(newPlan.budgetMinutes * 60);
    setIsTimerRunning(true);
    setSeekRequest(null);
    const firstTopic = newPlan.modules[0]?.topics[0];
    if (firstTopic) {
      setActiveTopicId(firstTopic.id);
      if (firstTopic.notesLoaded === false) {
        setSummarizingTopicId(firstTopic.id);
        void summarizeTopicVideo(firstTopic, newPlan.subject).then((summary) => {
          setSummarizingTopicId(null);
          if (!summary) return;
          setPlan((prev) => {
            if (!prev) return prev;
            return {
              ...prev,
              modules: prev.modules.map((m) => ({
                ...m,
                topics: m.topics.map((t) =>
                  t.id === firstTopic.id
                    ? {
                        ...t,
                        notesLoaded: true,
                        chapters: summary.chapters.length
                          ? summary.chapters
                          : t.chapters,
                        summaryLine: summary.summaryLine || t.summaryLine,
                        notes: summary.notes.length ? summary.notes : t.notes,
                        quiz: summary.quiz.length ? summary.quiz : t.quiz,
                      }
                    : t
                ),
              })),
            };
          });
        });
      }
    }
    setMobileTab("notes");
  };

  if (!isClient) {
    return (
      <div className="min-h-screen bg-[#FAF7F6] flex items-center justify-center p-6">
        <div className="h-10 w-10 border-[1.5px] border-[#1F311E] bg-[#EFDCDC] animate-pulse" />
      </div>
    );
  }

  // Empty / Onboarding Entry State
  if (!plan || !activeTopic) {
    const defaultBudget = 120;
    const defaultMaxLen: MaxVideoLengthPref = "10_to_20";

    return (
      <div className="min-h-screen bg-[#FAF7F6] text-[#1F311E] flex flex-col">
        <header className="border-b-[1.5px] border-[#1F311E] bg-[#FAF7F6]">
          <div className="h-1 w-full inspo-gradient-bar" />
          <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center border-[1.5px] border-[#1F311E] bg-[#1F311E] text-[#FAF7F6]">
                <Zap className="h-4 w-4" strokeWidth={1.75} />
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-[17px] font-normal tracking-tight text-[#1F311E]">
                  cramdeck
                </span>
                <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#BF522A]">
                  Exam Sprint
                </span>
              </div>
            </div>

            <span className="border-[1.5px] border-[#1F311E] bg-[#E5E7E3] px-3 py-1 font-mono text-[11px] font-medium text-[#1F311E]">
              Zero-Cost Exam Planner
            </span>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 py-8 sm:px-6">
          <div className="mb-6 space-y-2 text-center sm:text-left">
            <div className="inline-flex items-center gap-1.5 border-[1.5px] border-[#1F311E] bg-[#EFDCDC] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#BF522A]">
              <Sparkles className="h-3.5 w-3.5" />
              Final-Night Exam Survival
            </div>
            <h1 className="text-3xl font-light tracking-tight text-[#1F311E] sm:text-4xl">
              turn your syllabus into a cram deck
            </h1>
            <p className="text-sm font-light text-[#1F311E]/80">
              Upload your syllabus PDF or paste modules, set how many hours you
              have left, and get timestamped YouTube lectures, cheat sheets, and
              active-recall MCQs.
            </p>
          </div>

          <div className="inspo-tile p-5 sm:p-6">
            <SyllabusIntakeForm
              initialBudgetMinutes={defaultBudget}
              initialMaxVideoLength={defaultMaxLen}
              onPlanGenerated={handlePlanGenerated}
              showDemoButton={true}
            />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F6] text-[#1F311E] flex flex-col">
      <TopCommandBar
        subject={plan.subject}
        budgetMinutes={plan.budgetMinutes}
        countdownSeconds={countdownSeconds}
        isTimerRunning={isTimerRunning}
        totalPlanMinutes={totalPlanMinutes}
        completedTopicsCount={completedTopicsCount}
        totalTopicsCount={flatTopics.length}
        onSelectBudget={handleSelectBudget}
        onToggleTimer={() => setIsTimerRunning((v) => !v)}
        onOpenSyllabusModal={() => setIsSyllabusModalOpen(true)}
      />

      {/* DESKTOP 16:9 WORKSPACE (>= 1280px) */}
      {viewportMode === "desktop" && (
        <main className="mx-auto flex h-[calc(100vh-3.75rem)] w-full max-w-[1680px] flex-1 gap-5 overflow-hidden p-4">
          <div className="h-full w-[295px] shrink-0 pb-1.5 2xl:w-[310px]">
            <ModuleSidebar
              modules={plan.modules}
              activeTopicId={activeTopic.id}
              budgetMinutes={plan.budgetMinutes}
              onSelectTopic={handleSelectTopic}
              onToggleComplete={handleToggleComplete}
            />
          </div>

          <div className="h-full min-w-0 flex-1 pb-1.5">
            <VideoStage
              topic={activeTopic}
              seekRequest={seekRequest}
              onSeek={handleSeek}
              onToggleComplete={handleToggleComplete}
            />
          </div>

          <div className="h-full w-[420px] shrink-0 pb-1.5 2xl:w-[495px]">
            <CheatSheetPane
              topic={activeTopic}
              panicMode={panicMode}
              isSummarizing={summarizingTopicId === activeTopic.id}
              onTogglePanicMode={() => setPanicMode((v) => !v)}
              onSeekTimestamp={handleSeek}
              includeQuiz={true}
            />
          </div>
        </main>
      )}

      {/* TABLET / COMPACT LAPTOP WORKSPACE (1024px - 1279px) */}
      {viewportMode === "tablet" && (
        <main className="mx-auto flex h-[calc(100vh-3.75rem)] w-full max-w-[1280px] flex-1 gap-4 overflow-hidden p-4">
          <div className="h-full w-[275px] shrink-0 pb-1.5">
            <ModuleSidebar
              modules={plan.modules}
              activeTopicId={activeTopic.id}
              budgetMinutes={plan.budgetMinutes}
              onSelectTopic={handleSelectTopic}
              onToggleComplete={handleToggleComplete}
            />
          </div>

          <div className="h-full min-w-0 flex-1 space-y-5 overflow-y-auto pb-4 pr-1.5">
            <VideoStage
              topic={activeTopic}
              seekRequest={seekRequest}
              onSeek={handleSeek}
              onToggleComplete={handleToggleComplete}
            />
            <CheatSheetPane
              topic={activeTopic}
              panicMode={panicMode}
              isSummarizing={summarizingTopicId === activeTopic.id}
              onTogglePanicMode={() => setPanicMode((v) => !v)}
              onSeekTimestamp={handleSeek}
              includeQuiz={true}
            />
          </div>
        </main>
      )}

      {/* MOBILE 9:16 VERTICAL POCKET CRAMMER (< 1024px) */}
      {viewportMode === "mobile" && (
        <main className="flex flex-1 flex-col pb-20">
        <div className="sticky top-[60px] z-30">
          <VideoStage
            topic={activeTopic}
            seekRequest={seekRequest}
            onSeek={handleSeek}
            onToggleComplete={handleToggleComplete}
            compact={true}
          />

          <div className="border-b-[1.5px] border-[#1F311E] bg-[#FAF7F6] px-3 py-2">
            <div className="mx-auto grid max-w-xl grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => setMobileTab("notes")}
                className={`flex items-center justify-center gap-1.5 border-[1.5px] border-[#1F311E] py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  mobileTab === "notes"
                    ? "bg-[#1F311E] text-white shadow-[2px_2px_0_0_#BF522A]"
                    : "bg-white text-[#1F311E] hover:bg-[#EFDCDC]"
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" strokeWidth={1.75} />
                Notes
              </button>

              <button
                type="button"
                onClick={() => setMobileTab("syllabus")}
                className={`flex items-center justify-center gap-1.5 border-[1.5px] border-[#1F311E] py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  mobileTab === "syllabus"
                    ? "bg-[#1F311E] text-white shadow-[2px_2px_0_0_#BF522A]"
                    : "bg-white text-[#1F311E] hover:bg-[#EFDCDC]"
                }`}
              >
                <ListChecks className="h-3.5 w-3.5" strokeWidth={1.75} />
                Syllabus Topics
              </button>

              <button
                type="button"
                onClick={() => setMobileTab("quiz")}
                className={`flex items-center justify-center gap-1.5 border-[1.5px] border-[#1F311E] py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  mobileTab === "quiz"
                    ? "bg-[#1F311E] text-white shadow-[2px_2px_0_0_#BF522A]"
                    : "bg-white text-[#1F311E] hover:bg-[#EFDCDC]"
                }`}
              >
                <Brain className="h-3.5 w-3.5" strokeWidth={1.75} />
                Quick Quiz
              </button>
            </div>
          </div>
        </div>

        <div className="mx-auto w-full max-w-xl flex-1 p-3.5">
          <div className="mb-3.5 flex items-center justify-between border-[1.5px] border-[#1F311E] bg-[#E5E7E3] px-3 py-2 text-[11px] shadow-[3px_3px_0_0_#1F311E]">
            <span className="truncate font-semibold text-[#1F311E]">
              {plan.subject}
            </span>
            <span className="shrink-0 border border-[#1F311E] bg-white px-2 py-0.5 font-mono text-[#1F311E]">
              {completedTopicsCount}/{flatTopics.length} done •{" "}
              {formatDurationMinutes(totalPlanMinutes)}
            </span>
          </div>

          {mobileTab === "notes" && (
            <CheatSheetPane
              topic={activeTopic}
              panicMode={panicMode}
              isSummarizing={summarizingTopicId === activeTopic.id}
              onTogglePanicMode={() => setPanicMode((v) => !v)}
              onSeekTimestamp={handleSeek}
              includeQuiz={false}
            />
          )}

          {mobileTab === "syllabus" && (
            <ModuleSidebar
              modules={plan.modules}
              activeTopicId={activeTopic.id}
              budgetMinutes={plan.budgetMinutes}
              onSelectTopic={(id) => {
                handleSelectTopic(id);
                setMobileTab("notes");
              }}
              onToggleComplete={handleToggleComplete}
            />
          )}

          {mobileTab === "quiz" && (
            <div className="inspo-tile p-4">
              <QuickQuizSection
                topicId={activeTopic.id}
                quiz={activeTopic.quiz}
              />
            </div>
          )}
        </div>

        <nav
          aria-label="Mobile topic navigation"
          className="fixed bottom-0 inset-x-0 z-40 border-t-[1.5px] border-[#1F311E] bg-[#FAF7F6] px-3 py-2.5"
        >
          <div className="mx-auto flex max-w-xl items-center justify-between gap-2">
            <button
              type="button"
              disabled={activeIndex === 0}
              onClick={handlePrevTopic}
              className="flex flex-1 items-center justify-center gap-1 border-[1.5px] border-[#1F311E] bg-white px-3 py-2.5 text-xs font-medium text-[#1F311E] transition-transform active:translate-y-[1px] disabled:opacity-35 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
              Previous Topic
            </button>

            <button
              type="button"
              onClick={() => handleToggleComplete(activeTopic.id)}
              aria-label="Toggle topic completion"
              className={`flex h-10 w-10 shrink-0 items-center justify-center border-[1.5px] border-[#1F311E] transition-colors active:translate-y-[1px] cursor-pointer ${
                activeTopic.completed
                  ? "bg-[#1F311E] text-white"
                  : "bg-[#EFDCDC] text-[#1F311E]"
              }`}
            >
              <CheckCircle2 className="h-5 w-5" strokeWidth={1.75} />
            </button>

            <button
              type="button"
              disabled={activeIndex >= flatTopics.length - 1}
              onClick={handleNextTopic}
              className="flex flex-1 items-center justify-center gap-1 border-[1.5px] border-[#1F311E] bg-[#BF522A] px-3 py-2.5 text-xs font-semibold text-white shadow-[2px_2px_0_0_#1F311E] transition-transform active:translate-y-[1px] disabled:opacity-35 cursor-pointer"
            >
              Next Topic
              <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </nav>
        </main>
      )}

      <SyllabusModal
        isOpen={isSyllabusModalOpen}
        initialBudgetMinutes={plan.budgetMinutes}
        initialMaxVideoLength={plan.maxVideoLength}
        onClose={() => setIsSyllabusModalOpen(false)}
        onPlanGenerated={handlePlanGenerated}
      />
    </div>
  );
}
