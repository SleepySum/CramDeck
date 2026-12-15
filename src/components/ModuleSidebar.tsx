"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Flame,
  PlayCircle,
  Sparkles,
} from "lucide-react";
import { StudyModule, StudyTopic } from "@/types/study";
import { formatDurationMinutes } from "@/lib/time";

interface ModuleSidebarProps {
  modules: StudyModule[];
  activeTopicId: string;
  budgetMinutes: number;
  onSelectTopic: (topicId: string) => void;
  onToggleComplete: (topicId: string) => void;
}

export function ModuleSidebar({
  modules,
  activeTopicId,
  budgetMinutes,
  onSelectTopic,
  onToggleComplete,
}: ModuleSidebarProps) {
  const [collapsedModules, setCollapsedModules] = useState<
    Record<string, boolean>
  >({});

  const stats = useMemo(() => {
    const allTopics: StudyTopic[] = modules.flatMap((m) => m.topics);
    const totalMinutes = allTopics.reduce((acc, t) => acc + t.durationMinutes, 0);
    const completedTopics = allTopics.filter((t) => t.completed);
    const completedMinutes = completedTopics.reduce(
      (acc, t) => acc + t.durationMinutes,
      0
    );
    const progressPct =
      allTopics.length > 0
        ? Math.round((completedTopics.length / allTopics.length) * 100)
        : 0;

    const prioritized = [...allTopics].sort((a, b) => {
      if (a.isHighYield === b.isHighYield) return 0;
      return a.isHighYield ? -1 : 1;
    });
    const withinBudgetIds = new Set<string>();
    let running = 0;
    for (const t of prioritized) {
      if (
        running + t.durationMinutes <= budgetMinutes ||
        withinBudgetIds.size === 0
      ) {
        withinBudgetIds.add(t.id);
        running += t.durationMinutes;
      }
    }

    return {
      totalTopics: allTopics.length,
      completedCount: completedTopics.length,
      totalMinutes,
      completedMinutes,
      progressPct,
      withinBudgetIds,
      budgetFitMinutes: running,
    };
  }, [modules, budgetMinutes]);

  const toggleModule = (moduleId: string) => {
    setCollapsedModules((prev) => ({
      ...prev,
      [moduleId]: !prev[moduleId],
    }));
  };

  return (
    <aside className="flex h-full flex-col inspo-tile overflow-hidden">
      {/* Live Progress & Module Segments Card */}
      <div className="border-b-[1.5px] border-[#1F311E] bg-[#E5E7E3] p-3.5">
        <div className="border-[1.5px] border-[#1F311E] bg-white p-3 shadow-[3px_3px_0_0_#1F311E]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#BF522A]">
              Study Progress
            </span>
            <span className="border border-[#1F311E] bg-[#FAF7F6] px-2 py-0.5 font-mono text-[11px] font-medium text-[#1F311E]">
              {stats.completedCount}/{stats.totalTopics} done
            </span>
          </div>

          <div className="mt-2 flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-1.5">
              <span className="font-mono text-xl font-medium text-[#1F311E]">
                {formatDurationMinutes(stats.completedMinutes)}
              </span>
              <span className="text-[11px] text-[#1F311E]/70">studied</span>
            </div>
            <span className="border border-[#1F311E] bg-[#D9ADCA]/45 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#1F311E]">
              {stats.progressPct}% ready
            </span>
          </div>

          {/* Per-Module Progress Segments (M1 / M2 / M3) */}
          <div className="mt-3 grid grid-cols-3 gap-2">
            {modules.slice(0, 6).map((mod, idx) => {
              const done = mod.topics.filter((t) => t.completed).length;
              const pct = mod.topics.length
                ? Math.round((done / mod.topics.length) * 100)
                : 0;
              const isCurrentMod = mod.topics.some(
                (t) => t.id === activeTopicId
              );
              return (
                <div key={mod.id} className="space-y-1">
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span
                      className={
                        isCurrentMod
                          ? "font-semibold text-[#BF522A]"
                          : "text-[#1F311E]/75"
                      }
                    >
                      M{idx + 1}
                    </span>
                    <span className="text-[#1F311E]/60">
                      {done}/{mod.topics.length}
                    </span>
                  </div>
                  <div
                    className={`h-2 w-full overflow-hidden border border-[#1F311E] bg-[#FAF7F6] ${
                      isCurrentMod ? "ring-1 ring-[#BF522A]" : ""
                    }`}
                  >
                    <div
                      className="h-full bg-[#1F311E] transition-all duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Overall Botanical Gradient Progress Track */}
          <div className="mt-3 h-2 w-full overflow-hidden border border-[#1F311E] bg-[#FAF7F6]">
            <div
              className="h-full inspo-gradient-bar transition-all duration-300"
              style={{ width: `${stats.progressPct}%` }}
            />
          </div>

          <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-[#1F311E]/70">
            <span>Total playlist</span>
            <span className="font-medium text-[#1F311E]">
              {formatDurationMinutes(stats.totalMinutes)}
            </span>
          </div>

          {stats.totalMinutes > budgetMinutes && (
            <div className="mt-2.5 flex items-start gap-1.5 border border-[#1F311E] bg-[#EFDCDC] px-2.5 py-1.5 text-[11px] text-[#1F311E]">
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#BF522A]" />
              <span>
                Prioritized{" "}
                <strong className="font-mono">
                  {formatDurationMinutes(stats.budgetFitMinutes)}
                </strong>{" "}
                High-Yield for your{" "}
                <strong className="font-mono">
                  {formatDurationMinutes(budgetMinutes)}
                </strong>{" "}
                budget.
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Collapsible Module & Topic Tiles */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-[#FAF7F6]">
        {modules.map((mod) => {
          const isCollapsed = !!collapsedModules[mod.id];
          const modDone = mod.topics.filter((t) => t.completed).length;

          return (
            <div
              key={mod.id}
              className="border-[1.5px] border-[#1F311E] bg-white shadow-[3px_3px_0_0_#1F311E]"
            >
              <button
                type="button"
                onClick={() => toggleModule(mod.id)}
                className="flex w-full items-start justify-between gap-2 bg-[#E5E7E3]/70 px-3 py-2.5 text-left transition-colors hover:bg-[#E5E7E3] cursor-pointer"
              >
                <div className="flex min-w-0 items-start gap-2">
                  <span className="mt-0.5 text-[#1F311E]">
                    {isCollapsed ? (
                      <ChevronRight className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-xs font-semibold uppercase tracking-[0.06em] leading-snug text-[#BF522A]">
                      {mod.title}
                    </h3>
                    <p className="mt-0.5 truncate text-[11px] font-light text-[#1F311E]/75">
                      {mod.subtitle}
                    </p>
                  </div>
                </div>
                <span className="shrink-0 border border-[#1F311E] bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#1F311E]">
                  {modDone}/{mod.topics.length}
                </span>
              </button>

              {!isCollapsed && (
                <div className="border-t-[1.5px] border-[#1F311E] p-2 space-y-2">
                  {mod.topics.map((topic) => {
                    const isActive = topic.id === activeTopicId;
                    const fitsBudget = stats.withinBudgetIds.has(topic.id);

                    return (
                      <div
                        key={topic.id}
                        className={`group flex scroll-mt-[380px] items-start gap-2 border-[1.5px] px-2.5 py-2 transition-all lg:scroll-mt-4 ${
                          isActive
                            ? "border-[#1F311E] bg-[#EFDCDC] shadow-[2px_2px_0_0_#1F311E]"
                            : "border-[#1F311E]/35 bg-[#FAF7F6] hover:border-[#1F311E] hover:bg-white"
                        } ${!fitsBudget && !isActive ? "opacity-65" : ""}`}
                      >
                        <button
                          type="button"
                          aria-label={
                            topic.completed
                              ? `Mark ${topic.title} incomplete`
                              : `Mark ${topic.title} complete`
                          }
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleComplete(topic.id);
                          }}
                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center border-[1.5px] border-[#1F311E] transition-colors cursor-pointer ${
                            topic.completed
                              ? "bg-[#1F311E] text-white"
                              : "bg-white text-transparent hover:bg-[#D9ADCA]/40"
                          }`}
                        >
                          <Check className="h-3 w-3 stroke-[3]" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onSelectTopic(topic.id)}
                          className="min-w-0 flex-1 text-left cursor-pointer"
                        >
                          <div className="flex items-start justify-between gap-1.5">
                            <span
                              className={`text-xs font-medium leading-snug ${
                                topic.completed
                                  ? "text-[#1F311E]/55 line-through"
                                  : "text-[#1F311E]"
                              }`}
                            >
                              {topic.title}
                            </span>
                            {isActive && (
                              <PlayCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#BF522A]" />
                            )}
                          </div>

                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 border border-[#1F311E]/30 bg-white px-1.5 py-0.5 font-mono text-[10px] text-[#1F311E]">
                              <Clock className="h-2.5 w-2.5 text-[#BF522A]" />
                              {topic.durationMinutes}m
                            </span>

                            {topic.isHighYield && (
                              <span className="inline-flex items-center gap-0.5 border border-[#1F311E] bg-[#D9ADCA]/55 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wide text-[#1F311E]">
                                <Flame className="h-2.5 w-2.5 text-[#BF522A]" />
                                High Yield
                              </span>
                            )}

                            {!fitsBudget && (
                              <span className="border border-[#1F311E]/25 bg-white px-1.5 py-0.5 font-mono text-[9px] uppercase text-[#1F311E]/60">
                                Stretch
                              </span>
                            )}
                          </div>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
