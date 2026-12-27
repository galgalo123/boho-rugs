# Boho Rugs

The website of Boho Rugs, a small rug tufting business in Kenya. Every rug is hand-tufted and one of one.

Customers can browse rugs for sale, see past work, check how a rug would fit their room, and order on WhatsApp. The owner runs the whole shop from a phone, with no code.

[Instagram](https://www.instagram.com/bohorugs.ke/) | [TikTok](https://www.tiktok.com/@bohorugs.ke)

![The Boho Rugs home page](docs/home.jpg)

The rugs, names and prices in these pictures are samples.

## What it does

**For customers**

- A shop with several photos of each rug, its price in shillings, and its size in feet or centimetres
- A gallery of rugs that already have a home
- A size guide that draws a rug to scale in a bedroom, living room or dining room
- "Buy now" on each rug, which holds it while the customer pays by M-Pesa (test payments only for now)
- A private order page for paying and following an order
- WhatsApp buttons that start a message with the rug's name, size and link already written
- A custom order page

**For the owner**

- A private admin that works on a phone
- Add rugs, upload photos and pick the cover. Photos are shrunk on the phone first, and location details are removed
- Mark a rug as sold (with undo), reserved or hidden
- See each order as paid, packed, sent or delivered
- Make a payment link for a custom rug: the deposit first, then the balance on delivery day
- Change the WhatsApp number and page texts

![The shop, a rug page and the size guide on a phone](docs/phone.jpg)

## Status

The shop, gallery, size guide, checkout, orders and admin work. Payments are pretend: they only run on your own computer, and no money moves. The site is not online yet. Next comes a real M-Pesa provider.

## Run it

You need Node.js 24.

```bash
npm install
npm run seed          # adds sample rugs
npm run set-password  # chooses the admin password
npm run dev
```

Open http://localhost:3000. The admin is at `/admin`. No database or account is needed: on your own computer, everything is kept in the `.data` folder.

## Built with

| Part | Tool |
| --- | --- |
| Website | Next.js, React, TypeScript, Tailwind CSS |
| Database | Drizzle, with PGlite on a computer and Supabase Postgres online |
| Photos | sharp, with Supabase Storage online |
| Sign-in | iron-session, with a scrypt-hashed password and a limit on wrong guesses |
| Tests | Vitest, Playwright, axe |

## Where things are

| Folder | What is in it |
| --- | --- |
| `app/(public)` | Pages customers see |
| `app/admin` | The owner's private pages |
| `components` | Parts shared between pages |
| `lib` | The rules: rugs, sizes, photos, orders, payments, sign-in |
| `db` | Tables and sample rugs |
| `tests` | Quick checks, and browser checks in `tests/e2e` |
| `brand` | The logo |

## Checks

```bash
npm test           # quick checks
npm run test:e2e   # browser checks, needs Microsoft Edge
npm run lint
```

## Guides

- [Owner's guide](docs/owner-guide.md): adding rugs, marking them sold, resetting the password
- [Putting it online](docs/launch.md): costs and steps
