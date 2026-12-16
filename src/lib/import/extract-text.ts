import "server-only";
import mammoth from "mammoth";
import { extractText } from "unpdf";

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export interface ExtractedDocumentResult {
  text: string;
  fileType: "pdf" | "docx" | "txt";
  fileName: string;
}

function isPdfMagic(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 5 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  );
}

function isZipMagic(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 4 &&
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    bytes[2] === 0x03 &&
    bytes[3] === 0x04
  );
}

function normalizeExtractedText(raw: string): string {
  return raw
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export async function extractTextFromUploadedFile(
  file: File,
): Promise<ExtractedDocumentResult> {
  if (!file || file.size === 0) {
    throw new Error("Файл пустой. Выберите корректный документ.");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Файл превышает допустимый размер 10 МБ.");
  }

  const fileName = file.name || "document";
  const lowerName = fileName.toLowerCase();
  const arrayBuffer = await file.arrayBuffer();
  const uint8 = new Uint8Array(arrayBuffer);

  let text = "";
  let fileType: ExtractedDocumentResult["fileType"];

  if (lowerName.endsWith(".pdf") || isPdfMagic(uint8)) {
    if (!isPdfMagic(uint8)) {
      throw new Error("Файл не является корректным PDF-документом.");
    }
    const parsed = await extractText(uint8, { mergePages: true });
    text = Array.isArray(parsed.text) ? parsed.text.join("\n") : String(parsed.text ?? "");
    fileType = "pdf";
  } else if (lowerName.endsWith(".docx") || isZipMagic(uint8)) {
    if (!isZipMagic(uint8)) {
      throw new Error("Файл не является корректным DOCX-документом.");
    }
    const parsed = await mammoth.extractRawText({
      buffer: Buffer.from(arrayBuffer),
    });
    text = parsed.value ?? "";
    fileType = "docx";
  } else if (lowerName.endsWith(".txt") || file.type === "text/plain") {
    text = new TextDecoder("utf-8").decode(uint8);
    fileType = "txt";
  } else {
    throw new Error("Поддерживаются только файлы PDF, DOCX или TXT.");
  }

  const normalized = normalizeExtractedText(text);
  if (normalized.length < 20) {
    throw new Error(
      "Не удалось извлечь текст из документа (возможно, это скан без текстового слоя).",
    );
  }

  return {
    text: normalized,
    fileType,
    fileName,
  };
}
