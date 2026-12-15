"use client";

import React, { useEffect, useId, useRef } from "react";
import {
  CheckCircle2,
  FastForward,
  Flame,
  Radio,
  Sparkles,
  Tv,
} from "lucide-react";
import { StudyTopic } from "@/types/study";
import { formatTimestamp } from "@/lib/time";

export interface SeekRequest {
  seconds: number;
  nonce: number;
}

interface YTPlayerInstance {
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  playVideo: () => void;
  pauseVideo: () => void;
  stopVideo: () => void;
  loadVideoById: (videoId: string) => void;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    elementId: string,
    options: {
      width?: string | number;
      height?: string | number;
      videoId: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: { target: YTPlayerInstance }) => void;
      };
    }
  ) => YTPlayerInstance;
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<YTNamespace> | null = null;

function loadYouTubeIframeAPI(): Promise<YTNamespace> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Window unavailable"));
  }
  if (window.YT?.Player) {
    return Promise.resolve(window.YT);
  }
  if (ytApiPromise) {
    return ytApiPromise;
  }

  ytApiPromise = new Promise<YTNamespace>((resolve) => {
    const previousCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (previousCallback) previousCallback();
      if (window.YT) resolve(window.YT);
    };

    const existingScript = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    if (!existingScript) {
      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      document.head.appendChild(script);
    }
  });

  return ytApiPromise;
}

interface VideoStageProps {
  topic: StudyTopic;
  seekRequest: SeekRequest | null;
  onSeek: (seconds: number) => void;
  onToggleComplete: (topicId: string) => void;
  compact?: boolean;
}

export function VideoStage({
  topic,
  seekRequest,
  onSeek,
  onToggleComplete,
  compact = false,
}: VideoStageProps) {
  const rawId = useId().replace(/:/g, "");
  const playerContainerId = `yt-player-${rawId}`;
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const isReadyRef = useRef<boolean>(false);
  const pendingSeekRef = useRef<number | null>(null);
  const loadedVideoIdRef = useRef<string>(topic.youtubeId);
  const activeTimestamp = seekRequest?.seconds ?? 0;

  useEffect(() => {
    let cancelled = false;

    void loadYouTubeIframeAPI().then((YT) => {
      if (cancelled) return;
      const el = document.getElementById(playerContainerId);
      if (!el) return;

      playerRef.current = new YT.Player(playerContainerId, {
        width: "100%",
        height: "100%",
        videoId: topic.youtubeId,
        playerVars: {
          enablejsapi: 1,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: (event) => {
            isReadyRef.current = true;
            loadedVideoIdRef.current = topic.youtubeId;
            if (pendingSeekRef.current !== null) {
              event.target.seekTo(pendingSeekRef.current, true);
              event.target.playVideo();
              pendingSeekRef.current = null;
            }
          },
        },
      });
    });

    return () => {
      cancelled = true;
      isReadyRef.current = false;
      try {
        playerRef.current?.stopVideo?.();
        playerRef.current?.destroy();
      } catch {
        // Ignore teardown issues
      }
      playerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playerContainerId]);

  useEffect(() => {
    if (loadedVideoIdRef.current === topic.youtubeId) return;
    loadedVideoIdRef.current = topic.youtubeId;
    pendingSeekRef.current = null;

    if (isReadyRef.current && playerRef.current) {
      try {
        playerRef.current.loadVideoById(topic.youtubeId);
      } catch {
        // Fallback ignored if player is mid-transition
      }
    }
  }, [topic.youtubeId]);

  useEffect(() => {
    if (!seekRequest) return;

    if (isReadyRef.current && playerRef.current) {
      try {
        playerRef.current.seekTo(seekRequest.seconds, true);
        playerRef.current.playVideo();
      } catch {
        pendingSeekRef.current = seekRequest.seconds;
      }
    } else {
      pendingSeekRef.current = seekRequest.seconds;
    }
  }, [seekRequest]);

  if (compact) {
    return (
      <div className="w-full border-b-[1.5px] border-[#1F311E] bg-[#FAF7F6]">
        <div className="relative mx-auto w-full max-w-xl">
          <div className="relative aspect-video max-h-[28vh] w-full overflow-hidden bg-[#1F311E]">
            <div id={playerContainerId} className="h-full w-full" />
          </div>

          <div className="flex items-center justify-between gap-2 border-t-[1.5px] border-[#1F311E] bg-[#E5E7E3] px-3 py-2">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-xs font-medium text-[#1F311E]">
                  {topic.title}
                </span>
                {topic.isOneShot && (
                  <span className="shrink-0 border border-[#1F311E] bg-[#D9ADCA] px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase text-[#1F311E]">
                    One-Shot
                  </span>
                )}
              </div>
              <div className="mt-0.5 flex items-center gap-2 font-mono text-[10px] text-[#1F311E]/75">
                <span>{topic.channelName}</span>
                <span>•</span>
                <span>{formatTimestamp(topic.videoDurationSeconds)}</span>
                {activeTimestamp > 0 && (
                  <>
                    <span>•</span>
                    <span className="font-semibold text-[#BF522A]">
                      @{formatTimestamp(activeTimestamp)}
                    </span>
                  </>
                )}
              </div>
            </div>

            {topic.chapters[0] && (
              <button
                type="button"
                onClick={() => onSeek(topic.chapters[0].timestampSeconds)}
                className="shrink-0 flex items-center gap-1 border-[1.5px] border-[#1F311E] bg-[#BF522A] px-2.5 py-1 font-mono text-[10px] font-semibold text-white shadow-[2px_2px_0_0_#1F311E] active:translate-x-[1px] active:translate-y-[1px] cursor-pointer"
              >
                <FastForward className="h-3 w-3" strokeWidth={1.75} />
                Skip Fluff
              </button>
            )}
          </div>

          {topic.chapters.length > 0 && (
            <div className="flex items-center gap-1.5 overflow-x-auto border-t border-[#1F311E]/20 bg-[#FAF7F6] px-3 py-1.5">
              {topic.chapters.map((chapter) => {
                const isSelected = activeTimestamp === chapter.timestampSeconds;
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    onClick={() => onSeek(chapter.timestampSeconds)}
                    className={`shrink-0 inline-flex items-center gap-1 border border-[#1F311E] px-2 py-0.5 font-mono text-[10px] transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[#1F311E] text-white"
                        : "bg-white text-[#1F311E]"
                    }`}
                  >
                    <span className={isSelected ? "text-[#D9ADCA]" : "text-[#BF522A]"}>
                      [{chapter.timestampFormatted}]
                    </span>
                    <span className="max-w-[130px] truncate font-sans font-medium">
                      {chapter.label}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <section className="flex h-full flex-col inspo-tile overflow-hidden">
      {/* Editorial Display Topic Header */}
      <div className="flex items-start justify-between gap-3 border-b-[1.5px] border-[#1F311E] bg-white px-5 py-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="truncate text-2xl font-light tracking-tight text-[#1F311E] xl:text-[28px]">
              {topic.title.toLowerCase()}
            </h1>
            {topic.isHighYield && (
              <span className="inline-flex items-center gap-1 border border-[#1F311E] bg-[#D9ADCA]/55 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#1F311E]">
                <Flame className="h-3 w-3 text-[#BF522A]" strokeWidth={1.75} />
                High Yield
              </span>
            )}
          </div>
          <p className="mt-1 truncate text-xs font-light text-[#1F311E]/75">
            {topic.summaryLine}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onToggleComplete(topic.id)}
          className={`shrink-0 flex items-center gap-1.5 border-[1.5px] border-[#1F311E] px-3.5 py-1.5 text-xs font-medium transition-transform cursor-pointer ${
            topic.completed
              ? "bg-[#1F311E] text-[#FAF7F6] shadow-[2px_2px_0_0_#D9ADCA]"
              : "bg-[#EFDCDC] text-[#1F311E] shadow-[2px_2px_0_0_#1F311E] hover:-translate-x-[1px] hover:-translate-y-[1px]"
          }`}
        >
          <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.75} />
          {topic.completed ? "Completed" : "Mark Done"}
        </button>
      </div>

      {/* 16:9 Official YouTube IFrame Player */}
      <div className="p-4 pb-3 bg-[#FAF7F6]">
        <div className="relative aspect-video w-full overflow-hidden border-[1.5px] border-[#1F311E] bg-black shadow-[4px_4px_0_0_#1F311E]">
          <div id={playerContainerId} className="h-full w-full" />
        </div>
      </div>

      {/* Video Metadata Bar */}
      <div className="mx-4 flex flex-wrap items-center justify-between gap-2 border-[1.5px] border-[#1F311E] bg-[#E5E7E3] px-3.5 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center border border-[#1F311E] bg-white text-[#1F311E]">
            <Tv className="h-4 w-4" strokeWidth={1.5} />
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-[#1F311E]">
              {topic.videoTitle}
            </p>
            <div className="flex items-center gap-2 text-[11px] text-[#1F311E]/75">
              <span>{topic.channelName}</span>
              <span>•</span>
              <span className="font-mono font-medium text-[#1F311E]">
                {formatTimestamp(topic.videoDurationSeconds)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {topic.isOneShot && (
            <span className="inline-flex items-center gap-1 border border-[#1F311E] bg-[#D9ADCA]/60 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-[#1F311E]">
              <Sparkles className="h-3 w-3" strokeWidth={1.5} />
              One-Shot
            </span>
          )}
          {activeTimestamp > 0 && (
            <span className="inline-flex items-center gap-1 border border-[#1F311E] bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-[#BF522A]">
              <Radio className="h-3 w-3" strokeWidth={1.5} />
              @{formatTimestamp(activeTimestamp)}
            </span>
          )}
        </div>
      </div>

      {/* Clickable "Skip Fluff" & Chapter Timestamp Tiles */}
      <div className="flex-1 overflow-y-auto p-4 bg-white">
        <div className="mb-2.5 flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#BF522A]">
            Chapter Jumps
          </span>
          <span className="font-mono text-[10px] text-[#1F311E]/60">
            Click tile to seek player
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {topic.chapters.map((chapter) => {
            const isSelected = activeTimestamp === chapter.timestampSeconds;
            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => onSeek(chapter.timestampSeconds)}
                className={`inline-flex items-center gap-1.5 border-[1.5px] border-[#1F311E] px-3 py-1.5 text-xs transition-all cursor-pointer ${
                  isSelected
                    ? "bg-[#1F311E] text-[#FAF7F6] shadow-[2px_2px_0_0_#BF522A]"
                    : chapter.isSkipFluff
                      ? "bg-[#EFDCDC] text-[#1F311E] shadow-[2px_2px_0_0_#1F311E] hover:bg-[#D9ADCA]/45"
                      : "bg-[#FAF7F6] text-[#1F311E] hover:bg-[#E5E7E3]"
                }`}
              >
                {chapter.isSkipFluff && (
                  <FastForward
                    className={`h-3 w-3 ${
                      isSelected ? "text-[#EFDCDC]" : "text-[#BF522A]"
                    }`}
                    strokeWidth={1.75}
                  />
                )}
                <span
                  className={`font-mono text-[11px] font-semibold ${
                    isSelected ? "text-[#D9ADCA]" : "text-[#BF522A]"
                  }`}
                >
                  [{chapter.timestampFormatted}]
                </span>
                <span className="font-medium">{chapter.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
