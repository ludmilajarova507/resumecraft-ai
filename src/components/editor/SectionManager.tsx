"use client";

import * as React from "react";
import { arrayMove } from "@dnd-kit/sortable";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  GripVertical,
  Plus,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { STANDARD_SECTION_LABELS } from "@/lib/resume/defaults";
import type { HistoryMode } from "@/lib/store/projects-store";
import type { ResumeData, SectionKey, StandardSectionKey } from "@/lib/types/resume";
import { SortableList } from "./SortableList";

interface SectionManagerProps {
  data: ResumeData;
  onChange: (
    updater: (prev: ResumeData) => ResumeData,
    options?: { historyMode?: HistoryMode },
  ) => void;
}

export function SectionManager({ data, onChange }: SectionManagerProps) {
  const [customTitle, setCustomTitle] = React.useState("");
  const [expandedCustomId, setExpandedCustomId] = React.useState<string | null>(null);

  const getLabel = (key: SectionKey): string => {
    if (key.startsWith("custom:")) {
      const id = key.slice("custom:".length);
      return data.customSections.find((c) => c.id === id)?.title ?? "Свой раздел";
    }
    return STANDARD_SECTION_LABELS[key as StandardSectionKey] ?? key;
  };

  const sortableItems = React.useMemo(
    () => data.sectionOrder.map((key) => ({ id: key })),
    [data.sectionOrder],
  );

  const reorder = (oldIndex: number, newIndex: number) => {
    onChange(
      (prev) => ({
        ...prev,
        sectionOrder: arrayMove(prev.sectionOrder, oldIndex, newIndex),
      }),
      { historyMode: "immediate" },
    );
  };

  const toggleVisibility = (key: SectionKey) => {
    onChange(
      (prev) => {
        const isHidden = prev.hiddenSections.includes(key);
        return {
          ...prev,
          hiddenSections: isHidden
            ? prev.hiddenSections.filter((k) => k !== key)
            : [...prev.hiddenSections, key],
        };
      },
      { historyMode: "immediate" },
    );
  };

  const addCustomSection = (event: React.FormEvent) => {
    event.preventDefault();
    const title = customTitle.trim();
    if (!title) return;
    const id = `c-${Date.now().toString(36)}`;
    const key: SectionKey = `custom:${id}`;
    onChange(
      (prev) => ({
        ...prev,
        customSections: [
          ...prev.customSections,
          {
            id,
            title,
            items: [
              {
                id: `${id}-item-1`,
                heading: "Заголовок записи",
                subheading: "",
                period: "",
                description: "Краткое описание достижения или публикации.",
              },
            ],
          },
        ],
        sectionOrder: [...prev.sectionOrder, key],
      }),
      { historyMode: "immediate" },
    );
    setCustomTitle("");
    setExpandedCustomId(id);
  };

  const removeCustomSection = (key: SectionKey) => {
    if (!key.startsWith("custom:")) return;
    const id = key.slice("custom:".length);
    onChange(
      (prev) => ({
        ...prev,
        customSections: prev.customSections.filter((c) => c.id !== id),
        sectionOrder: prev.sectionOrder.filter((k) => k !== key),
        hiddenSections: prev.hiddenSections.filter((k) => k !== key),
      }),
      { historyMode: "immediate" },
    );
  };

  return (
    <div className="space-y-4 overflow-y-auto h-full pr-1">
      <p className="text-xs text-[var(--text-secondary)]">
        Перетаскивайте разделы за левую ручку или меняйте порядок стрелками. Скрытие убирает блок с листа без удаления данных.
      </p>

      <SortableList
        items={sortableItems}
        onReorder={reorder}
        className="space-y-1.5"
        renderItem={({ id: key }, handleProps, index) => {
          const isHidden = data.hiddenSections.includes(key);
          const isCustom = key.startsWith("custom:");
          const customId = isCustom ? key.slice("custom:".length) : null;
          const customSection = customId
            ? data.customSections.find((c) => c.id === customId)
            : undefined;
          const isExpanded = customId !== null && expandedCustomId === customId;

          return (
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]">
              <div className="flex items-center justify-between gap-2 px-2.5 py-2">
                <div className="flex items-center gap-2 min-w-0">
                  <button
                    type="button"
                    aria-label={`Перетащить раздел ${getLabel(key)}`}
                    className="cursor-grab active:cursor-grabbing text-[var(--text-muted)] hover:text-[var(--text-primary)] p-0.5 touch-none"
                    {...handleProps.attributes}
                    {...(handleProps.listeners as React.HTMLAttributes<HTMLElement>)}
                  >
                    <GripVertical className="h-4 w-4" />
                  </button>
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
                  {isCustom && customId && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setExpandedCustomId(isExpanded ? null : customId)
                      }
                      title="Редактировать содержимое раздела"
                    >
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5" />
                      )}
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={index === 0}
                    onClick={() => reorder(index, index - 1)}
                    title="Поднять выше"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={index === data.sectionOrder.length - 1}
                    onClick={() => reorder(index, index + 1)}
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

              {isExpanded && customSection && (
                <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 space-y-2.5 rounded-b-lg">
                  <input
                    type="text"
                    value={customSection.title}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        customSections: prev.customSections.map((c) =>
                          c.id === customSection.id ? { ...c, title: e.target.value } : c,
                        ),
                      }))
                    }
                    placeholder="Название раздела"
                    className="h-8 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 text-xs font-semibold"
                  />

                  {customSection.items.map((item) => (
                    <div
                      key={item.id}
                      className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-2 space-y-1.5"
                    >
                      <div className="flex gap-1.5">
                        <input
                          type="text"
                          value={item.heading}
                          onChange={(e) =>
                            onChange((prev) => ({
                              ...prev,
                              customSections: prev.customSections.map((c) =>
                                c.id === customSection.id
                                  ? {
                                      ...c,
                                      items: c.items.map((it) =>
                                        it.id === item.id ? { ...it, heading: e.target.value } : it,
                                      ),
                                    }
                                  : c,
                              ),
                            }))
                          }
                          placeholder="Заголовок"
                          className="h-8 flex-1 rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 text-xs"
                        />
                        <input
                          type="text"
                          value={item.period ?? ""}
                          onChange={(e) =>
                            onChange((prev) => ({
                              ...prev,
                              customSections: prev.customSections.map((c) =>
                                c.id === customSection.id
                                  ? {
                                      ...c,
                                      items: c.items.map((it) =>
                                        it.id === item.id ? { ...it, period: e.target.value } : it,
                                      ),
                                    }
                                  : c,
                              ),
                            }))
                          }
                          placeholder="Год"
                          className="h-8 w-20 rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 text-xs"
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            onChange(
                              (prev) => ({
                                ...prev,
                                customSections: prev.customSections.map((c) =>
                                  c.id === customSection.id
                                    ? { ...c, items: c.items.filter((it) => it.id !== item.id) }
                                    : c,
                                ),
                              }),
                              { historyMode: "immediate" },
                            )
                          }
                        >
                          <Trash2 className="h-3.5 w-3.5 text-[var(--danger)]" />
                        </Button>
                      </div>
                      <textarea
                        rows={2}
                        value={item.description}
                        onChange={(e) =>
                          onChange((prev) => ({
                            ...prev,
                            customSections: prev.customSections.map((c) =>
                              c.id === customSection.id
                                ? {
                                    ...c,
                                    items: c.items.map((it) =>
                                      it.id === item.id
                                        ? { ...it, description: e.target.value }
                                        : it,
                                    ),
                                  }
                                : c,
                            ),
                          }))
                        }
                        placeholder="Описание..."
                        className="w-full rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 py-1.5 text-xs"
                      />
                    </div>
                  ))}

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      onChange(
                        (prev) => ({
                          ...prev,
                          customSections: prev.customSections.map((c) =>
                            c.id === customSection.id
                              ? {
                                  ...c,
                                  items: [
                                    ...c.items,
                                    {
                                      id: `${customSection.id}-${Date.now().toString(36)}`,
                                      heading: "Новая запись",
                                      description: "",
                                    },
                                  ],
                                }
                              : c,
                          ),
                        }),
                        { historyMode: "immediate" },
                      )
                    }
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Добавить запись
                  </Button>
                </div>
              )}
            </div>
          );
        }}
      />

      <form
        onSubmit={addCustomSection}
        className="pt-2 border-t border-[var(--border-subtle)] space-y-2"
      >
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
