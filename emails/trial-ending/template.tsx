/**
 * Free trial ending: the email a subscription sends before a free trial turns into a paid plan, or simply ends. Two
 * kinds, worked out from whether there's a card on file:
 *
 * - a card is on file (`card` given): the trial converts. The email says the exact amount, the exact day and time of
 *   the first charge, the card it goes to, and how to cancel online before then. California's automatic-renewal law
 *   asks for this notice 3 to 21 days before a trial longer than 31 days ends; the template refuses one sent outside
 *   that window, and any notice sent less than 3 days before the charge.
 * - no card: the trial just ends. The email says what happens to their work and that nothing is charged.
 *
 * The progress bar, the days left, the price per year and the "what you did" figures all come from the data given:
 * the template counts the days itself, and shows usage only from the numbers it's handed.
 *
 * It's made from a brand (`trialEnding(brand)`), which sets its colors, fonts, logo and currency, and the domains its
 * links may go to.
 */
import { Button, Column, Divider, Email, Heading, Image, Link, Row, Span, Text, prop, token } from "@hyper-elements/react";
import { field, template } from "@hyper-elements/react/template";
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
/** Pressure phrases a trial reminder doesn't need. */
const CALM = "^(?![\\s\\S]*\\b([Dd]on't miss|[Ll]ast chance|[Aa]ct now|[Hh]urry|[Bb]efore it's too late)\\b)[\\s\\S]{2,120}$";

const fields = {
  customer: prop.text({ label: "First name", required: true, maxLength: 40 }),
  plan: prop.text({ label: "Plan", required: true, maxLength: 40, guidance: "The plan the trial converts to: Pro" }),
  billing: prop.choice(["monthly", "yearly"], { label: "Billed", required: true }),
  price: prop.number({ label: "Price", required: true, min: 0, max: MOST, guidance: "What the first charge is, per billing period, in the brand's currency, tax included if it's charged: 18" }),
  startedOn: prop.date({ label: "Trial started", required: true, guidance: "The first day of the trial, YYYY-MM-DD" }),
  endsOn: prop.date({ label: "Trial ends", required: true, guidance: "The day the trial ends and the first charge is taken, YYYY-MM-DD" }),
  chargeTime: prop.text({
    label: "Charge time",
    pattern: "^([01]\\d|2[0-3]):[0-5]\\d( [A-Z]{2,5})?$",
    default: "09:00 UTC",
    guidance: "When on that day the charge runs, 24-hour, with the time zone: 09:00 UTC",
  }),
  sentOn: prop.date({ label: "Email sent", required: true, guidance: "The day this email goes out, YYYY-MM-DD" }),
  card: prop.object(
    {
      network: prop.choice(["Visa", "Mastercard", "Amex", "Discover"], { label: "Network", required: true }),
      last4: prop.text({ label: "Last four", required: true, pattern: "^\\d{4}$" }),
    },
    { label: "Card on file", guidance: "The card the first charge goes to. Leave it out when there's none: the email then says the trial ends with no charge" },
  ),
  usage: prop.list(
    prop.object(
      {
        value: prop.number({ label: "Count", required: true, min: 0, max: 9999999 }),
        label: prop.text({ label: "What", required: true, maxLength: 28, pattern: CALM, guidance: "What was counted, plural: projects created" }),
      },
      { label: "Figure" },
    ),
    { label: "During the trial", min: 0, max: 3, guidance: "Up to three real counts from their account. Leave it empty rather than guess" },
  ),
  keeps: prop.text({
    label: "What happens without a plan",
    maxLength: 160,
    pattern: CALM,
    guidance: "Required when there's no card: what they keep after the trial, plainly. 'Your projects stay, read-only, for 90 days'",
  }),
  preview: field.image({ label: "Product picture", aspect: { min: 1.5, max: 2.2 }, minWidth: 600, accepts: ["gif", "png", "jpeg"], guidance: "Optional: a screenshot of the plan (a GIF can move)" }),
  cancelLink: prop.link({ label: "Cancel page", required: true, guidance: "The page that cancels the trial online, in one step" }),
  planLink: prop.link({ label: "Plan page", required: true, guidance: "Where they choose a plan or add a card" }),
};

export function trialEnding(brand: Brand) {
  const lang = brand.lang ?? "en";
  const money = (n: number) => new Intl.NumberFormat(lang, { style: "currency", currency: brand.currency }).format(n);
  const day = (t: number) => new Intl.DateTimeFormat(lang, { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" }).format(t);
  const short = (t: number) => new Intl.DateTimeFormat(lang, { month: "short", day: "numeric", timeZone: "UTC" }).format(t);
  const count = (n: number) => new Intl.NumberFormat(lang).format(n);
  const small = { fontSize: token("fontSizes.small"), color: token("colors.muted") } as const;
  const onBand = { color: token("colors.primaryForeground") } as const;

  return template({
    id: "emails.TrialEnding",
    version: "1.0.0",
    label: "Free trial ending",
    description:
      "The reminder before a free trial ends: the exact charge, day, time and card, a progress bar of the trial, real usage, and a one-step cancel link. Refuses a reminder sent too late",
    guidance:
      "Give the trial's dates, the price and the card on file (or none); the template counts the days and writes the rest. It refuses a reminder sent less than 3 days before the charge, or outside 3 to 21 days for a trial longer than 31 days.",
    root: "Email",
    fields,
    rules: {
      plugins: { lint: lint({ kind: "transactional" }) },
      require: { lint: ["preview-text", "link-text", "alt-text", "contrast", "text-size", "lang"], core: ["layout/overflow"] },
      links: { domains: [...brand.links.domains] },
    },
    example: {
      customer: "Riley",
      plan: "Pro",
      billing: "monthly",
      price: 18,
      startedOn: "2026-11-18",
      endsOn: "2026-12-02",
      sentOn: "2026-11-29",
      card: { network: "Visa", last4: "4242" },
      cancelLink: `${brand.links.site}/account/cancel`,
      planLink: `${brand.links.site}/account/plan`,
    },
    render: (v) => {
      const started = Date.parse(`${v.startedOn}T00:00:00Z`);
      const ends = Date.parse(`${v.endsOn}T00:00:00Z`);
      const sent = Date.parse(`${v.sentOn}T00:00:00Z`);
      const length = Math.round((ends - started) / DAY);
      const left = Math.round((ends - sent) / DAY);
      const converts = !!v.card;

      if (ends <= started) throw new Error(`endsOn (${v.endsOn}) isn't after startedOn (${v.startedOn})`);
      if (sent < started) throw new Error(`sentOn (${v.sentOn}) is before the trial started (${v.startedOn})`);
      if (left < 0) throw new Error(`the trial already ended on ${v.endsOn}: this reminder comes too late to be one`);
      if (converts && left < 3)
        throw new Error(`the first charge is ${left === 0 ? "today" : `${left} day${left === 1 ? "" : "s"} away`}: a reminder before a charge goes out at least 3 days ahead, so there's time to cancel`);
      if (converts && length > 31 && left > 21)
        throw new Error(`for a trial longer than 31 days, the reminder goes out 3 to 21 days before it ends (California's automatic-renewal law), and this one is ${left} days before`);
      if (!converts && !v.keeps) throw new Error(`keeps is required when there's no card: say what happens to their account when the trial ends`);

      const per = v.billing === "monthly" ? "month" : "year";
      const yearly = v.billing === "monthly" ? v.price * 12 : v.price;
      const used = length - left;
      const leftText = left === 0 ? "ends today" : left === 1 ? "ends tomorrow" : `ends in ${left} days`;
      const heading = converts ? `Your free trial ${leftText}` : `Your ${v.plan} trial ${leftText}`;
      const subject = converts
        ? `Your ${brand.name} trial ends ${short(ends)}: ${money(v.price)} will be charged`
        : `Your ${brand.name} trial ends ${short(ends)}, with no charge`;
      const preview = converts
        ? `On ${day(ends)} we'll charge ${money(v.price)} to your ${v.card!.network} •••• ${v.card!.last4}. Cancel online before then and you won't pay anything.`
        : `There's no card on your account, so nothing will be charged. Here's what happens next.`;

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
                <Text style={{ ...small, textAlign: "right" }}>{`${v.plan} trial · ${length} days`}</Text>
              </Column>
            </Row>

            <Column style={{ backgroundColor: token("colors.background"), borderRadius: token("radii.md"), border: { width: 1, style: "solid", color: token("colors.border") }, overflow: "hidden" }}>
              <Column style={{ backgroundColor: token("colors.primary"), padding: [token("spacing.xl"), token("spacing.lg")], gap: token("spacing.sm"), mobile: { padding: [token("spacing.lg"), token("spacing.md")] } }}>
                <Text style={{ ...onBand, fontSize: token("fontSizes.small"), fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase" }}>{converts ? "Trial reminder" : "Trial ending"}</Text>
                <Heading level={1} style={{ ...onBand, fontSize: 32, lineHeight: 1.15 }}>{heading}</Heading>
                <Column style={{ gap: token("spacing.xs"), padding: [token("spacing.sm"), 0, 0] }}>
                  <Row stackOnMobile={false} style={{ height: 8, borderRadius: 4, overflow: "hidden", backgroundColor: token("colors.primaryForeground") }}>
                    {used > 0 ? <Column style={{ flex: used, height: 8, backgroundColor: token("colors.primaryForeground") }} /> : null}
                    {left > 0 ? <Column style={{ flex: left, height: 8, backgroundColor: token("colors.primary"), border: { width: 2, style: "solid", color: token("colors.primaryForeground") } }} /> : null}
                  </Row>
                  <Row stackOnMobile={false} style={{ gap: token("spacing.md") }}>
                    <Column>
                      <Text field="startedOn" style={{ ...onBand, fontSize: token("fontSizes.small") }}>{`Started ${short(started)}`}</Text>
                    </Column>
                    <Column>
                      <Text field="endsOn" style={{ ...onBand, fontSize: token("fontSizes.small"), textAlign: "right" }}>{`Day ${used} of ${length} · ends ${short(ends)}`}</Text>
                    </Column>
                  </Row>
                </Column>
              </Column>

              <Column style={{ padding: token("spacing.lg"), gap: token("spacing.lg"), mobile: { padding: token("spacing.md") } }}>
                <Column style={{ gap: token("spacing.sm") }}>
                  <Text field="customer" style={{ fontWeight: 700 }}>{`Hi ${v.customer},`}</Text>
                  <Text>
                    {converts
                      ? `Your free trial of ${v.plan} ends on ${day(ends)}. Unless you cancel before then, your plan starts and we'll charge your card. Here is exactly what happens.`
                      : `Your free trial of ${v.plan} ends on ${day(ends)}. There's no card on your account, so nothing will be charged.`}
                  </Text>
                </Column>

                {converts ? (
                  <Column style={{ backgroundColor: token("colors.surface"), borderRadius: token("radii.md"), padding: token("spacing.lg"), gap: token("spacing.md"), mobile: { padding: token("spacing.md") } }}>
                    <Row stackOnMobile={false} style={{ gap: token("spacing.md"), alignItems: "end" }}>
                      <Column>
                        <Text style={small}>First charge</Text>
                        <Text field="price" style={{ fontSize: 40, fontWeight: 800, lineHeight: 1.05, letterSpacing: -1 }}>{money(v.price)}</Text>
                        <Text style={small}>{v.billing === "monthly" ? `then ${money(v.price)} every month (${money(yearly)} a year)` : `then ${money(v.price)} every year`}</Text>
                      </Column>
                      <Column>
                        <Text style={{ ...small, textAlign: "right" }}>Charged to</Text>
                        <Text field="card.last4" style={{ fontWeight: 700, textAlign: "right" }}>{`${v.card!.network} •••• ${v.card!.last4}`}</Text>
                      </Column>
                      <Column style={{ width: 56 }}>{icon("card", 56)}</Column>
                    </Row>
                    <Divider style={{ borderTop: { width: 1, style: "solid", color: token("colors.border") } }} />
                    <Row stackOnMobile={false} style={{ gap: token("spacing.md") }}>
                      <Column>
                        <Text style={small}>On</Text>
                        <Text field="endsOn" style={{ fontWeight: 700 }}>{day(ends)}</Text>
                      </Column>
                      <Column>
                        <Text style={{ ...small, textAlign: "right" }}>At</Text>
                        <Text field="chargeTime" style={{ fontWeight: 700, textAlign: "right" }}>{v.chargeTime}</Text>
                      </Column>
                    </Row>
                  </Column>
                ) : (
                  <Column style={{ backgroundColor: token("colors.surface"), borderRadius: token("radii.md"), padding: token("spacing.lg"), gap: token("spacing.xs"), mobile: { padding: token("spacing.md") } }}>
                    {titled("box", <Text style={{ fontWeight: 700 }}>{`After ${day(ends)}`}</Text>)}
                    <Text field="keeps">{v.keeps}</Text>
                    <Text style={small}>{`To keep ${v.plan}, choose a plan: ${money(v.price)} a ${per}.`}</Text>
                  </Column>
                )}

                {v.preview ? (
                  <Column style={{ gap: token("spacing.xs") }}>
                    <Image field="preview" src={v.preview} alt={`${v.plan} on ${brand.name}`} style={{ width: "100%", borderRadius: token("radii.md") }} />
                    <Text style={{ ...small, textAlign: "center" }}>{`What you get with ${v.plan}`}</Text>
                  </Column>
                ) : null}

                {v.usage.length ? (
                  <Column style={{ gap: token("spacing.sm") }}>
                    {titled("bolt", <Heading level={3}>{`Your ${used} days so far`}</Heading>)}
                    <Row style={{ gap: token("spacing.sm") }}>
                      {v.usage.map((u, i) => (
                        <Column key={i} style={{ gap: 2, padding: token("spacing.md"), borderRadius: token("radii.sm"), border: { width: 1, style: "solid", color: token("colors.border") } }}>
                          <Text field={`usage[${i}].value`} style={{ fontSize: 26, fontWeight: 800, lineHeight: 1.1, color: token("colors.primary") }}>{count(u.value)}</Text>
                          <Text field={`usage[${i}].label`} style={small}>{u.label}</Text>
                        </Column>
                      ))}
                    </Row>
                  </Column>
                ) : null}

                <Column style={{ gap: token("spacing.sm") }}>
                  {titled("calendar", <Heading level={3}>Your options</Heading>)}
                  {converts ? (
                    <>
                      {point("check", <Text>
                        <Span style={{ fontWeight: 700 }}>Keep {v.plan}. </Span>
                        {`Do nothing: your plan starts on ${day(ends)}.`}
                      </Text>)}
                      {point("trash", <Text>
                        <Span style={{ fontWeight: 700 }}>Cancel. </Span>
                        {`Cancel online in one step before ${v.chargeTime} on ${day(ends)} and you won't be charged anything.`}
                      </Text>)}
                      {point("calendar", <Text field="planLink">
                        <Span style={{ fontWeight: 700 }}>Switch. </Span>
                        <Link href={v.planLink}>Choose a different plan or billing period</Link>.
                      </Text>)}
                      <Button field="cancelLink" href={v.cancelLink} style={{ borderRadius: token("radii.sm"), padding: [token("spacing.sm"), token("spacing.xl")], fontWeight: 700, fontSize: 17, mobile: { width: "100%" } }}>
                        {"Manage or cancel my trial →"}
                      </Button>
                    </>
                  ) : (
                    <>
                      {point("check", <Text>
                        <Span style={{ fontWeight: 700 }}>Keep {v.plan}. </Span>
                        {`Choose a plan and add a card before ${day(ends)}, and nothing changes.`}
                      </Text>)}
                      {point("box", <Text field="cancelLink">
                        <Span style={{ fontWeight: 700 }}>Let it end. </Span>
                        {"You don't need to do anything. "}
                        <Link href={v.cancelLink}>Close your account instead</Link>.
                      </Text>)}
                      <Button field="planLink" href={v.planLink} style={{ borderRadius: token("radii.sm"), padding: [token("spacing.sm"), token("spacing.xl")], fontWeight: 700, fontSize: 17, mobile: { width: "100%" } }}>
                        {`Choose a plan →`}
                      </Button>
                    </>
                  )}
                </Column>
              </Column>
            </Column>

            <Column style={{ gap: token("spacing.xs"), alignItems: "center", textAlign: "center", padding: [token("spacing.sm"), token("spacing.md")] }}>
              <Text style={small}>
                {converts ? `You're getting this because your trial ends with a charge. ` : `You're getting this because your trial is ending. `}
                <Link href={brand.links.help}>Get help from {brand.name}</Link>
                {brand.support?.phone ? `, or call ${brand.support.phone}` : ""}.
              </Text>
              <Text style={small}>{[brand.legal?.entity ?? brand.name, brand.address].filter(Boolean).join(" · ")}</Text>
            </Column>
          </Column>
        </Email>
      );
    },
  });
}

export default trialEnding(brand);
