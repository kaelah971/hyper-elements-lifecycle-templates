/**
 * Win-back: the email to someone who cancelled, some weeks later. Most win-back emails are a guilt trip and a coupon.
 * This one answers the reason they left, with things that really changed since:
 *
 * - "What's new since you left" lists only what shipped after they cancelled and before this email (`shippedOn`
 *   between `cancelledOn` and `sentOn`), so a roadmap promise can't pose as news.
 * - If they left over a missing feature, the template requires an item marked `requested` and leads with it: "You
 *   asked for offline mode. It's here.", with its picture (a GIF can show it working).
 * - An offer says what it costs after it ends (`price`), and can't have ended already.
 * - Their saved work is mentioned only when `keptUntil` says how long it really stays.
 * - It doesn't go out sooner than 30 days after the cancellation, so it doesn't argue with the decision.
 *
 * It's a marketing email, so it requires an unsubscribe link. It's made from a brand (`winBack(brand)`).
 */
import { Button, Column, Email, Heading, Image, Link, Row, Text, prop, token } from "@hyper-elements/react";
import { field, template } from "@hyper-elements/react/template";
import { lint } from "@hyper-elements/lint";
import type { Brand } from "../../_brand";
import { brand } from "../../_brands/oyen";

const DAY = 86_400_000;
const ART = "https://hyperelements.dev/generated/gallery/assets/illustrations/";
const GUILT = "^(?![\\s\\S]*\\b([Ww]e'?re (so )?sad|[Hh]eartbroken|[Dd]on't leave us|[Ll]ast chance|[Ff]inal chance)\\b)[\\s\\S]{2,160}$";

const fields = {
  customer: prop.text({ label: "First name", required: true, maxLength: 40 }),
  plan: prop.text({ label: "Plan they had", required: true, maxLength: 40 }),
  cancelledOn: prop.date({ label: "Cancelled", required: true }),
  sentOn: prop.date({ label: "Email sent", required: true }),
  reason: prop.choice(["price", "missing-feature", "not-using", "other"], {
    label: "Why they left",
    default: "other",
    guidance: "From the cancellation survey: price, missing-feature, not-using, or other when you don't know",
  }),
  news: prop.list(
    prop.object(
      {
        title: prop.text({ label: "What", required: true, maxLength: 48, pattern: GUILT }),
        detail: prop.text({ label: "In a line or two", required: true, maxLength: 200, pattern: GUILT }),
        shippedOn: prop.date({ label: "Shipped", required: true, guidance: "The day it went live for everyone, YYYY-MM-DD" }),
        icon: field.image({ label: "Icon", required: true, aspect: { min: 1, max: 1 }, minWidth: 96, accepts: ["png", "jpeg"] }),
        picture: field.image({ label: "Picture", aspect: { min: 1.5, max: 2.2 }, minWidth: 600, accepts: ["gif", "png", "jpeg"], guidance: "Optional, shown for the first item: a screenshot, or a GIF of it working" }),
        requested: prop.boolean({ label: "They asked for it", default: false, guidance: "Mark the one that answers what they said was missing" }),
      },
      { label: "Item" },
    ),
    { label: "What's new since", required: true, min: 1, max: 3, guidance: "Up to three things that shipped after they cancelled" },
  ),
  price: prop.number({ label: "Price", required: true, min: 0, max: 99999, guidance: "The plan's regular price per month" }),
  offer: prop.object(
    {
      percent: prop.number({ label: "Percent off", required: true, min: 5, max: 75 }),
      months: prop.number({ label: "For months", required: true, min: 1, max: 12 }),
      code: prop.text({ label: "Code", required: true, pattern: "^[A-Z0-9]{4,16}$" }),
      endsOn: prop.date({ label: "Offer ends", required: true }),
    },
    { label: "Offer", guidance: "Optional. Leave it out to just tell them what's new" },
  ),
  keptUntil: prop.date({ label: "Their work kept until", guidance: "The day their saved data is deleted, if it's still kept. Leave it out if it's gone" }),
  restartLink: prop.link({ label: "Restart page", required: true }),
};

export function winBack(brand: Brand) {
  const lang = brand.lang ?? "en";
  const money = (n: number) => new Intl.NumberFormat(lang, { style: "currency", currency: brand.currency }).format(n);
  const day = (t: number) => new Intl.DateTimeFormat(lang, { month: "long", day: "numeric", timeZone: "UTC" }).format(t);
  const month = (t: number) => new Intl.DateTimeFormat(lang, { month: "long", timeZone: "UTC" }).format(t);
  const short = (t: number) => new Intl.DateTimeFormat(lang, { month: "short", day: "numeric", timeZone: "UTC" }).format(t);
  const at = (d: string) => Date.parse(`${d}T00:00:00Z`);
  const small = { fontSize: token("fontSizes.small"), color: token("colors.muted") } as const;
  const label = { fontSize: token("fontSizes.small"), fontWeight: 700, letterSpacing: 1.2, textTransform: "uppercase", color: token("colors.muted") } as const;
  const onBand = { color: token("colors.primaryForeground") } as const;

  return template({
    id: "emails.WinBack",
    version: "1.0.0",
    label: "Win-back",
    description: "To someone who cancelled: what really shipped since they left, led by what they asked for and shown in a picture, an honest offer, and how long their work is kept",
    guidance: "Give when they cancelled and why, what shipped since, and any offer; the template writes the email and refuses news from before they left.",
    root: "Email",
    fields,
    rules: {
      plugins: { lint: lint({ kind: "marketing" }) },
      require: { lint: ["unsubscribe", "preview-text", "link-text", "alt-text", "contrast", "text-size", "lang"], core: ["layout/overflow"] },
      links: { domains: [...brand.links.domains] },
    },
    example: {
      customer: "Sam",
      plan: "Pro",
      cancelledOn: "2026-09-12",
      sentOn: "2026-11-29",
      news: [{ title: "Offline mode", detail: "Work on a plane: everything syncs when you're back online.", shippedOn: "2026-10-20", icon: { src: `${ART}icon-phone.png`, width: 192, height: 192 } }],
      price: 12,
      restartLink: `${brand.links.site}/account/restart`,
    },
    render: (v) => {
      const cancelled = at(v.cancelledOn);
      const sent = at(v.sentOn);
      const gone = Math.round((sent - cancelled) / DAY);
      if (gone < 30) throw new Error(`they cancelled ${gone} days ago: wait at least 30 days before asking them back (from ${new Date(cancelled + 30 * DAY).toISOString().slice(0, 10)})`);
      v.news.forEach((n, i) => {
        if (at(n.shippedOn) <= cancelled) throw new Error(`news[${i}] (${n.title}) shipped on ${n.shippedOn}, before they cancelled: it isn't new since they left`);
        if (at(n.shippedOn) > sent) throw new Error(`news[${i}] (${n.title}) ships on ${n.shippedOn}, after this email: only list what's live now`);
      });
      const asked = v.news.find((n) => n.requested);
      if (v.reason === "missing-feature" && !asked) throw new Error(`they left over a missing feature: mark the item that answers it with requested: true, or don't send this yet`);
      if (v.offer && at(v.offer.endsOn) < sent) throw new Error(`the offer ended on ${v.offer.endsOn}, before this email`);
      if (v.keptUntil && at(v.keptUntil) <= sent) throw new Error(`keptUntil (${v.keptUntil}) has passed: their work is gone, so don't say it's waiting`);

      const months = Math.round(gone / 30.4);
      const since = months >= 2 ? `${months} months` : `${gone} days`;
      const order = asked ? [asked, ...v.news.filter((n) => n !== asked)] : v.news;
      const [lead, ...rest] = order;
      const li = v.news.indexOf(lead);
      const discounted = v.offer ? Math.round(v.price * (100 - v.offer.percent)) / 100 : v.price;
      const heading = asked ? `You asked for ${asked.title.toLowerCase()}. It's here.` : v.reason === "price" && v.offer ? `${v.offer.percent}% off, ${v.customer}, and what's new` : `What's new since you left, ${v.customer}`;
      const subject = asked ? `${v.customer}, ${asked.title.toLowerCase()} is here` : `What's new at ${brand.name} since you left`;
      const preview = `${v.news.length === 1 ? "One thing" : `${v.news.length} things`} shipped in the ${since} since you left${v.offer ? `, and ${v.offer.percent}% off for ${v.offer.months} month${v.offer.months === 1 ? "" : "s"} if you'd like to try again` : ""}.`;
      const why = {
        "missing-feature": `When you cancelled ${v.plan} in ${month(cancelled)}, you told us it was missing ${asked?.title.toLowerCase()}. We've built it, and it's live for everyone.`,
        price: `When you cancelled ${v.plan} in ${month(cancelled)}, you told us it cost too much. Here's what we've added since${v.offer ? ", and a lower price to try it again" : ""}.`,
        "not-using": `When you cancelled ${v.plan} in ${month(cancelled)}, you said you weren't using it much. Here's what's changed, in case it fits better now.`,
        other: `It's been ${since} since you cancelled ${v.plan}. Here's what we've shipped since then.`,
      }[v.reason];

      return (
        <Email width={600} title={subject} previewText={preview} lang={lang} dir={brand.dir} theme={brand.theme} fonts={brand.fonts}
          style={{ backgroundColor: token("colors.surface"), color: token("colors.foreground"), fontSize: token("fontSizes.body"), lineHeight: token("lineHeights.body") }}>
          <Column style={{ padding: [token("spacing.lg"), token("spacing.md")], gap: token("spacing.md"), mobile: { padding: [token("spacing.md"), token("spacing.xs")] } }}>
            <Row stackOnMobile={false} style={{ alignItems: "center", gap: token("spacing.md") }}>
              <Column>
                <Image src={{ src: brand.logo.src, width: brand.logo.width, height: brand.logo.height }} alt={brand.logo.alt} style={{ width: 140 }} />
              </Column>
              <Column>
                <Text style={{ ...small, textAlign: "right" }}>{`${v.plan} · ${since} away`}</Text>
              </Column>
            </Row>

            <Column style={{ backgroundColor: token("colors.background"), borderRadius: token("radii.md"), border: { width: 1, style: "solid", color: token("colors.border") }, overflow: "hidden" }}>
              <Column style={{ backgroundColor: token("colors.primary"), padding: [token("spacing.xl"), token("spacing.lg")], gap: token("spacing.sm"), mobile: { padding: [token("spacing.lg"), token("spacing.md")] } }}>
                <Text style={{ ...onBand, fontSize: token("fontSizes.small"), fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase" }}>{`New since ${day(cancelled)}`}</Text>
                <Heading level={1} style={{ ...onBand, fontSize: 32, lineHeight: 1.15 }}>{heading}</Heading>
              </Column>

              <Column style={{ padding: token("spacing.lg"), gap: token("spacing.lg"), mobile: { padding: token("spacing.md") } }}>
                <Column style={{ gap: token("spacing.sm") }}>
                  <Text field="customer" style={{ fontWeight: 700 }}>{`Hi ${v.customer},`}</Text>
                  <Text field="reason">{why}</Text>
                </Column>

                <Column style={{ gap: token("spacing.sm"), padding: token("spacing.md"), borderRadius: token("radii.md"), backgroundColor: token("colors.surface"), border: lead.requested ? { width: 2, style: "solid", color: token("colors.primary") } : undefined }}>
                  {lead.picture ? (
                    <Image field={`news[${li}].picture`} src={lead.picture} alt={`${lead.title} in ${brand.name}`} style={{ width: "100%", borderRadius: token("radii.sm") }} />
                  ) : null}
                  <Row stackOnMobile={false} style={{ gap: token("spacing.md"), alignItems: "center" }}>
                    <Column style={{ width: 56 }}>
                      <Image field={`news[${li}].icon`} src={lead.icon} alt="" style={{ width: 56, borderRadius: 14 }} />
                    </Column>
                    <Column style={{ gap: 2 }}>
                      <Heading level={2} style={{ fontSize: 22 }}>{lead.title}</Heading>
                      <Text field={`news[${li}].shippedOn`} style={small}>{`${lead.requested ? "You asked for this · " : ""}live since ${short(at(lead.shippedOn))}`}</Text>
                    </Column>
                  </Row>
                  <Text field={`news[${li}].detail`}>{lead.detail}</Text>
                </Column>

                {rest.length ? (
                  <Column style={{ gap: token("spacing.md") }}>
                    <Text style={label}>Also new</Text>
                    {rest.map((n) => {
                      const i = v.news.indexOf(n);
                      return (
                        <Row key={i} stackOnMobile={false} style={{ gap: token("spacing.md"), alignItems: "center" }}>
                          <Column style={{ width: 56 }}>
                            <Image field={`news[${i}].icon`} src={n.icon} alt="" style={{ width: 56, borderRadius: 14 }} />
                          </Column>
                          <Column style={{ gap: 2 }}>
                            <Text field={`news[${i}].title`} style={{ fontWeight: 700 }}>{n.title}</Text>
                            <Text field={`news[${i}].detail`} style={small}>{`${n.detail} Live since ${short(at(n.shippedOn))}.`}</Text>
                          </Column>
                        </Row>
                      );
                    })}
                  </Column>
                ) : null}

                {v.offer ? (
                  <Row stackOnMobile={false} style={{ backgroundColor: token("colors.primary"), borderRadius: token("radii.md"), padding: token("spacing.lg"), gap: token("spacing.md"), alignItems: "center", mobile: { padding: token("spacing.md") } }}>
                    <Column style={{ gap: 2 }}>
                      <Text field="offer.percent" style={{ ...onBand, fontSize: 40, fontWeight: 800, lineHeight: 1.05, letterSpacing: -1 }}>{`${v.offer.percent}% off`}</Text>
                      <Text field="offer.months" style={{ ...onBand, fontWeight: 700 }}>{`${money(discounted)} a month for ${v.offer.months} month${v.offer.months === 1 ? "" : "s"}`}</Text>
                      <Text style={{ ...onBand, fontSize: token("fontSizes.small") }}>{`then ${money(v.price)} a month. Cancel any time.`}</Text>
                    </Column>
                    <Column style={{ width: 170, alignItems: "center", textAlign: "center", gap: 4 }}>
                      <Column style={{ padding: [token("spacing.xs"), token("spacing.sm")], borderRadius: token("radii.sm"), border: { width: 2, style: "dashed", color: token("colors.primaryForeground") } }}>
                        <Text field="offer.code" style={{ ...onBand, fontWeight: 800, letterSpacing: 2 }}>{v.offer.code}</Text>
                      </Column>
                      <Text field="offer.endsOn" style={{ ...onBand, fontSize: token("fontSizes.small") }}>{`Use it by ${short(at(v.offer.endsOn))}`}</Text>
                    </Column>
                  </Row>
                ) : null}

                {v.keptUntil ? (
                  <Row stackOnMobile={false} style={{ gap: token("spacing.md"), alignItems: "center" }}>
                    <Column style={{ width: 56 }}>
                      <Image src={{ src: `${ART}icon-heart.png`, width: 192, height: 192 }} alt="" style={{ width: 56, borderRadius: 14 }} />
                    </Column>
                    <Column style={{ gap: 2 }}>
                      <Text style={{ fontWeight: 700 }}>Your work is still here</Text>
                      <Text field="keptUntil" style={small}>{`Your projects are kept, just as you left them, until ${day(at(v.keptUntil))}. Come back before then and pick up where you stopped.`}</Text>
                    </Column>
                  </Row>
                ) : null}

                <Column style={{ alignItems: "center", textAlign: "center", gap: token("spacing.xs") }}>
                  <Button field="restartLink" href={v.restartLink} style={{ borderRadius: token("radii.sm"), padding: [token("spacing.sm"), token("spacing.xl")], fontWeight: 700, fontSize: 18, mobile: { width: "100%" } }}>
                    {v.offer ? `Restart ${v.plan} for ${money(discounted)} →` : `Restart ${v.plan} →`}
                  </Button>
                  <Text style={small}>No pressure: if it's still not right for you, you don't need to do anything.</Text>
                </Column>
              </Column>
            </Column>

            <Column style={{ gap: token("spacing.xs"), alignItems: "center", textAlign: "center", padding: [token("spacing.sm"), token("spacing.md")] }}>
              <Text style={small}>
                {"Don't want emails like this? "}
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

export default winBack(brand);
