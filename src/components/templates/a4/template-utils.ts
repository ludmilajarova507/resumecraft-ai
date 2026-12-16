import type {
  CustomSection,
  ResumeData,
  ResumeStyleConfig,
  SectionKey,
  StandardSectionKey,
  VacancyHighlight,
} from "@/lib/types/resume";
import { STANDARD_SECTION_LABELS } from "@/lib/resume/defaults";

export interface A4TemplateProps {
  data: ResumeData;
  style: ResumeStyleConfig;
  highlights?: VacancyHighlight[];
  showHighlights?: boolean;
  activeRequirement?: string | null;
  onPatchData?: (updater: (prev: ResumeData) => ResumeData) => void;
}

export function getVisibleSections(data: ResumeData): SectionKey[] {
  const hidden = new Set(data.hiddenSections);
  return data.sectionOrder.filter((key) => !hidden.has(key));
}

export function getSectionTitle(data: ResumeData, key: SectionKey): string {
  if (key.startsWith("custom:")) {
    const id = key.slice("custom:".length);
    return data.customSections.find((s) => s.id === id)?.title ?? "Дополнительно";
  }
  return STANDARD_SECTION_LABELS[key as StandardSectionKey] ?? key;
}

export function getCustomSection(data: ResumeData, key: SectionKey): CustomSection | undefined {
  if (!key.startsWith("custom:")) return undefined;
  const id = key.slice("custom:".length);
  return data.customSections.find((s) => s.id === id);
}

export function hasSectionContent(data: ResumeData, key: SectionKey): boolean {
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
      const custom = getCustomSection(data, key);
      return Boolean(custom && custom.items.length > 0);
    }
  }
}

export function formatContactsLine(data: ResumeData): string[] {
  const items: string[] = [];
  if (data.personal.city) items.push(data.personal.city);
  if (data.personal.workFormat) items.push(data.personal.workFormat);
  if (data.personal.phone) items.push(data.personal.phone);
  if (data.personal.email) items.push(data.personal.email);
  if (data.personal.telegram) items.push(`Telegram: ${data.personal.telegram}`);
  if (data.personal.website) items.push(data.personal.website);
  for (const s of data.personal.socials) {
    items.push(s.label || s.url);
  }
  return items;
}

export function makePatchHelpers(
  onPatchData?: (updater: (prev: ResumeData) => ResumeData) => void,
) {
  if (!onPatchData) {
    return {
      fullName: undefined,
      targetRole: undefined,
      summary: undefined,
      experienceField: () => undefined,
      bulletText: () => undefined,
      projectField: () => undefined,
    };
  }

  return {
    fullName: (next: string) =>
      onPatchData((prev) => ({
        ...prev,
        personal: { ...prev.personal, fullName: next },
      })),
    targetRole: (next: string) =>
      onPatchData((prev) => ({
        ...prev,
        targetRole: next,
      })),
    summary: (next: string) =>
      onPatchData((prev) => ({
        ...prev,
        summary: next,
      })),
    experienceField:
      (expId: string, field: "position" | "company") => (next: string) =>
        onPatchData((prev) => ({
          ...prev,
          experience: prev.experience.map((item) =>
            item.id === expId ? { ...item, [field]: next } : item,
          ),
        })),
    bulletText: (expId: string, bulletId: string) => (next: string) =>
      onPatchData((prev) => ({
        ...prev,
        experience: prev.experience.map((item) =>
          item.id === expId
            ? {
                ...item,
                bullets: item.bullets.map((b) =>
                  b.id === bulletId ? { ...b, text: next } : b,
                ),
              }
            : item,
        ),
      })),
    projectField:
      (projectId: string, field: "name" | "description") => (next: string) =>
        onPatchData((prev) => ({
          ...prev,
          projects: prev.projects.map((p) =>
            p.id === projectId ? { ...p, [field]: next } : p,
          ),
        })),
  };
}
