/**
 * Draws the cartoon illustrations the invite, waitlist and win-back templates use: a cast of round characters, as
 * SVG, rendered to PNG with resvg. Animated scenes are drawn frame by frame into `_assets/illustrations/frames/`, and
 * `_scripts/make-gifs.py` joins them into GIFs. Each GIF's first frame is a complete picture on its own, since
 * classic Outlook shows only that frame.
 *
 *   node _scripts/draw-illustrations.mjs && python _scripts/make-gifs.py
 */
import { Resvg } from "@resvg/resvg-js";
import { mkdirSync, writeFileSync } from "node:fs";

const OUT = "_assets/illustrations";
mkdirSync(`${OUT}/frames`, { recursive: true });

const INK = "#1d1b2e";
const C = { coral: "#ff7a59", sun: "#ffc93c", mint: "#3ecf8e", sky: "#4cc9f0", lilac: "#9b8cff", pink: "#ff8fc7", teal: "#14b8a6" };
const SHADE = { coral: "#e0603f", sun: "#e5ac1f", mint: "#25a96f", sky: "#2aa7cf", lilac: "#7d6ce6", pink: "#e36aa8", teal: "#0f948a" };
const CONFETTI = [C.coral, C.sun, C.mint, C.sky, C.lilac, C.pink];

/** One character: a round body, a face, arms and legs. `wave` turns the right arm up (degrees), `hop` lifts it. */
function character({ x, y, s = 1, color = "coral", wave = 0, hop = 0, mouth = "smile", extra = "", look = 0, armsUp = false }) {
  const body = C[color];
  const dark = SHADE[color];
  const mouths = {
    smile: `<path d="M-13 16 q13 13 26 0" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>`,
    open: `<path d="M-14 13 q14 22 28 0 z" fill="${INK}"/><path d="M-8 22 q8 6 16 0" fill="#ff6b81"/>`,
    o: `<ellipse cx="0" cy="18" rx="7" ry="9" fill="${INK}"/>`,
  };
  const leftArm = armsUp
    ? `<path d="M-50 0 q-22 -30 -18 -58" fill="none" stroke="${dark}" stroke-width="13" stroke-linecap="round"/>`
    : `<path d="M-52 8 q-22 14 -20 38" fill="none" stroke="${dark}" stroke-width="13" stroke-linecap="round"/>`;
  const rightArm = armsUp
    ? `<path d="M50 0 q22 -30 18 -58" fill="none" stroke="${dark}" stroke-width="13" stroke-linecap="round"/>`
    : `<g transform="rotate(${-wave} 50 4)"><path d="M52 8 q22 14 20 38" fill="none" stroke="${dark}" stroke-width="13" stroke-linecap="round"/></g>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="0" cy="${86}" rx="${46 - hop * 0.4}" ry="8" fill="${INK}" opacity="0.12"/>
    <g transform="translate(0 ${-hop})">
      <rect x="-26" y="46" width="14" height="34" rx="7" fill="${dark}"/>
      <rect x="12" y="46" width="14" height="34" rx="7" fill="${dark}"/>
      ${leftArm}${rightArm}
      <ellipse cx="0" cy="0" rx="60" ry="64" fill="${body}"/>
      <ellipse cx="-14" cy="-30" rx="20" ry="12" fill="#fff" opacity="0.35" transform="rotate(-25 -14 -30)"/>
      <ellipse cx="0" cy="24" rx="36" ry="28" fill="#fff" opacity="0.18"/>
      <circle cx="-20" cy="-8" r="12" fill="#fff"/><circle cx="20" cy="-8" r="12" fill="#fff"/>
      <circle cx="${-18 + look}" cy="-6" r="6.5" fill="${INK}"/><circle cx="${22 + look}" cy="-6" r="6.5" fill="${INK}"/>
      <circle cx="${-16 + look}" cy="-9" r="2.2" fill="#fff"/><circle cx="${24 + look}" cy="-9" r="2.2" fill="#fff"/>
      <ellipse cx="-36" cy="12" rx="9" ry="5.5" fill="#ff5d7a" opacity="0.45"/><ellipse cx="36" cy="12" rx="9" ry="5.5" fill="#ff5d7a" opacity="0.45"/>
      ${mouths[mouth]}
      ${extra}
    </g>
  </g>`;
}

const HAT = {
  beanie: (c) => `<path d="M-46 -40 q46 -60 92 0 z" fill="${c}"/><rect x="-50" y="-44" width="100" height="14" rx="7" fill="${c}" opacity="0.8"/><circle cx="0" cy="-74" r="10" fill="${c}"/>`,
  sprout: () => `<path d="M0 -62 q-4 -18 0 -30" stroke="#25a96f" stroke-width="5" fill="none"/><ellipse cx="-12" cy="-92" rx="13" ry="7" fill="#3ecf8e" transform="rotate(-30 -12 -92)"/><ellipse cx="12" cy="-94" rx="13" ry="7" fill="#3ecf8e" transform="rotate(30 12 -94)"/>`,
  glasses: () => `<circle cx="-20" cy="-8" r="16" fill="none" stroke="${INK}" stroke-width="4"/><circle cx="20" cy="-8" r="16" fill="none" stroke="${INK}" stroke-width="4"/><path d="M-4 -8 h8" stroke="${INK}" stroke-width="4"/>`,
  bow: (c) => `<path d="M0 -60 l-22 -14 v28 z M0 -60 l22 -14 v28 z" fill="${c}"/><circle cx="0" cy="-60" r="7" fill="${c}"/>`,
  crown: () => `<path d="M-30 -56 l8 -30 l14 18 l8 -24 l8 24 l14 -18 l8 30 z" fill="#ffc93c" stroke="#e5ac1f" stroke-width="3"/>`,
  cap: (c) => `<path d="M-50 -38 q50 -56 100 0 z" fill="${c}"/><path d="M40 -42 q34 0 44 10 q-20 6 -46 2 z" fill="${c}"/>`,
};

function confetti(w, h, frame, frames, n = 34, seed = 7) {
  let r = seed;
  const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  let out = "";
  for (let i = 0; i < n; i++) {
    const x = rnd() * w;
    const y0 = rnd() * h;
    const speed = 0.6 + rnd() * 0.8;
    const y = (y0 + (frame / frames) * h * speed) % h;
    const rot = rnd() * 360 + frame * 25;
    const c = CONFETTI[i % CONFETTI.length];
    out += i % 3 === 0 ? `<circle cx="${x}" cy="${y}" r="6" fill="${c}"/>` : `<rect x="${x}" y="${y}" width="16" height="8" rx="3" fill="${c}" transform="rotate(${rot} ${x + 8} ${y + 4})"/>`;
  }
  return out;
}

const sparkle = (x, y, s, c, o = 1) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -20 Q3 -3 20 0 Q3 3 0 20 Q-3 3 -20 0 Q-3 -3 0 -20z" fill="${c}" opacity="${o}"/>`;
const blobs = (a, b) => `<circle cx="120" cy="90" r="150" fill="${a}"/><circle cx="960" cy="470" r="190" fill="${b}"/><circle cx="880" cy="70" r="60" fill="${a}"/>`;
const scene = (w, h, bg, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${body}</svg>`;
const png = (svg) => new Resvg(svg, { font: { loadSystemFonts: true, defaultFontFamily: "Arial" } }).render().asPng();
const FRAMES = 10;
const wave = (f) => Math.round(Math.sin((f / FRAMES) * Math.PI * 2) * 38 + 70);
const bob = (f, phase = 0) => Math.max(0, Math.sin(((f / FRAMES) + phase) * Math.PI * 2)) * 16;

// ---- Team invite: an open door, the inviter waving, the team cheering, confetti.
for (let f = 0; f < FRAMES; f++) {
  const svg = scene(1040, 520, "#f1edff", `${blobs("#e4ddff", "#ffe3ec")}
    <rect x="96" y="128" width="190" height="322" rx="22" fill="#ffd98a"/>
    <rect x="96" y="128" width="190" height="322" rx="22" fill="none" stroke="#7d6ce6" stroke-width="10"/>
    <path d="M110 140 l-58 26 v300 l58 -12 z" fill="#9b8cff"/><circle cx="72" cy="300" r="7" fill="${INK}"/>
    <path d="M286 450 l210 50 h-400 z" fill="#ffd98a" opacity="0.45"/>
    <rect x="0" y="448" width="1040" height="72" fill="#e4ddff"/>
    ${confetti(1040, 448, f, FRAMES)}
    ${character({ x: 400, y: 352, s: 1.25, color: "coral", wave: wave(f), mouth: "open", extra: HAT.beanie("#9b8cff") })}
    ${character({ x: 640, y: 380, s: 0.95, color: "mint", hop: bob(f), armsUp: true, mouth: "open", extra: HAT.sprout() })}
    ${character({ x: 800, y: 372, s: 1.0, color: "sky", hop: bob(f, 0.33), armsUp: true, mouth: "open", extra: HAT.glasses() })}
    ${character({ x: 945, y: 386, s: 0.85, color: "sun", hop: bob(f, 0.66), mouth: "smile", wave: wave(f + 3), extra: HAT.bow("#ff7a59") })}
    ${sparkle(560, 120, 1.2, "#ffc93c", 0.5 + 0.5 * Math.abs(Math.sin(f)))}${sparkle(880, 170, 0.8, "#ff8fc7")}`);
  writeFileSync(`${OUT}/frames/team-invite-${String(f).padStart(2, "0")}.png`, png(svg));
}

// ---- Waitlist: a line of characters walking toward a door, the reader's spot marked with a star.
const queue = (f, open) => {
  const step = (f / FRAMES) * 40;
  const cast = [
    ["lilac", HAT.cap("#ff7a59")], ["sun", ""], ["mint", HAT.sprout()], ["coral", HAT.beanie("#4cc9f0")], ["sky", HAT.glasses()], ["pink", HAT.bow("#9b8cff")],
  ];
  let out = "";
  cast.forEach(([color, extra], i) => {
    const x = 700 - i * 118 + (open ? 0 : step % 40) - (open ? 0 : 20);
    const you = i === 3;
    out += character({ x, y: 368, s: you ? 0.98 : 0.8, color, extra, hop: bob(f, i * 0.17) * (open ? 1.4 : 0.6), mouth: you || open ? "open" : "smile", armsUp: open && i < 2, look: 4 });
    if (you)
      out += `<g transform="translate(${x} ${238 - bob(f, i * 0.17) * 0.6})"><rect x="-44" y="-26" width="88" height="40" rx="20" fill="${INK}"/><text x="0" y="2" font-family="Arial" font-weight="700" font-size="22" fill="#fff" text-anchor="middle">YOU</text><path d="M-8 14 l8 10 l8 -10z" fill="${INK}"/></g>`;
  });
  return out;
};
for (const open of [false, true]) {
  for (let f = 0; f < FRAMES; f++) {
    const svg = scene(1040, 520, open ? "#e6faf1" : "#e7f6fd", `${blobs(open ? "#c9f2de" : "#cdeefa", open ? "#fff1c9" : "#e4ddff")}
      <rect x="0" y="448" width="1040" height="72" fill="${open ? "#c9f2de" : "#cdeefa"}"/>
      <path d="M40 470 H1000" stroke="#fff" stroke-width="8" stroke-dasharray="26 22" stroke-linecap="round"/>
      <rect x="820" y="150" width="150" height="300" rx="75" fill="${open ? "#ffd98a" : "#2aa7cf"}"/>
      <rect x="820" y="150" width="150" height="300" rx="75" fill="none" stroke="${INK}" stroke-width="8"/>
      ${open ? "" : `<circle cx="945" cy="310" r="8" fill="#ffc93c"/>`}
      <rect x="826" y="96" width="138" height="40" rx="10" fill="${INK}"/>
      <text x="895" y="124" font-family="Arial" font-weight="700" font-size="22" fill="#fff" text-anchor="middle">${open ? "COME IN" : "SOON"}</text>
      ${open ? confetti(1040, 448, f, FRAMES, 40, 11) : ""}
      ${queue(f, open)}
      ${sparkle(150, 110, 1, "#ffc93c")}${sparkle(560, 80, 0.7, open ? "#3ecf8e" : "#9b8cff")}`);
    writeFileSync(`${OUT}/frames/waitlist${open ? "-ready" : ""}-${String(f).padStart(2, "0")}.png`, png(svg));
  }
}

// ---- Win-back: a character with a heart balloon, waving, sparkles twinkling.
for (let f = 0; f < FRAMES; f++) {
  const dy = Math.sin((f / FRAMES) * Math.PI * 2) * 12;
  const svg = scene(1040, 520, "#fff4e6", `${blobs("#ffe4c7", "#ffe0ea")}
    <rect x="0" y="448" width="1040" height="72" fill="#ffe4c7"/>
    <path d="M610 ${150 + dy} q-20 120 -40 200" fill="none" stroke="${INK}" stroke-width="3"/>
    <path transform="translate(610 ${120 + dy}) scale(2.6)" d="M0 12 C-20 -2 -16 -22 0 -12 C16 -22 20 -2 0 12z" fill="#ff5d7a"/>
    <ellipse cx="${598}" cy="${96 + dy}" rx="8" ry="12" fill="#fff" opacity="0.5" transform="rotate(-30 598 ${96 + dy})"/>
    ${character({ x: 520, y: 362, s: 1.3, color: "teal", wave: wave(f), mouth: "open", extra: HAT.cap("#ff7a59") })}
    ${character({ x: 250, y: 386, s: 0.8, color: "sun", hop: bob(f), mouth: "smile", armsUp: true })}
    ${character({ x: 800, y: 390, s: 0.75, color: "lilac", hop: bob(f, 0.5), mouth: "open", extra: HAT.crown() })}
    ${sparkle(360, 140, 1.3, "#ffc93c", f % 2 ? 1 : 0.4)}${sparkle(760, 200, 1, "#ff8fc7", f % 2 ? 0.4 : 1)}${sparkle(900, 110, 0.8, "#9b8cff")}${sparkle(160, 230, 0.7, "#3ecf8e", f % 3 ? 1 : 0.3)}`);
  writeFileSync(`${OUT}/frames/win-back-${String(f).padStart(2, "0")}.png`, png(svg));
}

// ---- Avatars: one head each, on a pastel circle.
const AVATARS = [
  ["maya", "coral", "#ffe0d6", HAT.beanie("#9b8cff")],
  ["leo", "sky", "#d9f2fc", HAT.glasses()],
  ["ivy", "mint", "#d6f7e8", HAT.sprout()],
  ["sol", "sun", "#fff1c9", HAT.bow("#ff7a59")],
  ["kit", "lilac", "#ebe7ff", HAT.cap("#3ecf8e")],
  ["ren", "pink", "#ffe3f1", HAT.crown()],
];
for (const [name, color, bg, extra] of AVATARS) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="0 0 192 192"><rect width="192" height="192" rx="96" fill="${bg}"/><g clip-path="url(#c)">${character({ x: 96, y: 118, s: 0.95, color, mouth: "smile", extra })}</g><defs><clipPath id="c"><circle cx="96" cy="96" r="96"/></clipPath></defs></svg>`;
  writeFileSync(`${OUT}/avatar-${name}.png`, png(svg));
}

// ---- Feature icons for "what's new": a picture on a pastel tile.
const tile = (bg, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="0 0 192 192"><rect width="192" height="192" rx="44" fill="${bg}"/>${body}</svg>`;
const ICONS = {
  rocket: tile("#ffe0d6", `<g transform="rotate(35 96 96)"><path d="M96 28 q34 30 30 92 h-60 q-4 -62 30 -92z" fill="#fff" stroke="${INK}" stroke-width="6"/><circle cx="96" cy="78" r="14" fill="#4cc9f0" stroke="${INK}" stroke-width="6"/><path d="M66 104 l-20 26 h22z M126 104 l20 26 h-22z" fill="#ff7a59" stroke="${INK}" stroke-width="5"/><path d="M80 124 q16 40 32 0z" fill="#ffc93c"/></g>`),
  bolt: tile("#fff1c9", `<path d="M108 30 L58 108 h34 l-10 56 l52 -82 h-36z" fill="#ffc93c" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`),
  calendar: tile("#d6f7e8", `<rect x="42" y="52" width="108" height="100" rx="16" fill="#fff" stroke="${INK}" stroke-width="6"/><rect x="42" y="52" width="108" height="28" rx="12" fill="#3ecf8e" stroke="${INK}" stroke-width="6"/><circle cx="76" cy="110" r="9" fill="#ff7a59"/><circle cx="116" cy="110" r="9" fill="#9b8cff"/><rect x="66" y="38" width="10" height="26" rx="5" fill="${INK}"/><rect x="116" y="38" width="10" height="26" rx="5" fill="${INK}"/>`),
  chat: tile("#ebe7ff", `<path d="M40 56 h112 a14 14 0 0 1 14 14 v50 a14 14 0 0 1 -14 14 h-62 l-30 24 v-24 h-20 a14 14 0 0 1 -14 -14 v-50 a14 14 0 0 1 14 -14z" fill="#9b8cff" stroke="${INK}" stroke-width="6"/><circle cx="72" cy="96" r="8" fill="#fff"/><circle cx="98" cy="96" r="8" fill="#fff"/><circle cx="124" cy="96" r="8" fill="#fff"/>`),
  phone: tile("#d9f2fc", `<rect x="62" y="30" width="68" height="132" rx="14" fill="#fff" stroke="${INK}" stroke-width="6"/><rect x="72" y="46" width="48" height="84" rx="6" fill="#4cc9f0"/><circle cx="96" cy="146" r="6" fill="${INK}"/><path d="M80 90 l10 10 l20 -22" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>`),
  heart: tile("#ffe3f1", `<path transform="translate(96 100) scale(3.6)" d="M0 12 C-20 -2 -16 -22 0 -12 C16 -22 20 -2 0 12z" fill="#ff5d7a" stroke="${INK}" stroke-width="1.6"/>`),
};
for (const [name, svg] of Object.entries(ICONS)) writeFileSync(`${OUT}/icon-${name}.png`, png(svg));
console.log("drawn");
