import { NextResponse } from "next/server";
import { buildSourceTextCorpus, extractFlatFields } from "@/lib/ai/apply-diff";
import { buildVacancyAdaptPrompts } from "@/lib/ai/prompts";
import {
  AiNotConfiguredError,
  detectFabricationWarnings,
  runStructuredAi,
} from "@/lib/ai/router";
import {
  AiPatchOutputSchema,
  VacancyAdaptRequestSchema,
} from "@/lib/ai/schemas";
import type { AiDiffChange, AiDiffProposal } from "@/lib/types/ai";
import type { ResumeData } from "@/lib/types/resume";

export async function POST(request: Request) {
  try {
    const rawBody = await request.json();
    const parsed = VacancyAdaptRequestSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Некорректные параметры адаптации" },
        { status: 400 },
      );
    }

    const resumeData = parsed.data.resumeData as unknown as ResumeData;
    const allFields = extractFlatFields(resumeData).filter((f) => {
      if (f.fieldPath === "targetRole" || f.fieldPath === "summary") return true;
      return (
        (f.fieldPath.includes(".bullet:") || f.fieldPath.includes("project:")) &&
        f.value.trim().length > 0
      );
    });

    if (allFields.length === 0) {
      return NextResponse.json(
        { error: "Заполните описание, опыт или проекты перед адаптацией под вакансию." },
        { status: 400 },
      );
    }

    const resumeCorpus = buildSourceTextCorpus(resumeData).slice(0, 6000);
    const { systemPrompt, userPrompt } = buildVacancyAdaptPrompts({
      fields: allFields,
      resumeCorpus,
      vacancyText: parsed.data.vacancyText,
      atsRecommendations: parsed.data.atsRecommendations,
    });

    const { data, providerMeta } = await runStructuredAi({
      schema: AiPatchOutputSchema,
      systemPrompt,
      userPrompt,
      providerMode: parsed.data.providerMode,
    });

    const fieldByPath = new Map(allFields.map((f) => [f.fieldPath, f]));
    const changes: AiDiffChange[] = data.changes
      .filter((c) => fieldByPath.has(c.fieldPath))
      .map((c, idx) => {
        const orig = fieldByPath.get(c.fieldPath)!;
        return {
          id: `adp-${idx}-${Date.now().toString(36)}`,
          fieldPath: c.fieldPath,
          label: orig.label,
          before: orig.value,
          after: c.after.trim(),
          reason: c.reason,
        };
      })
      .filter((c) => c.after !== c.before);

    const warnings = Array.from(
      new Set([
        ...(data.warnings ?? []),
        ...detectFabricationWarnings(changes, resumeCorpus),
      ]),
    );

    const proposal: AiDiffProposal = {
      actionTitle: "Адаптация резюме под вакансию",
      summary: data.summary,
      changes,
      warnings,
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
            : "Не удалось адаптировать резюме под вакансию",
      },
      { status: 502 },
    );
  }
}
