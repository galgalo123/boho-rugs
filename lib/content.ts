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
For a custom rug you pay a deposit before we start. You see the finished rug, then pay the balance before we send it.

# Do you deliver?
[Where you deliver, what it costs, and whether people can collect.]

# Can you make a second one the same?
Each rug is one of one, but we're happy to make something like it.`,
  policies: `# Deposits
Work on a custom rug starts once you've paid a deposit of [how much, for example 50%] of the price.

# Balance
We show you the finished rug first. You pay the balance and the delivery fee before we send it.

# If you cancel
If work hasn't started, you get your deposit back. Once work has started we keep the deposit, because the yarn and time are already spent.

# If we can't finish your rug
You get all your money back.

# Returns
[What happens if a rug arrives damaged or isn't what was agreed, and how many days someone has to tell you.]

# Delivery
[Areas, cost and how long it takes.]

# Your privacy
When you message us we use your name, number, address and photos only to make and deliver your order. Ask us and we'll delete them. We show photos of rugs we've made, and we'll ask first if the design is personal to you.`,
};
