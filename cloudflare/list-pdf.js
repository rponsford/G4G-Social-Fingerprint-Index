// My Giving List as a printable PDF (US Letter), in the same style as the Social Fingerprint® Report.
// buildListPdf(model, getImage) -> Uint8Array
//   model: { title, date, statement, causes:[{name}], strengths:[{name}], summary:[[label, value]],
//            top:[org], others:[org], loosen, prompt, logo, analyzerUrl, findUrl, findHref }
//   org:   { name, city, state, einFmt, website, link, what, how, why, badges:[{kind,label,url}], revenue, year }
import { Page, wrap, width, assemble, jpegInfo, PDF_COLORS as C, PDF_W as W, PDF_H as H, PDF_M as M, PDF_TOP as TOP, PDF_BOTTOM as BOTTOM } from "./sfi-pdf.js";

const money = (n) => n == null ? "" : n >= 1e9 ? "$" + (n / 1e9).toFixed(1) + " billion" : n >= 1e6 ? "$" + (n / 1e6).toFixed(1) + " million" : n >= 1e3 ? "$" + Math.round(n / 1e3) + "K" : "$" + Math.round(n);

export async function buildListPdf(model, getImage) {
  const pages = [];
  let pg, y;
  const images = {};
  async function img(key, url) {
    if (images[key] !== undefined) return images[key] ? key : null;
    let data = null;
    try { data = await getImage(url); } catch { data = null; }
    const info = data && jpegInfo(data);
    images[key] = info ? { data, info } : null;
    return info ? key : null;
  }
  const newPage = () => {
    pg = new Page(); pages.push(pg); y = TOP;
    if (pages.length > 1) {
      pg.text(M, 30, "MY GIVING LIST", "B", 7.5, C.green, { spacing: 1.2 });
      pg.text(W - M, 30, model.title, "R", 8, C.muted, { align: "right" });
      pg.line(M, 37, W - M, 37, C.line, 0.75);
      y = 56;
    }
  };
  const need = (h) => { if (y + h > H - BOTTOM) newPage(); };
  const sectionHead = (eyebrow, title, keepWith = 110) => {
    need(54 + keepWith);
    y += 18;
    pg.text(M, y, eyebrow.toUpperCase(), "B", 8, C.green, { spacing: 1.4 });
    y += 21; pg.text(M, y, title, "T", 17, C.ink);
    y += 8; pg.rect(M, y, 38, 2.5, C.green); y += 12;
  };
  const textBlock = (s, f, size, c, max, lead, x) => { const ls = wrap(s, f, size, max); for (const l of ls) { pg.text(x, y + size, l, f, size, c); y += lead; } return ls.length; };

  // ===== Header =====
  newPage();
  pg.rect(0, 0, W, 104, C.dark);
  pg.rect(0, 100, W, 4, C.green);
  pg.text(M, 36, "GATEWAY FOR GOOD\u00ae  \u00b7  FIND ORGANIZATIONS", "B", 8, C.pale, { spacing: 1.3 });
  let tsize = 27; while (width(model.title, "T", tsize) > W - 2 * M - 120 && tsize > 18) tsize -= 1;
  pg.text(M, 72, model.title, "T", tsize, C.white);
  pg.text(M, 89, "Organizations that fit my causes, my strengths and how I want to get involved", "R", 9.5, C.pale);
  pg.text(W - M, 72, model.date || "", "R", 9.5, C.pale, { align: "right" });
  y = 122;

  if (model.statement) {
    const lines = wrap("\u201c" + model.statement + "\u201d", "Q", 13, W - 2 * M - 40);
    const h = 34 + lines.length * 18 + 6;
    pg.rrect(M, y, W - 2 * M, h, 12, C.soft);
    pg.rect(M, y + 12, 4, h - 24, C.green);
    pg.text(M + 22, y + 22, "MY GIVING STATEMENT", "B", 8, C.green, { spacing: 1.4 });
    let ly = y + 41; for (const l of lines) { pg.text(M + 22, ly, l, "Q", 13, C.ink); ly += 18; }
    y += h + 8;
  }

  // What the search was built from
  const rows = [];
  if (model.causes && model.causes.length) rows.push(["Causes", model.causes.map((c) => c.name).join(", ")]);
  if (model.strengths && model.strengths.length) rows.push(["Strengths", model.strengths.map((c) => c.name).join(", ")]);
  for (const r of model.summary || []) rows.push(r);
  if (rows.length) {
    sectionHead("What this list is built on", "How I want to get involved", 60);
    for (const [k, v] of rows) {
      const ls = wrap(v, "R", 9.5, W - 2 * M - 110);
      need(ls.length * 13 + 6);
      pg.text(M, y + 10, k.toUpperCase(), "B", 7.5, C.muted, { spacing: 0.8 });
      for (const l of ls) { pg.text(M + 110, y + 10, l, "R", 9.5, C.ink); y += 13; }
      y += 4;
    }
  }

  // One organization
  const orgCard = (o, rank, big) => {
    const bw = W - 2 * M, inner = bw - 36;
    const nameLs = wrap(o.name, "T", big ? 14 : 12.5, inner - (rank ? 26 : 0));
    const meta = [[o.city, o.state].filter(Boolean).join(", "), o.einFmt ? "EIN " + o.einFmt : "", o.revenue != null ? "Revenue " + money(o.revenue) + (o.year ? " (" + o.year + ")" : "") : ""].filter(Boolean).join("  \u00b7  ");
    const parts = [];
    if (o.what) parts.push(["", o.what, "R"]);
    if (big && o.why) parts.push(["Why it fits: ", o.why, "R"]);
    if (big && o.how) parts.push(["How I could help: ", o.how, "R"]);
    const ls = parts.map(([lab, t]) => wrap(lab + t, "R", 9.5, inner));
    const badgeLs = (o.badges || []).map((b) => "\u2022 " + b.label);
    const cards = (o.cards || []).filter((c) => images["cause_" + c.id]);
    const links = [o.website ? ["Website", o.website] : null, o.link && o.link !== o.website ? ["Get involved", o.link] : null, model.analyzerUrl && o.einFmt ? ["Check the numbers", model.analyzerUrl + "?ein=" + o.einFmt.replace("-", "")] : null].filter(Boolean);
    const h = 18 + nameLs.length * (big ? 17 : 15) + 14 + (cards.length ? 40 : 0) + ls.reduce((t, l) => t + l.length * 13 + 3, 0) + badgeLs.length * 13 + (links.length ? 22 : 0) + 8;
    need(h + 8);
    pg.rrect(M, y, bw, h, 10, big ? C.white : C.white, big ? C.green : C.line, big ? 1.3 : 0.75);
    let cy = y + 18;
    let nx = M + 18;
    if (rank) { pg.circle(M + 26, cy + 2, 9, C.green); pg.text(M + 26, cy + 6, String(rank), "B", 10, C.white, { align: "center" }); nx += 20; }
    for (const l of nameLs) { pg.text(nx, cy + 6, l, "T", big ? 14 : 12.5, C.ink); cy += big ? 17 : 15; }
    if (meta) pg.text(M + 18, cy + 6, meta, "R", 8, C.muted);
    cy += 14;
    if (cards.length) { // the cause cards this organization serves
      let cx = M + 18;
      for (const c of cards) {
        pg.image("cause_" + c.id, cx, cy, 32, 32, 6);
        pg.text(cx + 40, cy + 15, "CAUSE", "B", 6.5, C.muted, { spacing: 0.8 });
        pg.text(cx + 40, cy + 27, c.name, "B", 9.5, C.green);
        cx += 40 + Math.max(60, width(c.name, "B", 9.5)) + 22;
      }
      cy += 40;
    }
    for (const b of badgeLs) { pg.text(M + 18, cy + 6, b, "B", 8.5, C.green); cy += 13; }
    ls.forEach((lines) => { for (const l of lines) { pg.text(M + 18, cy + 8, l, "R", 9.5, C.ink); cy += 13; } cy += 3; });
    if (links.length) {
      let lx = M + 18; cy += 4;
      for (const [lab, url] of links) {
        const w = width(lab + " \u2192", "B", 9, 0) ;
        pg.text(lx, cy + 9, lab + " \u2192", "B", 9, C.green);
        pg.link(lx - 2, cy - 2, w + 4, 15, url);
        lx += w + 22;
      }
      for (const b of o.badges || []) if (b.url) pg.link(M + 14, y + 18, bw - 28, 12, b.url);
    }
    y += h + 8;
  };

  for (const o of [...(model.top || []), ...(model.others || [])]) for (const c of o.cards || []) await img("cause_" + c.id, c.img);
  if (model.top && model.top.length) {
    sectionHead("My top picks", "Where I'll start", 120);
    model.top.forEach((o, i) => orgCard(o, i + 1, true));
  }
  if (model.others && model.others.length) {
    sectionHead("Also on my list", "More organizations to look at", 80);
    model.others.forEach((o) => orgCard(o, 0, false));
  }
  if (!(model.top && model.top.length) && !(model.others && model.others.length)) {
    need(40); y += 16; pg.text(M, y, "No organizations saved yet.", "I", 11, C.muted); y += 20;
  }

  // Next step
  need(96); y += 14;
  const bw = W - 2 * M;
  pg.rrect(M, y, bw, 74, 12, C.soft);
  pg.text(M + 20, y + 22, "NEXT STEP  \u00b7  ANALYZE: THE NUMBERS", "B", 8, C.green, { spacing: 1.2 });
  pg.text(M + 20, y + 42, "Check each top pick's finances with the Charity Analyzer.", "T", 13, C.ink);
  pg.text(M + 20, y + 60, (model.analyzerLabel || "MyCharityAnalyzer.com") + "  \u2192", "B", 9.5, C.green);
  pg.link(M + 20, y + 50, 220, 14, model.analyzerUrl || "https://www.gatewayforgood.com/charity-analyzer");
  y += 84;

  // Search prompt, so they can keep looking
  if (model.prompt) {
    sectionHead("Keep searching", "My search prompt for any AI tool", 80);
    const ls = wrap(model.prompt.replace(/\n+/g, "  "), "R", 8, W - 2 * M - 24);
    const h = ls.length * 10.5 + 18;
    need(Math.min(h, 400));
    let first = true;
    for (const l of ls) {
      if (y + 11 > H - BOTTOM) { newPage(); first = true; }
      pg.text(M + 12, y + 10, l, "R", 8, C.muted); y += 10.5;
    }
    y += 8;
  }

  // Notes
  const left = H - BOTTOM - y;
  if (left > 110) {
    y += 16; pg.text(M, y + 10, "MY NOTES", "B", 8, C.green, { spacing: 1.4 }); y += 26;
    while (y < H - BOTTOM - 8) { pg.line(M, y, W - M, y, C.line, 0.75); y += 24; }
  }

  const logoKey = await img("logo", model.logo);
  pages.forEach((p, i) => {
    p.line(M, H - 44, W - M, H - 44, C.line, 0.75);
    p.text(M, H - 26, "Find yours: " + (model.findUrl || "FindingOrganizations.com"), "B", 9, C.green);
    p.link(M, H - 36, 220, 14, model.findHref || "https://www.gatewayforgood.com/finding-organizations");
    p.text(M, H - 14, "Results come from a web search and are checked against IRS records (ProPublica Nonprofit Explorer). Please confirm details with each organization.", "R", 6.5, C.grey);
    if (logoKey) { const lw = 92, lh = lw * images.logo.info.h / images.logo.info.w; p.image(logoKey, W - M - lw, H - 38 - lh / 2 + 6, lw, lh); }
    else p.text(W - M, H - 26, "Gateway for Good", "B", 9, C.ink, { align: "right" });
    p.text(W / 2, H - 26, `Page ${i + 1} of ${pages.length}`, "R", 7.5, C.grey, { align: "center" });
  });
  return await assemble(pages, images, model.docTitle || model.title);
}
