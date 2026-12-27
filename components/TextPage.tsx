import { blocks, isUnfinished, type PageText } from "@/lib/content";
import { siteSettings } from "@/lib/public";
import { whatsappLink } from "@/lib/whatsapp";
import { PageBlocks } from "./PageBlocks";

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
          <PageBlocks blocks={blocks(text)} />
        )}
      </div>
      <a href={whatsappLink(settings.whatsappNumber, "Hi Boho Rugs, I have a question.")} target="_blank" rel="noreferrer" className="btn mt-12 border-2 border-ink hover:bg-ink hover:text-paper">
        Ask on WhatsApp
      </a>
    </div>
  );
}
