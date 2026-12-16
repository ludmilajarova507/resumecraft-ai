import { NextResponse } from "next/server";
import { buildSourceTextCorpus, extractFlatFields } from "@/lib/ai/apply-diff";
import { buildTranslatePrompts } from "@/lib/ai/prompts";
import { AiNotConfiguredError, runStructuredAi } from "@/lib/ai/router";
import { AiPatchOutputSchema, TranslateRequestSchema } from "@/lib/ai/schemas";
import type { AiDiffChange, AiDiffProposal } from "@/lib/types/ai";
import type { ResumeData } from "@/lib/types/resume";

export async function POST(request: Request) {
  try {
    const rawBody = await request.json();
    const parsed = TranslateRequestSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Некорректные параметры перевода" },
        { status: 400 },
      );
    }

    const resumeData = parsed.data.resumeData as unknown as ResumeData;
    const fields = extractFlatFields(resumeData).filter((f) => f.value.trim().length > 0);

    if (fields.length === 0) {
      return NextResponse.json(
        { error: "Нет заполненных текстовых полей для перевода." },
        { status: 400 },
      );
    }

    const { systemPrompt, userPrompt, actionTitle } = buildTranslatePrompts({
      targetLanguage: parsed.data.targetLanguage,
      fields,
    });

    const { data, providerMeta } = await runStructuredAi({
      schema: AiPatchOutputSchema,
      systemPrompt,
      userPrompt,
      providerMode: parsed.data.providerMode,
    });

    const fieldByPath = new Map(fields.map((f) => [f.fieldPath, f]));
    const changes: AiDiffChange[] = data.changes
      .filter((c) => fieldByPath.has(c.fieldPath))
      .map((c, idx) => {
        const orig = fieldByPath.get(c.fieldPath)!;
        return {
          id: `tr-${idx}-${Date.now().toString(36)}`,
          fieldPath: c.fieldPath,
          label: orig.label,
          before: orig.value,
          after: c.after.trim(),
          reason: c.reason,
        };
      })
      .filter((c) => c.after !== c.before);

    const proposal: AiDiffProposal = {
      actionTitle,
      summary: data.summary,
      changes,
      warnings: data.warnings ?? [],
      providerMeta,
    };

    void buildSourceTextCorpus(resumeData);
    return NextResponse.json({ proposal });
  } catch (error) {
    if (error instanceof AiNotConfiguredError) {
      return NextResponse.json(
        { error: error.message, notConfigured: true },
        { status: 503 },
      );
    }
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Не удалось перевести резюме",
      },
      { status: 502 },
    );
  }
}
