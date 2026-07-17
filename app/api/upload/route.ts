import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { parseSheet } from "@/lib/parseSheet";

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const file = formData.get("file") as File | null;

  if (!file) {
    return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const { rows, errors } = parseSheet(buffer);

  if (rows.length > 0) {
    await prisma.post.createMany({
      data: rows.map((r) => ({
        platform: r.platform,
        content: r.content,
        imageUrl: r.imageUrl,
        scheduledFor: r.scheduledFor,
      })),
    });
  }

  return NextResponse.json({
    inserted: rows.length,
    errors,
  });
}
