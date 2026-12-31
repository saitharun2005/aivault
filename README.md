# AIVault: The Play Store for AI

## Run it

    npm install
    npm run dev          # http://localhost:3000

With no Firebase keys the app runs in **demo mode**: sign in with any display name,
and saves, reviews and submissions are stored in your browser.

## Connect Firebase

1. Create a Firebase project and add a Web app.
2. Copy `.env.example` to `.env.local` and fill in the values.
3. Authentication: enable Google, GitHub and Email/Password, and add your domain to Authorized domains.
4. Create a Firestore database (production mode). Storage is optional, is only used for logo
   uploads, and needs the Blaze plan.
5. Publish the database rules:
   `npx firebase-tools login`, then
   `npx firebase-tools deploy --only firestore:rules --project YOUR_PROJECT_ID`.
   Only if you turned on Storage (logo uploads), also deploy `--only storage`.
6. Sign in once, then run `npm run set-admin -- you@example.com`
   (needs `FIREBASE_SERVICE_ACCOUNT_KEY` set in that terminal).

## Deploy to Vercel

Import the repository, add the same environment variables (set `NEXT_PUBLIC_SITE_URL`
to your real domain) and deploy.

## Folders

    src/app          pages, API routes, sitemap, robots, manifest
    src/components   reusable UI
    src/data         starter catalog (tools, prompts, workflows)
    src/lib          types, search, data access, Firebase
    src/hooks        shared React hooks

How data flows: server pages call `lib/catalog.ts` (seed data merged with Firestore).
Browser actions call `lib/store.ts` (Firestore, or localStorage in demo mode).

## Before you launch

- Verify every entry in `src/data/tools.ts` (pricing, platforms, launch year) against the vendor's site.
- Add screenshots, video links, documentation links and tutorials. The fields exist but are empty.
- Turn on Firebase App Check. Without it, scripts can inflate view counts or spam the newsletter.
- Add a privacy policy and terms, and a cookie notice if you enable Google Analytics.

## Not included yet

- Sending newsletter emails (addresses are only collected).
- Sending notifications (the panel shows documents you add to `users/{id}/notifications`).
- In Admin > Submissions, "Add to site" opens the editor already filled in; saving publishes it.
  Prompts and workflows are added as documents in the Firestore console.
- Admin > Tools edits every tool field.
- Public profile and admin lists load whole collections. Add pagination as data grows.

## Editing the site from /admin

| Tab | What you can change |
| --- | --- |
| Appearance | Colours, fonts, text size, corners, background |
| Pages | Home text, every page title and introduction, footer, contact email, social links |
| Tools, Categories, Prompts, Workflows, Collections, Blog, News, Sites | Add, edit, hide, restore |

Saving needs the latest `firestore.rules` published (Firebase console -> Firestore -> Rules).
Public pages update at once only if `FIREBASE_SERVICE_ACCOUNT_KEY` is set on the server.

## Account deletion and subscribers

- Members delete their account from Dashboard -> Profile and settings. This needs `FIREBASE_SERVICE_ACCOUNT_KEY` on the server.
- Admin -> Subscribers lists newsletter emails and downloads them as CSV.

## Handbook and imported tools

`/docs` is built from the tool catalogue. Imported tools live in `src/data/more-tools.json` and show "not yet checked". Saving a tool in Admin with the same slug replaces the imported entry.

## Google Sheets

**See every tool in a sheet:** in an empty tab, put `=IMPORTDATA("https://aivault-orpin.vercel.app/api/tools.csv")` in cell A1. It follows the website.

**Add or change tools from a sheet:** make a second tab with the first row `slug, name, category, pricing, website, description, hide`.
Use File > Share > Publish to web > that tab > CSV, and set the link as `SHEET_CSV_URL` in Vercel, then redeploy.
Changes show within about 10 minutes. A new tool needs name, website and category. Put `yes` under hide to remove a tool.
A tool saved in the admin panel wins over the sheet. Anyone with the published link can read that tab.
