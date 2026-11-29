/**
 * Year in review: a customer's year with a brand, as a playful email: an animated header, big stat bubbles, a
 * month-by-month bar chart drawn from table cells, their favourites with pictures, sticker badges, and where they
 * rank among customers.
 *
 * "Year in review" emails love a flattering number. Here every number comes from the customer's own data:
 * - the chart, the total, the busiest month and the average are worked out from twelve monthly counts (`visits`), and
 *   a month that hasn't happened yet when the email goes out has to be 0;
 * - favourites can't be counted more times than the total (`items`), and are listed in order;
 * - "top 2%" is worked out from a real rank (`rank.position` of `rank.of`) and only said when it's in the top half;
 *   otherwise the email just says the rank, or nothing.
 *
 * It's a marketing email, so it requires an unsubscribe link. It's made from a brand (`yearInReview(brand)`).
 */
import { Button, Column, Email, Heading, Image, Link, Row, Text, prop, token } from "@hyper-elements/react";
import { field, template } from "@hyper-elements/react/template";
import { lint } from "@hyper-elements/lint";
import type { Brand } from "../../_brand";
import { brand } from "../../_brands/sherbet";

const ART = "https://hyperelements.dev/generated/gallery/assets/illustrations/";

const fields = {
  customer: prop.text({ label: "First name", required: true, maxLength: 40 }),
  year: prop.number({ label: "Year", required: true, min: 2000, max: 2100 }),
  sentOn: prop.date({ label: "Sent", required: true }),
  visits: prop.list(prop.number({ label: "Count", required: true, min: 0, max: 100000 }), { label: "Each month", required: true, min: 12, max: 12, guidance: "Twelve counts, January to December: visits, orders, sessions" }),
  visitWord: prop.text({ label: "What a visit is", default: "visit", pattern: "^[a-z]{3,16}$", guidance: "Singular, lower case: visit, order, ride" }),
  items: prop.number({ label: "Items", required: true, min: 0, max: 10000000, guidance: "How many things they had in the year, in total" }),
  itemWord: prop.text({ label: "What an item is", default: "scoop", pattern: "^[a-z]{3,16}$", guidance: "Singular, lower case: scoop, book, coffee" }),
  favourites: prop.list(
    prop.object(
      {
        name: prop.text({ label: "Name", required: true, maxLength: 30 }),
        count: prop.number({ label: "Times", required: true, min: 1, max: 1000000 }),
        image: field.image({ label: "Picture", required: true, aspect: { min: 1, max: 1 }, minWidth: 160, accepts: ["png", "jpeg"] }),
      },
      { label: "Favourite" },
    ),
    { label: "Favourites", min: 0, max: 3, guidance: "Their top three, most first" },
  ),
  saved: prop.number({ label: "Saved", min: 0, max: 1000000, guidance: "Optional: what rewards or offers saved them, in the brand's currency" }),
  rank: prop.object(
    { position: prop.number({ label: "Rank", required: true, min: 1, max: 100000000 }), of: prop.number({ label: "Out of", required: true, min: 1, max: 100000000 }) },
    { label: "Rank", guidance: "Optional: where they rank by visits, among how many customers" },
  ),
  badges: prop.list(
    prop.object(
      {
        name: prop.text({ label: "Badge", required: true, maxLength: 24 }),
        why: prop.text({ label: "Earned for", required: true, maxLength: 60 }),
        image: field.image({ label: "Sticker", required: true, aspect: { min: 1, max: 1 }, minWidth: 120, accepts: ["png", "jpeg"] }),
      },
      { label: "Badge" },
    ),
    { label: "Badges", min: 0, max: 3 },
  ),
  header: field.image({ label: "Header picture", aspect: { min: 2, max: 3 }, minWidth: 600, accepts: ["gif", "png", "jpeg"], guidance: "Optional, at the top (a GIF can move)" }),
  link: prop.link({ label: "Their year, in full", required: true }),
};

export function yearInReview(brand: Brand) {
  const lang = brand.lang ?? "en";
  const n = (x: number) => new Intl.NumberFormat(lang).format(x);
  const money = (x: number) => new Intl.NumberFormat(lang, { style: "currency", currency: brand.currency, maximumFractionDigits: 0 }).format(x);
  const monthName = (i: number) => new Intl.DateTimeFormat(lang, { month: "long", timeZone: "UTC" }).format(Date.UTC(2000, i, 1));
  const initial = (i: number) => new Intl.DateTimeFormat(lang, { month: "narrow", timeZone: "UTC" }).format(Date.UTC(2000, i, 1));
  const small = { fontSize: token("fontSizes.small"), color: token("colors.muted") } as const;
  const caps = { fontSize: token("fontSizes.small"), fontWeight: 800, letterSpacing: 1.5, textTransform: "uppercase", color: token("colors.primary") } as const;
  const plural = (word: string, k: number) => (k === 1 ? word : `${word}s`);

  return template({
    id: "emails.YearInReview",
    version: "1.0.0",
    label: "Year in review",
    description: "A customer's year as a playful email: stat bubbles, a month-by-month chart, favourites with pictures, sticker badges and a real rank, every number worked out from their data",
    guidance: "Give twelve monthly counts, the total items, favourites and badges; the template works out the busiest month, averages and rank, and refuses a future month with activity.",
    root: "Email",
    fields,
    rules: {
      plugins: { lint: lint({ kind: "marketing" }) },
      require: { lint: ["unsubscribe", "preview-text", "link-text", "alt-text", "contrast", "text-size", "lang"], core: ["layout/overflow"] },
      links: { domains: [...brand.links.domains] },
    },
    example: {
      customer: "Sam",
      year: 2026,
      sentOn: "2026-12-15",
      visits: [1, 0, 2, 3, 4, 6, 9, 8, 4, 2, 1, 1],
      items: 58,
      favourites: [],
      badges: [],
      link: `${brand.links.site}/year`,
    },
    render: (v) => {
      const sent = Date.parse(`${v.sentOn}T00:00:00Z`);
      const sentYear = new Date(sent).getUTCFullYear();
      const sentMonth = new Date(sent).getUTCMonth();
      if (sentYear < v.year) throw new Error(`this review of ${v.year} goes out in ${sentYear}, before the year has happened`);
      if (sentYear === v.year && sentMonth < 11) throw new Error(`a review of ${v.year} goes out in December at the earliest, and this one is sent on ${v.sentOn}`);
      if (sentYear === v.year) v.visits.forEach((c, i) => {
        if (i > sentMonth && c > 0) throw new Error(`visits[${i}] (${monthName(i)}) is ${c}, but ${monthName(i)} ${v.year} hasn't happened when this goes out`);
      });
      const total = v.visits.reduce((s, c) => s + c, 0);
      if (total === 0) throw new Error(`every month is 0: there's no year to review`);
      v.favourites.forEach((f, i) => {
        if (f.count > v.items) throw new Error(`favourites[${i}] (${f.name}) is counted ${f.count} times, more than the ${v.items} ${plural(v.itemWord, v.items)} in total`);
        if (i > 0 && f.count > v.favourites[i - 1].count) throw new Error(`favourites[${i}] (${f.name}, ${f.count}) is more than favourites[${i - 1}] (${v.favourites[i - 1].count}): list them most first`);
      });
      if (v.rank && v.rank.position > v.rank.of) throw new Error(`rank.position (${v.rank.position}) is past rank.of (${v.rank.of})`);

      const top = Math.max(...v.visits);
      const busiest = v.visits.indexOf(top);
      const active = v.visits.filter((c) => c > 0).length;
      const percent = v.rank ? Math.max(1, Math.ceil((v.rank.position / v.rank.of) * 100)) : undefined;
      const rankText = v.rank ? (percent! <= 50 ? `top ${percent}%` : `#${n(v.rank.position)} of ${n(v.rank.of)}`) : undefined;
      const subject = `${v.customer}, your ${v.year} at ${brand.name}`;
      const preview = `${n(total)} ${plural(v.visitWord, total)}, ${n(v.items)} ${plural(v.itemWord, v.items)}${v.favourites[0] ? `, and a clear favourite: ${v.favourites[0].name}` : ""}. Here's your year.`;
      const bubble = (value: string, label: string, strong: boolean, bind?: string) => (
        <Column style={{ alignItems: "center", textAlign: "center", gap: 2, padding: [token("spacing.md"), token("spacing.xs")], borderRadius: token("radii.md"), backgroundColor: strong ? token("colors.primary") : token("colors.surface"), border: strong ? undefined : { width: 2, style: "dashed", color: token("colors.border") } }}>
          <Text field={bind} style={{ fontFamily: token("fonts.heading"), fontSize: 34, fontWeight: 700, lineHeight: 1.05, color: strong ? token("colors.primaryForeground") : token("colors.primary") }}>{value}</Text>
          <Text style={{ fontSize: token("fontSizes.small"), fontWeight: 700, color: strong ? token("colors.primaryForeground") : token("colors.muted") }}>{label}</Text>
        </Column>
      );

      return (
        <Email width={600} title={subject} previewText={preview} lang={lang} dir={brand.dir} theme={brand.theme} fonts={brand.fonts}
          style={{ backgroundColor: token("colors.surface"), color: token("colors.foreground"), fontSize: token("fontSizes.body"), lineHeight: token("lineHeights.body") }}>
          <Column style={{ padding: [token("spacing.lg"), token("spacing.md")], gap: token("spacing.md"), mobile: { padding: [token("spacing.md"), token("spacing.xs")] } }}>
            <Column style={{ alignItems: "center" }}>
              <Image src={{ src: brand.logo.src, width: brand.logo.width, height: brand.logo.height }} alt={brand.logo.alt} style={{ width: 150 }} />
            </Column>

            <Column style={{ backgroundColor: token("colors.background"), borderRadius: token("radii.md"), border: { width: 3, style: "solid", color: token("colors.primary") }, overflow: "hidden" }}>
              <Image field="header" src={v.header ?? { src: `${ART}cone.gif`, width: 1040, height: 400 }} alt="Ice cream scoops stacking on a cone under falling sprinkles" style={{ width: "100%" }} />

              <Column style={{ padding: token("spacing.lg"), gap: token("spacing.lg"), mobile: { padding: token("spacing.md") } }}>
                <Column style={{ gap: token("spacing.xs"), alignItems: "center", textAlign: "center" }}>
                  <Text style={caps}>{`Your ${v.year}, wrapped up`}</Text>
                  <Heading level={1} field="customer" style={{ fontSize: 40, lineHeight: 1.1 }}>{`What a year, ${v.customer}!`}</Heading>
                  <Text field="year">{`Here's your ${v.year} at ${brand.name}, counted from your own ${plural(v.visitWord, 2)}: no guesses, no rounding up.`}</Text>
                </Column>

                <Row stackOnMobile={false} style={{ gap: token("spacing.sm") }}>
                  {bubble(n(total), plural(v.visitWord, total), true, "visits")}
                  {bubble(n(v.items), plural(v.itemWord, v.items), false, "items")}
                  {v.saved ? bubble(money(v.saved), "saved", false, "saved") : bubble(String(active), active === 1 ? "month" : "months", false)}
                </Row>

                <Column style={{ gap: token("spacing.sm"), padding: token("spacing.md"), borderRadius: token("radii.md"), backgroundColor: token("colors.surface") }}>
                  <Text style={caps}>Month by month</Text>
                  <Row stackOnMobile={false} style={{ alignItems: "end", gap: 4, height: 120 }}>
                    {v.visits.map((c, i) => (
                      <Column key={i} style={{ alignItems: "center", gap: 2 }}>
                        {c ? <Text style={{ fontSize: 14, fontWeight: 800, color: i === busiest ? token("colors.primary") : token("colors.muted"), lineHeight: 1 }}>{String(c)}</Text> : null}
                        <Column style={{ width: 26, height: Math.max(4, Math.round((c / top) * 90)), borderRadius: 6, backgroundColor: i === busiest ? token("colors.primary") : token("colors.border") }} />
                      </Column>
                    ))}
                  </Row>
                  <Row stackOnMobile={false} style={{ gap: 4 }}>
                    {v.visits.map((_, i) => (
                      <Column key={i} style={{ alignItems: "center" }}>
                        <Text style={{ fontSize: 14, fontWeight: 700, color: token("colors.muted") }}>{initial(i)}</Text>
                      </Column>
                    ))}
                  </Row>
                  <Text field="visits">{`Your busiest month was ${monthName(busiest)}, with ${n(top)} ${plural(v.visitWord, top)}. That's ${(total / 12).toFixed(1)} a month on average.`}</Text>
                </Column>

                {v.favourites.length ? (
                  <Column style={{ gap: token("spacing.sm") }}>
                    <Heading level={2} style={{ fontSize: 26 }}>Your favourites</Heading>
                    {v.favourites.map((f, i) => (
                      <Row key={i} stackOnMobile={false} style={{ gap: token("spacing.md"), alignItems: "center", padding: token("spacing.sm"), borderRadius: token("radii.md"), border: i === 0 ? { width: 2, style: "solid", color: token("colors.primary") } : { width: 2, style: "dotted", color: token("colors.border") } }}>
                        <Column style={{ width: 28 }}>
                          <Text style={{ fontFamily: token("fonts.heading"), fontSize: 26, fontWeight: 700, color: token("colors.primary") }}>{String(i + 1)}</Text>
                        </Column>
                        <Column style={{ width: 72 }}>
                          <Image field={`favourites[${i}].image`} src={f.image} alt={f.name} style={{ width: 72, borderRadius: 18 }} />
                        </Column>
                        <Column style={{ gap: 4 }}>
                          <Text field={`favourites[${i}].name`} style={{ fontWeight: 800, fontSize: 18 }}>{f.name}</Text>
                          <Row stackOnMobile={false} style={{ height: 10, borderRadius: 5, overflow: "hidden", backgroundColor: token("colors.surface") }}>
                            <Column style={{ flex: f.count, height: 10, backgroundColor: token("colors.primary") }} />
                            {v.items - f.count > 0 ? <Column style={{ flex: v.items - f.count, height: 10 }} /> : null}
                          </Row>
                          <Text field={`favourites[${i}].count`} style={small}>{`${n(f.count)} of your ${n(v.items)} ${plural(v.itemWord, v.items)}`}</Text>
                        </Column>
                      </Row>
                    ))}
                  </Column>
                ) : null}

                {v.badges.length ? (
                  <Column style={{ gap: token("spacing.sm"), alignItems: "center", textAlign: "center" }}>
                    <Heading level={2} style={{ fontSize: 26 }}>{`Badges you earned`}</Heading>
                    <Row stackOnMobile={false} style={{ gap: token("spacing.sm") }}>
                      {v.badges.map((b, i) => (
                        <Column key={i} style={{ alignItems: "center", textAlign: "center", gap: 4 }}>
                          <Image field={`badges[${i}].image`} src={b.image} alt="" style={{ width: 96 }} />
                          <Text field={`badges[${i}].name`} style={{ fontWeight: 800 }}>{b.name}</Text>
                          <Text field={`badges[${i}].why`} style={small}>{b.why}</Text>
                        </Column>
                      ))}
                    </Row>
                  </Column>
                ) : null}

                {rankText ? (
                  <Column style={{ alignItems: "center", textAlign: "center", gap: 2, padding: token("spacing.md"), borderRadius: token("radii.md"), border: { width: 2, style: "dashed", color: token("colors.primary") } }}>
                    <Text field="rank.position" style={{ fontFamily: token("fonts.heading"), fontSize: 30, fontWeight: 700, color: token("colors.primary") }}>{percent! <= 50 ? `You're in our ${rankText}` : `You're ${rankText}`}</Text>
                    <Text style={small}>{`By ${plural(v.visitWord, 2)} in ${v.year}, out of ${n(v.rank!.of)} customers.`}</Text>
                  </Column>
                ) : null}

                <Column style={{ alignItems: "center", textAlign: "center", gap: token("spacing.xs") }}>
                  <Button field="link" href={v.link} style={{ borderRadius: token("radii.md"), padding: [token("spacing.sm"), token("spacing.xl")], fontWeight: 800, fontSize: 18, mobile: { width: "100%" } }}>
                    {`See your whole ${v.year} →`}
                  </Button>
                  <Text style={small}>{`Thanks for every ${v.itemWord}, ${v.customer}.`}</Text>
                </Column>
              </Column>
            </Column>

            <Column style={{ gap: token("spacing.xs"), alignItems: "center", textAlign: "center", padding: [token("spacing.sm"), token("spacing.md")] }}>
              <Text style={small}>
                {"Not into year-end emails? "}
                <Link href={brand.links.unsubscribe}>Unsubscribe</Link>
                {" or "}
                <Link href={brand.links.preferences}>choose your emails</Link>.
              </Text>
              <Text style={small}>{[brand.legal?.entity ?? brand.name, brand.address].filter(Boolean).join(" · ")}</Text>
            </Column>
          </Column>
        </Email>
      );
    },
  });
}

export default yearInReview(brand);
