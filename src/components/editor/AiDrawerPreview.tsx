"use client";

import * as React from "react";
import {
  CheckCircle2,
  Cpu,
  ExternalLink,
  FileText,
  FileUp,
  Languages,
  Send,
  ShieldCheck,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Tabs } from "@/components/ui/Tabs";
import { useToast } from "@/components/ui/Toast";
import type { AiProviderMode, VacancyAnalysis } from "@/lib/types/resume";

interface AiDrawerPreviewProps {
  vacancyAnalysis: VacancyAnalysis | null;
  showHighlights: boolean;
  onToggleHighlights: () => void;
  onClose?: () => void;
}

export function AiDrawerPreview({
  vacancyAnalysis,
  showHighlights,
  onToggleHighlights,
  onClose,
}: AiDrawerPreviewProps) {
  const { showToast } = useToast();
  const [tab, setTab] = React.useState<"assistant" | "vacancy">(
    vacancyAnalysis ? "vacancy" : "assistant",
  );
  const [providerMode, setProviderMode] = React.useState<AiProviderMode>("auto");
  const [vacancyDraft, setVacancyDraft] = React.useState(
    vacancyAnalysis?.vacancyText ?? "",
  );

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
            {/* Переключатель LLM провайдера */}
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                  <Cpu className="h-3.5 w-3.5 text-[var(--accent)]" />
                  Серверный LLM-маршрут
                </span>
                <Badge variant="accent">Fallback Ready</Badge>
              </div>
              <select
                value={providerMode}
                onChange={(e) => setProviderMode(e.target.value as AiProviderMode)}
                className="h-8 w-full rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)]"
              >
                <option value="auto">Авто: Gemini Hydrogen → Groq (fallback)</option>
                <option value="gemini">Только Gemini Hydrogen</option>
                <option value="groq">Только Groq (openai/gpt-oss-120b)</option>
              </select>
            </div>

            {/* Принцип честного AI */}
            <div className="flex items-start gap-2.5 rounded-lg border border-[var(--success)]/30 bg-[var(--success-soft)] p-3 text-xs text-[var(--text-primary)]">
              <ShieldCheck className="h-4 w-4 text-[var(--success)] shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                <strong>Без выдумывания фактов:</strong> AI не добавляет несуществующий опыт или навыки, а любые правки сначала открываются в сравнении «До / После».
              </p>
            </div>

            {/* Действия AI */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-[var(--text-secondary)] block">
                Инструменты редакции
              </span>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => notifyNextStep("Усиление достижений (STAR)", 3)}
              >
                <Wand2 className="h-4 w-4 text-[var(--accent)]" />
                <span>Усилить формулировки (STAR / XYZ)</span>
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => notifyNextStep("Проверка орфографии и стиля", 3)}
              >
                <Sparkles className="h-4 w-4 text-[var(--accent)]" />
                <span>Исправить ошибки и стиль</span>
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => notifyNextStep("Смена тональности", 3)}
              >
                <FileText className="h-4 w-4 text-[var(--accent)]" />
                <span>Сменить тональность (Деловой / ATS)</span>
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => notifyNextStep("Перевод резюме", 3)}
              >
                <Languages className="h-4 w-4 text-[var(--accent)]" />
                <span>Перевести резюме (RU ↔ EN)</span>
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => notifyNextStep("Генерация сопроводительного письма", 3)}
              >
                <Send className="h-4 w-4 text-[var(--accent)]" />
                <span>Сопроводительное письмо</span>
              </Button>
            </div>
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
                {/* Карточка скоринга */}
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

                {/* Тумблер подсветки на листе */}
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

                {/* Совпавшие и недостающие */}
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

                {/* Связка с AI-тренажёром */}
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
                Откройте проект «Версия под Яндекс • Lead React» или проанализируйте текст вакансии на Шаге 4, чтобы увидеть процент совпадения и подсветку на листе A4.
              </p>
            )}
          </>
        )}
      </div>
    </aside>
  );
}
