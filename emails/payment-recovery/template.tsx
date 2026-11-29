/**
 * Payment recovery (dunning): the email a subscription sends after a renewal charge fails, and again until it's fixed
 * or access pauses. A design doesn't pick which notice it is. It gives the dates (when the charge failed, when this
 * email goes out, the processor's retry schedule and the grace period) and the template works the rest out: whether
 * this is the first notice, a reminder or the final notice, which retries already happened, when the next one is and
 * the day access pauses. An agent filling it can't send a "final notice" a week early, promise a retry that won't come
 * or invent a deadline.
 *
 * The copy changes with why the charge failed, because the fix is different: an expired card or a bank asking the
 * customer to confirm (3-D Secure / SCA) won't succeed on a retry, so the email doesn't pretend it will; a short
 * balance often will, so the email says "you may not need to do anything". It never says "insufficient funds".
 *
 * It's made from a brand (`paymentRecovery(brand)`), which sets its colors, fonts, logo, currency and company details,
 * and the domains its links may go to (with its payment processor's, for the page that updates the card).
 */
import { Fragment } from "react";
import { Button, Column, Divider, Email, Heading, Image, Link, Row, Span, Text, prop, token } from "@hyper-elements/react";
import { template } from "@hyper-elements/react/template";
import type { ReactNode } from "react";
import { lint } from "@hyper-elements/lint";
import type { Brand } from "../../_brand";
import { brand } from "../../_brands/orbit";

const ART = "https://hyperelements.dev/generated/gallery/assets/illustrations/";
/** A colored icon tile, decorative (its meaning is in the text beside it). */
const icon = (name: string, size = 44) => <Image src={{ src: `${ART}icon-${name}.png`, width: 192, height: 192 }} alt="" style={{ width: size, borderRadius: Math.round(size / 4) }} />;
/** A heading or label with its icon tile beside it. */
const titled = (name: string, title: ReactNode, size = 44) => (
  <Row stackOnMobile={false} style={{ gap: token("spacing.sm"), alignItems: "center" }}>
    <Column style={{ width: size }}>{icon(name, size)}</Column>
    <Column>{title}</Column>
  </Row>
);
/** A line of text with a small icon tile before it. */
const point = (name: string, body: ReactNode, key?: number | string) => (
  <Row key={key} stackOnMobile={false} style={{ gap: token("spacing.sm"), alignItems: "center" }}>
    <Column style={{ width: 36 }}>{icon(name, 36)}</Column>
    <Column>{body}</Column>
  </Row>
);

/** The most an amount may be, in the brand's currency. */
const MOST = 999999;
const DAY = 86_400_000;

const fields = {
  status: prop.choice(["unpaid", "recovered"], {
    label: "Status",
    default: "unpaid",
    guidance: "Unpaid while the charge is still failing; recovered once a retry or a new card paid it, to close the loop",
  }),
  reason: prop.choice(["declined", "funds", "expired", "authentication"], {
    label: "Why it failed",
    required: true,
    guidance:
      "From the processor's decline code. declined: a generic decline (do_not_honor, generic_decline); funds: insufficient_funds; expired: expired_card; authentication: authentication_required (3-D Secure / SCA)",
  }),
  customer: prop.text({ label: "First name", required: true, maxLength: 40, guidance: "How the email greets them: Priya" }),
  plan: prop.text({ label: "Plan", required: true, maxLength: 40, guidance: "What the charge renews, as the customer knows it: Team plan, monthly" }),
  amount: prop.number({ label: "Amount", required: true, min: 0.5, max: MOST, guidance: "The renewal charge that failed, in the brand's currency: 49" }),
  card: prop.object(
    {
      network: prop.choice(["Visa", "Mastercard", "American Express", "Discover", "Card"], { label: "Network", required: true }),
      last4: prop.text({ label: "Last four digits", required: true, pattern: "^[0-9]{4}$" }),
      expires: prop.text({ label: "Expiry", pattern: "^(0[1-9]|1[0-2])/[0-9]{2}$", guidance: "MM/YY, shown only when the card expired: 11/26" }),
    },
    { label: "Card", required: true },
  ),
  failedOn: prop.date({ label: "Charge failed", required: true, guidance: "The day the renewal charge first failed, YYYY-MM-DD" }),
  sentOn: prop.date({ label: "Email sent", required: true, guidance: "The day this email goes out, YYYY-MM-DD: the template works out which notice it is from this" }),
  retries: prop.list(prop.number({ label: "Days after the failure", required: true, min: 1, max: 59 }), {
    label: "Retry schedule",
    min: 0,
    max: 6,
    guidance: "When the processor tries the card again, in days after the first failure, as its dunning settings say: 3, 5, 7. Leave it empty where it doesn't retry",
  }),
  graceDays: prop.number({ label: "Grace period", min: 1, max: 60, default: 14, guidance: "Days after the failure until access pauses: 14" }),
  keptDays: prop.number({ label: "Data kept", min: 0, max: 365, default: 30, guidance: "Days the account's data is kept once access pauses; 0 hides the line" }),
  updateLink: prop.link({ label: "Update payment page", required: true, guidance: "The page that updates the card or confirms the payment: on your site, or your payment processor's" }),
};

type Reason = "declined" | "funds" | "expired" | "authentication";

/** Whether retrying the same card can succeed on its own, by why it failed. */
const RETRY_HELPS: Record<Reason, boolean> = { declined: true, funds: true, expired: false, authentication: false };

export function paymentRecovery(brand: Brand) {
  const lang = brand.lang ?? "en";
  const money = (n: number) => new Intl.NumberFormat(lang, { style: "currency", currency: brand.currency }).format(n);
  /** A day with no year, so it reads the same any time: Dec 4. Dates are read as UTC, so a time zone never moves them. */
  const day = (t: number) => new Intl.DateTimeFormat(lang, { month: "short", day: "numeric", timeZone: "UTC" }).format(t);
  const small = { fontSize: token("fontSizes.small"), color: token("colors.muted") } as const;

  return template({
    id: "emails.PaymentRecovery",
    version: "1.0.0",
    label: "Payment recovery",
    description:
      "A failed renewal and what happens next: the notice it is, worked out from the dates, the card, the retries and the day access pauses, with words that fit why the charge failed",
    guidance:
      "Give the dates and the decline reason; never write the notice's wording yourself. The template decides first notice, reminder or final notice from sentOn, and refuses dates that don't add up.",
    root: "Email",
    fields,
    rules: {
      plugins: { lint: lint({ kind: "transactional" }) },
      require: { lint: ["preview-text", "link-text", "alt-text", "contrast", "text-size", "lang"], core: ["layout/overflow"] },
      links: { domains: [...brand.links.domains, ...(brand.links.payments ?? [])] },
    },
    example: {
      reason: "funds",
      customer: "Priya",
      plan: "Team plan, monthly",
      amount: 49,
      card: { network: "Visa", last4: "4242" },
      failedOn: "2026-12-01",
      sentOn: "2026-12-01",
      retries: [3, 5, 7],
      updateLink: `${brand.links.site}/billing/payment-method`,
    },
    render: (v) => {
      const reason = v.reason as Reason;
      const failed = Date.parse(`${v.failedOn}T00:00:00Z`);
      const sent = Date.parse(`${v.sentOn}T00:00:00Z`);
      const pauses = failed + v.graceDays * DAY;
      const retries = [...v.retries];

      // The dates have to add up, or the email would say something untrue. A thrown error is the check's
      // `template/render` diagnostic, with this message, so whoever filled it knows what to fix.
      if (sent < failed) throw new Error(`sentOn (${v.sentOn}) is before failedOn (${v.failedOn}): an email can't follow up on a charge that hasn't failed yet`);
      if (retries.some((d, i) => i > 0 && d <= retries[i - 1])) throw new Error(`retries (${retries.join(", ")}) must go up, one day after another`);
      if (retries.some((d) => d >= v.graceDays)) throw new Error(`a retry on day ${Math.max(...retries)} is on or after access pauses (day ${v.graceDays}): it would never run`);
      if (v.status === "unpaid" && sent >= pauses) throw new Error(`sentOn (${v.sentOn}) is on or after access paused (${day(pauses)}): send the "access paused" email, not a reminder`);
      if (reason === "expired" && !v.card.expires) throw new Error(`card.expires is required when the reason is "expired": the email names the month the card ran out`);

      const recovered = v.status === "recovered";
      const helps = RETRY_HELPS[reason];
      // Only retries that can still help are promised.
      const schedule = helps ? retries.map((d) => failed + d * DAY) : [];
      const done = schedule.filter((t) => t <= sent);
      const next = schedule.find((t) => t > sent);
      const daysLeft = Math.round((pauses - sent) / DAY);
      const notice = recovered ? "recovered" : sent === failed ? "first" : daysLeft <= 3 ? "final" : "reminder";

      const amount = money(v.amount);
      const card = `${v.card.network} ending ${v.card.last4}`;
      const action = reason === "authentication" ? "Confirm the payment" : reason === "expired" ? "Add your new card" : "Update your card";

      const heading = {
        first: reason === "authentication" ? "Your bank needs you to confirm a payment" : `Your ${brand.name} payment didn't go through`,
        reminder: `A reminder: your ${brand.name} payment is still due`,
        final: daysLeft === 1 ? `Your ${brand.name} access pauses tomorrow` : `Your ${brand.name} access pauses in ${daysLeft} days`,
        recovered: "You're all set: payment received",
      }[notice];

      const why: Record<Reason, string> = {
        declined: `Your bank declined the ${amount} renewal (${v.plan}) on your ${card}. Banks do this for many reasons, often a fraud check on a recurring charge. Updating the card, or calling the number on its back, usually fixes it.`,
        funds: `The ${amount} renewal (${v.plan}) on your ${card} didn't go through.${next ? ` We'll try again on ${day(next)}, so if the funds are there by then, you don't need to do anything.` : ""} You can also pay with another card now.`,
        expired: `The ${amount} renewal (${v.plan}) couldn't be charged: your ${card} expired in ${v.card.expires}. Trying it again won't work, so we've stopped retrying it. Add the card that replaced it and you're done.`,
        authentication: `Your bank asked you to confirm the ${amount} renewal (${v.plan}) on your ${card}. This is a security step (3-D Secure) some banks require, and it takes about a minute. We can't confirm it for you, so we won't retry until you do.`,
      };

      const intro = recovered
        ? `The ${amount} renewal (${v.plan}) went through on ${day(sent)}. There's nothing else to do, and nothing was interrupted.`
        : notice === "first"
          ? why[reason]
          : `${why[reason]}${notice === "final" ? ` If it isn't sorted by ${day(pauses)}, your access pauses.` : ""}`;

      const subject = {
        first: reason === "authentication" ? `Confirm your ${amount} payment to ${brand.name}` : `Your ${brand.name} payment didn't go through`,
        reminder: `Reminder: ${amount} for ${v.plan} is still due`,
        final: `Final notice: ${brand.name} access pauses ${day(pauses)}`,
        recovered: `Payment received: ${amount} for ${v.plan}`,
      }[notice];
      const preview = recovered
        ? `${amount} for ${v.plan} is paid. Thanks, ${v.customer}: nothing else to do.`
        : `${action} by ${day(pauses)} to keep ${v.plan}.${next ? ` Next retry: ${day(next)}.` : ""}`;

      // The timeline: what happened, and what will, in order.
      type Step = { at: number; label: string; done: boolean; strong?: boolean };
      const steps: Step[] = [
        { at: failed, label: `Charge of ${amount} failed`, done: true },
        ...schedule.map((t, i) => ({
          at: t,
          label: recovered && t <= sent ? "Retried" : t <= sent ? `Retry ${i + 1} didn't go through` : `We try the card again${t === next ? " (next)" : ""}`,
          done: t <= sent,
        })),
        ...(recovered
          ? [{ at: sent, label: `Paid: ${amount}`, done: true, strong: true }]
          : [{ at: pauses, label: `Access pauses (${v.plan})`, done: false, strong: true }]),
      ].sort((a, b) => a.at - b.at);


      // How much of the grace period is gone, for the bar in the header.
      const elapsed = Math.max(0, Math.min(v.graceDays, Math.round((sent - failed) / DAY)));
      const onBand = { color: token("colors.primaryForeground") } as const;
      const label = { fontSize: token("fontSizes.small"), fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase" } as const;
      const rule = { borderTop: { width: 1, style: "solid", color: token("colors.border") } } as const;

      return (
        <Email
          width={600}
          title={subject}
          previewText={preview}
          lang={lang}
          dir={brand.dir}
          theme={brand.theme}
          fonts={brand.fonts}
          style={{ backgroundColor: token("colors.surface"), color: token("colors.foreground"), fontSize: token("fontSizes.body"), lineHeight: token("lineHeights.body") }}
        >
          <Column style={{ padding: [token("spacing.lg"), token("spacing.md")], gap: token("spacing.md"), mobile: { padding: [token("spacing.md"), token("spacing.xs")] } }}>
            <Row stackOnMobile={false} style={{ alignItems: "center", gap: token("spacing.md"), padding: [0, token("spacing.xs")] }}>
              <Column>
                <Image src={{ src: brand.logo.src, width: brand.logo.width, height: brand.logo.height }} alt={brand.logo.alt} style={{ width: 132 }} />
              </Column>
              <Column>
                <Text style={{ ...small, textAlign: "right" }}>{{ first: "Billing", reminder: "Billing reminder", final: "Final notice", recovered: "Billing · resolved" }[notice]}</Text>
              </Column>
            </Row>

            <Column style={{ backgroundColor: token("colors.background"), borderRadius: token("radii.md"), border: { width: 1, style: "solid", color: token("colors.border") }, overflow: "hidden" }}>
              {/* The header band: the amount, and how much of the grace period is left. */}
              <Column style={{ backgroundColor: token("colors.primary"), padding: [token("spacing.xl"), token("spacing.lg")], gap: token("spacing.sm"), mobile: { padding: [token("spacing.lg"), token("spacing.md")] } }}>
                <Text style={{ ...label, ...onBand }}>{recovered ? "Payment received" : notice === "final" ? "Final notice" : "Payment failed"}</Text>
                <Heading level={1} style={{ ...onBand, fontSize: 30, lineHeight: 1.2 }}>{heading}</Heading>
                <Row stackOnMobile={false} style={{ gap: token("spacing.md"), alignItems: "end", padding: [token("spacing.sm"), 0, 0] }}>
                  <Column>
                    <Text field="amount" style={{ ...onBand, fontSize: 44, fontWeight: 800, lineHeight: 1.05, letterSpacing: -1 }}>{amount}</Text>
                    <Text field="plan" style={{ ...onBand, fontSize: token("fontSizes.small") }}>{v.plan}</Text>
                  </Column>
                  <Column>
                    <Text field="card.last4" style={{ ...onBand, textAlign: "right", fontWeight: 700 }}>{`${v.card.network} •••• ${v.card.last4}`}</Text>
                    {reason === "expired" && !recovered ? (
                      <Text field="card.expires" style={{ ...onBand, textAlign: "right", fontSize: token("fontSizes.small") }}>{`Expired ${v.card.expires}`}</Text>
                    ) : null}
                  </Column>
                </Row>
                {recovered ? null : (
                  <Column style={{ gap: token("spacing.xs"), padding: [token("spacing.sm"), 0, 0] }}>
                    <Row stackOnMobile={false} style={{ height: 8, borderRadius: 4, overflow: "hidden", backgroundColor: token("colors.primaryForeground") }}>
                      {elapsed > 0 ? <Column style={{ flex: elapsed, height: 8, backgroundColor: token("colors.primaryForeground") }} /> : null}
                      <Column style={{ flex: v.graceDays - elapsed, height: 8, backgroundColor: token("colors.primary"), border: { width: 2, style: "solid", color: token("colors.primaryForeground") } }} />
                    </Row>
                    <Text style={{ ...onBand, fontSize: token("fontSizes.small") }}>
                      {daysLeft === 1 ? `1 day left before access pauses on ${day(pauses)}` : `${daysLeft} of ${v.graceDays} days left before access pauses on ${day(pauses)}`}
                    </Text>
                  </Column>
                )}
              </Column>

              <Column style={{ padding: token("spacing.lg"), gap: token("spacing.lg"), mobile: { padding: token("spacing.md") } }}>
                <Column style={{ gap: token("spacing.sm") }}>
                  <Text field="customer" style={{ fontWeight: 700 }}>{`Hi ${v.customer},`}</Text>
                  <Text field="reason">{intro}</Text>
                </Column>

                {recovered || reason === "authentication" ? null : (
                  <Image src={{ src: `${ART}card-update.gif`, width: 1040, height: 520 }} alt="A billing page where a new card is entered and saved" style={{ width: "100%", borderRadius: token("radii.md") }} />
                )}

                {recovered ? null : (
                  <Column style={{ gap: token("spacing.sm") }}>
                    <Button
                      field="updateLink"
                      href={v.updateLink}
                      style={{ borderRadius: token("radii.sm"), padding: [token("spacing.sm"), token("spacing.xl")], fontWeight: 700, fontSize: 17, mobile: { width: "100%" } }}
                    >
                      {`${action} →`}
                    </Button>
                    {notice === "final" ? (
                      <Text style={small}>{`If you meant to cancel, you don't need to do anything: access simply pauses on ${day(pauses)}, and you won't be charged again.`}</Text>
                    ) : null}
                  </Column>
                )}

                <Column style={{ gap: token("spacing.sm") }}>
                  {titled(recovered ? "check" : "clock", <Text style={{ ...label, color: token("colors.muted") }}>{recovered ? "What happened" : "What happens next"}</Text>, 36)}
                  <Column style={{ border: { width: 1, style: "solid", color: token("colors.border") }, borderRadius: token("radii.sm") }}>
                    {steps.map((s, i) => (
                      <Fragment key={i}>
                        {i > 0 ? <Divider style={rule} /> : null}
                        <Row stackOnMobile={false} style={{ gap: token("spacing.sm"), alignItems: "center", padding: [token("spacing.sm"), token("spacing.md")] }}>
                          <Column style={{ width: 18 }}>
                            <Text style={{ fontSize: 14, lineHeight: 1, color: s.strong || s.done ? token("colors.primary") : token("colors.muted") }}>{s.strong ? "◆" : s.done ? "●" : "○"}</Text>
                          </Column>
                          <Column style={{ width: 64 }}>
                            <Text style={{ ...small, fontWeight: 700, color: s.done ? token("colors.muted") : token("colors.foreground") }}>{day(s.at)}</Text>
                          </Column>
                          <Column>
                            <Text style={{ fontWeight: s.strong ? 700 : 400, color: s.done && !s.strong ? token("colors.muted") : token("colors.foreground") }}>{s.label}</Text>
                          </Column>
                        </Row>
                      </Fragment>
                    ))}
                  </Column>
                  {!helps && !recovered ? (
                    <Text style={small}>{reason === "expired" ? "An expired card can't be charged, so there are no more automatic retries." : "Your bank has to hear from you first, so there are no automatic retries until you confirm."}</Text>
                  ) : null}
                </Column>

                {!recovered && (v.keptDays ?? 0) > 0 ? (
                  <Row stackOnMobile={false} style={{ gap: token("spacing.sm"), backgroundColor: token("colors.surface"), padding: token("spacing.md"), borderRadius: token("radii.sm") }}>
                    <Column style={{ width: 44 }}>{icon("lock")}</Column>
                    <Column>
                      <Text field="keptDays" style={{ fontSize: token("fontSizes.small") }}>
                        <Span style={{ fontWeight: 700 }}>{"Your data is safe. "}</Span>
                        {`Nothing is deleted when access pauses: we keep it for ${v.keptDays} days, and it's all there when you come back.`}
                      </Text>
                    </Column>
                  </Row>
                ) : null}
              </Column>
            </Column>

            <Column style={{ gap: token("spacing.xs"), alignItems: "center", textAlign: "center", padding: [token("spacing.sm"), token("spacing.md")] }}>
              <Text style={small}>
                {"Questions about billing? "}
                <Link href={brand.links.help}>Get help from {brand.name}</Link>
                {brand.support?.phone ? `, or call ${brand.support.phone}${brand.support.hours ? ` (${brand.support.hours})` : ""}` : ""}.
              </Text>
              {brand.legal || brand.address ? <Text style={small}>{[brand.legal?.entity ?? brand.name, brand.address].filter(Boolean).join(" · ")}</Text> : null}
            </Column>
          </Column>
        </Email>
      );
    },
  });
}

export default paymentRecovery(brand);
