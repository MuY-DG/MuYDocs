import { NextResponse } from "next/server";
import { generateLlmsTxt } from "@/lib/docs";

export const dynamic = "force-static";

export function GET() {
  return new NextResponse(generateLlmsTxt(), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}
