// Read/write helpers for the JSON data files under /data.
//
// These files are committed to git for transparency, so every weekly change is
// visible in the repository history. The update scripts (and the cron routes)
// write to them; the Next.js pages read from them at request time.

import { promises as fs } from "fs";
import path from "path";
import { config } from "./config";
import type {
  PerformanceHistory,
  PortfolioHistory,
  PortfolioSnapshot,
} from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const PORTFOLIO_FILE = path.join(DATA_DIR, "portfolio-history.json");
const PERFORMANCE_FILE = path.join(DATA_DIR, "performance-history.json");

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(file, "utf-8");
    const trimmed = raw.trim();
    if (!trimmed) return fallback;
    return JSON.parse(trimmed) as T;
  } catch {
    return fallback;
  }
}

async function writeJson(file: string, value: unknown): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(file, JSON.stringify(value, null, 2) + "\n", "utf-8");
}

export function readPortfolioHistory(): Promise<PortfolioHistory> {
  return readJson<PortfolioHistory>(PORTFOLIO_FILE, {
    start_date: config.startDate,
    snapshots: [],
  });
}

export function writePortfolioHistory(history: PortfolioHistory): Promise<void> {
  return writeJson(PORTFOLIO_FILE, history);
}

export function readPerformanceHistory(): Promise<PerformanceHistory> {
  return readJson<PerformanceHistory>(PERFORMANCE_FILE, {
    start_date: config.startDate,
    points: [],
  });
}

export function writePerformanceHistory(
  history: PerformanceHistory,
): Promise<void> {
  return writeJson(PERFORMANCE_FILE, history);
}

/** Most recent (current) portfolio snapshot, or null if none yet. */
export async function getCurrentSnapshot(): Promise<PortfolioSnapshot | null> {
  const history = await readPortfolioHistory();
  if (history.snapshots.length === 0) return null;
  return history.snapshots[history.snapshots.length - 1];
}
