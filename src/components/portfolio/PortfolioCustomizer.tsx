"use client";

import * as React from "react";
import { arrayMove } from "@dnd-kit/sortable";
import { Eye, EyeOff, GripVertical, ImagePlus, Trash2 } from "lucide-react";
import { SortableList } from "@/components/editor/SortableList";
import {
  PORTFOLIO_SECTION_LABELS,
  PORTFOLIO_TEMPLATE_META,
} from "@/components/templates/portfolio/portfolio-utils";
import { Button } from "@/components/ui/Button";
import { ColorPicker } from "@/components/ui/ColorPicker";
import { Select } from "@/components/ui/Select";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/components/ui/cn";
import { FONT_PAIR_META } from "@/lib/resume/defaults";
import { compressCoverImage, readFileAsDataUrl } from "@/lib/storage/image-utils";
import type {
  FontPairId,
  PortfolioConfig,
  PortfolioSectionKey,
  ResumeData,
} from "@/lib/types/resume";

interface PortfolioCustomizerProps {
  resumeData: ResumeData;
  config: PortfolioConfig;
  onChangeConfig: (patch: Partial<PortfolioConfig>) => void;
  onChangeProjectCover: (projectId: string, imageDataUrl?: string) => void;
}

export function PortfolioCustomizer({
  resumeData,
  config,
  onChangeConfig,
  onChangeProjectCover,
}: PortfolioCustomizerProps) {
  const { showToast } = useToast();

  const handleCoverUpload = async (
    projectId: string,
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const raw = await readFileAsDataUrl(file);
      const compressed = await compressCoverImage(raw);
      onChangeProjectCover(projectId, compressed);
      showToast("Обложка проекта добавлена и сжата.", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Ошибка загрузки обложки", "warning");
    }
  };

  const toggleSection = (key: PortfolioSectionKey) => {
    const hidden = config.hiddenSections.includes(key);
    onChangeConfig({
      hiddenSections: hidden
        ? config.hiddenSections.filter((k) => k !== key)
        : [...config.hiddenSections, key],
    });
  };

  return (
    <div className="space-y-5 overflow-y-auto h-full pr-1">
      {/* 4 шаблона сайта */}
      <div>
        <span className="text-xs font-semibold text-[var(--text-secondary)] block mb-2">
          Шаблон сайта-портфолио (4)
        </span>
        <div className="space-y-2">
          {PORTFOLIO_TEMPLATE_META.map((tpl) => {
            const active = config.templateId === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onChangeConfig({ templateId: tpl.id })}
                className={cn(
                  "w-full rounded-lg border p-2.5 text-left transition-all cursor-pointer",
                  active
                    ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] hover:border-[var(--border-strong)]",
                )}
              >
                <div className="text-xs font-semibold text-[var(--text-primary)]">{tpl.name}</div>
                <div className="text-[11px] text-[var(--text-muted)] mt-0.5 leading-snug">
                  {tpl.description}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Тема, акцент, шрифт и анимации */}
      <div className="space-y-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Тема сайта</span>
          <div className="flex gap-1">
            <Button
              size="sm"
              variant={config.themeMode === "light" ? "primary" : "outline"}
              onClick={() => onChangeConfig({ themeMode: "light" })}
            >
              Светлая
            </Button>
            <Button
              size="sm"
              variant={config.themeMode === "dark" ? "primary" : "outline"}
              onClick={() => onChangeConfig({ themeMode: "dark" })}
            >
              Тёмная
            </Button>
          </div>
        </div>

        <ColorPicker
          label="Акцентный цвет сайта"
          value={config.accentColor}
          onChange={(hex) => onChangeConfig({ accentColor: hex })}
        />

        <Select
          label="Шрифтовая пара"
          value={config.fontPair}
          onChange={(val) => onChangeConfig({ fontPair: val as FontPairId })}
          options={FONT_PAIR_META.map((f) => ({ value: f.id, label: f.label }))}
        />

        <Select
          label="Уровень анимаций"
          value={config.animationLevel}
          onChange={(val) =>
            onChangeConfig({
              animationLevel: val as PortfolioConfig["animationLevel"],
            })
          }
          options={[
            { value: "none", label: "Без анимаций" },
            { value: "subtle", label: "Деликатные переходы" },
            { value: "expressive", label: "Выразительный hover/motion" },
          ]}
        />

        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-[var(--text-secondary)]">
            Подзаголовок главного экрана (опционально)
          </span>
          <input
            type="text"
            value={config.heroTagline ?? ""}
            onChange={(e) => onChangeConfig({ heroTagline: e.target.value })}
            placeholder={resumeData.targetRole || "Проектирую быстрые интерфейсы..."}
            className="h-8 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
          />
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={config.showDownloadResumeButton}
            onChange={(e) =>
              onChangeConfig({ showDownloadResumeButton: e.target.checked })
            }
          />
          <span>Кнопка «Скачать резюме (PDF)» на сайте</span>
        </label>
      </div>

      {/* Порядок и видимость секций */}
      <div>
        <span className="text-xs font-semibold text-[var(--text-secondary)] block mb-2">
          Порядок секций сайта (drag-and-drop)
        </span>
        <SortableList
          items={config.sectionOrder.map((id) => ({ id }))}
          onReorder={(oldIdx, newIdx) =>
            onChangeConfig({
              sectionOrder: arrayMove(config.sectionOrder, oldIdx, newIdx),
            })
          }
          className="space-y-1.5"
          renderItem={({ id }, handleProps) => {
            const hidden = config.hiddenSections.includes(id);
            return (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-2.5 py-2">
                <div className="flex items-center gap-2 min-w-0">
                  <button
                    type="button"
                    aria-label={`Перетащить секцию ${PORTFOLIO_SECTION_LABELS[id]}`}
                    className="cursor-grab active:cursor-grabbing text-[var(--text-muted)] touch-none"
                    {...handleProps.attributes}
                    {...(handleProps.listeners as React.HTMLAttributes<HTMLElement>)}
                  >
                    <GripVertical className="h-4 w-4" />
                  </button>
                  <span
                    className={
                      hidden
                        ? "text-xs text-[var(--text-muted)] line-through truncate"
                        : "text-xs font-medium text-[var(--text-primary)] truncate"
                    }
                  >
                    {PORTFOLIO_SECTION_LABELS[id]}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleSection(id)}
                  title={hidden ? "Показать секцию" : "Скрыть секцию"}
                >
                  {hidden ? (
                    <EyeOff className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                  ) : (
                    <Eye className="h-3.5 w-3.5 text-[var(--accent)]" />
                  )}
                </Button>
              </div>
            );
          }}
        />
      </div>

      {/* Обложки галереи проектов */}
      {resumeData.projects.length > 0 && (
        <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
          <span className="text-xs font-semibold text-[var(--text-secondary)] block">
            Обложки для галереи проектов
          </span>
          {resumeData.projects.map((prj) => (
            <div
              key={prj.id}
              className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-2.5"
            >
              <div className="flex items-center gap-2 min-w-0">
                {prj.imageDataUrl ? (
                  <img
                    src={prj.imageDataUrl}
                    alt={prj.name}
                    className="h-9 w-12 rounded object-cover border border-[var(--border-strong)] shrink-0"
                  />
                ) : (
                  <div className="h-9 w-12 rounded border border-dashed border-[var(--border-strong)] flex items-center justify-center text-[10px] text-[var(--text-muted)] shrink-0">
                    Нет
                  </div>
                )}
                <span className="text-xs font-medium text-[var(--text-primary)] truncate">
                  {prj.name}
                </span>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <label className="inline-flex items-center gap-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 py-1 text-[11px] font-medium cursor-pointer hover:bg-[var(--bg-surface-hover)]">
                  <ImagePlus className="h-3.5 w-3.5" />
                  <span>Фото</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => handleCoverUpload(prj.id, e)}
                  />
                </label>
                {prj.imageDataUrl && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onChangeProjectCover(prj.id, undefined)}
                    title="Удалить обложку"
                  >
                    <Trash2 className="h-3.5 w-3.5 text-[var(--danger)]" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
