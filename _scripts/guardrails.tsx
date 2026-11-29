/**
 * What happens when whoever fills a template (a person, or an agent) gives it something untrue: each case is checked
 * with the template's own check(), and the diagnostics it returns are printed. Nothing here is rendered: every case
 * is refused before it could be sent.
 *
 *   npm run guardrails
 */
import { formatDiagnostics, type Diagnostic } from "@hyper-elements/react";
import payment from "../emails/payment-recovery/template";
import cart from "../emails/cart-reminder/template";

const P = "https://hyperelements.dev/generated/gallery/assets/products/";
const pay = { ...payment.example } as Record<string, unknown>;
const shop = { ...cart.example } as Record<string, unknown>;
const mug = (cart.example as unknown as { items: readonly object[] }).items[0];

type Checkable = { check: (values: never) => { valid: boolean; diagnostics: readonly Diagnostic[] } };

const cases: Array<[string, Checkable, Record<string, unknown>]> = [
  ["Payment: a reminder dated before the charge failed", payment, { ...pay, sentOn: "2026-11-28" }],
  ["Payment: still chasing after access already paused", payment, { ...pay, sentOn: "2026-12-20" }],
  ["Payment: a retry scheduled after access pauses", payment, { ...pay, retries: [3, 7, 21] }],
  ["Payment: an expired card with no expiry date", payment, { ...pay, reason: "expired" }],
  ["Payment: a link to a look-alike payment page", payment, { ...pay, updateLink: "https://orbit-billing.example.net/pay" }],
  ["Cart: a discount code that already ended", cart, { ...shop, discount: { code: "COMEBACK10", percent: 10, endsOn: "2026-11-30" } }],
  ["Cart: a 70% off code", cart, { ...shop, discount: { code: "MEGA70", percent: 70, endsOn: "2026-12-09" } }],
  ["Restock: an alert for something with 0 in stock", cart, { ...shop, kind: "restock", items: [{ ...mug, stock: 0 }] }],
  ["Cart: every item sold out", cart, { ...shop, items: [{ ...mug, stock: 0 }] }],
  ["Cart: a product photo that isn't square", cart, { ...shop, items: [{ ...mug, image: { src: `${P}mug.png`, width: 1200, height: 400 } }] }],
];

for (const [name, tpl, values] of cases) {
  const checked = tpl.check(values as never);
  console.log(`\n✗ ${name}${checked.valid ? "  (NOT refused!)" : ""}`);
  console.log(formatDiagnostics([...checked.diagnostics]).split("\n").map((l: string) => `    ${l}`).join("\n"));
}
