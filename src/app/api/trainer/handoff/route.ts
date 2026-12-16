import { NextResponse } from "next/server";
import { z } from "zod";
import { logTrainerHandoffToDb } from "@/lib/db/portfolio-repo";
import { sendHandoffToTrainer } from "@/lib/trainer/client";

const TrainerHandoffRequestSchema = z.object({
  projectId: z.string().min(1).max(80),
  role: z.string().trim().min(2, "Укажите целевую должность").max(160),
  matchPercent: z.number().min(0).max(100),
  missingSkills: z
    .array(z.string().trim().min(1).max(160))
    .min(1, "Выберите хотя бы один недостающий навык")
    .max(20),
  vacancyText: z.string().trim().max(12000).default(""),
  candidateName: z.string().trim().max(120).optional(),
});

export async function POST(request: Request) {
  try {
    const rawBody = await request.json();
    const parsed = TrainerHandoffRequestSchema.safeParse(rawBody);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Некорректные данные передачи" },
        { status: 400 },
      );
    }

    const result = await sendHandoffToTrainer(parsed.data);
    void logTrainerHandoffToDb({
      projectId: parsed.data.projectId,
      role: parsed.data.role,
      matchPercent: parsed.data.matchPercent,
      missingSkills: parsed.data.missingSkills,
      shortCode: result.shortCode,
      webUrl: result.webUrl,
      telegramUrl: result.telegramUrl,
    });
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Ошибка при передаче данных в AI-тренажёр",
      },
      { status: 500 },
    );
  }
}
