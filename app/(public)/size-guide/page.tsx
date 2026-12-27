import type { Metadata } from "next";
import { CustomInvite } from "@/components/CustomInvite";
import { RoomPlanner } from "@/components/RoomPlanner";
import { SHAPE_LABELS } from "@/lib/forms";
import { parseLength, type Shape } from "@/lib/size";

export const metadata: Metadata = { title: "Size guide", description: "Enter your room and a rug size to see it drawn to scale, and how much floor it covers." };

const USUAL = { lengthCm: 121.92, widthCm: 182.88, shape: "rectangle" as Shape };

// Waits for the current details, as the layout above explains.
export const instant = false;

export default async function SizeGuide({ searchParams }: PageProps<"/size-guide">) {
  const { length, width, shape } = await searchParams;
  const cm = (value: unknown) => {
    const rounded = Math.round(Number(value) * 100) / 100;
    const size = parseLength(String(rounded), "cm");
    return size.ok ? size.cm : null;
  };
  const [lengthCm, widthCm] = [cm(length), cm(width)];
  const known = typeof shape === "string" && Object.hasOwn(SHAPE_LABELS, shape);
  const start = lengthCm && widthCm && known ? { lengthCm, widthCm, shape: shape as Shape } : USUAL;

  return (
    <div className="wrap pb-24 pt-10 md:pt-16">
      <h1 className="text-6xl md:text-8xl">Size guide</h1>
      <p className="mt-4 max-w-[52ch] text-lg">Pick a room, type its size, and see how a rug will sit in it. Everything is drawn to scale.</p>
      <RoomPlanner key={`${start.lengthCm}-${start.widthCm}-${start.shape}`} start={start} />
      <CustomInvite title="Know your size? We’ll make the rug." />
    </div>
  );
}
