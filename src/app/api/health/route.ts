import { NextResponse } from "next/server";
import { getAiProvidersStatus } from "@/lib/ai/router";
import { isDatabaseConfigured } from "@/lib/db";

export async function GET() {
  return NextResponse.json({
    ok: true,
    dbConfigured: isDatabaseConfigured(),
    ai: getAiProvidersStatus(),
    timestamp: new Date().toISOString(),
  });
}
