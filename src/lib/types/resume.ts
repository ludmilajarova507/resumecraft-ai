export type TemplateId = "classic" | "minimal" | "corporate" | "creative" | "tech";

export type FontPairId =
  | "manrope-inter"
  | "ptserif-inter"
  | "ibmplex-mono"
  | "inter-mono";

export type StandardSectionKey =
  | "summary"
  | "experience"
  | "education"
  | "courses"
  | "skills"
  | "languages"
  | "projects"
  | "recommendations";

export type SectionKey = StandardSectionKey | `custom:${string}`;

export type PortfolioTemplateId =
  | "editorial-studio"
  | "bento-grid"
  | "minimal-monograph"
  | "tech-showcase";

export type PortfolioSectionKey =
  | "hero"
  | "about"
  | "experience"
  | "projects"
  | "skills"
  | "education"
  | "contact";

export type AiProviderMode = "auto" | "gemini" | "groq";

export interface SocialLink {
  id: string;
  network: string;
  label: string;
  url: string;
}

export interface PersonalInfo {
  photoDataUrl?: string;
  fullName: string;
  city: string;
  workFormat: string;
  phone: string;
  email: string;
  telegram?: string;
  website?: string;
  socials: SocialLink[];
}

export interface ExperienceBullet {
  id: string;
  text: string;
}

export interface ExperienceItem {
  id: string;
  company: string;
  position: string;
  location?: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  bullets: ExperienceBullet[];
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  field: string;
  startDate: string;
  endDate: string;
}

export interface CourseItem {
  id: string;
  name: string;
  provider: string;
  year: string;
  credentialUrl?: string;
}

export interface SkillItem {
  id: string;
  name: string;
  category: string;
  level?: 1 | 2 | 3 | 4 | 5;
}

export interface LanguageItem {
  id: string;
  name: string;
  level: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  role: string;
  period: string;
  techStack: string[];
  description: string;
  demoUrl?: string;
  repoUrl?: string;
  imageDataUrl?: string;
}

export interface RecommendationItem {
  id: string;
  author: string;
  position: string;
  company: string;
  contact?: string;
  text: string;
}

export interface CustomSectionItem {
  id: string;
  heading: string;
  subheading?: string;
  period?: string;
  description: string;
}

export interface CustomSection {
  id: string;
  title: string;
  items: CustomSectionItem[];
}

export interface ResumeData {
  personal: PersonalInfo;
  targetRole: string;
  salaryExpectation?: string;
  summary: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  courses: CourseItem[];
  skills: SkillItem[];
  languages: LanguageItem[];
  projects: ProjectItem[];
  recommendations: RecommendationItem[];
  customSections: CustomSection[];
  sectionOrder: SectionKey[];
  hiddenSections: SectionKey[];
}

export interface ResumeStyleConfig {
  templateId: TemplateId;
  accentColor: string;
  secondaryColor: string;
  backgroundColor: string;
  textColor: string;
  fontPair: FontPairId;
  fontSizePt: number;
  lineHeight: number;
  pageMarginMm: number;
  sectionGapPx: number;
}

export interface PortfolioConfig {
  templateId: PortfolioTemplateId;
  themeMode: "light" | "dark";
  accentColor: string;
  fontPair: FontPairId;
  animationLevel: "none" | "subtle" | "expressive";
  sectionOrder: PortfolioSectionKey[];
  hiddenSections: PortfolioSectionKey[];
  heroTagline?: string;
  showDownloadResumeButton: boolean;
}

export interface VacancyHighlight {
  id: string;
  sectionKey: string;
  itemId?: string;
  matchedText: string;
  requirement: string;
  reason: string;
}

export interface VacancyAnalysis {
  vacancyTitle: string;
  vacancyText: string;
  matchPercent: number;
  breakdown: {
    skillsScore: number;
    experienceScore: number;
    atsScore: number;
  };
  matchedRequirements: string[];
  missingRequirements: string[];
  atsRecommendations: string[];
  highlights: VacancyHighlight[];
  analyzedAt: string;
}

export interface ResumeSnapshot {
  id: string;
  label: string;
  createdAt: string;
  templateId: TemplateId;
  resumeData: ResumeData;
  styleConfig: ResumeStyleConfig;
}

export interface ResumeProject {
  id: string;
  title: string;
  parentProjectId: string | null;
  targetVacancyLabel: string | null;
  resumeData: ResumeData;
  styleConfig: ResumeStyleConfig;
  portfolioConfig: PortfolioConfig;
  vacancyAnalysis: VacancyAnalysis | null;
  snapshots: ResumeSnapshot[];
  publishedSlug: string | null;
  editToken: string | null;
  createdAt: string;
  updatedAt: string;
}
