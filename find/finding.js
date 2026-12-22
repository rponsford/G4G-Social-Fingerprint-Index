/* Find Organizations by Gateway for Good. Embed on any page with:
 *   <div id="finding-organizations"></div>
 *   <script src="https://tools.gatewayforgood.com/find/finding-organizations.js" defer></script>
 * Edit the source in finding-organizations.src.html, not this file. */
(function(){
var HOST = document.getElementById("finding-organizations");
if (!HOST || HOST.shadowRoot) return;
var ROOT = HOST.attachShadow({ mode: "open" });
ROOT.innerHTML = "<style>:host {\n  display: block;\n  color-scheme: light;\n  --bg: #f5f3e6; --panel: #fffdf5; --ink: #1f2a22; --muted: #5d6a60; --line: #ddd8c3;\n  --green: #2e7d32; --green-ink: #1b5e20; --green-soft: #e3efe0;\n  --sky: #00a8e8; --sky-soft: #e2f4fc; --gold: #c98a00; --gold-soft: #fbf1d6;\n  --f-body: system-ui, -apple-system, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif;\n  --f-quote: Georgia, \"Iowan Old Style\", \"Palatino Linotype\", serif;\n  --r: 14px;\n}\n.gl-body { background: var(--bg); color: var(--ink); font-family: var(--f-body); font-size: 16px; line-height: 1.55; }\n*, *::before, *::after { box-sizing: border-box; }\n[hidden] { display: none !important; }\n.wrap { max-width: 760px; margin: 0 auto; padding: 18px 14px 56px; display: flex; flex-direction: column; gap: 16px; }\n.card { background: var(--panel); border: 1px solid var(--line); border-radius: var(--r); padding: 22px 20px; display: flex; flex-direction: column; gap: 16px; box-shadow: 0 1px 2px rgba(46,60,40,.06); }\nh1 { font-size: clamp(25px, 5vw, 33px); line-height: 1.15; margin: 0; color: var(--green-ink); letter-spacing: -.01em; text-wrap: balance; }\nh2 { font-size: 20px; margin: 0; color: var(--green-ink); text-wrap: balance; }\nh3 { font-size: 15px; margin: 0; color: var(--green-ink); }\np { margin: 0; max-width: 64ch; }\n.lead { font-size: 17px; }\n.hint { font-size: 14px; color: var(--muted); }\n.eyebrow { font-size: 12px; text-transform: uppercase; letter-spacing: .08em; font-weight: 700; color: var(--sky); }\na { color: var(--green-ink); }\ninput[type=text], input[type=email], select, textarea { font: inherit; color: var(--ink); background: #fff; border: 1px solid var(--line); border-radius: 10px; padding: 11px 12px; width: 100%; }\ntextarea { min-height: 88px; resize: vertical; }\nlabel.field { display: flex; flex-direction: column; gap: 6px; font-weight: 600; }\ninput:focus-visible, select:focus-visible, textarea:focus-visible, button:focus-visible, a:focus-visible { outline: 3px solid var(--sky); outline-offset: 2px; }\n.btn { appearance: none; border: 0; border-radius: 12px; padding: 13px 20px; font: inherit; font-weight: 700; cursor: pointer; background: var(--green); color: #fff; text-decoration: none; display: inline-flex; align-items: center; justify-content: center; gap: 8px; text-align: center; }\n.btn:hover { background: var(--green-ink); }\n.btn[disabled] { opacity: .5; cursor: default; }\n.btn.alt { background: #fff; color: var(--green-ink); border: 1px solid var(--line); }\n.btn.alt:hover { border-color: var(--green); background: #fff; }\n.btn.small { padding: 8px 12px; font-size: 14px; border-radius: 10px; }\n.link { appearance: none; background: none; border: 0; padding: 0; font: inherit; color: var(--green-ink); font-weight: 600; text-decoration: underline; cursor: pointer; }\n.row { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; }\n.row.end { justify-content: space-between; }\n.err { color: #a03a1a; font-size: 14px; font-weight: 600; }\n.ok { color: var(--green-ink); font-size: 14px; font-weight: 600; }\n\n.trail { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; list-style: none; margin: 0; padding: 0; }\n.trail li { display: flex; flex-direction: column; gap: 5px; font-size: 12px; color: var(--muted); font-weight: 600; }\n.trail li::before { content: \"\"; height: 5px; border-radius: 3px; background: var(--line); }\n.trail li.done::before { background: var(--green); }\n.trail li.on { color: var(--green-ink); }\n.trail li.on::before { background: var(--sky); }\n\n.choices { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }\n.choice { border: 1px solid var(--line); border-radius: 12px; padding: 16px; background: #fff; display: flex; flex-direction: column; gap: 8px; }\n.choice.best { border: 2px solid var(--green); }\n.tag { display: inline-block; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: .06em; color: var(--green-ink); background: var(--green-soft); border-radius: 999px; padding: 2px 8px; align-self: flex-start; }\n\n.icons { display: grid; grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)); gap: 8px; }\n.cz { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 6px 4px 8px; border: 1px solid var(--line); border-radius: 10px; background: #fff; cursor: pointer; font: inherit; font-size: 11.5px; line-height: 1.2; text-align: center; color: var(--ink); }\n.cz img { width: 64px; height: 64px; border-radius: 8px; object-fit: cover; }\n.cz[aria-pressed=\"true\"] { border: 2px solid var(--green); background: var(--green-soft); font-weight: 700; }\n.chips { display: flex; flex-wrap: wrap; gap: 6px; }\n.chip { font-size: 13px; font-weight: 600; background: var(--green-soft); color: var(--green-ink); border-radius: 999px; padding: 4px 10px; }\n.quote { font-family: var(--f-quote); font-style: italic; background: var(--green-soft); border-left: 4px solid var(--green); border-radius: 10px; padding: 12px 14px; }\n\n.tiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 8px; }\n.tile { position: relative; }\n.t { width: 100%; text-align: left; border: 1px solid var(--line); border-radius: 12px; padding: 12px 14px; background: #fff; cursor: pointer; font: inherit; display: flex; flex-direction: column; gap: 2px; color: var(--ink); }\n.t b { font-size: 15px; }\n.t span { font-size: 13px; color: var(--muted); }\n.t[aria-pressed=\"true\"] { border: 2px solid var(--green); background: var(--green-soft); }\n.t .from { color: var(--green-ink); font-size: 12px; font-weight: 600; }\n.star { position: absolute; top: 8px; right: 8px; border: 0; background: transparent; font-size: 20px; line-height: 1; cursor: pointer; color: var(--line); padding: 2px; }\n.star[aria-pressed=\"true\"] { color: var(--gold); }\n.star[disabled] { opacity: .35; cursor: default; }\n.seg { display: inline-flex; border: 1px solid var(--line); border-radius: 999px; padding: 3px; background: var(--bg); gap: 3px; flex-wrap: wrap; }\n.seg button { border: 0; background: transparent; padding: 8px 14px; border-radius: 999px; font: inherit; font-weight: 600; color: var(--muted); cursor: pointer; }\n.seg button[aria-pressed=\"true\"] { background: var(--green); color: #fff; }\n.qsub { display: flex; flex-direction: column; gap: 8px; }\n\n.org { border: 1px solid var(--line); border-radius: 14px; background: #fff; padding: 16px; display: flex; flex-direction: column; gap: 8px; }\n.org.saved { border: 2px solid var(--green); }\n.org.top { box-shadow: 0 0 0 3px var(--gold-soft); }\n.org h3 { font-size: 18px; color: var(--ink); }\n.org .meta { font-size: 13px; color: var(--muted); }\n.org .why { font-size: 14px; }\n.badges { display: flex; flex-wrap: wrap; gap: 6px; }\n.badge { font-size: 12px; font-weight: 700; border-radius: 999px; padding: 3px 10px; text-decoration: none; }\n.badge.spotlight { background: var(--gold-soft); color: #7a5200; }\n.badge.analyzed { background: var(--sky-soft); color: #00577a; }\n.badge.verified { background: var(--green-soft); color: var(--green-ink); }\n.cards { display: flex; flex-wrap: wrap; gap: 10px; }\n.ccard { display: flex; align-items: center; gap: 8px; background: var(--green-soft); border-radius: 10px; padding: 5px 10px 5px 5px; }\n.ccard img { width: 40px; height: 40px; border-radius: 7px; object-fit: cover; }\n.ccard small { display: block; font-size: 10px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--muted); }\n.ccard b { font-size: 13px; color: var(--green-ink); }\n.ccard.str { background: var(--sky-soft); }\n.ccard.str b { color: #00577a; }\n.org .acts { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }\n.org .acts a { font-size: 14px; font-weight: 600; }\n.loading { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 28px 10px; text-align: center; }\n.spin { width: 42px; height: 42px; border-radius: 50%; border: 4px solid var(--green-soft); border-top-color: var(--green); animation: sp 1s linear infinite; }\n@keyframes sp { to { transform: rotate(360deg); } }\n.bar { position: sticky; bottom: 10px; z-index: 5; display: flex; justify-content: space-between; align-items: center; gap: 10px; background: var(--green-ink); color: #fff; border-radius: 14px; padding: 10px 12px 10px 16px; box-shadow: 0 6px 20px rgba(0,0,0,.18); }\n.bar b { font-size: 15px; }\n.bar .btn { background: #fff; color: var(--green-ink); }\ndetails { border: 1px solid var(--line); border-radius: 12px; background: #fff; padding: 12px 14px; }\ndetails summary { cursor: pointer; font-weight: 700; color: var(--green-ink); }\ndetails[open] summary { margin-bottom: 10px; }\n.prompttext { white-space: pre-wrap; font-size: 13px; background: var(--bg); border-radius: 10px; padding: 12px; max-height: 220px; overflow: auto; }\n.ai { display: flex; flex-wrap: wrap; gap: 8px; }\n.sugg { list-style: none; margin: 6px 0 0; padding: 0; border: 1px solid var(--line); border-radius: 10px; background: #fff; max-height: 260px; overflow: auto; }\n.sugg li button { width: 100%; text-align: left; border: 0; background: none; padding: 10px 12px; font: inherit; cursor: pointer; }\n.sugg li button:hover { background: var(--green-soft); }\n.sugg small { color: var(--muted); }\n.check { display: flex; gap: 10px; align-items: flex-start; font-size: 14px; }\n.check input { margin-top: 4px; width: 18px; height: 18px; }\n.next { background: var(--green-soft); border-radius: 14px; padding: 16px; display: flex; flex-direction: column; gap: 8px; }\n.foot { font-size: 12px; color: var(--muted); text-align: center; }\n@media (max-width: 560px) { .choices { grid-template-columns: 1fr; } .card { padding: 18px 14px; } }</style><div class=\"gl-body\"><div class=\"wrap\" id=\"app\" aria-live=\"polite\"></div></div>";
"use strict";
  // ---------- settings ----------
  const HOSTEL = HOST;
  const API = (HOSTEL.dataset.api || "https://g4gminion1.team-a92.workers.dev").replace(/\/$/, "");
  const INDEX_URL = HOSTEL.dataset.index || "https://www.gatewayforgood.com/social-fingerprint";
  const ANALYZER_URL = HOSTEL.dataset.analyzer || "https://www.gatewayforgood.com/charity-analyzer";
  const PRIVACY_URL = "https://www.gatewayforgood.com/privacy-policy";
  const TERMS_URL = "https://www.gatewayforgood.com/terms-of-use";
  const TS_KEY = "0x4AAAAAAFmGzBcnJZlHXA4Z";
  const ICONS = "https://tools.gatewayforgood.com/givinglens/img/icons/";
  const KEY = "g4g_find_v1", WBKEY = "gfg_workbook_v1";
  const MAX_TOP = 5, MAX_STARS = 2;
  const AGES = [["under13","Under 13"],["13-17","13 to 17"],["18-24","18 to 24"],["25-34","25 to 34"],["35-44","35 to 44"],["45-54","45 to 54"],["55-64","55 to 64"],["65+","65 or older"]];

  const app = ROOT.getElementById("app");
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = (sel) => app.querySelector(sel);
  const $$ = (sel) => [...app.querySelectorAll(sel)];
  const ga = (name, p) => { try { if (window.gtag) window.gtag("event", name, p || {}); } catch (e) {} };
  const post = (path, body) => fetch(API + path, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) });

  // ---------- state ----------
  const blankInv = () => ({ how: [], stars: [], with: [], kids: [], where: [], place: "", zip: "", locMust: "flex", time: "", size: [], approach: "", tax: "", faith: "none", note: "", prefilled: false });
  let S = { step: "start", age: "", first: "", rid: "", causes: [], strengths: [], statement: "", answers: null, inv: blankInv(), results: null, dropped: [], loosen: "", orgs: [], token: "", email: "", emailed: false, source: "" };
  let OPT = null, CAUSES = {}, STRENGTHS = {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(Object.assign({}, S, { results: S.results, step: S.step === "searching" ? "results" : S.step }))); } catch (e) {} };
  function loadLocal() {
    try { const d = JSON.parse(localStorage.getItem(KEY) || "null"); if (d && typeof d === "object") S = Object.assign(S, d, { inv: Object.assign(blankInv(), d.inv || {}) }); } catch (e) {}
  }
  // The Social Fingerprint's shared workbook (same browser) and the report link (#sfi=, any browser).
  function loadFingerprint() {
    let wb = {};
    try { wb = JSON.parse(localStorage.getItem(WBKEY) || "{}") || {}; } catch (e) {}
    try {
      const m = /[#&]sfi=([A-Za-z0-9_-]+)/.exec(location.hash || "");
      if (m) {
        const b64 = m[1].replace(/-/g, "+").replace(/_/g, "/");
        const d = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b64 + "===".slice((b64.length + 3) % 4)), (c) => c.charCodeAt(0))));
        if (Array.isArray(d.c) && d.c.length) { S.causes = d.c.slice(0, 3); S.strengths = (d.s || []).slice(0, 3); S.source = "report"; }
        if (d.m && d.m.combined) S.statement = String(d.m.combined).slice(0, 600);
        if (d.r) S.rid = String(d.r).slice(0, 80);
        if (d.a) S.age = String(d.a).slice(0, 10);
        if (d.n) S.first = String(d.n).slice(0, 40);
        history.replaceState(null, "", location.pathname + location.search);
      }
    } catch (e) {}
    const f = wb.fingerprint || {};
    if (!S.causes.length && Array.isArray(f.causes) && f.causes.length) { S.causes = f.causes.slice(0, 3); S.strengths = (f.strengths || []).slice(0, 3); S.source = S.source || "index"; }
    if (!S.rid && f.response_id) S.rid = f.response_id;
    if (!S.answers && f.answers) S.answers = f.answers;
    const st = wb.statements || {};
    if (!S.statement && st.combined && !(wb.person && wb.person.isGroup)) S.statement = String(st.combined).slice(0, 600);
    const pr = wb.person || {};
    if (!S.age && pr.age) S.age = pr.age;
    if (!S.first && pr.first) S.first = pr.first;
    if (!S.email && pr.email) S.email = pr.email;
    if (!S.inv.zip && pr.zip) S.inv.zip = pr.zip;
    // My Mission Part 2 answers, if they already gave them
    if (!S.inv.how.length && wb.involvement && Array.isArray(wb.involvement.how) && wb.involvement.how.length) S.inv = Object.assign(blankInv(), wb.involvement);
  }
  const minor = () => S.age === "13-17";
  const kid = () => S.age === "under13";

  // ---------- Turnstile (bot check), usually invisible ----------
  let tsBox = null, tsId = null, tsUsed = false; const tsWait = [];
  const tsDone = (t) => tsWait.splice(0).forEach((f) => f(t));
  function tsLoad() {
    if (tsBox) return;
    tsBox = document.createElement("div");
    tsBox.style.cssText = "position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:2147483000";
    document.body.appendChild(tsBox);
    const render = () => { try {
      tsId = window.turnstile.render(tsBox, { sitekey: TS_KEY, execution: "execute", appearance: "interaction-only", action: "find",
        callback: (t) => tsDone(t), "error-callback": () => { tsDone(""); return true; }, "timeout-callback": () => tsDone("") });
      if (tsWait.length) tsRun();
    } catch (e) { tsDone(""); } };
    if (window.turnstile) return render();
    (window.__findTs = window.__findTs || []).push(render);
    if (!ROOT.getElementById("find-ts-api")) {
      window.__findTsReady = () => (window.__findTs || []).splice(0).forEach((f) => f());
      const t = document.createElement("script"); t.id = "find-ts-api"; t.async = true;
      t.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__findTsReady"; document.head.appendChild(t);
    }
  }
  function tsRun() { try { if (tsUsed) window.turnstile.reset(tsId); tsUsed = true; window.turnstile.execute(tsId); } catch (e) { tsDone(""); } }
  function humanToken() {
    return new Promise((res) => {
      let done = false; const fin = (t) => { if (!done) { done = true; res(t || ""); } };
      tsWait.push(fin); tsLoad(); if (tsId !== null) tsRun();
      setTimeout(() => fin(""), 25000);
    });
  }

  // ---------- helpers for the questions ----------
  const pick = (items, id) => items.find((x) => x.id === id) || {};
  const label = (map, id) => map[id] || id;
  function prefill() {
    if (S.inv.prefilled) return;
    const set = new Set(S.inv.how);
    S.strengths.forEach((s) => (OPT.STRENGTH_TILES[s] || []).forEach((t) => set.add(t)));
    const a = S.answers || {};
    [].concat(a.open_to || [], a.past12 || [], a.next_steps || []).forEach((x) => (OPT.ANSWER_TILES[x] || []).forEach((t) => set.add(t)));
    S.inv.how = OPT.HOW.map((h) => h.id).filter((id) => set.has(id));
    if (!S.inv.time && a.open_to) S.inv.time = a.open_to.includes("Ongoing volunteer roles") ? "monthly" : a.open_to.includes("One-time volunteer events") ? "once" : "";
    S.inv.prefilled = true;
  }
  const fromStrength = (tileId) => S.strengths.filter((s) => (OPT.STRENGTH_TILES[s] || []).includes(tileId)).map((s) => label(STRENGTHS, s));
  function payload() {
    return { causes: S.causes, strengths: S.strengths, statement: S.statement, inv: S.inv, age_range: S.age, response_id: S.rid, first_name: minor() || kid() ? "" : S.first };
  }

  // ---------- screens ----------
  const STEPS = ["start", "g1", "g2", "g3", "g4", "g5", "g6", "results", "list"];
  function trail(n) {
    const on = n <= 0 ? 0 : n <= 6 ? 1 : 2;
    return `<ol class="trail" aria-label="Progress">${["Your fingerprint", "How you want to get involved", "Your Giving List"].map((t, i) => `<li class="${i < on ? "done" : i === on ? "on" : ""}">${t}</li>`).join("")}</ol>`;
  }
  function go(step) { S.step = step; save(); render(); try { HOSTEL.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) {} }
  function render() {
    const fn = R[S.step] || R.start;
    app.innerHTML = fn();
    if (W[S.step]) W[S.step]();
    if (S.orgs.length && ["results", "g1", "g2", "g3", "g4", "g5", "g6"].includes(S.step)) {
      app.insertAdjacentHTML("beforeend", `<div class="bar"><b>My Giving List: ${S.orgs.length} saved</b><button class="btn small" data-go="list">Open my list →</button></div>`);
    }
    $$("[data-go]").forEach((b) => b.onclick = () => go(b.dataset.go));
  }
  const R = {}, W = {};

  // ===== Start =====
  R.start = () => {
    const have = S.causes.length > 0;
    const head = `<div class="card">${trail(0)}
      <div class="eyebrow">Analyze · Step 1 of 3 · Organizations</div>
      <h1>Find charities and nonprofits that fit you</h1>
      <p class="lead">Answer six quick questions about how you want to get involved. Gigi, our AI giving intern, searches for organizations that match, and we check each one against IRS records. Save the ones you like to <b>My Giving List</b>.</p>`;
    if (have) return head + `
      <div class="qsub"><h3>${S.first ? esc(S.first) + ", here's" : "Here's"} what we know from your Social Fingerprint®</h3>
        <div class="chips">${S.causes.map((c) => `<span class="chip">${esc(label(CAUSES, c))}</span>`).join("")}${S.strengths.map((s) => `<span class="chip" style="background:var(--sky-soft);color:#00577a">${esc(label(STRENGTHS, s))}</span>`).join("")}</div>
        ${S.statement ? `<div class="quote">“${esc(S.statement)}”</div>` : ""}</div>
      ${S.age ? "" : ageField()}
      <div class="row"><button class="btn" id="go1">Continue →</button><button class="link" id="change">Change my causes</button></div>
      <p class="err" id="err" hidden></p></div>` + footNote();
    return head + `
      <div class="choices">
        <div class="choice best"><span class="tag">Best results</span><h3>Take the Social Fingerprint® Index</h3><p class="hint">About 15 minutes. Discover your causes, your strengths and your giving statement. You'll come back here with everything filled in.</p><a class="btn" href="${esc(INDEX_URL)}?utm_source=find_organizations">Start the Index →</a></div>
        <div class="choice"><span class="tag" style="background:var(--sky-soft);color:#00577a">2 minutes</span><h3>Quick start</h3><p class="hint">Pick up to three causes now. Your matches will be good; with your full Social Fingerprint they'll be sharper.</p><button class="btn alt" data-go="quick">Pick my causes →</button></div>
      </div></div>` + footNote();
  };
  const ageField = () => `<label class="field">Your age<select id="age"><option value="">Choose your age range</option>${AGES.map(([v, t]) => `<option value="${v}"${S.age === v ? " selected" : ""}>${t}</option>`).join("")}</select></label>`;
  const footNote = () => `<p class="foot">By using this tool you agree to our <a href="${TERMS_URL}" target="_blank" rel="noopener">Terms of Use</a> and <a href="${PRIVACY_URL}" target="_blank" rel="noopener">Privacy Policy</a>.</p>`;
  W.start = () => {
    const a = $("#age"); if (a) a.onchange = () => { S.age = a.value; save(); };
    const g = $("#go1"); if (g) g.onclick = () => {
      if (!S.age) { const e = $("#err"); e.textContent = "Please choose your age range."; e.hidden = false; return; }
      prefill(); go("g1");
    };
    const c = $("#change"); if (c) c.onclick = () => go("quick");
  };

  // ===== Quick start: causes (and optional strengths) =====
  R.quick = () => `<div class="card">${trail(0)}
    <div class="eyebrow">Quick start</div><h2>Which causes matter most to you?</h2>
    <p class="hint">Pick up to three. <span id="cc">${S.causes.length} of 3</span></p>
    <div class="icons" id="causes">${Object.keys(CAUSES).map((id) => `<button class="cz" data-c="${id}" aria-pressed="${S.causes.includes(id)}"><img src="${ICONS}cause/${id}.jpg" alt="" loading="lazy">${esc(CAUSES[id])}</button>`).join("")}</div>
    <details${S.strengths.length ? " open" : ""}><summary>Optional: the strengths you bring</summary>
      <p class="hint">They help us suggest ways to get involved. Pick up to three.</p>
      <div class="icons" id="strengths" style="margin-top:8px">${Object.keys(STRENGTHS).filter((x) => x !== "other").map((id) => `<button class="cz" data-s="${id}" aria-pressed="${S.strengths.includes(id)}"><img src="${ICONS}strength/${id}.jpg" alt="" loading="lazy">${esc(STRENGTHS[id])}</button>`).join("")}</div>
    </details>
    <label class="field">First name <span class="hint" style="font-weight:400">(optional)</span><input type="text" id="first" value="${esc(S.first)}" autocomplete="given-name"></label>
    ${ageField()}
    <div class="row"><button class="btn" id="go1">Continue →</button><button class="link" data-go="start">Back</button></div>
    <p class="err" id="err" hidden></p></div>` + footNote();
  W.quick = () => {
    $$("[data-c]").forEach((b) => b.onclick = () => {
      const id = b.dataset.c, on = S.causes.includes(id);
      if (on) S.causes = S.causes.filter((x) => x !== id); else if (S.causes.length < 3) S.causes.push(id); else return;
      b.setAttribute("aria-pressed", String(!on)); $("#cc").textContent = S.causes.length + " of 3"; save();
    });
    $$("[data-s]").forEach((b) => b.onclick = () => {
      const id = b.dataset.s, on = S.strengths.includes(id);
      if (on) S.strengths = S.strengths.filter((x) => x !== id); else if (S.strengths.length < 3) S.strengths.push(id); else return;
      b.setAttribute("aria-pressed", String(!on)); S.inv.prefilled = false; save();
    });
    $("#first").oninput = (e) => { S.first = e.target.value.trim().slice(0, 40); save(); };
    $("#age").onchange = (e) => { S.age = e.target.value; save(); };
    $("#go1").onclick = () => {
      const e = $("#err");
      if (!S.causes.length) { e.textContent = "Pick at least one cause."; e.hidden = false; return; }
      if (!S.age) { e.textContent = "Please choose your age range."; e.hidden = false; return; }
      if (S.source !== "index" && S.source !== "report") S.source = "quick";
      ga("find_start", { source: S.source }); prefill(); go("g1");
    };
  };

  // ===== The six questions =====
  const Q = (n, title, hint, body, opts = {}) => `<div class="card">${trail(n)}
    <div class="eyebrow">How you want to get involved · ${n} of 6</div><h2>${title}</h2>${hint ? `<p class="hint">${hint}</p>` : ""}
    ${body}
    <div class="row"><button class="btn" id="next">${n === 6 ? "Find my matches →" : "Continue →"}</button>${opts.skip ? `<button class="link" id="skip">Skip this one</button>` : ""}<button class="link" id="back">Back</button></div>
    <p class="err" id="err" hidden></p></div>`;
  const tilesHTML = (items, key, multi, extra) => `<div class="tiles">${items.map((it) => {
    const on = multi ? S.inv[key].includes(it.id) : S.inv[key] === it.id;
    const from = extra && on ? extra(it.id) : "";
    const star = key === "how" && on ? `<button class="star" data-star="${it.id}" aria-pressed="${S.inv.stars.includes(it.id)}" aria-label="Mark as most important"${!S.inv.stars.includes(it.id) && S.inv.stars.length >= MAX_STARS ? " disabled" : ""}>★</button>` : "";
    return `<div class="tile"><button class="t" data-k="${key}" data-id="${it.id}" data-m="${multi ? 1 : 0}" aria-pressed="${on}"><b>${esc(it.t)}</b>${it.d ? `<span>${esc(it.d)}</span>` : ""}${from ? `<span class="from">From your Social Fingerprint: ${esc(from)}</span>` : ""}</button>${star}</div>`;
  }).join("")}</div>`;
  const segHTML = (opts, key, multi) => `<div class="seg">${opts.map(([id, t]) => `<button data-seg="${key}" data-id="${id}" data-m="${multi ? 1 : 0}" aria-pressed="${multi ? S.inv[key].includes(id) : S.inv[key] === id}">${esc(t)}</button>`).join("")}</div>`;
  function wireQ(n, check) {
    $$("[data-k]").forEach((b) => b.onclick = () => {
      const k = b.dataset.k, id = b.dataset.id, multi = b.dataset.m === "1";
      if (multi) {
        const items = k === "how" ? OPT.HOW : k === "with" ? OPT.WITH : k === "where" ? OPT.WHERE : OPT.SIZE;
        let v = S.inv[k];
        if (k === "size" && id === "any") v = v.includes("any") ? [] : ["any"];
        else v = v.includes(id) ? v.filter((x) => x !== id) : items.map((x) => x.id).filter((x) => (x === id || v.includes(x)) && !(k === "size" && x === "any"));
        S.inv[k] = v;
        if (k === "how") S.inv.stars = S.inv.stars.filter((x) => v.includes(x));
      } else S.inv[k] = S.inv[k] === id ? "" : id;
      save(); render();
    });
    $$("[data-star]").forEach((b) => b.onclick = () => {
      const id = b.dataset.star; S.inv.stars = S.inv.stars.includes(id) ? S.inv.stars.filter((x) => x !== id) : [...S.inv.stars, id].slice(0, MAX_STARS); save(); render();
    });
    $$("[data-seg]").forEach((b) => b.onclick = () => {
      const k = b.dataset.seg, id = b.dataset.id;
      if (b.dataset.m === "1") S.inv[k] = S.inv[k].includes(id) ? S.inv[k].filter((x) => x !== id) : [...S.inv[k], id];
      else S.inv[k] = id;
      save(); render();
    });
    $$("[data-in]").forEach((i) => i.oninput = () => { S.inv[i.dataset.in] = i.value.trim().slice(0, i.dataset.in === "note" ? 300 : 80); save(); });
    const err = (t) => { const e = $("#err"); e.textContent = t; e.hidden = !t; };
    $("#next").onclick = () => { const bad = check && check(); if (bad) return err(bad); ga("find_step", { step: "g" + n }); n === 6 ? startSearch() : go("g" + (n + 1)); };
    const sk = $("#skip"); if (sk) sk.onclick = () => (n === 6 ? startSearch() : go("g" + (n + 1)));
    $("#back").onclick = () => go(n === 1 ? (S.source === "quick" ? "quick" : "start") : "g" + (n - 1));
  }
  R.g1 = () => Q(1, "How do you want to get involved?", S.strengths.length ? "We've picked ways that match your strengths. Add or remove any, then tap the ★ on your top one or two." : "Pick as many as you like, then tap the ★ on your top one or two.",
    tilesHTML(OPT.HOW, "how", true, (id) => fromStrength(id).join(", ")));
  W.g1 = () => wireQ(1, () => S.inv.how.length ? "" : "Pick at least one way you'd like to get involved.");
  R.g2 = () => Q(2, "Who will you do this with?", "Pick any that fit.", tilesHTML(OPT.WITH, "with", true) +
    (S.inv.with.includes("kids") ? `<div class="qsub"><h3>How old are the kids?</h3>${segHTML(OPT.KIDS, "kids", true)}</div>` : ""), { skip: true });
  W.g2 = () => wireQ(2);
  R.g3 = () => Q(3, "Where do you want to make a difference?", "Pick any that fit. This shapes your results more than anything else.", tilesHTML(OPT.WHERE, "where", true) +
    ((S.inv.where.includes("near") || S.inv.where.includes("state")) ? `<label class="field">Your ZIP code or city<input type="text" data-in="zip" value="${esc(S.inv.zip)}" placeholder="e.g. 92078 or San Marcos, CA" autocomplete="postal-code"><span class="hint" style="font-weight:400">So we know what "close to home" means. It's only used in your search.</span></label>` : "") +
    (S.inv.where.includes("place") ? `<label class="field">Which place?<input type="text" data-in="place" value="${esc(S.inv.place)}" placeholder="e.g. my hometown of Dayton, Ohio"></label>` : "") +
    `<div class="qsub"><h3>How firm is that?</h3>${segHTML(OPT.LOCMUST, "locMust")}</div>`);
  W.g3 = () => wireQ(3, () => !S.inv.where.length ? "Pick at least one: it makes the biggest difference to your results." : (S.inv.where.includes("near") || S.inv.where.includes("state")) && !S.inv.zip ? "Add your ZIP code or city so we can look close to home." : "");
  R.g4 = () => Q(4, "How much time do you want to give?", "Pick one.", tilesHTML(OPT.TIME, "time", false), { skip: true });
  W.g4 = () => wireQ(4);
  R.g5 = () => Q(5, "What kind of organization fits you?", "", `<div class="qsub"><h3>Size</h3>${tilesHTML(OPT.SIZE, "size", true)}</div><div class="qsub"><h3>Approach</h3>${tilesHTML(OPT.APPROACH, "approach", false)}</div>`, { skip: true });
  W.g5 = () => wireQ(5);
  R.g6 = () => Q(6, "A few last preferences", "", `<div class="qsub"><h3>Tax-deductible giving</h3>${segHTML(OPT.TAX, "tax")}</div>
    <div class="qsub"><h3>Faith-based organizations</h3>${segHTML(OPT.FAITH, "faith")}</div>
    <label class="field">Anything else we should know? <span class="hint" style="font-weight:400">Optional. Please don't include names or contact details.</span><textarea data-in="note" placeholder="e.g. I'd love something I can do on weekends with my teenager">${esc(S.inv.note)}</textarea></label>`);
  W.g6 = () => wireQ(6);

  // ===== Search =====
  let searching = false;
  async function startSearch() {
    if (kid()) { S.results = []; S.searchNote = "kid"; go("results"); return; }
    if (searching) return;
    searching = true; S.step = "searching"; render();
    ga("find_search");
    try {
      const body = payload();
      if (!S.rid) body.cf_turnstile = await humanToken();
      else { body.cf_turnstile = ""; }
      let r = await post("/find/search", body);
      if (r.status === 403 && S.rid) { body.cf_turnstile = await humanToken(); r = await post("/find/search", body); } // response not finished on our side
      const d = await r.json().catch(() => ({}));
      if (r.ok) {
        S.results = (d.orgs || []).map((o) => slim(o, "search")); S.dropped = (d.dropped || []).slice(0, 6); S.loosen = d.loosen || ""; S.searchNote = "";
        ga("find_results", { n: S.results.length });
      } else {
        S.results = S.results || [];
        S.searchNote = d.error === "daily_limit" ? "rest" : d.error === "rate_limited" || d.error === "limit_reached" ? "limit" : d.error === "human_check" ? "human" : "fail";
      }
    } catch (e) { S.searchNote = "fail"; }
    searching = false; go("results");
  }
  function slim(o, source) {
    const v = o.verified || {};
    return { name: o.name, city: o.city || v.city || "", state: o.state || v.state || "", ein: (v.ein || o.ein || "").replace(/\D/g, ""), einFmt: o.einFmt || "",
      website: o.website || "", link: o.link || "", what: o.what || "", how: o.how || "", why: o.why || "", cause: o.cause || "", strength: o.strength || "",
      revenue: v.revenue != null ? v.revenue : o.revenue != null ? o.revenue : null, year: v.year || o.year || "", badges: o.badges || [], source, top: false };
  }
  R.searching = () => `<div class="card">${trail(7)}<div class="loading"><div class="spin" aria-hidden="true"></div><h2>Gigi is searching…</h2>
    <p class="hint">Looking for organizations that fit your causes, strengths and answers, then checking each one against IRS records. This takes about 20 to 40 seconds.</p></div></div>`;

  // ===== Results =====
  const saved = (o) => S.orgs.some((x) => (o.ein && x.ein === o.ein) || x.name === o.name);
  function orgCard(o, mode) {
    const isSaved = saved(o);
    const meta = [[o.city, o.state].filter(Boolean).join(", "), o.einFmt ? "EIN " + o.einFmt : "", o.revenue != null ? "Revenue " + money(o.revenue) + (o.year ? " (" + o.year + ")" : "") : ""].filter(Boolean).join(" · ");
    const badges = [o.einFmt ? `<span class="badge verified">✓ IRS-registered nonprofit</span>` : "",
      ...(o.badges || []).map((b) => b.kind === "spotlight" ? `<a class="badge spotlight" href="${esc(b.url)}" target="_blank" rel="noopener">★ ${esc(b.label)}</a>` : `<span class="badge analyzed">${esc(b.label)}</span>`)].join("");
    const isTop = mode === "list" && o.top;
    return `<div class="org${mode === "list" ? (isTop ? " saved top" : "") : isSaved ? " saved" : ""}">
      <h3>${esc(o.name)}</h3>${meta ? `<div class="meta">${esc(meta)}</div>` : ""}
      ${badges ? `<div class="badges">${badges}</div>` : ""}
      ${cardsHTML(o)}
      ${o.what ? `<p>${esc(o.what)}</p>` : ""}
      ${o.why ? `<p class="why"><b>Why it fits:</b> ${esc(o.why)}</p>` : ""}
      ${o.how && mode !== "list" ? `<p class="why"><b>How you could help:</b> ${esc(o.how)}</p>` : ""}
      <div class="acts">
        ${mode === "list"
          ? `<button class="btn small${isTop ? "" : " alt"}" data-top="${esc(o.key)}">${isTop ? "★ Top pick" : "☆ Make a top pick"}</button><button class="link" data-remove="${esc(o.key)}">Remove</button>`
          : `<button class="btn small${isSaved ? " alt" : ""}" data-save="${esc(o.key)}">${isSaved ? "✓ Saved" : "+ Save to my list"}</button>`}
        ${o.website ? `<a href="${esc(o.website)}" target="_blank" rel="noopener">Website</a>` : ""}
        ${o.link && o.link !== o.website ? `<a href="${esc(o.link)}" target="_blank" rel="noopener">Get involved</a>` : ""}
        ${o.ein ? `<a href="${esc(ANALYZER_URL)}?ein=${esc(o.ein)}" target="_blank" rel="noopener">Check the numbers</a>` : ""}
      </div></div>`;
  }
  // Which of the person's cause cards (and strength) an organization serves: the one the search named,
  // plus any other of their causes its description mentions.
  const norm = (t) => String(t || "").toLowerCase().replace(/&/g, "and").replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
  function orgCauses(o) {
    if (Array.isArray(o.causes) && o.causes.length) return o.causes;
    const named = norm(o.cause), text = norm([o.why, o.what].join(" "));
    const out = [];
    for (const id of S.causes) { const l = norm(CAUSES[id]); if (l && (named === l || named.includes(l) || l.includes(named) && named)) out.push(id); }
    for (const id of S.causes) { const l = norm(CAUSES[id]); if (!out.includes(id) && l && text.includes(l)) out.push(id); }
    return out.slice(0, 2);
  }
  function orgStrength(o) { const n = norm(o.strength); return S.strengths.find((id) => n && norm(STRENGTHS[id]) === n) || ""; }
  const cardsHTML = (o) => {
    const cs = orgCauses(o), st = orgStrength(o);
    if (!cs.length && !st) return "";
    return `<div class="cards">${cs.map((id) => `<span class="ccard"><img src="${ICONS}cause/${id}.jpg" alt="" loading="lazy"><span><small>Your cause</small><b>${esc(CAUSES[id])}</b></span></span>`).join("")}${st ? `<span class="ccard str"><img src="${ICONS}strength/${st}.jpg" alt="" loading="lazy"><span><small>Uses your strength</small><b>${esc(STRENGTHS[st])}</b></span></span>` : ""}</div>`;
  };
  const money = (n) => n >= 1e9 ? "$" + (n / 1e9).toFixed(1) + "B" : n >= 1e6 ? "$" + (n / 1e6).toFixed(1) + "M" : n >= 1e3 ? "$" + Math.round(n / 1e3) + "K" : "$" + Math.round(n);
  const keyed = (list) => list.map((o, i) => Object.assign(o, { key: o.ein || "n" + i + ":" + o.name }));
  R.results = () => {
    const res = keyed(S.results || []);
    const note = { rest: "Gigi has done all the searching she can for today. Try again tomorrow, or use your search prompt below in any AI tool.",
      limit: "You've reached the number of automated searches for now. You can still search with your prompt below in any AI tool.",
      human: "We couldn't complete the quick bot check. Please try again, or search with your prompt below.",
      fail: "The search didn't come through this time. Please try again, or search with your prompt below.",
      kid: "Use the search prompt below with a parent, guardian or teacher to find organizations together." }[S.searchNote || ""] || "";
    return `<div class="card">${trail(7)}
      <div class="eyebrow">Your matches</div>
      <h2>${res.length ? res.length + " organizations that fit you" : kid() ? "Let's find where you fit" : "Your matches"}</h2>
      ${res.length ? `<p class="hint">Each one is checked against IRS records. Save the ones you like to My Giving List, then pick your top few.</p>` : ""}
      ${note ? `<p class="${S.searchNote === "kid" ? "hint" : "err"}">${note}</p>` : ""}
      ${S.loosen ? `<p class="hint"><b>Tip:</b> ${esc(S.loosen)}</p>` : ""}
      ${res.map((o) => orgCard(o, "results")).join("")}
      ${!kid() ? `<div class="row"><button class="btn alt small" id="again"${searching ? " disabled" : ""}>Search again</button><button class="link" data-go="g1">Change my answers</button></div>` : ""}
      ${S.dropped && S.dropped.length ? `<details><summary>Also suggested, but we couldn't match them to an IRS record (${S.dropped.length})</summary><p class="hint">They may be real organizations listed under a different legal name. Look them up below before you add one.</p><ul>${S.dropped.map((d) => `<li>${esc(d.name)}${d.city || d.state ? " (" + esc([d.city, d.state].filter(Boolean).join(", ")) + ")" : ""}</li>`).join("")}</ul></details>` : ""}
    </div>
    <div class="card"><h2>Prefer to search yourself?</h2>
      <p class="hint">Your search prompt is built from your causes, strengths and answers. Copy it into any AI tool, then add what you find below.</p>
      <div class="ai"><button class="btn small" id="copy">Copy my AI search prompt</button>
        <a class="btn alt small ailink" data-ai="chatgpt" target="_blank" rel="noopener">ChatGPT</a><a class="btn alt small ailink" data-ai="claude" target="_blank" rel="noopener">Claude</a>
        <a class="btn alt small ailink" data-ai="perplexity" target="_blank" rel="noopener">Perplexity</a><a class="btn alt small ailink" data-ai="gemini" target="_blank" rel="noopener">Gemini</a><a class="btn alt small ailink" data-ai="grok" target="_blank" rel="noopener">Grok</a></div>
      <p class="ok" id="copied" hidden>Copied. Paste it into the AI tool.</p>
      <details><summary>See my prompt</summary><div class="prompttext" id="ptext">Loading…</div></details>
      <div class="qsub"><h3>Add an organization I found</h3>
        <input type="text" id="addq" placeholder="Type an organization's name" autocomplete="off">
        <ul class="sugg" id="adds" hidden></ul><p class="hint" id="addmsg" hidden></p></div>
    </div>
    <div class="row"><button class="btn" data-go="list">${S.orgs.length ? "Open My Giving List (" + S.orgs.length + ") →" : "Go to My Giving List →"}</button></div>`;
  };
  let PROMPT = "";
  W.results = () => {
    const res = S.results || [];
    $$("[data-save]").forEach((b) => b.onclick = () => {
      const o = res.find((x) => x.key === b.dataset.save); if (!o) return;
      if (saved(o)) S.orgs = S.orgs.filter((x) => !((o.ein && x.ein === o.ein) || x.name === o.name));
      else { S.orgs.push(Object.assign({}, o, { top: false })); ga("find_save"); }
      save(); render();
    });
    const ag = $("#again"); if (ag) ag.onclick = () => startSearch();
    // the copy-and-paste prompt (built by the same code as the automated search)
    post("/find/prompt", payload()).then((r) => r.json()).then((d) => {
      PROMPT = d.prompt || ""; const p = $("#ptext"); if (p) p.textContent = PROMPT;
      const q = encodeURIComponent(PROMPT);
      const href = { chatgpt: "https://chatgpt.com/?q=" + q, claude: "https://claude.ai/new?q=" + q, perplexity: "https://www.perplexity.ai/search?q=" + q, gemini: "https://gemini.google.com/app", grok: "https://grok.com/?q=" + q };
      $$(".ailink").forEach((a) => { a.href = href[a.dataset.ai]; a.onclick = () => { copy(); ga("find_ai_tool", { tool: a.dataset.ai }); }; });
    }).catch(() => {});
    const copy = () => { try { navigator.clipboard.writeText(PROMPT); const c = $("#copied"); if (c) c.hidden = false; } catch (e) {} };
    $("#copy").onclick = () => { copy(); ga("find_copy_prompt"); };
    wireAdd();
  };
  function wireAdd() {
    const inp = $("#addq"), box = $("#adds"), msg = $("#addmsg");
    let t = null;
    inp.oninput = () => {
      clearTimeout(t); const q = inp.value.trim();
      if (q.length < 3) { box.hidden = true; return; }
      t = setTimeout(async () => {
        try {
          const d = await fetch(API + "/org-search?q=" + encodeURIComponent(q)).then((r) => r.json());
          const list = d.results || [];
          box.innerHTML = list.length ? list.map((o, i) => `<li><button data-i="${i}">${esc(o.name)}<br><small>${esc([o.city, o.state].filter(Boolean).join(", "))}${o.strein ? " · EIN " + esc(o.strein) : ""}</small></button></li>`).join("") : `<li style="padding:10px 12px" class="hint">No IRS-registered match. Try the organization's legal name.</li>`;
          box.hidden = false;
          box.querySelectorAll("[data-i]").forEach((b) => b.onclick = async () => {
            const o = list[+b.dataset.i]; box.hidden = true; inp.value = "";
            let info = {}; try { info = await fetch(API + "/org?ein=" + encodeURIComponent(o.ein)).then((r) => r.json()); } catch (e) {}
            const add = { name: titleCase(o.name), city: titleCase(o.city || ""), state: o.state || "", ein: String(o.ein).replace(/\D/g, "").padStart(9, "0"), einFmt: o.strein || "",
              website: "", link: "", what: "", how: "", why: "", revenue: info.revenue != null ? info.revenue : null, year: info.finYear || "", badges: [], source: "added", top: false };
            if (!saved(add)) S.orgs.push(add);
            save(); msg.textContent = "Added " + add.name + " to My Giving List."; msg.hidden = false; ga("find_add_own");
            render(); const m2 = $("#addmsg"); if (m2) { m2.textContent = "Added " + add.name + " to My Giving List."; m2.hidden = false; }
          });
        } catch (e) { box.hidden = true; }
      }, 300);
    };
  }
  const titleCase = (s) => String(s || "").toLowerCase().replace(/\b([a-z])/g, (m) => m.toUpperCase()).replace(/\b(Of|And|For|The|In|On|At|To)\b/g, (w) => w.toLowerCase()).replace(/^./, (c) => c.toUpperCase());

  // ===== My Giving List =====
  R.list = () => {
    const list = keyed(S.orgs);
    const tops = list.filter((o) => o.top), others = list.filter((o) => !o.top);
    const canEmail = !kid();
    return `<div class="card">${trail(8)}
      <div class="eyebrow">Your deliverable</div><h1>${S.first && !minor() && !kid() ? esc(S.first) + "’s Giving List" : "My Giving List"}</h1>
      ${S.statement ? `<div class="quote">“${esc(S.statement)}”</div>` : ""}
      ${list.length ? `<p class="hint">Tap ☆ to choose up to ${MAX_TOP} top picks. They're the ones to take into the next step, checking the numbers.</p>` : `<p class="lead">Your list is empty so far.</p><p class="hint">Go back to your matches and tap “Save to my list”, or add an organization you found yourself.</p>`}
      ${tops.length ? `<h3>My top picks</h3>${tops.map((o) => orgCard(o, "list")).join("")}` : ""}
      ${others.length ? `<h3>${tops.length ? "Also on my list" : "Saved"}</h3>${others.map((o) => orgCard(o, "list")).join("")}` : ""}
      <div class="row"><button class="btn alt small" data-go="results">← Back to my matches</button></div>
    </div>
    ${list.length ? `<div class="card"><h2>Keep it</h2>
      ${canEmail ? `<p class="hint">We'll email your Giving List with a PDF to print or bring along, plus a private link to reopen it on any device.</p>
      <label class="field">First name<input type="text" id="lfirst" value="${esc(minor() ? "" : S.first)}" autocomplete="given-name"></label>
      <label class="field">Email<input type="email" id="lemail" value="${esc(S.email)}" autocomplete="email"></label>
      ${!minor() ? `<label class="check"><input type="checkbox" id="lsub" checked><span>Keep me informed about ways to make a difference. You can unsubscribe anytime.</span></label>` : ""}
      <div class="row"><button class="btn" id="send">Email me my Giving List</button><button class="btn alt" id="pdf">Download PDF</button></div>` :
      `<div class="row"><button class="btn" id="pdf">Download PDF</button></div>`}
      <p class="ok" id="lmsg" hidden></p><p class="err" id="lerr" hidden></p>
      ${S.token ? `<p class="hint">Your private link: <a href="${esc(linkFor(S.token))}">${esc(linkFor(S.token).replace(/^https:\/\//, ""))}</a></p>` : ""}
      <p class="hint" style="font-size:12px">See our <a href="${PRIVACY_URL}" target="_blank" rel="noopener">Privacy Policy</a>.</p>
    </div>
    <div class="next"><div class="eyebrow" style="color:var(--green-ink)">Next · Analyze, step 2 · The Numbers</div>
      <h2>Check your top picks' finances</h2>
      <p>Open each top pick in the Charity Analyzer to see how it raises and spends its money, from its IRS Form 990.</p>
      <div class="row"><a class="btn" href="${esc(ANALYZER_URL)}${(tops[0] || list[0] || {}).ein ? "?ein=" + esc((tops[0] || list[0]).ein) : ""}" target="_blank" rel="noopener">Open the Charity Analyzer →</a></div></div>` : ""}`;
  };
  const linkFor = (tok) => (location.origin + location.pathname).replace(/\/$/, "") + (location.pathname.endsWith("/") ? "/" : "") + "?list=" + tok;
  W.list = () => {
    $$("[data-top]").forEach((b) => b.onclick = () => {
      const o = S.orgs.find((x) => (x.ein || "") && x.ein === b.dataset.top) || keyed(S.orgs).find((x) => x.key === b.dataset.top);
      if (!o) return;
      if (!o.top && S.orgs.filter((x) => x.top).length >= MAX_TOP) { const e = $("#lerr"); if (e) { e.textContent = "You can choose up to " + MAX_TOP + " top picks."; e.hidden = false; } return; }
      o.top = !o.top; save(); render(); if (S.token) autoSave();
    });
    $$("[data-remove]").forEach((b) => b.onclick = () => { const k = b.dataset.remove; S.orgs = keyed(S.orgs).filter((x) => x.key !== k); save(); render(); if (S.token) autoSave(); });
    const f = $("#lfirst"); if (f) f.oninput = () => { if (!minor()) S.first = f.value.trim().slice(0, 40); save(); };
    const em = $("#lemail"); if (em) em.oninput = () => { S.email = em.value.trim(); save(); };
    const sb = $("#send"); if (sb) sb.onclick = sendList;
    const pb = $("#pdf"); if (pb) pb.onclick = downloadPdf;
  };
  const listBody = () => Object.assign(payload(), { orgs: S.orgs.map((o) => Object.assign({}, o, { causes: orgCauses(o) })), token: S.token, page: location.origin + location.pathname });
  let saveT = null;
  function autoSave() { clearTimeout(saveT); saveT = setTimeout(() => { post("/find/list", listBody()).then((r) => r.json()).then((d) => { if (d.token) { S.token = d.token; save(); } }).catch(() => {}); }, 800); }
  async function sendList() {
    const msg = $("#lmsg"), err = $("#lerr"); msg.hidden = err.hidden = true;
    const email = ($("#lemail").value || "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err.textContent = "Please enter a valid email."; err.hidden = false; return; }
    S.email = email; save();
    const b = $("#send"); b.disabled = true; b.textContent = "Sending…";
    try {
      const body = Object.assign(listBody(), { email, send: true, subscribe: !!($("#lsub") && $("#lsub").checked) });
      if (!S.rid) body.cf_turnstile = await humanToken();
      const r = await post("/find/list", body); const d = await r.json().catch(() => ({}));
      if (d.token) { S.token = d.token; save(); }
      if (d.emailed) { ga("find_list_emailed", { n: S.orgs.length }); render(); const m = $("#lmsg"); m.textContent = "Sent! Check your inbox for your Giving List and PDF (and your spam folder, just in case)."; m.hidden = false; return; }
      err.textContent = d.emailError === "rate_limited" ? "You've sent your list several times today. Please try again tomorrow, or download the PDF." : d.emailError === "human_check" ? "We couldn't complete the quick bot check. Please try again." : "The email didn't go through. Please try again, or download the PDF.";
      err.hidden = false;
    } catch (e) { err.textContent = "The email didn't go through. Please try again, or download the PDF."; err.hidden = false; }
    b.disabled = false; b.textContent = "Email me my Giving List";
  }
  async function downloadPdf() {
    const b = $("#pdf"); b.disabled = true; const t = b.textContent; b.textContent = "Preparing…";
    try {
      const r = await post("/find/list/pdf", listBody()); if (!r.ok) throw 0;
      const blob = await r.blob(); const u = URL.createObjectURL(blob);
      const a = document.createElement("a"); a.href = u; a.download = ((S.first || "My").replace(/[^A-Za-z0-9 ]/g, "").trim().replace(/\s+/g, "-") || "My") + "-Giving-List.pdf";
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
      ga("find_pdf");
    } catch (e) { const er = $("#lerr"); er.textContent = "The PDF didn't download. Please try again."; er.hidden = false; }
    b.disabled = false; b.textContent = t;
  }

  // ---------- start ----------
  async function boot() {
    app.innerHTML = `<div class="card"><div class="loading"><div class="spin"></div></div></div>`;
    try {
      const d = await fetch(API + "/find/options").then((r) => r.json());
      OPT = d.options; CAUSES = d.causes; STRENGTHS = d.strengths;
    } catch (e) { app.innerHTML = `<div class="card"><h2>Find Organizations</h2><p class="err">This tool couldn't load. Please refresh the page.</p></div>`; return; }
    loadLocal();
    loadFingerprint();
    const tok = new URLSearchParams(location.search).get("list");
    if (tok) {
      try {
        const r = await post("/find/list/load", { token: tok }); const d = await r.json();
        if (r.ok) {
          S.token = d.token; S.orgs = d.orgs || []; S.age = d.age_range || S.age; S.first = d.first_name || S.first;
          if (d.causes && d.causes.length) { S.causes = d.causes; S.strengths = d.strengths || []; S.statement = d.statement || ""; }
          if (d.inv) S.inv = Object.assign(blankInv(), d.inv, { prefilled: true });
          S.step = "list"; save();
        } else S.notice = r.status === 410 ? "That link has expired." : "We couldn't find that list.";
        history.replaceState(null, "", location.pathname);
      } catch (e) {}
    }
    if (S.step === "searching") S.step = "results";
    if (!S.causes.length && !["start", "quick"].includes(S.step)) S.step = "start";
    render();
  }
  boot();
})();
