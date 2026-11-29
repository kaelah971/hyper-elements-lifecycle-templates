/**
 * Shipping delay notice: the email a store sends when an order won't ship when it said it would. In the US, the FTC's
 * Mail, Internet or Telephone Order Merchandise Rule (16 CFR 435) says what it has to do: tell the customer before the
 * promised date passes, give a new date (or say it doesn't have one), and offer the choice to wait or to cancel for a
 * prompt, full refund. How much the store can assume depends on the new date:
 *
 * - **Up to 30 days late:** if the customer says nothing, they've agreed to wait. They can still cancel any time
 *   before it ships.
 * - **More than 30 days late, or no new date:** the store needs a "yes, I'll wait". Without one, the order is cancelled
 *   and refunded.
 *
 * The template works out which case it is from the dates, and writes the options to match. It refuses a notice sent
 * after the promised date, one with no cancel link, and one that needs the customer's consent but has no way to give
 * it. Where the order gave no date, the rule's 30 days from the order apply, and the template uses them.
 *
 * It's made from a brand (`shippingDelay(brand)`), which sets its colors, fonts, logo, currency and the domains its
 * links may go to. It isn't legal advice: it covers the rule's first delay notice, in the US.
 */
import { Button, Column, Divider, Email, Heading, Image, Link, Row, Span, Text, prop, token } from "@hyper-elements/react";
import { template } from "@hyper-elements/react/template";
import type { ReactNode } from "react";
import { lint } from "@hyper-elements/lint";
import type { Brand } from "../../_brand";
import { brand } from "../../_brands/pell-ashby";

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

const MOST = 999999;
const DAY = 86_400_000;
/** The rule's period when an order gave no date, and the delay a customer's silence can agree to. */
const RULE_DAYS = 30;

const fields = {
  customer: prop.text({ label: "First name", required: true, maxLength: 40 }),
  orderNumber: prop.text({ label: "Order number", required: true, pattern: "^[A-Za-z0-9#-]{3,20}$" }),
  orderedOn: prop.date({ label: "Ordered", required: true }),
  promisedBy: prop.date({
    label: "Promised to ship by",
    guidance: "The ship date the order page or confirmation gave, YYYY-MM-DD. Leave it out if none was given: the rule's 30 days from the order apply",
  }),
  newShipBy: prop.date({ label: "New ship date", guidance: "The new date you have a reasonable basis to ship by, YYYY-MM-DD. Leave it out if you don't know one" }),
  why: prop.text({ label: "Why", required: true, maxLength: 200, guidance: "What's holding it up, plainly: Our supplier's kiln failed, and the next firing is December 18." }),
  items: prop.list(
    prop.object(
      {
        name: prop.text({ label: "Item", required: true, maxLength: 60 }),
        quantity: prop.number({ label: "Quantity", min: 1, max: 99, default: 1 }),
      },
      { label: "Delayed item" },
    ),
    { label: "Delayed items", required: true, min: 1, max: 6 },
  ),
  paid: prop.number({ label: "Paid for them", required: true, min: 0, max: MOST, guidance: "What the customer paid for the delayed items, shipping included: the refund if they cancel" }),
  sentOn: prop.date({ label: "Email sent", required: true }),
  cancelLink: prop.link({ label: "Cancel page", required: true, guidance: "A page that cancels the delayed items and refunds them, in one step, at no cost" }),
  consentLink: prop.link({ label: "Agree to wait page", guidance: "A page that records the customer's 'yes, I'll wait'. Required when the delay is over 30 days or has no date" }),
};

export function shippingDelay(brand: Brand) {
  const lang = brand.lang ?? "en";
  const money = (n: number) => new Intl.NumberFormat(lang, { style: "currency", currency: brand.currency }).format(n);
  const day = (t: number) => new Intl.DateTimeFormat(lang, { month: "long", day: "numeric", timeZone: "UTC" }).format(t);
  const small = { fontSize: token("fontSizes.small"), color: token("colors.muted") } as const;
  const rule = { borderTop: { width: 1, style: "solid", color: token("colors.border") } } as const;
  const bold = { fontWeight: 700 } as const;

  return template({
    id: "emails.ShippingDelay",
    version: "1.0.0",
    label: "Shipping delay notice",
    description:
      "An order that won't ship on time: the promised and new dates, why, and the choice to wait or cancel for a full refund, worded by whether the customer's consent is needed",
    guidance:
      "Give the order's dates and what was paid; the template decides whether silence counts as agreeing to wait. Send it before the promised date passes.",
    root: "Email",
    fields,
    rules: {
      plugins: { lint: lint({ kind: "transactional" }) },
      require: { lint: ["preview-text", "link-text", "alt-text", "contrast", "text-size", "lang"], core: ["layout/overflow"] },
      links: { domains: [...brand.links.domains] },
    },
    example: {
      customer: "Robin",
      orderNumber: "PA-20418",
      orderedOn: "2026-11-20",
      promisedBy: "2026-12-04",
      newShipBy: "2026-12-18",
      why: "The kiln at our pottery failed, and the next firing is on December 15.",
      items: [{ name: "Speckled dinner plates, set of 4" }],
      paid: 96,
      sentOn: "2026-12-01",
      cancelLink: `${brand.links.site}/orders/PA-20418/cancel`,
    },
    render: (v) => {
      const at = (d: string) => Date.parse(`${d}T00:00:00Z`);
      const ordered = at(v.orderedOn);
      const sent = at(v.sentOn);
      const dated = !!v.promisedBy;
      const promised = v.promisedBy ? at(v.promisedBy) : ordered + RULE_DAYS * DAY;
      const next = v.newShipBy ? at(v.newShipBy) : undefined;

      if (promised < ordered) throw new Error(`promisedBy (${v.promisedBy}) is before orderedOn (${v.orderedOn})`);
      if (sent > promised)
        throw new Error(`this notice goes out ${day(sent)}, after the promised ship date (${day(promised)}): the rule asks for the delay notice before that date passes`);
      if (next !== undefined && next <= promised) throw new Error(`newShipBy (${v.newShipBy}) isn't after the promised date (${day(promised)}): that isn't a delay`);

      const late = next !== undefined ? Math.round((next - promised) / DAY) : undefined;
      const needsConsent = late === undefined || late > RULE_DAYS;
      const cancelBy = promised + RULE_DAYS * DAY;
      if (needsConsent && !v.consentLink)
        throw new Error(
          late === undefined
            ? `there's no new ship date, so the customer has to agree to wait: give consentLink, a page that records their "yes"`
            : `the new date is ${late} days after the promised one, more than ${RULE_DAYS}, so the customer has to agree to wait: give consentLink, a page that records their "yes"`,
        );

      const count = v.items.reduce((n, i) => n + (i.quantity ?? 1), 0);
      const what = v.items.length === 1 ? v.items[0].name : `${count} items`;
      const heading = next ? `Your order is delayed until ${day(next)}` : "Your order is delayed, and we don't have a new date yet";
      const subject = needsConsent ? `Action needed: order ${v.orderNumber} is delayed` : `Order ${v.orderNumber} is delayed to ${day(next!)}`;
      const preview = needsConsent
        ? `Tell us if you'll wait for ${what}, or cancel for a full ${money(v.paid)} refund.`
        : `${what} will ship by ${day(next!)} instead of ${day(promised)}. You can wait, or cancel for a full refund.`;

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
            <Row stackOnMobile={false} style={{ alignItems: "center", gap: token("spacing.md") }}>
              <Column>
                <Image src={{ src: brand.logo.src, width: brand.logo.width, height: brand.logo.height }} alt={brand.logo.alt} style={{ width: 140 }} />
              </Column>
              <Column>
                <Text field="orderNumber" style={{ ...small, textAlign: "right" }}>{`ORDER ${v.orderNumber.toUpperCase()}`}</Text>
              </Column>
            </Row>

            <Column style={{ backgroundColor: token("colors.background"), borderRadius: token("radii.md"), border: { width: 1, style: "solid", color: token("colors.border") }, overflow: "hidden" }}>
            <Column style={{ backgroundColor: token("colors.primary"), padding: [token("spacing.xl"), token("spacing.lg")], gap: token("spacing.sm"), mobile: { padding: [token("spacing.lg"), token("spacing.md")] } }}>
              <Text style={{ fontSize: token("fontSizes.small"), fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase", color: token("colors.primaryForeground") }}>{needsConsent ? "Action needed · shipping delay" : "Shipping delay"}</Text>
              <Heading level={1} style={{ color: token("colors.primaryForeground"), fontSize: 32, lineHeight: 1.15 }}>{heading}</Heading>
            </Column>
            <Column style={{ padding: token("spacing.lg"), gap: token("spacing.lg"), mobile: { padding: token("spacing.md") } }}>
            <Column style={{ gap: token("spacing.sm") }}>
              <Text field="customer">
                {`Hi ${v.customer}, we're sorry: we can't ship ${v.items.length === 1 ? `your ${v.items[0].name}` : "part of your order"} by ${day(promised)}${dated ? ", as we said we would" : ""}.`}
              </Text>
              <Text field="why">{v.why}</Text>
            </Column>

            <Image src={{ src: `${ART}delivery.gif`, width: 1040, height: 520 }} alt="A delivery van on its way, and a calendar page marked with a new date" style={{ width: "100%", borderRadius: token("radii.md") }} />

            <Column style={{ backgroundColor: token("colors.surface"), padding: token("spacing.lg"), gap: token("spacing.md"), borderRadius: token("radii.md"), mobile: { padding: token("spacing.md") } }}>
              <Row stackOnMobile={false} style={{ gap: token("spacing.md") }}>
                <Column style={{ gap: 2 }}>
                  <Text style={small}>Ordered</Text>
                  <Text field="orderedOn" style={bold}>{day(ordered)}</Text>
                </Column>
                <Column style={{ gap: 2 }}>
                  <Text style={small}>{dated ? "Promised by" : "Due by (30 days)"}</Text>
                  <Text field="promisedBy" style={{ ...bold, color: token("colors.muted"), textDecoration: "line-through" }}>{day(promised)}</Text>
                </Column>
                <Column style={{ gap: 2 }}>
                  <Text style={{ ...small, textAlign: "right" }}>New ship date</Text>
                  <Text field="newShipBy" style={{ ...bold, textAlign: "right", color: token("colors.primary") }}>{next ? day(next) : "Not known yet"}</Text>
                </Column>
              </Row>
              <Divider style={rule} />
              {v.items.map((item, i) => (
                <Row key={i} stackOnMobile={false} style={{ gap: token("spacing.md"), alignItems: "center" }}>
                  <Column style={{ width: 36 }}>{icon("box", 36)}</Column>
                  <Column>
                    <Text field={`items[${i}].name`}>{item.name}</Text>
                  </Column>
                  <Column style={{ width: 60 }}>
                    <Text field={`items[${i}].quantity`} style={{ ...small, textAlign: "right" }}>{`× ${item.quantity ?? 1}`}</Text>
                  </Column>
                </Row>
              ))}
            </Column>

            <Column style={{ gap: token("spacing.sm") }}>
              {titled("truck", <Heading level={2}>{needsConsent ? "Please choose: wait or cancel" : "You can wait, or cancel"}</Heading>)}
              {needsConsent ? (
                <>
                  <Text>
                    <Span style={bold}>{"To wait, tell us. "}</Span>
                    {next
                      ? `The new date is more than ${RULE_DAYS} days after the one we gave, so we'll only keep your order if you say yes.`
                      : "Without a new date, we'll only keep your order if you say yes."}
                  </Text>
                  <Text>
                    <Span style={bold}>{"If we don't hear from you, "}</Span>
                    {`we'll cancel the delayed items by ${day(cancelBy)} and refund the ${money(v.paid)} you paid for them, in full.`}
                  </Text>
                  <Row stackOnMobile style={{ gap: token("spacing.sm") }}>
                    <Button field="consentLink" href={v.consentLink!} style={{ borderRadius: token("radii.sm"), padding: [token("spacing.sm"), token("spacing.xl")], fontWeight: 700, fontSize: 17, mobile: { width: "100%" } }}>
                      Yes, I'll wait
                    </Button>
                    <Button
                      field="cancelLink"
                      href={v.cancelLink}
                      style={{
                        borderRadius: token("radii.sm"),
                        padding: [token("spacing.sm"), token("spacing.lg")],
                        fontWeight: 700,
                        backgroundColor: token("colors.background"),
                        color: token("colors.foreground"),
                        border: { width: 1, style: "solid", color: token("colors.border") },
                      }}
                    >
                      {`Cancel and refund ${money(v.paid)}`}
                    </Button>
                  </Row>
                </>
              ) : (
                <>
                  <Text>
                    <Span style={bold}>{"To wait, do nothing. "}</Span>
                    {`We'll ship by ${day(next!)} and email you the tracking.`}
                  </Text>
                  <Text>
                    <Span style={bold}>{"To cancel, "}</Span>
                    {`use the button below any time before it ships, and we'll refund the ${money(v.paid)} you paid for these items, in full.`}
                  </Text>
                  <Button field="cancelLink" href={v.cancelLink} style={{ borderRadius: token("radii.sm"), padding: [token("spacing.sm"), token("spacing.xl")], fontWeight: 700, fontSize: 17, mobile: { width: "100%" } }}>
                    {`Cancel and refund ${money(v.paid)}`}
                  </Button>
                </>
              )}
              {point("check", <Text style={small}>Cancelling costs nothing, and the refund goes back to how you paid. Anything else in your order isn't affected.</Text>)}
            </Column>

            </Column>
            </Column>

            <Column style={{ gap: token("spacing.xs"), alignItems: "center", textAlign: "center", padding: [token("spacing.sm"), token("spacing.md")] }}>
              <Text style={small}>
                {"Questions about your order? "}
                <Link href={brand.links.help}>Get help from {brand.name}</Link>
                {brand.support?.phone ? `, or call ${brand.support.phone}${brand.support.hours ? ` (${brand.support.hours})` : ""}` : ""}.
              </Text>
              <Text style={small}>{[brand.legal?.entity ?? brand.name, brand.address].filter(Boolean).join(" · ")}</Text>
            </Column>
          </Column>
        </Email>
      );
    },
  });
}

export default shippingDelay(brand);
