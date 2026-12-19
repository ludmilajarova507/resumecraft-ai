import "server-only";
import React from "react";
import { renderToBuffer } from "@react-pdf/renderer";
import { slugifyTitle } from "@/lib/export/zip/portfolio-zip";
import type { ResumeData, ResumeStyleConfig } from "@/lib/types/resume";
import { ensurePdfFontsRegistered } from "./fonts";
import { ClassicPdf } from "./templates/ClassicPdf";
import { CorporatePdf } from "./templates/CorporatePdf";
import { CreativePdf } from "./templates/CreativePdf";
import { MinimalPdf } from "./templates/MinimalPdf";
import { TechPdf } from "./templates/TechPdf";

export function buildAttachmentHeader(baseName: string, ext: string): string {
  const safeAscii = slugifyTitle(baseName || "resume");
  const utf8Name = `${(baseName || "resume").replace(/[\r\n"\\/]/g, "").trim() || "resume"}.${ext}`;
  return `attachment; filename="${safeAscii}.${ext}"; filename*=UTF-8''${encodeURIComponent(utf8Name)}`;
}

export async function renderResumePdfBuffer(
  data: ResumeData,
  style: ResumeStyleConfig,
): Promise<Buffer> {
  ensurePdfFontsRegistered();

  let element: React.ReactElement;
  switch (style.templateId) {
    case "classic":
      element = React.createElement(ClassicPdf, { data, style });
      break;
    case "minimal":
      element = React.createElement(MinimalPdf, { data, style });
      break;
    case "creative":
      element = React.createElement(CreativePdf, { data, style });
      break;
    case "tech":
      element = React.createElement(TechPdf, { data, style });
      break;
    default:
      element = React.createElement(CorporatePdf, { data, style });
      break;
  }

  return renderToBuffer(element as Parameters<typeof renderToBuffer>[0]);
}
