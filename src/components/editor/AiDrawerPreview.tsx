"use client";

import * as React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  ExternalLink,
  FileText,
  FileUp,
  Languages,
  Loader2,
  Send,
  ShieldCheck,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import { CoverLetterModal } from "@/components/ai/CoverLetterModal";
import { DiffReviewModal } from "@/components/ai/DiffReviewModal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";
import type {
  AiAssistAction,
  AiDiffChange,
  AiDiffProposal,
  AiProvidersStatus,
  AiTone,
  AiTranslateTarget,
} from "@/lib/types/ai";
import type {
  AiProviderMode,
  ResumeData,
  VacancyAnalysis,
} from "@/lib/types/resume";

interface AiDrawerPreviewProps {
  resumeData: ResumeData;
  vacancyAnalysis: VacancyAnalysis | null;
  showHighlights: boolean;
  onToggleHighlights: () => void;
  onApplyDiff: (changes: AiDiffChange[], actionTitle: string) => void;
  onClose?: () => void;
}

export function AiDrawerPreview({
  resumeData,
  vacancyAnalysis,
  showHighlights,
  onToggleHighlights,
  onApplyDiff,
  onClose,
}: AiDrawerPreviewProps) {
  const { showToast } = useToast();
  const [tab, setTab] = React.useState<"assistant" | "vacancy">(
    vacancyAnalysis ? "vacancy" : "assistant",
  );
  const [providerMode, setProviderMode] = React.useState<AiProviderMode>("auto");
  const [status, setStatus] = React.useState<AiProvidersStatus | null>(null);
  const [tone, setTone] = React.useState<AiTone>("formal");
  const [targetLanguage, setTargetLanguage] = React.useState<AiTranslateTarget>("en");
  const [busyAction, setBusyAction] = React.useState<string | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [proposal, setProposal] = React.useState<AiDiffProposal | null>(null);
  const [coverLetterOpen, setCoverLetterOpen] = React.useState(false);
  const [vacancyDraft, setVacancyDraft] = React.useState(
    vacancyAnalysis?.vacancyText ?? "",
  );

  React.useEffect(() => {
    let active = true;
    fetch("/api/ai/status")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: AiProvidersStatus | null) => {
        if (active && data) setStatus(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const runAssist = async (action: AiAssistAction) => {
    setBusyAction(action);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/ai/assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeData,
          action,
          tone: action === "change_tone" ? tone : undefined,
          providerMode,
        }),
      });
      const data = (await res.json()) as { proposal?: AiDiffProposal; error?: string };
      if (!res.ok || !data.proposal) {
        throw new Error(data.error ?? "Ошибка AI-ассистента");
      }
      setProposal(data.proposal);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Ошибка запроса к AI";
      setErrorMsg(message);
      showToast(message, "warning");
    } finally {
      setBusyAction(null);
    }
  };

  const runTranslate = async () => {
    setBusyAction("translate");
    setErrorMsg(null);
    try {
      const res = await fetch("/api/ai/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resumeData,
          targetLanguage,
          providerMode,
        }),
      });
      const data = (await res.json()) as { proposal?: AiDiffProposal; error?: string };
      if (!res.ok || !data.proposal) {
        throw new Error(data.error ?? "Ошибка перевода резюме");
      }
      setProposal(data.proposal);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Ошибка перевода";
      setErrorMsg(message);
      showToast(message, "warning");
    } finally {
      setBusyAction(null);
    }
  };

  const notifyNextStep = (feature: string, step: number) => {
    showToast(`${feature} подключается на Шаге ${step} плана разработки.`, "info");
  };

  return (
    <aside className="flex h-full flex-col border-l border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
        <Tabs<"assistant" | "vacancy">
          size="sm"
          value={tab}
          onChange={setTab}
          items={[
            { id: "assistant", label: "AI-ассистент" },
            {
              id: "vacancy",
              label: "Вакансия и ATS",
              badge: vacancyAnalysis ? `${vacancyAnalysis.matchPercent}%` : undefined,
            },
          ]}
        />
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Скрыть панель AI"
            className="rounded-md p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {tab === "assistant" ? (
          <>
            {/* Переключатель LLM провайдера и статусы */}
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                  <Cpu className="h-3.5 w-3.5 text-[var(--accent)]" />
                  Серверный LLM-роутер
                </span>
                <Badge variant="accent">Auto Fallback</Badge>
              </div>

              <select
                aria-label="Выбор LLM-провайдера"
                value={providerMode}
                onChange={(e) => setProviderMode(e.target.value as AiProviderMode)}
                className="h-8 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)]"
              >
                <option value="auto">Авто: Gemini Hydrogen → Groq (fallback)</option>
                <option value="gemini">Только Gemini Hydrogen</option>
                <option value="groq">Только Groq (openai/gpt-oss-120b)</option>
              </select>

              {status && (
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-[10px]">
                  <Badge variant={status.gemini.configured ? "success" : "warning"}>
                    Gemini: {status.gemini.configured ? "активен" : "нет ключа"}
                  </Badge>
                  <Badge variant={status.groq.configured ? "success" : "warning"}>
                    Groq: {status.groq.configured ? "активен" : "нет ключа"}
                  </Badge>
                </div>
              )}
            </div>

            {/* Принцип честного AI */}
            <div className="flex items-start gap-2.5 rounded-lg border border-[var(--success)]/30 bg-[var(--success-soft)] p-3 text-xs text-[var(--text-primary)]">
              <ShieldCheck className="h-4 w-4 text-[var(--success)] shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong>Без выдумывания фактов:</strong> перед применением любых правок открывается окно сравнения «До / После» с подтверждением.
              </p>
            </div>

            {errorMsg && (
              <div className="rounded-lg border border-[var(--warning)]/40 bg-[var(--warning-soft)] p-3 text-xs text-[var(--text-primary)] space-y-1">
                <div className="flex items-center gap-1.5 font-semibold text-[var(--warning)]">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span>Ответ сервера AI</span>
                </div>
                <p className="leading-relaxed">{errorMsg}</p>
              </div>
            )}

            {/* Быстрые AI-действия */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-[var(--text-secondary)] block">
                Редактура и улучшение
              </span>
              <Button
                variant="outline"
                className="w-full justify-start"
                disabled={busyAction !== null}
                onClick={() => runAssist("improve_bullets")}
              >
                {busyAction === "improve_bullets" ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[var(--accent)]" />
                ) : (
                  <Wand2 className="h-4 w-4 text-[var(--accent)]" />
                )}
                <span>Усилить достижения (STAR / XYZ)</span>
              </Button>

              <Button
                variant="outline"
                className="w-full justify-start"
                disabled={busyAction !== null}
                onClick={() => runAssist("generate_summary")}
              >
                {busyAction === "generate_summary" ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[var(--accent)]" />
                ) : (
                  <FileText className="h-4 w-4 text-[var(--accent)]" />
                )}
                <span>Сгенерировать / улучшить Summary</span>
              </Button>

              <Button
                variant="outline"
                className="w-full justify-start"
                disabled={busyAction !== null}
                onClick={() => runAssist("fix_grammar")}
              >
                {busyAction === "fix_grammar" ? (
                  <Loader2 className="h-4 w-4 animate-spin text-[var(--accent)]" />
                ) : (
                  <Sparkles className="h-4 w-4 text-[var(--accent)]" />
                )}
                <span>Исправить ошибки и стиль</span>
              </Button>
            </div>

            {/* Смена тональности */}
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3 space-y-2">
              <span className="text-xs font-semibold text-[var(--text-secondary)] block">
                Смена тональности
              </span>
              <div className="flex gap-1.5">
                <select
                  aria-label="Выбор тональности"
                  value={tone}
                  onChange={(e) => setTone(e.target.value as AiTone)}
                  className="h-8 flex-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 text-xs"
                >
                  <option value="formal">Деловой</option>
                  <option value="leadership">Лидерский</option>
                  <option value="concise_ats">Лаконичный (ATS)</option>
                  <option value="creative">Выразительный</option>
                </select>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={busyAction !== null}
                  onClick={() => runAssist("change_tone")}
                >
                  {busyAction === "change_tone" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    "Применить"
                  )}
                </Button>
              </div>
            </div>

            {/* Перевод резюме */}
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3 space-y-2">
              <span className="text-xs font-semibold text-[var(--text-secondary)] block">
                Перевод резюме
              </span>
              <div className="flex gap-1.5">
                <select
                  aria-label="Язык перевода"
                  value={targetLanguage}
                  onChange={(e) => setTargetLanguage(e.target.value as AiTranslateTarget)}
                  className="h-8 flex-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 text-xs"
                >
                  <option value="en">Английский (EN)</option>
                  <option value="ru">Русский (RU)</option>
                  <option value="de">Немецкий (DE)</option>
                  <option value="es">Испанский (ES)</option>
                  <option value="fr">Французский (FR)</option>
                </select>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={busyAction !== null}
                  onClick={runTranslate}
                >
                  {busyAction === "translate" ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <>
                      <Languages className="h-3.5 w-3.5" />
                      <span>Перевести</span>
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Сопроводительное письмо */}
            <Button
              variant="primary"
              className="w-full"
              onClick={() => setCoverLetterOpen(true)}
            >
              <Send className="h-4 w-4" />
              <span>Создать сопроводительное письмо</span>
            </Button>
          </>
        ) : (
          <>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  Описание вакансии
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => notifyNextStep("Загрузка вакансии из PDF/DOCX", 4)}
                >
                  <FileUp className="h-3.5 w-3.5" />
                  <span>PDF / DOCX</span>
                </Button>
              </div>
              <textarea
                rows={4}
                value={vacancyDraft}
                onChange={(e) => setVacancyDraft(e.target.value)}
                placeholder="Вставьте текст вакансии или загрузите файл..."
                className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
              />
              <Button
                variant="primary"
                size="sm"
                className="w-full"
                onClick={() => notifyNextStep("Живой AI-анализ вакансии", 4)}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Проанализировать совпадение</span>
              </Button>
            </div>

            {vacancyAnalysis ? (
              <div className="space-y-3 pt-2 border-t border-[var(--border-subtle)]">
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[var(--text-primary)]">
                      Совпадение с вакансией
                    </span>
                    <span className="font-mono-code text-lg font-bold text-[var(--success)]">
                      {vacancyAnalysis.matchPercent}%
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[var(--border-subtle)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--success)]"
                      style={{ width: `${vacancyAnalysis.matchPercent}%` }}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 text-center text-[11px] pt-1">
                    <div className="rounded bg-[var(--bg-surface)] p-1.5">
                      <div className="text-[var(--text-muted)]">Навыки</div>
                      <div className="font-semibold">{vacancyAnalysis.breakdown.skillsScore}%</div>
                    </div>
                    <div className="rounded bg-[var(--bg-surface)] p-1.5">
                      <div className="text-[var(--text-muted)]">Опыт</div>
                      <div className="font-semibold">{vacancyAnalysis.breakdown.experienceScore}%</div>
                    </div>
                    <div className="rounded bg-[var(--bg-surface)] p-1.5">
                      <div className="text-[var(--text-muted)]">ATS</div>
                      <div className="font-semibold">{vacancyAnalysis.breakdown.atsScore}%</div>
                    </div>
                  </div>
                </div>

                <Button
                  variant={showHighlights ? "primary" : "outline"}
                  size="sm"
                  className="w-full"
                  onClick={onToggleHighlights}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>
                    {showHighlights
                      ? "Подсветка на листе включена"
                      : "Подсветить совпадения на листе A4"}
                  </span>
                </Button>

                <div>
                  <span className="text-xs font-semibold text-[var(--success)] block mb-1.5">
                    Совпавшие требования ({vacancyAnalysis.matchedRequirements.length})
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {vacancyAnalysis.matchedRequirements.map((req, idx) => (
                      <Badge key={idx} variant="success">
                        {req}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-xs font-semibold text-[var(--warning)] block mb-1.5">
                    Недостающие требования ({vacancyAnalysis.missingRequirements.length})
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {vacancyAnalysis.missingRequirements.map((req, idx) => (
                      <Badge key={idx} variant="warning">
                        {req}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-xs font-semibold text-[var(--text-secondary)] block mb-1">
                    ATS-рекомендации
                  </span>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-[var(--text-secondary)]">
                    {vacancyAnalysis.atsRecommendations.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg border border-[var(--accent)]/30 bg-[var(--accent-soft)] p-3 space-y-2">
                  <div className="text-xs font-semibold text-[var(--text-primary)]">
                    Подготовиться по пробелам в AI-тренажёре
                  </div>
                  <p className="text-[11px] text-[var(--text-secondary)]">
                    Передайте должность, вакансию и недостающие навыки в SkillForge AI или Telegram-бот для практики собеседования.
                  </p>
                  <Button
                    variant="primary"
                    size="sm"
                    className="w-full"
                    onClick={() => notifyNextStep("Передача пробелов в AI-тренажёр", 4)}
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Перейти к тренировке пробелов</span>
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[var(--text-muted)] pt-2">
                Откройте проект «Версия под Яндекс • Lead React» или проанализируйте текст вакансии на Шаге 4.
              </p>
            )}
          </>
        )}
      </div>

      <DiffReviewModal
        proposal={proposal}
        onClose={() => setProposal(null)}
        onApply={(accepted, actionTitle) => {
          onApplyDiff(accepted, actionTitle);
          setProposal(null);
        }}
      />

      <CoverLetterModal
        open={coverLetterOpen}
        onClose={() => setCoverLetterOpen(false)}
        resumeData={resumeData}
        defaultVacancyText={vacancyAnalysis?.vacancyText ?? ""}
        providerMode={providerMode}
      />
    </aside>
  );
}
