"use client";

import * as React from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { cn } from "@/components/ui/cn";
import { TEMPLATE_META } from "@/lib/resume/defaults";
import type { ResumeProject, TemplateId } from "@/lib/types/resume";
import { TemplateThumb } from "./TemplateThumb";

interface CreateProjectModalProps {
  open: boolean;
  onClose: () => void;
  projects: ResumeProject[];
  initialMode?: "blank" | "demo" | "vacancy";
  initialSourceId?: string;
  onCreate: (payload: {
    title: string;
    mode: "blank" | "demo" | "vacancy";
    templateId: TemplateId;
    sourceProjectId?: string;
    targetVacancyLabel?: string;
  }) => void;
}

export function CreateProjectModal({
  open,
  onClose,
  projects,
  initialMode = "demo",
  initialSourceId,
  onCreate,
}: CreateProjectModalProps) {
  if (!open) return null;

  return (
    <CreateProjectModalContent
      key={`${initialMode}-${initialSourceId ?? "none"}`}
      onClose={onClose}
      projects={projects}
      initialMode={initialMode}
      initialSourceId={initialSourceId}
      onCreate={onCreate}
    />
  );
}

function CreateProjectModalContent({
  onClose,
  projects,
  initialMode = "demo",
  initialSourceId,
  onCreate,
}: Omit<CreateProjectModalProps, "open">) {
  const [title, setTitle] = React.useState(
    initialMode === "vacancy"
      ? "Версия под новую вакансию"
      : initialMode === "blank"
        ? "Моё новое резюме"
        : "Резюме на основе примера",
  );
  const [mode, setMode] = React.useState<"blank" | "demo" | "vacancy">(initialMode);
  const [templateId, setTemplateId] = React.useState<TemplateId>("corporate");
  const [sourceProjectId, setSourceProjectId] = React.useState<string>(
    initialSourceId ?? projects[0]?.id ?? "",
  );
  const [targetVacancyLabel, setTargetVacancyLabel] = React.useState("");

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onCreate({
      title,
      mode,
      templateId,
      sourceProjectId: mode === "vacancy" ? sourceProjectId : undefined,
      targetVacancyLabel: mode === "vacancy" ? targetVacancyLabel : undefined,
    });
  };

  return (
    <Modal
      open={true}
      onClose={onClose}
      title="Создать проект резюме"
      subtitle="Выберите стартовый режим и композицию листа A4 — шаблон можно сменить в любой момент."
      maxWidthClass="max-w-2xl"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Отмена
          </Button>
          <Button type="submit" form="create-project-form" variant="primary">
            Открыть в редакторе
          </Button>
        </>
      }
    >
      <form id="create-project-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="new-project-title"
              className="text-xs font-medium text-[var(--text-secondary)]"
            >
              Название проекта
            </label>
            <input
              id="new-project-title"
              type="text"
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Например: Frontend Developer — Сбер"
              className="h-9 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <Select
            label="Стартовое наполнение"
            value={mode}
            onChange={(val) => setMode(val as "blank" | "demo" | "vacancy")}
            options={[
              { value: "demo", label: "На основе демо-резюме (быстрый старт)" },
              { value: "blank", label: "С чистого листа A4" },
              { value: "vacancy", label: "Версия под конкретную вакансию" },
            ]}
          />
        </div>

        {mode === "vacancy" && (
          <div className="grid gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3 sm:grid-cols-2">
            <Select
              label="Базовое резюме-источник"
              value={sourceProjectId}
              onChange={setSourceProjectId}
              options={projects.map((p) => ({ value: p.id, label: p.title }))}
            />
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="vacancy-label-input"
                className="text-xs font-medium text-[var(--text-secondary)]"
              >
                Компания / целевая вакансия
              </label>
              <input
                id="vacancy-label-input"
                type="text"
                value={targetVacancyLabel}
                onChange={(event) => setTargetVacancyLabel(event.target.value)}
                placeholder="Например: Т-Банк • Senior React"
                className="h-9 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
              />
            </div>
          </div>
        )}

        <div>
          <span className="text-xs font-medium text-[var(--text-secondary)] block mb-2">
            Композиция шаблона A4
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            {TEMPLATE_META.map((tpl) => {
              const selected = templateId === tpl.id;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setTemplateId(tpl.id)}
                  className={cn(
                    "flex flex-col items-center rounded-lg border p-2 text-left transition-all cursor-pointer",
                    selected
                      ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                      : "border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]",
                  )}
                >
                  <div className="h-20 w-14 mb-2">
                    <TemplateThumb templateId={tpl.id} accentColor="#1D4ED8" />
                  </div>
                  <span className="text-xs font-semibold text-[var(--text-primary)] text-center">
                    {tpl.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </form>
    </Modal>
  );
}
