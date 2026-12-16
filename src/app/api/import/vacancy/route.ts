import { NextResponse } from "next/server";
import { extractTextFromUploadedFile } from "@/lib/import/extract-text";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Не передан файл вакансии." },
        { status: 400 },
      );
    }

    const result = await extractTextFromUploadedFile(file);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Не удалось прочитать файл вакансии.",
      },
      { status: 400 },
    );
  }
}
