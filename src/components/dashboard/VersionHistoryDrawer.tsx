"use client";

import * as React from "react";
import { RotateCcw, X, Clock } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { TEMPLATE_META } from "@/lib/resume/defaults";
import type { ResumeProject } from "@/lib/types/resume";

interface VersionHistoryDrawerProps {
  project: ResumeProject | null;
  onClose: () => void;
  onRestore: (projectId: string, snapshotId: string) => void;
}

export function VersionHistoryDrawer({
  project,
  onClose,
  onRestore,
}: VersionHistoryDrawerProps) {
  if (!project) return null;

  return (
    <Modal
      open={Boolean(project)}
      onClose={onClose}
      title={`История версий: ${project.title}`}
      subtitle="Сохранённые контрольные точки резюме и переключённых шаблонов."
      maxWidthClass="max-w-lg"
      footer={
        <Button variant="secondary" onClick={onClose}>
          <X className="h-4 w-4" />
          Закрыть
        </Button>
      }
    >
      {project.snapshots.length === 0 ? (
        <p className="text-sm text-[var(--text-secondary)] py-6 text-center">
          Снапшотов пока нет — они сохраняются автоматически при ключевых изменениях.
        </p>
      ) : (
        <div className="space-y-2.5">
          {project.snapshots.map((snap) => {
            const tplName =
              TEMPLATE_META.find((t) => t.id === snap.templateId)?.name ??
              snap.templateId;
            return (
              <div
                key={snap.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-[var(--text-muted)] shrink-0" />
                    <span className="text-xs font-semibold text-[var(--text-primary)] truncate">
                      {snap.label}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
                    <span>
                      {new Intl.DateTimeFormat("ru-RU", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      }).format(new Date(snap.createdAt))}
                    </span>
                    <Badge variant="outline">{tplName}</Badge>
                  </div>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    onRestore(project.id, snap.id);
                    onClose();
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Восстановить
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </Modal>
  );
}
