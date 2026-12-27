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

export type Section = { id: string; title: string; blocks: Block[] };

const slug = (title: string) => title.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Splits a page at its headings. `intro` is whatever comes before the first one. */
export function sections(text: string): { intro: Block[]; sections: Section[] } {
  const intro: Block[] = [];
  const found: Section[] = [];
  for (const block of blocks(text)) {
    if (block.kind === "heading") {
      const id = slug(block.text) || "part";
      found.push({ id: found.some((s) => s.id === id) ? `${id}-${found.length + 1}` : id, title: block.text, blocks: [] });
    } else (found.at(-1)?.blocks ?? intro).push(block);
  }
  return { intro, sections: found };
}

export const plain = (list: Block[]) => list.map((b) => (b.kind === "list" ? b.items.join("\n") : b.text)).join("\n");

/** Questions with an answer, and those whose answer still has a [gap] only the owner can fill. */
export function questions(text: string): { answered: Section[]; open: Section[] } {
  const asked = sections(text).sections.filter((s) => !/\[/.test(s.title));
  const ready = (s: Section) => !isUnfinished(plain(s.blocks));
  return { answered: asked.filter(ready), open: asked.filter((s) => !ready(s)) };
}

/** A list where every line is "Mud: what to do" becomes pairs. Anything else is left alone. */
export function labelled(list: Block[]): [string, string][] | null {
  const [only] = list;
  if (list.length !== 1 || only.kind !== "list" || only.items.length < 2) return null;
  const pairs = only.items.map((item) => /^([^:]{2,30}): (.+)$/.exec(item));
  return pairs.every((m) => m !== null) ? pairs.map((m) => [m[1], m[2][0].toUpperCase() + m[2].slice(1)]) : null;
}

const number = (digits: string) => Number(digits.replace(/,/g, ""));

/** The worked example in the policies, so the sum on the page always follows the owner's own words. */
export function depositExample(text: string): { percent: number; price: number; delivery: number } | null {
  const percent = /(\d+)% of the rug/.exec(text);
  const example = /KES ([\d,]+) rug with KES ([\d,]+) delivery/.exec(text);
  return percent && example ? { percent: Number(percent[1]), price: number(example[1]), delivery: number(example[2]) } : null;
}

/** Days for two reminders and then a cancellation, when the text says exactly that. */
export function reminderDays(text: string): number[] | null {
  const days = [...text.matchAll(/after (\d+) days/g)].map((m) => Number(m[1]));
  return days.length === 3 && days[0] < days[1] && days[1] < days[2] && /remind/i.test(text) && /cancel/i.test(text) ? days : null;
}

export type PageText = "about" | "care" | "faq" | "policies";

export const DRAFTS: Record<PageText, string> = {
  about: `Boho Rugs is a rug tufting studio based in Nairobi, Kenya. We make one of one rugs by hand for beautiful homes.

The studio opened on 12 September 2025, and it’s a one-person workshop. The person who answers your message is the person who makes your rug, from the first sketch to the final trim.

Some rugs are our own designs. Others start with you: a photo, a sketch, a logo, a character you love, or an idea you can only describe. Either way, each rug is made once.

Here’s every step, from your picture to your floor.

# 1. Your idea
It starts with a picture. Send us a photo, a drawing, a logo or a screenshot, with the size you’d like. If you only have an idea, describe it and we’ll find the design together.

# 2. The mockup
A photo has thousands of colours and tiny details, and yarn can’t hold them all. So we redraw it as a mockup, with bold shapes and a few solid colours, and settle it with you before anything else happens.

# 3. Finding the yarn
The mockup tells us which colours the rug needs and roughly how much of each. Then we go out and get the yarn. It’s acrylic, which is soft underfoot, comes in a wide range of colours and is easy to spot clean.

# 4. Projecting and outlining
We stretch monk’s cloth, a strong cotton weave, over the frame until it’s tight. We project the mockup onto it at full size, then draw around every shape with a marker pen.

# 5. Tufting
This is where the rug appears. A tufting gun, steered by hand, punches yarn through the cloth thousands of times. We fill in one colour at a time, with the rows close together so the rug feels full and thick.

# 6. Gluing and drying
Glue is spread across the whole back to hold every tuft in place. Then we leave it alone until it’s fully dry.

# 7. Cutting it out
Once the glue is dry, the rug is cut out of the frame. Rugs share one big cloth, so yours comes out when all of them are finished.

# 8. Backing fabric
A non-slip backing fabric goes on next. It covers the glue, gives the rug a clean finish and helps it stay put on your floor.

# 9. Shaving and carving
A freshly tufted rug is shaggy and uneven. We shave the top level, then carve along the lines between colours. That makes the edges crisp and gives the design its raised look.

# 10. Final check and delivery
Stray strands are trimmed, loose fluff is vacuumed out and the whole rug is checked. You see photos or video of it finished, then it’s on its way to you. You pay the balance when it arrives.`,
  care: `Your rug is acrylic yarn, tufted by hand through monk’s cloth, glued at the back and finished with a non-slip backing fabric. Acrylic is easy to look after. The glue and the cloth are the parts to protect, so keep the back dry and keep heat away.

# Every week
- Vacuum with suction only. Turn off the spinning brush, because it can pull the yarn out.
- Run your hand over the rug to find the smooth direction, and vacuum that way.
- Take small rugs outside and give them a gentle shake.

# When something spills
- Lift off anything solid, then press a clean, dry white cloth on the spill straight away. Don’t rub.
- Mix a drop of clear, mild dish soap into a cup of cool water. Test it on a hidden corner first.
- Dampen a cloth, wring it out well and dab from the outside of the mark towards the middle.
- Dab again with plain cool water to take the soap out.
- Press with a dry towel, then let the rug dry flat with air moving around it, out of strong sun.

# Tougher marks
- Mud: let it dry completely, scrape it off gently with a spoon, then vacuum.
- Oil or grease: sprinkle on baking soda or cornflour, wait 15 minutes, vacuum, then dab with the soapy water.
- Tea or coffee: blot, then dab with the soapy water. If a mark stays, add a teaspoon of white vinegar to the cup.
- Pet accidents: blot straight away and use a cleaner made for pet stains. Heat sets the stain and the smell.

# If the rug gets soaked
Lay it flat on dry towels and press the water out from both sides. Don’t wring it or hang it up wet, because the weight can stretch it. Dry it flat in the shade with a fan or open windows, then turn it over. The cloth inside the rug stays damp longer than the yarn, so wait until the back is dry all the way through before you put it down again.

# Please don’t
- Put it in a washing machine or tumble dryer.
- Soak it, hose it down or steam clean it.
- Use hot water. It can shrink the cloth your rug is tufted on.
- Use bleach or strong stain removers.
- Use an iron or hair dryer on it. Heat can damage acrylic yarn and loosen the glue.
- Pull a loose strand. Snip it level with scissors.
- Keep it somewhere that is often wet, like a bathroom.

# Keep it looking good
- A new rug sheds a little fluff for the first few weeks. It’s left over from shaving, and it settles with vacuuming.
- Turn the rug round every few months so it wears evenly.
- The backing grips best on a clean, dry floor, so sweep underneath now and then.
- To store it, roll it loosely with the yarn on the inside. Folding can crack the glue.

# Using a carpet cleaner
Tell them first that this is a glue-backed, hand-tufted acrylic rug. Ask for a low-moisture clean, with no soaking and no steam. If you’re not sure about a stain, send us a photo before you try anything.`,
  faq: `# Can you make a rug from my picture?
Yes. Send it on WhatsApp with the size you want and we’ll tell you if it works as a rug.

# How much does a custom rug cost?
Every design is different, so we price each one ourselves. Send your idea and we’ll reply with a price.

# How long does it take?
Usually around a week. It depends on the design, and on the other rugs on the frame with yours. They share one cloth, 1.5 × 2 m, and none of them can be cut out until all of them are finished. We give you a finish date with your price.

# Do I pay everything at once?
For a custom rug you pay a 50% deposit before we start. We show you the finished rug before we send it, and you pay the balance when it arrives.

# Do you deliver?
Yes, anywhere in Kenya. An independent courier brings the rug to you, so the fee depends on where you are. We agree it with you before we send the rug. We don’t deliver outside Kenya yet, but we’re working on it.

# Can I collect my rug?
Not yet. For now, every rug is delivered straight to you. We’re working on a pickup option.

# Can you make a second one the same?
Each rug is one of one, but we’re happy to make something like it.`,
  policies: `# Custom rugs: price and deposit
- Every design is different, so we price each rug ourselves. A price we give you holds for 7 days.
- You pay a deposit of 50% of the rug’s price to confirm your order. Work starts only once it’s paid.
- We give you a finish date with your price. If it changes, we’ll tell you.

# Paying the balance
- We show you photos or video of the finished rug before we send it.
- You pay the balance when your rug arrives. That’s the rest of the price plus the delivery fee. Look the rug over first, then pay by M-Pesa before the courier leaves.
- For example, on a KES 12,000 rug with KES 500 delivery, the deposit is KES 6,000 and the balance is KES 6,500.

# If we don’t hear from you
When your rug is ready we’ll message you to arrange delivery. If you don’t reply, we’ll remind you after 3 days and again after 7 days. If we still haven’t heard from you after 14 days, we may cancel the order, keep the deposit and sell the rug.

# If you cancel
- Before work has started, you get your deposit back.
- Once work has started we keep the deposit, because the yarn and time are already spent.

# If we can’t finish your rug
If we can’t finish your order, you get all your money back.

# Rugs in the shop
Each one is one of one. You pay the full price plus delivery before we send it.

# Delivery
The delivery fee depends on where you are. We agree it with you, and check your address, before the rug leaves us.

# If something is wrong
Message us on WhatsApp as soon as your rug arrives, with photos of the problem, so we can sort it out with you.

# Your privacy
When you message us we use your name, number, address and photos only to make and deliver your order. Ask us and we’ll delete them. We show photos of rugs we’ve made, and we’ll ask first if the design is personal to you.`,
};
