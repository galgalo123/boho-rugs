import type { Metadata } from "next";
import { RugForm } from "@/components/RugForm";
import { requireOwner } from "@/lib/auth";
import { saveNewRug } from "../../../rug-actions";

export const metadata: Metadata = { title: "Add a rug" };

export default async function NewRugPage() {
  await requireOwner();
  return (
    <>
      <h1 className="text-4xl md:text-5xl">Add a rug</h1>
      <p className="mb-8 mt-3 text-soft">Start with the details. Photos come right after you save.</p>
      <RugForm button="Save and add photos" save={saveNewRug} />
    </>
  );
}
