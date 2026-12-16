import "server-only";
import { z } from "zod";

export const ProviderModeSchema = z.enum(["auto", "gemini", "groq"]).default("auto");

const ResumePayloadMinimalSchema = z
  .object({
    personal: z
      .object({
        fullName: z.string().default(""),
        city: z.string().default(""),
        workFormat: z.string().default(""),
        phone: z.string().default(""),
        email: z.string().default(""),
        telegram: z.string().optional(),
        website: z.string().optional(),
        socials: z
          .array(
            z.object({
              id: z.string(),
              network: z.string(),
              label: z.string(),
              url: z.string(),
            }),
          )
          .default([]),
      })
      .passthrough(),
    targetRole: z.string().default(""),
    salaryExpectation: z.string().optional(),
    summary: z.string().default(""),
    experience: z.array(z.any()).default([]),
    education: z.array(z.any()).default([]),
    courses: z.array(z.any()).default([]),
    skills: z.array(z.any()).default([]),
    languages: z.array(z.any()).default([]),
    projects: z.array(z.any()).default([]),
    recommendations: z.array(z.any()).default([]),
    customSections: z.array(z.any()).default([]),
    sectionOrder: z.array(z.string()).default([]),
    hiddenSections: z.array(z.string()).default([]),
  })
  .passthrough();

export const AssistRequestSchema = z.object({
  resumeData: ResumePayloadMinimalSchema,
  action: z.enum(["improve_bullets", "generate_summary", "fix_grammar", "change_tone"]),
  tone: z.enum(["formal", "leadership", "concise_ats", "creative"]).optional(),
  providerMode: ProviderModeSchema,
});

export const TranslateRequestSchema = z.object({
  resumeData: ResumePayloadMinimalSchema,
  targetLanguage: z.enum(["en", "ru", "de", "es", "fr"]),
  providerMode: ProviderModeSchema,
});

export const CoverLetterRequestSchema = z.object({
  resumeData: ResumePayloadMinimalSchema,
  vacancyText: z.string().max(15000).optional(),
  tone: z.enum(["formal", "leadership", "concise_ats", "creative"]).default("formal"),
  providerMode: ProviderModeSchema,
});

export const AiPatchOutputSchema = z.object({
  summary: z.string().min(1).max(600),
  changes: z
    .array(
      z.object({
        fieldPath: z.string().min(1),
        after: z.string().min(1),
        reason: z.string().max(240).optional(),
      }),
    )
    .max(60),
  warnings: z.array(z.string()).optional().default([]),
});

export const CoverLetterOutputSchema = z.object({
  subject: z.string().min(2).max(200),
  greeting: z.string().min(2).max(160),
  body: z.string().min(40).max(5000),
  signOff: z.string().min(2).max(200),
});
