"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  FolderKanban,
  Globe,
  Laptop,
  Loader2,
  PackageOpen,
  Smartphone,
  Tablet,
} from "lucide-react";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { PortfolioSiteRenderer } from "@/components/templates/portfolio/PortfolioSiteRenderer";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Tabs } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/components/ui/cn";
import { buildPortfolioZipBlob, slugifyTitle } from "@/lib/export/zip/portfolio-zip";
import { useProjectsStore } from "@/lib/store/projects-store";
import { DevicePreviewFrame, type PreviewDevice } from "./DevicePreviewFrame";
import { PortfolioCustomizer } from "./PortfolioCustomizer";

interface PortfolioBuilderProps {
  projectId: string;
}

export function PortfolioBuilder({ projectId }: PortfolioBuilderProps) {
  const { showToast } = useToast();
  const {
    projects,
    hydrated,
    updatePortfolioConfig,
    updateResumeData,
  } = useProjectsStore();

  const project = projects.find((item) => item.id === projectId);
  const [device, setDevice] = React.useState<PreviewDevice>("desktop");
  const [mobilePane, setMobilePane] = React.useState<"settings" | "preview">("preview");
  const [exportingZip, setExportingZip] = React.useState(false);
  const [publishModalOpen, setPublishModalOpen] = React.useState(false);

  if (!hydrated && !project) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-canvas)] text-sm text-[var(--text-secondary)]">
        Загрузка портфолио...
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-[var(--bg-canvas)]">
        <h1 className="text-xl font-bold text-[var(--text-primary)]">
          Проект для портфолио не найден
        </h1>
        <Link href="/" className="mt-4">
          <Button variant="primary">Вернуться к проектам</Button>
        </Link>
      </div>
    );
  }

  const slugPreview =
    project.publishedSlug ||
    slugifyTitle(project.resumeData.personal.fullName || project.title);

  const handleExportZip = async () => {
    setExportingZip(true);
    try {
      const { blob, filename } = await buildPortfolioZipBlob(
        project.resumeData,
        project.portfolioConfig,
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
      showToast(`Архив «${filename}» успешно скачан.`, "success");
    } catch {
      showToast("Не удалось собрать ZIP-архив портфолио.", "warning");
    } finally {
      setExportingZip(false);
    }
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-[var(--bg-canvas)]">
      {/* Верхняя панель конструктора портфолио */}
      <header className="h-14 shrink-0 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 sm:px-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Link href={`/editor/${project.id}`}>
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline">К резюме</span>
            </Button>
          </Link>
          <Link href="/">
            <Button variant="ghost" size="sm" title="Дашборд проектов">
              <FolderKanban className="h-4 w-4" />
            </Button>
          </Link>
          <span className="text-xs sm:text-sm font-semibold text-[var(--text-primary)] truncate max-w-[200px]">
            Сайт: {project.resumeData.personal.fullName || project.title}
          </span>
        </div>

        {/* Переключатель 3 устройств */}
        <div className="hidden md:flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-1">
          <Button
            size="sm"
            variant={device === "desktop" ? "primary" : "ghost"}
            onClick={() => setDevice("desktop")}
            title="Компьютер (1280px)"
          >
            <Laptop className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">1280</span>
          </Button>
          <Button
            size="sm"
            variant={device === "tablet" ? "primary" : "ghost"}
            onClick={() => setDevice("tablet")}
            title="Планшет (768px)"
          >
            <Tablet className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">768</span>
          </Button>
          <Button
            size="sm"
            variant={device === "mobile" ? "primary" : "ghost"}
            onClick={() => setDevice("mobile")}
            title="Смартфон (375px)"
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span className="hidden lg:inline">375</span>
          </Button>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportZip}
            disabled={exportingZip}
          >
            {exportingZip ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <PackageOpen className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">Экспорт ZIP</span>
          </Button>

          <Button
            variant="primary"
            size="sm"
            onClick={() => setPublishModalOpen(true)}
          >
            <Globe className="h-3.5 w-3.5" />
            <span>Опубликовать</span>
          </Button>

          <ThemeToggle />
        </div>
      </header>

      {/* Мобильный переключатель */}
      <div className="lg:hidden border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 flex justify-center">
        <Tabs<"settings" | "preview">
          size="sm"
          value={mobilePane}
          onChange={setMobilePane}
          items={[
            { id: "settings", label: "Настройки сайта" },
            { id: "preview", label: "Предпросмотр" },
          ]}
        />
      </div>

      {/* Рабочая область: слева настройки, справа фрейм устройства */}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        <aside
          className={cn(
            "w-full lg:w-[370px] shrink-0 border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 overflow-hidden",
            mobilePane !== "settings" && "hidden lg:block",
          )}
        >
          <PortfolioCustomizer
            resumeData={project.resumeData}
            config={project.portfolioConfig}
            onChangeConfig={(patch) => updatePortfolioConfig(project.id, patch)}
            onChangeProjectCover={(prjId, imageDataUrl) =>
              updateResumeData(
                project.id,
                (prev) => ({
                  ...prev,
                  projects: prev.projects.map((p) =>
                    p.id === prjId ? { ...p, imageDataUrl } : p,
                  ),
                }),
                { historyMode: "immediate" },
              )
            }
          />
        </aside>

        <section
          className={cn(
            "flex-1 min-w-0 min-h-0 flex flex-col",
            mobilePane !== "preview" && "hidden lg:flex",
          )}
        >
          <DevicePreviewFrame device={device} slugPreview={slugPreview}>
            <PortfolioSiteRenderer
              resumeData={project.resumeData}
              config={project.portfolioConfig}
              onDownloadResumeClick={() =>
                showToast(
                  "Прямая ссылка на скачивание векторного PDF будет активна после публикации (Шаги 6–7).",
                  "info",
                )
              }
            />
          </DevicePreviewFrame>
        </section>
      </div>

      <Modal
        open={publishModalOpen}
        onClose={() => setPublishModalOpen(false)}
        title="Публикация портфолио по ссылке"
        subtitle="Облачное сохранение в Neon PostgreSQL и публичная страница /p/[slug] подключаются на следующем Шаге 6."
        maxWidthClass="max-w-md"
        footer={
          <Button variant="primary" onClick={() => setPublishModalOpen(false)}>
            Понятно
          </Button>
        }
      >
        <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
          Сейчас вы уже можете полностью настроить шаблон, цвета, порядок секций, обложки и скачать готовый автономный сайт кнопкой <strong>«Экспорт ZIP»</strong>. На Шаге 6 мы подключим облачную публикацию по уникальному URL <code>/p/{slugPreview}</code>.
        </p>
      </Modal>
    </div>
  );
}
