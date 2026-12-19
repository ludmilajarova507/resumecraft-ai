import { NextResponse } from "next/server";
import { getPublishedPortfolioBySlug } from "@/lib/db/portfolio-repo";
import {
  buildAttachmentHeader,
  renderResumePdfBuffer,
} from "@/lib/export/pdf/render-pdf";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  try {
    const { slug } = await context.params;
    const record = await getPublishedPortfolioBySlug(slug);
    if (!record) {
      return NextResponse.json(
        { error: "Портфолио не найдено." },
        { status: 404 },
      );
    }

    const pdfBuffer = await renderResumePdfBuffer(
      record.resumeSnapshot,
      record.styleConfig,
    );
    const baseName = record.resumeSnapshot.personal.fullName || record.slug;

    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": buildAttachmentHeader(baseName, "pdf"),
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Не удалось сформировать PDF-резюме.",
      },
      { status: 500 },
    );
  }
}
