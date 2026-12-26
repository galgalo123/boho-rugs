import { readFileSync, rmSync, writeFileSync } from "node:fs";

function isRunning(pid: number): boolean {
  if (!pid) return false;
  try {
    process.kill(pid, 0); // Signal 0 only checks, it does not stop anything.
    return true;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === "EPERM";
  }
}

/** The local database is damaged if two programs change it at once, so the first one to open it holds this file. */
export function lockFolder(file: string): void {
  try {
    writeFileSync(file, String(process.pid), { flag: "wx" });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
    const holder = Number(readFileSync(file, "utf8"));
    if (holder === process.pid) return;
    if (isRunning(holder)) {
      throw new Error("Another program, probably the website preview, is already using the rug storage. Stop it with Ctrl + C, then try again.");
    }
    writeFileSync(file, String(process.pid));
  }
  process.once("exit", () => rmSync(file, { force: true }));
}
