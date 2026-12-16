"use client";

import { FONT_PAIR_META } from "@/lib/resume/defaults";
import { cn } from "@/components/ui/cn";
import type {
  ResumeData,
  ResumeStyleConfig,
  VacancyHighlight,
} from "@/lib/types/resume";
import { ClassicA4 } from "./ClassicA4";
import { MinimalA4 } from "./MinimalA4";
import { CorporateA4 } from "./CorporateA4";
import { CreativeA4 } from "./CreativeA4";
import { TechA4 } from "./TechA4";

interface A4TemplateRendererProps {
  data: ResumeData;
  style: ResumeStyleConfig;
  highlights?: VacancyHighlight[];
  showHighlights?: boolean;
  activeRequirement?: string | null;
  onPatchData?: (updater: (prev: ResumeData) => ResumeData) => void;
}

export function A4TemplateRenderer({
  data,
  style,
  highlights = [],
  showHighlights = false,
  activeRequirement = null,
  onPatchData,
}: A4TemplateRendererProps) {
  const fontClass =
    FONT_PAIR_META.find((item) => item.id === style.fontPair)?.className ??
    "a4-font-manrope-inter";

  return (
    <div
      className={cn("a4-sheet", fontClass)}
      style={{
        backgroundColor: style.backgroundColor,
        color: style.textColor,
        fontSize: `${style.fontSizePt}pt`,
        lineHeight: style.lineHeight,
      }}
    >
      {style.templateId === "classic" && (
        <ClassicA4
          data={data}
          style={style}
          highlights={highlights}
          showHighlights={showHighlights}
          activeRequirement={activeRequirement}
          onPatchData={onPatchData}
        />
      )}
      {style.templateId === "minimal" && (
        <MinimalA4
          data={data}
          style={style}
          highlights={highlights}
          showHighlights={showHighlights}
          activeRequirement={activeRequirement}
          onPatchData={onPatchData}
        />
      )}
      {style.templateId === "corporate" && (
        <CorporateA4
          data={data}
          style={style}
          highlights={highlights}
          showHighlights={showHighlights}
          activeRequirement={activeRequirement}
          onPatchData={onPatchData}
        />
      )}
      {style.templateId === "creative" && (
        <CreativeA4
          data={data}
          style={style}
          highlights={highlights}
          showHighlights={showHighlights}
          activeRequirement={activeRequirement}
          onPatchData={onPatchData}
        />
      )}
      {style.templateId === "tech" && (
        <TechA4
          data={data}
          style={style}
          highlights={highlights}
          showHighlights={showHighlights}
          activeRequirement={activeRequirement}
          onPatchData={onPatchData}
        />
      )}
    </div>
  );
}
