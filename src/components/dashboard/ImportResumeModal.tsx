"use client";

import * as React from "react";
import { AlertTriangle, CheckCircle2, FileText, FileUp, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { useToast } from "@/components/ui/Toast";
import { TEMPLATE_META } from "@/lib/resume/defaults";
import type { AiProviderMeta } from "@/lib/types/ai";
import type { AiProviderMode, ResumeData, TemplateId } from "@/lib/types/resume";

interface ImportResumeModalProps {
  open: boolean;
  onClose: () => void;
  onImported: (payload: {
    title: string;
    templateId: TemplateId;
    resumeData: ResumeData;
  }) => void;
}

export function ImportResumeModal({
  open,
  onClose,
  onImported,
}: ImportResumeModalProps) {
  if (!open) return null;
  return <ImportResumeModalInner onClose={onClose} onImported={onImported} />;
}

function ImportResumeModalInner({
  onClose,
  onImported,
}: Omit<ImportResumeModalProps, "open">) {
  const { showToast } = useToast();
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [providerMode, setProviderMode] = React.useState<AiProviderMode>("auto");
  const [loading, setLoading] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);

  const [parsedResume, setParsedResume] = React.useState<ResumeData | null>(null);
  const [warnings, setWarnings] = React.useState<string[]>([]);
  const [providerMeta, setProviderMeta] = React.useState<AiProviderMeta | null>(null);
  const [projectTitle, setProjectTitle] = React.useState("");
  const [templateId, setTemplateId] = React.useState<TemplateId>("corporate");

  const handleAnalyzeFile = async () => {
    if (!selectedFile) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("providerMode", providerMode);

      const res = await fetch("/api/import/resume", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as {
        resumeData?: ResumeData;
        warnings?: string[];
        providerMeta?: AiProviderMeta;
        error?: string;
      };
      if (!res.ok || !data.resumeData) {
        throw new Error(data.error ?? "Не удалось распознать резюме");
      }

      setParsedResume(data.resumeData);
      setWarnings(data.warnings ?? []);
      setProviderMeta(data.providerMeta ?? null);
      const baseName =
        data.resumeData.personal.fullName ||
        selectedFile.name.replace(/\.(pdf|docx|txt)$/i, "");
      setProjectTitle(
        data.resumeData.targetRole
          ? `${baseName} — ${data.resumeData.targetRole}`
          : baseName,
      );
      showToast("Резюме распознано! Проверьте поля и создайте проект.", "success");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Ошибка импорта");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={true}
      onClose={onClose}
      title="Импорт резюме из PDF или DOCX"
      subtitle="Серверный парсер извлечёт текст и структурирует опыт, навыки и образование через AI."
      maxWidthClass="max-w-xl"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            Отмена
          </Button>
          {!parsedResume ? (
            <Button
              variant="primary"
              disabled={!selectedFile || loading}
              onClick={handleAnalyzeFile}
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{loading ? "Распознаём..." : "Распознать резюме"}</span>
            </Button>
          ) : (
            <Button
              variant="primary"
              onClick={() =>
                onImported({
                  title: projectTitle || "Импортированное резюме",
                  templateId,
                  resumeData: parsedResume,
                })
              }
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Создать и открыть редактор</span>
            </Button>
          )}
        </>
      }
    >
      {!parsedResume ? (
        <div className="space-y-4">
          <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[var(--border-strong)] bg-[var(--bg-surface-muted)] px-6 py-8 text-center transition-colors hover:border-[var(--accent)] cursor-pointer">
            <FileUp className="h-8 w-8 text-[var(--accent)] mb-2" />
            <span className="text-sm font-medium text-[var(--text-primary)]">
              Выберите файл резюме (.pdf, .docx или .txt)
            </span>
            <span className="mt-1 text-xs text-[var(--text-muted)]">
              До 10 МБ, с поддержкой кириллицы и латиницы
            </span>
            <input
              type="file"
              accept=".pdf,.docx,.txt"
              className="sr-only"
              onChange={(event) => {
                setSelectedFile(event.target.files?.[0] ?? null);
                setErrorMsg(null);
              }}
            />
          </label>

          {selectedFile && (
            <div className="flex items-center gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
              <FileText className="h-5 w-5 text-[var(--accent)] shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                  {selectedFile.name}
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  {(selectedFile.size / 1024).toFixed(1)} КБ
                </p>
              </div>
            </div>
          )}

          <Select
            label="AI-провайдер для структурирования"
            value={providerMode}
            onChange={(val) => setProviderMode(val as AiProviderMode)}
            options={[
              { value: "auto", label: "Авто: Gemini Hydrogen → Groq (fallback)" },
              { value: "gemini", label: "Только Gemini Hydrogen" },
              { value: "groq", label: "Только Groq (openai/gpt-oss-120b)" },
            ]}
          />

          {errorMsg && (
            <div className="rounded-lg border border-[var(--warning)]/40 bg-[var(--warning-soft)] p-3 text-xs text-[var(--text-primary)]">
              {errorMsg}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-lg border border-[var(--success)]/35 bg-[var(--success-soft)] p-3 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--success)]">
                Данные успешно извлечены
              </span>
              {providerMeta && (
                <Badge variant="outline">
                  {providerMeta.usedProvider === "gemini"
                    ? "Gemini Hydrogen"
                    : `Groq (${providerMeta.model})`}
                </Badge>
              )}
            </div>
            <p className="text-xs text-[var(--text-primary)]">
              <strong>{parsedResume.personal.fullName || "Имя не найдено"}</strong>
              {parsedResume.targetRole ? ` — ${parsedResume.targetRole}` : ""}
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              <Badge variant="default">Опыт: {parsedResume.experience.length}</Badge>
              <Badge variant="default">Навыки: {parsedResume.skills.length}</Badge>
              <Badge variant="default">Образование: {parsedResume.education.length}</Badge>
              <Badge variant="default">Проекты: {parsedResume.projects.length}</Badge>
            </div>
          </div>

          {warnings.length > 0 && (
            <div className="rounded-lg border border-[var(--warning)]/40 bg-[var(--warning-soft)] p-3 space-y-1 text-xs">
              <div className="flex items-center gap-1.5 font-semibold text-[var(--warning)]">
                <AlertTriangle className="h-3.5 w-3.5" />
                <span>Обратите внимание</span>
              </div>
              <ul className="list-disc pl-4 space-y-0.5">
                {warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                Название проекта
              </span>
              <input
                type="text"
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                className="h-9 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 text-sm"
              />
            </div>

            <Select
              label="Стартовый шаблон A4"
              value={templateId}
              onChange={(val) => setTemplateId(val as TemplateId)}
              options={TEMPLATE_META.map((t) => ({ value: t.id, label: t.name }))}
            />
          </div>
        </div>
      )}
    </Modal>
  );
}
