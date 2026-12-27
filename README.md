# KindReply

Owners of small local businesses paste a customer review and get one short, polite reply to edit
and copy. What it does and why: [docs/PRD.md](docs/PRD.md).

**Live:** https://review-reply-fawn.vercel.app

## Set up (once)

1. `npm install`
2. Create `.env.local` in this folder with these three lines, and fill in the values:

   ```
   VITE_SUPABASE_URL=
   VITE_SUPABASE_PUBLISHABLE_KEY=
   GEMINI_API_KEY=
   ```

   The first two are in Supabase under Project Settings > API Keys. The Gemini key is from Google
   AI Studio. Never put `VITE_` in front of it: that would show it to everyone.
3. In Supabase, open SQL Editor > New query, paste all of `supabase/setup.sql` and press Run.

## Run

`npm run dev`, then open the address it shows. This runs the site **and** `/api/reply`.
Replies you write here are real: they use the Gemini key and count towards the daily limits.
The bar at the bottom of the page shows the other states without using any replies.

After changing `.env.local`, stop it with Ctrl + C and start it again.

## Check

- `npm test`: tests the server function with a fake Supabase and a fake Gemini. Uses no replies.
- `npm run lint`: checks the code.
- `npm run build`: makes the production build.

## Vercel

Add the same three variables under Settings > Environment Variables, then redeploy.

The security policy in `vercel.json` names one Supabase address. If you use another project, change it
there too, or the browser will block the site from reaching it.
