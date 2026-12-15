"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Check,
  Copy,
  Flame,
  Lightbulb,
  Sigma,
  Siren,
} from "lucide-react";
import { NoteBlock, StudyTopic } from "@/types/study";
import { parseTimestamp } from "@/lib/time";
import { QuickQuizSection } from "./QuickQuizSection";

interface CheatSheetPaneProps {
  topic: StudyTopic;
  panicMode: boolean;
  isSummarizing?: boolean;
  onTogglePanicMode: () => void;
  onSeekTimestamp: (seconds: number) => void;
  includeQuiz?: boolean;
}

function toMarkdown(topic: StudyTopic, panicMode: boolean): string {
  const lines: string[] = [
    `# ${topic.title}`,
    `> Source: ${topic.videoTitle} (${topic.channelName})`,
    "",
  ];

  const blocks = panicMode
    ? topic.notes.filter(
        (b) =>
          (b.type === "bullet" && (b.isCoreDefinition || b.highYield)) ||
          b.type === "formula"
      )
    : topic.notes;

  for (const block of blocks) {
    if (block.type === "heading") {
      lines.push(
        `## ${block.text}${block.timestamp ? ` [${block.timestamp}]` : ""}`
      );
    } else if (block.type === "bullet") {
      lines.push(
        `- **${block.term}**: ${block.definition}${block.timestamp ? ` \`[${block.timestamp}]\`` : ""}`
      );
    } else if (block.type === "formula") {
      lines.push("");
      lines.push(`**${block.label}**`);
      lines.push("```");
      lines.push(block.latex);
      lines.push("```");
      if (block.explanation) lines.push(`_${block.explanation}_`);
      lines.push("");
    } else if (block.type === "callout") {
      lines.push(`> **${block.title}**: ${block.text}`);
    }
  }

  return lines.join("\n");
}

function TimestampLink({
  timestamp,
  onSeek,
}: {
  timestamp?: string;
  onSeek: (seconds: number) => void;
}) {
  if (!timestamp) return null;
  return (
    <button
      type="button"
      onClick={() => onSeek(parseTimestamp(timestamp))}
      className="ml-1.5 inline-flex items-center border border-[#1F311E]/35 bg-[#FAF7F6] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#BF522A] underline decoration-[#BF522A]/60 underline-offset-2 transition-colors hover:bg-[#1F311E] hover:text-white hover:no-underline cursor-pointer align-baseline"
      title={`Seek video to ${timestamp}`}
    >
      [{timestamp}]
    </button>
  );
}

export function CheatSheetPane({
  topic,
  panicMode,
  isSummarizing = false,
  onTogglePanicMode,
  onSeekTimestamp,
  includeQuiz = true,
}: CheatSheetPaneProps) {
  const [copied, setCopied] = useState(false);
  const [toastVisible, setToastVisible] = useState(false);

  const visibleNotes: NoteBlock[] = panicMode
    ? topic.notes.filter(
        (block) =>
          (block.type === "bullet" &&
            (block.isCoreDefinition || block.highYield)) ||
          block.type === "formula"
      )
    : topic.notes;

  const handleCopyMarkdown = async () => {
    const md = toMarkdown(topic, panicMode);
    try {
      await navigator.clipboard.writeText(md);
      setCopied(true);
      setToastVisible(true);
      setTimeout(() => setCopied(false), 2000);
      setTimeout(() => setToastVisible(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="relative flex h-full flex-col inspo-tile overflow-hidden">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-[1.5px] border-[#1F311E] bg-[#E5E7E3] px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[#BF522A]">
            Exam Cheat Sheet
          </span>
          {panicMode && (
            <span className="border border-[#1F311E] bg-[#BF522A] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-white">
              Definitions + Formulas
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {/* Panic Mode Toggle */}
          <button
            type="button"
            onClick={onTogglePanicMode}
            aria-pressed={panicMode}
            className={`inline-flex items-center gap-1.5 border-[1.5px] border-[#1F311E] px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
              panicMode
                ? "bg-[#BF522A] text-white shadow-[2px_2px_0_0_#1F311E]"
                : "bg-white text-[#1F311E] hover:bg-[#EFDCDC]"
            }`}
          >
            <Siren className="h-3.5 w-3.5" strokeWidth={1.75} />
            Panic Mode
          </button>

          {/* Copy Notes as Markdown */}
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-1.5 border-[1.5px] border-[#1F311E] bg-white px-2.5 py-1 text-[11px] font-medium text-[#1F311E] transition-colors hover:bg-[#1F311E] hover:text-white cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#BF522A]" strokeWidth={2} />
                <span>Copied MD</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>Copy Notes as Markdown</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Confirmation Toast */}
      {toastVisible && (
        <div
          role="status"
          className="absolute right-4 top-14 z-20 flex items-center gap-1.5 border-[1.5px] border-[#1F311E] bg-[#1F311E] px-3 py-1.5 text-[11px] font-medium text-white shadow-[3px_3px_0_0_#BF522A]"
        >
          <Check className="h-3.5 w-3.5 text-[#D9ADCA]" />
          Copied Markdown notes to clipboard
        </div>
      )}

      {/* Scrollable Notes + Quiz Content */}
      <div className="flex-1 overflow-y-auto bg-[#FAF7F6] p-4 space-y-4">
        {isSummarizing ? (
          <div className="space-y-3 animate-pulse" aria-label="Generating cheat sheet">
            <div className="h-4 w-48 bg-[#E5E7E3] border border-[#1F311E]/25" />
            <div className="h-20 w-full bg-white border-[1.5px] border-[#1F311E]/30" />
            <div className="h-20 w-full bg-white border-[1.5px] border-[#1F311E]/30" />
            <div className="h-24 w-full bg-[#EFDCDC] border-[1.5px] border-[#1F311E]/30" />
          </div>
        ) : (
          <div className="space-y-3.5">
            {visibleNotes.map((block, index) => {
              if (block.type === "heading") {
                return (
                  <div
                    key={index}
                    className="flex items-center justify-between border-b-[1.5px] border-[#1F311E] pb-1.5 pt-1"
                  >
                    <h2 className="text-sm font-semibold uppercase tracking-[0.08em] text-[#BF522A]">
                      {block.text}
                    </h2>
                    <TimestampLink
                      timestamp={block.timestamp}
                      onSeek={onSeekTimestamp}
                    />
                  </div>
                );
              }

              if (block.type === "bullet") {
                return (
                  <div
                    key={index}
                    className={`p-3.5 ${
                      block.highYield ? "inspo-tile" : "border-[1.5px] border-[#1F311E] bg-white"
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 ${
                          block.highYield ? "bg-[#BF522A]" : "bg-[#1F311E]"
                        }`}
                      />
                      <div className="min-w-0 flex-1 break-words text-xs leading-relaxed text-[#1F311E]">
                        <strong className="font-semibold text-[#1F311E]">
                          {block.term}:
                        </strong>{" "}
                        <span className="font-light text-[#1F311E]/90">
                          {block.definition}
                        </span>
                        <TimestampLink
                          timestamp={block.timestamp}
                          onSeek={onSeekTimestamp}
                        />
                      </div>
                      {block.highYield && (
                        <Flame
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#BF522A]"
                          aria-label="High Yield"
                        />
                      )}
                    </div>
                  </div>
                );
              }

              if (block.type === "formula") {
                return (
                  <div key={index} className="inspo-tile-mauve p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-1.5 border border-[#1F311E] bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#1F311E]">
                        <Sigma className="h-3 w-3 text-[#BF522A]" />
                        <span>{block.label}</span>
                      </div>
                      <TimestampLink
                        timestamp={block.timestamp}
                        onSeek={onSeekTimestamp}
                      />
                    </div>
                    <div className="mt-2.5 overflow-x-auto border-[1.5px] border-[#1F311E] bg-white px-3 py-2 font-mono text-xs font-medium text-[#1F311E]">
                      {block.latex}
                    </div>
                    {!panicMode && block.explanation && (
                      <p className="mt-2 text-[11px] font-light leading-relaxed text-[#1F311E]">
                        {block.explanation}
                      </p>
                    )}
                  </div>
                );
              }

              if (block.type === "callout") {
                const isTrap = block.variant === "exam-trap";
                return (
                  <div
                    key={index}
                    className={`p-3.5 ${
                      isTrap ? "inspo-tile-blush" : "inspo-tile-sage"
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center border border-[#1F311E] bg-white text-[#1F311E]">
                        {isTrap ? (
                          <AlertTriangle className="h-3.5 w-3.5 text-[#BF522A]" />
                        ) : (
                          <Lightbulb className="h-3.5 w-3.5 text-[#1F311E]" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#BF522A]">
                            {block.title}
                          </span>
                          <TimestampLink
                            timestamp={block.timestamp}
                            onSeek={onSeekTimestamp}
                          />
                        </div>
                        <p className="mt-1 text-xs font-light leading-relaxed text-[#1F311E]">
                          {block.text}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              }

              return null;
            })}
          </div>
        )}

        {/* 3-Question Active Recall MCQ Mini-Quiz */}
        {includeQuiz && !isSummarizing && (
          <div className="border-t-[1.5px] border-[#1F311E] pt-4">
            <QuickQuizSection topicId={topic.id} quiz={topic.quiz} />
          </div>
        )}
      </div>
    </section>
  );
}
