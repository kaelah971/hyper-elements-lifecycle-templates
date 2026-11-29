/**
 * Price change and renewal notice: the email a subscription sends before it charges more, or before a yearly plan
 * renews on its own. Two kinds:
 *
 * - `increase`: the price goes up from a date. The template refuses a "price increase" that isn't one, and a notice
 *   sent with less warning than the brand's terms promise (`minNoticeDays`, 30 by default).
 * - `renewal`: a yearly plan is about to renew automatically. Automatic-renewal laws (California's, among others) ask
 *   for this reminder 15 to 45 days before a yearly renewal, so the template refuses one sent outside that window.
 *
 * Whatever the kind, the reader is told the old and the new price side by side, what the change costs them over a
 * year, the exact day it applies, and that they can cancel online in one step, with the link. Those parts are
 * locked: no design can leave the cancel link out or bury it. The template works the difference, the percentage and
 * the yearly cost out itself, so they can't be rounded in the company's favour.
 *
 * It's made from a brand (`priceChange(brand)`), which sets its colors, fonts, logo and currency, and the domains its
 * links may go to.
 */
import { Button, Column, Divider, Email, Heading, Image, Link, List, ListItem, Row, Span, Text, prop, token } from "@hyper-elements/react";
import { template } from "@hyper-elements/react/template";
import type { ReactNode } from "react";
import { lint } from "@hyper-elements/lint";
import type { Brand } from "../../_brand";
import { brand } from "../../_brands/keel";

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

const MOST = 99999;
const DAY = 86_400_000;
/** Phrases that dress a price rise up as a favour. The reason has to say why, plainly. */
const SPIN = "^(?![\\s\\S]*\\b(exciting|thrilled|delighted|happy to (announce|share)|great news|good news|small adjustment|minor adjustment)\\b)[\\s\\S]{10,240}$";

const fields = {
  kind: prop.choice(["increase", "renewal"], {
    label: "Kind",
    default: "increase",
    guidance: "increase: the price goes up from a date; renewal: a yearly plan is about to renew on its own (its price may change too)",
  }),
  customer: prop.text({ label: "First name", required: true, maxLength: 40 }),
  plan: prop.text({ label: "Plan", required: true, maxLength: 40, guidance: "The plan's name only, without the billing period: Team" }),
  billing: prop.choice(["monthly", "yearly"], { label: "Billed", required: true }),
  seats: prop.number({ label: "Seats", min: 1, max: 10000, default: 1, guidance: "How many seats the price is for: the prices below are per seat" }),
  currentPrice: prop.number({ label: "Current price", required: true, min: 0, max: MOST, guidance: "Per seat, per billing period, in the brand's currency: 12" }),
  newPrice: prop.number({ label: "New price", required: true, min: 0, max: MOST, guidance: "Per seat, per billing period, from the effective date. The same as the current price for a renewal with no change" }),
  reason: prop.text({
    label: "Why",
    pattern: SPIN,
    guidance: "One or two plain sentences on why the price changes, required for an increase. No 'exciting news': say what changed",
  }),
  included: prop.list(prop.text({ label: "Item", required: true, maxLength: 90 }), {
    label: "What's included",
    min: 0,
    max: 4,
    guidance: "What the plan gives them at the new price, up to four short lines. Only what they already have or get on the effective date",
  }),
  sentOn: prop.date({ label: "Email sent", required: true, guidance: "The day this email goes out, YYYY-MM-DD" }),
  effectiveOn: prop.date({ label: "Takes effect", required: true, guidance: "The first day of the new price, or the renewal date, YYYY-MM-DD" }),
  minNoticeDays: prop.number({ label: "Notice promised", min: 1, max: 90, default: 30, guidance: "The notice the brand's terms promise before a price increase, in days" }),
  cancelLink: prop.link({ label: "Cancel page", required: true, guidance: "The page that cancels online, in one step. Not a contact form" }),
  manageLink: prop.link({ label: "Change plan page", guidance: "Where they can switch plan or billing period, if they can" }),
};

export function priceChange(brand: Brand) {
  const lang = brand.lang ?? "en";
  const money = (n: number) => new Intl.NumberFormat(lang, { style: "currency", currency: brand.currency }).format(n);
  const day = (t: number) => new Intl.DateTimeFormat(lang, { month: "long", day: "numeric", timeZone: "UTC" }).format(t);
  const small = { fontSize: token("fontSizes.small"), color: token("colors.muted") } as const;
  const rule = { borderTop: { width: 1, style: "solid", color: token("colors.border") } } as const;

  return template({
    id: "emails.PriceChange",
    version: "1.0.0",
    label: "Price change and renewal notice",
    description:
      "A price increase or an automatic yearly renewal, told in time: the old and new price side by side, the yearly cost, the day it applies, and a one-step cancel link",
    guidance:
      "Give the prices, dates and plan; the template writes the comparison and the options. It refuses a notice sent later than the brand's terms or renewal laws allow.",
    root: "Email",
    fields,
    rules: {
      plugins: { lint: lint({ kind: "transactional" }) },
      require: { lint: ["preview-text", "link-text", "alt-text", "contrast", "text-size", "lang"], core: ["layout/overflow"] },
      links: { domains: [...brand.links.domains] },
    },
    example: {
      kind: "increase",
      customer: "Jordan",
      plan: "Team",
      billing: "monthly",
      currentPrice: 12,
      newPrice: 15,
      reason: "Hosting and support now cost us more per seat, and the plan has gained version history and SSO since its price was set.",
      sentOn: "2026-12-01",
      effectiveOn: "2027-01-15",
      cancelLink: `${brand.links.site}/account/cancel`,
    },
    render: (v) => {
      const sent = Date.parse(`${v.sentOn}T00:00:00Z`);
      const effective = Date.parse(`${v.effectiveOn}T00:00:00Z`);
      const notice = Math.round((effective - sent) / DAY);
      const increase = v.kind === "increase";
      const seats = v.seats ?? 1;

      if (effective <= sent) throw new Error(`effectiveOn (${v.effectiveOn}) isn't after sentOn (${v.sentOn}): a notice has to come before the change`);
      if (increase && v.newPrice <= v.currentPrice)
        throw new Error(`newPrice (${v.newPrice}) isn't more than currentPrice (${v.currentPrice}): this isn't a price increase. Use kind "renewal", or don't send it`);
      if (increase && !v.reason) throw new Error(`reason is required for a price increase: say why, in a sentence or two`);
      if (increase && notice < v.minNoticeDays)
        throw new Error(`the increase takes effect ${notice} days after this email, but the brand's terms promise ${v.minNoticeDays} days' notice: move effectiveOn to ${new Date(sent + v.minNoticeDays * DAY).toISOString().slice(0, 10)} or later`);
      if (!increase && v.billing !== "yearly") throw new Error(`a renewal notice is for a yearly plan: a monthly plan's renewal doesn't need one`);
      if (!increase && (notice < 15 || notice > 45))
        throw new Error(`a yearly renewal reminder goes out 15 to 45 days before the renewal (automatic-renewal laws such as California's), and this one is ${notice} days before`);

      const per = v.billing === "monthly" ? "month" : "year";
      const periodsPerYear = v.billing === "monthly" ? 12 : 1;
      const changed = v.newPrice !== v.currentPrice;
      const before = v.currentPrice * seats;
      const after = v.newPrice * seats;
      const diff = after - before;
      const pct = before > 0 ? Math.round((diff / before) * 1000) / 10 : 0;
      const yearly = diff * periodsPerYear;
      const seatsText = seats > 1 ? ` for ${seats} seats` : "";

      const heading = increase
        ? `Your ${v.plan} price changes on ${day(effective)}`
        : `Your ${v.plan} plan renews on ${day(effective)}`;
      const subject = increase
        ? `${brand.name} ${v.plan}: new price from ${day(effective)}`
        : `Your ${brand.name} ${v.plan} plan renews on ${day(effective)} for ${money(after)}`;
      const preview = increase
        ? `${money(before)} → ${money(after)} a ${per}${seatsText}, from ${day(effective)}. You can keep, change or cancel your plan.`
        : `${money(after)} on ${day(effective)}${changed ? ` (was ${money(before)})` : ""}. Nothing to do to keep it; cancel online before then to stop it.`;
      const intro = increase
        ? `Hi ${v.customer}, from ${day(effective)}, ${v.plan} costs ${money(v.newPrice)} a ${per} per seat, up from ${money(v.currentPrice)}. We're telling you ${notice} days ahead so you have time to decide.`
        : `Hi ${v.customer}, your yearly ${v.plan} plan renews automatically on ${day(effective)}, and we'll charge ${money(after)}${seatsText} to the card on file${changed ? `, which is ${diff > 0 ? "more" : "less"} than last year` : ""}.`;

      const cell = (label: string, value: string, strong: boolean, field?: string) => (
        <Column style={{ gap: 2, alignItems: "center", textAlign: "center" }}>
          <Text style={small}>{label}</Text>
          <Text field={field} style={{ fontSize: strong ? 30 : 22, fontWeight: 700, lineHeight: 1.15, color: strong ? token("colors.foreground") : token("colors.muted"), textDecoration: strong || !changed ? "none" : "line-through" }}>
            {value}
          </Text>
          <Text style={small}>{`per ${per}${seatsText}`}</Text>
        </Column>
      );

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
                <Text style={{ ...small, textAlign: "right" }}>{`${v.plan} plan · billed ${v.billing}`}</Text>
              </Column>
            </Row>

            <Column style={{ backgroundColor: token("colors.background"), borderRadius: token("radii.md"), border: { width: 1, style: "solid", color: token("colors.border") }, overflow: "hidden" }}>
            <Column style={{ backgroundColor: token("colors.primary"), padding: [token("spacing.xl"), token("spacing.lg")], gap: token("spacing.sm"), mobile: { padding: [token("spacing.lg"), token("spacing.md")] } }}>
              <Text style={{ fontSize: token("fontSizes.small"), fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase", color: token("colors.primaryForeground") }}>{increase ? "Price change" : "Renewal reminder"}</Text>
              <Heading level={1} style={{ color: token("colors.primaryForeground"), fontSize: 32, lineHeight: 1.15 }}>{heading}</Heading>
            </Column>
            <Column style={{ padding: token("spacing.lg"), gap: token("spacing.lg"), mobile: { padding: token("spacing.md") } }}>
            <Column style={{ gap: token("spacing.sm") }}>
              <Text field="customer">{intro}</Text>
              {v.reason ? <Text field="reason">{v.reason}</Text> : null}
            </Column>

            <Column style={{ backgroundColor: token("colors.surface"), padding: token("spacing.lg"), gap: token("spacing.md"), borderRadius: token("radii.md"), mobile: { padding: token("spacing.md") } }}>
              <Row stackOnMobile={false} style={{ gap: token("spacing.md"), alignItems: "center" }}>
                {changed ? cell(increase ? "Now" : "Last year", money(before), false, "currentPrice") : null}
                {changed ? (
                  <Column style={{ width: 32, alignItems: "center" }}>
                    <Text style={{ fontSize: 22, color: token("colors.muted") }}>→</Text>
                  </Column>
                ) : null}
                {cell(`${increase ? "From" : "On"} ${day(effective)}`, money(after), true, "newPrice")}
              </Row>
              <Divider style={rule} />
              {changed ? (
                <Row stackOnMobile={false} style={{ gap: token("spacing.md") }}>
                  <Column>
                    <Text style={small}>{diff > 0 ? "Difference" : "You save"}</Text>
                    <Text style={{ fontWeight: 700 }}>{`${diff > 0 ? "+" : "−"}${money(Math.abs(diff))} a ${per} (${diff > 0 ? "+" : "−"}${Math.abs(pct)}%)`}</Text>
                  </Column>
                  <Column>
                    <Text style={{ ...small, textAlign: "right" }}>Over a year</Text>
                    <Text style={{ fontWeight: 700, textAlign: "right" }}>{`${diff > 0 ? "+" : "−"}${money(Math.abs(yearly))}`}</Text>
                  </Column>
                </Row>
              ) : (
                <Text style={small}>{`The price is the same as last year: ${money(after)}${seatsText}.`}</Text>
              )}
              <Row stackOnMobile={false} style={{ gap: token("spacing.md") }}>
                <Column>
                  <Text style={small}>{increase ? "Takes effect" : "Renews and charges"}</Text>
                  <Text field="effectiveOn" style={{ fontWeight: 700 }}>{day(effective)}</Text>
                </Column>
                <Column>
                  <Text style={{ ...small, textAlign: "right" }}>Notice given</Text>
                  <Text style={{ fontWeight: 700, textAlign: "right" }}>{`${notice} days`}</Text>
                </Column>
              </Row>
            </Column>

            {v.included.length ? (
              <Column style={{ gap: token("spacing.xs") }}>
                {titled("star", <Heading level={3}>{`What ${v.plan} includes`}</Heading>)}
                <List>
                  {v.included.map((item, i) => (
                    <ListItem key={i} field={`included[${i}]`}>{item}</ListItem>
                  ))}
                </List>
              </Column>
            ) : null}

            <Column style={{ gap: token("spacing.sm") }}>
              {titled("tag", <Heading level={3}>Your options</Heading>)}
              {point("check", <Text>
                <Span style={{ fontWeight: 700 }}>{increase ? "Keep your plan. " : "Keep it. "}</Span>
                {increase ? `You don't need to do anything: the new price applies from ${day(effective)}.` : `You don't need to do anything: it renews on ${day(effective)}.`}
              </Text>)}
              {v.manageLink ? (
                point("calendar", <Text field="manageLink">
                  <Span style={{ fontWeight: 700 }}>Change it. </Span>
                  <Link href={v.manageLink}>Switch plan or billing period</Link>
                  {` before ${day(effective)}.`}
                </Text>)
              ) : null}
              {point("trash", <Text>
                <Span style={{ fontWeight: 700 }}>Cancel. </Span>
                {`You can cancel online in one step, any time before ${day(effective)}, and you won't be charged ${increase ? "the new price" : "for the renewal"}.`}
              </Text>)}
              <Button field="cancelLink" href={v.cancelLink} style={{ borderRadius: token("radii.sm"), padding: [token("spacing.sm"), token("spacing.xl")], fontWeight: 700, fontSize: 17, mobile: { width: "100%" } }}>
                {increase ? "Review or cancel my plan" : "Manage or cancel my renewal"}
              </Button>
            </Column>

            </Column>
            </Column>

            <Column style={{ gap: token("spacing.xs"), alignItems: "center", textAlign: "center", padding: [token("spacing.sm"), token("spacing.md")] }}>
              <Text style={small}>
                {"Questions? "}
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

export default priceChange(brand);
