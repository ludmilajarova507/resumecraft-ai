import { NextResponse } from "next/server";
import { buildSourceTextCorpus } from "@/lib/ai/apply-diff";
import { buildCoverLetterPrompts } from "@/lib/ai/prompts";
import { AiNotConfiguredError, runStructuredAi } from "@/lib/ai/router";
import {
  CoverLetterOutputSchema,
  CoverLetterRequestSchema,
} from "@/lib/ai/schemas";
import type { CoverLetterResult } from "@/lib/types/ai";
import type { ResumeData } from "@/lib/types/resume";

export async function POST(request: Request) {
  try {
    const rawBody = await request.json();
    const parsed = CoverLetterRequestSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Некорректные данные письма" },
        { status: 400 },
      );
    }

    const resumeData = parsed.data.resumeData as unknown as ResumeData;
    const resumeContext = buildSourceTextCorpus(resumeData).slice(0, 5000);
    const { systemPrompt, userPrompt } = buildCoverLetterPrompts({
      resumeContext,
      vacancyText: parsed.data.vacancyText,
      tone: parsed.data.tone,
    });

    const { data, providerMeta } = await runStructuredAi({
      schema: CoverLetterOutputSchema,
      systemPrompt,
      userPrompt,
      providerMode: parsed.data.providerMode,
    });

    const coverLetter: CoverLetterResult = {
      ...data,
      providerMeta,
    };

    return NextResponse.json({ coverLetter });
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
            : "Не удалось сгенерировать сопроводительное письмо",
      },
      { status: 502 },
    );
  }
}
