/**
 * Draws the art of the invitation, rewards statement and year-in-review templates, each in its own style:
 * - invitation: fine gold line icons, and a floral header with falling petals (animated);
 * - rewards: tier medals, travel reward stickers, and a plane on a dotted route (animated);
 * - year in review: ice cream scoops with faces, badge stickers, and a cone stacking scoops (animated).
 * Animated ones are drawn as frames for `_scripts/make-gifs.py`; each GIF's first frame is a complete picture.
 *
 *   node _scripts/draw-occasions.mjs && python _scripts/make-gifs.py
 */
import { Resvg } from "@resvg/resvg-js";
import { mkdirSync, writeFileSync } from "node:fs";

const OUT = "_assets/illustrations";
mkdirSync(`${OUT}/frames`, { recursive: true });
const png = (svg) => new Resvg(svg, { font: { loadSystemFonts: true, defaultFontFamily: "Arial" } }).render().asPng();
const pad = (n) => String(n).padStart(2, "0");
const FRAMES = 12;
const INK = "#2a2234";
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
const rnd = (seed) => () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);

// ===== Invitation: fine gold line icons, on a transparent background.
const GOLD = "#b08d57";
const line = (body) => svg(192, 192, `<g fill="none" stroke="${GOLD}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${body}</g>`);
const LINE_ICONS = {
  rings: line(`<circle cx="76" cy="112" r="38"/><circle cx="118" cy="112" r="38"/><path d="M64 54 l12 -18 l12 18z"/>`),
  glass: line(`<path d="M60 36 h72 l-8 52 q-28 26 -56 0z"/><path d="M96 98 v54 M70 152 h52"/><path d="M66 60 h60"/>`),
  dinner: line(`<circle cx="96" cy="100" r="44"/><circle cx="96" cy="100" r="28"/><path d="M30 56 v34 q0 10 8 10 v56 M30 56 v24 M42 56 v24 M38 100 v0"/><path d="M162 56 q-14 20 0 44 v56"/>`),
  music: line(`<path d="M76 140 v-92 l64 -14 v92"/><ellipse cx="62" cy="142" rx="16" ry="12"/><ellipse cx="126" cy="128" rx="16" ry="12"/><path d="M76 72 l64 -14"/>`),
  cake: line(`<rect x="46" y="98" width="100" height="56" rx="6"/><path d="M46 120 q12 12 25 0 q12 12 25 0 q12 12 25 0 q12 12 25 0"/><path d="M96 98 v-28"/><path d="M96 44 q10 12 0 22 q-10 -10 0 -22z"/><path d="M34 154 h124"/>`),
  moon: line(`<path d="M124 36 a60 60 0 1 0 36 96 a48 48 0 1 1 -36 -96z"/><path d="M58 52 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4z"/>`),
  camera: line(`<rect x="34" y="66" width="124" height="82" rx="12"/><circle cx="96" cy="106" r="26"/><path d="M70 66 l10 -18 h32 l10 18"/>`),
  pin: line(`<path d="M96 160 q-48 -54 -48 -82 a48 48 0 0 1 96 0 q0 28 -48 82z"/><circle cx="96" cy="78" r="16"/>`),
  envelope: line(`<rect x="32" y="56" width="128" height="88" rx="8"/><path d="M34 60 l62 48 l62 -48"/>`),
  gift: line(`<rect x="44" y="84" width="104" height="70" rx="6"/><rect x="36" y="64" width="120" height="22" rx="4"/><path d="M96 64 v90"/><path d="M96 64 q-30 -34 -38 -8 q-4 12 38 8 q42 4 38 -8 q-8 -26 -38 8"/>`),
};
for (const [n, s] of Object.entries(LINE_ICONS)) writeFileSync(`${OUT}/line-${n}.png`, png(s));

// ===== Invitation header: a floral arch on cream, petals falling.
const leaf = (x, y, r, s, c) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0 0 q14 -22 0 -46 q-14 24 0 46z" fill="${c}"/>`;
const flower = (x, y, s, c, mid) => `<g transform="translate(${x} ${y}) scale(${s})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-14" rx="10" ry="15" fill="${c}" transform="rotate(${a})"/>`).join("")}<circle r="7" fill="${mid}"/></g>`;
function sprig(x, y, flip) {
  const sx = flip ? -1 : 1;
  let s = `<g transform="translate(${x} ${y}) scale(${sx} 1)"><path d="M0 0 q60 40 150 30 q80 -10 130 40" fill="none" stroke="#7d8f6c" stroke-width="3"/>`;
  for (let i = 0; i < 9; i++) s += leaf(20 + i * 30, 14 + Math.sin(i) * 12, -60 + i * 8, 0.9, i % 2 ? "#8fa67d" : "#5f7a57") + leaf(30 + i * 30, 22 + Math.sin(i) * 12, 120 + i * 6, 0.8, i % 3 ? "#a9bb94" : "#6e8a63");
  s += flower(90, 40, 1.4, "#f3c6c6", "#c4a165") + flower(190, 34, 1.1, "#fbe3d6", "#c4a165") + flower(270, 72, 1.6, "#eeb4b8", "#b08d57") + flower(40, 8, 0.9, "#ffffff", "#c4a165");
  return s + "</g>";
}
for (let f = 0; f < FRAMES; f++) {
  const r = rnd(5);
  let body = `<rect width="1040" height="400" fill="#fbf7ef"/><rect x="18" y="18" width="1004" height="364" fill="none" stroke="#d9c7a3" stroke-width="2"/><rect x="30" y="30" width="980" height="340" fill="none" stroke="#d9c7a3" stroke-width="1"/>`;
  body += sprig(40, 40, false) + sprig(1000, 40, true);
  body += `<g transform="translate(520 330)"><path d="M-200 0 q200 -40 400 0" fill="none" stroke="#7d8f6c" stroke-width="3"/>${[-160, -80, 0, 80, 160].map((x, i) => flower(x, -12 - (i % 2) * 10, 1.1, i % 2 ? "#f3c6c6" : "#fbe3d6", "#c4a165")).join("")}${[-120, -40, 40, 120].map((x, i) => leaf(x, -8, i % 2 ? 60 : -60, 0.9, "#6e8a63")).join("")}</g>`;
  body += `<path d="M470 190 l8 18 l18 8 l-18 8 l-8 18 l-8 -18 l-18 -8 l18 -8z" fill="#c4a165" opacity="${0.5 + 0.5 * Math.abs(Math.sin((f / FRAMES) * Math.PI * 2))}"/><path d="M572 150 l5 11 l11 5 l-11 5 l-5 11 l-5 -11 l-11 -5 l11 -5z" fill="#c4a165" opacity="${0.5 + 0.5 * Math.abs(Math.cos((f / FRAMES) * Math.PI * 2))}"/>`;
  body += `<path d="M380 206 h80 M580 206 h80" stroke="#c4a165" stroke-width="2"/><circle cx="520" cy="206" r="4" fill="#c4a165"/>`;
  for (let k = 0; k < 16; k++) {
    const x = 120 + r() * 800;
    const y0 = r() * 400;
    const y = (y0 + (f / FRAMES) * 400) % 400;
    const rot = r() * 360 + f * 20;
    body += `<ellipse cx="${x + Math.sin((f + k) / 2) * 10}" cy="${y}" rx="7" ry="11" fill="${k % 2 ? "#f3c6c6" : "#fbe3d6"}" transform="rotate(${rot} ${x} ${y})" opacity="0.9"/>`;
  }
  writeFileSync(`${OUT}/frames/floral-${pad(f)}.png`, png(svg(1040, 400, body)));
}

// ===== Rewards: tier medals (transparent), sticker rewards, a plane on a dotted route.
const MEDALS = { bronze: ["#d08b54", "#a8622f", "#f3c39a"], silver: ["#c7ced9", "#8e98a8", "#eef2f7"], gold: ["#f5c542", "#c9971a", "#fff0b3"], platinum: ["#9fd3e6", "#5aa7c4", "#e3f6fc"] };
for (const [n, [c, d, l]] of Object.entries(MEDALS)) {
  writeFileSync(
    `${OUT}/medal-${n}.png`,
    png(svg(192, 192, `<path d="M62 8 l34 64 l34 -64 h-20 l-14 26 l-14 -26z" fill="#14213d"/><path d="M62 8 h20 l14 26 l14 -26 h20" fill="none" stroke="#f5a524" stroke-width="4"/>
      <circle cx="96" cy="118" r="62" fill="${d}"/><circle cx="96" cy="118" r="54" fill="${c}"/><circle cx="96" cy="118" r="40" fill="none" stroke="${l}" stroke-width="4" stroke-dasharray="6 6"/>
      <path d="M96 92 l9 19 l21 3 l-15 14 l4 21 l-19 -10 l-19 10 l4 -21 l-15 -14 l21 -3z" fill="${l}"/><ellipse cx="74" cy="92" rx="12" ry="7" fill="#fff" opacity="0.45" transform="rotate(-35 74 92)"/>`)),
  );
}
const sticker = (bg, body) => svg(320, 320, `<rect width="320" height="320" rx="40" fill="${bg}"/><g transform="translate(160 168)"><g opacity="0.18" transform="translate(8 10)">${body.replace(/fill="[^"]+"/g, 'fill="#14213d"').replace(/stroke="[^"]+"/g, 'stroke="#14213d"')}</g><g stroke="#fff" stroke-width="18" stroke-linejoin="round" fill="none">${body.replace(/fill="[^"]+"/g, 'fill="none"')}</g>${body}</g>`);
const REWARDS = {
  lounge: sticker("#e7ecf8", `<rect x="-90" y="-20" width="180" height="70" rx="22" fill="#5b7bd5"/><rect x="-104" y="-50" width="40" height="110" rx="18" fill="#3f5fb8"/><rect x="64" y="-50" width="40" height="110" rx="18" fill="#3f5fb8"/><rect x="-70" y="-80" width="140" height="70" rx="22" fill="#7c97e0"/><path d="M40 -110 h34 v26 q0 16 -17 16 q-17 0 -17 -16z" fill="#f5a524"/>`),
  upgrade: sticker("#fff3dc", `<path d="M-60 60 v-110 q0 -30 30 -30 h40 q30 0 30 30 v60 h40 q20 0 20 20 v30z" fill="#14213d"/><path d="M-30 -20 h50" stroke="#f5a524" stroke-width="10" stroke-linecap="round"/><path d="M70 -110 l9 19 l21 3 l-15 14 l4 21 l-19 -10 l-19 10 l4 -21 l-15 -14 l21 -3z" fill="#f5a524"/>`),
  bag: sticker("#e3f6ef", `<rect x="-80" y="-60" width="160" height="130" rx="20" fill="#1f9d73"/><rect x="-36" y="-96" width="72" height="44" rx="14" fill="none" stroke="#14513d" stroke-width="12"/><rect x="-80" y="-10" width="160" height="16" fill="#14513d"/><circle cx="-50" cy="78" r="10" fill="#14213d"/><circle cx="50" cy="78" r="10" fill="#14213d"/>`),
  wifi: sticker("#fde8ee", `<path d="M-70 -10 a100 100 0 0 1 140 0" fill="none" stroke="#e0457b" stroke-width="16" stroke-linecap="round"/><path d="M-42 20 a60 60 0 0 1 84 0" fill="none" stroke="#e0457b" stroke-width="16" stroke-linecap="round"/><circle cx="0" cy="54" r="14" fill="#e0457b"/><path d="M-110 -80 l70 20 l-20 10 z" fill="#14213d"/>`),
};
for (const [n, s] of Object.entries(REWARDS)) writeFileSync(`${OUT}/reward-${n}.png`, png(s));
for (let f = 0; f < FRAMES; f++) {
  const t = f === 0 ? 0.62 : f / FRAMES;
  const bx = (u) => (1 - u) ** 2 * 140 + 2 * (1 - u) * u * 520 + u * u * 900;
  const by = (u) => (1 - u) ** 2 * 300 + 2 * (1 - u) * u * 40 + u * u * 300;
  const x = bx(t), y = by(t), dx = bx(t + 0.01) - x, dy = by(t + 0.01) - y;
  const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  let body = `<defs><linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14213d"/><stop offset="1" stop-color="#2b3f75"/></linearGradient></defs><rect width="1040" height="400" fill="url(#n)"/>`;
  const r = rnd(3);
  for (let k = 0; k < 40; k++) body += `<circle cx="${r() * 1040}" cy="${r() * 260}" r="${r() * 2 + 0.8}" fill="#fff" opacity="${(k + f) % 5 ? 0.5 : 1}"/>`;
  body += `<path d="M140 300 Q520 40 900 300" fill="none" stroke="#f5a524" stroke-width="5" stroke-dasharray="4 16" stroke-linecap="round"/>`;
  for (const [cx, code] of [[140, "DUB"], [900, "LIS"]]) body += `<circle cx="${cx}" cy="300" r="14" fill="#f5a524"/><circle cx="${cx}" cy="300" r="6" fill="#14213d"/><text x="${cx}" y="352" font-family="Arial" font-weight="700" font-size="28" fill="#fff" text-anchor="middle" letter-spacing="3">${code}</text>`;
  body += `<g transform="translate(${x} ${y}) rotate(${ang})"><path d="M-34 -6 h46 l22 -6 q10 0 10 6 q0 6 -10 6 l-22 -6z" fill="#fff"/><path d="M-6 -6 l-18 -30 h12 l26 30z M-6 6 l-18 30 h12 l26 -30z M-30 -6 l-10 -14 h8 l12 14z M-30 6 l-10 14 h8 l12 -14z" fill="#fff"/><rect x="-34" y="-6" width="70" height="12" rx="6" fill="#fff"/></g>`;
  if (f > 0) body += `<g opacity="${Math.min(1, f / 4)}"><rect x="${x - 60}" y="${y - 82}" width="120" height="40" rx="20" fill="#f5a524"/><text x="${x}" y="${y - 55}" font-family="Arial" font-weight="700" font-size="20" fill="#14213d" text-anchor="middle">+ points</text></g>`;
  writeFileSync(`${OUT}/frames/route-${pad(f)}.png`, png(svg(1040, 400, body)));
}

// ===== Year in review: scoops with faces, sticker badges, a cone stacking scoops.
const FLAVOURS = { strawberry: ["#ff8fb1", "#e7608a"], pistachio: ["#a8d672", "#7fb44a"], chocolate: ["#8b5a3c", "#6b4027"], mango: ["#ffc34d", "#f0a31a"], blueberry: ["#9b8cff", "#7b6be6"], mint: ["#7fe0c9", "#4fc4a8"] };
const scoop = (c, d, y = 0, face = true) => `<g transform="translate(0 ${y})"><path d="M-62 0 a62 58 0 0 1 124 0 q-10 14 -20 4 q-12 14 -22 2 q-10 14 -20 0 q-10 14 -22 2 q-10 14 -20 -2 q-10 10 -20 -6z" fill="${c}"/><path d="M-62 0 q10 16 20 6 q10 14 20 0 q12 14 22 0 q10 14 20 0 q12 14 22 -4 q8 6 18 -2" fill="none" stroke="${d}" stroke-width="5"/><ellipse cx="-24" cy="-32" rx="14" ry="9" fill="#fff" opacity="0.45" transform="rotate(-30 -24 -32)"/>${face ? `<circle cx="-18" cy="-14" r="6" fill="${INK}"/><circle cx="18" cy="-14" r="6" fill="${INK}"/><path d="M-10 -2 q10 9 20 0" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><ellipse cx="-34" cy="-4" rx="8" ry="5" fill="#ff5d7a" opacity="0.4"/><ellipse cx="34" cy="-4" rx="8" ry="5" fill="#ff5d7a" opacity="0.4"/>` : ""}</g>`;
const cone = `<path d="M-50 10 l50 120 l50 -120z" fill="#f4b860"/><path d="M-36 30 l60 40 M-24 60 l46 -30 M-40 14 l70 0 M-14 98 l30 -20" stroke="#d99a3c" stroke-width="5"/>`;
for (const [n, [c, d]] of Object.entries(FLAVOURS)) writeFileSync(`${OUT}/scoop-${n}.png`, png(svg(320, 320, `<rect width="320" height="320" rx="60" fill="${c}33"/><g transform="translate(160 128) scale(1.45)">${cone}${scoop(c, d, 6)}</g>`)));
const BADGES = {
  earlybird: ["#ffe08a", `<circle r="34" fill="#ffb020"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<rect x="-5" y="-62" width="10" height="18" rx="5" fill="#ffb020" transform="rotate(${a})"/>`).join("")}<circle cx="-10" cy="-6" r="5" fill="${INK}"/><circle cx="10" cy="-6" r="5" fill="${INK}"/><path d="M-10 8 q10 9 20 0" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`],
  weekend: ["#ffc9de", `<rect x="-56" y="-46" width="112" height="100" rx="14" fill="#fff"/><rect x="-56" y="-46" width="112" height="30" rx="14" fill="#e7608a"/><rect x="-56" y="-26" width="112" height="10" fill="#e7608a"/><text x="0" y="36" font-family="Arial" font-weight="700" font-size="40" fill="#e7608a" text-anchor="middle">SAT</text>`],
  explorer: ["#c9f2e6", `<circle r="56" fill="#fff"/><circle r="56" fill="none" stroke="#4fc4a8" stroke-width="8"/><path d="M0 -40 l14 40 l-14 40 l-14 -40z" fill="#e7608a"/><path d="M0 0 l14 0 l-14 40 l-14 -40z" fill="#7b6be6"/><circle r="7" fill="${INK}"/>`],
  sharer: ["#dcd6ff", `${cone.replace(/translate/g, "")}<g transform="translate(-22 0)">${scoop("#ff8fb1", "#e7608a", 0, false)}</g><g transform="translate(26 -6) scale(0.8)">${scoop("#a8d672", "#7fb44a", 0, false)}</g>`],
};
for (const [n, [bg, body]] of Object.entries(BADGES)) {
  writeFileSync(`${OUT}/badge-${n}.png`, png(svg(240, 240, `<circle cx="120" cy="120" r="112" fill="#fff"/><circle cx="120" cy="120" r="100" fill="${bg}"/><circle cx="120" cy="120" r="100" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="2 12" stroke-linecap="round"/><g transform="translate(120 ${n === "sharer" ? 110 : 120}) scale(${n === "sharer" ? 0.62 : 1})">${body}</g>`)));
}
for (let f = 0; f < FRAMES; f++) {
  const n = f === 0 ? 3 : Math.min(3, Math.floor(f / 3) + 1);
  const drop = f === 0 ? 0 : (f % 3) / 3;
  let body = `<defs><linearGradient id="s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe3ee"/><stop offset="1" stop-color="#fff4cc"/></linearGradient></defs><rect width="1040" height="400" fill="url(#s)"/>`;
  const r = rnd(9);
  const sprinkles = ["#e7608a", "#7b6be6", "#4fc4a8", "#ffb020", "#2fa8ff"];
  for (let k = 0; k < 46; k++) {
    const x = r() * 1040, y = (r() * 400 + f * 14) % 400;
    body += `<rect x="${x}" y="${y}" width="16" height="6" rx="3" fill="${sprinkles[k % 5]}" transform="rotate(${r() * 180 + f * 15} ${x + 8} ${y + 3})"/>`;
  }
  body += `<g transform="translate(520 250)"><g transform="scale(1.05)">${cone}</g>`;
  const stack = [["strawberry", 0], ["pistachio", -70], ["mango", -140]];
  stack.slice(0, n).forEach(([fl, yy], i) => {
    const [c, d] = FLAVOURS[fl];
    const extra = i === n - 1 && f > 0 ? -(1 - drop) * 60 : 0;
    body += scoop(c, d, yy + extra, i === n - 1);
  });
  body += `</g>`;
  [[200, 150, "chocolate"], [840, 170, "blueberry"]].forEach(([x, y, fl], i) => {
    const [c, d] = FLAVOURS[fl];
    body += `<g transform="translate(${x} ${y + Math.sin((f / FRAMES) * Math.PI * 2 + i * 2) * 10}) scale(0.7)">${cone}${scoop(c, d, 4)}</g>`;
  });
  writeFileSync(`${OUT}/frames/cone-${pad(f)}.png`, png(svg(1040, 400, body)));
}
console.log("occasions drawn");
