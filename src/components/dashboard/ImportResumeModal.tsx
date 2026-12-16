"use client";

import * as React from "react";
import { FileUp, FileText } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";

interface ImportResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export function ImportResumeModal({ open, onClose }: ImportResumeModalProps) {
  const { showToast } = useToast();
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);

  const handleImportAttempt = () => {
    showToast(
      "Серверный AI-импорт PDF и DOCX подключается на Шаге 7 плана разработки.",
      "info",
    );
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Импорт резюме из PDF или DOCX"
      subtitle="Загрузите существующий файл резюме — AI извлечёт опыт, навыки, образование и перенесёт в конструктор A4."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Закрыть
          </Button>
          <Button
            variant="primary"
            disabled={!selectedFile}
            onClick={handleImportAttempt}
          >
            Распознать и заполнить
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <label className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-[var(--border-strong)] bg-[var(--bg-surface-muted)] px-6 py-10 text-center transition-colors hover:border-[var(--accent)] cursor-pointer">
          <FileUp className="h-8 w-8 text-[var(--accent)] mb-2" />
          <span className="text-sm font-medium text-[var(--text-primary)]">
            Нажмите для выбора файла или перетащите сюда
          </span>
          <span className="mt-1 text-xs text-[var(--text-muted)]">
            Поддерживаются форматы .pdf и .docx до 10 МБ с кириллицей и латиницей
          </span>
          <input
            type="file"
            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0] ?? null;
              setSelectedFile(file);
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
                {(selectedFile.size / 1024).toFixed(1)} КБ • готов к разбору
              </p>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
