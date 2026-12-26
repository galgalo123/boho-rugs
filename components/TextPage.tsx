import { blocks, isUnfinished, type PageText } from "@/lib/content";
import { siteSettings } from "@/lib/public";
import { whatsappLink } from "@/lib/whatsapp";

/** A page whose words come from Settings. */
export async function TextPage({ title, page }: { title: string; page: PageText }) {
  const settings = await siteSettings();
  const text = settings[page];
  return (
    <div className="wrap pb-24 pt-10 md:pt-16">
      <h1 className="text-6xl md:text-8xl">{title}</h1>
      <div className="mt-10 max-w-[62ch] space-y-5 text-lg">
        {isUnfinished(text) ? (
          <p>This page is still being written. Ask us anything on WhatsApp in the meantime.</p>
        ) : (
          blocks(text).map((block, i) => {
            if (block.kind === "heading") return <h2 key={i} className="pt-6 text-3xl">{block.text}</h2>;
            if (block.kind === "paragraph") return <p key={i} className="whitespace-pre-line wrap-anywhere">{block.text}</p>;
            return (
              <ul key={i} className="list-disc space-y-2 pl-6 marker:text-yarn">
                {block.items.map((item, n) => (
                  <li key={n} className="wrap-anywhere">{item}</li>
                ))}
              </ul>
            );
          })
        )}
      </div>
      <a href={whatsappLink(settings.whatsappNumber, "Hi Boho Rugs, I have a question.")} target="_blank" rel="noreferrer" className="btn mt-12 border-2 border-ink hover:bg-ink hover:text-paper">
        Ask on WhatsApp
      </a>
    </div>
  );
}
