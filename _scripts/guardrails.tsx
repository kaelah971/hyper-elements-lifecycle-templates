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
import price from "../emails/price-change/template";
import delay from "../emails/shipping-delay/template";
import breach from "../emails/breach-notice/template";
import trial from "../emails/trial-ending/template";
import review from "../emails/review-request/template";
import deletion from "../emails/account-deletion/template";

const P = "https://hyperelements.dev/generated/gallery/assets/products/";
const pay = { ...payment.example } as Record<string, unknown>;
const shop = { ...cart.example } as Record<string, unknown>;
const pc = { ...price.example } as Record<string, unknown>;
const sd = { ...delay.example } as Record<string, unknown>;
const br = { ...breach.example } as Record<string, unknown>;
const tr = { ...trial.example } as Record<string, unknown>;
const rv = { ...review.example } as Record<string, unknown>;
const dl = { ...deletion.example } as Record<string, unknown>;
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
  ["Price: an increase with only 10 days' notice", price, { ...pc, effectiveOn: "2026-12-11" }],
  ["Price: a 'price increase' that isn't one", price, { ...pc, newPrice: 12 }],
  ["Price: a renewal reminder 3 days before a yearly renewal", price, { ...pc, kind: "renewal", billing: "yearly", effectiveOn: "2026-12-04" }],
  ["Price: spin in the reason", price, { ...pc, reason: "We're thrilled to share some exciting changes to our pricing!" }],
  ["Delay: the notice goes out after the promised date", delay, { ...sd, sentOn: "2026-12-06" }],
  ["Delay: six weeks late, with no way to say 'I'll wait'", delay, { ...sd, newShipBy: "2027-01-20" }],
  ["Breach: 'out of an abundance of caution'", breach, { ...br, happened: "Out of an abundance of caution, we are letting you know that an unauthorised party may have accessed some records." }],
  ["Breach: a US notice with ID numbers and no credit monitoring", breach, { ...br, involved: ["name", "government-id"] }],
  ["Breach: a UK notice that doesn't name the regulator", breach, { ...br, region: "eu-uk" }],
  ["Breach: 'passwords' both involved and not involved", breach, { ...br, involved: ["email", "password"], notInvolved: ["password"] }],
  ["Trial: a reminder the day before the card is charged", trial, { ...tr, sentOn: "2026-12-01" }],
  ["Trial: a 60-day trial reminded 40 days early", trial, { ...tr, startedOn: "2026-10-01", endsOn: "2026-11-30", sentOn: "2026-10-21" }],
  ["Trial: no card, and no word on what happens next", trial, { ...tr, card: undefined }],
  ["Trial: 'Don't miss out' in the usage figures", trial, { ...tr, usage: [{ value: 3, label: "don't miss these projects" }] }],
  ["Review: asking two days after delivery", review, { ...rv, sentOn: "2026-11-22" }],
  ["Review: a thank-you only for 5-star reviews", review, { ...rv, incentive: "$10 credit for a 5-star review" }],
  ["Review: 'if you loved it' in the ask", review, { ...rv, ask: "If you loved it, a review would mean the world to us!" }],
  ["Review: asking about an order from five months ago", review, { ...rv, deliveredOn: "2026-06-20" }],
  ["Deletion: 60 days after a GDPR request, no reason given", deletion, { ...dl, deletesOn: "2027-01-26" }],
  ["Deletion: records kept with no end date beyond the deletion", deletion, { ...dl, kept: [{ what: "Invoices", why: "Tax law", until: "2026-12-01" }] }],
  ["Deletion: a scheduled deletion with no way to undo it", deletion, { ...dl, undoLink: undefined }],
  ["Deletion: a data download that outlasts the deletion", deletion, { ...dl, exportLink: "https://orbit.example/export", exportUntil: "2026-12-31" }],
];

for (const [name, tpl, values] of cases) {
  const checked = tpl.check(values as never);
  console.log(`\n✗ ${name}${checked.valid ? "  (NOT refused!)" : ""}`);
  console.log(formatDiagnostics([...checked.diagnostics]).split("\n").map((l: string) => `    ${l}`).join("\n"));
}
