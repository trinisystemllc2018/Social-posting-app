import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { publishPost } from "@/lib/platforms";

// This route is called on a schedule (see vercel.json).
// Protect it so only Vercel Cron (or someone with the secret) can trigger it.
export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const duePosts = await prisma.post.findMany({
    where: {
      status: "SCHEDULED",
      scheduledFor: { lte: new Date() },
    },
  });

  const results = [];

  for (const post of duePosts) {
    try {
      await publishPost(post.platform, post.content, post.imageUrl);
      await prisma.post.update({
        where: { id: post.id },
        data: { status: "PUBLISHED", publishedAt: new Date() },
      });
      results.push({ id: post.id, status: "PUBLISHED" });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      await prisma.post.update({
        where: { id: post.id },
        data: { status: "FAILED", errorMessage: message },
      });
      results.push({ id: post.id, status: "FAILED", error: message });
    }
  }

  return NextResponse.json({ checked: duePosts.length, results });
}
