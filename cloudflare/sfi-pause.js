// "Save and finish later" for the Social Fingerprint Index (version 2).
//   POST /sfi/pause   saves where the person is and emails them a link back to that spot (works on any device, 30 days)
//   POST /sfi/resume  returns the saved spot for a link's token
//   daily cron        one optional reminder, only if they asked for it, are 18+, and haven't come back or finished
//
// The token in the link is the only key. Only its SHA-256 is stored, so the database alone can't open anyone's progress.
// A reminder makes a fresh token (the first link keeps working too).

const RESUME_DAYS = 30;
const REMIND_AFTER_DAYS = 3;
const PAUSES_PER_IP_PER_DAY = 20;
const PAUSE_EMAILS_PER_ADDRESS_PER_DAY = 5;
const RESUMES_PER_IP_PER_DAY = 200;
const DEFAULT_PAGE = "https://www.gatewayforgood.com/social-fingerprint";
const PAGE_HOSTS = ["www.gatewayforgood.com", "gatewayforgood.com", "tools.gatewayforgood.com"];
const AGES = ["13-17", "18-24", "25-34", "35-44", "45-54", "55-64", "65+"];
const STAGE_NAMES = { cause: "Causes", strength: "Strengths", mission: "Mission", action: "Actions" };

const clip = (v, n) => (v == null ? "" : String(v)).trim().slice(0, n);
const cleanEmail = (v) => { const e = clip(v, 200).toLowerCase(); return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) ? e : null; };
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const json = (data, status, headers) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", ...headers } });
const today = () => new Date().toISOString().slice(0, 10);

function newToken() {
  const b = new Uint8Array(24); crypto.getRandomValues(b);
  return btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
async function sha256(s) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
// The link goes back to the page they were on, if it's one of ours; otherwise to the main Social Fingerprint page.
function pageFor(p) {
  try { const u = new URL(p); if (u.protocol === "https:" && PAGE_HOSTS.includes(u.hostname)) return u.origin + u.pathname; } catch {}
  return DEFAULT_PAGE;
}
const linkFor = (page, token) => page + (page.includes("?") ? "&" : "?") + "resume=" + encodeURIComponent(token);

let ready = false;
async function ensureTables(env) {
  if (ready) return;
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS sfi_resume (
    token_hash TEXT PRIMARY KEY, response_id TEXT, email TEXT, first_name TEXT, age_range TEXT, page TEXT, stage TEXT,
    state_json TEXT, remind INTEGER DEFAULT 0, created_at TEXT, expires_at TEXT, resumed_at TEXT, reminded_at TEXT)`).run();
  await env.DB.prepare("CREATE INDEX IF NOT EXISTS sfi_resume_rid ON sfi_resume (response_id)").run();
  for (const col of ["paused_at TEXT", "resumed_at TEXT"]) {
    try { await env.DB.prepare("ALTER TABLE sfi_responses ADD COLUMN " + col).run(); } catch {} // already there
  }
  ready = true;
}

// ---------- POST /sfi/pause ----------
export async function sfiPause(b, request, env, ctx, cors, bump) {
  const rid = clip(b.response_id, 80);
  const email = cleanEmail(b.email);
  if (!rid || !email) return json({ error: "missing_fields" }, 400, cors);
  const age = AGES.includes(b.age_range) ? b.age_range : null;
  if (b.age_range === "under13" || !age) return json({ error: "not_available" }, 400, cors); // under 13: nothing is stored
  if (clip(b.hp, 200)) return json({ ok: true }, 200, cors); // bot: pretend it worked, store nothing
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  if ((await bump(env, "pause:" + ip + ":" + today())) > PAUSES_PER_IP_PER_DAY) return json({ error: "rate_limited" }, 429, cors);
  if ((await bump(env, "pausemail:" + email + ":" + today())) > PAUSE_EMAILS_PER_ADDRESS_PER_DAY) return json({ error: "rate_limited" }, 429, cors);
  let state;
  try { state = JSON.stringify(b.state || null); } catch { state = "null"; }
  if (state === "null" || state.length > 50000) return json({ error: "bad_state" }, 400, cors);
  await ensureTables(env);
  const minor = age === "13-17";
  const remind = !!b.remind && !minor;
  const subscribe = !!b.subscribe && !minor;
  const token = newToken(), now = new Date(), nowIso = now.toISOString();
  const expires = new Date(now.getTime() + RESUME_DAYS * 864e5).toISOString();
  const page = pageFor(b.page), first = clip(b.first_name, 80), stage = clip(b.stage, 20);
  await env.DB.prepare(`INSERT INTO sfi_resume (token_hash, response_id, email, first_name, age_range, page, stage, state_json, remind, created_at, expires_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(await sha256(token), rid, email, first, age, page, stage, state, remind ? 1 : 0, nowIso, expires).run();
  // The response gets the email now (and the opt-in, if ticked), so a pause counts as a contact in the admin page and the Kajabi import.
  try {
    await env.DB.prepare(`UPDATE sfi_responses SET email = COALESCE(email, ?), subscribe = MAX(COALESCE(subscribe, 0), ?), paused_at = COALESCE(paused_at, ?) WHERE response_id = ?`)
      .bind(email, subscribe ? 1 : 0, nowIso, rid).run();
  } catch (e) { console.error("pause update", e); }
  if (env.RESEND_API_KEY) ctx.waitUntil(sendResumeEmail(env, { email, first, stage, link: linkFor(page, token), remind, reminder: false }));
  return json({ ok: true, expires_at: expires }, 200, cors);
}

// ---------- POST /sfi/resume ----------
export async function sfiResume(b, request, env, cors, bump) {
  const token = clip(b.token, 100);
  if (!token) return json({ error: "missing_token" }, 400, cors);
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  if ((await bump(env, "resume:" + ip + ":" + today())) > RESUMES_PER_IP_PER_DAY) return json({ error: "rate_limited" }, 429, cors);
  await ensureTables(env);
  const row = await env.DB.prepare("SELECT response_id, state_json, expires_at, resumed_at FROM sfi_resume WHERE token_hash = ?").bind(await sha256(token)).first();
  if (!row) return json({ error: "not_found" }, 404, cors);
  if (Date.parse(row.expires_at) < Date.now()) return json({ error: "expired" }, 410, cors);
  const done = await env.DB.prepare("SELECT completed FROM sfi_responses WHERE response_id = ?").bind(row.response_id).first();
  const nowIso = new Date().toISOString();
  await env.DB.prepare("UPDATE sfi_resume SET resumed_at = COALESCE(resumed_at, ?) WHERE response_id = ?").bind(nowIso, row.response_id).run();
  try { await env.DB.prepare("UPDATE sfi_responses SET resumed_at = COALESCE(resumed_at, ?) WHERE response_id = ?").bind(nowIso, row.response_id).run(); } catch {}
  let state = null; try { state = JSON.parse(row.state_json); } catch {}
  return json({ ok: true, state, completed: !!(done && done.completed) }, 200, cors);
}

// ---------- daily reminders (cron) ----------
export async function sfiReminders(env) {
  if (!env.RESEND_API_KEY) return { sent: 0 };
  await ensureTables(env);
  const cutoff = new Date(Date.now() - REMIND_AFTER_DAYS * 864e5).toISOString(), nowIso = new Date().toISOString();
  // One row per response: the first pause that asked for a reminder. Never if they came back, finished, or are under 18.
  const { results } = await env.DB.prepare(`SELECT r.* FROM sfi_resume r
    LEFT JOIN sfi_responses s ON s.response_id = r.response_id
    WHERE r.remind = 1 AND r.reminded_at IS NULL AND r.resumed_at IS NULL AND r.created_at < ? AND r.expires_at > ?
      AND COALESCE(s.completed, 0) = 0 AND r.age_range <> '13-17'
      AND NOT EXISTS (SELECT 1 FROM sfi_resume x WHERE x.response_id = r.response_id AND (x.reminded_at IS NOT NULL OR x.resumed_at IS NOT NULL))
    ORDER BY r.created_at LIMIT 50`).bind(cutoff, nowIso).all();
  const seen = new Set(); let sent = 0;
  for (const r of results || []) {
    if (seen.has(r.response_id)) continue; seen.add(r.response_id);
    const token = newToken();
    await env.DB.prepare(`INSERT INTO sfi_resume (token_hash, response_id, email, first_name, age_range, page, stage, state_json, remind, created_at, expires_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`).bind(await sha256(token), r.response_id, r.email, r.first_name, r.age_range, r.page, r.stage, r.state_json, nowIso, r.expires_at).run();
    await env.DB.prepare("UPDATE sfi_resume SET reminded_at = ? WHERE response_id = ?").bind(nowIso, r.response_id).run();
    await sendResumeEmail(env, { email: r.email, first: r.first_name, stage: r.stage, link: linkFor(r.page, token), remind: false, reminder: true, expires: r.expires_at });
    sent++;
  }
  return { sent };
}

// ---------- the email ----------
async function sendResumeEmail(env, o) {
  const hi = o.first ? `Hi ${esc(o.first)},` : "Hi,";
  const where = STAGE_NAMES[o.stage] ? `You're on <b>Stage ${Object.keys(STAGE_NAMES).indexOf(o.stage) + 1} of 4: ${STAGE_NAMES[o.stage]}</b>.` : "";
  const until = new Date(o.expires || Date.now() + RESUME_DAYS * 864e5).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  const lead = o.reminder
    ? `Your Social Fingerprint&reg; is waiting right where you left off. ${where} It takes just a few more minutes to see your full report.`
    : `Your Social Fingerprint&reg; progress is saved. ${where} Tap the button whenever you're ready, on any phone or computer, and you'll pick up right where you stopped.`;
  const html = `<!doctype html><html><body style="margin:0;background:#f3f5ef;font-family:Helvetica,Arial,sans-serif;color:#1d2a1f">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f5ef"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px">
<tr><td style="background:#1b5e20;border-radius:16px 16px 0 0;padding:22px 28px;color:#ffffff;font-size:13px;letter-spacing:1.5px;font-weight:bold">GATEWAY FOR GOOD&reg; &middot; SOCIAL FINGERPRINT&reg; INDEX</td></tr>
<tr><td style="padding:28px 28px 8px;font-size:22px;font-weight:bold;font-family:Georgia,serif">${o.reminder ? "Ready to finish your Social Fingerprint?" : "Pick up where you left off"}</td></tr>
<tr><td style="padding:4px 28px 0;font-size:16px;line-height:1.5">${hi}</td></tr>
<tr><td style="padding:8px 28px 0;font-size:16px;line-height:1.5">${lead}</td></tr>
<tr><td style="padding:22px 28px"><a href="${esc(o.link)}" style="display:inline-block;background:#2e7d32;color:#ffffff;text-decoration:none;font-weight:bold;font-size:16px;padding:14px 22px;border-radius:12px">Continue my Social Fingerprint</a></td></tr>
<tr><td style="padding:0 28px 6px;font-size:13px;color:#5d6b5f;line-height:1.5">This link works until ${until}. It's yours alone, so please don't forward it.${o.remind ? " We'll send one reminder in a few days if you haven't finished." : ""}</td></tr>
<tr><td style="padding:14px 28px 24px;font-size:12px;color:#8a8f88;line-height:1.5;border-top:1px solid #e4e9df">You're getting this because you asked us to save your progress at gatewayforgood.com. Questions? Reply to this email. <a href="https://www.gatewayforgood.com/privacy-policy" style="color:#5d6b5f">Privacy Policy</a></td></tr>
</table></td></tr></table></body></html>`;
  const text = `${o.first ? "Hi " + o.first + "," : "Hi,"}\n\n${o.reminder ? "Your Social Fingerprint is waiting right where you left off." : "Your Social Fingerprint progress is saved."} Continue here, on any device:\n${o.link}\n\nThis link works until ${until}. Please don't forward it.\n\nGateway for Good`;
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: "Gateway for Good <team@gatewayforgood.com>", to: [o.email], reply_to: "team@gatewayforgood.com",
      subject: o.reminder ? "Your Social Fingerprint is waiting" : "Pick up your Social Fingerprint where you left off",
      html, text, tags: [{ name: "tool", value: "social-fingerprint-resume" }] }),
  });
  if (!r.ok) console.error("resume email", r.status, await r.text().catch(() => ""));
  return r.status;
}
