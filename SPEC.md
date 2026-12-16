# SPEC — Техническая спецификация и архитектура ResumeCraft AI

> **Версия:** 1.0  
> **Стек:** Next.js 16 (App Router, `--webpack`) + TypeScript 5 + Tailwind CSS v4  
> **Локальное хранилище:** IndexedDB (`idb`) + Zustand (с Undo/Redo)  
> **Облачное хранилище (портфолио и логи):** Neon PostgreSQL (`@neondatabase/serverless` + Drizzle ORM)  
> **Целевой деплой:** Vercel

---

## 1. Технологический стек

| Слой | Технология | Назначение и обоснование |
|---|---|---|
| **Фреймворк** | Next.js 16 (App Router, `--webpack`), React 19, TypeScript 5 | Единое full-stack приложение: клиентский визуальный редактор A4 + серверные Route Handlers для AI, импорта, генерации PDF/DOCX и публикации портфолио. |
| **Стилизация и UI** | Tailwind CSS v4, `lucide-react`, `clsx`, `tailwind-merge` | Дизайн-система **Atelier Studio** (светлая и тёмная тема оболочки), точная геометрия A4 без тяжёлых сторонних UI-китов. |
| **Состояние и Undo/Redo** | `zustand` | Централизованный стор редактора с историей до 60 шагов (`past[]`, `present`, `future[]`) и debounced-сохранением. |
| **Drag-and-Drop** | `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` | Доступная перестановка секций резюме, элементов опыта/проектов и секций портфолио с поддержкой мыши и клавиатуры. |
| **Локальное хранилище** | `idb` (IndexedDB) | Хранение проектов резюме, версий под вакансии, истории снапшотов, фото профиля и превью проектов без лимита 5 МБ `localStorage`. |
| **Облачная БД (Vercel)** | **Neon PostgreSQL** (`@neondatabase/serverless`, `drizzle-orm`, `drizzle-kit`) | Хранение опубликованных портфолио (`/p/[slug]`) и журнала передач в AI-тренажёр. Предусмотрен файловый fallback `.local-data/portfolios.json` для локальной разработки и E2E без БД. |
| **Основной LLM** | `@google/genai` (`>= 3.5.0`), Interactions API (`gemini-4-hydrogen`) | Структурированный анализ резюме и вакансий, улучшение формулировок, перевод, генерация писем. |
| **Резервный / альтернативный LLM** | **Groq API** (`openai/gpt-oss-120b`) | Автоматический серверный fallback при ошибках/лимитах Gemini и ручное переключение в панели AI. |
| **Валидация** | `zod` | Строгая проверка тел запросов, форм импорта и JSON-ответов обоих LLM-провайдеров. |
| **Импорт PDF / DOCX** | `unpdf`, `mammoth` | Серверное извлечение текста из резюме и вакансий в Serverless-среде Node.js без нативных бинарников. |
| **Векторный экспорт PDF** | `@react-pdf/renderer` (Node.js Route Handler) | Генерация настоящего векторного PDF формата A4 с выделяемым кириллическим текстом, встроенным фото и 5 шаблонами. |
| **Экспорт DOCX** | `docx` | Генерация редактируемых `.docx`-документов с таблицами/колонками, фото, стилями и кириллицей. |
| **Экспорт портфолио ZIP** | `jszip` | Сборка полностью автономного статического мини-сайта (`index.html`, `styles.css`, `script.js`, `assets/*`). |
| **Тестирование и качество** | ESLint 9, `tsc --noEmit`, `next build --webpack`, Playwright | Поэтапная проверка кода и сквозное E2E-тестирование всех пользовательских сценариев. |

---

## 2. Дизайн-система: Atelier Studio

Отход от шаблонного AI-оформления: вместо неоновых градиентов и пустых декоративных карточек используется строгая редакционно-студийная эстетика рабочего инструмента:

- **Светлая тема UI (`light`):**
  - Рабочий фон стола (вокруг листа A4): `#F3F1EC`
  - Поверхности панелей: `#FFFFFF`
  - Вторичные поверхности / инпуты: `#F8F7F4`
  - Границы: `#E2DFD7`
  - Основной текст: `#14171F`, вторичный текст: `#596070`
  - Акцент интерфейса: глубокий чернильный синий `#1D4ED8`
  - Статусы: успех `#047857`, предупреждение `#B45309`, ошибка `#BE123C`
- **Тёмная тема UI (`dark`):**
  - Рабочий фон стола: `#0D1117`
  - Панели: `#151B23`, вторичные поверхности: `#1C232E`
  - Границы: `#28303D`
  - Текст: `#F0F2F5`, вторичный: `#94A3B8`
  - Акцент интерфейса: `#60A5FA`
- **Изоляция листа A4:** сам лист резюме внутри предпросмотра всегда рендерится в пользовательских цветах (`styleConfig.backgroundColor`, `styleConfig.textColor`, `styleConfig.palette`), независимо от светлой или тёмной темы оболочки редактора.
- **Локальные шрифты (`public/fonts/`):** подключаются локально в `.ttf`/`.woff2`, чтобы веб-предпросмотр A4 и векторный PDF на `@react-pdf/renderer` давали одинаковую метрику кириллицы:
  - `Manrope` (Regular, Medium, Bold)
  - `Inter` (Regular, Medium, Bold)
  - `PT Serif` (Regular, Bold)
  - `IBM Plex Sans` (Regular, Medium, Bold)
  - `JetBrains Mono` (Regular, Medium, Bold)

---

## 3. Структура проекта

```text
resumecraft-ai/
├── PRD.md
├── SPEC.md
├── TASKS.md
├── package.json
├── next.config.ts
├── drizzle.config.ts
├── vercel.json
├── playwright.config.ts
├── .env.example
├── public/
│   └── fonts/                      # TTF-шрифты с кириллицей для веба и @react-pdf/renderer
├── tests/
│   └── e2e/                        # Сквозные тесты Playwright
└── src/
    ├── app/
    │   ├── layout.tsx              # Шрифты, ThemeProvider, метаданные
    │   ├── globals.css             # Токены Atelier Studio + стили A4/печати
    │   ├── page.tsx                # Личный дашборд: проекты, версии, импорт, история
    │   ├── editor/[id]/page.tsx    # Визуальный конструктор A4 + AI-панель + анализ вакансии
    │   ├── portfolio/[id]/page.tsx # Конструктор мини-сайта портфолио + превью 3 устройств
    │   ├── p/[slug]/page.tsx       # Публичная SSR-страница опубликованного портфолио
    │   └── api/
    │       ├── health/route.ts
    │       ├── ai/
    │       │   ├── status/route.ts          # Статус провайдеров и активные модели
    │       │   ├── assist/route.ts          # Улучшение, ошибки, тон, генерация Summary
    │       │   ├── translate/route.ts       # Перевод резюме/секций
    │       │   ├── cover-letter/route.ts    # Генерация сопроводительного письма
    │       │   ├── vacancy-analyze/route.ts # Скоринг 0-100%, пробелы, ATS, highlights
    │       │   └── vacancy-adapt/route.ts   # Адаптация формулировок под вакансию (diff)
    │       ├── trainer/
    │       │   └── handoff/route.ts         # Передача пробелов в SkillForge AI + лог
    │       ├── import/
    │       │   ├── resume/route.ts          # Парсинг PDF/DOCX + AI-структурирование
    │       │   └── vacancy/route.ts         # Парсинг PDF/DOCX описания вакансии
    │       ├── export/
    │       │   ├── pdf/route.ts             # Векторный PDF (@react-pdf/renderer, nodejs)
    │       │   └── docx/route.ts            # Редактируемый DOCX (docx, nodejs)
    │       └── portfolio/
    │           ├── publish/route.ts         # Публикация и обновление портфолио
    │           └── [slug]/
    │               ├── route.ts             # Получение/обновление/снятие с публикации
    │               └── pdf/route.ts         # Скачивание PDF-резюме с публичной страницы
    ├── components/
    │   ├── ui/                     # Button, Card, Badge, Tabs, Modal, Select, Slider, Toast
    │   ├── layout/                 # TopNav, ThemeToggle, ProviderBadge
    │   ├── dashboard/              # ProjectCard, CreateProjectModal, ImportResumeModal, VersionHistoryDrawer
    │   ├── editor/                 # EditorWorkspace, StepperForm (6 шагов), SectionManager, StyleConfigurator, A4Canvas, InlineEditableText, OverflowBar
    │   ├── templates/
    │   │   ├── a4/                 # ClassicA4, MinimalA4, CorporateA4, CreativeA4, TechA4 + HighlightText
    │   │   └── portfolio/          # EditorialStudioSite, BentoGridSite, MinimalMonographSite, TechShowcaseSite
    │   ├── ai/                     # AiAssistantDrawer, VacancyPanel, DiffReviewModal, CoverLetterModal, TrainerHandoffCard
    │   └── portfolio/              # PortfolioBuilder, DevicePreviewFrame, PortfolioCustomizer, PublishModal
    └── lib/
        ├── types/
        │   └── resume.ts           # Единые доменные типы проекта, резюме, стилей, AI и портфолио
        ├── store/
        │   └── editor-store.ts     # Zustand store + Undo/Redo стек + автосохранение
        ├── storage/
        │   ├── indexeddb.ts        # CRUD проектов, версий, снапшотов в IndexedDB
        │   └── image-utils.ts      # Кроп/сжатие фото и превью проектов на клиенте
        ├── resume/
        │   ├── defaults.ts         # Демо-резюме, пресеты палитр, шрифтовые пары
        │   └── pagination.ts       # Алгоритм измерения блоков и распределения по листам A4
        ├── ai/
        │   ├── gemini.ts           # @google/genai (gemini-4-hydrogen, Interactions API)
        │   ├── groq.ts             # Groq Chat Completions (openai/gpt-oss-120b)
        │   ├── router.ts           # Роутинг auto/gemini/groq, ретраи, fallback, анти-галлюцинации
        │   ├── schemas.ts          # Zod-схемы для всех AI-ответов
        │   └── prompts.ts          # Системные промпты с запретом выдумывания фактов
        ├── import/
        │   └── extract-text.ts     # Безопасное извлечение текста из PDF (unpdf) и DOCX (mammoth)
        ├── export/
        │   ├── pdf/                # Шрифты + 5 векторных шаблонов @react-pdf/renderer
        │   ├── docx/               # Генератор DOCX с учётом шаблона
        │   └── zip/                # Генератор статического ZIP-архива портфолио
        ├── db/
        │   ├── index.ts            # Подключение Neon (@neondatabase/serverless + drizzle)
        │   ├── schema.ts           # Таблицы published_portfolios и trainer_handoffs_log
        │   └── portfolio-repo.ts   # Репозиторий: Neon PostgreSQL + локальный JSON fallback
        └── trainer/
            └── client.ts           # HTTP-клиент интеграции с SkillForge AI
```

---

## 4. Доменная модель данных (`src/lib/types/resume.ts`)

### 4.1 Основные сущности
- **`ResumeProject`:**
  - `id: string` (UUID)
  - `title: string`
  - `parentProjectId: string | null` (ссылка на базовое резюме, если это версия под вакансию)
  - `targetVacancyLabel: string | null` (например, `"Frontend Developer — Яндекс"`)
  - `resumeData: ResumeData`
  - `styleConfig: ResumeStyleConfig`
  - `portfolioConfig: PortfolioConfig`
  - `vacancyAnalysis: VacancyAnalysis | null`
  - `snapshots: ResumeSnapshot[]` (контрольные точки истории версий до 25 последних)
  - `publishedSlug: string | null`
  - `editToken: string | null` (секретный клиентский токен для обновления/снятия `/p/[slug]`)
  - `createdAt: string`, `updatedAt: string`

- **`ResumeData`:**
  - `personal`: `{ photoDataUrl?: string; fullName: string; city: string; workFormat: string; phone: string; email: string; telegram?: string; website?: string; socials: { id: string; network: string; label: string; url: string }[] }`
  - `targetRole: string`, `salaryExpectation?: string`, `summary: string`
  - `experience`: `{ id: string; company: string; position: string; location?: string; startDate: string; endDate: string; isCurrent: boolean; bullets: { id: string; text: string }[] }[]`
  - `education`: `{ id: string; institution: string; degree: string; field: string; startDate: string; endDate: string }[]`
  - `courses`: `{ id: string; name: string; provider: string; year: string; credentialUrl?: string }[]`
  - `skills`: `{ id: string; name: string; category: string; level?: 1 | 2 | 3 | 4 | 5 }[]`
  - `languages`: `{ id: string; name: string; level: string }[]`
  - `projects`: `{ id: string; name: string; role: string; period: string; techStack: string[]; description: string; demoUrl?: string; repoUrl?: string; imageDataUrl?: string }[]`
  - `recommendations`: `{ id: string; author: string; position: string; company: string; contact?: string; text: string }[]`
  - `customSections`: `{ id: string; title: string; items: { id: string; heading: string; subheading?: string; period?: string; description: string }[] }[]`
  - `sectionOrder: SectionKey[]` (стандартные ключи + `custom:<id>`)
  - `hiddenSections: SectionKey[]`

- **`ResumeStyleConfig`:**
  - `templateId: 'classic' | 'minimal' | 'corporate' | 'creative' | 'tech'`
  - `accentColor: string`, `secondaryColor: string`, `backgroundColor: string`, `textColor: string`
  - `fontPair: 'manrope-inter' | 'ptserif-inter' | 'ibmplex-mono' | 'inter-mono'`
  - `fontSizePt: number` (`9.0` – `12.0`, шаг `0.5`)
  - `lineHeight: number` (`1.25` – `1.6`)
  - `pageMarginMm: number` (`10` – `22`)
  - `sectionGapPx: number` (`10` – `24`)

- **`VacancyAnalysis`:**
  - `vacancyTitle: string`, `vacancyText: string`, `matchPercent: number` (`0–100`)
  - `breakdown: { skillsScore: number; experienceScore: number; atsScore: number }`
  - `matchedRequirements: string[]`
  - `missingRequirements: string[]`
  - `atsRecommendations: string[]`
  - `highlights: { id: string; sectionKey: string; itemId?: string; matchedText: string; requirement: string; reason: string }[]`
  - `analyzedAt: string`

- **`PortfolioConfig`:**
  - `templateId: 'editorial-studio' | 'bento-grid' | 'minimal-monograph' | 'tech-showcase'`
  - `themeMode: 'light' | 'dark'`
  - `accentColor: string`
  - `fontPair: ResumeStyleConfig['fontPair']`
  - `animationLevel: 'none' | 'subtle' | 'expressive'`
  - `sectionOrder: PortfolioSectionKey[]` (`hero`, `about`, `experience`, `projects`, `skills`, `education`, `contact`)
  - `hiddenSections: PortfolioSectionKey[]`
  - `heroTagline?: string`
  - `showDownloadResumeButton: boolean`

---

## 5. Механика A4-вёрстки, переполнения, inline-редактирования и Undo/Redo

### 5.1 Геометрия и пагинация A4
- Базовый физический размер листа: `210mm × 297mm` (на экране `794px × 1123px` при 96 DPI с CSS `transform: scale(zoom)`).
- Скрытый измерительный рендер (`A4MeasureHost`) с идентичными шрифтами, полями `pageMarginMm` и шириной колонок вычисляет высоту каждого атомарного блока (шапка, summary, заголовок секции + 1-й элемент для правила `keepWithNext`, отдельные записи опыта, проекты, образование и т.д.).
- Функция `allocateA4Pages(blocks, styleConfig)` распределяет блоки по страницам `PageAllocation[]`:
  - Заголовок секции никогда не остаётся висячим в самом низу страницы без первого элемента.
  - Над полотном выводится `OverflowBar`: `Страница 1 / N`, процент заполнения последней страницы и статус (`Вмещается на 1 лист` / `Переполнение на +14% — можно уплотнить`).
  - Кнопка **«Уплотнить под 1 страницу»** автоматически подбирает ближайшую читаемую комбинацию (`fontSizePt` до `9.5pt`, `pageMarginMm` до `12mm`, `sectionGapPx` до `10px`, `lineHeight` до `1.28`), если контент умещается в 1 лист.

### 5.2 Двустороннее inline-редактирование
- Компонент `InlineEditableText` рендерит текст как обычный `<span>`/`<p>` (с поддержкой маркерной подсветки `HighlightText`, когда включён режим «Подсветка вакансии»).
- При клике на текст внутри листа A4 элемент переходит в режим редактирования без смещения сетки; при потере фокуса (`onBlur`) или `Enter` (для однострочных полей) новое значение фиксируется в `editor-store` как одна атомарная операция для истории Undo/Redo.

### 5.3 Стек Undo/Redo и автосохранение
- В `editor-store` изменения текстовых полей в форме дебаунсятся в историю на `450ms`, чтобы посимвольный набор не засорял стек.
- Структурные действия (drag-and-drop, удаление, скрытие, применение AI-диффа, смена шаблона) пушатся в стек мгновенно.
- Глубина стека: `60` состояний. Изменения с задержкой `600ms` сохраняются в `IndexedDB` (`idb`).

---

## 6. Серверный AI-слой, провайдеры и защита от галлюцинаций

### 6.1 Конфигурация двух провайдеров
- **Gemini Hydrogen (`src/lib/ai/gemini.ts`):**
  - Пакет `@google/genai`, вызов через **Interactions API**:
    ```ts
    const client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const interaction = await client.interactions.create({
      model: process.env.GEMINI_MODEL || "gemini-4-hydrogen",
      system_instruction: systemPrompt,
      input: userPrompt,
      response_format: jsonSchema,
      store: false,
    });
    ```
- **Groq (`src/lib/ai/groq.ts`):**
  - Серверный `fetch("https://api.groq.com/openai/v1/chat/completions")` с моделью `process.env.GROQ_MODEL || "openai/gpt-oss-120b"`, `temperature: 0.2` и `response_format: { type: "json_object" }`.
- **Единый роутер (`src/lib/ai/router.ts`):**
  - Принимает `providerMode: 'auto' | 'gemini' | 'groq'`.
  - В режиме `auto` первым вызывается Gemini Hydrogen; при отсутствии ключа, HTTP `429`/`5xx`, таймауте (`25s`) или ошибке валидации схемы после 1 ретрая управление автоматически передаётся в Groq (`openai/gpt-oss-120b`).
  - Каждый ответ включает `providerMeta: { usedProvider: 'gemini' | 'groq', model: string, fallbackTriggered: boolean, fallbackReason?: string }`.

### 6.2 Протокол «До / После» и анти-галлюцинационная проверка
- AI-маршруты возвращают не сырой текст, а массив точечных изменений `AiDiffProposal`:
  - `changes: { id: string; path: string; label: string; before: string; after: string }[]`
  - `warnings: string[]`
- В системном промпте зафиксированы жёсткие правила: не придумывать места работы, периоды, инструменты, сертификаты и цифры; неизвестные метрики заменять на `[укажите значение]`.
- На сервере работает детерминированная проверка `detectUnverifiedNumbersOrEntities(before, after)`: если в `after` появились новые числа или токены, отсутствующие в исходном тексте резюме, сервер добавляет предупреждение в `warnings[]` для отображения в окне «До / После».

---

## 7. Интеграция с внешним AI-тренажёром (`SkillForge AI`) и Telegram-ботом

- Серверный Route Handler `POST /api/trainer/handoff`:
  1. Валидирует входной payload (`projectId`, `role`, `matchPercent`, `missingSkills[]`, `vacancyText`, `candidateName`).
  2. Определяет `recommendedTrack` (`"sales"` для ролей продаж/маркетинга, иначе `"interview"`).
  3. Проверяет `process.env.SKILLFORGE_API_URL`:
     - Если задан: отправляет `POST ${SKILLFORGE_API_URL}/api/integrations/resume` с заголовками `Content-Type: application/json` и `X-API-Key: ${SKILLFORGE_API_KEY}` (при наличии), получает `{ shortCode, webUrl, telegramUrl, expiresAt }`.
     - Сохраняет запись в таблицу `trainer_handoffs_log` (при настроенной БД).
     - Если `SKILLFORGE_API_URL` не задан: возвращает `{ configured: false, setupHint, fallbackTelegramUrl }` (если указан `SKILLFORGE_TELEGRAM_BOT_USERNAME`) без генерации фиктивных нерабочих ссылок.

---

## 8. Импорт, векторный экспорт PDF, DOCX и ZIP

### 8.1 Импорт PDF и DOCX
- `POST /api/import/resume` и `POST /api/import/vacancy` (`runtime = "nodejs"`).
- Проверка размера (максимум `10 МБ`), расширения (`.pdf`, `.docx`) и magic bytes (`%PDF-` или `PK\x03\x04`).
- Извлечение текста: `unpdf` (`extractText`) для PDF и `mammoth` (`extractRawText`) для DOCX.
- Для резюме текст передаётся в AI-роутер с жёсткой Zod-схемой `ResumeDataSchema`, возвращающей структурированные данные и предупреждения по полям, требующим проверки пользователем.

### 8.2 Векторный PDF (`@react-pdf/renderer`)
- `POST /api/export/pdf` и `GET /api/portfolio/[slug]/pdf` (`runtime = "nodejs"`).
- Регистрация шрифтов через `Font.register` из `path.join(process.cwd(), "public/fonts/...")` с отключением переноса дефисами внутри кириллических слов без словаря (`Font.registerHyphenationCallback`).
- 5 отдельных PDF-компонентов (`ClassicPdf`, `MinimalPdf`, `CorporatePdf`, `CreativePdf`, `TechPdf`), использующих единый маппер `styleConfig` → цвета, отступы, шрифты и порядок секций `sectionOrder` (исключая `hiddenSections`).
- Фотография профиля (`data:image/jpeg;base64,...` / `png`) передаётся напрямую в `<Image src={...} />`, текстовые блоки рендерятся как векторные `<Text>` (выделяются мышью и читаются ATS).

### 8.3 Редактируемый DOCX (`docx`)
- `POST /api/export/docx` (`runtime = "nodejs"`).
- Создаёт `Document` с физическим размером A4 (`11906 × 16838 twips`), полями из `pageMarginMm`, встроенным фото (`ImageRun`), векторными шрифтами с поддержкой кириллицы, цветовыми акцентами, невидимыми таблицами без рамок для двухколоночных шаблонов (`corporate`, `creative`, `minimal`) и `keepNext` на заголовках секций.

### 8.4 Экспорт портфолио в ZIP (`jszip`)
- Генератор в `src/lib/export/zip/portfolio-zip.ts` формирует:
  - `index.html` — чистая семантическая разметка с экранированным контентом;
  - `styles.css` — автономные стили выбранного шаблона (`editorial-studio`, `bento-grid`, `minimal-monograph`, `tech-showcase`), темы, палитры и анимаций;
  - `script.js` — переключение темы, плавная прокрутка, фильтрация/модалка проектов, IntersectionObserver для reveal-анимаций;
  - `assets/` — декодированные из Data URL фото профиля и обложки проектов (`avatar.jpg`, `project-1.jpg` и т.д.).

---

## 9. База данных Neon PostgreSQL и публичные портфолио (`/p/[slug]`)

```typescript
// src/lib/db/schema.ts (Drizzle ORM)
published_portfolios: {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  editTokenHash: varchar("edit_token_hash", { length: 128 }).notNull(),
  projectId: varchar("project_id", { length: 64 }).notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  resumeSnapshot: jsonb("resume_snapshot").$type<ResumeData>().notNull(),
  styleConfig: jsonb("style_config").$type<ResumeStyleConfig>().notNull(),
  portfolioConfig: jsonb("portfolio_config").$type<PortfolioConfig>().notNull(),
  viewsCount: integer("views_count").default(0).notNull(),
  isPublished: boolean("is_published").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}

trainer_handoffs_log: {
  id: uuid("id").defaultRandom().primaryKey(),
  projectId: varchar("project_id", { length: 64 }).notNull(),
  role: varchar("role", { length: 160 }).notNull(),
  matchPercent: integer("match_percent").notNull(),
  missingSkills: jsonb("missing_skills").$type<string[]>().notNull(),
  shortCode: varchar("short_code", { length: 32 }),
  webUrl: text("web_url"),
  telegramUrl: text("telegram_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}
```

- **Адаптер хранения (`portfolio-repo.ts`):** при наличии `process.env.DATABASE_URL` работает с **Neon PostgreSQL** через `@neondatabase/serverless`; при отсутствии `DATABASE_URL` (локальная разработка / E2E без внешней БД) автоматически использует `.local-data/portfolios.json`.
- **Авторизация обновлений без логина:** при первой публикации сервер генерирует `editToken` и возвращает его клиенту (сохраняется в IndexedDB проекта), а в БД хранит только `SHA-256(editToken)`. Обновление (`PATCH`) и снятие с публикации (`DELETE`) требуют совпадения `editToken`.

---

## 10. Контракт Route Handlers и переменные окружения

| Метод и путь | Назначение | Ключевые поля ответа |
|---|---|---|
| `GET /api/health` | Проверка работоспособности сервера, БД и AI | `{ ok, dbConfigured, geminiConfigured, groqConfigured }` |
| `GET /api/ai/status` | Доступность провайдеров и имена моделей | `{ gemini: {...}, groq: {...}, defaultMode }` |
| `POST /api/ai/assist` | Улучшение буллитов/Summary, исправление, смена тона | `{ proposal: AiDiffProposal }` |
| `POST /api/ai/translate` | Перевод всего резюме или отдельной секции | `{ proposal: AiDiffProposal }` |
| `POST /api/ai/cover-letter` | Генерация сопроводительного письма под вакансию | `{ subject, body, providerMeta }` |
| `POST /api/ai/vacancy-analyze` | Процент совпадения, пробелы, ATS и `highlights` | `{ analysis: VacancyAnalysis, providerMeta }` |
| `POST /api/ai/vacancy-adapt` | Адаптация формулировок резюме под вакансию | `{ proposal: AiDiffProposal }` |
| `POST /api/trainer/handoff` | Отправка пробелов в SkillForge AI / Telegram | `{ configured, shortCode, webUrl, telegramUrl, expiresAt }` |
| `POST /api/import/resume` | Парсинг PDF/DOCX + AI-структурирование в `ResumeData` | `{ resumeData, warnings, rawLength, providerMeta }` |
| `POST /api/import/vacancy` | Извлечение текста вакансии из PDF/DOCX | `{ text, fileName }` |
| `POST /api/export/pdf` | Генерация векторного A4 PDF по 5 шаблонам | `application/pdf` (binary stream) |
| `POST /api/export/docx` | Генерация редактируемого DOCX | `application/vnd.openxmlformats-officedocument.wordprocessingml.document` |
| `POST /api/portfolio/publish` | Публикация/обновление портфолио в облаке | `{ slug, publicUrl, editToken, updatedAt }` |
| `GET/PATCH/DELETE /api/portfolio/[slug]` | Получение, обновление или удаление портфолио | JSON / `{ ok: true }` |
| `GET /api/portfolio/[slug]/pdf` | Скачивание векторного PDF прямо с `/p/[slug]` | `application/pdf` |

### Переменные окружения (`.env.example`)
```env
# AI Providers (Server-side only)
GEMINI_API_KEY="your-gemini-api-key"
GEMINI_MODEL="gemini-4-hydrogen"
GROQ_API_KEY="your-groq-api-key"
GROQ_MODEL="openai/gpt-oss-120b"

# Cloud Storage for Published Portfolios (Neon PostgreSQL)
DATABASE_URL="postgresql://user:password@ep-xxx.region.aws.neon.tech/neondb?sslmode=require"

# External AI Trainer Integration (SkillForge AI)
SKILLFORGE_API_URL="http://localhost:3001"
SKILLFORGE_API_KEY=""
SKILLFORGE_TELEGRAM_BOT_USERNAME=""

# App URL
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

---

## 11. Безопасность, деплой на Vercel и Playwright E2E

- **Безопасность:** ни один ключ (`GEMINI_API_KEY`, `GROQ_API_KEY`, `DATABASE_URL`, `SKILLFORGE_API_KEY`) не имеет префикса `NEXT_PUBLIC_`; все URL в ссылках резюме/портфолио проверяются на протокол (`http:`, `https:`, `mailto:`, `tel:`), чтобы исключить `javascript:` XSS при рендере `/p/[slug]` и в ZIP-экспорте; размер фото и JSON-снапшотов ограничен на клиенте и сервере.
- **Vercel:** `vercel.json` задаёт `maxDuration: 60` для `/api/ai/*`, `/api/export/*` и `/api/import/*`; `@react-pdf/renderer`, `unpdf` и `mammoth` работают в `runtime = "nodejs"`.
- **Playwright E2E (`tests/e2e/`):**
  - Адаптивность на `1440px`, `768px`, `375px`.
  - Пошаговое заполнение формы, загрузка фото, 5 шаблонов A4, drag-and-drop секций, inline-редактирование, Undo/Redo и автосохранение в IndexedDB после перезагрузки.
  - AI-ассистент (diff «до/после»), анализ вакансии, визуальная подсветка фрагментов прямо на листе A4 и передача пробелов в AI-тренажёр.
  - Импорт резюме/вакансии, скачивание векторного PDF (с проверкой `application/pdf` и извлечения кириллического текста) и DOCX.
  - Конструктор портфолио (смена шаблона, превью 3 устройств, публикация `/p/[slug]`, скачивание ZIP и PDF с публичной страницы).
