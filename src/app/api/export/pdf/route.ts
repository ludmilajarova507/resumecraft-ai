import { NextResponse } from "next/server";
import { z } from "zod";
import {
  buildAttachmentHeader,
  renderResumePdfBuffer,
} from "@/lib/export/pdf/render-pdf";
import type { ResumeData, ResumeStyleConfig } from "@/lib/types/resume";

export const runtime = "nodejs";

const ExportPdfRequestSchema = z.object({
  resumeData: z.record(z.string(), z.any()),
  styleConfig: z.record(z.string(), z.any()),
  fileName: z.string().max(160).optional(),
});

export async function POST(request: Request) {
  try {
    const rawBody = await request.json();
    const parsed = ExportPdfRequestSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Некорректные данные для генерации PDF." },
        { status: 400 },
      );
    }

    const resumeData = parsed.data.resumeData as unknown as ResumeData;
    const styleConfig = parsed.data.styleConfig as unknown as ResumeStyleConfig;

    const pdfBuffer = await renderResumePdfBuffer(resumeData, styleConfig);
    const baseName =
      parsed.data.fileName || resumeData.personal.fullName || "resume";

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
            : "Не удалось сформировать векторный PDF.",
      },
      { status: 500 },
    );
  }
}
