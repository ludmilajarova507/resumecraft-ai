import "server-only";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { eq, sql } from "drizzle-orm";
import type {
  PortfolioConfig,
  ResumeData,
  ResumeStyleConfig,
} from "@/lib/types/resume";
import { getDb, isDatabaseConfigured } from "./index";
import { publishedPortfolios, trainerHandoffsLog } from "./schema";

export interface PublishedPortfolioRecord {
  id: string;
  slug: string;
  editTokenHash: string;
  projectId: string;
  title: string;
  resumeSnapshot: ResumeData;
  styleConfig: ResumeStyleConfig;
  portfolioConfig: PortfolioConfig;
  viewsCount: number;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PublishPortfolioInput {
  projectId: string;
  title: string;
  desiredSlug?: string;
  existingSlug?: string | null;
  editToken?: string | null;
  resumeData: ResumeData;
  styleConfig: ResumeStyleConfig;
  portfolioConfig: PortfolioConfig;
}

export interface PublishPortfolioResult {
  slug: string;
  editToken: string;
  storageMode: "neon" | "local";
  updatedAt: string;
  viewsCount: number;
}

const RESERVED_SLUGS = new Set(["api", "editor", "portfolio", "p", "health"]);

const CYR_MAP: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "zh",
  з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o",
  п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "kh", ц: "ts",
  ч: "ch", ш: "sh", щ: "shch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
};

export function sanitizeSlug(raw: string): string {
  const lower = raw.toLowerCase().trim();
  let out = "";
  for (const ch of lower) {
    out += CYR_MAP[ch] ?? ch;
  }
  let clean = out
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);

  if (clean.length < 3 || RESERVED_SLUGS.has(clean)) {
    clean = `site-${clean || "cv"}`;
  }
  return clean;
}

export function hashEditToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function generateEditToken(): string {
  return crypto.randomBytes(24).toString("hex");
}

function randomSuffix4(): string {
  return crypto.randomBytes(2).toString("hex");
}

const LOCAL_STORE_PATH = path.join(
  process.cwd(),
  ".local-data",
  "portfolios.json",
);

async function readLocalStore(): Promise<PublishedPortfolioRecord[]> {
  try {
    const raw = await fs.readFile(LOCAL_STORE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as PublishedPortfolioRecord[]) : [];
  } catch {
    return [];
  }
}

async function writeLocalStore(records: PublishedPortfolioRecord[]): Promise<void> {
  await fs.mkdir(path.dirname(LOCAL_STORE_PATH), { recursive: true });
  await fs.writeFile(LOCAL_STORE_PATH, JSON.stringify(records, null, 2), "utf-8");
}

export async function publishOrUpdatePortfolio(
  input: PublishPortfolioInput,
): Promise<PublishPortfolioResult> {
  const now = new Date();
  const nowIso = now.toISOString();
  const baseSlug = sanitizeSlug(
    input.desiredSlug ||
      input.resumeData.personal.fullName ||
      input.title ||
      "portfolio",
  );

  if (!isDatabaseConfigured()) {
    const records = await readLocalStore();

    if (input.existingSlug && input.editToken) {
      const idx = records.findIndex((r) => r.slug === input.existingSlug);
      if (idx !== -1) {
        const existing = records[idx];
        if (existing.editTokenHash !== hashEditToken(input.editToken)) {
          throw new Error("FORBIDDEN_EDIT_TOKEN");
        }
        let nextSlug = existing.slug;
        if (
          input.desiredSlug &&
          baseSlug !== existing.slug &&
          !records.some((r) => r.slug === baseSlug)
        ) {
          nextSlug = baseSlug;
        }
        records[idx] = {
          ...existing,
          slug: nextSlug,
          title: input.title.slice(0, 200),
          resumeSnapshot: input.resumeData,
          styleConfig: input.styleConfig,
          portfolioConfig: input.portfolioConfig,
          isPublished: true,
          updatedAt: nowIso,
        };
        await writeLocalStore(records);
        return {
          slug: nextSlug,
          editToken: input.editToken,
          storageMode: "local",
          updatedAt: nowIso,
          viewsCount: existing.viewsCount,
        };
      }
    }

    let finalSlug = baseSlug;
    while (records.some((r) => r.slug === finalSlug)) {
      finalSlug = `${baseSlug.slice(0, 56)}-${randomSuffix4()}`;
    }

    const editToken = generateEditToken();
    const record: PublishedPortfolioRecord = {
      id: crypto.randomUUID(),
      slug: finalSlug,
      editTokenHash: hashEditToken(editToken),
      projectId: input.projectId.slice(0, 80),
      title: input.title.slice(0, 200),
      resumeSnapshot: input.resumeData,
      styleConfig: input.styleConfig,
      portfolioConfig: input.portfolioConfig,
      viewsCount: 0,
      isPublished: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    records.push(record);
    await writeLocalStore(records);

    return {
      slug: finalSlug,
      editToken,
      storageMode: "local",
      updatedAt: nowIso,
      viewsCount: 0,
    };
  }

  // Облачное сохранение в Neon PostgreSQL
  const db = getDb();

  if (input.existingSlug && input.editToken) {
    const [existing] = await db
      .select()
      .from(publishedPortfolios)
      .where(eq(publishedPortfolios.slug, input.existingSlug))
      .limit(1);

    if (existing) {
      if (existing.editTokenHash !== hashEditToken(input.editToken)) {
        throw new Error("FORBIDDEN_EDIT_TOKEN");
      }

      let nextSlug = existing.slug;
      if (input.desiredSlug && baseSlug !== existing.slug) {
        const [conflict] = await db
          .select({ id: publishedPortfolios.id })
          .from(publishedPortfolios)
          .where(eq(publishedPortfolios.slug, baseSlug))
          .limit(1);
        if (!conflict) nextSlug = baseSlug;
      }

      const [updated] = await db
        .update(publishedPortfolios)
        .set({
          slug: nextSlug,
          title: input.title.slice(0, 200),
          resumeSnapshot: input.resumeData,
          styleConfig: input.styleConfig,
          portfolioConfig: input.portfolioConfig,
          isPublished: true,
          updatedAt: now,
        })
        .where(eq(publishedPortfolios.id, existing.id))
        .returning();

      return {
        slug: updated.slug,
        editToken: input.editToken,
        storageMode: "neon",
        updatedAt: updated.updatedAt.toISOString(),
        viewsCount: updated.viewsCount,
      };
    }
  }

  let finalSlug = baseSlug;
  for (let attempt = 0; attempt < 5; attempt++) {
    const [taken] = await db
      .select({ id: publishedPortfolios.id })
      .from(publishedPortfolios)
      .where(eq(publishedPortfolios.slug, finalSlug))
      .limit(1);
    if (!taken) break;
    finalSlug = `${baseSlug.slice(0, 56)}-${randomSuffix4()}`;
  }

  const editToken = generateEditToken();
  const [created] = await db
    .insert(publishedPortfolios)
    .values({
      slug: finalSlug,
      editTokenHash: hashEditToken(editToken),
      projectId: input.projectId.slice(0, 80),
      title: input.title.slice(0, 200),
      resumeSnapshot: input.resumeData,
      styleConfig: input.styleConfig,
      portfolioConfig: input.portfolioConfig,
      isPublished: true,
    })
    .returning();

  return {
    slug: created.slug,
    editToken,
    storageMode: "neon",
    updatedAt: created.updatedAt.toISOString(),
    viewsCount: created.viewsCount,
  };
}

export async function getPublishedPortfolioBySlug(
  slug: string,
  opts?: { incrementViews?: boolean },
): Promise<PublishedPortfolioRecord | null> {
  if (!isDatabaseConfigured()) {
    const records = await readLocalStore();
    const idx = records.findIndex((r) => r.slug === slug && r.isPublished);
    if (idx === -1) return null;
    if (opts?.incrementViews) {
      records[idx] = {
        ...records[idx],
        viewsCount: records[idx].viewsCount + 1,
      };
      await writeLocalStore(records);
    }
    return records[idx];
  }

  const db = getDb();
  const [row] = await db
    .select()
    .from(publishedPortfolios)
    .where(eq(publishedPortfolios.slug, slug))
    .limit(1);

  if (!row || !row.isPublished) return null;

  let viewsCount = row.viewsCount;
  if (opts?.incrementViews) {
    const [updated] = await db
      .update(publishedPortfolios)
      .set({ viewsCount: sql`${publishedPortfolios.viewsCount} + 1` })
      .where(eq(publishedPortfolios.id, row.id))
      .returning({ viewsCount: publishedPortfolios.viewsCount });
    if (updated) viewsCount = updated.viewsCount;
  }

  return {
    id: row.id,
    slug: row.slug,
    editTokenHash: row.editTokenHash,
    projectId: row.projectId,
    title: row.title,
    resumeSnapshot: row.resumeSnapshot,
    styleConfig: row.styleConfig,
    portfolioConfig: row.portfolioConfig,
    viewsCount,
    isPublished: row.isPublished,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function unpublishPortfolioBySlug(
  slug: string,
  editToken: string,
): Promise<"ok" | "not_found" | "forbidden"> {
  if (!editToken) return "forbidden";
  const tokenHash = hashEditToken(editToken);

  if (!isDatabaseConfigured()) {
    const records = await readLocalStore();
    const idx = records.findIndex((r) => r.slug === slug);
    if (idx === -1) return "not_found";
    if (records[idx].editTokenHash !== tokenHash) return "forbidden";
    records[idx] = {
      ...records[idx],
      isPublished: false,
      updatedAt: new Date().toISOString(),
    };
    await writeLocalStore(records);
    return "ok";
  }

  const db = getDb();
  const [row] = await db
    .select({
      id: publishedPortfolios.id,
      editTokenHash: publishedPortfolios.editTokenHash,
    })
    .from(publishedPortfolios)
    .where(eq(publishedPortfolios.slug, slug))
    .limit(1);

  if (!row) return "not_found";
  if (row.editTokenHash !== tokenHash) return "forbidden";

  await db
    .update(publishedPortfolios)
    .set({ isPublished: false, updatedAt: new Date() })
    .where(eq(publishedPortfolios.id, row.id));

  return "ok";
}

export async function logTrainerHandoffToDb(input: {
  projectId: string;
  role: string;
  matchPercent: number;
  missingSkills: string[];
  shortCode?: string;
  webUrl?: string;
  telegramUrl?: string | null;
}): Promise<void> {
  if (!isDatabaseConfigured()) return;
  try {
    const db = getDb();
    await db.insert(trainerHandoffsLog).values({
      projectId: input.projectId.slice(0, 80),
      role: input.role.slice(0, 160),
      matchPercent: Math.round(input.matchPercent),
      missingSkills: input.missingSkills,
      shortCode: input.shortCode ?? null,
      webUrl: input.webUrl ?? null,
      telegramUrl: input.telegramUrl ?? null,
    });
  } catch {
    // Ошибка логирования не должна прерывать пользовательский handoff
  }
}
