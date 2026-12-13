"use client";

import React, { useState } from "react";
import { Brain, CheckCircle2, RotateCcw, XCircle } from "lucide-react";
import { QuizQuestion } from "@/types/study";

interface QuickQuizSectionProps {
  topicId: string;
  quiz: QuizQuestion[];
}

export function QuickQuizSection({ topicId, quiz }: QuickQuizSectionProps) {
  const [answersByTopic, setAnswersByTopic] = useState<
    Record<string, Record<string, number>>
  >({});

  const selectedAnswers = answersByTopic[topicId] ?? {};
  const answeredCount = Object.keys(selectedAnswers).length;
  const correctCount = quiz.reduce((acc, q) => {
    return acc + (selectedAnswers[q.id] === q.correctIndex ? 1 : 0);
  }, 0);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center border-[1.5px] border-[#1F311E] bg-[#1F311E] text-[#FAF7F6]">
            <Brain className="h-3.5 w-3.5" strokeWidth={1.75} />
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#BF522A]">
              Active Recall Mini-Quiz
            </h3>
            <p className="text-[11px] font-light text-[#1F311E]/75">
              3 high-yield exam check questions
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="border-[1.5px] border-[#1F311E] bg-white px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#1F311E]">
            {correctCount}/{quiz.length}
          </span>
          {answeredCount > 0 && (
            <button
              type="button"
              onClick={() =>
                setAnswersByTopic((prev) => ({ ...prev, [topicId]: {} }))
              }
              className="inline-flex items-center gap-1 border border-[#1F311E] bg-[#E5E7E3] px-2.5 py-0.5 text-[11px] font-medium text-[#1F311E] hover:bg-[#1F311E] hover:text-white cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          )}
        </div>
      </div>

      <div className="space-y-3.5">
        {quiz.map((q, qIdx) => {
          const picked = selectedAnswers[q.id];
          const hasPicked = picked !== undefined;
          const isCorrect = picked === q.correctIndex;

          return (
            <div key={q.id} className="inspo-tile p-3.5 space-y-2.5">
              <p className="text-xs font-medium leading-relaxed text-[#1F311E]">
                <span className="mr-1.5 font-mono font-semibold text-[#BF522A]">
                  Q{qIdx + 1}.
                </span>
                {q.question}
              </p>

              <div className="space-y-1.5">
                {q.options.map((opt, optIdx) => {
                  const isThisOptionPicked = picked === optIdx;
                  const isThisOptionCorrect = optIdx === q.correctIndex;

                  let styleClass =
                    "border-[#1F311E]/35 bg-[#FAF7F6] text-[#1F311E] hover:border-[#1F311E] hover:bg-[#EFDCDC]";

                  if (hasPicked) {
                    if (isThisOptionCorrect) {
                      styleClass =
                        "border-[#1F311E] bg-[#1F311E] text-white font-medium";
                    } else if (isThisOptionPicked && !isCorrect) {
                      styleClass =
                        "border-[#1F311E] bg-[#BF522A] text-white";
                    } else {
                      styleClass =
                        "border-[#1F311E]/20 bg-[#FAF7F6] text-[#1F311E]/55";
                    }
                  }

                  return (
                    <button
                      key={optIdx}
                      type="button"
                      disabled={hasPicked}
                      onClick={() =>
                        setAnswersByTopic((prev) => ({
                          ...prev,
                          [topicId]: {
                            ...(prev[topicId] ?? {}),
                            [q.id]: optIdx,
                          },
                        }))
                      }
                      className={`flex w-full items-center justify-between gap-2 border-[1.5px] px-3 py-2 text-left text-xs transition-colors ${
                        hasPicked ? "cursor-default" : "cursor-pointer"
                      } ${styleClass}`}
                    >
                      <span className="leading-snug">
                        <span className="mr-2 font-mono text-[11px] opacity-75">
                          {String.fromCharCode(65 + optIdx)}.
                        </span>
                        {opt}
                      </span>

                      {hasPicked && isThisOptionCorrect && (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#D9ADCA]" />
                      )}
                      {hasPicked && isThisOptionPicked && !isCorrect && (
                        <XCircle className="h-3.5 w-3.5 shrink-0 text-white" />
                      )}
                    </button>
                  );
                })}
              </div>

              {hasPicked && (
                <div
                  className={`border border-[#1F311E] px-3 py-2 text-[11px] font-light leading-relaxed text-[#1F311E] ${
                    isCorrect ? "bg-[#E5E7E3]" : "bg-[#EFDCDC]"
                  }`}
                >
                  <strong className="font-semibold text-[#BF522A]">
                    {isCorrect ? "Locked in: " : "Key takeaway: "}
                  </strong>
                  {q.explanation}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
