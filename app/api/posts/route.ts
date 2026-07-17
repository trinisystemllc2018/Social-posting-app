import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  const posts = await prisma.post.findMany({
    orderBy: { scheduledFor: "asc" },
  });
  return NextResponse.json(posts);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { platform, content, imageUrl, scheduledFor } = body;

  if (!platform || !content || !scheduledFor) {
    return NextResponse.json(
      { error: "platform, content, and scheduledFor are required" },
      { status: 400 }
    );
  }

  const post = await prisma.post.create({
    data: {
      platform,
      content,
      imageUrl: imageUrl || null,
      scheduledFor: new Date(scheduledFor),
    },
  });

  return NextResponse.json(post);
}
