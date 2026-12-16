import "server-only";
import { GoogleGenAI } from "@google/genai";

export function getGeminiModel(): string {
  return process.env.GEMINI_MODEL?.trim() || "gemini-4-hydrogen";
}

export function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== "your-gemini-api-key");
}

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "your-gemini-api-key") {
    throw new Error("GEMINI_API_KEY не настроен");
  }
  return new GoogleGenAI({ apiKey });
}

function extractJsonText(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) return fenced[1].trim();
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

export async function geminiGenerateJson({
  systemPrompt,
  userPrompt,
}: {
  systemPrompt: string;
  userPrompt: string;
}): Promise<unknown> {
  const client = getClient();
  const model = getGeminiModel();

  const interaction = await client.interactions.create({
    model,
    system_instruction: systemPrompt,
    input: userPrompt,
    store: false,
    response_format: {
      type: "text",
      mime_type: "application/json",
    },
  });

  const rawText = interaction.output_text;
  if (!rawText) {
    throw new Error("Gemini вернул пустой ответ");
  }

  return JSON.parse(extractJsonText(rawText));
}
