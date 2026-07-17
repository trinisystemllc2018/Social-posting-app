// Posts to an Instagram Business account using the Meta Graph API.
// Requires env vars: IG_BUSINESS_ACCOUNT_ID, FB_PAGE_ACCESS_TOKEN
// (Instagram posting uses the same token as the linked Facebook Page.)
// NOTE: Instagram's API requires an image for every post - text-only posts are not supported.

const GRAPH_VERSION = "v21.0";

export async function postToInstagram(caption: string, imageUrl?: string) {
  const igId = process.env.IG_BUSINESS_ACCOUNT_ID;
  const token = process.env.FB_PAGE_ACCESS_TOKEN;

  if (!igId || !token) {
    throw new Error("Missing IG_BUSINESS_ACCOUNT_ID or FB_PAGE_ACCESS_TOKEN env vars");
  }
  if (!imageUrl) {
    throw new Error("Instagram requires an image URL for every post");
  }

  // Step 1: create a media container
  const createRes = await fetch(
    `https://graph.facebook.com/${GRAPH_VERSION}/${igId}/media`,
    {
      method: "POST",
      body: new URLSearchParams({
        image_url: imageUrl,
        caption,
        access_token: token,
      }),
    }
  );
  const createData = await createRes.json();
  if (!createRes.ok) {
    throw new Error(`Instagram container error: ${JSON.stringify(createData)}`);
  }

  // Step 2: publish the container
  const publishRes = await fetch(
    `https://graph.facebook.com/${GRAPH_VERSION}/${igId}/media_publish`,
    {
      method: "POST",
      body: new URLSearchParams({
        creation_id: createData.id,
        access_token: token,
      }),
    }
  );
  const publishData = await publishRes.json();
  if (!publishRes.ok) {
    throw new Error(`Instagram publish error: ${JSON.stringify(publishData)}`);
  }

  return publishData; // contains { id: "<post_id>" }
}
