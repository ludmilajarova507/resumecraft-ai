import { NextResponse } from "next/server";
import { z } from "zod";
import { renderResumeDocxBuffer } from "@/lib/export/docx/render-docx";
import { buildAttachmentHeader } from "@/lib/export/pdf/render-pdf";
import type { ResumeData, ResumeStyleConfig } from "@/lib/types/resume";

export const runtime = "nodejs";

const ExportDocxRequestSchema = z.object({
  resumeData: z.record(z.string(), z.any()),
  styleConfig: z.record(z.string(), z.any()),
  fileName: z.string().max(160).optional(),
});

export async function POST(request: Request) {
  try {
    const rawBody = await request.json();
    const parsed = ExportDocxRequestSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Некорректные данные для генерации DOCX." },
        { status: 400 },
      );
    }

    const resumeData = parsed.data.resumeData as unknown as ResumeData;
    const styleConfig = parsed.data.styleConfig as unknown as ResumeStyleConfig;

    const docxBuffer = await renderResumeDocxBuffer(resumeData, styleConfig);
    const baseName =
      parsed.data.fileName || resumeData.personal.fullName || "resume";

    return new NextResponse(new Uint8Array(docxBuffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": buildAttachmentHeader(baseName, "docx"),
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Не удалось сформировать DOCX.",
      },
      { status: 500 },
    );
  }
}
