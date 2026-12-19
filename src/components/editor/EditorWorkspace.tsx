"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BookmarkPlus,
  Download,
  Globe,
  Highlighter,
  History,
  Loader2,
  Redo2,
  Sparkles,
  Undo2,
} from "lucide-react";
import { VersionHistoryDrawer } from "@/components/dashboard/VersionHistoryDrawer";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Tabs } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/components/ui/cn";
import { applyDiffChangesToResume } from "@/lib/ai/apply-diff";
import { slugifyTitle } from "@/lib/export/zip/portfolio-zip";
import { computeCompactedStyle } from "@/lib/resume/pagination";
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

function formatTimeRu(iso: string | null): string {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat("ru-RU", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

export function EditorWorkspace({ projectId }: EditorWorkspaceProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const {
    projects,
    hydrated,
    saveStatus,
    lastSavedAt,
    history,
    updateResumeData,
    updateStyleConfig,
    renameProject,
    undo,
    redo,
    createSnapshot,
    restoreSnapshot,
    setVacancyAnalysis,
    cloneAsVacancyVersion,
  } = useProjectsStore();

  const project = projects.find((item) => item.id === projectId);
  const projectHistory = history[projectId];
  const canUndo = (projectHistory?.past.length ?? 0) > 0;
  const canRedo = (projectHistory?.future.length ?? 0) > 0;

  const [sidebarTab, setSidebarTab] = React.useState<SidebarTab>("data");
  const [mobilePane, setMobilePane] = React.useState<MobilePane>("editor");
  const [aiOpen, setAiOpen] = React.useState(true);
  const [zoom, setZoom] = React.useState<"fit" | number>("fit");
  const [showHighlights, setShowHighlights] = React.useState(
    Boolean(project?.vacancyAnalysis),
  );
  const [activeRequirement, setActiveRequirement] = React.useState<string | null>(
    null,
  );
  const [exportMenuOpen, setExportMenuOpen] = React.useState(false);
  const [exportingFormat, setExportingFormat] = React.useState<"pdf" | "docx" | null>(
    null,
  );
  const [historyOpen, setHistoryOpen] = React.useState(false);
  const [snapshotModalOpen, setSnapshotModalOpen] = React.useState(false);
  const [snapshotLabel, setSnapshotLabel] = React.useState("");

  // Глобальные горячие клавиши Ctrl+Z / Ctrl+Shift+Z / Ctrl+Y
  React.useEffect(() => {
    if (!project) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTextInput =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if (isTextInput) return;

      const isMod = event.ctrlKey || event.metaKey;
      if (!isMod) return;

      if (event.key.toLowerCase() === "z" && !event.shiftKey) {
        event.preventDefault();
        if (undo(project.id)) {
          showToast("Действие отменено", "info");
        }
      } else if (
        (event.key.toLowerCase() === "z" && event.shiftKey) ||
        event.key.toLowerCase() === "y"
      ) {
        event.preventDefault();
        if (redo(project.id)) {
          showToast("Действие повторено", "info");
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [project, undo, redo, showToast]);

  if (!hydrated && !project) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-canvas)] text-sm text-[var(--text-secondary)]">
        Загрузка проекта из локального хранилища...
      </div>
    );
  }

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
    updateStyleConfig(project.id, computeCompactedStyle(project.styleConfig), {
      historyMode: "immediate",
    });
    showToast("Отступы и кегль уплотнены под один лист A4.", "success");
  };

  const handleExport = async (format: "pdf" | "docx") => {
    setExportMenuOpen(false);
    setExportingFormat(format);
    try {
      const baseName = project.resumeData.personal.fullName || project.title;
      const res = await fetch(`/api/export/${format}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeData: project.resumeData,
          styleConfig: project.styleConfig,
          fileName: baseName,
        }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(err.error ?? `Не удалось экспортировать ${format.toUpperCase()}`);
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${slugifyTitle(baseName)}.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      showToast(
        format === "pdf"
          ? "Векторный PDF (A4) сформирован и скачан."
          : "Редактируемый DOCX сформирован и скачан.",
        "success",
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Ошибка экспорта файла",
        "warning",
      );
    } finally {
      setExportingFormat(null);
    }
  };

  const saveLabel =
    saveStatus === "saving"
      ? "Сохранение..."
      : saveStatus === "error"
        ? "Ошибка сохранения"
        : lastSavedAt
          ? `Сохранено ${formatTimeRu(lastSavedAt)}`
          : "Сохранено";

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
            className="h-8 min-w-[120px] max-w-[240px] rounded-md border border-transparent hover:border-[var(--border-subtle)] focus:border-[var(--accent)] bg-transparent px-2 text-xs sm:text-sm font-semibold text-[var(--text-primary)] focus:outline-none truncate"
          />

          <Badge
            variant={
              saveStatus === "error"
                ? "danger"
                : saveStatus === "saving"
                  ? "warning"
                  : "success"
            }
            className="hidden md:inline-flex"
          >
            {saveLabel}
          </Badge>
        </div>

        <div className="flex items-center gap-1 sm:gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            disabled={!canUndo}
            onClick={() => undo(project.id)}
            title="Отменить (Ctrl+Z)"
            aria-label="Отменить"
          >
            <Undo2 className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={!canRedo}
            onClick={() => redo(project.id)}
            title="Повторить (Ctrl+Shift+Z)"
            aria-label="Повторить"
          >
            <Redo2 className="h-4 w-4" />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setSnapshotLabel(`Версия от ${formatTimeRu(new Date().toISOString())}`);
              setSnapshotModalOpen(true);
            }}
            title="Сохранить контрольную точку (снапшот)"
            className="hidden sm:inline-flex"
          >
            <BookmarkPlus className="h-4 w-4" />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setHistoryOpen(true)}
            title="История версий проекта"
            className="hidden sm:inline-flex"
          >
            <History className="h-4 w-4" />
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
              disabled={exportingFormat !== null}
              onClick={() => setExportMenuOpen((v) => !v)}
            >
              {exportingFormat ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">
                {exportingFormat
                  ? `Экспорт ${exportingFormat.toUpperCase()}...`
                  : "Экспорт"}
              </span>
            </Button>
            {exportMenuOpen && (
              <div className="absolute right-0 top-9 z-30 w-56 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-1 shadow-[var(--shadow-md)]">
                <button
                  type="button"
                  onClick={() => void handleExport("pdf")}
                  className="w-full px-3 py-2 text-left text-xs hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                >
                  Скачать векторный PDF (A4)
                </button>
                <button
                  type="button"
                  onClick={() => void handleExport("docx")}
                  className="w-full px-3 py-2 text-left text-xs hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                >
                  Скачать редактируемый DOCX
                </button>
              </div>
            )}
          </div>

          <Link href={`/portfolio/${project.id}`}>
            <Button
              variant="outline"
              size="sm"
              title="Открыть конструктор мини-сайта портфолио"
            >
              <Globe className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Портфолио</span>
            </Button>
          </Link>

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
                onChange={(updater, opts) =>
                  updateResumeData(project.id, updater, opts)
                }
              />
            )}
            {sidebarTab === "sections" && (
              <SectionManager
                data={project.resumeData}
                onChange={(updater, opts) =>
                  updateResumeData(project.id, updater, opts)
                }
              />
            )}
            {sidebarTab === "design" && (
              <StyleConfigurator
                style={project.styleConfig}
                onChange={(patch) =>
                  updateStyleConfig(project.id, patch, { historyMode: "immediate" })
                }
              />
            )}
          </div>
        </section>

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
            activeRequirement={activeRequirement}
            zoom={zoom}
            onCompactOnePage={handleCompactOnePage}
            onPatchData={(updater) =>
              updateResumeData(project.id, updater, { historyMode: "immediate" })
            }
          />
        </section>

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
            projectId={project.id}
            resumeData={project.resumeData}
            vacancyAnalysis={project.vacancyAnalysis}
            showHighlights={showHighlights}
            activeRequirement={activeRequirement}
            onSelectRequirement={setActiveRequirement}
            onToggleHighlights={() => setShowHighlights((v) => !v)}
            onEnableHighlights={() => setShowHighlights(true)}
            onSaveVacancyAnalysis={(analysis) =>
              setVacancyAnalysis(project.id, analysis)
            }
            onCreateVacancyVersion={(vacancyTitle, analysis) => {
              const cloned = cloneAsVacancyVersion(
                project.id,
                vacancyTitle,
                analysis,
              );
              if (cloned) {
                showToast(`Создана версия «${cloned.title}».`, "success");
                router.push(`/editor/${cloned.id}`);
              }
            }}
            onApplyDiff={(changes, actionTitle) => {
              createSnapshot(project.id, `До AI: ${actionTitle}`);
              updateResumeData(
                project.id,
                (prev) => applyDiffChangesToResume(prev, changes),
                { historyMode: "immediate" },
              );
              showToast(`Применено правок: ${changes.length}`, "success");
            }}
            onClose={() => setAiOpen(false)}
          />
        </section>
      </div>

      <VersionHistoryDrawer
        project={historyOpen ? project : null}
        onClose={() => setHistoryOpen(false)}
        onRestore={(pid, sid) => {
          restoreSnapshot(pid, sid);
          showToast("Версия резюме восстановлена из снапшота.", "success");
        }}
      />

      <Modal
        open={snapshotModalOpen}
        onClose={() => setSnapshotModalOpen(false)}
        title="Сохранить контрольную точку"
        subtitle="Снапшот сохранится в истории версий этого проекта и будет доступен для отката."
        maxWidthClass="max-w-md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setSnapshotModalOpen(false)}>
              Отмена
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                createSnapshot(project.id, snapshotLabel);
                setSnapshotModalOpen(false);
                showToast("Контрольная точка сохранена.", "success");
              }}
            >
              Сохранить снапшот
            </Button>
          </>
        }
      >
        <input
          type="text"
          value={snapshotLabel}
          onChange={(e) => setSnapshotLabel(e.target.value)}
          placeholder="Например: Перед отправкой в Яндекс"
          className="h-9 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
        />
      </Modal>
    </div>
  );
}
