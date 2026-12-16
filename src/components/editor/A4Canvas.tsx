"use client";

import * as React from "react";
import { AlertTriangle, CheckCircle2, Minimize2 } from "lucide-react";
import { A4TemplateRenderer } from "@/components/templates/a4/A4TemplateRenderer";
import { Button } from "@/components/ui/Button";
import type { ResumeData, ResumeStyleConfig, VacancyHighlight } from "@/lib/types/resume";

interface A4CanvasProps {
  data: ResumeData;
  style: ResumeStyleConfig;
  highlights?: VacancyHighlight[];
  showHighlights: boolean;
  zoom: "fit" | number;
  onCompactOnePage: () => void;
}

const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;

export function A4Canvas({
  data,
  style,
  highlights = [],
  showHighlights,
  zoom,
  onCompactOnePage,
}: A4CanvasProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const sheetRef = React.useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = React.useState(820);
  const [contentHeight, setContentHeight] = React.useState(A4_HEIGHT_PX);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContainerWidth(entry.contentRect.width);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    const el = sheetRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setContentHeight(Math.round(entry.contentRect.height));
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const scale = React.useMemo(() => {
    if (zoom !== "fit") return zoom;
    const available = Math.max(280, containerWidth - 32);
    return Math.min(1, available / A4_WIDTH_PX);
  }, [zoom, containerWidth]);

  const estimatedPages = Math.max(1, Math.ceil(contentHeight / A4_HEIGHT_PX));
  const fillPercent = Math.round((contentHeight / A4_HEIGHT_PX) * 100);
  const isOverflowing = contentHeight > A4_HEIGHT_PX + 12;

  return (
    <div className="flex flex-col h-full">
      {/* Полоса контроля переполнения A4 */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs">
        <div className="flex items-center gap-3">
          <span className="font-mono-code font-medium text-[var(--text-secondary)]">
            A4 • 210 × 297 мм
          </span>
          <span className="text-[var(--text-muted)]">|</span>
          <span className="font-medium text-[var(--text-primary)]">
            Страниц: {estimatedPages} ({fillPercent}% первого листа)
          </span>
        </div>

        <div className="flex items-center gap-2">
          {isOverflowing ? (
            <>
              <span className="inline-flex items-center gap-1 text-[var(--warning)] font-medium">
                <AlertTriangle className="h-3.5 w-3.5" />
                Выходит за 1 лист
              </span>
              <Button variant="outline" size="sm" onClick={onCompactOnePage}>
                <Minimize2 className="h-3.5 w-3.5" />
                Уплотнить под 1 стр.
              </Button>
            </>
          ) : (
            <span className="inline-flex items-center gap-1 text-[var(--success)] font-medium">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Умещается на 1 лист
            </span>
          )}
        </div>
      </div>

      {/* Рабочий стол с листом A4 */}
      <div
        ref={containerRef}
        className="flex-1 overflow-auto p-4 sm:p-6 flex justify-center items-start bg-[var(--bg-canvas)]"
      >
        <div
          style={{
            width: `${A4_WIDTH_PX * scale}px`,
            height: `${Math.max(A4_HEIGHT_PX, contentHeight) * scale}px`,
          }}
          className="relative shrink-0"
        >
          <div
            ref={sheetRef}
            style={{
              transform: `scale(${scale})`,
              transformOrigin: "top left",
              width: `${A4_WIDTH_PX}px`,
            }}
          >
            <A4TemplateRenderer
              data={data}
              style={style}
              highlights={highlights}
              showHighlights={showHighlights}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
