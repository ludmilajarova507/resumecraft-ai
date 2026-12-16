import "server-only";

export interface TrainerHandoffPayload {
  projectId: string;
  role: string;
  matchPercent: number;
  missingSkills: string[];
  vacancyText: string;
  candidateName?: string;
}

export interface TrainerHandoffResponse {
  configured: boolean;
  reachable: boolean;
  recommendedTrack: "sales" | "interview";
  shortCode?: string;
  webUrl?: string;
  telegramUrl?: string | null;
  expiresAt?: string;
  fallbackTelegramUrl?: string | null;
  message?: string;
}

const SALES_KEYWORDS = [
  "sales",
  "продаж",
  "маркет",
  "marketing",
  "account manager",
  "аккаунт-менеджер",
  "b2b",
  "копирайт",
  "smm",
  "pr",
];

export function detectRecommendedTrack(
  role: string,
  vacancyText: string,
): "sales" | "interview" {
  const combined = `${role} ${vacancyText}`.toLowerCase();
  return SALES_KEYWORDS.some((kw) => combined.includes(kw))
    ? "sales"
    : "interview";
}

export async function sendHandoffToTrainer(
  payload: TrainerHandoffPayload,
): Promise<TrainerHandoffResponse> {
  const apiUrl = process.env.SKILLFORGE_API_URL?.trim().replace(/\/+$/, "");
  const apiKey = process.env.SKILLFORGE_API_KEY?.trim();
  const botUsername = process.env.SKILLFORGE_TELEGRAM_BOT_USERNAME
    ?.trim()
    .replace(/^@/, "");
  const fallbackTelegramUrl = botUsername ? `https://t.me/${botUsername}` : null;
  const recommendedTrack = detectRecommendedTrack(payload.role, payload.vacancyText);

  if (!apiUrl) {
    return {
      configured: false,
      reachable: false,
      recommendedTrack,
      fallbackTelegramUrl,
      message:
        "Переменная SKILLFORGE_API_URL не указана в .env.local. Запустите SkillForge AI и добавьте её адрес, чтобы получать персональные короткие ссылки.",
    };
  }

  try {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (apiKey) {
      headers["X-API-Key"] = apiKey;
    }

    const res = await fetch(`${apiUrl}/api/integrations/resume`, {
      method: "POST",
      headers,
      signal: AbortSignal.timeout(12000),
      body: JSON.stringify({
        role: payload.role.slice(0, 160),
        matchPercent: Math.max(0, Math.min(100, Math.round(payload.matchPercent))),
        missingSkills: payload.missingSkills.slice(0, 20),
        vacancyText: payload.vacancyText.slice(0, 12000),
        candidateName: payload.candidateName?.trim() || undefined,
        externalUserId: payload.projectId,
        recommendedTrack,
      }),
    });

    const data = (await res.json()) as {
      shortCode?: string;
      webUrl?: string;
      telegramUrl?: string | null;
      expiresAt?: string;
      error?: string;
    };

    if (!res.ok || !data.shortCode || !data.webUrl) {
      return {
        configured: true,
        reachable: false,
        recommendedTrack,
        fallbackTelegramUrl,
        message:
          data.error ||
          `Сервис тренажёра вернул статус ${res.status}. Проверьте настройки SkillForge AI и Neon DB.`,
      };
    }

    const telegramUrl =
      data.telegramUrl ??
      (botUsername ? `https://t.me/${botUsername}?start=${data.shortCode}` : null);

    return {
      configured: true,
      reachable: true,
      recommendedTrack,
      shortCode: data.shortCode,
      webUrl: data.webUrl,
      telegramUrl,
      expiresAt: data.expiresAt,
      fallbackTelegramUrl,
    };
  } catch (error) {
    return {
      configured: true,
      reachable: false,
      recommendedTrack,
      fallbackTelegramUrl,
      message:
        error instanceof Error
          ? `Нет соединения с AI-тренажёром (${apiUrl}): ${error.message}`
          : "Не удалось связаться с сервером AI-тренажёра.",
    };
  }
}
