/**
 * Review request: the email a shop sends after an order arrives, asking for an honest review. It's built so it can't
 * be used to gather only good reviews:
 *
 * - No gating. Every star, one to five, goes to the same public review form (the template adds the rating to the one
 *   `reviewLink` it's given). There's no field for a "tell us privately instead" route for unhappy customers. The FTC's
 *   Endorsement Guides and Google's review policy treat that kind of gating as deceptive.
 * - No paid praise. An incentive is optional; when there is one, the template says it's given for any honest review,
 *   good or bad, and refuses incentive or ask wording that hints at a rating. The FTC's Consumer Reviews rule
 *   (16 CFR 465.4) bans incentives that depend on what the review says.
 * - The right moment. It refuses to ask before the customer has had the product for `waitDays` (7 by default), or
 *   more than 90 days after delivery, when the order isn't fresh enough to review.
 *
 * It's a marketing email in law, so it requires an unsubscribe link and the brand's postal address. It's made from a
 * brand (`reviewRequest(brand)`), which sets its colors, fonts and logo, and the domains its links may go to.
 */
import { Button, Column, Email, Heading, Image, Link, Row, Text, prop, token } from "@hyper-elements/react";
import { field, template } from "@hyper-elements/react/template";
import type { ReactNode } from "react";
import { lint } from "@hyper-elements/lint";
import type { Brand } from "../../_brand";
import { brand } from "../../_brands/casa-albero";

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

const DAY = 86_400_000;
/** Words that tie a review, or a reward, to a rating. */
const NEUTRAL =
  "^(?![\\s\\S]*\\b(5|[Ff]ive)[- ]?[Ss]tars?\\b)(?![\\s\\S]*\\b([Pp]ositive|[Gg]ood|[Gg]reat|[Gg]lowing|[Ff]avou?rable) [Rr]eviews?\\b)(?![\\s\\S]*\\b[Ii]f you (loved|liked|enjoyed|are happy|were happy|'re happy)\\b)[\\s\\S]{2,200}$";

const fields = {
  customer: prop.text({ label: "First name", maxLength: 40, guidance: "Shown in the greeting when given. Leave it out when you don't know it" }),
  product: prop.object(
    {
      name: prop.text({ label: "Product", required: true, maxLength: 60 }),
      variant: prop.text({ label: "Variant", maxLength: 40, guidance: "As they ordered it: Terracotta, 350 ml" }),
      image: field.image({ label: "Photo", required: true, aspect: { min: 1, max: 1 }, minWidth: 320, accepts: ["png", "jpeg"] }),
    },
    { label: "What they bought", required: true },
  ),
  order: prop.text({ label: "Order number", required: true, maxLength: 24, guidance: "As the customer saw it: #10482" }),
  deliveredOn: prop.date({ label: "Delivered", required: true, guidance: "The day the carrier delivered it, YYYY-MM-DD" }),
  sentOn: prop.date({ label: "Email sent", required: true, guidance: "The day this email goes out, YYYY-MM-DD" }),
  waitDays: prop.number({ label: "Days to try it", min: 1, max: 60, default: 7, guidance: "How long they should have had it before being asked, in days" }),
  ask: prop.text({
    label: "A line of your own",
    maxLength: 200,
    pattern: NEUTRAL,
    guidance: "Optional. Why reviews matter to you, plainly. Nothing that hints at a rating ('if you loved it', '5 stars')",
  }),
  incentive: prop.text({
    label: "Thank-you",
    maxLength: 60,
    pattern: NEUTRAL,
    guidance: "Optional: what they get for a review, whatever it says: 'a $5 store credit'. The template adds 'for any honest review, good or bad'",
  }),
  reviewLink: prop.link({ label: "Review form", required: true, guidance: "The public review form for this product. Every star goes here, with ?rating=1 to 5 added" }),
  guidelinesLink: prop.link({ label: "Review guidelines", required: true, guidance: "The page that says which reviews you publish. It has to treat good and bad reviews alike" }),
};

export function reviewRequest(brand: Brand) {
  const lang = brand.lang ?? "en";
  const day = (t: number) => new Intl.DateTimeFormat(lang, { month: "long", day: "numeric", timeZone: "UTC" }).format(t);
  const small = { fontSize: token("fontSizes.small"), color: token("colors.muted") } as const;
  const onBand = { color: token("colors.primaryForeground") } as const;
  const rated = (link: string | { href: string }, n: number) => {
    const href = typeof link === "string" ? link : link.href;
    return `${href}${href.includes("?") ? "&" : "?"}rating=${n}`;
  };

  return template({
    id: "emails.ReviewRequest",
    version: "1.0.0",
    label: "Review request",
    description:
      "Asks for an honest product review after delivery: five stars that all lead to the same public form, no route that hides unhappy customers, and any thank-you given for any review",
    guidance:
      "Give the product, the order, the delivery date and the review form; the template writes the ask. It refuses to ask too soon or too late, and wording that hints at a rating.",
    root: "Email",
    fields,
    rules: {
      plugins: { lint: lint({ kind: "marketing" }) },
      require: { lint: ["unsubscribe", "preview-text", "link-text", "alt-text", "contrast", "text-size", "lang"], core: ["layout/overflow"] },
      links: { domains: [...brand.links.domains] },
    },
    example: {
      customer: "Sam",
      product: { name: "Stoneware mug", variant: "Terracotta, 350 ml", image: { src: "https://hyperelements.dev/generated/gallery/assets/products/mug.png", width: 640, height: 640 } },
      order: "#10482",
      deliveredOn: "2026-11-20",
      sentOn: "2026-11-29",
      reviewLink: `${brand.links.site}/reviews/new/stoneware-mug`,
      guidelinesLink: `${brand.links.site}/reviews/guidelines`,
    },
    render: (v) => {
      const delivered = Date.parse(`${v.deliveredOn}T00:00:00Z`);
      const sent = Date.parse(`${v.sentOn}T00:00:00Z`);
      const had = Math.round((sent - delivered) / DAY);

      if (had < 0) throw new Error(`sentOn (${v.sentOn}) is before the order was delivered (${v.deliveredOn}): nobody can review what they haven't got`);
      if (had < v.waitDays)
        throw new Error(`they've had it ${had} day${had === 1 ? "" : "s"}, and the template waits ${v.waitDays} days so the review is about using it: send it on ${new Date(delivered + v.waitDays * DAY).toISOString().slice(0, 10)} or later`);
      if (had > 90) throw new Error(`the order was delivered ${had} days ago: after 90 days, don't ask for a review of it`);

      const what = `${v.product.name}${v.product.variant ? `, ${v.product.variant}` : ""}`;
      const heading = `How is your ${v.product.name.toLowerCase()}?`;
      const subject = `${v.customer ? `${v.customer}, how` : "How"} is your ${v.product.name.toLowerCase()}? Tell us honestly`;
      const preview = `You've had it ${had} days. One to five stars, a line or two: every honest review helps the next person choose${v.incentive ? `, and you get ${v.incentive}` : ""}.`;

      const star = (n: number) => (
        <Column style={{ alignItems: "center", textAlign: "center", gap: 2 }}>
          <Link href={rated(v.reviewLink, n)} style={{ fontSize: 36, textDecoration: "none", color: token("colors.primary") }}>
            {"★"}
          </Link>
          <Text style={{ ...small, fontWeight: 700 }}>{String(n)}</Text>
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
                <Text field="order" style={{ ...small, textAlign: "right" }}>{`Order ${v.order}`}</Text>
              </Column>
            </Row>

            <Column style={{ backgroundColor: token("colors.background"), borderRadius: token("radii.md"), border: { width: 1, style: "solid", color: token("colors.border") }, overflow: "hidden" }}>
              <Column style={{ backgroundColor: token("colors.primary"), padding: [token("spacing.xl"), token("spacing.lg")], gap: token("spacing.sm"), alignItems: "center", textAlign: "center", mobile: { padding: [token("spacing.lg"), token("spacing.md")] } }}>
                <Text style={{ ...onBand, fontSize: token("fontSizes.small"), fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase" }}>{`Delivered ${day(delivered)}`}</Text>
                <Heading level={1} style={{ ...onBand, fontSize: 34, lineHeight: 1.15 }}>{heading}</Heading>
                <Text field="customer" style={onBand}>
                  {`${v.customer ? `Hi ${v.customer}, you` : "You"}'ve had it for ${had} days now. Would you tell other people what it's really like?`}
                </Text>
              </Column>

              <Column style={{ padding: token("spacing.lg"), gap: token("spacing.lg"), mobile: { padding: token("spacing.md") } }}>
                <Row stackOnMobile={false} style={{ gap: token("spacing.md"), alignItems: "center", padding: token("spacing.md"), borderRadius: token("radii.md"), backgroundColor: token("colors.surface") }}>
                  <Column style={{ width: 112 }}>
                    <Image field="product.image" src={v.product.image} alt={what} style={{ width: 112, borderRadius: token("radii.sm") }} />
                  </Column>
                  <Column style={{ gap: 2 }}>
                    <Text field="product.name" style={{ fontWeight: 700, fontSize: 18 }}>{v.product.name}</Text>
                    {v.product.variant ? <Text field="product.variant" style={small}>{v.product.variant}</Text> : null}
                    <Text style={small}>{`Order ${v.order} · delivered ${day(delivered)}`}</Text>
                  </Column>
                </Row>

                <Column style={{ gap: token("spacing.sm"), alignItems: "center", textAlign: "center" }}>
                  <Heading level={3}>Tap a star to start your review</Heading>
                  <Row stackOnMobile={false} style={{ gap: token("spacing.xs"), padding: [token("spacing.sm"), token("spacing.md")], borderRadius: token("radii.md"), border: { width: 1, style: "solid", color: token("colors.border") } }}>
                    {star(1)}
                    {star(2)}
                    {star(3)}
                    {star(4)}
                    {star(5)}
                  </Row>
                  <Text style={small}>Every star opens the same public review form. One star counts as much as five.</Text>
                </Column>

                <Column style={{ gap: token("spacing.sm") }}>
                  {v.ask ? <Text field="ask">{v.ask}</Text> : null}
                  {point("chat", <Text>
                    {"What worked, what didn't, and who you'd recommend it to. A line or two is plenty, and a photo helps."}
                  </Text>)}
                  {v.incentive ? (
                    <Column style={{ padding: token("spacing.md"), borderRadius: token("radii.sm"), border: { width: 1, style: "dashed", color: token("colors.primary") } }}>
                      {titled("gift", <Text field="incentive" style={{ fontWeight: 700 }}>{`As a thank-you: ${v.incentive}`}</Text>, 36)}
                      <Text style={small}>For any honest review, good or bad. It doesn't depend on your rating or what you write.</Text>
                    </Column>
                  ) : null}
                </Column>

                <Column style={{ alignItems: "center" }}>
                  <Button field="reviewLink" href={v.reviewLink} style={{ borderRadius: token("radii.sm"), padding: [token("spacing.sm"), token("spacing.xl")], fontWeight: 700, fontSize: 17, mobile: { width: "100%" } }}>
                    {"Write a review →"}
                  </Button>
                </Column>
              </Column>
            </Column>

            <Column style={{ gap: token("spacing.xs"), alignItems: "center", textAlign: "center", padding: [token("spacing.sm"), token("spacing.md")] }}>
              <Text field="guidelinesLink" style={small}>
                {"We publish every review that follows our "}
                <Link href={v.guidelinesLink}>review guidelines</Link>
                {", good or bad."}
              </Text>
              <Text style={small}>
                {"Don't want review requests? "}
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

export default reviewRequest(brand);
