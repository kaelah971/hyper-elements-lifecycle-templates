/** Writes each breach letter design as a real PDF into docs/pdf/, drawn with the brand's fonts and images. */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { renderPdf, templateAssets } from "@hyper-elements/react/pdf";
import { brands, templates, valuesIn } from "../_test/discover";
import { ROOT, fontFiles, imageFiles } from "./assets";

const out = join(ROOT, "docs", "pdf");
mkdirSync(out, { recursive: true });
const all = await brands();
const pick = { "1-contact-details": "keel", "2-identity-data": "orbit", "3-uk-passwords": "slow-signals" } as Record<string, string>;
for (const t of (await templates()).filter((t) => t.root === "Document")) {
  for (const d of t.designs) {
    const { brand } = all.find((b) => b.id === (pick[d.name] ?? "orbit"))!;
    const design = t.make(brand).design(valuesIn(d.values, brand, all.map((b) => b.brand)) as never);
    const { pdf } = await renderPdf(design, { fonts: fontFiles(brand), images: imageFiles(templateAssets(design).images) });
    writeFileSync(join(out, `${t.name}.${d.name}.pdf`), pdf);
    console.log(`docs/pdf/${t.name}.${d.name}.pdf`);
  }
}
