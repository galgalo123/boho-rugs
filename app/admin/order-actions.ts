"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireOwner } from "@/lib/auth";
import { FEE_PROBLEM, readFee, readOrderForm, type OrderField } from "@/lib/forms";
import type { Stage } from "@/lib/order-rules";
import { cancelOrder, clearProblem, createCustomOrder, moveOn, setDelivery } from "@/lib/orders";
import type { FormState } from "./rug-actions";

/** Makes every page show the change. */
const changed = () => revalidatePath("/", "layout");

export async function saveNewOrder(_previous: FormState<OrderField>, form: FormData): Promise<FormState<OrderField>> {
  await requireOwner();
  const read = readOrderForm(form);
  if (!read.ok) return { errors: read.errors, saved: false };
  const id = await createCustomOrder(read.input);
  changed();
  redirect(`/admin/orders/${id}`);
}

export async function saveDelivery(id: string, _previous: FormState<"delivery">, form: FormData): Promise<FormState<"delivery">> {
  await requireOwner();
  const fee = readFee(String(form.get("delivery") ?? ""));
  if (fee === null || fee === undefined) return { errors: { delivery: FEE_PROBLEM }, saved: false };
  if (!(await setDelivery(id, fee))) return { errors: { delivery: "The customer has already paid more than that, or the order is closed." }, saved: false };
  changed();
  return { errors: {}, saved: true };
}

export async function moveOrderOn(id: string, from: Stage): Promise<void> {
  await requireOwner();
  await moveOn(id, from);
  changed();
}

export async function closeOrder(id: string): Promise<void> {
  await requireOwner();
  await cancelOrder(id);
  changed();
  redirect(`/admin/orders/${id}`);
}

export async function problemSorted(id: string): Promise<void> {
  await requireOwner();
  await clearProblem(id);
  changed();
}
