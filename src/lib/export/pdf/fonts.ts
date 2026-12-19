import "server-only";
import path from "node:path";
import { Font } from "@react-pdf/renderer";
import { STANDARD_SECTION_LABELS } from "@/lib/resume/defaults";
import type {
  CustomSection,
  FontPairId,
  ResumeData,
  SectionKey,
  StandardSectionKey,
} from "@/lib/types/resume";

let fontsRegistered = false;

export function ensurePdfFontsRegistered(): void {
  if (fontsRegistered) return;

  const fontsDir = path.join(process.cwd(), "public", "fonts");

  Font.register({
    family: "Manrope",
    fonts: [
      { src: path.join(fontsDir, "Manrope.ttf"), fontWeight: 400 },
      { src: path.join(fontsDir, "Manrope.ttf"), fontWeight: 600 },
      { src: path.join(fontsDir, "Manrope.ttf"), fontWeight: 700 },
    ],
  });

  Font.register({
    family: "Inter",
    fonts: [
      { src: path.join(fontsDir, "Inter.ttf"), fontWeight: 400 },
      { src: path.join(fontsDir, "Inter.ttf"), fontWeight: 600 },
      { src: path.join(fontsDir, "Inter.ttf"), fontWeight: 700 },
    ],
  });

  Font.register({
    family: "PT Serif",
    fonts: [
      { src: path.join(fontsDir, "PTSerif-Regular.ttf"), fontWeight: 400 },
      { src: path.join(fontsDir, "PTSerif-Bold.ttf"), fontWeight: 600 },
      { src: path.join(fontsDir, "PTSerif-Bold.ttf"), fontWeight: 700 },
    ],
  });

  Font.register({
    family: "IBM Plex Sans",
    fonts: [
      { src: path.join(fontsDir, "IBMPlexSans.ttf"), fontWeight: 400 },
      { src: path.join(fontsDir, "IBMPlexSans.ttf"), fontWeight: 600 },
      { src: path.join(fontsDir, "IBMPlexSans.ttf"), fontWeight: 700 },
    ],
  });

  Font.register({
    family: "JetBrains Mono",
    fonts: [
      { src: path.join(fontsDir, "JetBrainsMono.ttf"), fontWeight: 400 },
      { src: path.join(fontsDir, "JetBrainsMono.ttf"), fontWeight: 600 },
      { src: path.join(fontsDir, "JetBrainsMono.ttf"), fontWeight: 700 },
    ],
  });

  Font.registerHyphenationCallback((word) => [word]);
  fontsRegistered = true;
}

export function resolvePdfFontFamilies(fontPair: FontPairId): {
  body: string;
  heading: string;
  mono: string;
} {
  switch (fontPair) {
    case "ptserif-inter":
      return { body: "Inter", heading: "PT Serif", mono: "JetBrains Mono" };
    case "ibmplex-mono":
      return { body: "IBM Plex Sans", heading: "IBM Plex Sans", mono: "JetBrains Mono" };
    case "inter-mono":
      return { body: "Inter", heading: "Inter", mono: "JetBrains Mono" };
    default:
      return { body: "Manrope", heading: "Manrope", mono: "JetBrains Mono" };
  }
}

export function sanitizePdfImageSrc(dataUrl?: string): string | undefined {
  if (!dataUrl) return undefined;
  const trimmed = dataUrl.trim();
  if (/^data:image\/(png|jpeg|jpg);base64,[A-Za-z0-9+/=\s]+$/i.test(trimmed)) {
    return trimmed;
  }
  return undefined;
}

export function mmToPt(mm: number): number {
  return Math.round(mm * 2.83465);
}

export function getVisiblePdfSections(data: ResumeData): SectionKey[] {
  const hidden = new Set(data.hiddenSections);
  return data.sectionOrder.filter(
    (k) => !hidden.has(k) && hasPdfSectionContent(data, k),
  );
}

export function getPdfSectionTitle(data: ResumeData, key: SectionKey): string {
  if (key.startsWith("custom:")) {
    const id = key.slice("custom:".length);
    return data.customSections.find((s) => s.id === id)?.title ?? "Дополнительно";
  }
  return STANDARD_SECTION_LABELS[key as StandardSectionKey] ?? key;
}

export function getPdfCustomSection(
  data: ResumeData,
  key: SectionKey,
): CustomSection | undefined {
  if (!key.startsWith("custom:")) return undefined;
  const id = key.slice("custom:".length);
  return data.customSections.find((s) => s.id === id);
}

export function hasPdfSectionContent(data: ResumeData, key: SectionKey): boolean {
  switch (key) {
    case "summary":
      return Boolean(data.summary.trim());
    case "experience":
      return data.experience.length > 0;
    case "education":
      return data.education.length > 0;
    case "courses":
      return data.courses.length > 0;
    case "skills":
      return data.skills.length > 0;
    case "languages":
      return data.languages.length > 0;
    case "projects":
      return data.projects.length > 0;
    case "recommendations":
      return data.recommendations.length > 0;
    default: {
      const custom = getPdfCustomSection(data, key);
      return Boolean(custom && custom.items.length > 0);
    }
  }
}

export function formatPdfContacts(data: ResumeData): string[] {
  const list: string[] = [];
  if (data.personal.city) list.push(data.personal.city);
  if (data.personal.workFormat) list.push(data.personal.workFormat);
  if (data.personal.phone) list.push(data.personal.phone);
  if (data.personal.email) list.push(data.personal.email);
  if (data.personal.telegram) list.push(`Telegram: ${data.personal.telegram}`);
  if (data.personal.website) list.push(data.personal.website);
  for (const s of data.personal.socials) {
    if (s.label || s.url) list.push(s.label || s.url);
  }
  return list;
}
