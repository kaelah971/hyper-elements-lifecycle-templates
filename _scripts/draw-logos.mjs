/**
 * Draws the logos of the three brands added here (Juniper & Vine, Sherbet, Halcyon), in each brand's own font.
 *
 *   node _scripts/draw-logos.mjs
 */
import { Resvg } from "@resvg/resvg-js";
import { mkdirSync, writeFileSync } from "node:fs";

const F = "_assets/fonts/";
const fontFiles = [`${F}PlayfairDisplay-700.ttf`, `${F}PlayfairDisplay-700-italic.ttf`, `${F}Fredoka-600.ttf`, `${F}SpaceGrotesk-700.ttf`];
const LOGOS = {
  juniper: `<g transform="translate(22 60)"><path d="M18 -34 q-26 22 0 68 q26 -46 0 -68z" fill="#4a6650"/><path d="M18 -26 v58" stroke="#c4a165" stroke-width="2.5"/><path d="M18 -6 l-9 -7 M18 6 l10 -8 M18 18 l-8 -6" stroke="#c4a165" stroke-width="2.5" fill="none"/></g>
    <text x="70" y="76" font-family="Playfair Display" font-weight="700" font-style="italic" font-size="44" fill="#2c2a25">Juniper &amp; Vine</text>`,
  sherbet: `<g transform="translate(40 60)"><path d="M-16 4 l16 44 l16 -44z" fill="#f4b860"/><path d="M-12 12 l20 12 M-6 28 l14 -10" stroke="#d99a3c" stroke-width="2.5"/><circle cx="-8" cy="-6" r="15" fill="#ffb3cf"/><circle cx="9" cy="-8" r="15" fill="#d6246e"/><circle cx="0" cy="-22" r="13" fill="#ffd23f"/></g>
    <text x="80" y="78" font-family="Fredoka Light" font-weight="600" font-size="50" fill="#c81d64">Sherbet</text>`,
  halcyon: `<g transform="translate(40 60)"><circle r="30" fill="#14213d"/><path d="M-20 6 q20 -26 40 0" fill="none" stroke="#f5a524" stroke-width="5" stroke-linecap="round"/><circle cx="0" cy="-8" r="6" fill="#f5a524"/></g>
    <text x="86" y="76" font-family="Space Grotesk Light" font-weight="700" font-size="46" letter-spacing="3" fill="#14213d">HALCYON</text>`,
};
for (const [id, body] of Object.entries(LOGOS)) {
  mkdirSync(`_assets/brands/${id}`, { recursive: true });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="120" viewBox="0 0 480 120">${body}</svg>`;
  writeFileSync(`_assets/brands/${id}/logo.png`, new Resvg(svg, { font: { fontFiles, loadSystemFonts: false } }).render().asPng());
}
console.log("logos drawn");
