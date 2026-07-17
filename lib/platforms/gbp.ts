// Posts a "Local Post" (What's New update) to Google Business Profile.
// Requires env vars: GBP_ACCOUNT_ID, GBP_LOCATION_ID, GBP_REFRESH_TOKEN,
// GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET
// GBP uses OAuth2 with a long-lived refresh token (no simple page token like Meta).

async function getAccessToken() {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      refresh_token: process.env.GBP_REFRESH_TOKEN!,
      grant_type: "refresh_token",
    }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`Google OAuth refresh error: ${JSON.stringify(data)}`);
  return data.access_token as string;
}

export async function postToGBP(content: string, imageUrl?: string) {
  const accountId = process.env.GBP_ACCOUNT_ID;
  const locationId = process.env.GBP_LOCATION_ID;

  if (!accountId || !locationId) {
    throw new Error("Missing GBP_ACCOUNT_ID or GBP_LOCATION_ID env vars");
  }

  const accessToken = await getAccessToken();

  const endpoint = `https://mybusiness.googleapis.com/v4/accounts/${accountId}/locations/${locationId}/localPosts`;

  const payload: Record<string, unknown> = {
    languageCode: "en-US",
    summary: content,
    topicType: "STANDARD",
  };
  if (imageUrl) {
    payload.media = [{ mediaFormat: "PHOTO", sourceUrl: imageUrl }];
  }

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json();

  if (!res.ok) {
    throw new Error(`GBP API error: ${JSON.stringify(data)}`);
  }

  return data;
}
