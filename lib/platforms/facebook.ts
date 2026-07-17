// Posts to a Facebook Page using the Meta Graph API.
// Requires env vars: FB_PAGE_ID, FB_PAGE_ACCESS_TOKEN
// The Page Access Token must have pages_manage_posts + pages_read_engagement permissions.

const GRAPH_VERSION = "v21.0";

export async function postToFacebook(content: string, imageUrl?: string) {
  const pageId = process.env.FB_PAGE_ID;
  const token = process.env.FB_PAGE_ACCESS_TOKEN;

  if (!pageId || !token) {
    throw new Error("Missing FB_PAGE_ID or FB_PAGE_ACCESS_TOKEN env vars");
  }

  // If there's an image, publish a photo post; otherwise a text-only post.
  const endpoint = imageUrl
    ? `https://graph.facebook.com/${GRAPH_VERSION}/${pageId}/photos`
    : `https://graph.facebook.com/${GRAPH_VERSION}/${pageId}/feed`;

  const body = new URLSearchParams({
    access_token: token,
    ...(imageUrl ? { url: imageUrl, caption: content } : { message: content }),
  });

  const res = await fetch(endpoint, { method: "POST", body });
  const data = await res.json();

  if (!res.ok) {
    throw new Error(`Facebook API error: ${JSON.stringify(data)}`);
  }

  return data; // contains { id: "<post_id>" }
}
