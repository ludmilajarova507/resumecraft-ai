"use client";

import * as React from "react";
import {
  Check,
  Copy,
  ExternalLink,
  Loader2,
  MessageSquareShare,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import type { TrainerHandoffResponse } from "@/lib/trainer/client";
import type { VacancyAnalysis } from "@/lib/types/resume";

interface TrainerHandoffCardProps {
  projectId: string;
  role: string;
  candidateName?: string;
  analysis: VacancyAnalysis;
}

export function TrainerHandoffCard({
  projectId,
  role,
  candidateName,
  analysis,
}: TrainerHandoffCardProps) {
  return (
    <TrainerHandoffCardInner
      key={`${projectId}-${analysis.analyzedAt}`}
      projectId={projectId}
      role={role}
      candidateName={candidateName}
      analysis={analysis}
    />
  );
}

function TrainerHandoffCardInner({
  projectId,
  role,
  candidateName,
  analysis,
}: TrainerHandoffCardProps) {
  const { showToast } = useToast();
  const initialSkills = React.useMemo(
    () =>
      analysis.missingRequirements.length > 0
        ? analysis.missingRequirements
        : analysis.matchedRequirements.slice(0, 3),
    [analysis],
  );

  const [selectedSkills, setSelectedSkills] = React.useState<string[]>(initialSkills);
  const [loading, setLoading] = React.useState(false);
  const [result, setResult] = React.useState<TrainerHandoffResponse | null>(null);
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);

  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill],
    );
  };

  const handleHandoff = async () => {
    if (selectedSkills.length === 0) {
      showToast("Выберите хотя бы один навык для тренировки.", "warning");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/trainer/handoff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
          role: role || analysis.vacancyTitle,
          matchPercent: analysis.matchPercent,
          missingSkills: selectedSkills,
          vacancyText: analysis.vacancyText,
          candidateName,
        }),
      });
      const data = (await res.json()) as TrainerHandoffResponse & { error?: string };
      if (!res.ok) {
        throw new Error(data.error ?? "Не удалось передать данные");
      }
      setResult(data);
      if (data.reachable) {
        showToast("Персональные ссылки для тренировки созданы.", "success");
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Ошибка передачи в тренажёр",
        "warning",
      );
    } finally {
      setLoading(false);
    }
  };

  const copyLink = async (key: string, value: string) => {
    await navigator.clipboard.writeText(value);
    setCopiedKey(key);
    showToast("Ссылка скопирована в буфер обмена.", "success");
    window.setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="rounded-lg border border-[var(--accent)]/35 bg-[var(--accent-soft)] p-3 space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-xs font-semibold text-[var(--text-primary)] flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>Тренировка пробелов в AI-тренажёре</span>
          </div>
          <p className="mt-0.5 text-[11px] text-[var(--text-secondary)] leading-relaxed">
            Передайте должность, описание вакансии и недостающие навыки в SkillForge AI / Telegram-бот для практики собеседования.
          </p>
        </div>
      </div>

      <div className="space-y-1">
        <span className="text-[11px] font-medium text-[var(--text-secondary)] block">
          Навыки для тренировки:
        </span>
        <div className="flex flex-wrap gap-1.5">
          {initialSkills.map((skill) => {
            const active = selectedSkills.includes(skill);
            return (
              <button
                key={skill}
                type="button"
                onClick={() => toggleSkill(skill)}
                className={
                  active
                    ? "rounded-md bg-[var(--accent)] text-white px-2 py-0.5 text-[11px] font-medium cursor-pointer"
                    : "rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] px-2 py-0.5 text-[11px] cursor-pointer"
                }
              >
                {active ? "✓ " : "+ "}
                {skill}
              </button>
            );
          })}
        </div>
      </div>

      <Button
        variant="primary"
        size="sm"
        className="w-full"
        disabled={loading || selectedSkills.length === 0}
        onClick={handleHandoff}
      >
        {loading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <MessageSquareShare className="h-3.5 w-3.5" />
        )}
        <span>
          {loading ? "Создание ссылок..." : "Получить ссылку на тренировку"}
        </span>
      </Button>

      {result && result.reachable && result.webUrl && (
        <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 space-y-2">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-semibold text-[var(--success)]">
              Персональный код: <span className="font-mono-code">{result.shortCode}</span>
            </span>
            <Badge variant="accent">
              {result.recommendedTrack === "sales" ? "Трек: Продажи" : "Трек: Собеседование"}
            </Badge>
          </div>

          <div className="flex items-center gap-1.5">
            <a
              href={result.webUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-md bg-[var(--accent)] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[var(--accent-hover)]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Открыть веб-тренажёр</span>
            </a>
            <Button
              variant="outline"
              size="sm"
              onClick={() => copyLink("web", result.webUrl!)}
              title="Копировать веб-ссылку"
            >
              {copiedKey === "web" ? (
                <Check className="h-3.5 w-3.5 text-[var(--success)]" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </Button>
          </div>

          {result.telegramUrl && (
            <div className="flex items-center gap-1.5">
              <a
                href={result.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Запустить в Telegram-боте</span>
              </a>
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyLink("tg", result.telegramUrl!)}
                title="Копировать ссылку на Telegram"
              >
                {copiedKey === "tg" ? (
                  <Check className="h-3.5 w-3.5 text-[var(--success)]" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </Button>
            </div>
          )}
        </div>
      )}

      {result && !result.reachable && (
        <div className="rounded-md border border-[var(--warning)]/40 bg-[var(--bg-surface)] p-2.5 space-y-2 text-[11px] text-[var(--text-primary)]">
          <p className="leading-relaxed">{result.message}</p>
          {result.fallbackTelegramUrl && (
            <a
              href={result.fallbackTelegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-[var(--accent)] hover:underline"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Открыть Telegram-бот напрямую</span>
            </a>
          )}
        </div>
      )}
    </div>
  );
}
