// Social Fingerprint® Report as a printable PDF (US Letter). No outside libraries:
// standard PDF fonts (Helvetica, Times), JPEG card images embedded as-is, links that work when clicked.
// Used by the Worker to attach the PDF to the emailed report and for "Download my report (PDF)".
//
// buildSfiPdf(model, getImage) -> Uint8Array
//   model    = built by sfiPdfModel() in worker.js (title, statement, causes, strengths, actions, ideas, path)
//   getImage = async (url) -> Uint8Array of a baseline JPEG, or null

import { WIDTHS } from "./pdf-widths.js";

const W = 612, H = 792, M = 44;               // page size and side margin, in points
const TOP = 44, BOTTOM = 62;                   // space kept clear for the footer
const C = { green: [46, 125, 50], dark: [27, 94, 32], ink: [29, 42, 31], muted: [93, 107, 95], line: [217, 224, 212], soft: [227, 239, 224], bg: [243, 245, 239], white: [255, 255, 255], pale: [215, 236, 213], grey: [138, 143, 136] };
const FONTS = { R: "Helvetica", B: "Helvetica-Bold", I: "Helvetica-Oblique", T: "Times-Bold", Q: "Times-Italic" };

// ---------- text ----------
// Map to Windows-1252 (what the standard fonts use). Accents fall back to the plain letter; anything else is dropped.
const CP = { 0x20ac: 128, 0x201a: 130, 0x192: 131, 0x201e: 132, 0x2026: 133, 0x2020: 134, 0x2021: 135, 0x2c6: 136, 0x2030: 137, 0x160: 138, 0x2039: 139, 0x152: 140, 0x17d: 142,
  0x2018: 145, 0x2019: 146, 0x201c: 147, 0x201d: 148, 0x2022: 149, 0x2013: 150, 0x2014: 151, 0x2dc: 152, 0x2122: 153, 0x161: 154, 0x203a: 155, 0x153: 156, 0x17e: 158, 0x178: 159 };
function enc(s) {
  const out = [];
  for (const ch of String(s == null ? "" : s).replace(/[\r\t]/g, " ")) {
    const c = ch.codePointAt(0);
    if (c >= 32 && c < 127) out.push(c);
    else if (c >= 160 && c <= 255) out.push(c);
    else if (CP[c]) out.push(CP[c]);
    else if (c === 0x2192) out.push(0x2d, 0x3e); // ->
    else {
      const plain = ch.normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
      if (plain && plain !== ch && plain.codePointAt(0) < 127) out.push(plain.codePointAt(0));
    }
  }
  return out;
}
const width = (s, f, size) => enc(s).reduce((t, c) => t + (WIDTHS[FONTS[f]][c - 32] || 500), 0) * size / 1000;
const pdfStr = (s) => "(" + enc(s).map((c) => c === 40 || c === 41 || c === 92 ? "\\" + String.fromCharCode(c) : c < 127 ? String.fromCharCode(c) : "\\" + c.toString(8).padStart(3, "0")).join("") + ")";
function wrap(s, f, size, max) {
  const lines = [];
  for (const para of String(s || "").split(/\n/)) {
    let line = "";
    for (const word of para.split(/\s+/).filter(Boolean)) {
      const t = line ? line + " " + word : word;
      if (width(t, f, size) <= max || !line) line = t; else { lines.push(line); line = word; }
    }
    lines.push(line);
  }
  return lines;
}
const rgb = (c, op) => `${(c[0] / 255).toFixed(3)} ${(c[1] / 255).toFixed(3)} ${(c[2] / 255).toFixed(3)} ${op}`;

// ---------- JPEG ----------
function jpegInfo(b) {
  if (!b || b[0] !== 0xff || b[1] !== 0xd8) return null;
  let i = 2;
  while (i < b.length) {
    if (b[i] !== 0xff) { i++; continue; }
    const m = b[i + 1], len = (b[i + 2] << 8) | b[i + 3];
    if ((m >= 0xc0 && m <= 0xc3) || (m >= 0xc5 && m <= 0xc7) || (m >= 0xc9 && m <= 0xcb) || (m >= 0xcd && m <= 0xcf))
      return { h: (b[i + 5] << 8) | b[i + 6], w: (b[i + 7] << 8) | b[i + 8], comps: b[i + 9] };
    i += 2 + len;
  }
  return null;
}

// ---------- page drawing ----------
class Page {
  constructor() { this.ops = []; this.links = []; this.imgs = new Set(); }
  op(s) { this.ops.push(s); }
  fill(c) { this.op(rgb(c, "rg")); }
  stroke(c) { this.op(rgb(c, "RG")); }
  rect(x, y, w, h, c) { this.fill(c); this.op(`${x.toFixed(2)} ${(H - y - h).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`); }
  rrectPath(x, y, w, h, r) {
    const k = 0.5523 * r, X = x, Y = H - y - h;
    this.op(`${X + r} ${Y} m ${X + w - r} ${Y} l ${X + w - r + k} ${Y} ${X + w} ${Y + r - k} ${X + w} ${Y + r} c ${X + w} ${Y + h - r} l ${X + w} ${Y + h - r + k} ${X + w - r + k} ${Y + h} ${X + w - r} ${Y + h} c ${X + r} ${Y + h} l ${X + r - k} ${Y + h} ${X} ${Y + h - r + k} ${X} ${Y + h - r} c ${X} ${Y + r} l ${X} ${Y + r - k} ${X + r - k} ${Y} ${X + r} ${Y} c h`);
  }
  rrect(x, y, w, h, r, fillC, strokeC, lw = 1) {
    if (fillC) this.fill(fillC);
    if (strokeC) { this.stroke(strokeC); this.op(`${lw} w`); }
    this.rrectPath(x, y, w, h, r);
    this.op(fillC && strokeC ? "B" : fillC ? "f" : "S");
  }
  line(x1, y1, x2, y2, c, lw = 1) { this.stroke(c); this.op(`${lw} w ${x1} ${H - y1} m ${x2} ${H - y2} l S`); }
  circle(cx, cy, r, c) { const k = 0.5523 * r, Y = H - cy; this.fill(c); this.op(`${cx + r} ${Y} m ${cx + r} ${Y + k} ${cx + k} ${Y + r} ${cx} ${Y + r} c ${cx - k} ${Y + r} ${cx - r} ${Y + k} ${cx - r} ${Y} c ${cx - r} ${Y - k} ${cx - k} ${Y - r} ${cx} ${Y - r} c ${cx + k} ${Y - r} ${cx + r} ${Y - k} ${cx + r} ${Y} c f`); }
  // y = baseline, measured from the top of the page
  text(x, y, s, f, size, c, opts = {}) {
    let tx = x;
    const sp = opts.spacing || 0;
    const w = width(s, f, size) + sp * Math.max(0, enc(s).length - 1);
    if (opts.align === "center") tx = x - w / 2; else if (opts.align === "right") tx = x - w;
    this.fill(c);
    this.op(`BT /${f} ${size} Tf ${sp ? sp + " Tc " : ""}${tx.toFixed(2)} ${(H - y).toFixed(2)} Td ${pdfStr(s)} Tj${sp ? " 0 Tc" : ""} ET`);
    return w;
  }
  image(name, x, y, w, h, r) {
    this.imgs.add(name);
    this.op("q");
    if (r) { this.rrectPath(x, y, w, h, r); this.op("W n"); }
    this.op(`${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${x.toFixed(2)} ${(H - y - h).toFixed(2)} cm /${name} Do Q`);
  }
  link(x, y, w, h, url) { if (url) this.links.push([x, H - y - h, x + w, H - y, url]); }
}

// ---------- the report ----------
export async function buildSfiPdf(model, getImage) {
  const pages = [];
  let pg, y;
  const images = {}; // name -> { data, info }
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
    if (pages.length > 1) { // slim running header
      pg.text(M, 30, "SOCIAL FINGERPRINT\u00ae REPORT", "B", 7.5, C.green, { spacing: 1.2 });
      pg.text(W - M, 30, model.title, "R", 8, C.muted, { align: "right" });
      pg.line(M, 37, W - M, 37, C.line, 0.75);
      y = 56;
    }
  };
  const need = (h) => { if (y + h > H - BOTTOM) newPage(); };
  const para = (s, f, size, c, max, lead, x = M) => { for (const l of wrap(s, f, size, max)) { need(lead); y += lead; pg.text(x, y - lead * 0.25, l, f, size, c); } };
  const sectionHead = (eyebrow, title, keepWith = 120) => {
    need(54 + keepWith);
    y += 18;
    pg.text(M, y, eyebrow.toUpperCase(), "B", 8, C.green, { spacing: 1.4 });
    y += 21;
    pg.text(M, y, title, "T", 17, C.ink);
    y += 8;
    pg.rect(M, y, 38, 2.5, C.green);
    y += 12;
  };

  // ===== Page 1 =====
  newPage();
  // header band
  pg.rect(0, 0, W, 104, C.dark);
  pg.rect(0, 100, W, 4, C.green);
  pg.text(M, 36, (model.org || "Gateway for Good").toUpperCase() + "\u00ae  \u00b7  SOCIAL FINGERPRINT\u00ae INDEX", "B", 8, C.pale, { spacing: 1.3 });
  let tsize = 27; while (width(model.title, "T", tsize) > W - 2 * M - 120 && tsize > 18) tsize -= 1;
  pg.text(M, 72, model.title, "T", tsize, C.white);
  pg.text(M, 89, model.subtitle || "", "R", 9.5, C.pale);
  pg.text(W - M, 72, model.date || "", "R", 9.5, C.pale, { align: "right" });
  y = 122;

  // Giving Statement
  const S = model.statement;
  if (S && S.combined) {
    const lines = wrap("\u201c" + S.combined + "\u201d", "Q", 14, W - 2 * M - 40);
    const h = 34 + lines.length * 19 + (S.who ? 20 : 4) + 8;
    pg.rrect(M, y, W - 2 * M, h, 12, C.soft);
    pg.rect(M, y + 12, 4, h - 24, C.green);
    pg.text(M + 22, y + 22, (S.label || "MY GIVING STATEMENT").toUpperCase(), "B", 8, C.green, { spacing: 1.4 });
    let ly = y + 42;
    for (const l of lines) { pg.text(M + 22, ly, l, "Q", 14, C.ink); ly += 19; }
    if (S.who) pg.text(M + 22, ly + 3, "\u2014 " + S.who, "R", 10, C.muted);
    y += h + 6;
  }

  // Causes and strengths: three cards across
  const trio = async (eyebrow, title, list, kind) => {
    sectionHead(eyebrow, title, 150);
    const gap = 16, cw = (W - 2 * M - 2 * gap) / 3, iw = Math.min(118, cw);
    let maxH = 0;
    const meas = list.map((c) => ({ n: wrap(c.name, "B", 11, cw - 4), t: wrap(c.tag || "", "I", 8.5, cw - 4).slice(0, 4) }));
    meas.forEach((m) => { maxH = Math.max(maxH, iw + 18 + m.n.length * 13 + 4 + m.t.length * 11); });
    need(maxH + 6);
    for (let i = 0; i < list.length; i++) {
      const c = list[i], x = M + i * (cw + gap), ix = x + (cw - iw) / 2;
      const key = await img(kind + "_" + c.id, c.img);
      if (key) pg.image(key, ix, y, iw, iw, 12); else pg.rrect(ix, y, iw, iw, 12, C.bg);
      pg.circle(ix + 15, y + 15, 11, C.green);
      pg.text(ix + 15, y + 19, String(i + 1), "B", 11, C.white, { align: "center" });
      let ty = y + iw + 16;
      for (const l of meas[i].n) { pg.text(x + cw / 2, ty, l, "B", 11, C.ink, { align: "center" }); ty += 13; }
      ty += 2;
      for (const l of meas[i].t) { pg.text(x + cw / 2, ty, l, "I", 8.5, C.muted, { align: "center" }); ty += 11; }
    }
    y += maxH + 4;
  };
  await trio(model.causesEyebrow || "My Social Fingerprint", model.causesTitle || "The causes I care about most", model.causes, "cause");
  await trio(model.strengthsEyebrow || "My Social Fingerprint", model.strengthsTitle || "The strengths I bring", model.strengths, "strength");

  // Action plan
  const A = model.actions || [];
  if (A.length) {
    if (model.actionsHead) { // big "Take action now", small "Actions I selected" under it
      need(144); y += 18;
      pg.text(M, y + 16, model.actionsHead[1].toUpperCase(), "T", 19, C.ink, { spacing: 0.6 });
      y += 34; pg.text(M, y, model.actionsHead[0].toUpperCase(), "B", 8, C.green, { spacing: 1.4 });
      y += 8; pg.rect(M, y, 38, 2.5, C.green); y += 12;
    } else sectionHead("My action plan", "Actions I selected", 90);
    const first = A[0], bw = W - 2 * M;
    const body = wrap(first.body || "", "R", 10, bw - 36);
    const h = 30 + 22 + body.length * 14 + (first.url ? 28 : 6);
    need(h + 8);
    pg.rrect(M, y, bw, h, 12, C.green);
    pg.text(M + 18, y + 22, A.length > 1 ? "MY FIRST ACTION" : "MY ACTION", "B", 8, C.pale, { spacing: 1.4 });
    pg.text(M + 18, y + 42, first.title, "T", 15, C.white);
    let ly = y + 60;
    for (const l of body) { pg.text(M + 18, ly, l, "R", 10, C.white); ly += 14; }
    if (first.url) {
      const lbl = (first.label || "Open") + "  ->";
      const lw = width(lbl, "B", 9.5) + 24;
      pg.rrect(M + 18, ly - 4, lw, 22, 8, C.white);
      pg.text(M + 30, ly + 11, lbl, "B", 9.5, C.dark);
      pg.link(M + 18, ly - 4, lw, 22, first.url);
    }
    y += h + 10;
    for (let i = 1; i < A.length; i++) {
      const a = A[i];
      const bl = wrap(a.body || "", "R", 9.5, bw - 52);
      const hh = 22 + bl.length * 13 + (a.url ? 16 : 4);
      need(hh + 6);
      pg.circle(M + 12, y + 10, 10, C.soft);
      pg.text(M + 12, y + 14, String(i + 1), "B", 10, C.green, { align: "center" });
      pg.text(M + 32, y + 14, a.title, "B", 11, C.ink);
      let ly2 = y + 29;
      for (const l of bl) { pg.text(M + 32, ly2, l, "R", 9.5, C.ink); ly2 += 13; }
      if (a.url) { const t = (a.label || "Open") + " -> " + a.url.replace(/^https?:\/\/(www\.)?/, "").replace(/[?#].*$/, ""); pg.text(M + 32, ly2 + 1, t, "B", 8.5, C.green); pg.link(M + 32, ly2 - 9, width(t, "B", 8.5), 12, a.url); }
      y += hh + 4;
    }
  }

  // Ideas
  if ((model.ideas || []).length) {
    sectionHead("Ideas to get you going", "A place to start", 60);
    for (const idea of model.ideas) {
      const lines = wrap(idea, "R", 10, W - 2 * M - 18);
      need(lines.length * 14 + 6);
      pg.circle(M + 4, y + 7, 2.5, C.green);
      for (const l of lines) { pg.text(M + 16, y + 10, l, "R", 10, C.ink); y += 14; }
      y += 6;
    }
  }

  // Purpose, vision, mission
  if (S && (S.purpose || S.vision || S.mission)) {
    sectionHead("My giving statement", "Purpose, vision, and mission", 70);
    for (const [k, v] of [["Purpose", S.purpose], ["Vision", S.vision], ["Mission", S.mission]]) {
      if (!v) continue;
      const lines = wrap(v, "R", 10, W - 2 * M - 90);
      need(lines.length * 14 + 10);
      pg.text(M, y + 10, k.toUpperCase(), "B", 8, C.green, { spacing: 1.2 });
      for (const l of lines) { pg.text(M + 90, y + 10, l, "R", 10, C.ink); y += 14; }
      y += 8;
      pg.line(M, y - 3, W - M, y - 3, C.line, 0.5);
    }
  }

  // Details for each cause and strength
  // Each cause and strength with its card picture on the left and the text beside it
  const details = async (eyebrow, title, list, itemsLabel, termsLabel, kind) => {
    sectionHead(eyebrow, title, 90);
    const TH = 58, X = M + TH + 14, TW = W - M - X;
    for (const c of list) {
      const items = (c.items || []).slice(0, 6), terms = (c.search || []).slice(0, 5);
      const termLines = terms.length ? wrap(termsLabel + ": " + terms.join(" \u00b7 "), "R", 9, TW) : [];
      const itemLines = items.map((t) => wrap(t, "R", 9.5, TW - 14));
      const h = 22 + (items.length ? 14 : 0) + itemLines.reduce((t, l) => t + l.length * 12.5, 0) + termLines.length * 12 + 12;
      need(Math.max(TH + 12, Math.min(h, 200)));
      const key = await img(kind + "_" + c.id, c.img);
      if (key) pg.image(key, M, y + 2, TH, TH, 9); else pg.rrect(M, y + 2, TH, TH, 9, C.bg);
      const top = y;
      pg.text(X, y + 13, c.name, "T", 13, C.ink);
      pg.text(X + width(c.name, "T", 13) + 8, y + 13, c.tag || "", "I", 8.5, C.muted);
      y += 20;
      if (items.length) { need(14); pg.text(X, y + 10, itemsLabel, "B", 8.5, C.ink); y += 14; }
      for (const l of itemLines) { need(l.length * 12.5); pg.circle(X + 6, y + 6, 1.8, C.green); for (const t of l) { pg.text(X + 14, y + 9, t, "R", 9.5, C.ink); y += 12.5; } }
      if (termLines.length) { y += 3; for (const t of termLines) { need(12); pg.text(X, y + 9, t, "R", 9, C.muted); y += 12; } }
      if (y < top + TH + 6) y = top + TH + 6;
      y += 12;
    }
  };
  await details("My Social Fingerprint", "My causes in detail", model.causes, "What this looks like", "Search terms for finding organizations", "cause");
  await details("My Social Fingerprint", "My strengths in detail", model.strengths, "Ways you can help", "Volunteer roles to look for", "strength");

  // Giving path
  if ((model.path || []).length) {
    sectionHead("Where I'm headed", "My giving path", 110);
    const cw = (W - 2 * M - 20) / 3;
    const boxes = model.path.map((st) => {
      const steps = st.steps.map((s) => ({ ...s, lines: wrap(s.t, s.s === "next" ? "B" : "R", 8.5, cw - 42) }));
      return { st, steps, h: 50 + steps.reduce((t, s) => t + s.lines.length * 11 + 21, 0) };
    });
    const bh = Math.max(...boxes.map((b) => b.h)) + 6;
    need(bh);
    boxes.forEach((b, i) => {
      const x = M + i * (cw + 10);
      pg.rrect(x, y, cw, bh, 10, b.st.here ? C.soft : C.white, b.st.here ? C.green : C.line, b.st.here ? 1.5 : 0.75);
      pg.text(x + 12, y + 17, "STAGE " + (i + 1) + (b.st.here ? "  \u00b7  YOU ARE HERE" : ""), "B", 7, C.green, { spacing: 1 });
      pg.text(x + 12, y + 35, b.st.title, "T", 13, C.ink);
      let sy = y + 50;
      for (const s of b.steps) {
        if (s.s === "done") { pg.circle(x + 18, sy + 5, 6, C.green); pg.line(x + 15, sy + 5, x + 17.5, sy + 7.5, C.white, 1.3); pg.line(x + 17.5, sy + 7.5, x + 21.5, sy + 2.5, C.white, 1.3); }
        else { pg.circle(x + 18, sy + 5, 6, s.s === "next" || s.s === "open" ? C.green : C.line); pg.circle(x + 18, sy + 5, 4.6, C.white); }
        let ly = sy + 8;
        for (const l of s.lines) { pg.text(x + 30, ly, l, s.s === "next" ? "B" : "R", 8.5, s.s === "soon" ? C.muted : C.ink); ly += 11; }
        const tag = s.s === "done" ? "Done" : s.s === "next" ? "Next" : s.s === "open" ? "Available now" : "Coming soon";
        pg.text(x + 30, ly + 1, tag, "B", 7.5, s.s === "soon" ? C.grey : C.green);
        if (s.url && (s.s === "next" || s.s === "open")) pg.link(x + 6, sy - 4, cw - 12, ly - sy + 8, s.url);
        sy = ly + 13;
      }
    });
    y += bh + 6;
  }

  // Notes lines, so the printout can come to an event
  const left = H - BOTTOM - y;
  if (left > 110) {
    y += 16;
    pg.text(M, y + 10, "MY NOTES", "B", 8, C.green, { spacing: 1.4 });
    y += 26;
    while (y < H - BOTTOM - 8) { pg.line(M, y, W - M, y, C.line, 0.75); y += 24; }
  }

  // Footers on every page
  const logoKey = await img("logo", model.logo);
  pages.forEach((p, i) => {
    p.line(M, H - 44, W - M, H - 44, C.line, 0.75);
    p.text(M, H - 26, "Find yours: " + (model.findUrl || "MySocialFingerprint.com"), "B", 9, C.green);
    p.link(M, H - 36, 200, 14, model.findHref || "https://www.gatewayforgood.com/social-fingerprint");
    p.text(M, H - 14, "Social Fingerprint and Gateway for Good are registered trademarks of Gateway for Good.", "R", 6.5, C.grey);
    if (logoKey) { const lw = 92, lh = lw * images.logo.info.h / images.logo.info.w; p.image(logoKey, W - M - lw, H - 38 - lh / 2 + 6, lw, lh); }
    else p.text(W - M, H - 26, "Gateway for Good", "B", 9, C.ink, { align: "right" });
    p.text(W / 2, H - 26, `Page ${i + 1} of ${pages.length}`, "R", 7.5, C.grey, { align: "center" });
  });

  return await assemble(pages, images, model.docTitle || model.title);
}

// ---------- file assembly ----------
async function deflate(str) {
  const bytes = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) bytes[i] = str.charCodeAt(i) & 255;
  if (typeof CompressionStream === "undefined") return { data: bytes, filter: "" };
  const cs = new CompressionStream("deflate");
  const out = new Response(new Blob([bytes]).stream().pipeThrough(cs));
  return { data: new Uint8Array(await out.arrayBuffer()), filter: "/Filter /FlateDecode " };
}
async function assemble(pages, images, title) {
  const objs = []; // each: array of Uint8Array/string parts
  const add = (parts) => { objs.push(parts); return objs.length; };
  const catalog = add(null), pagesId = add(null);
  const fontIds = {};
  for (const [k, name] of Object.entries(FONTS)) fontIds[k] = add([`<< /Type /Font /Subtype /Type1 /BaseFont /${name} /Encoding /WinAnsiEncoding >>`]);
  const imgIds = {};
  for (const [k, v] of Object.entries(images)) {
    if (!v) continue;
    const cs = v.info.comps === 1 ? "/DeviceGray" : v.info.comps === 4 ? "/DeviceCMYK /Decode [1 0 1 0 1 0 1 0]" : "/DeviceRGB";
    imgIds[k] = add([`<< /Type /XObject /Subtype /Image /Width ${v.info.w} /Height ${v.info.h} /ColorSpace ${cs} /BitsPerComponent 8 /Filter /DCTDecode /Length ${v.data.length} >>\nstream\n`, v.data, "\nendstream"]);
  }
  const fontRes = Object.entries(fontIds).map(([k, id]) => `/${k} ${id} 0 R`).join(" ");
  const pageIds = [];
  for (const p of pages) {
    const z = await deflate(p.ops.join("\n"));
    const content = add([`<< ${z.filter}/Length ${z.data.length} >>\nstream\n`, z.data, "\nendstream"]);
    const annots = p.links.map((l) => add([`<< /Type /Annot /Subtype /Link /Rect [${l.slice(0, 4).map((n) => n.toFixed(1)).join(" ")}] /Border [0 0 0] /A << /S /URI /URI ${pdfStr(l[4])} >> >>`]));
    const xo = [...p.imgs].filter((n) => imgIds[n]).map((n) => `/${n} ${imgIds[n]} 0 R`).join(" ");
    pageIds.push(add([`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << ${fontRes} >>${xo ? ` /XObject << ${xo} >>` : ""} >> /Contents ${content} 0 R${annots.length ? ` /Annots [${annots.map((a) => a + " 0 R").join(" ")}]` : ""} >>`]));
  }
  objs[catalog - 1] = [`<< /Type /Catalog /Pages ${pagesId} 0 R /ViewerPreferences << /DisplayDocTitle true >> >>`];
  objs[pagesId - 1] = [`<< /Type /Pages /Kids [${pageIds.map((i) => i + " 0 R").join(" ")}] /Count ${pageIds.length} >>`];
  const info = add([`<< /Title ${pdfStr(title)} /Author (Gateway for Good) /Creator (Gateway for Good Social Fingerprint Index) >>`]);

  const chunks = []; let len = 0; const offsets = [];
  const push = (x) => { const b = typeof x === "string" ? latin1(x) : x; chunks.push(b); len += b.length; };
  push("%PDF-1.4\n%\xe2\xe3\xcf\xd3\n");
  objs.forEach((parts, i) => { offsets.push(len); push(`${i + 1} 0 obj\n`); parts.forEach(push); push("\nendobj\n"); });
  const xref = len;
  push(`xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offsets.map((o) => String(o).padStart(10, "0") + " 00000 n \n").join(""));
  push(`trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  const out = new Uint8Array(len); let o = 0;
  for (const c of chunks) { out.set(c, o); o += c.length; }
  return out;
}
function latin1(s) { const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) & 255; return b; }

// Base64 for email attachments.
export function toBase64(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

// Building blocks shared with the My Giving List PDF (list-pdf.js).
export { Page, wrap, width, assemble, jpegInfo, C as PDF_COLORS, W as PDF_W, H as PDF_H, M as PDF_M, TOP as PDF_TOP, BOTTOM as PDF_BOTTOM };
