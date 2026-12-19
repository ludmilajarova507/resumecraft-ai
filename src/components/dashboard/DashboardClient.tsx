"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { FileUp, Layers, Plus, Search, Sparkles } from "lucide-react";
import { TopNav } from "@/components/layout/TopNav";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Tabs } from "@/components/ui/Tabs";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { useProjectsStore } from "@/lib/store/projects-store";
import type { ResumeProject } from "@/lib/types/resume";
import { ProjectCard } from "./ProjectCard";
import { CreateProjectModal } from "./CreateProjectModal";
import { ImportResumeModal } from "./ImportResumeModal";
import { VersionHistoryDrawer } from "./VersionHistoryDrawer";

type FilterKind = "all" | "base" | "vacancy";

export function DashboardClient() {
  const router = useRouter();
  const { showToast } = useToast();
  const {
    projects,
    createProject,
    createProjectFromResumeData,
    duplicateProject,
    renameProject,
    deleteProject,
    restoreSnapshot,
  } = useProjectsStore();

  const [filter, setFilter] = React.useState<FilterKind>("all");
  const [searchQuery, setSearchQuery] = React.useState("");
  const [createOpen, setCreateOpen] = React.useState(false);
  const [createMode, setCreateMode] = React.useState<"blank" | "demo" | "vacancy">("demo");
  const [createSourceId, setCreateSourceId] = React.useState<string | undefined>(undefined);
  const [importOpen, setImportOpen] = React.useState(false);
  const [historyProjectId, setHistoryProjectId] = React.useState<string | null>(null);
  const [renameTarget, setRenameTarget] = React.useState<ResumeProject | null>(null);
  const [renameValue, setRenameValue] = React.useState("");
  const [deleteTarget, setDeleteTarget] = React.useState<ResumeProject | null>(null);

  const vacancyCount = projects.filter((p) => Boolean(p.parentProjectId || p.targetVacancyLabel)).length;
  const baseCount = projects.length - vacancyCount;

  const filteredProjects = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((item) => {
      const isVacancy = Boolean(item.parentProjectId || item.targetVacancyLabel);
      if (filter === "base" && isVacancy) return false;
      if (filter === "vacancy" && !isVacancy) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.resumeData.personal.fullName.toLowerCase().includes(q) ||
        item.resumeData.targetRole.toLowerCase().includes(q) ||
        (item.targetVacancyLabel?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [projects, filter, searchQuery]);

  const historyProject = projects.find((p) => p.id === historyProjectId) ?? null;

  return (
    <div className="min-h-screen flex flex-col">
      <TopNav />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:py-8 space-y-6">
        {/* Заголовок и ключевые действия */}
        <section className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] mb-2">
              <Layers className="h-3 w-3 text-[var(--accent)]" />
              <span>Личный дашборд без авторизации</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
              Мастерская резюме A4 и портфолио
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)] max-w-2xl">
              Создавайте базовые резюме, адаптируйте отдельные версии под вакансии, проверяйте совпадения прямо на листе A4 и собирайте персональные мини-сайты.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="outline" onClick={() => setImportOpen(true)}>
              <FileUp className="h-4 w-4" />
              <span>Импорт PDF / DOCX</span>
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setCreateMode("demo");
                setCreateSourceId(undefined);
                setCreateOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              <span>Создать резюме</span>
            </Button>
          </div>
        </section>

        {/* Сводка */}
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Card className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-[var(--text-secondary)]">Всего проектов</p>
              <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">{projects.length}</p>
            </div>
            <span className="rounded-lg bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--accent)]">
              A4 Ready
            </span>
          </Card>

          <Card className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-[var(--text-secondary)]">Версии под вакансии</p>
              <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">{vacancyCount}</p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-lg bg-[var(--success-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--success)]">
              <Sparkles className="h-3.5 w-3.5" />
              ATS-анализ
            </span>
          </Card>

          <Card className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-[var(--text-secondary)]">Доступно шаблонов A4</p>
              <p className="mt-1 text-2xl font-bold text-[var(--text-primary)]">5</p>
            </div>
            <span className="rounded-lg bg-[var(--bg-surface-muted)] border border-[var(--border-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)]">
              Векторный PDF
            </span>
          </Card>
        </section>

        {/* Фильтры и поиск */}
        <section className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Tabs<FilterKind>
            value={filter}
            onChange={setFilter}
            items={[
              { id: "all", label: "Все проекты", badge: projects.length },
              { id: "base", label: "Базовые резюме", badge: baseCount },
              { id: "vacancy", label: "Под вакансии", badge: vacancyCount },
            ]}
          />

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Поиск по названию, роли, компании..."
              className="h-9 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>
        </section>

        {/* Сетка проектов */}
        {filteredProjects.length === 0 ? (
          <Card className="p-10 text-center">
            <p className="text-sm font-medium text-[var(--text-primary)]">
              Проекты по текущему фильтру не найдены
            </p>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Измените поисковый запрос или создайте новое резюме.
            </p>
          </Card>
        ) : (
          <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onRename={(p) => {
                  setRenameTarget(p);
                  setRenameValue(p.title);
                }}
                onDuplicate={(p) => {
                  const copy = duplicateProject(p.id);
                  if (copy) showToast(`Создана копия «${copy.title}»`, "success");
                }}
                onCreateVacancyVersion={(p) => {
                  setCreateMode("vacancy");
                  setCreateSourceId(p.id);
                  setCreateOpen(true);
                }}
                onOpenHistory={(p) => setHistoryProjectId(p.id)}
                onDelete={(p) => setDeleteTarget(p)}
              />
            ))}
          </section>
        )}
      </main>

      <CreateProjectModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        projects={projects}
        initialMode={createMode}
        initialSourceId={createSourceId}
        onCreate={(payload) => {
          const created = createProject(payload);
          setCreateOpen(false);
          router.push(`/editor/${created.id}`);
        }}
      />

      <ImportResumeModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImported={(payload) => {
          const created = createProjectFromResumeData(payload);
          setImportOpen(false);
          router.push(`/editor/${created.id}`);
        }}
      />

      <VersionHistoryDrawer
        project={historyProject}
        onClose={() => setHistoryProjectId(null)}
        onRestore={(pid, sid) => {
          restoreSnapshot(pid, sid);
          showToast("Версия резюме восстановлена из снапшота.", "success");
        }}
      />

      {/* Модалка переименования */}
      <Modal
        open={Boolean(renameTarget)}
        onClose={() => setRenameTarget(null)}
        title="Переименовать проект"
        maxWidthClass="max-w-md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setRenameTarget(null)}>
              Отмена
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                if (renameTarget) {
                  renameProject(renameTarget.id, renameValue);
                  showToast("Название проекта обновлено.", "success");
                }
                setRenameTarget(null);
              }}
            >
              Сохранить
            </Button>
          </>
        }
      >
        <input
          type="text"
          value={renameValue}
          onChange={(event) => setRenameValue(event.target.value)}
          className="h-9 w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
        />
      </Modal>

      {/* Модалка подтверждения удаления */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Удалить проект резюме?"
        subtitle={
          deleteTarget
            ? `Проект «${deleteTarget.title}» и его локальные снапшоты будут удалены.`
            : undefined
        }
        maxWidthClass="max-w-md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)}>
              Отмена
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                if (deleteTarget) {
                  deleteProject(deleteTarget.id);
                  showToast(`Проект «${deleteTarget.title}» удалён.`, "warning");
                }
                setDeleteTarget(null);
              }}
            >
              Удалить
            </Button>
          </>
        }
      >
        <p className="text-xs text-[var(--text-secondary)]">
          Это действие нельзя отменить после закрытия вкладки.
        </p>
      </Modal>
    </div>
  );
}
