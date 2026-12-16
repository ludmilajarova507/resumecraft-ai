import type { ResumeStyleConfig } from "@/lib/types/resume";

export const A4_WIDTH_PX = 794;
export const A4_HEIGHT_PX = 1123;

export interface PageSlice {
  pageNumber: number;
  startY: number;
  endY: number;
  fillPercent: number;
}

export interface PaginationReport {
  totalHeightPx: number;
  totalPages: number;
  firstPageFillPercent: number;
  lastPageFillPercent: number;
  isOverflowingOnePage: boolean;
  overflowPx: number;
  slices: PageSlice[];
}

export function computeA4Pagination(
  sheetElement: HTMLElement,
  pageMarginMm: number,
): PaginationReport {
  const totalHeightPx = Math.max(A4_HEIGHT_PX, Math.ceil(sheetElement.scrollHeight));
  const firstPageFillPercent = Math.round((sheetElement.scrollHeight / A4_HEIGHT_PX) * 100);

  if (sheetElement.scrollHeight <= A4_HEIGHT_PX + 10) {
    return {
      totalHeightPx,
      totalPages: 1,
      firstPageFillPercent: Math.min(100, firstPageFillPercent),
      lastPageFillPercent: Math.min(100, firstPageFillPercent),
      isOverflowingOnePage: false,
      overflowPx: 0,
      slices: [
        {
          pageNumber: 1,
          startY: 0,
          endY: A4_HEIGHT_PX,
          fillPercent: Math.min(100, firstPageFillPercent),
        },
      ],
    };
  }

  const rootRect = sheetElement.getBoundingClientRect();
  const blocks = Array.from(
    sheetElement.querySelectorAll<HTMLElement>("[data-a4-block='true']"),
  )
    .map((el) => {
      const rect = el.getBoundingClientRect();
      return {
        top: Math.max(0, Math.floor(rect.top - rootRect.top)),
        bottom: Math.max(0, Math.ceil(rect.bottom - rootRect.top)),
        height: rect.height,
      };
    })
    .filter((b) => b.height > 4);

  const headings = Array.from(
    sheetElement.querySelectorAll<HTMLElement>("[data-a4-heading='true']"),
  ).map((el) => {
    const rect = el.getBoundingClientRect();
    return {
      top: Math.max(0, Math.floor(rect.top - rootRect.top)),
      bottom: Math.max(0, Math.ceil(rect.bottom - rootRect.top)),
    };
  });

  const marginPx = Math.round(pageMarginMm * 3.78);
  const safeBottomPadding = Math.max(24, Math.min(56, marginPx));
  const maxContentHeightPerPage = A4_HEIGHT_PX - safeBottomPadding;

  const slices: PageSlice[] = [];
  let cursorY = 0;
  let pageNumber = 1;
  const maxPages = 12;

  while (cursorY < totalHeightPx - 8 && pageNumber <= maxPages) {
    const idealBreak = cursorY + maxContentHeightPerPage;
    if (idealBreak >= totalHeightPx - 8) {
      const used = totalHeightPx - cursorY;
      slices.push({
        pageNumber,
        startY: cursorY,
        endY: totalHeightPx,
        fillPercent: Math.min(100, Math.round((used / A4_HEIGHT_PX) * 100)),
      });
      break;
    }

    let safeBreak = idealBreak;

    // Не разрезаем атомарный блок посередине
    const crossing = blocks.find(
      (b) =>
        b.top > cursorY + 60 &&
        b.top < safeBreak &&
        b.bottom > safeBreak &&
        b.height < maxContentHeightPerPage * 0.5,
    );
    if (crossing) {
      safeBreak = crossing.top;
    }

    // Защита заголовков от отрыва (keepWithNext)
    const orphanHeading = headings.find(
      (h) => h.top > cursorY + 60 && h.top < safeBreak && h.bottom >= safeBreak - 36,
    );
    if (orphanHeading) {
      safeBreak = orphanHeading.top;
    }

    if (safeBreak <= cursorY + 140) {
      safeBreak = idealBreak;
    }

    const usedHeight = safeBreak - cursorY;
    slices.push({
      pageNumber,
      startY: cursorY,
      endY: safeBreak,
      fillPercent: Math.min(100, Math.round((usedHeight / A4_HEIGHT_PX) * 100)),
    });

    cursorY = safeBreak;
    pageNumber += 1;
  }

  const last = slices[slices.length - 1];
  return {
    totalHeightPx,
    totalPages: slices.length,
    firstPageFillPercent,
    lastPageFillPercent: last?.fillPercent ?? 100,
    isOverflowingOnePage: slices.length > 1,
    overflowPx: Math.max(0, Math.round(sheetElement.scrollHeight - A4_HEIGHT_PX)),
    slices,
  };
}

export function computeCompactedStyle(
  style: ResumeStyleConfig,
): Partial<ResumeStyleConfig> {
  return {
    fontSizePt: Math.max(9, Number((style.fontSizePt - 0.5).toFixed(1))),
    lineHeight: Math.max(1.25, Number((style.lineHeight - 0.05).toFixed(2))),
    pageMarginMm: Math.max(10, style.pageMarginMm - 2),
    sectionGapPx: Math.max(10, style.sectionGapPx - 2),
  };
}
