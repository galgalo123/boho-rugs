import type { Block } from "@/lib/content";

/** The owner's paragraphs and lists, as plain text. */
export function PageBlocks({ blocks }: { blocks: Block[] }) {
  return blocks.map((block, i) => {
    if (block.kind === "heading") return <h2 key={i} className="pt-6 text-3xl">{block.text}</h2>;
    if (block.kind === "paragraph") return <p key={i} className="whitespace-pre-line wrap-anywhere">{block.text}</p>;
    return (
      <ul key={i} className="list-disc space-y-2 pl-6 marker:text-yarn">
        {block.items.map((item, n) => (
          <li key={n} className="wrap-anywhere">{item}</li>
        ))}
      </ul>
    );
  });
}
