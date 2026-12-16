"use client";

import * as React from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Slider } from "@/components/ui/Slider";
import { cropAndCompressImage } from "@/lib/storage/image-utils";

interface PhotoCropModalProps {
  imageSrc: string | null;
  onClose: () => void;
  onApply: (croppedDataUrl: string) => void;
}

export function PhotoCropModal({
  imageSrc,
  onClose,
  onApply,
}: PhotoCropModalProps) {
  if (!imageSrc) return null;

  return (
    <PhotoCropModalInner
      key={imageSrc.slice(0, 64)}
      imageSrc={imageSrc}
      onClose={onClose}
      onApply={onApply}
    />
  );
}

function PhotoCropModalInner({
  imageSrc,
  onClose,
  onApply,
}: {
  imageSrc: string;
  onClose: () => void;
  onApply: (croppedDataUrl: string) => void;
}) {
  const [zoom, setZoom] = React.useState(1.1);
  const [offsetX, setOffsetX] = React.useState(0);
  const [offsetY, setOffsetY] = React.useState(0);
  const [processing, setProcessing] = React.useState(false);

  const handleSave = async () => {
    setProcessing(true);
    try {
      const result = await cropAndCompressImage(imageSrc, {
        zoom,
        offsetX,
        offsetY,
        outputSize: 400,
        quality: 0.86,
      });
      onApply(result);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Modal
      open={true}
      onClose={onClose}
      title="Обрезка и сжатие фото профиля"
      subtitle="Настройте кадрирование — изображение будет автоматически сжато для быстрого PDF и локального хранения."
      maxWidthClass="max-w-md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={processing}>
            Отмена
          </Button>
          <Button variant="primary" onClick={handleSave} disabled={processing}>
            {processing ? "Обработка..." : "Применить фото"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex justify-center">
          <div className="relative h-44 w-44 overflow-hidden rounded-xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface-muted)]">
            <img
              src={imageSrc}
              alt="Предпросмотр обрезки"
              className="h-full w-full object-cover select-none pointer-events-none"
              style={{
                transform: `scale(${zoom}) translate(${offsetX * 0.25}%, ${offsetY * 0.25}%)`,
                transformOrigin: "center center",
              }}
            />
            <div className="pointer-events-none absolute inset-0 rounded-full border border-dashed border-white/60" />
          </div>
        </div>

        <div className="space-y-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3">
          <Slider
            label="Масштаб"
            value={zoom}
            min={1}
            max={2.5}
            step={0.05}
            unit="x"
            onChange={setZoom}
          />
          <Slider
            label="Сдвиг по горизонтали"
            value={offsetX}
            min={-100}
            max={100}
            step={5}
            unit="%"
            onChange={setOffsetX}
          />
          <Slider
            label="Сдвиг по вертикали"
            value={offsetY}
            min={-100}
            max={100}
            step={5}
            unit="%"
            onChange={setOffsetY}
          />
        </div>
      </div>
    </Modal>
  );
}
