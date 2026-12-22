// Daily AI spending ceiling for every Anthropic call the Worker makes (Gigi drafting now; organization search next).
//
// How it works:
//   - Before a call: if today's estimated spend (UTC day) has reached the ceiling, the call is refused
//     and the tool falls back (Gigi: "write it myself"; search: the copy-and-paste prompt).
//   - After a call: the cost is worked out from the token counts Anthropic returns (plus web searches)
//     and added to today's total in D1 (table ai_spend).
//   - The first time a day passes ALERT_SHARE of the ceiling, team@ gets one email.
// The backstop above this is the $75/month limit on the "Gateway for Good Tools" workspace in the Anthropic Console.
//
// To change the ceiling: edit AI_DAILY_CEILING_USD (one place).

export const AI_DAILY_CEILING_USD = 3;
const ALERT_SHARE = 0.5;
const ALERT_TO = "team@gatewayforgood.com";

// US dollars per million tokens (platform.claude.com pricing, checked Dec 22, 2026).
const PRICES = {
  "claude-sonnet-5-5": { in: 2, out: 10 },
  "claude-sonnet-5-6": { in: 2, out: 10 },
  "claude-haiku-5-5": { in: 0.1, out: 0.5 },
  "claude-opus-5-5": { in: 4, out: 20 },
};
const UNKNOWN_PRICE = { in: 4, out: 20 }; // an unlisted model is counted at the highest price, never under
const WEB_SEARCH_USD = 0.01; // $10 per 1,000 searches

const day = () => new Date().toISOString().slice(0, 10);

async function ensureTable(env) {
  await env.DB.prepare(
    "CREATE TABLE IF NOT EXISTS ai_spend (day TEXT PRIMARY KEY, usd REAL DEFAULT 0, calls INTEGER DEFAULT 0, refused INTEGER DEFAULT 0, alerted_at TEXT)"
  ).run();
}

export function costOf(model, usage) {
  const p = PRICES[model] || UNKNOWN_PRICE;
  const u = usage || {};
  // Cache reads/writes are counted at the full input price (slightly high, never low).
  const inTok = (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0);
  const outTok = u.output_tokens || 0;
  const searches = (u.server_tool_use && u.server_tool_use.web_search_requests) || 0;
  return (inTok * p.in + outTok * p.out) / 1e6 + searches * WEB_SEARCH_USD;
}

export async function spentToday(env) {
  await ensureTable(env);
  const row = await env.DB.prepare("SELECT usd FROM ai_spend WHERE day = ?").bind(day()).first();
  return row ? row.usd : 0;
}

// Returns { ok: true } or { ok: false } when the day's ceiling is reached (and counts the refusal).
export async function aiAllowed(env) {
  const spent = await spentToday(env);
  if (spent < AI_DAILY_CEILING_USD) return { ok: true, spent };
  await env.DB.prepare(
    "INSERT INTO ai_spend (day, refused) VALUES (?, 1) ON CONFLICT(day) DO UPDATE SET refused = refused + 1"
  ).bind(day()).run();
  return { ok: false, spent };
}

// Record a finished call. sendEmail(env, to, subject, html, text) is passed in to avoid a circular import.
// bucket: leave out for normal use (today's total). A named bucket (e.g. "find-test") is tracked on its own,
// doesn't count toward the daily ceiling and sends no alert.
export async function recordAiCall(env, ctx, model, usage, sendEmail, bucket) {
  const usd = costOf(model, usage);
  await ensureTable(env);
  const row = await env.DB.prepare(
    "INSERT INTO ai_spend (day, usd, calls) VALUES (?, ?, 1) ON CONFLICT(day) DO UPDATE SET usd = usd + excluded.usd, calls = calls + 1 RETURNING usd, alerted_at"
  ).bind(bucket || day(), usd).first();
  if (!bucket && row && !row.alerted_at && row.usd >= AI_DAILY_CEILING_USD * ALERT_SHARE && sendEmail && env.RESEND_API_KEY) {
    // Claim the alert first so two calls at once can't both send it.
    const claim = await env.DB.prepare(
      "UPDATE ai_spend SET alerted_at = ? WHERE day = ? AND alerted_at IS NULL"
    ).bind(new Date().toISOString(), day()).run();
    if (claim.meta && claim.meta.changes) {
      const subject = `AI spending today has passed $${(AI_DAILY_CEILING_USD * ALERT_SHARE).toFixed(2)}`;
      const text = `Today's estimated AI spending for the Gateway for Good tools is $${row.usd.toFixed(2)} (UTC day ${day()}).\n\n` +
        `The daily ceiling is $${AI_DAILY_CEILING_USD.toFixed(2)}. When it's reached, Gigi's drafting and the organization search pause until midnight UTC, ` +
        `and people can still write their statement themselves or copy the search prompt.\n\n` +
        `If this is real use, raise AI_DAILY_CEILING_USD in cloudflare/ai-budget.js (and the monthly limit in the Anthropic Console if needed). ` +
        `If it looks like bots, check the admin page.`;
      const html = text.split("\n\n").map((p) => `<p style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5">${p}</p>`).join("");
      const send = sendEmail(env, ALERT_TO, subject, html, text).catch(() => {});
      if (ctx && ctx.waitUntil) ctx.waitUntil(send); else await send;
    }
  }
  return usd;
}
