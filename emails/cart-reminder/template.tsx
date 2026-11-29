/**
 * Cart reminder and back-in-stock alert: the two emails a store sends about things a shopper already chose. One
 * template, two kinds: `cart` for a cart left behind, `restock` for an item someone asked to hear about.
 *
 * Every claim in it comes from data, never from copy, so an agent filling it can't make up urgency:
 * - "Only 3 left" shows only when a real stock count is given and it's at or under the brand's low-stock line. There
 *   is no field for urgency wording.
 * - An item that sold out since it was added is marked, and left out of the total, instead of being sold again.
 * - The total is added up by the template from the lines and the code, so it can't disagree with them.
 * - A discount code must name the day it ends, and that day can't be before the email goes out: an expired code is
 *   refused, not sent.
 * - A back-in-stock alert must be for something in stock: a count of 0 is refused.
 *
 * It's a marketing email in law (CAN-SPAM, GDPR/PECR): it requires an unsubscribe link, the brand's postal address
 * and says why the reader is getting it. It's made from a brand (`cartReminder(brand)`), which sets its colors, fonts,
 * logo, currency and the domains its links may go to.
 */
import { Fragment } from "react";
import { Button, Column, Divider, Email, Heading, Image, Link, Row, Text, prop, token } from "@hyper-elements/react";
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

const MOST = 99999;
const DAY = 86_400_000;

const fields = {
  kind: prop.choice(["cart", "restock"], {
    label: "Kind",
    default: "cart",
    guidance: "cart: a cart the shopper left; restock: an item they asked to hear about is back",
  }),
  customer: prop.text({ label: "First name", maxLength: 40, guidance: "Shown in the greeting when given: Sam. Leave it out when you don't know it" }),
  items: prop.list(
    prop.object(
      {
        image: field.image({ label: "Photo", required: true, aspect: { min: 1, max: 1 }, minWidth: 320, accepts: ["png", "jpeg"] }),
        name: prop.text({ label: "Product", required: true, maxLength: 60 }),
        variant: prop.text({ label: "Variant", maxLength: 40, guidance: "Size, color or scent, as the shopper chose it: Oat, 350 ml" }),
        price: prop.number({ label: "Price", required: true, min: 0, max: MOST, guidance: "One unit, in the brand's currency: 28" }),
        quantity: prop.number({ label: "Quantity", min: 1, max: 99, default: 1 }),
        stock: prop.number({
          label: "In stock",
          min: 0,
          max: MOST,
          guidance: "Units in stock now, from inventory. Leave it out if you don't know: the email then makes no claim about stock",
        }),
        link: prop.link({ label: "Product page", required: true }),
      },
      { label: "Item" },
    ),
    { label: "Items", required: true, min: 1, max: 4, guidance: "A cart's items, up to four; a restock alert has one" },
  ),
  discount: prop.object(
    {
      code: prop.text({ label: "Code", required: true, pattern: "^[A-Z0-9]{4,16}$", guidance: "Capitals and digits: COMEBACK10" }),
      percent: prop.number({ label: "Percent off", required: true, min: 5, max: 50 }),
      endsOn: prop.date({ label: "Ends", required: true, guidance: "The last day the code works, YYYY-MM-DD. It must be on or after sentOn" }),
    },
    { label: "Discount", guidance: "Only when there's a real code. Never offer one in the first reminder: shoppers learn to wait for it" },
  ),
  lowStock: prop.number({ label: "Low-stock line", min: 1, max: 20, default: 5, guidance: "At or under this many, the email says how many are left" }),
  sentOn: prop.date({ label: "Email sent", required: true, guidance: "The day this email goes out, YYYY-MM-DD" }),
  link: prop.link({ label: "Cart or product link", required: true, guidance: "Where the button goes: the restored cart, or the product page for a restock" }),
};

export function cartReminder(brand: Brand) {
  const lang = brand.lang ?? "en";
  const money = (n: number) => new Intl.NumberFormat(lang, { style: "currency", currency: brand.currency }).format(n);
  const day = (t: number) => new Intl.DateTimeFormat(lang, { month: "long", day: "numeric", timeZone: "UTC" }).format(t);
  const small = { fontSize: token("fontSizes.small"), color: token("colors.muted") } as const;
  const productLink = { color: token("colors.foreground"), textDecoration: "none", fontWeight: 700 } as const;

  return template({
    id: "emails.CartReminder",
    version: "1.0.0",
    label: "Cart reminder and back in stock",
    description:
      "A cart left behind, or an item back in stock: the items with their photos, stock shown only from real counts, the total added up, and an optional code that can't be sent expired",
    guidance:
      "Give inventory counts and prices from the store, never wording about scarcity. Send a cart reminder once or twice at most, and a restock alert once per request.",
    root: "Email",
    fields,
    rules: {
      plugins: { lint: lint({ kind: "marketing" }) },
      require: { lint: ["unsubscribe", "preview-text", "link-text", "alt-text", "contrast", "text-size", "lang"], core: ["layout/overflow"] },
      links: { domains: [...brand.links.domains] },
    },
    example: {
      customer: "Sam",
      items: [
        {
          image: { src: "https://hyperelements.dev/generated/gallery/assets/products/mug.png", width: 640, height: 640 },
          name: "Stoneware mug",
          variant: "Terracotta, 350 ml",
          price: 28,
          link: `${brand.links.site}/shop/stoneware-mug`,
        },
      ],
      sentOn: "2026-12-02",
      link: `${brand.links.site}/cart`,
    },
    render: (v) => {
      const sent = Date.parse(`${v.sentOn}T00:00:00Z`);
      const restock = v.kind === "restock";

      if (restock && v.items.length !== 1) throw new Error(`a restock alert is for one item, and has ${v.items.length}: send one alert per item`);
      if (restock && v.items[0].stock === 0) throw new Error(`"${v.items[0].name}" has a stock of 0: a back-in-stock alert can't be sent for something that isn't in stock`);
      if (v.discount) {
        const ends = Date.parse(`${v.discount.endsOn}T00:00:00Z`);
        if (ends < sent) throw new Error(`the code ${v.discount.code} ended ${v.discount.endsOn}, before this email goes out (${v.sentOn}): leave the discount out, or give a code that still works`);
      }

      const lines = v.items.map((item) => ({ ...item, quantity: item.quantity ?? 1, soldOut: item.stock === 0 }));
      const available = lines.filter((l) => !l.soldOut);
      if (!restock && !available.length) throw new Error("every item in the cart has sold out: there's nothing to come back for, so don't send the reminder");
      const subtotal = available.reduce((sum, l) => sum + l.price * l.quantity, 0);
      const off = v.discount ? Math.round(subtotal * v.discount.percent) / 100 : 0;
      const total = subtotal - off;
      const ends = v.discount ? Date.parse(`${v.discount.endsOn}T00:00:00Z`) : 0;
      const endsIn = v.discount ? Math.round((ends - sent) / DAY) : 0;
      const endsText = v.discount ? (endsIn === 0 ? "today" : endsIn === 1 ? "tomorrow" : `on ${day(ends)}`) : "";

      const first = lines[0];
      const hello = v.customer ? `${v.customer}, ` : "";
      const heading = restock ? `${first.name} is back` : v.discount ? `Your cart, now ${v.discount.percent}% off` : "You left something in your cart";
      const intro = restock
        ? `${hello ? `${v.customer}, you` : "You"} asked us to tell you when ${first.name}${first.variant ? ` (${first.variant})` : ""} was back in stock. It is, as of today.`
        : `${hello ? `${v.customer}, we` : "We"} saved your cart, just as you left it.${v.discount ? ` And here's ${v.discount.percent}% off it, until ${day(ends)}.` : ""}`;
      const subject = restock ? `Back in stock: ${first.name}` : v.discount ? `${v.discount.percent}% off what's in your cart` : `Still thinking about the ${first.name}?`;
      const preview = restock
        ? `${first.name} is back at ${brand.name}, ${money(first.price)}. You asked us to tell you.`
        : `${available.length === 1 ? first.name : `${available.length} items`} saved in your ${brand.name} cart: ${money(total)}${v.discount ? ` with ${v.discount.code}` : ""}.`;
      const cta = restock ? `Shop ${first.name}` : v.discount ? `Check out with ${v.discount.percent}% off` : "Return to your cart";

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
            <Column style={{ alignItems: "center", padding: [0, 0, token("spacing.xs")] }}>
              <Link href={brand.links.site}>
                <Image src={{ src: brand.logo.src, width: brand.logo.width, height: brand.logo.height }} alt={brand.logo.alt} style={{ width: 140 }} />
              </Link>
            </Column>

            <Column style={{ backgroundColor: token("colors.background"), borderRadius: token("radii.md"), border: { width: 1, style: "solid", color: token("colors.border") }, overflow: "hidden" }}>
            <Column style={{ backgroundColor: token("colors.primary"), padding: [token("spacing.xl"), token("spacing.lg")], gap: token("spacing.sm"), alignItems: "center", textAlign: "center", mobile: { padding: [token("spacing.lg"), token("spacing.md")] } }}>
              <Text style={{ fontSize: token("fontSizes.small"), fontWeight: 700, letterSpacing: 1.5, color: token("colors.primaryForeground") }}>{restock ? "BACK IN STOCK" : "SAVED FOR YOU"}</Text>
              <Heading level={1} style={{ color: token("colors.primaryForeground"), fontSize: 34, lineHeight: 1.15 }}>{heading}</Heading>
              <Text field="customer" style={{ color: token("colors.primaryForeground") }}>{intro}</Text>
            </Column>
            <Column style={{ padding: token("spacing.lg"), gap: token("spacing.lg"), mobile: { padding: token("spacing.md") } }}>

            {restock ? (
              <Column style={{ gap: token("spacing.md"), alignItems: "center", textAlign: "center" }}>
                <Link href={first.link}>
                  <Image field="items[0].image" src={first.image} alt={`${first.name}${first.variant ? `, ${first.variant}` : ""}`} style={{ width: 320, borderRadius: token("radii.md") }} />
                </Link>
                <Column style={{ gap: 2, alignItems: "center" }}>
                  <Text field="items[0].name" style={{ fontWeight: 700, fontSize: 20 }}>{first.name}</Text>
                  {first.variant ? <Text field="items[0].variant" style={small}>{first.variant}</Text> : null}
                  <Text field="items[0].price" style={{ fontWeight: 700 }}>{money(first.price)}</Text>
                </Column>
                {first.stock !== undefined && first.stock <= v.lowStock ? (
                  <Text field="items[0].stock" style={{ fontWeight: 700, color: token("colors.primary") }}>{`Only ${first.stock} left`}</Text>
                ) : null}
              </Column>
            ) : (
              <Column style={{ backgroundColor: token("colors.surface"), padding: token("spacing.lg"), gap: token("spacing.md"), borderRadius: token("radii.md"), mobile: { padding: token("spacing.md") } }}>
                {lines.map((l, i) => (
                  <Fragment key={i}>
                    {i > 0 ? <Divider style={{ borderTop: { width: 1, style: "solid", color: token("colors.border") } }} /> : null}
                    <Row stackOnMobile={false} style={{ gap: token("spacing.md"), alignItems: "center" }}>
                      <Column style={{ width: 96 }}>
                        <Link href={l.link}>
                          <Image field={`items[${i}].image`} src={l.image} alt={`${l.name}${l.variant ? `, ${l.variant}` : ""}`} style={{ width: 96, borderRadius: token("radii.sm") }} />
                        </Link>
                      </Column>
                      <Column style={{ gap: 2 }}>
                        <Text field={`items[${i}].name`}>
                          <Link href={l.link} style={productLink}>{l.name}</Link>
                        </Text>
                        <Text field={`items[${i}].variant`} style={small}>{[l.variant, l.quantity > 1 ? `Qty ${l.quantity}` : null].filter(Boolean).join(" · ") || " "}</Text>
                        {l.soldOut ? (
                          <Text field={`items[${i}].stock`} style={{ ...small, fontWeight: 700 }}>Sold out since you added it: not in the total</Text>
                        ) : l.stock !== undefined && l.stock <= v.lowStock ? (
                          <Text field={`items[${i}].stock`} style={{ ...small, fontWeight: 700, color: token("colors.foreground") }}>{`Only ${l.stock} left`}</Text>
                        ) : null}
                      </Column>
                      <Column style={{ width: 90 }}>
                        <Text field={`items[${i}].price`} style={{ textAlign: "right", fontWeight: 700, color: l.soldOut ? token("colors.muted") : token("colors.foreground"), textDecoration: l.soldOut ? "line-through" : "none" }}>
                          {money(l.price * l.quantity)}
                        </Text>
                      </Column>
                    </Row>
                  </Fragment>
                ))}
                <Divider style={{ borderTop: { width: 1, style: "solid", color: token("colors.border") } }} />
                {v.discount ? (
                  <>
                    <Row stackOnMobile={false} style={{ gap: token("spacing.md") }}>
                      <Column><Text style={small}>Subtotal</Text></Column>
                      <Column><Text style={{ ...small, textAlign: "right" }}>{money(subtotal)}</Text></Column>
                    </Row>
                    <Row stackOnMobile={false} style={{ gap: token("spacing.md") }}>
                      <Column><Text field="discount.code" style={small}>{`${v.discount.code} (${v.discount.percent}% off)`}</Text></Column>
                      <Column><Text style={{ ...small, textAlign: "right" }}>{`−${money(off)}`}</Text></Column>
                    </Row>
                  </>
                ) : null}
                <Row stackOnMobile={false} style={{ gap: token("spacing.md"), alignItems: "end" }}>
                  <Column><Text style={{ fontWeight: 700 }}>Total</Text></Column>
                  <Column><Text style={{ textAlign: "right", fontWeight: 700, fontSize: 22 }}>{money(total)}</Text></Column>
                </Row>
                <Text style={small}>Before shipping and tax, which are worked out at checkout.</Text>
              </Column>
            )}

            {v.discount ? (
              <Row stackOnMobile={false} style={{ gap: token("spacing.md"), alignItems: "center", backgroundColor: token("colors.primary"), padding: token("spacing.md"), borderRadius: token("radii.md") }}>
                <Column style={{ width: 56 }}>{icon("tag", 56)}</Column>
                <Column style={{ gap: 2 }}>
                  <Text field="discount.percent" style={{ color: token("colors.primaryForeground"), fontWeight: 800, fontSize: 24, lineHeight: 1.1 }}>{`${v.discount.percent}% off ${restock ? "it" : "your cart"}`}</Text>
                  <Text field="discount.endsOn" style={{ color: token("colors.primaryForeground"), fontSize: token("fontSizes.small") }}>{`With this code, until ${day(ends)}`}</Text>
                </Column>
                <Column style={{ width: 190, alignItems: "center", textAlign: "center", padding: [token("spacing.xs"), token("spacing.xs")], borderRadius: token("radii.sm"), border: { width: 2, style: "dashed", color: token("colors.primaryForeground") } }}>
                  <Text field="discount.code" style={{ color: token("colors.primaryForeground"), fontWeight: 800, letterSpacing: 1 }}>{v.discount.code}</Text>
                </Column>
              </Row>
            ) : null}

            <Column style={{ gap: token("spacing.sm"), alignItems: "center", textAlign: "center" }}>
              <Button field="link" href={v.link} style={{ borderRadius: token("radii.sm"), padding: [token("spacing.sm"), token("spacing.xl")], fontWeight: 700, fontSize: 17, mobile: { width: "100%" } }}>
                {`${cta} →`}
              </Button>
              {v.discount ? <Text field="discount.endsOn" style={small}>{`The code ${v.discount.code} ends ${endsText}.`}</Text> : null}
            </Column>
            </Column>
            </Column>

            <Column style={{ gap: token("spacing.xs"), alignItems: "center", textAlign: "center", padding: [token("spacing.sm"), token("spacing.md")] }}>
              <Text style={small}>
                {restock
                  ? `You're getting this one-time alert because you asked ${brand.name} to tell you when this item was back.`
                  : `You're getting this because you added these to your cart at ${brand.name}. We'll remind you at most twice.`}
              </Text>
              <Text style={small}>
                <Link href={brand.links.unsubscribe}>Unsubscribe</Link>
                {" · "}
                <Link href={brand.links.preferences}>Choose which emails you get</Link>
                {" · "}
                <Link href={brand.links.help}>Help</Link>
              </Text>
              <Text style={small}>{[brand.legal?.entity ?? brand.name, brand.address].filter(Boolean).join(" · ")}</Text>
            </Column>
          </Column>
        </Email>
      );
    },
  });
}

export default cartReminder(brand);
