const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Выберите изображение (PNG, JPEG, WebP)."));
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      reject(new Error("Файл превышает 8 МБ. Выберите изображение поменьше."));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Не удалось прочитать изображение."));
      }
    };
    reader.onerror = () => reject(new Error("Ошибка чтения файла изображения."));
    reader.readAsDataURL(file);
  });
}

export interface CropImageOptions {
  zoom: number;
  offsetX: number;
  offsetY: number;
  outputSize?: number;
  quality?: number;
}

export function cropAndCompressImage(
  imageSrc: string,
  options: CropImageOptions,
): Promise<string> {
  const { zoom, offsetX, offsetY, outputSize = 400, quality = 0.85 } = options;

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = outputSize;
      canvas.height = outputSize;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas недоступен в браузере."));
        return;
      }

      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, outputSize, outputSize);

      const minSide = Math.min(img.width, img.height);
      const baseScale = outputSize / minSide;
      const finalScale = baseScale * Math.max(1, zoom);

      const drawWidth = img.width * finalScale;
      const drawHeight = img.height * finalScale;

      const maxShiftX = Math.max(0, (drawWidth - outputSize) / 2);
      const maxShiftY = Math.max(0, (drawHeight - outputSize) / 2);

      const dx = (outputSize - drawWidth) / 2 + (offsetX / 100) * maxShiftX;
      const dy = (outputSize - drawHeight) / 2 + (offsetY / 100) * maxShiftY;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, dx, dy, drawWidth, drawHeight);

      resolve(canvas.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => reject(new Error("Не удалось загрузить изображение для обрезки."));
    img.src = imageSrc;
  });
}

export function compressCoverImage(
  imageSrc: string,
  maxWidth = 960,
  quality = 0.82,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const targetW = Math.round(img.width * scale);
      const targetH = Math.round(img.height * scale);

      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas недоступен в браузере."));
        return;
      }

      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, targetW, targetH);

      resolve(canvas.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => reject(new Error("Не удалось обработать обложку проекта."));
    img.src = imageSrc;
  });
}
