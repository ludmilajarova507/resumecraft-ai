"use client";

import * as React from "react";
import {
  Check,
  Copy,
  Database,
  ExternalLink,
  Globe,
  Loader2,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { slugifyTitle } from "@/lib/export/zip/portfolio-zip";
import type { ResumeProject } from "@/lib/types/resume";

interface PublishModalProps {
  open: boolean;
  onClose: () => void;
  project: ResumeProject;
  onPublished: (info: { publishedSlug: string | null; editToken: string | null }) => void;
}

export function PublishModal({
  open,
  onClose,
  project,
  onPublished,
}: PublishModalProps) {
  if (!open) return null;

  return (
    <PublishModalInner
      key={`${project.id}-${project.publishedSlug ?? "draft"}`}
      onClose={onClose}
      project={project}
      onPublished={onPublished}
    />
  );
}

function PublishModalInner({
  onClose,
  project,
  onPublished,
}: {
  onClose: () => void;
  project: ResumeProject;
  onPublished: (info: { publishedSlug: string | null; editToken: string | null }) => void;
}) {
  const { showToast } = useToast();
  const [slugInput, setSlugInput] = React.useState(
    project.publishedSlug ||
      slugifyTitle(project.resumeData.personal.fullName || project.title),
  );
  const [loading, setLoading] = React.useState(false);
  const [unpublishing, setUnpublishing] = React.useState(false);
  const [storageMode, setStorageMode] = React.useState<"neon" | "local" | null>(null);
  const [publicUrl, setPublicUrl] = React.useState<string | null>(
    project.publishedSlug ? `/p/${project.publishedSlug}` : null,
  );
  const [copied, setCopied] = React.useState(false);

  const handlePublish = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/portfolio/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: project.id,
          title: project.resumeData.personal.fullName || project.title,
          desiredSlug: slugInput,
          existingSlug: project.publishedSlug,
          editToken: project.editToken,
          resumeData: project.resumeData,
          styleConfig: project.styleConfig,
          portfolioConfig: project.portfolioConfig,
        }),
      });
      const data = (await res.json()) as {
        slug?: string;
        editToken?: string;
        publicPath?: string;
        publicUrl?: string;
        storageMode?: "neon" | "local";
        error?: string;
      };
      if (!res.ok || !data.slug || !data.editToken) {
        throw new Error(data.error ?? "Не удалось опубликовать портфолио");
      }

      onPublished({
        publishedSlug: data.slug,
        editToken: data.editToken,
      });
      setSlugInput(data.slug);
      setStorageMode(data.storageMode ?? null);
      setPublicUrl(data.publicUrl ?? data.publicPath ?? `/p/${data.slug}`);
      showToast("Сайт-портфолио опубликован!", "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Ошибка публикации",
        "warning",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleUnpublish = async () => {
    if (!project.publishedSlug || !project.editToken) return;
    setUnpublishing(true);
    try {
      const res = await fetch(`/api/portfolio/${project.publishedSlug}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "X-Edit-Token": project.editToken,
        },
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        throw new Error(data.error ?? "Не удалось снять с публикации");
      }
      onPublished({ publishedSlug: null, editToken: null });
      setPublicUrl(null);
      showToast("Портфолио снято с публикации.", "info");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Ошибка снятия с публикации",
        "warning",
      );
    } finally {
      setUnpublishing(false);
    }
  };

  const copyLink = async () => {
    if (!publicUrl) return;
    const full = publicUrl.startsWith("http")
      ? publicUrl
      : `${window.location.origin}${publicUrl}`;
    await navigator.clipboard.writeText(full);
    setCopied(true);
    showToast("Ссылка на портфолио скопирована.", "success");
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Modal
      open={true}
      onClose={onClose}
      title="Публикация сайта-портфолио"
      subtitle="Публикует текущую версию портфолио по постоянному адресу /p/<slug>."
      maxWidthClass="max-w-lg"
      footer={
        <div className="flex w-full items-center justify-between gap-2">
          {project.publishedSlug && project.editToken ? (
            <Button
              variant="ghost"
              size="sm"
              disabled={unpublishing || loading}
              onClick={handleUnpublish}
              className="text-[var(--danger)]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>{unpublishing ? "Снятие..." : "Снять с публикации"}</span>
            </Button>
          ) : (
            <span />
          )}
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={onClose}>
              Закрыть
            </Button>
            <Button
              type="submit"
              form="publish-portfolio-form"
              variant="primary"
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Globe className="h-4 w-4" />
              )}
              <span>
                {project.publishedSlug ? "Обновить публикацию" : "Опубликовать сейчас"}
              </span>
            </Button>
          </div>
        </div>
      }
    >
      <form id="publish-portfolio-form" onSubmit={handlePublish} className="space-y-4">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="portfolio-slug-input"
            className="text-xs font-medium text-[var(--text-secondary)]"
          >
            Адрес страницы (slug)
          </label>
          <div className="flex items-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] overflow-hidden">
            <span className="bg-[var(--bg-surface-muted)] px-3 py-2 text-xs font-mono-code text-[var(--text-muted)] border-r border-[var(--border-subtle)]">
              /p/
            </span>
            <input
              id="portfolio-slug-input"
              type="text"
              required
              value={slugInput}
              onChange={(e) => setSlugInput(e.target.value)}
              placeholder="aleksey-sokolov"
              className="h-9 flex-1 px-3 text-sm font-mono-code text-[var(--text-primary)] bg-transparent focus:outline-none"
            />
          </div>
        </div>

        {publicUrl && (
          <div className="rounded-lg border border-[var(--success)]/35 bg-[var(--success-soft)] p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--success)]">
                Портфолио доступно по ссылке
              </span>
              {storageMode && (
                <Badge variant="outline">
                  <Database className="h-3 w-3" />
                  {storageMode === "neon" ? "Neon PostgreSQL" : "Локальное хранилище"}
                </Badge>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <a
                href={publicUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-md bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Открыть {publicUrl}</span>
              </a>
              <Button type="button" variant="outline" size="sm" onClick={copyLink}>
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-[var(--success)]" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </Button>
            </div>
          </div>
        )}
      </form>
    </Modal>
  );
}
