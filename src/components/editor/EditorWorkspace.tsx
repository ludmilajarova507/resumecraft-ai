"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Download,
  Highlighter,
  Redo2,
  Sparkles,
  Undo2,
} from "lucide-react";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/components/ui/cn";
import { useProjectsStore } from "@/lib/store/projects-store";
import { A4Canvas } from "./A4Canvas";
import { AiDrawerPreview } from "./AiDrawerPreview";
import { SectionManager } from "./SectionManager";
import { StepperForm } from "./StepperForm";
import { StyleConfigurator } from "./StyleConfigurator";

interface EditorWorkspaceProps {
  projectId: string;
}

type SidebarTab = "data" | "sections" | "design";
type MobilePane = "editor" | "preview" | "ai";

export function EditorWorkspace({ projectId }: EditorWorkspaceProps) {
  const { showToast } = useToast();
  const { projects, updateResumeData, updateStyleConfig, renameProject } =
    useProjectsStore();

  const project = projects.find((item) => item.id === projectId);

  const [sidebarTab, setSidebarTab] = React.useState<SidebarTab>("data");
  const [mobilePane, setMobilePane] = React.useState<MobilePane>("editor");
  const [aiOpen, setAiOpen] = React.useState(true);
  const [zoom, setZoom] = React.useState<"fit" | number>("fit");
  const [showHighlights, setShowHighlights] = React.useState(
    Boolean(project?.vacancyAnalysis),
  );
  const [exportMenuOpen, setExportMenuOpen] = React.useState(false);

  if (!project) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-[var(--bg-canvas)]">
        <h1 className="text-xl font-bold text-[var(--text-primary)]">
          Проект резюме не найден
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Возможно, проект был удалён или ещё не сохранён в текущей сессии.
        </p>
        <Link href="/" className="mt-4">
          <Button variant="primary">Вернуться к списку проектов</Button>
        </Link>
      </div>
    );
  }

  const handleCompactOnePage = () => {
    updateStyleConfig(project.id, {
      fontSizePt: Math.max(9, Number((project.styleConfig.fontSizePt - 0.5).toFixed(1))),
      pageMarginMm: Math.max(10, project.styleConfig.pageMarginMm - 2),
      sectionGapPx: Math.max(10, project.styleConfig.sectionGapPx - 2),
      lineHeight: Math.max(1.25, Number((project.styleConfig.lineHeight - 0.05).toFixed(2))),
    });
    showToast("Отступы и кегль уплотнены под один лист A4.", "success");
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-[var(--bg-canvas)]">
      {/* Верхняя панель инструментов редактора */}
      <header className="h-14 shrink-0 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 sm:px-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">Проекты</span>
            </Button>
          </Link>

          <input
            type="text"
            aria-label="Название проекта"
            value={project.title}
            onChange={(e) => renameProject(project.id, e.target.value)}
            className="h-8 min-w-[120px] max-w-[260px] rounded-md border border-transparent hover:border-[var(--border-subtle)] focus:border-[var(--accent)] bg-transparent px-2 text-xs sm:text-sm font-semibold text-[var(--text-primary)] focus:outline-none truncate"
          />

          <Badge variant="success" className="hidden md:inline-flex">
            Сохранено
          </Badge>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              showToast("История Undo/Redo (до 60 шагов) подключается на Шаге 2.", "info")
            }
            title="Отменить (Ctrl+Z)"
          >
            <Undo2 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              showToast("История Undo/Redo (до 60 шагов) подключается на Шаге 2.", "info")
            }
            title="Повторить (Ctrl+Shift+Z)"
          >
            <Redo2 className="h-4 w-4" />
          </Button>

          <select
            aria-label="Масштаб листа A4"
            value={String(zoom)}
            onChange={(e) => {
              const val = e.target.value;
              setZoom(val === "fit" ? "fit" : Number(val));
            }}
            className="hidden sm:block h-8 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 text-xs text-[var(--text-primary)]"
          >
            <option value="fit">По ширине</option>
            <option value="0.75">75%</option>
            <option value="1">100%</option>
            <option value="1.2">120%</option>
          </select>

          {project.vacancyAnalysis && (
            <Button
              variant={showHighlights ? "primary" : "outline"}
              size="sm"
              onClick={() => setShowHighlights((v) => !v)}
              title="Подсветить совпадения вакансии прямо на листе A4"
            >
              <Highlighter className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Подсветка</span>
            </Button>
          )}

          {/* Меню экспорта */}
          <div className="relative">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setExportMenuOpen((v) => !v)}
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Экспорт</span>
            </Button>
            {exportMenuOpen && (
              <div className="absolute right-0 top-9 z-30 w-52 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-1 shadow-[var(--shadow-md)]">
                <button
                  type="button"
                  onClick={() => {
                    setExportMenuOpen(false);
                    showToast(
                      "Векторный экспорт PDF с кириллицей подключается на Шаге 7.",
                      "info",
                    );
                  }}
                  className="w-full px-3 py-2 text-left text-xs hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                >
                  Скачать векторный PDF (A4)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setExportMenuOpen(false);
                    showToast(
                      "Экспорт в редактируемый DOCX подключается на Шаге 7.",
                      "info",
                    );
                  }}
                  className="w-full px-3 py-2 text-left text-xs hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                >
                  Скачать редактируемый DOCX
                </button>
              </div>
            )}
          </div>

          <Button
            variant={aiOpen ? "secondary" : "primary"}
            size="sm"
            onClick={() => setAiOpen((v) => !v)}
            className="hidden lg:inline-flex"
          >
            <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>AI и Вакансия</span>
          </Button>

          <ThemeToggle />
        </div>
      </header>

      {/* Мобильный переключатель областей (< lg) */}
      <div className="lg:hidden border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 flex justify-center">
        <Tabs<MobilePane>
          size="sm"
          value={mobilePane}
          onChange={setMobilePane}
          items={[
            { id: "editor", label: "Данные и дизайн" },
            { id: "preview", label: "Лист A4" },
            { id: "ai", label: "AI и Вакансия" },
          ]}
        />
      </div>

      {/* Основная 3-панельная рабочая область */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        {/* Левая панель формы, секций и стилей */}
        <section
          className={cn(
            "w-full lg:w-[400px] xl:w-[430px] shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col min-h-0",
            mobilePane !== "editor" && "hidden lg:flex",
          )}
        >
          <div className="border-b border-[var(--border-subtle)] px-4 py-2.5">
            <Tabs<SidebarTab>
              size="sm"
              className="w-full grid grid-cols-3"
              value={sidebarTab}
              onChange={setSidebarTab}
              items={[
                { id: "data", label: "Данные (6)" },
                { id: "sections", label: "Разделы" },
                { id: "design", label: "Дизайн (5)" },
              ]}
            />
          </div>

          <div className="flex-1 min-h-0 p-4 overflow-hidden">
            {sidebarTab === "data" && (
              <StepperForm
                data={project.resumeData}
                onChange={(updater) => updateResumeData(project.id, updater)}
              />
            )}
            {sidebarTab === "sections" && (
              <SectionManager
                data={project.resumeData}
                onChange={(updater) => updateResumeData(project.id, updater)}
              />
            )}
            {sidebarTab === "design" && (
              <StyleConfigurator
                style={project.styleConfig}
                onChange={(patch) => updateStyleConfig(project.id, patch)}
              />
            )}
          </div>
        </section>

        {/* Центр: живой предпросмотр A4 */}
        <section
          className={cn(
            "flex-1 min-w-0 min-h-0 flex flex-col",
            mobilePane !== "preview" && "hidden lg:flex",
          )}
        >
          <A4Canvas
            data={project.resumeData}
            style={project.styleConfig}
            highlights={project.vacancyAnalysis?.highlights ?? []}
            showHighlights={showHighlights}
            zoom={zoom}
            onCompactOnePage={handleCompactOnePage}
          />
        </section>

        {/* Правая панель: AI-ассистент и анализ вакансии */}
        <section
          className={cn(
            "w-full lg:w-[340px] xl:w-[370px] shrink-0 min-h-0",
            mobilePane === "ai"
              ? "flex flex-col lg:flex"
              : aiOpen
                ? "hidden lg:flex lg:flex-col"
                : "hidden",
          )}
        >
          <AiDrawerPreview
            vacancyAnalysis={project.vacancyAnalysis}
            showHighlights={showHighlights}
            onToggleHighlights={() => setShowHighlights((v) => !v)}
            onClose={() => setAiOpen(false)}
          />
        </section>
      </div>
    </div>
  );
}
