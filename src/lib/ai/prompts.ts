import "server-only";
import type { FlatResumeField } from "./apply-diff";
import type { AiAssistAction, AiTone, AiTranslateTarget } from "@/lib/types/ai";

export const ANTI_HALLUCINATION_RULES = `
СТРОГИЕ ПРАВИЛА ДОСТОВЕРНОСТИ (ОБЯЗАТЕЛЬНО):
1. КАТЕГОРИЧЕСКИ ЗАПРЕЩЕНО придумывать несуществующий опыт работы, компании, должности, даты, технологии, навыки, проекты, сертификаты или выдуманные числовые показатели (проценты, деньги, сроки, количество людей).
2. Если для усиления формулировки не хватает конкретной цифры, а её нет в исходном резюме, вставляй явный плейсхолдер вида [укажите %] или [укажите число] вместо выдумывания.
3. Используй ТОЛЬКО переданные fieldPath. Не изобретай новые fieldPath.
4. Отвечай строго валидным JSON без markdown-обёрток и лишних комментариев.
`.trim();

const TONE_LABELS: Record<AiTone, string> = {
  formal: "Строгий деловой стиль без канцеляризмов",
  leadership: "Лидерский и стратегический стиль (акцент на влиянии, архитектуре и ответственности)",
  concise_ats: "Максимально лаконичный стиль для ATS (глагол действия + контекст + результат)",
  creative: "Живой, выразительный редакционный стиль с фокусом на продуктовом мышлении",
};

const LANG_LABELS: Record<AiTranslateTarget, string> = {
  en: "английский (English)",
  ru: "русский (Russian)",
  de: "немецкий (German)",
  es: "испанский (Spanish)",
  fr: "французский (French)",
};

export function buildAssistPrompts({
  action,
  tone,
  fields,
  contextSummary,
}: {
  action: AiAssistAction;
  tone?: AiTone;
  fields: FlatResumeField[];
  contextSummary: string;
}): { systemPrompt: string; userPrompt: string; actionTitle: string } {
  const actionMap: Record<AiAssistAction, { title: string; task: string }> = {
    improve_bullets: {
      title: "Усиление достижений (STAR / XYZ)",
      task: "Перепиши формулировки обязанностей и достижений в опыте работы и проектах по формату STAR/XYZ: сильный глагол действия, суть задачи и подтверждённый результат. Сохраняй все реальные цифры и технологии.",
    },
    generate_summary: {
      title: "Генерация и полировка «О себе»",
      task: "Сформируй или улучши поле summary (3–4 сильных предложения) строго на основе реальной должности, опыта, проектов и навыков кандидата из резюме.",
    },
    fix_grammar: {
      title: "Исправление ошибок и стилистика",
      task: "Исправь орфографические, пунктуационные и стилистические ошибки, убери канцеляризмы и повторы, сохраняя смысл и все факты.",
    },
    change_tone: {
      title: `Смена тональности: ${TONE_LABELS[tone ?? "formal"]}`,
      task: `Перепиши ключевые формулировки резюме в тональности: ${TONE_LABELS[tone ?? "formal"]}. Не меняй факты и числа.`,
    },
  };

  const selected = actionMap[action];

  const systemPrompt = `Ты — опытный карьерный редактор и ATS-эксперт.
${ANTI_HALLUCINATION_RULES}

Формат ответа (строго JSON):
{
  "summary": "Краткое пояснение на русском, что именно улучшено (1-2 предложения)",
  "changes": [
    {
      "fieldPath": "точный fieldPath из входного списка",
      "after": "улучшенный текст поля",
      "reason": "почему это изменение улучшает резюме (кратко)"
    }
  ],
  "warnings": ["опциональные предупреждения, если каких-то цифр не хватает"]
}

Включай в changes только те поля, где текст действительно улучшился.`;

  const userPrompt = `ЗАДАЧА: ${selected.task}

КОНТЕКСТ КАНДИДАТА (для понимания специализации и фактов):
${contextSummary}

ДОСТУПНЫЕ ПОЛЯ ДЛЯ РЕДАКТИРОВАНИЯ (JSON):
${JSON.stringify(fields, null, 2)}`;

  return { systemPrompt, userPrompt, actionTitle: selected.title };
}

export function buildTranslatePrompts({
  targetLanguage,
  fields,
}: {
  targetLanguage: AiTranslateTarget;
  fields: FlatResumeField[];
}): { systemPrompt: string; userPrompt: string; actionTitle: string } {
  const langName = LANG_LABELS[targetLanguage];

  const systemPrompt = `Ты — профессиональный технический и карьерный переводчик резюме.
${ANTI_HALLUCINATION_RULES}

Правила перевода:
- Переведи значения переданных полей на ${langName}.
- Имена собственные компаний, названия технологий (React, TypeScript, Docker, Figma и т.п.) и стандартные аббревиатуры сохраняй корректно.
- Ничего не придумывай и не удаляй факты.

Формат ответа (строго JSON):
{
  "summary": "Перевод резюме на ${langName}",
  "changes": [
    {
      "fieldPath": "точный fieldPath из входного списка",
      "after": "переведённый текст",
      "reason": "Перевод на ${langName}"
    }
  ],
  "warnings": []
}`;

  const userPrompt = `Переведи следующие поля резюме на ${langName}:
${JSON.stringify(fields, null, 2)}`;

  return {
    systemPrompt,
    userPrompt,
    actionTitle: `Перевод резюме (${targetLanguage.toUpperCase()})`,
  };
}

export function buildCoverLetterPrompts({
  resumeContext,
  vacancyText,
  tone,
}: {
  resumeContext: string;
  vacancyText?: string;
  tone: AiTone;
}): { systemPrompt: string; userPrompt: string } {
  const systemPrompt = `Ты — карьерный консультант, пишущий убедительные сопроводительные письма (Cover Letter).
${ANTI_HALLUCINATION_RULES}

Дополнительно:
- Пиши на языке резюме (если резюме на русском — на русском; если на английском — на английском).
- Используй тональность: ${TONE_LABELS[tone]}.
- Опирайся исключительно на реальный опыт, проекты и навыки из резюме.

Формат ответа (строго JSON):
{
  "subject": "Тема письма",
  "greeting": "Приветствие",
  "body": "Основной текст письма (3-4 лаконичных абзаца)",
  "signOff": "Заключительная подпись"
}`;

  const userPrompt = `ДАННЫЕ КАНДИДАТА:
${resumeContext}

${vacancyText?.trim() ? `ОПИСАНИЕ ВАКАНСИИ:\n${vacancyText.trim()}` : "ВАКАНСИЯ: не указана, составь универсальное сильное письмо под целевую должность кандидата."}`;

  return { systemPrompt, userPrompt };
}
