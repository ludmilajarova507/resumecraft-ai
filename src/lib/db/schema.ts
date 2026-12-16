import {
  boolean,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import type {
  PortfolioConfig,
  ResumeData,
  ResumeStyleConfig,
} from "@/lib/types/resume";

export const publishedPortfolios = pgTable("published_portfolios", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  editTokenHash: varchar("edit_token_hash", { length: 128 }).notNull(),
  projectId: varchar("project_id", { length: 80 }).notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  resumeSnapshot: jsonb("resume_snapshot").$type<ResumeData>().notNull(),
  styleConfig: jsonb("style_config").$type<ResumeStyleConfig>().notNull(),
  portfolioConfig: jsonb("portfolio_config").$type<PortfolioConfig>().notNull(),
  viewsCount: integer("views_count").default(0).notNull(),
  isPublished: boolean("is_published").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const trainerHandoffsLog = pgTable("trainer_handoffs_log", {
  id: uuid("id").defaultRandom().primaryKey(),
  projectId: varchar("project_id", { length: 80 }).notNull(),
  role: varchar("role", { length: 160 }).notNull(),
  matchPercent: integer("match_percent").notNull(),
  missingSkills: jsonb("missing_skills").$type<string[]>().notNull(),
  shortCode: varchar("short_code", { length: 32 }),
  webUrl: text("web_url"),
  telegramUrl: text("telegram_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
