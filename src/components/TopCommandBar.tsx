"use client";

import React from "react";
import { Clock, Flame, Pause, Play, Plus, Zap } from "lucide-react";
import { formatCountdown, formatDurationMinutes } from "@/lib/time";

interface TopCommandBarProps {
  subject: string;
  budgetMinutes: number;
  countdownSeconds: number;
  isTimerRunning: boolean;
  totalPlanMinutes: number;
  completedTopicsCount: number;
  totalTopicsCount: number;
  onSelectBudget: (minutes: number) => void;
  onToggleTimer: () => void;
  onOpenSyllabusModal: () => void;
}

const BUDGET_PRESETS = [
  { label: "1 hr", minutes: 60 },
  { label: "2 hrs", minutes: 120 },
  { label: "4 hrs", minutes: 240 },
  { label: "6 hrs", minutes: 360 },
];

export function TopCommandBar({
  subject,
  budgetMinutes,
  countdownSeconds,
  isTimerRunning,
  totalPlanMinutes,
  completedTopicsCount,
  totalTopicsCount,
  onSelectBudget,
  onToggleTimer,
  onOpenSyllabusModal,
}: TopCommandBarProps) {
  const isUrgent = countdownSeconds <= 1800;

  return (
    <header className="sticky top-0 z-40 w-full border-b-[1.5px] border-[#1F311E] bg-[#FAF7F6]/95 backdrop-blur-sm">
      {/* Top 4-color botanical palette ribbon */}
      <div className="h-1 w-full inspo-gradient-bar" />

      <div className="mx-auto flex h-14 max-w-[1680px] items-center justify-between gap-2 px-2.5 sm:px-5">
        {/* Left: Logo + Subject Tile */}
        <div className="flex shrink-0 items-center gap-2 sm:min-w-0 sm:shrink sm:gap-3">
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center border-[1.5px] border-[#1F311E] bg-[#1F311E] text-[#FAF7F6] sm:h-8 sm:w-8">
              <Zap className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={1.75} />
            </div>
            <div className="flex flex-col leading-none">
              <span className="whitespace-nowrap text-[15px] font-normal tracking-tight text-[#1F311E] sm:text-[17px]">
                cramdeck
              </span>
              <span className="hidden font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-[#BF522A] sm:block">
                Exam Sprint
              </span>
            </div>
          </div>

          <div className="hidden min-w-0 items-center gap-2 border-[1.5px] border-[#1F311E] bg-[#E5E7E3] px-3 py-1 md:flex">
            <span className="h-2 w-2 shrink-0 bg-[#BF522A]" />
            <span className="truncate text-xs font-medium text-[#1F311E] max-w-[190px] lg:max-w-[260px]">
              {subject}
            </span>
            <span className="shrink-0 border border-[#1F311E]/30 bg-white px-2 py-0.5 font-mono text-[10px] font-medium text-[#1F311E]">
              {completedTopicsCount}/{totalTopicsCount} •{" "}
              {formatDurationMinutes(totalPlanMinutes)}
            </span>
          </div>
        </div>

        {/* Center/Right: Budget Selector + Live Countdown + New Syllabus */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          {/* Desktop Budget Tiles */}
          <div className="hidden items-center gap-1 border-[1.5px] border-[#1F311E] bg-white p-1 lg:flex">
            <span className="px-2 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#BF522A]">
              Budget
            </span>
            {BUDGET_PRESETS.map((preset) => {
              const active = budgetMinutes === preset.minutes;
              return (
                <button
                  key={preset.minutes}
                  type="button"
                  onClick={() => onSelectBudget(preset.minutes)}
                  className={`px-2.5 py-1 font-mono text-xs transition-colors cursor-pointer ${
                    active
                      ? "bg-[#1F311E] text-[#FAF7F6]"
                      : "bg-[#FAF7F6] text-[#1F311E] hover:bg-[#EFDCDC]"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {/* Live Countdown Clock + Play/Pause */}
          <button
            type="button"
            onClick={onToggleTimer}
            aria-label={isTimerRunning ? "Pause countdown timer" : "Start countdown timer"}
            title={isTimerRunning ? "Pause countdown" : "Resume countdown"}
            className={`group flex shrink-0 items-center gap-1 whitespace-nowrap border-[1.5px] border-[#1F311E] px-2 py-1 font-mono text-[11px] transition-transform active:translate-x-[1px] active:translate-y-[1px] cursor-pointer sm:gap-1.5 sm:px-3 sm:text-xs ${
              isUrgent
                ? "bg-[#BF522A] text-white"
                : "bg-white text-[#1F311E] hover:bg-[#EFDCDC]"
            }`}
          >
            {isUrgent ? (
              <Flame className="h-3 w-3 animate-pulse sm:h-3.5 sm:w-3.5" strokeWidth={1.75} />
            ) : (
              <Clock className="h-3 w-3 text-[#BF522A] sm:h-3.5 sm:w-3.5" strokeWidth={1.75} />
            )}
            <span className="hidden text-[11px] opacity-75 sm:inline">Left:</span>
            <span className="font-semibold tabular-nums tracking-tight">
              {formatCountdown(countdownSeconds)}
            </span>
            <span className="ml-0.5 flex h-3.5 w-3.5 items-center justify-center border border-[#1F311E]/25 bg-[#E5E7E3] text-[#1F311E] sm:h-4 sm:w-4">
              {isTimerRunning ? (
                <Pause className="h-2.5 w-2.5" strokeWidth={2} />
              ) : (
                <Play className="h-2.5 w-2.5" strokeWidth={2} />
              )}
            </span>
          </button>

          {/* Mobile Compact Budget Selector */}
          <div className="flex shrink-0 items-center lg:hidden">
            <select
              aria-label="Exam Time Budget"
              value={budgetMinutes}
              onChange={(e) => onSelectBudget(Number(e.target.value))}
              className="whitespace-nowrap border-[1.5px] border-[#1F311E] bg-white px-1.5 py-1 font-mono text-[11px] font-medium text-[#1F311E] outline-none sm:px-2.5 sm:text-xs"
            >
              {BUDGET_PRESETS.map((p) => (
                <option key={p.minutes} value={p.minutes}>
                  {p.label}
                </option>
              ))}
              {!BUDGET_PRESETS.some((p) => p.minutes === budgetMinutes) && (
                <option value={budgetMinutes}>
                  {formatDurationMinutes(budgetMinutes)}
                </option>
              )}
            </select>
          </div>

          {/* + New Syllabus Button */}
          <button
            type="button"
            onClick={onOpenSyllabusModal}
            className="flex shrink-0 items-center gap-1 whitespace-nowrap border-[1.5px] border-[#1F311E] bg-[#1F311E] px-2 py-1 text-[11px] font-medium text-[#FAF7F6] shadow-[2px_2px_0_0_#BF522A] transition-transform hover:-translate-x-[1px] hover:-translate-y-[1px] cursor-pointer sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-xs"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2} />
            <span className="hidden sm:inline">New Syllabus</span>
            <span className="sm:hidden">New</span>
          </button>
        </div>
      </div>
    </header>
  );
}
