import { spawn } from "node:child_process";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, test } from "vitest";
import { lockFolder } from "@/db/lock";

test("only one running program can use the storage, and a crashed one does not block it", async () => {
  const dir = await mkdtemp(join(tmpdir(), "boho-lock-"));
  const lock = join(dir, "db.lock");
  const other = spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"]);
  try {
    await writeFile(lock, String(other.pid));
    expect(() => lockFolder(lock)).toThrow("already using the rug storage");

    const ended = new Promise((resolve) => other.once("exit", resolve));
    other.kill();
    await ended;
    lockFolder(lock);
    lockFolder(lock); // the same program may ask again
  } finally {
    other.kill();
    await rm(dir, { recursive: true, force: true });
  }
});
