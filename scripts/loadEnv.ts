// Minimal .env loader for CLI scripts (no dependency on dotenv).
// Loads .env.local then .env (without overriding already-set process.env vars).
// Next.js handles env loading for the web app; this is only for `tsx scripts/*`.

import { existsSync, readFileSync } from "fs";
import path from "path";

function parseAndApply(file: string): void {
  if (!existsSync(file)) return;
  const content = readFileSync(file, "utf-8");
  for (const rawLine of content.split("\n")) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

export function loadEnv(): void {
  const cwd = process.cwd();
  parseAndApply(path.join(cwd, ".env.local"));
  parseAndApply(path.join(cwd, ".env"));
}
