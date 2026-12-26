import { createServer, type AddressInfo } from "node:net";
import { expect, test } from "vitest";
import { openOnline } from "@/db/online";

const ASKS_FOR_ENCRYPTION = 80877103;

test("the live database is only spoken to over an encrypted connection", async () => {
  const first = Promise.withResolvers<Buffer>();
  const server = createServer((socket) => {
    socket.on("error", () => {});
    socket.once("data", (data) => {
      first.resolve(data);
      socket.end("N"); // "No encryption here."
    });
  }).listen(0);
  const sql = openOnline(`postgres://someone:secret@127.0.0.1:${(server.address() as AddressInfo).port}/db`);
  const query = sql`select 1`.then(() => "answered", () => "refused");
  const hello = await first.promise;
  expect(hello.readInt32BE(4)).toBe(ASKS_FOR_ENCRYPTION);
  expect(hello.toString()).not.toContain("someone");
  await sql.end({ timeout: 0 });
  expect(await query).toBe("refused");
  server.close();
});
