"use client";

import * as React from "react";
import { Copy, Download, Loader2, Send } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Select } from "@/components/ui/Select";
import { useToast } from "@/components/ui/Toast";
import type { AiTone, CoverLetterResult } from "@/lib/types/ai";
import type { AiProviderMode, ResumeData } from "@/lib/types/resume";

interface CoverLetterModalProps {
  open: boolean;
  onClose: () => void;
  resumeData: ResumeData;
  defaultVacancyText?: string;
  providerMode: AiProviderMode;
}

export function CoverLetterModal({
  open,
  onClose,
  resumeData,
  defaultVacancyText = "",
  providerMode,
}: CoverLetterModalProps) {
  const { showToast } = useToast();
  const [vacancyText, setVacancyText] = React.useState(defaultVacancyText);
  const [tone, setTone] = React.useState<AiTone>("formal");
  const [loading, setLoading] = React.useState(false);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<CoverLetterResult | null>(null);

  if (!open) return null;

  const generate = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/ai/cover-letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeData,
          vacancyText,
          tone,
          providerMode,
        }),
      });
      const data = (await res.json()) as {
        coverLetter?: CoverLetterResult;
        error?: string;
      };
      if (!res.ok || !data.coverLetter) {
        throw new Error(data.error ?? "Не удалось сгенерировать письмо");
      }
      setResult(data.coverLetter);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Ошибка генерации");
    } finally {
      setLoading(false);
    }
  };

  const fullText = result
    ? `Тема: ${result.subject}\n\n${result.greeting}\n\n${result.body}\n\n${result.signOff}`
    : "";

  const copyAll = async () => {
    if (!fullText) return;
    await navigator.clipboard.writeText(fullText);
    showToast("Сопроводительное письмо скопировано.", "success");
  };

  const downloadTxt = () => {
    if (!fullText) return;
    const blob = new Blob([fullText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "cover-letter.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Modal
      open={true}
      onClose={onClose}
      title="Генерация сопроводительного письма"
      subtitle="AI составит письмо строго на основе вашего реального опыта и текста вакансии."
      maxWidthClass="max-w-2xl"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Закрыть
          </Button>
          {result && (
            <>
              <Button variant="outline" onClick={downloadTxt}>
                <Download className="h-4 w-4" />
                Скачать .txt
              </Button>
              <Button variant="primary" onClick={copyAll}>
                <Copy className="h-4 w-4" />
                Копировать текст
              </Button>
            </>
          )}
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_200px]">
          <div className="flex flex-col gap-1">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Текст вакансии (опционально)
            </span>
            <textarea
              rows={3}
              value={vacancyText}
              onChange={(e) => setVacancyText(e.target.value)}
              placeholder="Вставьте описание вакансии для точной персонализации..."
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          <div className="flex flex-col justify-between gap-2">
            <Select
              label="Тональность"
              value={tone}
              onChange={(val) => setTone(val as AiTone)}
              options={[
                { value: "formal", label: "Деловой" },
                { value: "leadership", label: "Лидерский" },
                { value: "concise_ats", label: "Лаконичный" },
                { value: "creative", label: "Выразительный" },
              ]}
            />
            <Button variant="primary" onClick={generate} disabled={loading}>
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              <span>{loading ? "Пишем..." : "Сгенерировать"}</span>
            </Button>
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-lg border border-[var(--danger)]/40 bg-[var(--danger-soft)] p-3 text-xs text-[var(--danger)]">
            {errorMsg}
          </div>
        )}

        {result && (
          <div className="space-y-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--text-primary)]">
                Готовое письмо
              </span>
              <Badge variant="accent">
                {result.providerMeta.usedProvider === "gemini"
                  ? "Gemini Hydrogen"
                  : `Groq (${result.providerMeta.model})`}
              </Badge>
            </div>

            <input
              type="text"
              value={result.subject}
              onChange={(e) =>
                setResult((prev) => (prev ? { ...prev, subject: e.target.value } : prev))
              }
              className="h-8 w-full rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 text-xs font-semibold"
            />
            <input
              type="text"
              value={result.greeting}
              onChange={(e) =>
                setResult((prev) => (prev ? { ...prev, greeting: e.target.value } : prev))
              }
              className="h-8 w-full rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 text-xs"
            />
            <textarea
              rows={8}
              value={result.body}
              onChange={(e) =>
                setResult((prev) => (prev ? { ...prev, body: e.target.value } : prev))
              }
              className="w-full rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 py-2 text-xs leading-relaxed"
            />
            <input
              type="text"
              value={result.signOff}
              onChange={(e) =>
                setResult((prev) => (prev ? { ...prev, signOff: e.target.value } : prev))
              }
              className="h-8 w-full rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 text-xs"
            />
          </div>
        )}
      </div>
    </Modal>
  );
}
