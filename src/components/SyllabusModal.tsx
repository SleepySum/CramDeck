"use client";

import React from "react";
import { Sparkles, X } from "lucide-react";
import { MaxVideoLengthPref, StudyPlan } from "@/types/study";
import { SyllabusIntakeForm } from "./SyllabusIntakeForm";

interface SyllabusModalProps {
  isOpen: boolean;
  initialBudgetMinutes: number;
  initialMaxVideoLength: MaxVideoLengthPref;
  onClose: () => void;
  onPlanGenerated: (plan: StudyPlan) => void;
}

export function SyllabusModal({
  isOpen,
  initialBudgetMinutes,
  initialMaxVideoLength,
  onClose,
  onPlanGenerated,
}: SyllabusModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F311E]/55 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="syllabus-modal-title"
    >
      <div className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden inspo-tile bg-white">
        <div className="flex items-start justify-between gap-4 border-b-[1.5px] border-[#1F311E] bg-[#E5E7E3] px-5 py-4">
          <div>
            <div className="inline-flex items-center gap-1.5 border border-[#1F311E] bg-[#EFDCDC] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#BF522A]">
              <Sparkles className="h-3 w-3" />
              Zero-Cost Exam Survival Planner
            </div>
            <h2
              id="syllabus-modal-title"
              className="mt-2 text-2xl font-light tracking-tight text-[#1F311E]"
            >
              upload new syllabus
            </h2>
            <p className="mt-0.5 text-xs font-light text-[#1F311E]/75">
              Drop a syllabus PDF/TXT or paste your exam modules to generate a
              time-boxed YouTube playlist and cheat sheets.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="border-[1.5px] border-[#1F311E] bg-white p-1.5 text-[#1F311E] transition-colors hover:bg-[#1F311E] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto bg-white p-5">
          <SyllabusIntakeForm
            initialBudgetMinutes={initialBudgetMinutes}
            initialMaxVideoLength={initialMaxVideoLength}
            onPlanGenerated={(plan) => {
              onPlanGenerated(plan);
              onClose();
            }}
            onCancel={onClose}
            showDemoButton={true}
          />
        </div>
      </div>
    </div>
  );
}
