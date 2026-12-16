"use client";

import { TemplateThumb } from "@/components/dashboard/TemplateThumb";
import { ColorPicker } from "@/components/ui/ColorPicker";
import { Select } from "@/components/ui/Select";
import { Slider } from "@/components/ui/Slider";
import { cn } from "@/components/ui/cn";
import {
  FONT_PAIR_META,
  PALETTE_PRESETS,
  TEMPLATE_META,
} from "@/lib/resume/defaults";
import type { FontPairId, ResumeStyleConfig } from "@/lib/types/resume";

interface StyleConfiguratorProps {
  style: ResumeStyleConfig;
  onChange: (patch: Partial<ResumeStyleConfig>) => void;
}

export function StyleConfigurator({ style, onChange }: StyleConfiguratorProps) {
  return (
    <div className="space-y-5 overflow-y-auto h-full pr-1">
      {/* 5 шаблонов */}
      <div>
        <span className="text-xs font-semibold text-[var(--text-secondary)] block mb-2">
          Шаблон A4 (5 композиций)
        </span>
        <div className="grid grid-cols-2 gap-2">
          {TEMPLATE_META.map((tpl) => {
            const active = style.templateId === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onChange({ templateId: tpl.id })}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg border p-2 text-left transition-all cursor-pointer",
                  active
                    ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] hover:border-[var(--border-strong)]",
                )}
              >
                <div className="h-14 w-10 shrink-0">
                  <TemplateThumb templateId={tpl.id} accentColor={style.accentColor} />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-[var(--text-primary)] truncate">
                    {tpl.name}
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)] line-clamp-2 leading-tight mt-0.5">
                    {tpl.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Готовые палитры */}
      <div>
        <span className="text-xs font-semibold text-[var(--text-secondary)] block mb-2">
          Палитры оформления
        </span>
        <div className="grid grid-cols-2 gap-1.5">
          {PALETTE_PRESETS.map((preset) => {
            const active =
              preset.accentColor.toLowerCase() === style.accentColor.toLowerCase() &&
              preset.backgroundColor.toLowerCase() === style.backgroundColor.toLowerCase();
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() =>
                  onChange({
                    accentColor: preset.accentColor,
                    secondaryColor: preset.secondaryColor,
                    backgroundColor: preset.backgroundColor,
                    textColor: preset.textColor,
                  })
                }
                className={cn(
                  "flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left text-[11px] font-medium cursor-pointer",
                  active
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]"
                    : "border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]",
                )}
              >
                <span
                  className="h-3.5 w-3.5 rounded-full shrink-0 border border-black/10"
                  style={{ backgroundColor: preset.accentColor }}
                />
                <span className="truncate">{preset.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Ручные цвета */}
      <div className="space-y-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3">
        <ColorPicker
          label="Акцентный цвет"
          value={style.accentColor}
          onChange={(hex) => onChange({ accentColor: hex })}
        />
        <ColorPicker
          label="Фон листа A4"
          value={style.backgroundColor}
          swatches={["#FFFFFF", "#FFFEFA", "#F8FAFC", "#FAF8F5"]}
          onChange={(hex) => onChange({ backgroundColor: hex })}
        />
        <ColorPicker
          label="Цвет основного текста"
          value={style.textColor}
          swatches={["#14171F", "#111827", "#1C1917", "#0F172A", "#27272A"]}
          onChange={(hex) => onChange({ textColor: hex })}
        />
      </div>

      {/* Типографика и геометрия */}
      <Select
        label="Шрифтовая пара (кириллица)"
        value={style.fontPair}
        onChange={(val) => onChange({ fontPair: val as FontPairId })}
        options={FONT_PAIR_META.map((f) => ({ value: f.id, label: f.label }))}
      />

      <div className="space-y-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3">
        <Slider
          label="Размер текста"
          value={style.fontSizePt}
          min={9}
          max={12}
          step={0.5}
          unit=" pt"
          onChange={(val) => onChange({ fontSizePt: val })}
        />
        <Slider
          label="Межстрочный интервал"
          value={style.lineHeight}
          min={1.25}
          max={1.6}
          step={0.05}
          onChange={(val) => onChange({ lineHeight: val })}
        />
        <Slider
          label="Поля страницы A4"
          value={style.pageMarginMm}
          min={10}
          max={22}
          step={1}
          unit=" мм"
          onChange={(val) => onChange({ pageMarginMm: val })}
        />
        <Slider
          label="Отступ между секциями"
          value={style.sectionGapPx}
          min={10}
          max={24}
          step={1}
          unit=" px"
          onChange={(val) => onChange({ sectionGapPx: val })}
        />
      </div>
    </div>
  );
}
