# Lifecycle templates for Hyper Elements

Five [Hyper Elements](https://hyperelements.dev) templates for the messages a business sends when money, a promise or
people's data is at stake. None of them was in the gallery, and nobody else in the challenge built them:

| # | Template | What it's for | Rules it enforces |
|---|---|---|---|
| 1 | [**Payment recovery**](#1-payment-recovery) | A renewal charge failed (dunning) | Which notice it is is worked out from the dates and retry schedule. Wording follows the decline code |
| 2 | [**Cart reminder and back in stock**](#2-cart-reminder-and-back-in-stock) | A cart left behind, or an item back | No fake scarcity, no expired codes. Unsubscribe required |
| 3 | [**Price change and renewal notice**](#3-price-change-and-renewal-notice) | A price going up, or a yearly plan about to renew | Notice period from the brand's terms. Automatic-renewal reminder 15 to 45 days ahead. One-step cancel link |
| 4 | [**Shipping delay notice**](#4-shipping-delay-notice) | An order that won't ship on time | US FTC Mail Order Rule: notice before the promised date, wait-or-cancel, consent past 30 days |
| 5 | [**Data breach notice and letter**](#5-data-breach-notice-and-letter) | People's data was exposed (email and PDF letter) | GDPR Art. 34 and US state laws: required content, advice worked out from the data involved, no spin |

All five follow one idea: **every claim comes from data, never from copy.** A person or an AI agent fills in the facts
(dates, decline codes, inventory, prices, what was exposed), and the template writes the words. If the facts don't add
up, or the law's conditions aren't met, the template refuses the design instead of sending something untrue.

![Four emails rendered from the templates, in three different sample brands](docs/hero.png)

> Built for the [Hyper Elements Template Challenge](https://github.com/hyper-elements/hyper-elements/discussions/209).
> Every template follows the official gallery's format: `template(brand)`, designs in `designs/`, and checked and
> rendered in all nine sample brands (69 tests). They could go into the gallery's `templates/` folder as they are.
>
> Templates 3 to 5 encode legal requirements as checks. They're a careful starting point, **not legal advice**: check
> them against the laws that apply to you.

---

## Why the first two

- **Failed payments are a large share of churn for subscription businesses**, and most of it is involuntary: the
  customer didn't decide to leave, their card was declined. A good dunning email recovers that revenue. A bad one
  ("Your payment failed. Update your billing info.") confuses people or makes them feel accused.
- **Abandoned-cart and back-in-stock emails are among the highest-converting emails a store sends**, and also where
  fake urgency ("Only 2 left!", "Hurry, ends tonight!") is most tempting.
- Neither is in the [template gallery](https://hyperelements.dev/templates), and none of the 158 challenge submissions
  so far covers either of them.

## 1. Payment recovery

`emails/payment-recovery/template.tsx`

**You don't choose which notice it is.** You give the dates, and the template works it out:

| You give | The template works out |
|---|---|
| `failedOn`, `sentOn` | First notice, reminder, or **final notice** (3 days or less before access pauses) |
| `retries: [3, 5, 7]` (the processor's retry schedule) | Which retries already failed, and the date of the next one |
| `graceDays` | The exact day access pauses, shown in the subject, the timeline and the body |
| `reason` (from the decline code) | The explanation, the button, and whether retries are promised at all |
| `status: "recovered"` | The "you're all set" email that closes the loop |

**The wording changes with why the charge failed,** because the fix is different each time:

| `reason` | Decline codes | What the email does |
|---|---|---|
| `funds` | `insufficient_funds` | Says "we'll try again on Dec 4, so you may not need to do anything". Never says "insufficient funds" |
| `declined` | `do_not_honor`, `generic_decline` | Explains that banks often block recurring charges in fraud checks, and suggests calling the bank |
| `expired` | `expired_card` | Names the month the card expired. **Promises no retries**, because retrying an expired card can't work |
| `authentication` | `authentication_required` (3-D Secure / SCA) | Button says "Confirm the payment". **No retries** until the customer confirms |

Fixed parts that no design can change: the line that says the customer's data is kept (and for how many days) when
access pauses; on the final notice, "if you meant to cancel, you don't need to do anything"; help and the company's
legal name.

| First notice: short balance | Reminder: bank decline | Final notice: expired card | Confirm payment (3-D Secure) | Recovered |
|---|---|---|---|---|
| ![](docs/screenshots/payment-recovery.1-first-notice.keel.png) | ![](docs/screenshots/payment-recovery.2-reminder.orbit.png) | ![](docs/screenshots/payment-recovery.3-final-notice.ember.png) | ![](docs/screenshots/payment-recovery.4-confirm-payment.pith.png) | ![](docs/screenshots/payment-recovery.5-recovered.casa-albero.png) |

## 2. Cart reminder and back in stock

`emails/cart-reminder/template.tsx`: one template with two kinds, `cart` and `restock`.

- **"Only 3 left" appears only when there's a real stock count** at or under the brand's low-stock line. There's no
  field for urgency wording, so there's nothing to make up.
- **An item that sold out since it was added is marked as sold out and left out of the total.** It isn't sold again.
- **The template adds up the total** from the lines and the code, so the total can't disagree with the lines.
- **A discount code has to say when it ends**, and an ended code is refused. The email says "ends tomorrow" or "ends on
  December 7", worked out from the dates.
- **A back-in-stock alert has to be for something in stock** (a count of 0 is refused) and for one item.
- **It's a marketing email in law** (CAN-SPAM, GDPR/PECR), so lint's `unsubscribe` rule is required. The footer says
  why the reader is getting the email, and gives the brand's postal address.

| Cart: one item running low | Second reminder: code and a sold-out item | Back in stock: low count | Back in stock: plenty |
|---|---|---|---|
| ![](docs/screenshots/cart-reminder.1-cart.casa-albero.png) | ![](docs/screenshots/cart-reminder.2-cart-with-code.ember.png) | ![](docs/screenshots/cart-reminder.3-back-in-stock.pith.png) | ![](docs/screenshots/cart-reminder.4-back-in-stock-plenty.keel.png) |

## 3. Price change and renewal notice

`emails/price-change/template.tsx`: two kinds, `increase` and `renewal`.

- **The template does the maths:** old and new price side by side, the difference per period, the percentage, and
  **what it costs over a year**, for the number of seats. It can't be rounded in the company's favour.
- **The notice has to come in time.** An increase sent with less notice than the brand's terms promise
  (`minNoticeDays`, 30 by default) is refused, with the earliest date that would be allowed. A yearly renewal reminder
  has to go out **15 to 45 days** before the renewal, as automatic-renewal laws such as California's ask.
- **"Price increase" has to mean one**: a new price that isn't higher is refused. The reason is required, and
  "exciting news", "thrilled" and "small adjustment" are refused.
- **Cancelling is fixed:** every notice says the reader can cancel online in one step before the date, with a
  button. No design can remove it.

| Increase: team plan, 8 seats | Yearly renewal reminder | Renewal at a new price |
|---|---|---|
| ![](docs/screenshots/price-change.1-increase.keel.png) | ![](docs/screenshots/price-change.2-renewal.oyen.png) | ![](docs/screenshots/price-change.3-renewal-new-price.ember.png) |

## 4. Shipping delay notice

`emails/shipping-delay/template.tsx`

The US FTC's Mail, Internet or Telephone Order Merchandise Rule (16 CFR 435) says what a store must do when an order
won't ship on time. The template works out which case applies from the dates:

| Case | What the email says |
|---|---|
| New date **30 days or less** after the promised one | "To wait, do nothing", plus a button to cancel for a full refund any time before it ships |
| New date **more than 30 days** late, or **no new date** | "Please choose": a **"Yes, I'll wait"** button and a cancel button, and the date the order will be cancelled and refunded if the customer doesn't answer |
| No date was promised | The rule's 30 days from the order apply, and the email says so |

It refuses a notice sent after the promised date has passed, a "delay" that isn't one, and a case that needs consent
but gives no `consentLink`.

| Two weeks late | Six weeks late: consent needed | No new date |
|---|---|---|
| ![](docs/screenshots/shipping-delay.1-short-delay.pell-ashby.png) | ![](docs/screenshots/shipping-delay.2-long-delay.quarry.png) | ![](docs/screenshots/shipping-delay.3-no-date.slow-signals.png) |

## 5. Data breach notice and letter

`emails/breach-notice/template.tsx` (email) and `documents/breach-letter/template.tsx` (two-page A4 PDF letter, for
the notice many US states require by post). They take the same facts.

- **Required content is required:** what happened, when it started and ended, when it was found, what information was
  involved, what was done, what the reader can do, and who to contact (GDPR Article 34; US state breach laws).
- **"What you can do" is worked out from what was exposed:** a password gets "change it, and anywhere you reused it";
  an email address or phone number gets a warning about phishing that quotes this notice; a government ID in the US
  gets the free fraud alert and credit freeze with Equifax, Experian and TransUnion's numbers.
- **The delay is shown:** "We found it Nov 9 · This notice Nov 27, 18 days later".
- **No spin:** "out of an abundance of caution", "sophisticated", "we take your security seriously" and "isolated
  incident" are refused in the description.
- **Remedies:** a US notice involving a government ID must offer at least 12 months of free credit monitoring. An
  EU/UK notice must name the data protection authority.
- **Anti-phishing:** there's no sign-in button ("type the address yourself"), and the contact address is built on the
  brand's own domain by the template, so it can't point anywhere else.

| Email: SSNs, with credit monitoring | Email: UK, passwords, not yet contained | PDF letter (2 pages) |
|---|---|---|
| ![](docs/screenshots/breach-notice.2-identity-data.orbit.png) | ![](docs/screenshots/breach-notice.3-uk-passwords.slow-signals.png) | ![](docs/screenshots/breach-letter.2-identity-data.orbit.png) |

The rendered PDFs are in [`docs/pdf/`](docs/pdf).

## What it refuses

`npm run guardrails` gives the templates 20 sets of values that a careless person or a confused agent might send, and
prints what `check()` says back. Every case is refused before it could render. The first ten:

```text
✗ Payment: a reminder dated before the charge failed
    error template/render: sentOn (2026-11-28) is before failedOn (2026-12-01): an email can't follow up on a charge that hasn't failed yet
✗ Payment: still chasing after access already paused
    error template/render: sentOn (2026-12-20) is on or after access paused (Dec 15): send the "access paused" email, not a reminder
✗ Payment: a retry scheduled after access pauses
    error template/render: a retry on day 21 is on or after access pauses (day 14): it would never run
✗ Payment: an expired card with no expiry date
    error template/render: card.expires is required when the reason is "expired": the email names the month the card ran out
✗ Payment: a link to a look-alike payment page
    error template/link-domain: orbit-billing.example.net isn't one of emails.PaymentRecovery's domains (orbit.example, *.orbit.example)
✗ Cart: a discount code that already ended
    error template/render: the code COMEBACK10 ended 2026-11-30, before this email goes out (2026-12-02): leave the discount out, or give a code that still works
✗ Cart: a 70% off code
    error template/value at values.discount.percent: Percent off: expected a number from 5 to 50, not 70
✗ Restock: an alert for something with 0 in stock
    error template/render: "Stoneware mug" has a stock of 0: a back-in-stock alert can't be sent for something that isn't in stock
✗ Cart: every item sold out
    error template/render: every item in the cart has sold out: there's nothing to come back for, so don't send the reminder
✗ Cart: a product photo that isn't square
    error template/asset-aspect at values.items[0].image: Photo is 1200×400, 3:1; it takes 1:1 or narrower
```

The other ten cover templates 3 to 5: an increase with 10 days' notice, a renewal reminder 3 days ahead, "thrilled to share" in the reason, a delay notice sent after the promised date, six weeks late with no way to consent, "out of an abundance of caution", ID numbers with no credit monitoring, a UK notice with no regulator, and a kind of data listed as both involved and not involved. See the [full output](docs/guardrails.txt).

## How Hyper Elements is used

| Feature | Where |
|---|---|
| **`template()`** from `@hyper-elements/react/template`, with `id`, `version`, `label`, `description`, `guidance`, `example` | Both templates. Each is a function of a brand, `paymentRecovery(brand)` and `cartReminder(brand)`, as in the gallery |
| **Typed fields**: `prop.choice`, `prop.date`, `prop.number` (`min`/`max`), `prop.text` (`pattern`, `maxLength`), `prop.link`, `prop.list`, `prop.object` | Last four digits (`^[0-9]{4}$`), card expiry (`MM/YY`), discount codes, percent between 5 and 50, the retry schedule, up to 4 cart items |
| **`field.image()`** with `aspect`, `minWidth`, `accepts`, bound with `field=` | Product photos must be square PNG or JPEG files, at least 320 px wide |
| **Rules over the result**: `rules.links.domains` (with the brand's `payments` hosts), `rules.require.lint`, `rules.require.core: ["layout/overflow"]` | Links can only go to the brand's own domains (and its payment processor's). Dunning uses lint's `transactional` rules. Cart uses `marketing`, which requires `unsubscribe`, as well as `contrast`, `alt-text`, `link-text`, `preview-text`, `text-size` and `lang` |
| **Rules that depend on several fields**: `render` throws when the facts don't add up, and the template turns that into a `template/render` diagnostic with our message | The date, retry, stock and discount checks shown above |
| **Values worked out in `render`, not typed by whoever fills the template** | Which notice it is, the next retry, the day access pauses, totals, discount amounts, "ends tomorrow", subject and preview text |
| **`field=` bindings** on text, buttons and images | A diagnostic names the field to fix (`items[0].stock`, `discount.code`), so an agent knows what to change |
| **Brand tokens**: `token("colors.primary")`, `token("spacing.lg")`, `token("radii.md")`, and so on | No colors, fonts or spacing are hard-coded, so the same template works in all nine sample brands, light and dark |
| **`Email`** root with `previewText`, `lang`, `dir`, `theme`, `fonts`, and `mobile:` styles | Email-safe HTML and a plain-text version through `render()` |

## Run it

Requires Node 20 or newer.

```bash
npm install
npm test              # every design and example: checked and rendered in all 9 sample brands (69 tests)
npm run guardrails    # the refusals above
npm run preview       # writes .preview/index.html: every design in every brand, side by side
npm run pdfs         # writes the breach letters as PDFs into docs/pdf/
npm run typecheck
```

Render one email yourself:

```tsx
import { render } from "@hyper-elements/react";
import { paymentRecovery } from "./emails/payment-recovery/template";
import { brand } from "./_brands/keel"; // or your own brand

const dunning = paymentRecovery(brand);
const checked = dunning.check({
  reason: "funds",
  customer: "Priya",
  plan: "Team plan, monthly",
  amount: 49,
  card: { network: "Visa", last4: "4242" },
  failedOn: "2026-12-01",
  sentOn: "2026-12-05",
  retries: [3, 5, 7],
  updateLink: "https://keel.example/billing",
});
if (!checked.valid) throw new Error(checked.diagnostics.map((d) => d.message).join("\n"));
const { html, text } = await render(checked.snapshots.default!);
```

To use your own brand, copy a file from `_brands/` and change its colors, fonts, logo, domains and address.

## Layout

```text
emails/
  payment-recovery/
    template.tsx        paymentRecovery(brand): the template
    designs/*.tsx       five designs: first notice, reminder, final notice, 3-D Secure, recovered
  cart-reminder/
    template.tsx        cartReminder(brand)
    designs/*.tsx       four designs: two carts, two restock alerts
  price-change/         priceChange(brand): three designs
  shipping-delay/       shippingDelay(brand): three designs
  breach-notice/        breachNotice(brand): three designs
documents/
  breach-letter/        breachLetter(brand): the same three, as A4 PDF letters
_brand.ts, _brands/     the gallery's brand contract and its nine sample brands
_test/                  the gallery's test: every design checked and rendered in every brand
_scripts/               preview, guardrails, and the script that draws the product images
_assets/products/       product images, drawn as SVG and rendered to PNG (draw-products.mjs)
```

The shared scaffolding (`_brand.ts`, `_brands/`, `_companies/`, `_test/`, `_scripts/`, fonts and logos in `_assets/`)
is copied from the [hyper-elements repository](https://github.com/hyper-elements/hyper-elements/tree/main/templates)
(MIT, © Unlayer, Inc.; see `LICENSE.hyper-elements`), so these templates are checked exactly as gallery templates are.
I made small changes so it also runs on Windows (dynamic imports use `file://` URLs, paths use `/`) and skips root folders that don't exist.

## License

MIT
