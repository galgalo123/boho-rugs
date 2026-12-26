import { hasSamples } from "@/lib/public";

/** Goes away by itself once every sample rug has been deleted. */
export async function SampleNotice() {
  if (!(await hasSamples())) return null;
  return (
    <aside aria-label="Notice" className="bg-mist px-5 py-2 text-center text-sm">
      Design preview. The sample rugs, names, prices and photos are made up.
    </aside>
  );
}
