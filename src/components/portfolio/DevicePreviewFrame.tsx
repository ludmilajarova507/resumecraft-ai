"use client";

import * as React from "react";
import { Lock } from "lucide-react";

export type PreviewDevice = "desktop" | "tablet" | "mobile";

const DEVICE_WIDTHS: Record<PreviewDevice, number> = {
  desktop: 1280,
  tablet: 768,
  mobile: 375,
};

interface DevicePreviewFrameProps {
  device: PreviewDevice;
  slugPreview: string;
  children: React.ReactNode;
}

export function DevicePreviewFrame({
  device,
  slugPreview,
  children,
}: DevicePreviewFrameProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [availableWidth, setAvailableWidth] = React.useState(960);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setAvailableWidth(entry.contentRect.width);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const targetWidth = DEVICE_WIDTHS[device];
  const maxFit = Math.max(280, availableWidth - 32);
  const scale = Math.min(1, maxFit / targetWidth);

  return (
    <div
      ref={containerRef}
      className="flex-1 overflow-auto bg-[var(--bg-canvas)] p-4 sm:p-6 flex justify-center items-start"
    >
      <div
        style={{ width: `${targetWidth * scale}px` }}
        className="shrink-0 flex flex-col"
      >
        <div
          style={{
            width: `${targetWidth}px`,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
          className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-[var(--shadow-sheet)] overflow-hidden"
        >
          {/* Строка браузера */}
          <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-3.5 py-2 text-[11px] text-[var(--text-muted)]">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-0.5 font-mono-code text-[11px] text-[var(--text-secondary)]">
              <Lock className="h-3 w-3 text-[var(--success)]" />
              <span>/p/{slugPreview}</span>
            </div>
            <span className="font-mono-code">{targetWidth}px</span>
          </div>

          <div className="min-h-[680px] max-h-[820px] overflow-y-auto">{children}</div>
        </div>
      </div>
    </div>
  );
}
