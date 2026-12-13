"use client";

import React, { useRef, useState } from "react";
import {
  Clock,
  FileText,
  Loader2,
  Play,
  Sparkles,
  Upload,
  Video,
} from "lucide-react";
import { MaxVideoLengthPref, StudyPlan } from "@/types/study";
import { SYLLABUS_PRESETS } from "@/lib/syllabus-generator";
import { INITIAL_DBMS_PLAN } from "@/lib/dbms-sample";
import { generateStudyPlan } from "@/lib/api";
import { formatDurationMinutes } from "@/lib/time";

interface SyllabusIntakeFormProps {
  initialBudgetMinutes: number;
  initialMaxVideoLength: MaxVideoLengthPref;
  onPlanGenerated: (plan: StudyPlan) => void;
  onCancel?: () => void;
  showDemoButton?: boolean;
}

const VIDEO_LENGTH_OPTIONS: Array<{
  value: MaxVideoLengthPref;
  label: string;
  hint: string;
}> = [
  { value: "under_10", label: "Under 10 mins", hint: "Micro-drills" },
  { value: "10_to_20", label: "10–20 mins", hint: "Balanced" },
  { value: "any", label: "Any", hint: "Full deep-dives" },
];

async function extractTextFromFile(file: File): Promise<string> {
  const isPdf =
    file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  const isImage = file.type.startsWith("image/");

  if (isImage) {
    const cleanSubject = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ");
    return `Subject: ${cleanSubject}\nModule 1: Core Syllabus Topics\n- Core Definitions & Principles [HIGH YIELD]\n- Key Formulas & Worked Examples [HIGH YIELD]\n- Rapid Exam Revision & Edge Cases`;
  }

  if (!isPdf) {
    return await file.text();
  }

  const buffer = await file.arrayBuffer();
  const raw = new TextDecoder("latin1").decode(buffer);
  const chunks: string[] = [];
  const regex = /\(([^()\\]{3,120})\)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(raw)) !== null && chunks.length < 180) {
    const candidate = match[1].replace(/[^\x20-\x7E]/g, " ").trim();
    if (candidate.length >= 4 && /[a-zA-Z]{2,}/.test(candidate)) {
      chunks.push(candidate);
    }
  }

  if (chunks.length >= 3) {
    return `Subject: ${file.name.replace(/\.pdf$/i, "")}\n${chunks.join("\n")}`;
  }

  return `Subject: ${file.name.replace(/\.pdf$/i, "")}\nModule 1: Core Syllabus Topics\n- Core Concepts & Definitions [HIGH YIELD]\n- Key Formulas & Exam Problems [HIGH YIELD]\n- Rapid Revision Summary`;
}

export function SyllabusIntakeForm({
  initialBudgetMinutes,
  initialMaxVideoLength,
  onPlanGenerated,
  onCancel,
  showDemoButton = true,
}: SyllabusIntakeFormProps) {
  const [syllabusText, setSyllabusText] = useState(SYLLABUS_PRESETS[0].text);
  const [selectedFile, setSelectedFile] = useState<File | undefined>(undefined);
  const [fileName, setFileName] = useState<string | undefined>(undefined);
  const [budgetMinutes, setBudgetMinutes] = useState<number>(
    initialBudgetMinutes
  );
  const [maxVideoLength, setMaxVideoLength] = useState<MaxVideoLengthPref>(
    initialMaxVideoLength
  );
  const [isDragging, setIsDragging] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFiles = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setSelectedFile(file);
    setFileName(file.name);
    const extracted = await extractTextFromFile(file);
    setSyllabusText(extracted);
  };

  const handleLoadDemo = () => {
    const demoPlan: StudyPlan = {
      ...INITIAL_DBMS_PLAN,
      id: `demo-${Date.now()}`,
      budgetMinutes,
      maxVideoLength,
      modules: INITIAL_DBMS_PLAN.modules.map((mod) => ({
        ...mod,
        topics: mod.topics.map((t) => ({
          ...t,
          completed: false,
          notesLoaded: true,
        })),
      })),
    };
    onPlanGenerated(demoPlan);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!syllabusText.trim() || isGenerating) return;
    setIsGenerating(true);
    try {
      const { plan } = await generateStudyPlan({
        syllabusText,
        file: selectedFile,
        fileName,
        budgetMinutes,
        maxVideoLength,
      });
      onPlanGenerated(plan);
    } finally {
      setIsGenerating(false);
    }
  };

  if (isGenerating) {
    return (
      <div className="space-y-4 py-4" aria-label="Generating study plan">
        <div className="flex items-center gap-2.5 text-xs font-medium text-[#BF522A]">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>
            Extracting syllabus modules, budgeting time, and matching YouTube
            lectures...
          </span>
        </div>
        <div className="space-y-3 animate-pulse">
          <div className="h-14 w-full border-[1.5px] border-[#1F311E]/35 bg-[#E5E7E3]" />
          <div className="h-14 w-full border-[1.5px] border-[#1F311E]/35 bg-[#EFDCDC]" />
          <div className="h-14 w-full border-[1.5px] border-[#1F311E]/35 bg-[#D9ADCA]/45" />
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div className="space-y-1.5">
          <span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#BF522A]">
            Quick Sample Syllabi
          </span>
          <div className="flex flex-wrap gap-2">
            {SYLLABUS_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setSelectedFile(undefined);
                  setFileName(undefined);
                  setSyllabusText(preset.text);
                }}
                className="border-[1.5px] border-[#1F311E] bg-[#FAF7F6] px-3 py-1 text-xs font-medium text-[#1F311E] transition-colors hover:bg-[#EFDCDC] cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {showDemoButton && (
          <button
            type="button"
            onClick={handleLoadDemo}
            className="inline-flex items-center gap-1.5 border-[1.5px] border-[#1F311E] bg-[#D9ADCA]/55 px-3.5 py-1.5 text-xs font-semibold text-[#1F311E] shadow-[2px_2px_0_0_#1F311E] transition-transform hover:-translate-x-[1px] hover:-translate-y-[1px] cursor-pointer"
          >
            <Play className="h-3 w-3 fill-[#1F311E]" />
            Load Demo Syllabus
          </button>
        )}
      </div>

      {/* Drag and Drop Uploader */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          void handleFiles(e.dataTransfer.files);
        }}
        onClick={() => fileInputRef.current?.click()}
        className={`flex cursor-pointer flex-col items-center justify-center border-[1.5px] border-dashed border-[#1F311E] px-4 py-4 text-center transition-colors ${
          isDragging ? "bg-[#EFDCDC]" : "bg-[#FAF7F6] hover:bg-[#E5E7E3]"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,.txt,.md,image/*"
          className="hidden"
          onChange={(e) => void handleFiles(e.target.files)}
        />
        <div className="flex h-9 w-9 items-center justify-center border-[1.5px] border-[#1F311E] bg-white text-[#BF522A]">
          <Upload className="h-4 w-4" strokeWidth={1.75} />
        </div>
        <p className="mt-2 text-xs font-medium text-[#1F311E]">
          {fileName ? (
            <span className="inline-flex items-center gap-1.5 text-[#BF522A]">
              <FileText className="h-3.5 w-3.5" />
              Loaded: {fileName}
            </span>
          ) : (
            "Drag & drop syllabus PDF, TXT, or screenshot — or click to browse"
          )}
        </p>
        <p className="mt-0.5 text-[11px] font-light text-[#1F311E]/70">
          Supports .pdf, .txt, .md, images — or paste syllabus modules below
        </p>
      </div>

      {/* Direct Paste Textarea */}
      <div>
        <label
          htmlFor="syllabus-textarea"
          className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#BF522A]"
        >
          Syllabus Modules & Topics
        </label>
        <textarea
          id="syllabus-textarea"
          rows={5}
          value={syllabusText}
          onChange={(e) => setSyllabusText(e.target.value)}
          placeholder="Paste your syllabus units, module headings, and bulleted topics..."
          className="mt-2 w-full border-[1.5px] border-[#1F311E] bg-[#FAF7F6] p-3 font-mono text-xs leading-relaxed text-[#1F311E] placeholder:text-[#1F311E]/45 outline-none focus:bg-white"
        />
      </div>

      {/* Time-Limit Slider + Max Video Length */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="border-[1.5px] border-[#1F311E] bg-[#E5E7E3] p-3.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="time-budget-slider"
              className="flex items-center gap-1.5 text-xs font-medium text-[#1F311E]"
            >
              <Clock className="h-3.5 w-3.5 text-[#BF522A]" />
              Time left to study?
            </label>
            <span className="border border-[#1F311E] bg-white px-2 py-0.5 font-mono text-xs font-semibold text-[#1F311E]">
              {formatDurationMinutes(budgetMinutes)}
            </span>
          </div>

          <input
            id="time-budget-slider"
            type="range"
            min={30}
            max={480}
            step={30}
            value={budgetMinutes}
            onChange={(e) => setBudgetMinutes(Number(e.target.value))}
            className="cram-slider mt-3.5 w-full"
          />

          <div className="mt-2 flex justify-between font-mono text-[10px] text-[#1F311E]/75">
            <span>30 mins</span>
            <span>4 hrs</span>
            <span>8 hrs</span>
          </div>
        </div>

        <div className="border-[1.5px] border-[#1F311E] bg-[#E5E7E3] p-3.5">
          <span className="flex items-center gap-1.5 text-xs font-medium text-[#1F311E]">
            <Video className="h-3.5 w-3.5 text-[#BF522A]" />
            Max Video Length
          </span>

          <div className="mt-3 grid grid-cols-3 gap-1.5">
            {VIDEO_LENGTH_OPTIONS.map((opt) => {
              const active = maxVideoLength === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setMaxVideoLength(opt.value)}
                  className={`border-[1.5px] border-[#1F311E] px-2 py-2 text-center transition-colors cursor-pointer ${
                    active
                      ? "bg-[#1F311E] text-white"
                      : "bg-white text-[#1F311E] hover:bg-[#EFDCDC]"
                  }`}
                >
                  <div className="text-[11px] font-semibold leading-tight">
                    {opt.label}
                  </div>
                  <div
                    className={`mt-0.5 text-[9px] ${
                      active ? "text-[#D9ADCA]" : "text-[#1F311E]/70"
                    }`}
                  >
                    {opt.hint}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Primary CTA */}
      <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="border-[1.5px] border-[#1F311E] bg-white px-4 py-2.5 text-xs font-medium text-[#1F311E] hover:bg-[#E5E7E3] cursor-pointer"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={!syllabusText.trim()}
          className="inline-flex items-center justify-center gap-2 border-[1.5px] border-[#1F311E] bg-[#BF522A] px-5 py-2.5 text-xs font-semibold text-white shadow-[3px_3px_0_0_#1F311E] transition-transform hover:-translate-x-[1px] hover:-translate-y-[1px] disabled:opacity-50 cursor-pointer"
        >
          <Sparkles className="h-4 w-4" />
          Generate Last-Minute Study Plan
        </button>
      </div>
    </form>
  );
}
