"use client";

import React from "react";

interface CramDeckLogoProps {
  className?: string;
}

const BAND_INDICES = [0, 1, 2, 3] as const;

function buildLeftUpperPath(i: number): string {
  const startX = 41 - i * 1.4;
  const startY = 23.5 + i * 1.3;
  const cornerX = 14 + i * 2.1;
  const cornerY = 10.5 + i * 2.0;
  const notchX = 24.5 + i * 2.1;
  const notchY = 32;

  return `M ${startX} ${startY} L ${cornerX + 4.5} ${cornerY + 1.8} Q ${cornerX - 2.5} ${cornerY - 1.2} ${cornerX + 1.4} ${cornerY + 5.8} L ${notchX} ${notchY}`;
}

function buildLeftLowerOverPath(i: number): string {
  const notchX = 24.5 + i * 2.1;
  const notchY = 32;
  const cornerX = 14 + i * 2.1;
  const cornerY = 53.5 - i * 2.0;
  const endX = 45 - i * 1.4;
  const endY = 39 - i * 1.3;

  return `M ${notchX} ${notchY} L ${cornerX + 1.4} ${cornerY - 5.8} Q ${cornerX - 2.5} ${cornerY + 1.2} ${cornerX + 4.5} ${cornerY - 1.8} L ${endX} ${endY}`;
}

function buildRightLowerPath(i: number): string {
  const startX = 23 + i * 1.4;
  const startY = 40.5 - i * 1.3;
  const cornerX = 50 - i * 2.1;
  const cornerY = 53.5 - i * 2.0;
  const notchX = 39.5 - i * 2.1;
  const notchY = 32;

  return `M ${startX} ${startY} L ${cornerX - 4.5} ${cornerY - 1.8} Q ${cornerX + 2.5} ${cornerY + 1.2} ${cornerX - 1.4} ${cornerY - 5.8} L ${notchX} ${notchY}`;
}

function buildRightUpperOverPath(i: number): string {
  const notchX = 39.5 - i * 2.1;
  const notchY = 32;
  const cornerX = 50 - i * 2.1;
  const cornerY = 10.5 + i * 2.0;
  const endX = 19 + i * 1.4;
  const endY = 25 + i * 1.3;

  return `M ${notchX} ${notchY} L ${cornerX - 1.4} ${cornerY + 5.8} Q ${cornerX + 2.5} ${cornerY - 1.2} ${cornerX - 4.5} ${cornerY + 1.8} L ${endX} ${endY}`;
}

export function CramDeckLogo({ className = "h-8 w-8" }: CramDeckLogoProps) {
  return (
    <div
      className={`relative flex shrink-0 items-center justify-center border-[1.5px] border-[#1F311E] bg-[#1F311E] shadow-[2px_2px_0_0_#BF522A] ${className}`}
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-[88%] w-[88%]"
        aria-hidden="true"
      >
        {/* Center X cross */}
        <path
          d="M26.5 26.5 L37.5 37.5 M37.5 26.5 L26.5 37.5"
          stroke="#FAF7F6"
          strokeWidth="1.8"
          strokeLinecap="round"
        />

        {/* UNDER segments (top-left & bottom-right bridges) */}
        <g strokeLinecap="round" strokeLinejoin="round">
          {BAND_INDICES.map((i) => (
            <path
              key={`lu-${i}`}
              d={buildLeftUpperPath(i)}
              stroke={i === 0 ? "#D9ADCA" : "#FAF7F6"}
              strokeWidth={i === 0 ? 1.55 : 1.15}
              strokeOpacity={i === 0 ? 0.98 : 0.72}
            />
          ))}
          {BAND_INDICES.map((i) => (
            <path
              key={`rl-${i}`}
              d={buildRightLowerPath(i)}
              stroke={i === 0 ? "#D9ADCA" : "#FAF7F6"}
              strokeWidth={i === 0 ? 1.55 : 1.15}
              strokeOpacity={i === 0 ? 0.98 : 0.72}
            />
          ))}
        </g>

        {/* Forest-olive weave masks so overlapping ribbons cut cleanly */}
        <g stroke="#1F311E" strokeWidth="9.5" strokeLinecap="round" strokeLinejoin="round">
          <path d={buildLeftLowerOverPath(1.5)} />
          <path d={buildRightUpperOverPath(1.5)} />
        </g>

        {/* OVER segments (bottom-left & top-right bridges) */}
        <g strokeLinecap="round" strokeLinejoin="round">
          {BAND_INDICES.map((i) => (
            <path
              key={`llo-${i}`}
              d={buildLeftLowerOverPath(i)}
              stroke={i === 0 ? "#BF522A" : "#FAF7F6"}
              strokeWidth={i === 0 ? 1.7 : 1.2}
              strokeOpacity={i === 0 ? 1 : 0.85}
            />
          ))}
          {BAND_INDICES.map((i) => (
            <path
              key={`ruo-${i}`}
              d={buildRightUpperOverPath(i)}
              stroke={i === 0 ? "#BF522A" : "#FAF7F6"}
              strokeWidth={i === 0 ? 1.7 : 1.2}
              strokeOpacity={i === 0 ? 1 : 0.85}
            />
          ))}
        </g>

        {/* Re-crisp center X endpoints over masks */}
        <path
          d="M27.2 27.2 L36.8 36.8 M36.8 27.2 L27.2 36.8"
          stroke="#FAF7F6"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
