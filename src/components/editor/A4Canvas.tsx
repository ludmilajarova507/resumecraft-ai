"use client";

import * as React from "react";
import { AlertTriangle, CheckCircle2, Layers, Minimize2 } from "lucide-react";
import { A4TemplateRenderer } from "@/components/templates/a4/A4TemplateRenderer";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import {
  A4_HEIGHT_PX,
  A4_WIDTH_PX,
  computeA4Pagination,
  type PaginationReport,
} from "@/lib/resume/pagination";
import type {
  ResumeData,
  ResumeStyleConfig,
  VacancyHighlight,
} from "@/lib/types/resume";

interface A4CanvasProps {
  data: ResumeData;
  style: ResumeStyleConfig;
  highlights?: VacancyHighlight[];
  showHighlights: boolean;
  activeRequirement?: string | null;
  zoom: "fit" | number;
  onCompactOnePage: () => void;
  onPatchData?: (updater: (prev: ResumeData) => ResumeData) => void;
}

const DEFAULT_REPORT: PaginationReport = {
  totalHeightPx: A4_HEIGHT_PX,
  totalPages: 1,
  firstPageFillPercent: 95,
  lastPageFillPercent: 95,
  isOverflowingOnePage: false,
  overflowPx: 0,
  slices: [{ pageNumber: 1, startY: 0, endY: A4_HEIGHT_PX, fillPercent: 95 }],
};

export function A4Canvas({
  data,
  style,
  highlights = [],
  showHighlights,
  activeRequirement = null,
  zoom,
  onCompactOnePage,
  onPatchData,
}: A4CanvasProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const measureRef = React.useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = React.useState(820);
  const [viewMode, setViewMode] = React.useState<"paged" | "continuous">("paged");
  const [report, setReport] = React.useState<PaginationReport>(DEFAULT_REPORT);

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

  const recalculatePagination = React.useCallback(() => {
    const host = measureRef.current;
    if (!host) return;
    const sheet = host.firstElementChild as HTMLElement | null;
    if (!sheet) return;
    const nextReport = computeA4Pagination(sheet, style.pageMarginMm);
    setReport(nextReport);
  }, [style.pageMarginMm]);

  React.useEffect(() => {
    const raf = window.requestAnimationFrame(recalculatePagination);
    return () => window.cancelAnimationFrame(raf);
  }, [data, style, highlights, showHighlights, recalculatePagination]);

  React.useEffect(() => {
    const host = measureRef.current;
    if (!host) return;
    const observer = new ResizeObserver(() => {
      recalculatePagination();
    });
    observer.observe(host);
    return () => observer.disconnect();
  }, [recalculatePagination]);

  React.useEffect(() => {
    if (!showHighlights || !activeRequirement || !containerRef.current) return;
    const target = containerRef.current.querySelector<HTMLElement>(
      "[data-highlight-active='true']",
    );
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [activeRequirement, showHighlights]);

  const scale = React.useMemo(() => {
    if (zoom !== "fit") return zoom;
    const available = Math.max(280, containerWidth - 32);
    return Math.min(1, available / A4_WIDTH_PX);
  }, [zoom, containerWidth]);

  return (
    <div className="flex flex-col h-full">
      {/* Полоса контроля переполнения A4 */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2 text-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-mono-code font-medium text-[var(--text-secondary)]">
            A4 • 210 × 297 мм
          </span>
          <span className="text-[var(--text-muted)]">|</span>
          <span className="font-medium text-[var(--text-primary)]">
            Страниц: {report.totalPages} ({report.firstPageFillPercent}% листа 1)
          </span>
          {report.totalPages > 1 && (
            <Tabs<"paged" | "continuous">
              size="sm"
              value={viewMode}
              onChange={setViewMode}
              items={[
                { id: "paged", label: "По листам", icon: <Layers className="h-3 w-3" /> },
                { id: "continuous", label: "Лентой" },
              ]}
            />
          )}
        </div>

        <div className="flex items-center gap-2">
          {report.isOverflowingOnePage ? (
            <>
              <span className="inline-flex items-center gap-1 text-[var(--warning)] font-medium">
                <AlertTriangle className="h-3.5 w-3.5" />
                +{report.overflowPx}px за 1 лист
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

      {/* Скрытый измерительный рендер A4 в масштабе 1:1 */}
      <div
        ref={measureRef}
        aria-hidden="true"
        style={{
          position: "fixed",
          left: "-99999px",
          top: 0,
          width: `${A4_WIDTH_PX}px`,
          pointerEvents: "none",
          visibility: "hidden",
        }}
      >
        <A4TemplateRenderer
          data={data}
          style={style}
          highlights={highlights}
          showHighlights={showHighlights}
        />
      </div>

      {/* Рабочий стол с листами A4 */}
      <div
        ref={containerRef}
        className="flex-1 overflow-auto p-4 sm:p-6 flex flex-col items-center gap-6 bg-[var(--bg-canvas)]"
      >
        {report.totalPages === 1 || viewMode === "continuous" ? (
          <div
            style={{
              width: `${A4_WIDTH_PX * scale}px`,
              height: `${Math.max(A4_HEIGHT_PX, report.totalHeightPx) * scale}px`,
            }}
            className="relative shrink-0"
          >
            <div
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
                activeRequirement={activeRequirement}
                onPatchData={onPatchData}
              />
            </div>
          </div>
        ) : (
          report.slices.map((slice) => {
            const sliceHeight = Math.max(120, slice.endY - slice.startY);
            return (
              <div key={slice.pageNumber} className="flex flex-col items-center gap-1.5">
                <div className="flex items-center justify-between w-full text-[11px] text-[var(--text-muted)] px-1">
                  <span>
                    Страница {slice.pageNumber} из {report.totalPages}
                  </span>
                  <span>Заполнение: {slice.fillPercent}%</span>
                </div>
                <div
                  style={{
                    width: `${A4_WIDTH_PX * scale}px`,
                    height: `${A4_HEIGHT_PX * scale}px`,
                    backgroundColor: style.backgroundColor,
                  }}
                  className="relative shrink-0 overflow-hidden shadow-[var(--shadow-sheet)]"
                >
                  <div
                    style={{
                      transform: `scale(${scale})`,
                      transformOrigin: "top left",
                      width: `${A4_WIDTH_PX}px`,
                      height: `${A4_HEIGHT_PX}px`,
                      backgroundColor: style.backgroundColor,
                      overflow: "hidden",
                      position: "relative",
                    }}
                  >
                    <div
                      style={{
                        height: `${sliceHeight}px`,
                        overflow: "hidden",
                        position: "relative",
                      }}
                    >
                      <div style={{ transform: `translateY(-${slice.startY}px)` }}>
                        <A4TemplateRenderer
                          data={data}
                          style={style}
                          highlights={highlights}
                          showHighlights={showHighlights}
                          activeRequirement={activeRequirement}
                          onPatchData={slice.pageNumber === 1 ? onPatchData : undefined}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
