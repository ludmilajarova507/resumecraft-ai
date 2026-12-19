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

export const VacancyAnalyzeRequestSchema = z.object({
  resumeData: ResumePayloadMinimalSchema,
  vacancyText: z
    .string()
    .trim()
    .min(20, "Вставьте описание вакансии (минимум 20 символов)")
    .max(20000),
  providerMode: ProviderModeSchema,
});

export const VacancyAnalyzeOutputSchema = z.object({
  vacancyTitle: z.string().min(2).max(180),
  matchPercent: z.number().min(0).max(100),
  breakdown: z.object({
    skillsScore: z.number().min(0).max(100),
    experienceScore: z.number().min(0).max(100),
    atsScore: z.number().min(0).max(100),
  }),
  matchedRequirements: z.array(z.string().min(1)).max(25),
  missingRequirements: z.array(z.string().min(1)).max(20),
  atsRecommendations: z.array(z.string().min(1)).max(10),
  highlights: z
    .array(
      z.object({
        sectionKey: z.string().min(1),
        matchedText: z.string().min(2).max(120),
        requirement: z.string().min(1).max(180),
        reason: z.string().min(1).max(240),
      }),
    )
    .max(30)
    .default([]),
});

export const VacancyAdaptRequestSchema = z.object({
  resumeData: ResumePayloadMinimalSchema,
  vacancyText: z
    .string()
    .trim()
    .min(20, "Вставьте описание вакансии (минимум 20 символов)")
    .max(20000),
  missingRequirements: z.array(z.string()).optional().default([]),
  atsRecommendations: z.array(z.string()).optional().default([]),
  providerMode: ProviderModeSchema,
});

export const ImportedResumeAiOutputSchema = z.object({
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
            network: z.string().default("Link"),
            label: z.string().default(""),
            url: z.string().default(""),
          }),
        )
        .default([]),
    })
    .default({
      fullName: "",
      city: "",
      workFormat: "",
      phone: "",
      email: "",
      socials: [],
    }),
  targetRole: z.string().default(""),
  salaryExpectation: z.string().optional(),
  summary: z.string().default(""),
  experience: z
    .array(
      z.object({
        company: z.string().default(""),
        position: z.string().default(""),
        location: z.string().optional(),
        startDate: z.string().default(""),
        endDate: z.string().default(""),
        isCurrent: z.boolean().default(false),
        bullets: z.array(z.string()).default([]),
      }),
    )
    .default([]),
  education: z
    .array(
      z.object({
        institution: z.string().default(""),
        degree: z.string().default(""),
        field: z.string().default(""),
        startDate: z.string().default(""),
        endDate: z.string().default(""),
      }),
    )
    .default([]),
  courses: z
    .array(
      z.object({
        name: z.string().default(""),
        provider: z.string().default(""),
        year: z.string().default(""),
        credentialUrl: z.string().optional(),
      }),
    )
    .default([]),
  skills: z
    .array(
      z.object({
        name: z.string().min(1),
        category: z.string().default("Основное"),
      }),
    )
    .default([]),
  languages: z
    .array(
      z.object({
        name: z.string().min(1),
        level: z.string().default(""),
      }),
    )
    .default([]),
  projects: z
    .array(
      z.object({
        name: z.string().default(""),
        role: z.string().default(""),
        period: z.string().default(""),
        techStack: z.array(z.string()).default([]),
        description: z.string().default(""),
        demoUrl: z.string().optional(),
        repoUrl: z.string().optional(),
      }),
    )
    .default([]),
  recommendations: z
    .array(
      z.object({
        author: z.string().default(""),
        position: z.string().default(""),
        company: z.string().default(""),
        contact: z.string().optional(),
        text: z.string().default(""),
      }),
    )
    .default([]),
  warnings: z.array(z.string()).default([]),
});
