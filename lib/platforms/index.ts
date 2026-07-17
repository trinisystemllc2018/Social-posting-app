import { postToFacebook } from "./facebook";
import { postToInstagram } from "./instagram";
import { postToGBP } from "./gbp";
import type { Platform } from "@prisma/client";

export async function publishPost(platform: Platform, content: string, imageUrl?: string | null) {
  switch (platform) {
    case "FACEBOOK":
      return postToFacebook(content, imageUrl ?? undefined);
    case "INSTAGRAM":
      return postToInstagram(content, imageUrl ?? undefined);
    case "GBP":
      return postToGBP(content, imageUrl ?? undefined);
    default:
      throw new Error(`Unsupported platform: ${platform}`);
  }
}
