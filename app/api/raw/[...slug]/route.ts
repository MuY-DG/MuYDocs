import { NextResponse } from "next/server";
import { getAllDocSlugs, getDocBySlug } from "@/lib/docs";

export const dynamic = "force-static";

export function generateStaticParams() {
  return getAllDocSlugs().map((slug) => ({ slug }));
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string[] }> },
) {
  const { slug } = await context.params;
  const doc = getDocBySlug(slug);
  if (!doc) {
    return new NextResponse("Not Found", { status: 404 });
  }
  return new NextResponse(doc.markdown, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
    },
  });
}
