import { NextResponse } from "next/server";
import { buildSourceTextCorpus } from "@/lib/ai/apply-diff";
import { buildVacancyAnalyzePrompts } from "@/lib/ai/prompts";
import { AiNotConfiguredError, runStructuredAi } from "@/lib/ai/router";
import {
  VacancyAnalyzeOutputSchema,
  VacancyAnalyzeRequestSchema,
} from "@/lib/ai/schemas";
import type { ResumeData, VacancyAnalysis } from "@/lib/types/resume";

export async function POST(request: Request) {
  try {
    const rawBody = await request.json();
    const parsed = VacancyAnalyzeRequestSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Некорректные параметры анализа" },
        { status: 400 },
      );
    }

    const resumeData = parsed.data.resumeData as unknown as ResumeData;
    const resumeCorpus = buildSourceTextCorpus(resumeData).slice(0, 7000);
    const { systemPrompt, userPrompt } = buildVacancyAnalyzePrompts({
      resumeCorpus,
      vacancyText: parsed.data.vacancyText,
    });

    const { data, providerMeta } = await runStructuredAi({
      schema: VacancyAnalyzeOutputSchema,
      systemPrompt,
      userPrompt,
      providerMode: parsed.data.providerMode,
    });

    const lowerCorpus = resumeCorpus.toLowerCase();
    const verifiedHighlights = data.highlights
      .filter((h) => lowerCorpus.includes(h.matchedText.trim().toLowerCase()))
      .map((h, idx) => ({
        id: `hl-${idx}-${Date.now().toString(36)}`,
        sectionKey: h.sectionKey,
        matchedText: h.matchedText.trim(),
        requirement: h.requirement.trim(),
        reason: h.reason.trim(),
      }));

    const clampPercent = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

    const analysis: VacancyAnalysis = {
      vacancyTitle: data.vacancyTitle.trim(),
      vacancyText: parsed.data.vacancyText,
      matchPercent: clampPercent(data.matchPercent),
      breakdown: {
        skillsScore: clampPercent(data.breakdown.skillsScore),
        experienceScore: clampPercent(data.breakdown.experienceScore),
        atsScore: clampPercent(data.breakdown.atsScore),
      },
      matchedRequirements: data.matchedRequirements,
      missingRequirements: data.missingRequirements,
      atsRecommendations: data.atsRecommendations,
      highlights: verifiedHighlights,
      analyzedAt: new Date().toISOString(),
    };

    return NextResponse.json({ analysis, providerMeta });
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
            : "Не удалось проанализировать вакансию",
      },
      { status: 502 },
    );
  }
}
