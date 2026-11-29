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
import invite from "../emails/team-invite/template";
import line from "../emails/waitlist/template";
import back from "../emails/win-back/template";
import invite2 from "../emails/invitation/template";
import rewards from "../emails/rewards-statement/template";
import review2 from "../emails/year-in-review/template";

const P = "https://hyperelements.dev/generated/gallery/assets/products/";
const pay = { ...payment.example } as Record<string, unknown>;
const shop = { ...cart.example } as Record<string, unknown>;
const pc = { ...price.example } as Record<string, unknown>;
const sd = { ...delay.example } as Record<string, unknown>;
const br = { ...breach.example } as Record<string, unknown>;
const tr = { ...trial.example } as Record<string, unknown>;
const rv = { ...review.example } as Record<string, unknown>;
const dl = { ...deletion.example } as Record<string, unknown>;
const ti = { ...invite.example } as Record<string, unknown>;
const wl = { ...line.example } as Record<string, unknown>;
const wb = { ...back.example } as Record<string, unknown>;
const iv = { ...invite2.example } as Record<string, unknown>;
const rs = { ...rewards.example } as Record<string, unknown>;
const yr = { ...review2.example } as Record<string, unknown>;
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
  ["Invite: a link that never expires (a year)", invite, { ...ti, expiresOn: "2027-11-29" }],
  ["Invite: an invite that already expired", invite, { ...ti, expiresOn: "2026-11-28" }],
  ["Invite: 'join us' on a look-alike domain", invite, { ...ti, acceptLink: "https://orbit-invites.example.net/join" }],
  ["Waitlist: spot #12,000 in a line of 9,870", line, { ...wl, position: 12000 }],
  ["Waitlist: 'moved up' to a worse spot", line, { ...wl, kind: "moved", previousPosition: 900 }],
  ["Waitlist: 'your spot is ready' with no way in", line, { ...wl, kind: "ready" }],
  ["Win-back: sent a week after they cancelled", back, { ...wb, sentOn: "2026-09-19" }],
  ["Win-back: 'new' feature that shipped before they left", back, { ...wb, news: [{ ...(wb.news as object[])[0], shippedOn: "2026-08-01" }] }],
  ["Win-back: a roadmap promise listed as news", back, { ...wb, news: [{ ...(wb.news as object[])[0], shippedOn: "2027-01-15" }] }],
  ["Win-back: left over a missing feature, none delivered", back, { ...wb, reason: "missing-feature" }],
  ["Invitation: reply by a date after the wedding", invite2, { ...iv, rsvpBy: "2027-06-20" }],
  ["Invitation: a wedding with one name", invite2, { ...iv, hosts: ["Amara"] }],
  ["Invitation: dinner at 18:00 listed before drinks at 17:00", invite2, { ...iv, schedule: [{ time: "18:00", what: "Dinner", icon: "dinner" }, { time: "17:00", what: "Drinks", icon: "glass" }] }],
  ["Invitation: a map link to a look-alike site", invite2, { ...iv, venue: { name: "The Orchard Barn", address: "Stow", mapLink: "https://maps-google.example.net/barn" } }],
  ["Rewards: spending more points than the member has", rewards, { ...rs, activity: [{ date: "2026-11-14", what: "Upgrade", points: -20000 }] }],
  ["Rewards: activity from outside the statement period", rewards, { ...rs, activity: [{ date: "2026-10-14", what: "Flight", points: 900 }] }],
  ["Rewards: more points expiring than the balance", rewards, { ...rs, expiring: { points: 50000, on: "2027-01-31" } }],
  ["Rewards: tiers listed out of order", rewards, { ...rs, tiers: [{ name: "Blue", from: 0 }, { name: "Gold", from: 40000 }, { name: "Silver", from: 15000 }] }],
  ["Year in review: sent in November, before the year is over", review2, { ...yr, sentOn: "2026-11-20" }],
  ["Year in review: a favourite counted more than the total", review2, { ...yr, favourites: [{ name: "Pistachio", count: 90, image: { src: `${P}mug.png`, width: 640, height: 640 } }] }],
];

for (const [name, tpl, values] of cases) {
  const checked = tpl.check(values as never);
  console.log(`\n✗ ${name}${checked.valid ? "  (NOT refused!)" : ""}`);
  console.log(formatDiagnostics([...checked.diagnostics]).split("\n").map((l: string) => `    ${l}`).join("\n"));
}
