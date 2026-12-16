import { NextResponse } from "next/server";
import { getAiProvidersStatus } from "@/lib/ai/router";

export async function GET() {
  return NextResponse.json({
    ok: true,
    ai: getAiProvidersStatus(),
    timestamp: new Date().toISOString(),
  });
}
