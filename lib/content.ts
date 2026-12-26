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
  about: `Boho Rugs is a rug tufting studio based in Nairobi, Kenya. We make one of one rugs by hand for beautiful homes.

The studio opened on 12 September 2025, and it’s a one-person workshop. The person who answers your message is the person who makes your rug, from the first sketch to the final trim.

Some rugs are our own designs. Others start with you: a photo, a sketch, a logo, a character you love, or an idea you can only describe. Either way, each rug is made once.

Here’s how yours goes from an idea to your floor.

# 1. Design and size
We settle the picture, the size and the shape with you. Very thin lines and tiny letters get lost in yarn, so we simplify the design where it needs it. Then you get a price and a finish date.

# 2. Choosing the yarn
We match your colours to acrylic yarn. It’s soft underfoot, comes in a wide range of colours and is easy to spot clean. We gather enough of each colour before starting, because the same colour can look slightly different from one batch to the next.

# 3. Setting up the frame
Strong tufting cloth is stretched over a frame until it’s tight as a drum. Your design is traced onto it in reverse, because a rug is tufted from the back.

# 4. Tufting
This is where the rug appears. A tufting gun, steered by hand, punches yarn through the cloth thousands of times. Each shape is outlined and filled in one colour at a time, with the rows close together so the rug feels full and thick.

# 5. Gluing and backing
Glue is spread across the back to lock every tuft in place, then left to dry fully. The rug comes off the frame, the edges are tidied, and a non-slip backing fabric goes on. It covers the glue, gives a clean finish and helps the rug stay put.

# 6. Shaving and carving
A freshly tufted rug is shaggy and uneven. We shave the top level, then carve along the lines between colours. Carving makes the edges crisp, brings out the finer details and gives the design its raised look.

# 7. Final check and delivery
Stray strands are trimmed, loose fluff is vacuumed out and the whole rug is checked. For a custom rug, you see photos or video of it finished before you pay the balance. Then it’s on its way to you, ready to roll out.`,
  care: `Your rug is tufted by hand with acrylic yarn, glued at the back and finished with a non-slip backing fabric. Acrylic is easy to look after. The glue is the part to protect, so keep the back dry and keep heat away.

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
Lay it flat on dry towels and press the water out from both sides. Don’t wring it or hang it up wet, because the weight can stretch it. Dry it flat in the shade with a fan or open windows, then turn it over so the back dries fully too.

# Please don’t
- Put it in a washing machine or tumble dryer.
- Soak it, hose it down or steam clean it.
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
