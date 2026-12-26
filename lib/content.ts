// Page text the owner types in Settings, and the drafts we offer to start from.

export type Block = { kind: "heading"; text: string } | { kind: "paragraph"; text: string } | { kind: "list"; items: string[] };

/** "# " starts a heading, "- " a list item, and a blank line starts a new paragraph. Everything stays plain text. */
export function blocks(text: string): Block[] {
  const found: Block[] = [];
  let open: Block | undefined;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) open = undefined;
    else if (line.startsWith("# ")) {
      found.push({ kind: "heading", text: line.slice(2).trim() });
      open = undefined;
    } else if (line.startsWith("- ")) {
      if (open?.kind !== "list") found.push((open = { kind: "list", items: [] }));
      open.items.push(line.slice(2).trim());
    } else if (open?.kind === "paragraph") open.text += `\n${line}`;
    else found.push((open = { kind: "paragraph", text: line }));
  }
  return found;
}

/** Empty, or still has a [gap] only the owner can fill. Customers never see unfinished text. */
export const isUnfinished = (text: string) => !text.trim() || /\[[^\]]*\]/.test(text);

export type PageText = "about" | "care" | "faq" | "policies";

export const DRAFTS: Record<PageText, string> = {
  about: `Boho Rugs makes tufted rugs by hand in [your town or area]. We started on 12 September 2025.

[Why did you start making rugs? Two or three sentences in your own words.]

Every rug is one of one. We make our own designs, and we make yours: send a picture and we'll work out the size, colours and price with you.

# How a rug is made
- We draw the design onto cloth stretched over a frame.
- We fill it in with yarn, one colour at a time, using a tufting gun.
- We glue the back so the yarn stays put.
- We [describe your finishing: backing cloth, trimming, carving].`,
  care: `# Every week
Vacuum gently, without a spinning brush. The brush can pull the yarn.

# Spills
- Blot straight away with a clean, dry cloth. Don't rub.
- Dab with a little mild soap in cool water, then blot dry.
- Let it dry flat, away from strong sun.

# Please don't
- Put the rug in a washing machine.
- Soak it. Water can weaken the glue on the back.
- Pull a loose thread. Trim it level with scissors.

# Keep it looking good
A new rug may shed a little fluff at first. Turn it now and then so it wears evenly, and use a non-slip pad on smooth floors.`,
  faq: `# Can you make a rug from my picture?
Yes. Send it on WhatsApp with the size you want and we'll tell you if it works as a rug.

# How much does a custom rug cost?
Every design is different, so we price each one ourselves. Send your idea and we'll reply with a price.

# How long does it take?
Usually [how many days or weeks]. We give you a finish date with your price.

# Do I pay everything at once?
For a custom rug you pay a 50% deposit before we start. You see the finished rug, then pay the balance before we send it.

# Do you deliver?
[Where you deliver, what it costs, and whether people can collect.]

# Can you make a second one the same?
Each rug is one of one, but we're happy to make something like it.`,
  policies: `# Custom rugs: price and deposit
- Every design is different, so we price each rug ourselves. A price we give you holds for 7 days.
- You pay a deposit of 50% of the rug’s price to confirm your order. Work starts only once it’s paid.
- We give you a finish date with your price. If it changes, we’ll tell you.

# Paying the balance
- We show you photos or video of the finished rug first.
- You then pay the rest of the price plus the delivery fee. We send the rug once that’s paid.
- For example, on a KES 12,000 rug with KES 500 delivery, the deposit is KES 6,000 and the balance is KES 6,500.

# If we don’t hear from you
When your rug is ready we’ll remind you about the balance after 3 days and again after 7 days. If it still isn’t paid after 14 days, we may cancel the order, keep the deposit and sell the rug.

# If you cancel
- Before work has started, you get your deposit back.
- Once work has started we keep the deposit, because the yarn and time are already spent.

# If we can’t finish your rug
If we can’t finish your order, you get all your money back.

# Rugs in the shop
Each one is one of one. You pay the full price plus delivery before we send it.

# Delivery
The delivery fee depends on where you are. We agree it with you before you pay the balance, and check your address before the rug leaves us.

# If something is wrong
Message us on WhatsApp as soon as your rug arrives, with photos of the problem, so we can sort it out with you.

# Your privacy
When you message us we use your name, number, address and photos only to make and deliver your order. Ask us and we’ll delete them. We show photos of rugs we’ve made, and we’ll ask first if the design is personal to you.`,
};
