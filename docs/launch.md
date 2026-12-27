# Putting it online (not done yet)

Checked on 26 December 2026. Prices are in US dollars before tax, and can change.

| What | To start | Safer once orders matter |
| --- | --- | --- |
| Hosting | Netlify Free, $0 | Netlify Personal, $9 a month |
| Rugs and photos | Supabase Free, $0 | Supabase Pro, from $25 a month |
| Address (.co.ke) | about KES 1,000 to 1,600 a year | the same |
| **Total** | **about KES 1,000 to 1,600 a year** | **about $34 a month, plus the address** |

- Vercel's free plan is for personal use only, so a shop would need its $20 a month plan. Netlify said its free plan allows business sites when it launched (November 2024). Check its terms again before signing up.
- Netlify Free stops at 300 credits a month, and Supabase Free pauses after a week without use and has no daily backups. Free is fine for trying it out.
- The website has not been tried on Netlify yet. Test it there on a private link before choosing.

Steps, for whoever does the launch:

1. Create a Supabase project and a **public** storage bucket named `photos`.
2. Set these on the hosting: `DATABASE_URL` (the pooler address), `SUPABASE_URL`, `SUPABASE_SERVICE_KEY` (the secret key, starting `sb_secret_`), `SESSION_SECRET` (a new random one, at least 32 characters) and `SITE_URL` (the full https address).
3. With the live `DATABASE_URL` set in the terminal, run `npm run migrate`, then `npm run set-password`. Close that terminal afterwards, so the preview on this computer does not open the live rugs.
4. Sign in, add the real rugs, and fill in Settings. The sample rugs stay on this computer.
5. Set `ADDRESS_HEADER` to the header where the hosting puts the visitor's real address. On Netlify that is `x-nf-client-connection-ip`. The limit on wrong password guesses relies on it.
6. From a phone, upload a photo and send yourself a WhatsApp message from a rug page.

## A look-only copy for friends

Without a `DATABASE_URL`, a site on Vercel or Netlify shows a fixed copy of the rugs: no admin, no orders, no checkout, and it stays out of search engines. The rugs are in `look-only/rugs.json` and their photos in `public/look-only`, so a new rug needs a fresh copy.

To see it on a computer, set `LOOK_ONLY=1`, then run `npm run build` and `npm start`.

## Taking real payments (not done yet)

Pretend payments switch themselves off online, so until a real provider is added, customers see **Order on WhatsApp** instead of **Buy now**. To add one:

1. Write a provider in `lib/mpesa.ts` that asks the bank to send the M-Pesa prompt.
2. Add a page for the bank to send its answer to. It must check that the answer really came from the bank, then call `settlePayment`.
3. Keep the bank's keys in the hosting settings, never in this folder.
4. Pay a small amount yourself, and check it arrives and the order changes, before any customer uses it.
