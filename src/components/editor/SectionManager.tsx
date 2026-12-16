"use client";

import * as React from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff, GripVertical, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { STANDARD_SECTION_LABELS } from "@/lib/resume/defaults";
import type { ResumeData, SectionKey, StandardSectionKey } from "@/lib/types/resume";

interface SectionManagerProps {
  data: ResumeData;
  onChange: (updater: (prev: ResumeData) => ResumeData) => void;
}

export function SectionManager({ data, onChange }: SectionManagerProps) {
  const [customTitle, setCustomTitle] = React.useState("");

  const getLabel = (key: SectionKey): string => {
    if (key.startsWith("custom:")) {
      const id = key.slice("custom:".length);
      return data.customSections.find((c) => c.id === id)?.title ?? "Свой раздел";
    }
    return STANDARD_SECTION_LABELS[key as StandardSectionKey] ?? key;
  };

  const move = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= data.sectionOrder.length) return;
    onChange((prev) => {
      const next = [...prev.sectionOrder];
      const [removed] = next.splice(index, 1);
      next.splice(target, 0, removed);
      return { ...prev, sectionOrder: next };
    });
  };

  const toggleVisibility = (key: SectionKey) => {
    onChange((prev) => {
      const isHidden = prev.hiddenSections.includes(key);
      return {
        ...prev,
        hiddenSections: isHidden
          ? prev.hiddenSections.filter((k) => k !== key)
          : [...prev.hiddenSections, key],
      };
    });
  };

  const addCustomSection = (event: React.FormEvent) => {
    event.preventDefault();
    const title = customTitle.trim();
    if (!title) return;
    const id = `c-${Date.now().toString(36)}`;
    const key: SectionKey = `custom:${id}`;
    onChange((prev) => ({
      ...prev,
      customSections: [
        ...prev.customSections,
        {
          id,
          title,
          items: [
            {
              id: `${id}-item`,
              heading: "Заголовок записи",
              description: "Описание достижения или публикации.",
            },
          ],
        },
      ],
      sectionOrder: [...prev.sectionOrder, key],
    }));
    setCustomTitle("");
  };

  const removeCustomSection = (key: SectionKey) => {
    if (!key.startsWith("custom:")) return;
    const id = key.slice("custom:".length);
    onChange((prev) => ({
      ...prev,
      customSections: prev.customSections.filter((c) => c.id !== id),
      sectionOrder: prev.sectionOrder.filter((k) => k !== key),
      hiddenSections: prev.hiddenSections.filter((k) => k !== key),
    }));
  };

  return (
    <div className="space-y-4 overflow-y-auto h-full pr-1">
      <p className="text-xs text-[var(--text-secondary)]">
        Управляйте порядком и видимостью разделов на листе A4. Полный drag-and-drop мышью подключается на Шаге 2.
      </p>

      <div className="space-y-1.5">
        {data.sectionOrder.map((key, index) => {
          const isHidden = data.hiddenSections.includes(key);
          const isCustom = key.startsWith("custom:");
          return (
            <div
              key={key}
              className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-2.5 py-2"
            >
              <div className="flex items-center gap-2 min-w-0">
                <GripVertical className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
                <span
                  className={
                    isHidden
                      ? "text-xs font-medium text-[var(--text-muted)] line-through truncate"
                      : "text-xs font-medium text-[var(--text-primary)] truncate"
                  }
                >
                  {getLabel(key)}
                </span>
              </div>

              <div className="flex items-center gap-0.5 shrink-0">
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={index === 0}
                  onClick={() => move(index, -1)}
                  title="Поднять выше"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={index === data.sectionOrder.length - 1}
                  onClick={() => move(index, 1)}
                  title="Опустить ниже"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleVisibility(key)}
                  title={isHidden ? "Показать на листе" : "Скрыть с листа"}
                >
                  {isHidden ? (
                    <EyeOff className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  ) : (
                    <Eye className="h-3.5 w-3.5 text-[var(--accent)]" />
                  )}
                </Button>
                {isCustom && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeCustomSection(key)}
                    title="Удалить свой раздел"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-[var(--danger)]" />
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <form onSubmit={addCustomSection} className="pt-2 border-t border-[var(--border-subtle)] space-y-2">
        <span className="text-xs font-semibold text-[var(--text-secondary)] block">
          Добавить свой раздел
        </span>
        <div className="flex gap-2">
          <input
            type="text"
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            placeholder="Например: Публикации"
            className="h-9 flex-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
          />
          <Button type="submit" variant="outline" size="sm">
            <Plus className="h-3.5 w-3.5" />
            Создать
          </Button>
        </div>
      </form>
    </div>
  );
}
