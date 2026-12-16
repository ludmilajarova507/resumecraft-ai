"use client";

import * as React from "react";
import { cn } from "./cn";

interface ColorPickerProps {
  label: string;
  value: string;
  onChange: (hex: string) => void;
  swatches?: string[];
}

const DEFAULT_SWATCHES = [
  "#1D4ED8",
  "#0F766E",
  "#9A3412",
  "#334155",
  "#7C2D12",
  "#4338CA",
  "#111827",
  "#FFFFFF",
];

export function ColorPicker({
  label,
  value,
  onChange,
  swatches = DEFAULT_SWATCHES,
}: ColorPickerProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-[var(--text-secondary)]">{label}</span>
        <span className="font-mono-code text-[11px] text-[var(--text-muted)] uppercase">
          {value}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        {swatches.map((hex) => {
          const active = value.toLowerCase() === hex.toLowerCase();
          return (
            <button
              key={hex}
              type="button"
              onClick={() => onChange(hex)}
              title={hex}
              aria-label={`${label}: ${hex}`}
              className={cn(
                "h-6 w-6 rounded-md border transition-transform cursor-pointer",
                active
                  ? "ring-2 ring-[var(--accent)] ring-offset-1 ring-offset-[var(--bg-surface)] scale-105 border-[var(--border-strong)]"
                  : "border-[var(--border-strong)] hover:scale-105",
              )}
              style={{ backgroundColor: hex }}
            />
          );
        })}
        <label
          title="Выбрать произвольный цвет"
          className="relative inline-flex h-6 w-7 items-center justify-center rounded-md border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface-muted)] text-[10px] font-medium text-[var(--text-secondary)] cursor-pointer hover:border-[var(--accent)]"
        >
          <span>+</span>
          <input
            type="color"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className="absolute inset-0 opacity-0 cursor-pointer"
            aria-label={`${label} — свой цвет`}
          />
        </label>
      </div>
    </div>
  );
}
