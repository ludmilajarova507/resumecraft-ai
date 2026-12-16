"use client";

import { cn } from "@/components/ui/cn";
import { FONT_PAIR_META } from "@/lib/resume/defaults";
import type { PortfolioConfig, ResumeData } from "@/lib/types/resume";
import { BentoGridSite } from "./BentoGridSite";
import { EditorialStudioSite } from "./EditorialStudioSite";
import { MinimalMonographSite } from "./MinimalMonographSite";
import { TechShowcaseSite } from "./TechShowcaseSite";

interface PortfolioSiteRendererProps {
  resumeData: ResumeData;
  config: PortfolioConfig;
  downloadResumeHref?: string;
  onDownloadResumeClick?: () => void;
}

export function PortfolioSiteRenderer({
  resumeData,
  config,
  downloadResumeHref,
  onDownloadResumeClick,
}: PortfolioSiteRendererProps) {
  const fontClass =
    FONT_PAIR_META.find((item) => item.id === config.fontPair)?.className ??
    "a4-font-manrope-inter";

  return (
    <div
      className={cn("@container w-full min-h-full", fontClass)}
      style={{ fontFamily: "var(--a4-body-font)" }}
    >
      {config.templateId === "editorial-studio" && (
        <EditorialStudioSite
          data={resumeData}
          config={config}
          downloadResumeHref={downloadResumeHref}
          onDownloadResumeClick={onDownloadResumeClick}
        />
      )}
      {config.templateId === "bento-grid" && (
        <BentoGridSite
          data={resumeData}
          config={config}
          downloadResumeHref={downloadResumeHref}
          onDownloadResumeClick={onDownloadResumeClick}
        />
      )}
      {config.templateId === "minimal-monograph" && (
        <MinimalMonographSite
          data={resumeData}
          config={config}
          downloadResumeHref={downloadResumeHref}
          onDownloadResumeClick={onDownloadResumeClick}
        />
      )}
      {config.templateId === "tech-showcase" && (
        <TechShowcaseSite
          data={resumeData}
          config={config}
          downloadResumeHref={downloadResumeHref}
          onDownloadResumeClick={onDownloadResumeClick}
        />
      )}
    </div>
  );
}
