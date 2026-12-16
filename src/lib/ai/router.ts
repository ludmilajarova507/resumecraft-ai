import "server-only";
import type { z } from "zod";
import { geminiGenerateJson, getGeminiModel, isGeminiConfigured } from "./gemini";
import { groqGenerateJson, getGroqModel, isGroqConfigured } from "./groq";
import type {
  AiDiffChange,
  AiProviderMeta,
  AiProviderName,
  AiProvidersStatus,
} from "@/lib/types/ai";
import type { AiProviderMode } from "@/lib/types/resume";

export class AiNotConfiguredError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AiNotConfiguredError";
  }
}

export function getAiProvidersStatus(): AiProvidersStatus {
  return {
    gemini: {
      configured: isGeminiConfigured(),
      model: getGeminiModel(),
    },
    groq: {
      configured: isGroqConfigured(),
      model: getGroqModel(),
    },
    defaultMode: "auto",
  };
}

async function invokeProvider(
  provider: AiProviderName,
  systemPrompt: string,
  userPrompt: string,
): Promise<{ raw: unknown; model: string }> {
  if (provider === "gemini") {
    const raw = await geminiGenerateJson({ systemPrompt, userPrompt });
    return { raw, model: getGeminiModel() };
  }
  const raw = await groqGenerateJson({ systemPrompt, userPrompt });
  return { raw, model: getGroqModel() };
}

export async function runStructuredAi<T>({
  schema,
  systemPrompt,
  userPrompt,
  providerMode = "auto",
}: {
  schema: z.ZodType<T>;
  systemPrompt: string;
  userPrompt: string;
  providerMode?: AiProviderMode;
}): Promise<{ data: T; providerMeta: AiProviderMeta }> {
  const geminiReady = isGeminiConfigured();
  const groqReady = isGroqConfigured();

  if (providerMode === "gemini" && !geminiReady) {
    throw new AiNotConfiguredError(
      "GEMINI_API_KEY не настроен в .env.local. Добавьте ключ или переключитесь на режим Авто / Groq.",
    );
  }
  if (providerMode === "groq" && !groqReady) {
    throw new AiNotConfiguredError(
      "GROQ_API_KEY не настроен в .env.local. Добавьте ключ или переключитесь на режим Авто / Gemini.",
    );
  }
  if (!geminiReady && !groqReady) {
    throw new AiNotConfiguredError(
      "Не настроен ни один AI-провайдер. Добавьте GEMINI_API_KEY и/или GROQ_API_KEY в файл .env.local.",
    );
  }

  const queue: AiProviderName[] =
    providerMode === "auto"
      ? [
          ...(geminiReady ? (["gemini"] as const) : []),
          ...(groqReady ? (["groq"] as const) : []),
        ]
      : [providerMode];

  const startedAt = Date.now();
  let lastError: Error | null = null;
  let fallbackReason: string | undefined;

  for (let i = 0; i < queue.length; i++) {
    const provider = queue[i];
    const isFallbackFromPrimary =
      providerMode === "auto" && (!geminiReady || i > 0);

    if (providerMode === "auto" && !geminiReady && i === 0) {
      fallbackReason = "GEMINI_API_KEY не настроен — выполнен автоматический переход на Groq";
    }

    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const retrySuffix =
          attempt === 1
            ? "\n\nВНИМАНИЕ: предыдущий ответ не прошёл строгую проверку схемы JSON. Верни ТОЛЬКО валидный JSON согласно требуемой структуре."
            : "";

        const { raw, model } = await invokeProvider(
          provider,
          systemPrompt,
          `${userPrompt}${retrySuffix}`,
        );

        const parsed = schema.safeParse(raw);
        if (!parsed.success) {
          throw new Error(
            `Некорректная структура JSON от ${provider}: ${parsed.error.issues[0]?.message ?? "schema_mismatch"}`,
          );
        }

        return {
          data: parsed.data,
          providerMeta: {
            usedProvider: provider,
            model,
            fallbackTriggered: isFallbackFromPrimary,
            fallbackReason: isFallbackFromPrimary ? fallbackReason : undefined,
            latencyMs: Date.now() - startedAt,
          },
        };
      } catch (err) {
        lastError = err instanceof Error ? err : new Error("Неизвестная ошибка AI");
      }
    }

    fallbackReason = `${provider}: ${lastError?.message ?? "ошибка провайдера"}`;
  }

  throw lastError ?? new Error("Все AI-провайдеры вернули ошибку");
}

export function detectFabricationWarnings(
  changes: AiDiffChange[],
  sourceCorpus: string,
): string[] {
  const warnings: string[] = [];
  const normalizedSource = sourceCorpus.toLowerCase();

  for (const change of changes) {
    // Игнорируем плейсхолдеры вида [укажите %] или [10%]
    const withoutPlaceholders = change.after.replace(/\[[^\]]*\]/g, " ");
    const numbers = withoutPlaceholders.match(/\b\d+(?:[.,]\d+)?%?\b/g) ?? [];

    const suspicious = numbers.filter((num) => {
      const clean = num.replace(/%$/, "");
      return !normalizedSource.includes(clean);
    });

    if (suspicious.length > 0) {
      warnings.push(
        `Поле «${change.label}»: проверьте числа (${Array.from(new Set(suspicious)).join(", ")}) — убедитесь, что они соответствуют вашему реальному опыту.`,
      );
    }
  }

  return warnings;
}
