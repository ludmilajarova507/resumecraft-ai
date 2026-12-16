import type { AiProviderMode } from "./resume";

export type AiProviderName = "gemini" | "groq";

export interface AiProviderMeta {
  usedProvider: AiProviderName;
  model: string;
  fallbackTriggered: boolean;
  fallbackReason?: string;
  latencyMs: number;
}

export interface AiProvidersStatus {
  gemini: {
    configured: boolean;
    model: string;
  };
  groq: {
    configured: boolean;
    model: string;
  };
  defaultMode: AiProviderMode;
}

export type AiAssistAction =
  | "improve_bullets"
  | "generate_summary"
  | "fix_grammar"
  | "change_tone";

export type AiTone = "formal" | "leadership" | "concise_ats" | "creative";

export type AiTranslateTarget = "en" | "ru" | "de" | "es" | "fr";

export interface AiDiffChange {
  id: string;
  fieldPath: string;
  label: string;
  before: string;
  after: string;
  reason?: string;
}

export interface AiDiffProposal {
  actionTitle: string;
  summary: string;
  changes: AiDiffChange[];
  warnings: string[];
  providerMeta: AiProviderMeta;
}

export interface CoverLetterResult {
  subject: string;
  greeting: string;
  body: string;
  signOff: string;
  providerMeta: AiProviderMeta;
}
