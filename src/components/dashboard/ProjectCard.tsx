"use client";

import * as React from "react";
import Link from "next/link";
import {
  Copy,
  Edit3,
  Globe,
  History,
  MoreVertical,
  PenTool,
  PlusSquare,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { TEMPLATE_META } from "@/lib/resume/defaults";
import type { ResumeProject } from "@/lib/types/resume";
import { TemplateThumb } from "./TemplateThumb";

interface ProjectCardProps {
  project: ResumeProject;
  onRename: (project: ResumeProject) => void;
  onDuplicate: (project: ResumeProject) => void;
  onCreateVacancyVersion: (project: ResumeProject) => void;
  onOpenHistory: (project: ResumeProject) => void;
  onOpenPortfolioNotice: (project: ResumeProject) => void;
  onDelete: (project: ResumeProject) => void;
}

function formatDateRu(iso: string): string {
  try {
    return new Intl.DateTimeFormat("ru-RU", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function ProjectCard({
  project,
  onRename,
  onDuplicate,
  onCreateVacancyVersion,
  onOpenHistory,
  onOpenPortfolioNotice,
  onDelete,
}: ProjectCardProps) {
  const [menuOpen, setMenuOpen] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!menuOpen) return;
    const close = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener("mousedown", close);
    return () => window.removeEventListener("mousedown", close);
  }, [menuOpen]);

  const templateName =
    TEMPLATE_META.find((item) => item.id === project.styleConfig.templateId)?.name ??
    project.styleConfig.templateId;

  return (
    <Card className="flex flex-col overflow-hidden transition-shadow hover:shadow-[var(--shadow-md)]">
      <div className="flex gap-4 p-4">
        <Link
          href={`/editor/${project.id}`}
          className="h-28 w-20 shrink-0 rounded-md overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-1 transition-transform hover:scale-[1.02]"
          title="Открыть в редакторе A4"
        >
          <TemplateThumb
            templateId={project.styleConfig.templateId}
            accentColor={project.styleConfig.accentColor}
          />
        </Link>

        <div className="flex min-w-0 flex-1 flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2">
              <Link
                href={`/editor/${project.id}`}
                className="text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent)] line-clamp-2 leading-snug"
              >
                {project.title}
              </Link>

              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  aria-label={`Действия для ${project.title}`}
                  className="rounded-md p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <MoreVertical className="h-4 w-4" />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 top-8 z-20 w-52 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-1 shadow-[var(--shadow-md)]">
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onRename(project);
                      }}
                      className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      <span>Переименовать</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onDuplicate(project);
                      }}
                      className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>Дублировать проект</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onCreateVacancyVersion(project);
                      }}
                      className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
                    >
                      <PlusSquare className="h-3.5 w-3.5" />
                      <span>Версия под вакансию</span>
                    </button>
                    <div className="my-1 border-t border-[var(--border-subtle)]" />
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        onDelete(project);
                      }}
                      className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs text-[var(--danger)] hover:bg-[var(--danger-soft)] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Удалить</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            <p className="mt-1 text-xs text-[var(--text-secondary)] truncate">
              {project.resumeData.personal.fullName || "Без имени"}
              {project.resumeData.targetRole ? ` • ${project.resumeData.targetRole}` : ""}
            </p>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <Badge variant="outline">{templateName}</Badge>
            {project.targetVacancyLabel && (
              <Badge variant="accent">
                <Sparkles className="h-3 w-3" />
                {project.targetVacancyLabel}
              </Badge>
            )}
            {project.vacancyAnalysis && (
              <Badge
                variant={project.vacancyAnalysis.matchPercent >= 80 ? "success" : "warning"}
              >
                {project.vacancyAnalysis.matchPercent}% совпадение
              </Badge>
            )}
          </div>
        </div>
      </div>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-4 py-2.5">
        <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
          <span>Обновлено {formatDateRu(project.updatedAt)}</span>
          <span>•</span>
          <span>{project.snapshots.length} верс.</span>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onOpenHistory(project)}
            title="История версий"
          >
            <History className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Версии</span>
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onOpenPortfolioNotice(project)}
            title="Конструктор мини-сайта портфолио"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>Портфолио</span>
          </Button>
          <Link href={`/editor/${project.id}`}>
            <Button variant="primary" size="sm">
              <PenTool className="h-3.5 w-3.5" />
              <span>Редактор</span>
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  );
}
