import { NextResponse } from "next/server";
import { z } from "zod";
import { publishOrUpdatePortfolio } from "@/lib/db/portfolio-repo";
import type {
  PortfolioConfig,
  ResumeData,
  ResumeStyleConfig,
} from "@/lib/types/resume";

export const runtime = "nodejs";

const MAX_PUBLISH_BYTES = 4 * 1024 * 1024;

const PublishSchema = z.object({
  projectId: z.string().min(1).max(80),
  title: z.string().trim().min(1).max(200),
  desiredSlug: z.string().trim().max(80).optional(),
  existingSlug: z.string().trim().max(100).nullable().optional(),
  editToken: z.string().trim().max(128).nullable().optional(),
  resumeData: z.record(z.string(), z.any()),
  styleConfig: z.record(z.string(), z.any()),
  portfolioConfig: z.record(z.string(), z.any()),
});

function getBaseUrl(request: Request): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured && configured.startsWith("http")) {
    return configured.replace(/\/+$/, "");
  }
  return new URL(request.url).origin;
}

export async function POST(request: Request) {
  try {
    const contentLength = Number(request.headers.get("content-length") ?? "0");
    if (contentLength > MAX_PUBLISH_BYTES) {
      return NextResponse.json(
        { error: "Размер данных портфолио превышает 4 МБ. Уменьшите размер изображений." },
        { status: 413 },
      );
    }

    const rawBody = await request.json();
    const parsed = PublishSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Некорректные данные публикации" },
        { status: 400 },
      );
    }

    const result = await publishOrUpdatePortfolio({
      projectId: parsed.data.projectId,
      title: parsed.data.title,
      desiredSlug: parsed.data.desiredSlug,
      existingSlug: parsed.data.existingSlug ?? null,
      editToken: parsed.data.editToken ?? null,
      resumeData: parsed.data.resumeData as unknown as ResumeData,
      styleConfig: parsed.data.styleConfig as unknown as ResumeStyleConfig,
      portfolioConfig: parsed.data.portfolioConfig as unknown as PortfolioConfig,
    });

    const publicPath = `/p/${result.slug}`;
    const publicUrl = `${getBaseUrl(request)}${publicPath}`;

    return NextResponse.json({
      slug: result.slug,
      editToken: result.editToken,
      publicPath,
      publicUrl,
      storageMode: result.storageMode,
      updatedAt: result.updatedAt,
      viewsCount: result.viewsCount,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "FORBIDDEN_EDIT_TOKEN") {
      return NextResponse.json(
        { error: "Нет прав на обновление этого адреса портфолио (неверный токен)." },
        { status: 403 },
      );
    }
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Не удалось опубликовать портфолио",
      },
      { status: 500 },
    );
  }
}
