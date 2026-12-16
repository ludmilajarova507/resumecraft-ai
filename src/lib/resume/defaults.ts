import type {
  FontPairId,
  PortfolioConfig,
  ResumeData,
  ResumeProject,
  ResumeStyleConfig,
  StandardSectionKey,
  TemplateId,
} from "@/lib/types/resume";

export interface TemplateMeta {
  id: TemplateId;
  name: string;
  subtitle: string;
  description: string;
}

export const TEMPLATE_META: TemplateMeta[] = [
  {
    id: "classic",
    name: "Классический",
    subtitle: "Строгая деловая 1-колоночная сетка",
    description: "Традиционная иерархия с линейными разделителями и выразительными заголовками.",
  },
  {
    id: "minimal",
    name: "Минималистичный",
    subtitle: "Швейцарская асимметричная сетка",
    description: "Левая колонка меток и дат, максимум воздуха и сдержанная типографика.",
  },
  {
    id: "corporate",
    name: "Корпоративный",
    subtitle: "Шапка-баннер + две колонки 65/35",
    description: "Структурированный верхний блок с фото и разделение на опыт и компетенции.",
  },
  {
    id: "creative",
    name: "Креативный",
    subtitle: "Цветной левый сайдбар + таймлайн",
    description: "Акцентная левая панель 33% для профиля и навыков, справа хронология опыта.",
  },
  {
    id: "tech",
    name: "Технологичный",
    subtitle: "Инженерная сетка + моно-теги стека",
    description: "Компактная плотность, акценты на метриках, проектах и технологиях.",
  },
];

export const FONT_PAIR_META: { id: FontPairId; label: string; className: string }[] = [
  { id: "manrope-inter", label: "Manrope + Inter (Современный гротеск)", className: "a4-font-manrope-inter" },
  { id: "ptserif-inter", label: "PT Serif + Inter (Редакционная классика)", className: "a4-font-ptserif-inter" },
  { id: "ibmplex-mono", label: "IBM Plex Sans + JetBrains Mono (Деловой)", className: "a4-font-ibmplex-mono" },
  { id: "inter-mono", label: "Inter + JetBrains Mono (Инженерный)", className: "a4-font-inter-mono" },
];

export interface PalettePreset {
  id: string;
  name: string;
  accentColor: string;
  secondaryColor: string;
  backgroundColor: string;
  textColor: string;
}

export const PALETTE_PRESETS: PalettePreset[] = [
  {
    id: "cobalt-paper",
    name: "Кобальт и бумага",
    accentColor: "#1D4ED8",
    secondaryColor: "#EFF6FF",
    backgroundColor: "#FFFFFF",
    textColor: "#14171F",
  },
  {
    id: "graphite-emerald",
    name: "Графит и изумруд",
    accentColor: "#047857",
    secondaryColor: "#ECFDF5",
    backgroundColor: "#FFFFFF",
    textColor: "#111827",
  },
  {
    id: "terracotta-ivory",
    name: "Терракота и слоновая кость",
    accentColor: "#9A3412",
    secondaryColor: "#FFF7ED",
    backgroundColor: "#FFFEFA",
    textColor: "#1C1917",
  },
  {
    id: "nordic-slate",
    name: "Скандинавский сланец",
    accentColor: "#334155",
    secondaryColor: "#F1F5F9",
    backgroundColor: "#FFFFFF",
    textColor: "#0F172A",
  },
  {
    id: "deep-bordeaux",
    name: "Глубокий бордо",
    accentColor: "#881337",
    secondaryColor: "#FFF1F2",
    backgroundColor: "#FFFFFF",
    textColor: "#18181B",
  },
  {
    id: "tech-indigo",
    name: "Техно-индиго",
    accentColor: "#4338CA",
    secondaryColor: "#EEF2FF",
    backgroundColor: "#FFFFFF",
    textColor: "#111827",
  },
];

export const STANDARD_SECTION_LABELS: Record<StandardSectionKey, string> = {
  summary: "О себе",
  experience: "Опыт работы",
  projects: "Проекты",
  skills: "Навыки",
  education: "Образование",
  courses: "Курсы и сертификаты",
  languages: "Языки",
  recommendations: "Рекомендации",
};

export const DEFAULT_SECTION_ORDER: StandardSectionKey[] = [
  "summary",
  "experience",
  "projects",
  "skills",
  "education",
  "courses",
  "languages",
  "recommendations",
];

export function createEmptyResumeData(): ResumeData {
  return {
    personal: {
      fullName: "",
      city: "",
      workFormat: "Удалённо / Гибрид",
      phone: "",
      email: "",
      telegram: "",
      website: "",
      socials: [],
    },
    targetRole: "",
    salaryExpectation: "",
    summary: "",
    experience: [],
    education: [],
    courses: [],
    skills: [],
    languages: [],
    projects: [],
    recommendations: [],
    customSections: [],
    sectionOrder: [...DEFAULT_SECTION_ORDER],
    hiddenSections: [],
  };
}

export function createDefaultStyleConfig(templateId: TemplateId = "corporate"): ResumeStyleConfig {
  const paletteMap: Record<TemplateId, PalettePreset> = {
    classic: PALETTE_PRESETS[3],
    minimal: PALETTE_PRESETS[3],
    corporate: PALETTE_PRESETS[0],
    creative: PALETTE_PRESETS[2],
    tech: PALETTE_PRESETS[5],
  };
  const preset = paletteMap[templateId];
  const fontMap: Record<TemplateId, FontPairId> = {
    classic: "ptserif-inter",
    minimal: "manrope-inter",
    corporate: "ibmplex-mono",
    creative: "manrope-inter",
    tech: "inter-mono",
  };

  return {
    templateId,
    accentColor: preset.accentColor,
    secondaryColor: preset.secondaryColor,
    backgroundColor: preset.backgroundColor,
    textColor: preset.textColor,
    fontPair: fontMap[templateId],
    fontSizePt: 10,
    lineHeight: 1.4,
    pageMarginMm: 14,
    sectionGapPx: 14,
  };
}

export function createDefaultPortfolioConfig(): PortfolioConfig {
  return {
    templateId: "editorial-studio",
    themeMode: "light",
    accentColor: "#1D4ED8",
    fontPair: "manrope-inter",
    animationLevel: "subtle",
    sectionOrder: ["hero", "about", "experience", "projects", "skills", "education", "contact"],
    hiddenSections: [],
    showDownloadResumeButton: true,
  };
}

const FRONTEND_BASE_RESUME: ResumeData = {
  personal: {
    fullName: "Алексей Соколов",
    city: "Москва",
    workFormat: "Удалённо / Гибрид",
    phone: "+7 (999) 412-38-90",
    email: "a.sokolov.dev@example.com",
    telegram: "@sokolov_frontend",
    website: "https://sokolov.dev",
    socials: [
      { id: "soc-1", network: "GitHub", label: "github.com/sokolov-dev", url: "https://github.com/sokolov-dev" },
      { id: "soc-2", network: "LinkedIn", label: "linkedin.com/in/sokolov", url: "https://linkedin.com/in/sokolov" },
    ],
  },
  targetRole: "Senior Frontend Engineer (React / Next.js / TypeScript)",
  salaryExpectation: "от 320 000 ₽",
  summary:
    "Frontend-разработчик с 6+ годами коммерческого опыта проектирования высоконагруженных B2B и SaaS веб-приложений на React, Next.js и TypeScript. Отвечал за архитектуру дизайн-систем, оптимизацию Core Web Vitals и наставничество команды из 5 инженеров.",
  experience: [
    {
      id: "exp-1",
      company: "FinPulse Cloud",
      position: "Senior Frontend Engineer",
      location: "Москва",
      startDate: "Март 2023",
      endDate: "",
      isCurrent: true,
      bullets: [
        {
          id: "b-1",
          text: "Перевёл клиентский кабинет аналитики на Next.js App Router и React Server Components, сократив время первой отрисовки (LCP) с 3.4с до 1.5с.",
        },
        {
          id: "b-2",
          text: "Спроектировал единую библиотеку UI-компонентов на TypeScript и Tailwind CSS для 4 продуктовых команд, снизив дублирование кода на 38%.",
        },
        {
          id: "b-3",
          text: "Внедрил сквозное E2E-тестирование на Playwright в CI/CD, уменьшив количество регрессионных багов в релизах в 2.4 раза.",
        },
      ],
    },
    {
      id: "exp-2",
      company: "DataBridge Labs",
      position: "Frontend Developer",
      location: "Санкт-Петербург",
      startDate: "Июль 2020",
      endDate: "Февраль 2023",
      isCurrent: false,
      bullets: [
        {
          id: "b-4",
          text: "Разработал визуальный конструктор отчётов с drag-and-drop и виртуализацией таблиц на 50 000+ строк.",
        },
        {
          id: "b-5",
          text: "Настроил строгую типизацию API-контрактов через Zod и OpenAPI, ускорив интеграцию новых экранов на 25%.",
        },
      ],
    },
  ],
  education: [
    {
      id: "edu-1",
      institution: "МГТУ им. Н.Э. Баумана",
      degree: "Магистр",
      field: "Информатика и вычислительная техника",
      startDate: "2014",
      endDate: "2020",
    },
  ],
  courses: [
    {
      id: "crs-1",
      name: "Web Performance & Core Web Vitals Deep Dive",
      provider: "Frontend Masters",
      year: "2024",
    },
    {
      id: "crs-2",
      name: "Архитектура масштабируемых TypeScript-приложений",
      provider: "Яндекс Практикум",
      year: "2023",
    },
  ],
  skills: [
    { id: "sk-1", name: "TypeScript", category: "Языки", level: 5 },
    { id: "sk-2", name: "React 19", category: "Frontend", level: 5 },
    { id: "sk-3", name: "Next.js App Router", category: "Frontend", level: 5 },
    { id: "sk-4", name: "Tailwind CSS", category: "Стили", level: 5 },
    { id: "sk-5", name: "Zustand / Redux Toolkit", category: "Состояние", level: 4 },
    { id: "sk-6", name: "Playwright & Vitest", category: "Тестирование", level: 4 },
    { id: "sk-7", name: "REST / WebSockets", category: "API", level: 5 },
    { id: "sk-8", name: "Docker & CI/CD", category: "Инфраструктура", level: 3 },
  ],
  languages: [
    { id: "lng-1", name: "Русский", level: "Родной" },
    { id: "lng-2", name: "Английский", level: "B2 (Upper-Intermediate)" },
  ],
  projects: [
    {
      id: "prj-1",
      name: "FlowGrid UI",
      role: "Автор и мейнтейнер",
      period: "2024",
      techStack: ["TypeScript", "React", "Canvas API"],
      description: "Лёгкая библиотека интерактивных таблиц с виртуальным скроллингом и экспортом в CSV.",
      repoUrl: "https://github.com/sokolov-dev/flowgrid",
    },
    {
      id: "prj-2",
      name: "MetricsPulse Dashboard",
      role: "Lead Frontend",
      period: "2023",
      techStack: ["Next.js", "SVG Charts", "SSE"],
      description: "Мониторинг SLA сервисов в реальном времени с кастомными векторными графиками.",
      demoUrl: "https://metrics-pulse.example.com",
    },
  ],
  recommendations: [
    {
      id: "rec-1",
      author: "Екатерина Волкова",
      position: "Head of Frontend",
      company: "FinPulse Cloud",
      contact: "@ek_volkova",
      text: "Алексей системно подходит к производительности и качеству архитектуры. Его рефакторинг дизайн-системы сэкономил команде десятки часов ежемесячно.",
    },
  ],
  customSections: [],
  sectionOrder: [...DEFAULT_SECTION_ORDER],
  hiddenSections: [],
};

const DESIGNER_BASE_RESUME: ResumeData = {
  personal: {
    fullName: "Мария Крылова",
    city: "Санкт-Петербург",
    workFormat: "Удалённо",
    phone: "+7 (921) 704-11-52",
    email: "maria.krylova.ux@example.com",
    telegram: "@krylova_design",
    website: "https://krylovadesign.ru",
    socials: [
      { id: "ds-1", network: "Behance", label: "behance.net/mkrylova", url: "https://behance.net/mkrylova" },
      { id: "ds-2", network: "Dribbble", label: "dribbble.com/mkrylova", url: "https://dribbble.com/mkrylova" },
    ],
  },
  targetRole: "Senior Product Designer (B2B SaaS & FinTech)",
  salaryExpectation: "",
  summary:
    "Продуктовый дизайнер с опытом 5 лет в FinTech и B2B-сервисах. Провожу полный цикл: от UX-исследований и CJM до масштабируемых дизайн-систем в Figma и дизайн-ревью с разработкой.",
  experience: [
    {
      id: "dexp-1",
      company: "NordPay Business",
      position: "Senior Product Designer",
      location: "Санкт-Петербург",
      startDate: "Май 2022",
      endDate: "",
      isCurrent: true,
      bullets: [
        {
          id: "db-1",
          text: "Перепроектировала онбординг расчётных счетов для малого бизнеса: конверсия в завершение заявки выросла с 41% до 64%.",
        },
        {
          id: "db-2",
          text: "Создала мультибрендовую дизайн-систему на Figma Variables (180+ компонентов, WCAG AA контраст).",
        },
      ],
    },
    {
      id: "dexp-2",
      company: "Studio Forma",
      position: "UX/UI Designer",
      location: "Удалённо",
      startDate: "Сентябрь 2019",
      endDate: "Апрель 2022",
      isCurrent: false,
      bullets: [
        {
          id: "db-3",
          text: "Спроектировала 9 клиентских веб-сервисов и личных кабинетов, провела 40+ юзабилити-тестирований.",
        },
      ],
    },
  ],
  education: [
    {
      id: "dedu-1",
      institution: "СПбГУПТД",
      degree: "Бакалавр",
      field: "Графический и цифровой дизайн",
      startDate: "2015",
      endDate: "2019",
    },
  ],
  courses: [
    {
      id: "dcrs-1",
      name: "Design Systems & Tokens Architecture",
      provider: "Bang Bang Education",
      year: "2023",
    },
  ],
  skills: [
    { id: "dsk-1", name: "Figma & Variables", category: "Инструменты", level: 5 },
    { id: "dsk-2", name: "Дизайн-системы", category: "Проектирование", level: 5 },
    { id: "dsk-3", name: "UX-исследования и JTBD", category: "Аналитика", level: 5 },
    { id: "dsk-4", name: "Прототипирование", category: "Проектирование", level: 4 },
    { id: "dsk-5", name: "HTML / CSS основы", category: "Передача в разработку", level: 4 },
  ],
  languages: [
    { id: "dlng-1", name: "Русский", level: "Родной" },
    { id: "dlng-2", name: "Английский", level: "B2" },
  ],
  projects: [
    {
      id: "dprj-1",
      name: "NordPay Treasury UI",
      role: "Lead Designer",
      period: "2024",
      techStack: ["Figma", "Design Tokens", "CJM"],
      description: "Кабинет казначейства с гибкими правами доступа и визуальным конструктором платёжных маршрутов.",
      demoUrl: "https://behance.net/mkrylova",
    },
  ],
  recommendations: [],
  customSections: [],
  sectionOrder: ["summary", "experience", "projects", "skills", "education", "courses", "languages"],
  hiddenSections: [],
};

export const INITIAL_DEMO_PROJECTS: ResumeProject[] = [
  {
    id: "demo-frontend-base",
    title: "Алексей Соколов — Основное резюме",
    parentProjectId: null,
    targetVacancyLabel: null,
    resumeData: FRONTEND_BASE_RESUME,
    styleConfig: createDefaultStyleConfig("corporate"),
    portfolioConfig: createDefaultPortfolioConfig(),
    vacancyAnalysis: null,
    snapshots: [
      {
        id: "snap-1",
        label: "Базовая редакция для B2B SaaS",
        createdAt: "2026-12-15T10:30:00.000Z",
        templateId: "corporate",
        resumeData: FRONTEND_BASE_RESUME,
        styleConfig: createDefaultStyleConfig("corporate"),
      },
      {
        id: "snap-2",
        label: "Минималистичная одностраничная версия",
        createdAt: "2026-12-14T18:10:00.000Z",
        templateId: "minimal",
        resumeData: FRONTEND_BASE_RESUME,
        styleConfig: createDefaultStyleConfig("minimal"),
      },
    ],
    publishedSlug: null,
    editToken: null,
    createdAt: "2026-12-14T12:00:00.000Z",
    updatedAt: "2026-12-16T11:20:00.000Z",
  },
  {
    id: "demo-frontend-yandex",
    title: "Версия под Яндекс • Lead React",
    parentProjectId: "demo-frontend-base",
    targetVacancyLabel: "Яндекс • Lead Frontend Engineer",
    resumeData: FRONTEND_BASE_RESUME,
    styleConfig: createDefaultStyleConfig("tech"),
    portfolioConfig: {
      ...createDefaultPortfolioConfig(),
      templateId: "tech-showcase",
      accentColor: "#4338CA",
    },
    vacancyAnalysis: {
      vacancyTitle: "Lead Frontend Engineer — Яндекс",
      vacancyText:
        "Ищем Lead Frontend Engineer для развития высоконагруженных интерфейсов: React 19, Next.js App Router, TypeScript, оптимизация Core Web Vitals (LCP), дизайн-системы, Playwright, GraphQL Federation, базовый WebAssembly.",
      matchPercent: 86,
      breakdown: {
        skillsScore: 84,
        experienceScore: 91,
        atsScore: 83,
      },
      matchedRequirements: [
        "React 19 и Next.js App Router",
        "TypeScript в продакшене",
        "Оптимизация Core Web Vitals / LCP",
        "Проектирование дизайн-систем",
        "E2E-тестирование Playwright",
      ],
      missingRequirements: ["GraphQL Federation", "WebAssembly"],
      atsRecommendations: [
        "Вынести ключевую фразу «React Server Components и Core Web Vitals» в первое предложение блока «О себе».",
        "Указать размер команды и долю покрытия Playwright-тестами в процентном выражении.",
      ],
      highlights: [
        {
          id: "hl-1",
          sectionKey: "experience",
          itemId: "exp-1",
          matchedText: "Next.js App Router",
          requirement: "React 19 и Next.js App Router",
          reason: "Прямое совпадение со стеком вакансии",
        },
        {
          id: "hl-2",
          sectionKey: "experience",
          itemId: "exp-1",
          matchedText: "LCP",
          requirement: "Оптимизация Core Web Vitals / LCP",
          reason: "Подтверждённая метрика ускорения загрузки",
        },
        {
          id: "hl-3",
          sectionKey: "experience",
          itemId: "exp-1",
          matchedText: "Playwright",
          requirement: "E2E-тестирование Playwright",
          reason: "Совпадение инструмента автотестирования",
        },
        {
          id: "hl-4",
          sectionKey: "skills",
          matchedText: "TypeScript",
          requirement: "TypeScript в продакшене",
          reason: "Ключевой язык разработки",
        },
        {
          id: "hl-5",
          sectionKey: "skills",
          matchedText: "React 19",
          requirement: "React 19 и Next.js App Router",
          reason: "Совпадение версии фреймворка",
        },
      ],
      analyzedAt: "2026-12-16T09:45:00.000Z",
    },
    snapshots: [
      {
        id: "snap-y1",
        label: "До адаптации под вакансию Яндекс",
        createdAt: "2026-12-16T09:30:00.000Z",
        templateId: "tech",
        resumeData: FRONTEND_BASE_RESUME,
        styleConfig: createDefaultStyleConfig("tech"),
      },
    ],
    publishedSlug: null,
    editToken: null,
    createdAt: "2026-12-16T09:15:00.000Z",
    updatedAt: "2026-12-16T14:05:00.000Z",
  },
  {
    id: "demo-designer-base",
    title: "Мария Крылова — Product Designer",
    parentProjectId: null,
    targetVacancyLabel: null,
    resumeData: DESIGNER_BASE_RESUME,
    styleConfig: createDefaultStyleConfig("creative"),
    portfolioConfig: {
      ...createDefaultPortfolioConfig(),
      templateId: "bento-grid",
      accentColor: "#9A3412",
    },
    vacancyAnalysis: null,
    snapshots: [
      {
        id: "snap-d1",
        label: "Релиз портфолио Q4",
        createdAt: "2026-12-13T15:00:00.000Z",
        templateId: "creative",
        resumeData: DESIGNER_BASE_RESUME,
        styleConfig: createDefaultStyleConfig("creative"),
      },
    ],
    publishedSlug: null,
    editToken: null,
    createdAt: "2026-12-13T11:00:00.000Z",
    updatedAt: "2026-12-15T17:40:00.000Z",
  },
];
