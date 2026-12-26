import { randomBytes } from "node:crypto";
import { appendFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { savePassword } from "@/lib/auth";

let hidden = false;
const screen = new Writable({
  write(chunk, _encoding, done) {
    if (!hidden) process.stdout.write(chunk);
    done();
  },
});
const input = createInterface({ input: process.stdin, output: screen, terminal: process.stdin.isTTY });
const lines = input[Symbol.asyncIterator]();

/** Shows the question but not what is typed. */
async function ask(question: string): Promise<string> {
  process.stdout.write(question);
  hidden = true;
  const { value } = await lines.next();
  hidden = false;
  process.stdout.write("\n");
  return value ?? "";
}

async function main() {
  console.log("Choose a password for your admin pages. Nothing shows while you type, which is normal.");
  const password = await ask("New password (at least 10 characters): ");
  if ((await ask("Type it again: ")) !== password) throw new Error("Those two don't match, so nothing was changed. Try again.");
  await savePassword(password);

  if (!process.env.SESSION_SECRET) {
    // Keeps sign-ins private to this website. Git ignores this file.
    appendFileSync(".env.local", `\nSESSION_SECRET=${randomBytes(32).toString("hex")}\n`);
  }
  console.log("Password saved. Start the website and sign in at /admin.");
}

main().then(
  () => process.exit(0),
  (error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  },
);
