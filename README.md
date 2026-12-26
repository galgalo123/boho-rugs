# Boho Rugs website

## Looking after your rugs

Go to `/admin` on your website and sign in. It works the same on a phone and a computer.

**Add a rug.** Tap **Add a rug**. Fill in the name, price and size, choose your photos, and save. Leave the price empty and customers see "Ask for price". The first photo is the cover, and you can choose another.

**Mark a rug sold.** On **Your rugs**, tap **Mark as sold** beside it. It leaves the shop and joins the gallery. If you tapped by mistake, tap **Undo**.

**Hold a rug for someone.** Open the rug, change its status to **Reserved**, and save. Customers still see it but can't order it.

**Hide a rug.** Open it, change its status to **Hidden**, and save. Only you can see it.

**Change your WhatsApp number or page texts.** Open **Settings**. Where a page has no text yet, you can start from our draft. Anything in [square brackets] is for you to fill in. Customers won't see that page's text until every bracket is filled in or removed.

## Resetting your password

You need the computer this folder is on. Stop the website first (press Ctrl+C where it is running), then run:

```powershell
npm run set-password
```

Nothing shows while you type. That is normal. This changes the password for the website on this computer. For the live website, see the last section.

## Seeing the website on this computer

```powershell
npm run dev
```

Then open http://localhost:3000. Only one copy can run at a time.

Your rugs are saved in the `.data` folder. **Copy that folder somewhere safe now and then**: it is not backed up anywhere else.

## Putting it online (not done yet)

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
2. Set these on the hosting: `DATABASE_URL` (the pooler address), `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `SESSION_SECRET` (a new random one, at least 32 characters) and `SITE_URL` (the full https address).
3. With the live `DATABASE_URL` set in the terminal, run `npm run migrate`, then `npm run set-password`.
4. Sign in, add the real rugs, and fill in Settings. The sample rugs stay on this computer.
5. Check that the hosting sets `x-forwarded-for` itself. The limit on wrong password guesses relies on it.
6. From a phone, upload a photo and send yourself a WhatsApp message from a rug page.

## For developers

Next.js, with Drizzle for the database. `npm test` runs the quick checks, `npm run test:e2e` runs the browser checks (needs Microsoft Edge), and `npm run lint` checks the code.
