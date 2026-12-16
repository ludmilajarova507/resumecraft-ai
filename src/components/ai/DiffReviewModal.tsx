"use client";

import * as React from "react";
import { AlertTriangle, Check, Cpu } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import type { AiDiffChange, AiDiffProposal } from "@/lib/types/ai";

interface DiffReviewModalProps {
  proposal: AiDiffProposal | null;
  onClose: () => void;
  onApply: (acceptedChanges: AiDiffChange[], actionTitle: string) => void;
}

export function DiffReviewModal({
  proposal,
  onClose,
  onApply,
}: DiffReviewModalProps) {
  if (!proposal) return null;

  return (
    <DiffReviewModalInner
      key={proposal.changes.map((c) => c.id).join(",") || proposal.actionTitle}
      proposal={proposal}
      onClose={onClose}
      onApply={onApply}
    />
  );
}

function DiffReviewModalInner({
  proposal,
  onClose,
  onApply,
}: {
  proposal: AiDiffProposal;
  onClose: () => void;
  onApply: (acceptedChanges: AiDiffChange[], actionTitle: string) => void;
}) {
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(
    () => new Set(proposal.changes.map((c) => c.id)),
  );
  const [editedAfter, setEditedAfter] = React.useState<Record<string, string>>(() =>
    Object.fromEntries(proposal.changes.map((c) => [c.id, c.after])),
  );

  const toggleId = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const acceptedChanges = proposal.changes
    .filter((c) => selectedIds.has(c.id))
    .map((c) => ({
      ...c,
      after: editedAfter[c.id] ?? c.after,
    }));

  const providerLabel =
    proposal.providerMeta.usedProvider === "gemini"
      ? `Gemini (${proposal.providerMeta.model})`
      : `Groq (${proposal.providerMeta.model})`;

  return (
    <Modal
      open={true}
      onClose={onClose}
      title={`Сравнение «До / После»: ${proposal.actionTitle}`}
      subtitle={proposal.summary}
      maxWidthClass="max-w-3xl"
      footer={
        <div className="flex w-full items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <Cpu className="h-3.5 w-3.5" />
            <span>{providerLabel}</span>
            <span>• {proposal.providerMeta.latencyMs} мс</span>
            {proposal.providerMeta.fallbackTriggered && (
              <Badge variant="warning">Fallback</Badge>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={onClose}>
              Отменить
            </Button>
            <Button
              variant="primary"
              disabled={acceptedChanges.length === 0}
              onClick={() => onApply(acceptedChanges, proposal.actionTitle)}
            >
              <Check className="h-4 w-4" />
              Применить выбранные ({acceptedChanges.length})
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        {proposal.providerMeta.fallbackTriggered && proposal.providerMeta.fallbackReason && (
          <div className="rounded-lg border border-[var(--warning)]/40 bg-[var(--warning-soft)] px-3 py-2 text-xs text-[var(--text-primary)]">
            Сработал резервный провайдер: {proposal.providerMeta.fallbackReason}
          </div>
        )}

        {proposal.warnings.length > 0 && (
          <div className="rounded-lg border border-[var(--warning)]/40 bg-[var(--warning-soft)] p-3 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--warning)]">
              <AlertTriangle className="h-4 w-4" />
              <span>Проверьте точность данных перед применением</span>
            </div>
            <ul className="list-disc pl-5 text-xs text-[var(--text-primary)] space-y-0.5">
              {proposal.warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </div>
        )}

        {proposal.changes.length === 0 ? (
          <div className="py-8 text-center text-sm text-[var(--text-secondary)]">
            AI подтвердил, что текущие формулировки уже выглядят хорошо и не требуют правки.
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[var(--text-secondary)]">
                Отметьте изменения для переноса в резюме. Текст «Стало» можно подправить вручную.
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedIds(new Set(proposal.changes.map((c) => c.id)))}
                  className="text-[var(--accent)] hover:underline cursor-pointer"
                >
                  Выбрать все
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedIds(new Set())}
                  className="text-[var(--text-muted)] hover:underline cursor-pointer"
                >
                  Снять все
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {proposal.changes.map((chg) => {
                const checked = selectedIds.has(chg.id);
                return (
                  <div
                    key={chg.id}
                    className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleId(chg.id)}
                        />
                        <span>{chg.label}</span>
                      </label>
                      {chg.reason && (
                        <span className="text-[11px] text-[var(--text-muted)] text-right">
                          {chg.reason}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      <div className="rounded-md border border-[var(--danger)]/25 bg-[var(--danger-soft)] p-2.5">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--danger)] mb-1">
                          Было
                        </div>
                        <p className="text-xs text-[var(--text-primary)] whitespace-pre-wrap leading-relaxed">
                          {chg.before || "— (пусто)"}
                        </p>
                      </div>

                      <div className="rounded-md border border-[var(--success)]/30 bg-[var(--success-soft)] p-2.5">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--success)] mb-1">
                          Стало (можно отредактировать)
                        </div>
                        <textarea
                          rows={Math.max(2, Math.min(5, Math.ceil((editedAfter[chg.id] ?? chg.after).length / 55)))}
                          value={editedAfter[chg.id] ?? chg.after}
                          onChange={(e) =>
                            setEditedAfter((prev) => ({
                              ...prev,
                              [chg.id]: e.target.value,
                            }))
                          }
                          className="w-full rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
