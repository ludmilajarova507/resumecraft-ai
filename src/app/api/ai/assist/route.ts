import { NextResponse } from "next/server";
import { buildSourceTextCorpus, extractFlatFields } from "@/lib/ai/apply-diff";
import { buildAssistPrompts } from "@/lib/ai/prompts";
import {
  AiNotConfiguredError,
  detectFabricationWarnings,
  runStructuredAi,
} from "@/lib/ai/router";
import { AiPatchOutputSchema, AssistRequestSchema } from "@/lib/ai/schemas";
import type { AiDiffChange, AiDiffProposal } from "@/lib/types/ai";
import type { ResumeData } from "@/lib/types/resume";

export async function POST(request: Request) {
  try {
    const rawBody = await request.json();
    const parsed = AssistRequestSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Некорректные параметры запроса" },
        { status: 400 },
      );
    }

    const resumeData = parsed.data.resumeData as unknown as ResumeData;
    const allFields = extractFlatFields(resumeData);
    const { action, tone, providerMode } = parsed.data;

    const targetFields = allFields.filter((f) => {
      if (action === "generate_summary") {
        return f.fieldPath === "summary" || f.fieldPath === "targetRole";
      }
      if (action === "improve_bullets") {
        return (
          (f.fieldPath.includes(".bullet:") || f.fieldPath.includes("project:")) &&
          f.value.trim().length > 0
        );
      }
      return f.value.trim().length > 0;
    });

    if (targetFields.length === 0) {
      return NextResponse.json(
        { error: "Заполните хотя бы одно текстовое поле (опыт, проекты или описание) для работы AI." },
        { status: 400 },
      );
    }

    const contextSummary = buildSourceTextCorpus(resumeData).slice(0, 4000);
    const { systemPrompt, userPrompt, actionTitle } = buildAssistPrompts({
      action,
      tone,
      fields: targetFields,
      contextSummary,
    });

    const { data, providerMeta } = await runStructuredAi({
      schema: AiPatchOutputSchema,
      systemPrompt,
      userPrompt,
      providerMode,
    });

    const fieldByPath = new Map(targetFields.map((f) => [f.fieldPath, f]));
    const validChanges: AiDiffChange[] = data.changes
      .filter((c) => fieldByPath.has(c.fieldPath))
      .map((c, idx) => {
        const orig = fieldByPath.get(c.fieldPath)!;
        return {
          id: `chg-${idx}-${Date.now().toString(36)}`,
          fieldPath: c.fieldPath,
          label: orig.label,
          before: orig.value,
          after: c.after.trim(),
          reason: c.reason,
        };
      })
      .filter((c) => c.after !== c.before);

    const fabricationWarnings = detectFabricationWarnings(
      validChanges,
      contextSummary,
    );

    const proposal: AiDiffProposal = {
      actionTitle,
      summary: data.summary,
      changes: validChanges,
      warnings: Array.from(new Set([...(data.warnings ?? []), ...fabricationWarnings])),
      providerMeta,
    };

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
            : "Не удалось выполнить AI-редактуру",
      },
      { status: 502 },
    );
  }
}
