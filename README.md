# Lifecycle templates for Hyper Elements

Fourteen [Hyper Elements](https://hyperelements.dev) templates for the messages a business sends when money, a promise or
people's data is at stake. None of them was in the gallery when we started.

**One idea, fourteen templates:** every claim comes from data. The template writes the words, and refuses facts that
don't add up. Each template is its own challenge submission; this README is the shared tour.

> **Judging in 60 seconds:** [payment recovery](#1-payment-recovery) (money), [breach notice](#5-data-breach-notice-and-letter)
> (law, email and PDF), [year in review](#14-year-in-review) (playful, built from data). Then
> [what the templates refuse](#what-it-refuses). There is also a [live gallery of all fourteen](https://kaelah971.github.io/hyper-elements-lifecycle-templates/).

| # | Template | What it's for | Rules it enforces | Entry |
|---|---|---|---|---|
| 1 | [**Payment recovery**](#1-payment-recovery) | A renewal charge failed (dunning) | Which notice it is is worked out from the dates and retry schedule. Wording follows the decline code  [#419](https://github.com/hyper-elements/hyper-elements/discussions/419) |
| 2 | [**Cart reminder and back in stock**](#2-cart-reminder-and-back-in-stock) | A cart left behind, or an item back | No fake scarcity, no expired codes. Unsubscribe required  [#420](https://github.com/hyper-elements/hyper-elements/discussions/420) |
| 3 | [**Price change and renewal notice**](#3-price-change-and-renewal-notice) | A price going up, or a yearly plan about to renew | Notice period from the brand's terms. Automatic-renewal reminder 15 to 45 days ahead. One-step cancel link  [#423](https://github.com/hyper-elements/hyper-elements/discussions/423) |
| 4 | [**Shipping delay notice**](#4-shipping-delay-notice) | An order that won't ship on time | US FTC Mail Order Rule: notice before the promised date, wait-or-cancel, consent past 30 days  [#424](https://github.com/hyper-elements/hyper-elements/discussions/424) |
| 5 | [**Data breach notice and letter**](#5-data-breach-notice-and-letter) | People's data was exposed (email and PDF letter) | GDPR Art. 34 and US state laws: required content, advice worked out from the data involved, no spin  [#425](https://github.com/hyper-elements/hyper-elements/discussions/425) |
| 6 | [**Free trial ending**](#6-free-trial-ending) | A free trial about to turn into a paid plan, or just end | Exact charge, day, time and card. Reminder at least 3 days ahead; 3 to 21 days for trials over 31 days (California)  [#431](https://github.com/hyper-elements/hyper-elements/discussions/431) |
| 7 | [**Review request**](#7-review-request) | Asking for a product review after delivery | No review gating: every star goes to the same public form. Thank-yous for any review (FTC 16 CFR 465). Not too soon, not too late  [#432](https://github.com/hyper-elements/hyper-elements/discussions/432) |
| 8 | [**Account deletion**](#8-account-deletion) | Answering a request to delete an account and its data | GDPR one month / CCPA 45 days, extension only with a reason. Every record kept needs a reason and an end date  [#433](https://github.com/hyper-elements/hyper-elements/discussions/433) |
| 9 | [**Team invite**](#9-team-invite) 🖼 pictures | A teammate invites someone into a workspace | Who sent it and to which address, what the role can and can't do (from the role), expiry within 30 days  [#434](https://github.com/hyper-elements/hyper-elements/discussions/434) |
| 10 | [**Waitlist**](#10-waitlist) 🖼 pictures | Joined, moved up, or your spot is ready | Real place in line, wait estimated only from the real invite rate, referral worth stated, spot held for a set time  [#435](https://github.com/hyper-elements/hyper-elements/discussions/435) |
| 11 | [**Win-back**](#11-win-back) 🖼 pictures | Asking someone who cancelled to come back | Only what shipped since they left; leads with what they asked for; offer states the price after; not before 30 days  [#436](https://github.com/hyper-elements/hyper-elements/discussions/436) |
| 12 | [**Invitation with RSVP**](#12-invitation-with-rsvp) 🌸 | A wedding, party or dinner | Reads like a printed card. Reply date after the email and before the day, schedule in order, who's invited from `plusOnes`, map links only to maps services  [#440](https://github.com/hyper-elements/hyper-elements/discussions/440) |
| 13 | [**Rewards statement**](#13-rewards-statement) 🏅 | A loyalty program's monthly statement | Balance worked out from the activity, tiers rising from 0, "redeem now" only when the balance covers it, expiring points no more than the balance  [#441](https://github.com/hyper-elements/hyper-elements/discussions/441) |
| 14 | [**Year in review**](#14-year-in-review) 🍦 | A customer's year with a brand | Every number from twelve monthly counts; no activity in months that haven't happened; "top 2%" only from a real rank  [#442](https://github.com/hyper-elements/hyper-elements/discussions/442) |

All fourteen follow one idea: **every claim comes from data, never from copy.** A person or an AI agent fills in the facts
(dates, decline codes, inventory, prices, what was exposed), and the template writes the words. If the facts don't add
up, or the law's conditions aren't met, the template refuses the design instead of sending something untrue.

![Fourteen emails rendered from the templates, in different sample brands](docs/hero.png)

> Built for the [Hyper Elements Template Challenge](https://github.com/hyper-elements/hyper-elements/discussions/209).
> Every template follows the official gallery's format: `template(brand)`, designs in `designs/`, and checked and
> rendered in all twelve sample brands (213 tests): the gallery's nine, and three added here with their own fonts. They could go into the gallery's `templates/` folder as they are.
>
> Templates 3 to 8 encode legal requirements as checks. They're a careful starting point, **not legal advice**: check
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
| ![](docs/screenshots/payment-recovery.1-first-notice.keel-v2.png) | ![](docs/screenshots/payment-recovery.2-reminder.orbit-v2.png) | ![](docs/screenshots/payment-recovery.3-final-notice.ember-v2.png) | ![](docs/screenshots/payment-recovery.4-confirm-payment.pith-v2.png) | ![](docs/screenshots/payment-recovery.5-recovered.casa-albero-v2.png) |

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
| ![](docs/screenshots/cart-reminder.1-cart.casa-albero-v2.png) | ![](docs/screenshots/cart-reminder.2-cart-with-code.ember-v2.png) | ![](docs/screenshots/cart-reminder.3-back-in-stock.pith-v2.png) | ![](docs/screenshots/cart-reminder.4-back-in-stock-plenty.keel-v2.png) |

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
| ![](docs/screenshots/price-change.1-increase.keel-v2.png) | ![](docs/screenshots/price-change.2-renewal.oyen-v2.png) | ![](docs/screenshots/price-change.3-renewal-new-price.ember-v2.png) |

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
| ![](docs/screenshots/shipping-delay.1-short-delay.pell-ashby-v2.png) | ![](docs/screenshots/shipping-delay.2-long-delay.quarry-v2.png) | ![](docs/screenshots/shipping-delay.3-no-date.slow-signals-v2.png) |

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
| ![](docs/screenshots/breach-notice.2-identity-data.orbit-v2.png) | ![](docs/screenshots/breach-notice.3-uk-passwords.slow-signals-v2.png) | ![](docs/screenshots/breach-letter.2-identity-data.orbit-v2.png) |

The rendered PDFs are in [`docs/pdf/`](docs/pdf).

## 6. Free trial ending

`emails/trial-ending/template.tsx`: `trialEnding(brand)`. The reminder before a free trial ends. Whether there's a
card on file decides which email it is.

| You give | The template works out |
|---|---|
| `startedOn`, `endsOn`, `sentOn` | The progress bar, "Day 11 of 14", "ends in 3 days", the weekday of the charge |
| `card` (or none) | Card on file: the first charge, its date, time and card, and a cancel button. No card: "nothing will be charged", what they keep (`keeps`, required), and a button to choose a plan |
| `price`, `billing` | The first charge, and what it costs over a year |
| `usage` (real counts only) | "Your 11 days so far": up to three figures from their account. Left out when empty, never guessed |

- **Never too late:** a reminder less than 3 days before a charge is refused. For a trial longer than 31 days, the
  3-to-21-day window of California's automatic-renewal law is enforced.
- **Cancel is a one-step link**, and the email gives the exact time ("before 09:00 UTC on Wednesday, December 2")
  after which the charge happens.
- No "don't miss out", "last chance" or "hurry" in anything the filler writes.

| Card on file, 14-day trial | 60-day trial, yearly plan | No card: ends with no charge |
|---|---|---|
| ![](docs/screenshots/trial-ending.1-card-on-file.orbit-v2.png) | ![](docs/screenshots/trial-ending.2-long-trial-yearly.keel-v2.png) | ![](docs/screenshots/trial-ending.3-no-card.ember-v2.png) |

## 7. Review request

`emails/review-request/template.tsx`: `reviewRequest(brand)`. Asks for an honest review after an order arrives, and is
built so it can't be used to collect only good ones.

- **No review gating.** The five stars all lead to the same public review form: the template adds `?rating=1` to `5`
  to the one `reviewLink` it's given. There is no field for a "not happy? tell us privately" route. The FTC's
  Endorsement Guides and Google's review policy treat that kind of gating as deceptive.
- **No paid praise.** A thank-you (`incentive`) is optional. When there is one, the email says it's for any honest
  review, good or bad, and the template refuses wording such as "for a 5-star review", "positive review" or "if you
  loved it" in the incentive or the ask. The FTC's Consumer Reviews rule (16 CFR 465.4) bans incentives that depend
  on what the review says.
- **The right moment:** it refuses to ask before the customer has had the product for `waitDays` (7 by default), or
  more than 90 days after delivery.
- It's a marketing email, so lint's `marketing` rules require an unsubscribe link. The footer says which reviews are
  published, with a link to the guidelines.

| A mug, nine days in | With a thank-you for any review | A guest order, no name |
|---|---|---|
| ![](docs/screenshots/review-request.1-mug.casa-albero-v2.png) | ![](docs/screenshots/review-request.2-with-thank-you.pith-v2.png) | ![](docs/screenshots/review-request.3-no-name.oyen-v2.png) |

## 8. Account deletion

`emails/account-deletion/template.tsx`: `accountDeletion(brand)`. Answers a request to delete an account and its data
(GDPR Article 17, the CCPA right to delete). Two kinds: `scheduled` (with an undo button and a data download) and
`completed`.

- **The deadline is checked:** one month under GDPR (`region: "eu-uk"`), 45 days under the CCPA (`"us-ca"`). Past it,
  a reason (`extension`) is required, the email shows it, and it must go out within that first period. Past 90 days is
  refused outright.
- **"We keep some data" can't stay vague:** each kept item needs what, why, and the day it's deleted too, which has to
  come after the deletion. They're listed in a "What we keep, and why" table and on the timeline.
- **Backups are stated, not hidden:** give `backupDays` and the email says how long backups hold a copy. Leave it out
  only when there are none.
- A data download can't outlast the deletion, or be offered once the data is gone. A scheduled deletion requires an
  undo link.

| Scheduled (GDPR), download and records kept | Completed (CCPA), nothing kept | Extended, with the reason |
|---|---|---|
| ![](docs/screenshots/account-deletion.1-scheduled.orbit-v2.png) | ![](docs/screenshots/account-deletion.2-completed.quarry-v2.png) | ![](docs/screenshots/account-deletion.3-extended.slow-signals-v2.png) |

## Pictures and icons

Every template mixes its write-up with color: a colored icon tile beside each section and option (a clock on the
timeline, a key on "What you can do", a box beside each delayed item), coupon panels in the brand color, and pictures
where they help: a card being updated in the payment email, a delivery van in the shipping delay. Templates 9 to 11
add product pictures between the paragraphs: product screenshots between the paragraphs (some of them animated
GIFs: cards moving on a team board with live cursors, a dashboard's chart drawing itself, a checklist ticking off, an
offline editor syncing), people's avatars, and colored icons beside each feature. All of it is drawn in
`_scripts/draw-illustrations.mjs` and joined into GIFs by `_scripts/make-gifs.py`. Each GIF's first frame is a
complete picture, because classic Outlook only shows that frame. Every picture is an ordinary image field, so a real
product swaps in its own screenshots.

| Team board (invite) | Dashboard (waitlist) | Welcome (spot ready) |
|---|---|---|
| ![](_assets/illustrations/team-board.gif) | ![](_assets/illustrations/dashboard.gif) | ![](_assets/illustrations/welcome.gif) |

| Offline sync (win-back) | Updating a card (payment recovery) | On its way (shipping delay) |
|---|---|---|
| ![](_assets/illustrations/offline.gif) | ![](_assets/illustrations/card-update.gif) | ![](_assets/illustrations/delivery.gif) |

## 9. Team invite

`emails/team-invite/template.tsx`: `teamInvite(brand)`. Invites are a favourite disguise for phishing, so this one
is explicit:

- **Who and to whom:** the inviter's photo, name and address in the band, a picture of the workspace, and "This invite is for leo@…". The links can only go
  to the brand's own domains.
- **What the role means is worked out from `role`** (viewer, member, admin), not written by hand. An admin invite
  always says it can manage billing and remove people, and a viewer invite says what it can't do.
- **Real faces:** up to five members with their avatars (or initials), plus "+8 more" from `memberCount`. A count
  smaller than the faces shown is refused.
- **It expires:** 1 to 30 days after it's sent, and the email says the day. An expired invite is refused, and the
  footer says that ignoring it is safe.

| Member, with a note | Admin, small team | Viewer, initials instead of photos |
|---|---|---|
| ![](docs/screenshots/team-invite.1-member.orbit-v2.png) | ![](docs/screenshots/team-invite.2-admin.keel-v2.png) | ![](docs/screenshots/team-invite.3-viewer-no-photos.ember-v2.png) |

## 10. Waitlist

`emails/waitlist/template.tsx`: `waitlist(brand)`. Three kinds: `joined`, `moved` and `ready`. The band shows their
place in big type with a bar of the line. The write-up explains how the line works, followed by a picture of the
product, its features with icons, and a timeline from the day they joined to their expected turn.

- **The place is real:** a big "#1,284", the bar, and the people ahead and behind all come from `position` and
  `total`. A spot past the end of the line, or a "move up" to a worse spot, is refused.
- **No invented wait:** "~4 wks" appears only when `invitesPerWeek` is given, and is worked out from it.
- **The referral says what it's worth:** "Skip ahead 50 spots per friend", and how many friends joined so far.
- **No invented wait:** the timeline's "Your turn" date is also worked out from the invite rate, and left out without it.
- **A ready spot is held for a set time** (24 hours to 7 days): "72 hours" in the band, and the exact end in the
  write-up and the timeline. There's no way in before the spot is ready.

| Joined | Moved up (#962 → #812) | Your spot is ready |
|---|---|---|
| ![](docs/screenshots/waitlist.1-joined.keel-v2.png) | ![](docs/screenshots/waitlist.2-moved.pith-v2.png) | ![](docs/screenshots/waitlist.3-ready.oyen-v2.png) |

## 11. Win-back

`emails/win-back/template.tsx`: `winBack(brand)`. Most win-back emails are a guilt trip and a coupon. This one answers
the reason they left.

- **Only real news:** the lead item gets a picture (a GIF can show it working) and the others an icon. Each must have
  shipped after they cancelled and before this email. Old features and roadmap promises are refused.
- **It answers their reason:** if they left over a missing feature (`reason: "missing-feature"`), an item has to be
  marked `requested`. It leads the email ("You asked for offline mode. It's here.") and is highlighted.
- **An honest offer:** "$14.40 a month for 3 months, then $24.00", with the code and its end date.
- **Saved work** is mentioned only with the date it's deleted (`keptUntil`), and only while that's still ahead.
- No "we're so sad" or "last chance", and it can't go out until 30 days after they cancelled. It's a marketing email,
  so an unsubscribe link is required.

| Asked for a feature: it shipped | Left over price: news and an offer | Weren't using it |
|---|---|---|
| ![](docs/screenshots/win-back.1-asked-for-it.oyen-v2.png) | ![](docs/screenshots/win-back.2-price-offer.slow-signals-v2.png) | ![](docs/screenshots/win-back.3-not-using.casa-albero-v2.png) |

## A new look for 12 to 14

The last three templates each have a style of their own, and come with three new sample brands to show them off.
Each brand has its own fonts (Google Fonts, under the SIL Open Font License) and palette:

| Brand | Fonts | Palette | Used for |
|---|---|---|---|
| **Juniper & Vine** (`_brands/juniper.ts`) | Playfair Display over Lora | sage, gold, ivory | the invitation |
| **Sherbet** (`_brands/sherbet.ts`) | Fredoka over Nunito | bubblegum pink, sunny yellow | the year in review |
| **Halcyon** (`_brands/halcyon.ts`) | Space Grotesk over DM Sans | midnight navy, amber | the rewards statement |

Like the gallery's brands, they work with every template here, and every template works in them. Each of the three
templates has its own illustration style too (`_scripts/draw-occasions.mjs`):

| Invitation: florals and fine gold line icons | Rewards: medals, stickers and a route | Year in review: scoops with faces and sticker badges |
|---|---|---|
| ![](_assets/illustrations/floral.gif) | ![](_assets/illustrations/route.gif) | ![](_assets/illustrations/cone.gif) |

## 12. Invitation with RSVP

`emails/invitation/template.tsx`: `invitation(brand)`. A wedding, party or dinner invitation that reads like a printed
card. It has a double-line frame in the brand's accent color, a floral header with falling petals, and the hosts'
names large in the heading font's italic. The date is set out the classic way, the weekday, then the day and month in
a dotted box, then the time. Below that come the day's schedule with fine gold line icons, the venue with a map link,
and a dashed RSVP card.

- **Who's invited comes from data:** "This invitation is for Priya and Sam" or "for Leo and one guest", from `guest`
  and `plusOnes`, so nobody is told they can bring someone by a wording slip.
- **The reply date has to fit:** after the email and before the day. The card says how many days are left.
- **The schedule runs in order**, from the start time to the end time. A wedding names two people, and a party or
  dinner says what it's for.
- **Map links go only to Google, Apple or OpenStreetMap**, so a look-alike link is refused. Every other link stays on
  the brand's domains.

| Garden wedding (Juniper & Vine) | Thirtieth birthday (Ember) | Supper club (Pell & Ashby) |
|---|---|---|
| ![](docs/screenshots/invitation.1-wedding.juniper-v2.png) | ![](docs/screenshots/invitation.2-birthday.ember-v2.png) | ![](docs/screenshots/invitation.3-dinner.pell-ashby-v2.png) |

## 13. Rewards statement

`emails/rewards-statement/template.tsx`: `rewardsStatement(brand)`. A loyalty statement laid out like the membership
card itself:
- the balance in big type, with the member's tier medal;
- a progress bar to the next tier, with every tier's medal along it;
- the month's activity on a ticket stub with dashed borders;
- reward pictures, marked "Yours to redeem" or "9,370 to go";
- expiring points in a dotted box.

- **The balance is worked out, never typed:** the opening balance plus each line of activity. It can't go below 0, and
  every line has to fall in the statement period.
- **Tiers rise from 0**, and "5,200 more by December 31 and you move up to Gold" comes from the qualifying points.
- **"Yours to redeem" only when the balance covers it.** The other rewards say how many points to go.
- **Expiring points** can't be more than the balance, or expire before the email goes out.

| Silver, close to Gold (Halcyon) | First statement (Sherbet) | Top tier (Quarry) |
|---|---|---|
| ![](docs/screenshots/rewards-statement.1-silver.halcyon-v2.png) | ![](docs/screenshots/rewards-statement.2-new-member.sherbet-v2.png) | ![](docs/screenshots/rewards-statement.3-top-tier.quarry-v2.png) |

## 14. Year in review

`emails/year-in-review/template.tsx`: `yearInReview(brand)`. A customer's year with a brand, as a playful email:
- an animated header of scoops stacking on a cone;
- big stat bubbles;
- a month-by-month bar chart built from table cells, so it works in every email client;
- favourites ranked with pictures and share bars;
- sticker badges;
- their rank.

- **Every number is worked out from twelve monthly counts**: the total, the busiest month, the monthly average. A
  month that hasn't happened when the email goes out has to be 0, and a review goes out in December at the earliest.
- **Favourites can't be counted more times than the total**, and are listed most first.
- **"You're in our top 2%" only from a real rank**, and only in the top half. Otherwise it just gives the rank
  ("#11,200 of 18,400") and doesn't dress it up.

| An ice cream regular (Sherbet) | A family's year (Casa Albero) | A light year, an honest rank (Halcyon) |
|---|---|---|
| ![](docs/screenshots/year-in-review.1-ice-cream.sherbet-v2.png) | ![](docs/screenshots/year-in-review.2-sharing.casa-albero-v2.png) | ![](docs/screenshots/year-in-review.3-just-numbers.halcyon-v2.png) |

## What it refuses

`npm run guardrails` gives the templates 52 sets of values that a careless person or a confused agent might send, and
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

The other 42 cover templates 3 to 14: an increase with 10 days' notice, a renewal reminder 3 days ahead, "thrilled to share" in the reason, a delay notice sent after the promised date, six weeks late with no way to consent, "out of an abundance of caution", ID numbers with no credit monitoring, a UK notice with no regulator, a trial reminder the day before the charge, a 60-day trial reminded 40 days early, a review request two days after delivery, a thank-you only for 5-star reviews, "if you loved it", a GDPR deletion 60 days out with no reason, kept records with no real end date, a deletion with no undo, a data download that outlasts the deletion, an invite valid for a year, spot #12,000 in a line of 9,870, a win-back a week after cancelling, a feature from before they left listed as new, a roadmap promise listed as shipped, a reply date after the wedding, a wedding with one name, a schedule out of order, a look-alike map link, spending more points than the member has, activity outside the statement period, more points expiring than the balance, tiers out of order, a year in review sent in November, and a favourite counted more than the total. See the [full output](docs/guardrails.txt).

## How Hyper Elements is used

| Feature | Where |
|---|---|
| **`template()`** from `@hyper-elements/react/template`, with `id`, `version`, `label`, `description`, `guidance`, `example` | Every template. Each is a function of a brand, `paymentRecovery(brand)`, `trialEnding(brand)` and so on, as in the gallery |
| **Typed fields**: `prop.choice`, `prop.date`, `prop.number` (`min`/`max`), `prop.text` (`pattern`, `maxLength`), `prop.link`, `prop.list`, `prop.object` | Last four digits (`^[0-9]{4}$`), card expiry (`MM/YY`), discount codes, percent between 5 and 50, the retry schedule, up to 4 cart items |
| **`field.image()`** with `aspect`, `minWidth`, `accepts`, bound with `field=` | Product photos must be square PNG or JPEG files, at least 320 px wide |
| **Rules over the result**: `rules.links.domains` (with the brand's `payments` hosts), `rules.require.lint`, `rules.require.core: ["layout/overflow"]` | Links can only go to the brand's own domains (and its payment processor's). Dunning uses lint's `transactional` rules. Cart uses `marketing`, which requires `unsubscribe`, as well as `contrast`, `alt-text`, `link-text`, `preview-text`, `text-size` and `lang` |
| **Rules that depend on several fields**: `render` throws when the facts don't add up, and the template turns that into a `template/render` diagnostic with our message | The date, retry, stock and discount checks shown above |
| **Values worked out in `render`, not typed by whoever fills the template** | Which notice it is, the next retry, the day access pauses, totals, discount amounts, "ends tomorrow", subject and preview text |
| **`field=` bindings** on text, buttons and images | A diagnostic names the field to fix (`items[0].stock`, `discount.code`), so an agent knows what to change |
| **Brand tokens**: `token("colors.primary")`, `token("spacing.lg")`, `token("radii.md")`, and so on | No colors, fonts or spacing are hard-coded, so the same template works in all twelve sample brands, light and dark |
| **`Email`** root with `previewText`, `lang`, `dir`, `theme`, `fonts`, and `mobile:` styles | Email-safe HTML and a plain-text version through `render()` |

## Run it

Requires Node 20 or newer.

```bash
npm install
npm test              # every design and example: checked and rendered in all 12 sample brands (213 tests)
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
  trial-ending/         trialEnding(brand): three designs
  review-request/       reviewRequest(brand): three designs
  account-deletion/     accountDeletion(brand): three designs
  team-invite/          teamInvite(brand): three designs
  waitlist/             waitlist(brand): three designs
  win-back/             winBack(brand): three designs
  invitation/           invitation(brand): three designs
  rewards-statement/    rewardsStatement(brand): three designs
  year-in-review/       yearInReview(brand): three designs
documents/
  breach-letter/        breachLetter(brand): the same three, as A4 PDF letters
_brand.ts, _brands/     the gallery's brand contract and its nine sample brands, plus juniper, sherbet and halcyon
_test/                  the gallery's test: every design checked and rendered in every brand
_scripts/               preview, guardrails, and the script that draws the product images
_assets/products/       product images, drawn as SVG and rendered to PNG (draw-products.mjs)
_assets/illustrations/  product pictures (some animated GIFs), avatars and icons (draw-illustrations.mjs, make-gifs.py)
```

The shared scaffolding (`_brand.ts`, `_brands/`, `_companies/`, `_test/`, `_scripts/`, fonts and logos in `_assets/`)
is copied from the [hyper-elements repository](https://github.com/hyper-elements/hyper-elements/tree/main/templates)
(MIT, © Unlayer, Inc.; see `LICENSE.hyper-elements`), so these templates are checked exactly as gallery templates are.
I made small changes so it also runs on Windows (dynamic imports use `file://` URLs, paths use `/`) and skips root folders that don't exist.

## License

MIT