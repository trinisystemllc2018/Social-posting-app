# Trini System — Post Scheduler

Upload an Excel/CSV file of posts, and this app automatically publishes each one to
Facebook, Instagram, or Google Business Profile at its scheduled time.

Everything below is free-tier: GitHub (code), Vercel (hosting + cron), Supabase (database).

---

## 1. Push this code to GitHub

1. Create a new repo at https://github.com/new (e.g. `trini-poster`)
2. In this folder, run:
   ```
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/trini-poster.git
   git push -u origin main
   ```

## 2. Create a free database (Supabase)

1. Go to https://supabase.com -> sign up free -> **New project**
2. Once created, go to **Project Settings -> Database -> Connection string** -> copy the **URI** (choose "Transaction pooler" for serverless)
3. Save it — this is your `DATABASE_URL`

## 3. Deploy to Vercel

1. Go to https://vercel.com -> **Add New Project** -> import your GitHub repo
2. Before deploying, add environment variables (see full list in `.env.example`) — you can add the rest after you gather them in steps 4-5 below
3. Click **Deploy**
4. Once deployed, run the database migration once from your local machine (with `DATABASE_URL` pointing at Supabase):
   ```
   npx prisma migrate deploy
   ```
   (Or run `npx prisma db push` for a quick first-time setup.)

Vercel will auto-register the daily cron job defined in `vercel.json` (runs once a day; Hobby plan doesn't allow more frequent built-in cron — see note at the bottom).

## 4. Connect Facebook + Instagram (Meta Developer App)

1. Go to https://developers.facebook.com/apps -> **Create App** -> type: "Business"
2. Add the **Facebook Login** and **Instagram Graph API** products to your app
3. Under **App Settings -> Basic**, note your App ID and App Secret
4. Use the **Graph API Explorer** (https://developers.facebook.com/tools/explorer):
   - Select your app, generate a **User Access Token** with `pages_manage_posts`, `pages_read_engagement`, `instagram_basic`, `instagram_content_publish` permissions
   - Call `GET /me/accounts` to get your Page ID and a **Page Access Token**
   - Exchange it for a long-lived token (Graph API Explorer has a button for this) — long-lived Page tokens generally don't expire as long as the Page exists
   - Call `GET /{page-id}?fields=instagram_business_account` to get your **Instagram Business Account ID** (your Instagram must already be converted to a Business account and linked to the Facebook Page in Meta Business Suite)
5. Add to Vercel env vars: `FB_PAGE_ID`, `FB_PAGE_ACCESS_TOKEN`, `IG_BUSINESS_ACCOUNT_ID`
6. **Important**: While your Meta app is in "Development mode," posting only works for accounts added as Admins/Testers on the app (your own Page is fine). Going live to post on behalf of *other* pages requires App Review — not needed here since it's just your own business Page.

## 5. Connect Google Business Profile

This one has the most setup because Google restricts the Business Profile API.

1. Go to https://console.cloud.google.com -> create a new project
2. Enable **"Google My Business API"** / **"Business Profile API"** under APIs & Services
3. **Request API access**: Google requires manual approval for this API — fill out the form at https://developers.google.com/my-business/content/basic-setup#request-access (approval can take a few days)
4. Once approved, create **OAuth 2.0 credentials** (OAuth client ID, type "Web application") under APIs & Services -> Credentials — note the Client ID and Client Secret
5. Use the OAuth Playground (https://developers.google.com/oauthplayground) with your own client ID/secret (gear icon -> "Use your own OAuth credentials") to authorize scope `https://www.googleapis.com/auth/business.manage` and generate a **refresh token**
6. Find your Account ID and Location ID by calling the Business Profile Account Management API, or from the Business Profile Manager URL when editing your location
7. Add to Vercel env vars: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GBP_REFRESH_TOKEN`, `GBP_ACCOUNT_ID`, `GBP_LOCATION_ID`

## 6. Use it

1. Visit your deployed URL (e.g. `trini-poster.vercel.app`)
2. Click **Upload posts**, download the starter template, fill in your rows, upload
3. Posts sit in the queue with status `QUEUED` until their scheduled time passes, then the cron job publishes them and marks them `POSTED` (or `FAILED` with an error message if something's wrong)

## Note on posting frequency

Vercel's free Hobby plan only allows cron jobs to run **once per day** (currently set to run daily at 14:00 UTC in `vercel.json`). That means a post scheduled for 9am might not actually go out until that day's cron run. If you need same-hour precision, either:
- Upgrade to Vercel Pro ($20/mo) for per-minute cron, or
- Use a free external scheduler (e.g. cron-job.org) to hit `https://your-app.vercel.app/api/cron/publish` hourly instead of relying on `vercel.json`
