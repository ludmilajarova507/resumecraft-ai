import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getPublishedPortfolioBySlug,
  publishOrUpdatePortfolio,
  unpublishPortfolioBySlug,
} from "@/lib/db/portfolio-repo";
import type {
  PortfolioConfig,
  ResumeData,
  ResumeStyleConfig,
} from "@/lib/types/resume";

export const runtime = "nodejs";

const PatchPortfolioSchema = z.object({
  title: z.string().trim().min(1).max(200),
  desiredSlug: z.string().trim().max(80).optional(),
  editToken: z.string().min(1).optional(),
  resumeData: z.record(z.string(), z.any()),
  styleConfig: z.record(z.string(), z.any()),
  portfolioConfig: z.record(z.string(), z.any()),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const record = await getPublishedPortfolioBySlug(slug);
  if (!record) {
    return NextResponse.json(
      { error: "Портфолио не найдено или снято с публикации." },
      { status: 404 },
    );
  }

  return NextResponse.json({
    slug: record.slug,
    title: record.title,
    resumeSnapshot: record.resumeSnapshot,
    styleConfig: record.styleConfig,
    portfolioConfig: record.portfolioConfig,
    viewsCount: record.viewsCount,
    updatedAt: record.updatedAt,
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await context.params;
    const rawBody = await request.json();
    const parsed = PatchPortfolioSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Некорректные данные" },
        { status: 400 },
      );
    }

    const editToken =
      request.headers.get("x-edit-token")?.trim() || parsed.data.editToken;
    if (!editToken) {
      return NextResponse.json(
        { error: "Отсутствует токен редактирования." },
        { status: 401 },
      );
    }

    const existing = await getPublishedPortfolioBySlug(slug);
    if (!existing) {
      return NextResponse.json({ error: "Портфолио не найдено." }, { status: 404 });
    }

    const updated = await publishOrUpdatePortfolio({
      projectId: existing.projectId,
      title: parsed.data.title,
      desiredSlug: parsed.data.desiredSlug,
      existingSlug: slug,
      editToken,
      resumeData: parsed.data.resumeData as unknown as ResumeData,
      styleConfig: parsed.data.styleConfig as unknown as ResumeStyleConfig,
      portfolioConfig: parsed.data.portfolioConfig as unknown as PortfolioConfig,
    });

    return NextResponse.json(updated);
  } catch (error) {
    if (error instanceof Error && error.message === "FORBIDDEN_EDIT_TOKEN") {
      return NextResponse.json(
        { error: "Неверный токен редактирования." },
        { status: 403 },
      );
    }
    return NextResponse.json(
      { error: "Не удалось обновить портфолио." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const headerToken = request.headers.get("x-edit-token")?.trim() ?? "";
  let bodyToken = "";
  try {
    const body = (await request.json()) as { editToken?: string };
    bodyToken = body?.editToken?.trim() ?? "";
  } catch {
    // Тело может отсутствовать при DELETE
  }

  const editToken = headerToken || bodyToken;
  const status = await unpublishPortfolioBySlug(slug, editToken);

  if (status === "not_found") {
    return NextResponse.json({ error: "Портфолио не найдено." }, { status: 404 });
  }
  if (status === "forbidden") {
    return NextResponse.json(
      { error: "Неверный токен для снятия с публикации." },
      { status: 403 },
    );
  }

  return NextResponse.json({ ok: true });
}
