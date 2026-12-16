"use client";

import * as React from "react";
import { cn } from "@/components/ui/cn";
import type { VacancyHighlight } from "@/lib/types/resume";

interface HighlightTextProps {
  text: string;
  highlights?: VacancyHighlight[];
  enabled?: boolean;
  activeRequirement?: string | null;
}

export function HighlightText({
  text,
  highlights = [],
  enabled = false,
  activeRequirement = null,
}: HighlightTextProps) {
  if (!enabled || !text || highlights.length === 0) {
    return <>{text}</>;
  }

  const phrases = Array.from(
    new Set(
      highlights
        .map((h) => h.matchedText.trim())
        .filter((p) => p.length >= 2),
    ),
  ).sort((a, b) => b.length - a.length);

  if (phrases.length === 0) return <>{text}</>;

  const escaped = phrases.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const regex = new RegExp(`(${escaped.join("|")})`, "gi");
  const parts = text.split(regex);

  if (parts.length === 1) return <>{text}</>;

  return (
    <>
      {parts.map((part, index) => {
        const match = highlights.find(
          (h) => h.matchedText.toLowerCase() === part.toLowerCase(),
        );
        if (!match) return <React.Fragment key={index}>{part}</React.Fragment>;
        const isActive =
          Boolean(activeRequirement) &&
          match.requirement.toLowerCase() === activeRequirement?.toLowerCase();

        return (
          <mark
            key={index}
            data-highlight-req={match.requirement}
            data-highlight-active={isActive ? "true" : undefined}
            title={`Совпадение с вакансией: ${match.requirement} (${match.reason})`}
            className={cn(
              "rounded px-0.5 py-[1px] transition-all",
              isActive
                ? "bg-amber-300 text-amber-950 ring-2 ring-amber-500 shadow-sm"
                : "bg-emerald-200/80 text-emerald-950 ring-1 ring-emerald-500/40",
            )}
          >
            {part}
          </mark>
        );
      })}
    </>
  );
}
