import { randomUUID } from "node:crypto";
import { isLookOnly } from "./look-only";

// The one place that knows who carries the money. To take real payments, add another provider here that asks the
// bank to send the prompt, and a route that checks the bank's answer and passes it to `settlePayment`.

export type Prompt = { paymentId: string; phone: string; amountKes: number; reference: string };

export interface MpesaProvider {
  name: string;
  /** Asks for a prompt on the customer's phone. The answer comes later. Gives back the provider's own reference. */
  prompt(request: Prompt): Promise<string>;
}

export const TEST_PROVIDER = "test";

/** Sends nothing and moves no money. The order page shows a pretend phone instead. */
const testProvider: MpesaProvider = { name: TEST_PROVIDER, prompt: async () => `test-${randomUUID()}` };

/**
 * Test payments work only with the storage on the owner's own computer. Online there is no provider yet, so the site
 * offers WhatsApp instead, and nobody can get a rug with pretend money.
 */
export const mpesa = (): MpesaProvider | null => (process.env.DATABASE_URL || isLookOnly() ? null : testProvider);
