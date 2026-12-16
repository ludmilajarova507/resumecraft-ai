"use client";

import * as React from "react";
import { cn } from "@/components/ui/cn";
import type { VacancyHighlight } from "@/lib/types/resume";
import { HighlightText } from "./HighlightText";

interface InlineEditableTextProps {
  value: string;
  onCommit?: (nextValue: string) => void;
  multiline?: boolean;
  placeholder?: string;
  className?: string;
  style?: React.CSSProperties;
  highlights?: VacancyHighlight[];
  showHighlights?: boolean;
  activeRequirement?: string | null;
  ariaLabel?: string;
}

export function InlineEditableText({
  value,
  onCommit,
  multiline = false,
  placeholder = "Нажмите для ввода...",
  className,
  style,
  highlights = [],
  showHighlights = false,
  activeRequirement = null,
  ariaLabel,
}: InlineEditableTextProps) {
  const [editing, setEditing] = React.useState(false);
  const [draft, setDraft] = React.useState(value);
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);

  const startEditing = () => {
    if (!onCommit) return;
    setDraft(value);
    setEditing(true);
  };

  React.useEffect(() => {
    if (!editing) return;
    if (multiline && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.select();
    } else if (inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing, multiline]);

  const commit = () => {
    setEditing(false);
    if (onCommit && draft !== value) {
      onCommit(draft);
    }
  };

  const cancel = () => {
    setDraft(value);
    setEditing(false);
  };

  if (!onCommit) {
    return (
      <span className={className} style={style}>
        <HighlightText
          text={value || placeholder}
          highlights={highlights}
          enabled={showHighlights}
          activeRequirement={activeRequirement}
        />
      </span>
    );
  }

  if (editing) {
    if (multiline) {
      return (
        <textarea
          ref={textareaRef}
          aria-label={ariaLabel}
          rows={Math.max(2, Math.min(6, Math.ceil(draft.length / 65)))}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.preventDefault();
              cancel();
            } else if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              commit();
            }
          }}
          style={style}
          className={cn(
            "w-full rounded-[3px] bg-blue-500/10 px-1 py-0.5 outline outline-1 outline-blue-500/70 resize-y text-inherit font-inherit leading-inherit",
            className,
          )}
        />
      );
    }

    return (
      <input
        ref={inputRef}
        type="text"
        aria-label={ariaLabel}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            cancel();
          } else if (e.key === "Enter") {
            e.preventDefault();
            commit();
          }
        }}
        style={style}
        className={cn(
          "w-full min-w-[60px] rounded-[3px] bg-blue-500/10 px-1 outline outline-1 outline-blue-500/70 text-inherit font-inherit leading-inherit",
          className,
        )}
      />
    );
  }

  return (
    <span
      role="button"
      tabIndex={0}
      aria-label={ariaLabel ? `${ariaLabel} (нажмите для редактирования)` : undefined}
      title="Нажмите для редактирования прямо на листе A4"
      onClick={startEditing}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          startEditing();
        }
      }}
      style={style}
      className={cn(
        "rounded-[2px] transition-colors cursor-text hover:outline hover:outline-1 hover:outline-dashed hover:outline-blue-500/60 hover:bg-blue-500/5 focus-visible:outline focus-visible:outline-1 focus-visible:outline-blue-500",
        !value && "opacity-45 italic",
        className,
      )}
    >
      <HighlightText
        text={value || placeholder}
        highlights={highlights}
        enabled={showHighlights}
        activeRequirement={activeRequirement}
      />
    </span>
  );
}
