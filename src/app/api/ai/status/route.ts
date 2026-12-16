import { NextResponse } from "next/server";
import { getAiProvidersStatus } from "@/lib/ai/router";

export async function GET() {
  return NextResponse.json(getAiProvidersStatus());
}
