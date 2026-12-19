import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { buildImportResumePrompts } from "@/lib/ai/prompts";
import { AiNotConfiguredError, runStructuredAi } from "@/lib/ai/router";
import {
  ImportedResumeAiOutputSchema,
  ProviderModeSchema,
} from "@/lib/ai/schemas";
import { extractTextFromUploadedFile } from "@/lib/import/extract-text";
import { DEFAULT_SECTION_ORDER } from "@/lib/resume/defaults";
import type { ResumeData } from "@/lib/types/resume";

export const runtime = "nodejs";

function uid(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const rawProviderMode = formData.get("providerMode");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Не передан файл резюме." },
        { status: 400 },
      );
    }

    const providerParsed = ProviderModeSchema.safeParse(
      typeof rawProviderMode === "string" ? rawProviderMode : "auto",
    );
    const providerMode = providerParsed.success ? providerParsed.data : "auto";

    const extracted = await extractTextFromUploadedFile(file);
    const { systemPrompt, userPrompt } = buildImportResumePrompts(extracted.text);

    const { data, providerMeta } = await runStructuredAi({
      schema: ImportedResumeAiOutputSchema,
      systemPrompt,
      userPrompt,
      providerMode,
    });

    const resumeData: ResumeData = {
      personal: {
        fullName: data.personal.fullName,
        city: data.personal.city,
        workFormat: data.personal.workFormat,
        phone: data.personal.phone,
        email: data.personal.email,
        telegram: data.personal.telegram || undefined,
        website: data.personal.website || undefined,
        socials: data.personal.socials.map((s) => ({
          id: uid("soc"),
          network: s.network,
          label: s.label || s.url,
          url: s.url,
        })),
      },
      targetRole: data.targetRole,
      salaryExpectation: data.salaryExpectation || undefined,
      summary: data.summary,
      experience: data.experience.map((exp) => ({
        id: uid("exp"),
        company: exp.company,
        position: exp.position,
        location: exp.location || undefined,
        startDate: exp.startDate,
        endDate: exp.endDate,
        isCurrent: exp.isCurrent,
        bullets: exp.bullets
          .filter((b) => b.trim().length > 0)
          .map((text) => ({ id: uid("b"), text })),
      })),
      education: data.education.map((edu) => ({
        id: uid("edu"),
        institution: edu.institution,
        degree: edu.degree,
        field: edu.field,
        startDate: edu.startDate,
        endDate: edu.endDate,
      })),
      courses: data.courses.map((crs) => ({
        id: uid("crs"),
        name: crs.name,
        provider: crs.provider,
        year: crs.year,
        credentialUrl: crs.credentialUrl || undefined,
      })),
      skills: data.skills.map((sk) => ({
        id: uid("sk"),
        name: sk.name,
        category: sk.category,
        level: 4,
      })),
      languages: data.languages.map((lng) => ({
        id: uid("lng"),
        name: lng.name,
        level: lng.level,
      })),
      projects: data.projects.map((prj) => ({
        id: uid("prj"),
        name: prj.name,
        role: prj.role,
        period: prj.period,
        techStack: prj.techStack,
        description: prj.description,
        demoUrl: prj.demoUrl || undefined,
        repoUrl: prj.repoUrl || undefined,
      })),
      recommendations: data.recommendations.map((rec) => ({
        id: uid("rec"),
        author: rec.author,
        position: rec.position,
        company: rec.company,
        contact: rec.contact || undefined,
        text: rec.text,
      })),
      customSections: [],
      sectionOrder: [...DEFAULT_SECTION_ORDER],
      hiddenSections: [],
    };

    return NextResponse.json({
      resumeData,
      warnings: data.warnings,
      fileName: extracted.fileName,
      rawLength: extracted.text.length,
      providerMeta,
    });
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
            : "Не удалось импортировать резюме",
      },
      { status: 400 },
    );
  }
}
