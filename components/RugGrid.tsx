import type { Rug } from "@/lib/rugs";
import { RugCard } from "./RugCard";

export function RugGrid({ rugs }: { rugs: Rug[] }) {
  return (
    <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-8 md:gap-y-16">
      {rugs.map((rug, i) => (
        <RugCard key={rug.id} rug={rug} heading="h2" eager={i < 3} sizes="(min-width: 768px) 30vw, 50vw" />
      ))}
    </div>
  );
}
