/**
 * Draws the pictures the invite, waitlist and win-back templates use: people avatars, feature icons, and product
 * pictures (a team board, a dashboard, an offline editor, a welcome checklist, a shared inbox), drawn as SVG and
 * rendered to PNG with resvg. The animated ones are drawn frame by frame into `_assets/illustrations/frames/`, and
 * `_scripts/make-gifs.py` joins them into GIFs. Each GIF's first frame is a complete picture on its own, since classic
 * Outlook shows only that frame.
 *
 *   node _scripts/draw-illustrations.mjs && python _scripts/make-gifs.py
 */
import { Resvg } from "@resvg/resvg-js";
import { mkdirSync, writeFileSync } from "node:fs";

const OUT = "_assets/illustrations";
mkdirSync(`${OUT}/frames`, { recursive: true });
const png = (svg) => new Resvg(svg, { font: { loadSystemFonts: true, defaultFontFamily: "Arial" } }).render().asPng();
const pad = (n) => String(n).padStart(2, "0");
const FRAMES = 12;
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

const INK = "#1f2937";
const SOFT = "#6b7280";
const LINE = "#e5e7eb";
const P = { violet: "#7c5cff", coral: "#ff6b5a", amber: "#ffb020", mint: "#18c08f", sky: "#2fa8ff", pink: "#ff5fa2", teal: "#12b5a6" };

// ---- People: flat portraits on a colored circle.
const PEOPLE = {
  maya: { bg: "#ffd9cf", skin: "#a0664a", hair: "#2b1a14", shirt: P.coral, style: "long" },
  leo: { bg: "#d6ecff", skin: "#f1c7a5", hair: "#6b4226", shirt: P.sky, style: "short", glasses: true },
  ivy: { bg: "#d4f5e8", skin: "#e8b48f", hair: "#151515", shirt: P.mint, style: "bob" },
  sol: { bg: "#ffeec2", skin: "#6e4130", hair: "#1c1210", shirt: P.amber, style: "curly" },
  kit: { bg: "#e7e0ff", skin: "#f3d2b5", hair: "#b5462b", shirt: P.violet, style: "bun" },
  ren: { bg: "#ffdcec", skin: "#8a5a42", hair: "#24160f", shirt: P.pink, style: "short", beard: true },
};
function person(p, size = 192) {
  const hairBack = { long: `<path d="M50 92 q0 -58 46 -58 q46 0 46 58 v56 h-92z" fill="${p.hair}"/>`, bob: `<path d="M52 96 q0 -60 44 -60 q44 0 44 60 v22 h-88z" fill="${p.hair}"/>`, curly: `<circle cx="96" cy="70" r="46" fill="${p.hair}"/>`, bun: `<circle cx="96" cy="34" r="18" fill="${p.hair}"/>`, short: "" }[p.style];
  const hairTop = {
    long: `<path d="M60 78 q8 -34 36 -34 q30 0 38 34 q-30 -14 -74 0z" fill="${p.hair}"/>`,
    bob: `<path d="M58 84 q4 -38 38 -38 q34 0 38 38 q-20 -18 -76 0z" fill="${p.hair}"/>`,
    curly: `<g fill="${p.hair}"><circle cx="70" cy="58" r="16"/><circle cx="92" cy="48" r="17"/><circle cx="116" cy="54" r="16"/><circle cx="128" cy="72" r="12"/><circle cx="62" cy="76" r="12"/></g>`,
    bun: `<path d="M60 82 q6 -38 36 -38 q30 0 36 38 q-34 -16 -72 0z" fill="${p.hair}"/>`,
    short: `<path d="M60 80 q2 -36 36 -36 q34 0 36 32 q-10 -12 -30 -12 q-22 0 -42 16z" fill="${p.hair}"/>`,
  }[p.style];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 192 192"><defs><clipPath id="c"><circle cx="96" cy="96" r="96"/></clipPath></defs>
    <g clip-path="url(#c)"><rect width="192" height="192" fill="${p.bg}"/>${hairBack}
    <path d="M30 192 q0 -50 66 -50 q66 0 66 50z" fill="${p.shirt}"/><rect x="84" y="118" width="24" height="30" rx="10" fill="${p.skin}"/>
    <ellipse cx="96" cy="88" rx="36" ry="42" fill="${p.skin}"/>
    <circle cx="82" cy="90" r="4" fill="${INK}"/><circle cx="110" cy="90" r="4" fill="${INK}"/>
    <path d="M84 108 q12 10 24 0" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
    <ellipse cx="72" cy="102" rx="6" ry="3.5" fill="#ff7b7b" opacity="0.35"/><ellipse cx="120" cy="102" rx="6" ry="3.5" fill="#ff7b7b" opacity="0.35"/>
    ${p.beard ? `<path d="M64 96 q32 52 64 0 q-6 34 -32 34 q-26 0 -32 -34z" fill="${p.hair}"/><path d="M86 108 q10 6 20 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>` : ""}
    ${p.glasses ? `<g fill="none" stroke="${INK}" stroke-width="3"><circle cx="82" cy="90" r="11"/><circle cx="110" cy="90" r="11"/><path d="M93 90h6"/></g>` : ""}
    ${hairTop}</g></svg>`;
}
for (const [name, p] of Object.entries(PEOPLE)) writeFileSync(`${OUT}/avatar-${name}.png`, png(person(p)));

// ---- Shared pieces of the product pictures.
const W = 1040;
const H = 520;
const bg = (a, b, id = "g") => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>`;
const windowAt = (x, y, w, h, title) => `<rect x="${x + 6}" y="${y + 10}" width="${w}" height="${h}" rx="18" fill="#000" opacity="0.10"/>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="#fff"/>
  <path d="M${x} ${y + 18} a18 18 0 0 1 18 -18 h${w - 36} a18 18 0 0 1 18 18 v26 h-${w}z" fill="#f6f7fb"/>
  <circle cx="${x + 24}" cy="${y + 22}" r="6" fill="#ff5f57"/><circle cx="${x + 44}" cy="${y + 22}" r="6" fill="#febc2e"/><circle cx="${x + 64}" cy="${y + 22}" r="6" fill="#28c840"/>
  <text x="${x + w / 2}" y="${y + 28}" font-family="Arial" font-size="15" font-weight="700" fill="${SOFT}" text-anchor="middle">${title}</text>
  <path d="M${x} ${y + 44} h${w}" stroke="${LINE}" stroke-width="2"/>`;
const face = (name, cx, cy, r) => `<image href="data:image/png;base64,${png(person(PEOPLE[name], r * 2)).toString("base64")}" x="${cx - r}" y="${cy - r}" width="${r * 2}" height="${r * 2}"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#fff" stroke-width="3"/>`;
const cursor = (x, y, color, name) => `<g transform="translate(${x} ${y})"><path d="M0 0 l0 26 l7 -7 l6 13 l6 -3 l-6 -12 l10 0z" fill="${color}" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/>
  <rect x="18" y="26" width="${name.length * 10 + 18}" height="26" rx="13" fill="${color}"/><text x="${27}" y="44" font-family="Arial" font-size="15" font-weight="700" fill="#fff">${name}</text></g>`;
const bar = (x, y, w, c, o = 1) => `<rect x="${x}" y="${y}" width="${w}" height="10" rx="5" fill="${c}" opacity="${o}"/>`;
const cardAt = (x, y, tag, w1, who) => `<g><rect x="${x}" y="${y}" width="214" height="78" rx="12" fill="#fff" stroke="${LINE}" stroke-width="2"/>
  <rect x="${x + 14}" y="${y + 14}" width="44" height="12" rx="6" fill="${tag}"/>${bar(x + 14, y + 36, w1, "#d1d5db")}${bar(x + 14, y + 54, w1 * 0.6, "#e5e7eb")}${face(who, x + 186, y + 52, 15)}</g>`;

// ---- Team board: a card moves from To do to Doing, with two live cursors.
for (let f = 0; f < FRAMES; f++) {
  const t = ease(Math.min(1, f / (FRAMES - 3)));
  const cols = [["To do", P.coral, 3], ["Doing", P.amber, 2], ["Done", P.mint, 3]];
  let body = bg("#efeaff", "#ffe9e1") + `<circle cx="80" cy="460" r="120" fill="#fff" opacity="0.35"/><circle cx="980" cy="60" r="90" fill="#fff" opacity="0.35"/>` + windowAt(70, 34, 900, 452, "Northwind Design · Spring launch");
  cols.forEach(([name, c, n], i) => {
    const x = 96 + i * 290;
    body += `<rect x="${x}" y="98" width="262" height="370" rx="14" fill="#f6f7fb"/><circle cx="${x + 22}" cy="122" r="7" fill="${c}"/><text x="${x + 38}" y="128" font-family="Arial" font-size="17" font-weight="700" fill="${INK}">${name}</text><text x="${x + 240}" y="128" font-family="Arial" font-size="15" fill="${SOFT}" text-anchor="end">${i === 0 ? (t < 0.5 ? 3 : 2) : i === 1 ? (t < 0.5 ? 2 : 3) : n}</text>`;
    const who = ["maya", "leo", "ivy", "sol", "kit", "ren"];
    const tags = [P.violet, P.sky, P.pink, P.teal];
    for (let k = 0; k < (i === 1 ? 2 : 3); k++) {
      if (i === 0 && k === 0) continue;
      body += cardAt(x + 24, 146 + k * 94 + (i === 1 ? 94 : 0), tags[(i + k) % 4], 130 - k * 18, who[(i * 2 + k) % 6]);
    }
  });
  const mx = 96 + 24 + t * 290;
  const my = 146 + t * 0;
  body += `<g transform="rotate(${Math.sin(t * Math.PI) * -4} ${mx + 107} ${my + 39})"><rect x="${mx + 4}" y="${my + 8}" width="214" height="78" rx="12" fill="#000" opacity="${0.1 * Math.sin(t * Math.PI)}"/>${cardAt(mx, my, P.violet, 150, "maya")}</g>`;
  body += cursor(mx + 150, my + 50, P.coral, "Maya");
  body += cursor(760 + Math.sin((f / FRAMES) * Math.PI * 2) * 30, 330 + Math.cos((f / FRAMES) * Math.PI * 2) * 16, P.sky, "Leo");
  writeFileSync(`${OUT}/frames/team-board-${pad(f)}.png`, png(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>`));
}

// ---- Product dashboard (what they're waiting for): bars and a line grow in.
for (let f = 0; f < FRAMES; f++) {
  const g = f === 0 ? 1 : ease(Math.min(1, f / (FRAMES - 4)));
  let body = bg("#e3f3ff", "#efe9ff") + `<circle cx="960" cy="470" r="140" fill="#fff" opacity="0.4"/>` + windowAt(70, 34, 900, 452, "Keel Studio");
  body += `<rect x="70" y="78" width="190" height="408" fill="#f6f7fb"/><path d="M70 468 a18 18 0 0 0 18 18 h172 v-18z" fill="#f6f7fb"/>`;
  [["Overview", P.violet], ["Reports", P.sky], ["Clients", P.mint], ["Invoices", P.amber], ["Settings", "#9ca3af"]].forEach(([n, c], i) => {
    body += `${i === 0 ? `<rect x="84" y="${96 + i * 46}" width="162" height="36" rx="10" fill="#fff"/>` : ""}<rect x="100" y="${106 + i * 46}" width="16" height="16" rx="5" fill="${c}"/><text x="128" y="${120 + i * 46}" font-family="Arial" font-size="16" font-weight="${i === 0 ? 700 : 400}" fill="${INK}">${n}</text>`;
  });
  [["Revenue", "$48.2k", P.mint, "+12%"], ["Projects", "126", P.sky, "+8"], ["Hours", "1,940", P.violet, "+5%"]].forEach(([k, v, c, d], i) => {
    const x = 284 + i * 228;
    body += `<rect x="${x}" y="98" width="210" height="96" rx="14" fill="#fff" stroke="${LINE}" stroke-width="2"/><text x="${x + 18}" y="128" font-family="Arial" font-size="15" fill="${SOFT}">${k}</text><text x="${x + 18}" y="170" font-family="Arial" font-size="30" font-weight="700" fill="${INK}">${v}</text><rect x="${x + 136}" y="146" width="58" height="26" rx="13" fill="${c}" opacity="0.15"/><text x="${x + 165}" y="165" font-family="Arial" font-size="14" font-weight="700" fill="${c}" text-anchor="middle">${d}</text>`;
  });
  body += `<rect x="284" y="212" width="666" height="256" rx="14" fill="#fff" stroke="${LINE}" stroke-width="2"/><text x="304" y="244" font-family="Arial" font-size="16" font-weight="700" fill="${INK}">This year</text>`;
  const hs = [70, 110, 90, 140, 120, 170, 150, 190, 175, 205];
  hs.forEach((h, i) => {
    const hh = h * g;
    body += `<rect x="${318 + i * 62}" y="${448 - hh}" width="34" height="${hh}" rx="8" fill="${i % 2 ? P.violet : P.sky}" opacity="${i === hs.length - 1 ? 1 : 0.85}"/>`;
  });
  const pts = hs.map((h, i) => `${335 + i * 62},${430 - h * g - 20}`).join(" ");
  body += `<polyline points="${pts}" fill="none" stroke="${P.coral}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`;
  writeFileSync(`${OUT}/frames/dashboard-${pad(f)}.png`, png(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>`));
}

// ---- Welcome checklist (the spot is ready): steps tick off one by one.
const STEPS = ["Claim your spot", "Name your studio", "Import a client", "Send your first invoice"];
for (let f = 0; f < FRAMES; f++) {
  const done = f === 0 ? 1 : Math.min(4, Math.floor(f / 2.5) + 1);
  let body = bg("#dcfbef", "#fff3d6") + `<circle cx="90" cy="80" r="110" fill="#fff" opacity="0.4"/>` + windowAt(150, 34, 740, 452, "Keel Studio · Welcome");
  body += `<text x="200" y="128" font-family="Arial" font-size="30" font-weight="700" fill="${INK}">Welcome in, Ava</text><text x="200" y="160" font-family="Arial" font-size="17" fill="${SOFT}">Four steps and you're set up.</text>`;
  body += `<rect x="200" y="182" width="640" height="12" rx="6" fill="#eef0f4"/><rect x="200" y="182" width="${(640 * done) / 4}" height="12" rx="6" fill="${P.mint}"/>`;
  STEPS.forEach((s, i) => {
    const y = 218 + i * 62;
    const ok = i < done;
    body += `<rect x="200" y="${y}" width="640" height="50" rx="12" fill="${ok ? "#ecfdf5" : "#fff"}" stroke="${ok ? "#a7f3d0" : LINE}" stroke-width="2"/>
      <circle cx="228" cy="${y + 25}" r="13" fill="${ok ? P.mint : "#fff"}" stroke="${ok ? P.mint : "#d1d5db"}" stroke-width="3"/>${ok ? `<path d="M221 ${y + 25} l5 5 l9 -10" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : ""}
      <text x="256" y="${y + 31}" font-family="Arial" font-size="17" font-weight="${ok ? 700 : 400}" fill="${ok ? "#047857" : INK}">${s}</text>`;
  });
  for (let k = 0; k < 14 && done === 4; k++) body += `<rect x="${120 + ((k * 137 + f * 31) % 820)}" y="${(k * 71 + f * 40) % 460}" width="12" height="7" rx="3" fill="${Object.values(P)[k % 7]}" transform="rotate(${k * 40 + f * 30} ${126 + ((k * 137 + f * 31) % 820)} ${(k * 71 + f * 40) % 460})"/>`;
  writeFileSync(`${OUT}/frames/welcome-${pad(f)}.png`, png(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>`));
}

// ---- Offline editor (win-back): editing offline, then syncing, then synced.
for (let f = 0; f < FRAMES; f++) {
  const phase = f < 5 ? "offline" : f < 9 ? "sync" : "done";
  let body = bg("#fff1e0", "#ffe4ef") + `<circle cx="960" cy="90" r="120" fill="#fff" opacity="0.4"/>` + windowAt(110, 34, 820, 452, "Trip plan · Oyen");
  const pill = { offline: ["Working offline", P.amber, "#fff7e6"], sync: ["Syncing…", P.sky, "#e8f5ff"], done: ["All changes synced", P.mint, "#e7f9f1"] }[phase];
  body += `<rect x="690" y="92" width="214" height="38" rx="19" fill="${pill[2]}" stroke="${pill[1]}" stroke-width="2"/><circle cx="714" cy="111" r="7" fill="${pill[1]}"/><text x="730" y="117" font-family="Arial" font-size="16" font-weight="700" fill="${INK}">${pill[0]}</text>`;
  body += `<text x="150" y="122" font-family="Arial" font-size="28" font-weight="700" fill="${INK}">Lisbon, 4 days</text>`;
  const typed = 5;
  [["Day 1 · Alfama walk, tram 28", P.coral], ["Day 2 · Sintra by train", P.violet], ["Day 3 · LX Factory, sunset at Miradouro", P.sky], ["Day 4 · Belém, pastéis", P.amber], ["Pack: adapter, light jacket", P.mint]].forEach(([s, c], i) => {
    const y = 156 + i * 58;
    const show = i < typed;
    body += `<rect x="150" y="${y}" width="520" height="44" rx="10" fill="#f8f9fc"/><rect x="150" y="${y}" width="6" height="44" rx="3" fill="${c}"/>`;
    if (show) body += `<text x="172" y="${y + 28}" font-family="Arial" font-size="17" fill="${INK}">${s}</text>`;
    if (i === typed - 1 && phase === "offline" && f % 2 === 0) body += `<rect x="${178 + s.length * 8.6}" y="${y + 11}" width="3" height="22" fill="${INK}"/>`;
  });
  body += `<rect x="700" y="156" width="196" height="276" rx="14" fill="#f8f9fc"/><text x="716" y="186" font-family="Arial" font-size="15" font-weight="700" fill="${SOFT}">CHANGES</text>`;
  const pend = phase === "offline" ? 5 : phase === "sync" ? 5 - (f - 4) : 0;
  body += `<text x="716" y="236" font-family="Arial" font-size="46" font-weight="700" fill="${phase === "done" ? P.mint : P.amber}">${phase === "done" ? "✓" : pend}</text><text x="716" y="266" font-family="Arial" font-size="15" fill="${SOFT}">${phase === "done" ? "saved to the cloud" : "waiting to sync"}</text>`;
  if (phase === "sync") body += `<rect x="716" y="292" width="160" height="10" rx="5" fill="#e5e7eb"/><rect x="716" y="292" width="${40 * (f - 4)}" height="10" rx="5" fill="${P.sky}"/>`;
  body += `<g transform="translate(724 330)"><path d="M10 40 q-14 0 -14 -14 q0 -14 16 -14 q4 -16 22 -16 q20 0 22 20 q14 0 14 12 q0 12 -14 12z" fill="${phase === "offline" ? "#e5e7eb" : "#dbeafe"}"/>${phase === "offline" ? `<path d="M-2 -8 l70 60" stroke="${P.coral}" stroke-width="5" stroke-linecap="round"/>` : ""}</g>`;
  writeFileSync(`${OUT}/frames/offline-${pad(f)}.png`, png(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>`));
}

// ---- Shared inbox (still).
{
  let body = bg("#ece7ff", "#e0f4ff") + windowAt(110, 34, 820, 452, "Support · Shared inbox");
  [["Refund for order #2218", "maya", P.coral, "Maya"], ["Can I change my plan?", "leo", P.sky, "Leo"], ["Invoice address update", "ivy", P.mint, "Ivy"], ["Love the new export!", "sol", P.amber, "Sol"], ["Login link expired", "kit", P.violet, "Kit"]].forEach(([s, who, c, n], i) => {
    const y = 100 + i * 74;
    body += `<rect x="140" y="${y}" width="760" height="60" rx="12" fill="${i === 0 ? "#f5f3ff" : "#fff"}" stroke="${LINE}" stroke-width="2"/><circle cx="168" cy="${y + 30}" r="7" fill="${i < 2 ? P.coral : "#d1d5db"}"/><text x="190" y="${y + 36}" font-family="Arial" font-size="18" font-weight="${i < 2 ? 700 : 400}" fill="${INK}">${s}</text>
      <rect x="${742}" y="${y + 16}" width="${n.length * 10 + 46}" height="28" rx="14" fill="${c}" opacity="0.15"/>${face(who, 758, y + 30, 12)}<text x="776" y="${y + 36}" font-family="Arial" font-size="15" font-weight="700" fill="${c}">${n}</text>`;
  });
  writeFileSync(`${OUT}/inbox.png`, png(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>`));
}

// ---- Feature icons: a picture on a pastel tile.
const tile = (bgc, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="0 0 192 192"><rect width="192" height="192" rx="44" fill="${bgc}"/>${body}</svg>`;
const ICONS = {
  rocket: tile("#ffe0d6", `<g transform="rotate(35 96 96)"><path d="M96 28 q34 30 30 92 h-60 q-4 -62 30 -92z" fill="#fff" stroke="${INK}" stroke-width="6"/><circle cx="96" cy="78" r="14" fill="#4cc9f0" stroke="${INK}" stroke-width="6"/><path d="M66 104 l-20 26 h22z M126 104 l20 26 h-22z" fill="#ff7a59" stroke="${INK}" stroke-width="5"/><path d="M80 124 q16 40 32 0z" fill="#ffc93c"/></g>`),
  bolt: tile("#fff1c9", `<path d="M108 30 L58 108 h34 l-10 56 l52 -82 h-36z" fill="#ffc93c" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`),
  calendar: tile("#d6f7e8", `<rect x="42" y="52" width="108" height="100" rx="16" fill="#fff" stroke="${INK}" stroke-width="6"/><rect x="42" y="52" width="108" height="28" rx="12" fill="#3ecf8e" stroke="${INK}" stroke-width="6"/><circle cx="76" cy="110" r="9" fill="#ff7a59"/><circle cx="116" cy="110" r="9" fill="#9b8cff"/><rect x="66" y="38" width="10" height="26" rx="5" fill="${INK}"/><rect x="116" y="38" width="10" height="26" rx="5" fill="${INK}"/>`),
  chat: tile("#ebe7ff", `<path d="M40 56 h112 a14 14 0 0 1 14 14 v50 a14 14 0 0 1 -14 14 h-62 l-30 24 v-24 h-20 a14 14 0 0 1 -14 -14 v-50 a14 14 0 0 1 14 -14z" fill="#9b8cff" stroke="${INK}" stroke-width="6"/><circle cx="72" cy="96" r="8" fill="#fff"/><circle cx="98" cy="96" r="8" fill="#fff"/><circle cx="124" cy="96" r="8" fill="#fff"/>`),
  phone: tile("#d9f2fc", `<rect x="62" y="30" width="68" height="132" rx="14" fill="#fff" stroke="${INK}" stroke-width="6"/><rect x="72" y="46" width="48" height="84" rx="6" fill="#4cc9f0"/><circle cx="96" cy="146" r="6" fill="${INK}"/><path d="M80 90 l10 10 l20 -22" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>`),
  heart: tile("#ffe3f1", `<path transform="translate(96 100) scale(3.6)" d="M0 12 C-20 -2 -16 -22 0 -12 C16 -22 20 -2 0 12z" fill="#ff5d7a" stroke="${INK}" stroke-width="1.6"/>`),
  gift: tile("#ffe0d6", `<rect x="44" y="84" width="104" height="70" rx="10" fill="#ff7a59" stroke="${INK}" stroke-width="6"/><rect x="36" y="64" width="120" height="28" rx="8" fill="#ffc93c" stroke="${INK}" stroke-width="6"/><rect x="88" y="64" width="16" height="90" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M96 64 q-30 -34 -38 -8 q-4 12 38 8 q42 4 38 -8 q-8 -26 -38 8z" fill="#fff" stroke="${INK}" stroke-width="5"/>`),
  shield: tile("#d6f7e8", `<path d="M96 32 l50 18 v40 q0 46 -50 70 q-50 -24 -50 -70 v-40z" fill="#3ecf8e" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M74 96 l16 16 l30 -32" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
  key: tile("#fff1c9", `<circle cx="72" cy="96" r="26" fill="#ffc93c" stroke="${INK}" stroke-width="6"/><circle cx="72" cy="96" r="9" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M98 96 h56 v22 M134 96 v16" stroke="${INK}" stroke-width="8" fill="none" stroke-linecap="round"/>`),
};
for (const [name, svg] of Object.entries(ICONS)) writeFileSync(`${OUT}/icon-${name}.png`, png(svg));
// ---- More icons, for the first eight templates.
const MORE = {
  card: tile("#e7e0ff", `<rect x="34" y="56" width="124" height="82" rx="14" fill="#7c5cff" stroke="${INK}" stroke-width="6"/><rect x="34" y="74" width="124" height="16" fill="${INK}"/><rect x="50" y="106" width="40" height="12" rx="6" fill="#fff"/><circle cx="128" cy="114" r="10" fill="#ffb020"/><circle cx="140" cy="114" r="10" fill="#ff6b5a" opacity="0.85"/>`),
  truck: tile("#d9f2fc", `<rect x="26" y="66" width="88" height="62" rx="8" fill="#2fa8ff" stroke="${INK}" stroke-width="6"/><path d="M114 82 h26 l20 22 v24 h-46z" fill="#fff" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><circle cx="56" cy="134" r="13" fill="#fff" stroke="${INK}" stroke-width="6"/><circle cx="136" cy="134" r="13" fill="#fff" stroke="${INK}" stroke-width="6"/>`),
  alert: tile("#ffe0d6", `<path d="M96 34 l64 112 h-128z" fill="#ff6b5a" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><rect x="90" y="76" width="12" height="40" rx="6" fill="#fff"/><circle cx="96" cy="130" r="7" fill="#fff"/>`),
  id: tile("#fff1c9", `<rect x="30" y="52" width="132" height="90" rx="12" fill="#fff" stroke="${INK}" stroke-width="6"/><circle cx="66" cy="90" r="16" fill="#ffb020"/><path d="M44 126 q22 -26 44 0z" fill="#ffb020"/><rect x="100" y="78" width="46" height="9" rx="4" fill="${INK}"/><rect x="100" y="96" width="34" height="9" rx="4" fill="#d1d5db"/><rect x="100" y="114" width="40" height="9" rx="4" fill="#d1d5db"/>`),
  trash: tile("#ffe3f1", `<rect x="56" y="64" width="80" height="92" rx="10" fill="#ff5fa2" stroke="${INK}" stroke-width="6"/><rect x="44" y="50" width="104" height="16" rx="8" fill="#fff" stroke="${INK}" stroke-width="6"/><rect x="80" y="36" width="32" height="16" rx="6" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M80 84 v54 M112 84 v54" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`),
  download: tile("#d6f7e8", `<path d="M96 36 v74" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M66 84 l30 30 l30 -30" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/><rect x="40" y="128" width="112" height="26" rx="10" fill="#18c08f" stroke="${INK}" stroke-width="6"/>`),
  box: tile("#ffeec2", `<path d="M40 70 l56 -26 l56 26 v62 l-56 26 l-56 -26z" fill="#e9b86a" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M40 70 l56 26 l56 -26 M96 96 v62" fill="none" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M68 57 l56 26" stroke="#fff" stroke-width="8"/>`),
  mail: tile("#e0f4ff", `<rect x="34" y="54" width="124" height="86" rx="12" fill="#fff" stroke="${INK}" stroke-width="6"/><path d="M38 60 l58 46 l58 -46" fill="none" stroke="#2fa8ff" stroke-width="8" stroke-linejoin="round"/>`),
  star: tile("#fff1c9", `<path d="M96 30 l19 40 l44 6 l-32 30 l8 44 l-39 -21 l-39 21 l8 -44 l-32 -30 l44 -6z" fill="#ffb020" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`),
  tag: tile("#ffe0d6", `<path d="M40 52 h58 l56 56 l-46 46 l-56 -56 v-46z" fill="#ff6b5a" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><circle cx="70" cy="80" r="10" fill="#fff" stroke="${INK}" stroke-width="5"/>`),
  check: tile("#d6f7e8", `<circle cx="96" cy="96" r="56" fill="#18c08f" stroke="${INK}" stroke-width="6"/><path d="M70 98 l18 18 l36 -40" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>`),
  clock: tile("#e7e0ff", `<circle cx="96" cy="96" r="58" fill="#fff" stroke="${INK}" stroke-width="6"/><path d="M96 60 v38 l26 16" fill="none" stroke="#7c5cff" stroke-width="10" stroke-linecap="round"/>`),
  lock: tile("#e0f4ff", `<rect x="50" y="86" width="92" height="72" rx="12" fill="#2fa8ff" stroke="${INK}" stroke-width="6"/><path d="M68 86 v-18 q0 -30 28 -30 q28 0 28 30 v18" fill="none" stroke="${INK}" stroke-width="8"/><circle cx="96" cy="118" r="9" fill="#fff"/>`),
  phonecall: tile("#ffe3f1", `<path d="M58 40 l22 -4 l12 34 l-16 12 q10 26 36 38 l12 -16 l34 12 l-4 22 q-4 18 -24 18 q-50 -6 -80 -60 q-12 -24 -8 -40z" fill="#ff5fa2" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`),
};
for (const [name, svg] of Object.entries(MORE)) writeFileSync(`${OUT}/icon-${name}.png`, png(svg));

// ---- Updating a card (payment recovery): the number fills in, then a check.
for (let f = 0; f < FRAMES; f++) {
  const done = f >= 8 || f === 0;
  const typed = f === 0 ? 16 : Math.min(16, f * 2);
  let body = bg("#efeaff", "#e0f4ff") + `<circle cx="80" cy="440" r="120" fill="#fff" opacity="0.35"/>` + windowAt(110, 34, 820, 452, "Billing · Payment method");
  body += `<g transform="translate(150 104)"><rect width="330" height="206" rx="22" fill="#7c5cff"/><rect y="48" width="330" height="34" fill="#5b3fe0"/><rect x="24" y="110" width="52" height="38" rx="8" fill="#ffd166"/>
    <text x="24" y="180" font-family="Arial" font-size="22" font-weight="700" fill="#fff" letter-spacing="2">•••• •••• •••• ${"•".repeat(4)}</text><circle cx="270" cy="126" r="22" fill="#ffb020"/><circle cx="296" cy="126" r="22" fill="#ff6b5a" opacity="0.85"/></g>`;
  const field = (y, l, w, full) => `<text x="520" y="${y}" font-family="Arial" font-size="15" font-weight="700" fill="${SOFT}">${l}</text><rect x="520" y="${y + 10}" width="370" height="44" rx="10" fill="#fff" stroke="${LINE}" stroke-width="2"/><rect x="536" y="${y + 27}" width="${w}" height="10" rx="5" fill="${full ? INK : "#d1d5db"}"/>`;
  body += field(118, "Card number", Math.max(8, typed * 18), typed > 0);
  body += field(198, "Expires", f === 0 || f > 5 ? 70 : 10, f === 0 || f > 5);
  body += field(278, "CVC", f === 0 || f > 6 ? 44 : 10, f === 0 || f > 6);
  body += done
    ? `<rect x="520" y="370" width="370" height="54" rx="12" fill="${P.mint}"/><text x="705" y="404" font-family="Arial" font-size="20" font-weight="700" fill="#fff" text-anchor="middle">✓  Card updated</text>`
    : `<rect x="520" y="370" width="370" height="54" rx="12" fill="${P.violet}"/><text x="705" y="404" font-family="Arial" font-size="20" font-weight="700" fill="#fff" text-anchor="middle">Save card</text>`;
  writeFileSync(`${OUT}/frames/card-update-${pad(f)}.png`, png(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>`));
}

// ---- A parcel on its way (shipping delay): a van drives along, the calendar page turns.
for (let f = 0; f < FRAMES; f++) {
  const x = 120 + (f / FRAMES) * 520;
  let body = bg("#e0f4ff", "#fff1e0") + `<circle cx="900" cy="110" r="60" fill="#ffd166"/><circle cx="200" cy="120" r="40" fill="#fff" opacity="0.8"/><circle cx="240" cy="110" r="52" fill="#fff" opacity="0.8"/><circle cx="290" cy="124" r="38" fill="#fff" opacity="0.8"/>`;
  body += `<path d="M0 380 q260 -60 520 0 t520 0 v140 h-1040z" fill="#b6e3c8"/><rect x="0" y="420" width="1040" height="100" fill="#8fd0a8"/><rect x="0" y="440" width="1040" height="40" fill="#5f6b7a"/>`;
  for (let k = 0; k < 9; k++) body += `<rect x="${((k * 130 - f * 22) % 1170 + 1170) % 1170 - 60}" y="457" width="60" height="6" rx="3" fill="#fff"/>`;
  [[90, 330], [960, 340], [700, 350]].forEach(([tx, ty]) => (body += `<rect x="${tx - 6}" y="${ty}" width="12" height="70" fill="#8a5a3b"/><circle cx="${tx}" cy="${ty - 10}" r="36" fill="#3fbf7f"/>`));
  const bob = f % 2 ? 2 : 0;
  body += `<g transform="translate(${x} ${352 - bob})"><rect x="0" y="0" width="200" height="90" rx="14" fill="#fff" stroke="${INK}" stroke-width="5"/><rect x="18" y="20" width="110" height="46" rx="8" fill="${P.coral}"/><text x="73" y="50" font-family="Arial" font-size="20" font-weight="700" fill="#fff" text-anchor="middle">PARCEL</text>
    <path d="M200 26 h44 q14 0 22 14 l18 30 v20 h-84z" fill="${P.sky}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><rect x="214" y="36" width="38" height="26" rx="5" fill="#e0f4ff"/>
    <circle cx="50" cy="96" r="20" fill="${INK}"/><circle cx="50" cy="96" r="8" fill="#d1d5db"/><circle cx="240" cy="96" r="20" fill="${INK}"/><circle cx="240" cy="96" r="8" fill="#d1d5db"/></g>`;
  body += `<g transform="translate(800 170)"><rect width="150" height="150" rx="18" fill="#fff" stroke="${INK}" stroke-width="5"/><rect width="150" height="42" rx="18" fill="${P.coral}"/><rect y="24" width="150" height="18" fill="${P.coral}"/><text x="75" y="30" font-family="Arial" font-size="18" font-weight="700" fill="#fff" text-anchor="middle">NEW DATE</text>
    <path d="M40 92 l22 22 l46 -46" fill="none" stroke="${P.mint}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  writeFileSync(`${OUT}/frames/delivery-${pad(f)}.png`, png(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>`));
}
console.log("drawn");
