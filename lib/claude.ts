// Claude API wrapper. Builds the weekly portfolio-selection prompt, calls the
// Anthropic Messages API, and parses the JSON the model returns.
//
// The model is instructed to emit a single JSON object. We defensively extract
// the first balanced JSON block in case the model wraps it in prose or fences.

import Anthropic from "@anthropic-ai/sdk";
import { config, TARGET_HOLDINGS } from "./config";
import type { Holding, PortfolioChange } from "./types";

export interface SelectionInputs {
  stockUniverse: unknown;
  smartMoney: unknown;
  apacMacro: unknown;
  previousPortfolio: { holdings: Holding[] } | null;
}

export interface SelectionResult {
  rationale: string;
  holdings: Holding[];
  changes_from_previous: PortfolioChange[];
  raw: string;
}

const DISCLAIMER =
  "This is a PUBLIC LONG-RUNNING PROJECT for tracking your stock selection ability. " +
  "This is NOT real trading. NOT investment advice.";

function trunc(value: unknown, max = 12_000): string {
  const s = typeof value === "string" ? value : JSON.stringify(value ?? null, null, 0);
  return s.length > max ? s.slice(0, max) + " …[truncated]" : s;
}

export function buildPrompt(inputs: SelectionInputs): string {
  return `You are a portfolio manager building a ${TARGET_HOLDINGS}-stock paper portfolio for the coming week.

${DISCLAIMER}

INPUTS:
- Current market data (osd /api/stocks): ${trunc(inputs.stockUniverse)}
- Smart money flows (smartmoneyscreener): ${trunc(inputs.smartMoney)}
- APAC macro context (APAC Macro Dashboard): ${trunc(inputs.apacMacro)}
- Previous portfolio: ${trunc(inputs.previousPortfolio ?? "none (this is the first week)")}

OUTPUT (respond with ONLY a single valid JSON object, no markdown fences):
{
  "rationale": "2-3 paragraph overall thesis for this week",
  "holdings": [
    {
      "ticker": "NVDA",
      "weight": 0.1,
      "thesis": "1-2 paragraph reasoning",
      "entry_basis": "what data supports this entry"
    }
  ],
  "changes_from_previous": [
    { "action": "added", "ticker": "X", "reason": "..." },
    { "action": "removed", "ticker": "Y", "reason": "..." },
    { "action": "weight_changed", "ticker": "Z", "from": 0.05, "to": 0.10, "reason": "..." }
  ]
}

CONSTRAINTS:
- Exactly ${TARGET_HOLDINGS} holdings
- Total weight = 1.0
- Mix of large-cap, mid-cap, and at least 1 tokenized stock (xStock) candidate
- Reference recent data points specifically
- Honest about uncertainty`;
}

/** Extract the first balanced top-level JSON object from arbitrary text. */
export function extractJson(text: string): string {
  const start = text.indexOf("{");
  if (start === -1) throw new Error("no JSON object found in model output");
  let depth = 0;
  let inStr = false;
  let escaped = false;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (inStr) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') inStr = true;
    else if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) return text.slice(start, i + 1);
    }
  }
  throw new Error("unterminated JSON object in model output");
}

export async function selectPortfolio(
  inputs: SelectionInputs,
): Promise<SelectionResult> {
  if (!config.anthropic.apiKey) {
    throw new Error("ANTHROPIC_API_KEY is not set");
  }
  const client = new Anthropic({ apiKey: config.anthropic.apiKey });
  const prompt = buildPrompt(inputs);

  const message = await client.messages.create({
    model: config.anthropic.model,
    max_tokens: 8000,
    messages: [{ role: "user", content: prompt }],
  });

  const text = message.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("\n")
    .trim();

  const parsed = JSON.parse(extractJson(text)) as Omit<SelectionResult, "raw">;

  if (!Array.isArray(parsed.holdings)) {
    throw new Error("model output missing holdings array");
  }

  return {
    rationale: parsed.rationale ?? "",
    holdings: parsed.holdings,
    changes_from_previous: Array.isArray(parsed.changes_from_previous)
      ? parsed.changes_from_previous
      : [],
    raw: text,
  };
}

/** Optional: summarise a deep IC memo into a short thesis (used by stock pages). */
export async function summarizeMemo(ticker: string, memo: unknown): Promise<string> {
  if (!config.anthropic.apiKey) return "";
  const client = new Anthropic({ apiKey: config.anthropic.apiKey });
  const message = await client.messages.create({
    model: config.anthropic.model,
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content: `Summarise this IC memo for ${ticker} into a concise 2-paragraph investment thesis. This is a paper portfolio, not investment advice.\n\n${trunc(memo, 16000)}`,
      },
    ],
  });
  return message.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("\n")
    .trim();
}
