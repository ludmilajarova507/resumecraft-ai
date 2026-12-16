import type {
  PortfolioConfig,
  PortfolioSectionKey,
  PortfolioTemplateId,
  ResumeData,
} from "@/lib/types/resume";

export const PORTFOLIO_TEMPLATE_META: {
  id: PortfolioTemplateId;
  name: string;
  description: string;
}[] = [
  {
    id: "editorial-studio",
    name: "Editorial Studio",
    description: "Редакционная студия: крупная типографика, нумерованные секции и выразительный Hero.",
  },
  {
    id: "bento-grid",
    name: "Bento Grid",
    description: "Модульная бенто-сетка карточек фактов, навыков и галереи проектов.",
  },
  {
    id: "minimal-monograph",
    name: "Minimal Monograph",
    description: "Сдержанная монография с акцентом на текст, хронологию и кейсы.",
  },
  {
    id: "tech-showcase",
    name: "Tech Showcase",
    description: "Инженерная витрина с моноширинными метками, стеком и карточками проектов.",
  },
];

export const PORTFOLIO_SECTION_LABELS: Record<PortfolioSectionKey, string> = {
  hero: "Главный экран (Hero)",
  about: "О себе",
  experience: "Опыт работы",
  projects: "Галерея проектов",
  skills: "Навыки и языки",
  education: "Образование и курсы",
  contact: "Контакты",
};

export interface PortfolioTemplateProps {
  data: ResumeData;
  config: PortfolioConfig;
  downloadResumeHref?: string;
  onDownloadResumeClick?: () => void;
}

export function sanitizeUrl(raw?: string): string | null {
  const val = raw?.trim();
  if (!val) return null;
  if (/^(javascript|data|vbscript):/i.test(val)) return null;
  if (/^(https?:\/\/|mailto:|tel:)/i.test(val)) return val;
  if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(val)) return `https://${val}`;
  return null;
}

export function getVisiblePortfolioSections(
  config: PortfolioConfig,
): PortfolioSectionKey[] {
  const hidden = new Set(config.hiddenSections);
  return config.sectionOrder.filter((key) => !hidden.has(key));
}

export function getPortfolioThemePalette(config: PortfolioConfig) {
  const isDark = config.themeMode === "dark";
  return {
    isDark,
    bg: isDark ? "#0D1117" : "#FAF9F6",
    surface: isDark ? "#151B23" : "#FFFFFF",
    surfaceMuted: isDark ? "#1C232E" : "#F3F1EC",
    border: isDark ? "#28303D" : "#E5E2DA",
    text: isDark ? "#F3F4F6" : "#14171F",
    textMuted: isDark ? "#9CA3AF" : "#5A6070",
    accent: config.accentColor || "#1D4ED8",
  };
}

export function getAnimationClasses(level: PortfolioConfig["animationLevel"]): string {
  if (level === "none") return "";
  if (level === "expressive") {
    return "transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg";
  }
  return "transition-colors duration-200";
}
