/**
 * Waitlist: the emails someone on a launch waitlist gets. Three kinds:
 *
 * - `joined`: you're in line, at this spot.
 * - `moved`: you moved up, and by how much.
 * - `ready`: your spot came up; here's your way in, held until a set time.
 *
 * Waitlists are full of invented numbers ("you're #3!", "only 50 spots left", "a few days"). Here every number comes
 * from data, and the template works out the rest:
 *
 * - The spot, how many are ahead and behind, and the bar showing where they stand come from `position` and `total`,
 *   and a position outside the list is refused.
 * - A wait estimate, and the week their turn should come, are shown only when `invitesPerWeek` (the real rate) is
 *   given, and are worked out from it.
 * - The referral offer says exactly how many spots a friend moves them up (`referral.spots`), and what their friends
 *   have done so far.
 * - A `ready` email holds the spot for 24 hours to 7 days (`holdHours`), and says until when.
 *
 * A picture of the product (`preview`, which can be an animated GIF) and up to three features with icons sit between
 * the paragraphs. It's made from a brand (`waitlist(brand)`).
 */
import { Fragment } from "react";
import { Button, Column, Divider, Email, Heading, Image, Link, Row, Text, prop, token } from "@hyper-elements/react";
import { field, template } from "@hyper-elements/react/template";
import { lint } from "@hyper-elements/lint";
import type { Brand } from "../../_brand";
import { brand } from "../../_brands/keel";

const DAY = 86_400_000;
const HOUR = 3_600_000;
const ART = "https://hyperelements.dev/generated/gallery/assets/illustrations/";

const fields = {
  kind: prop.choice(["joined", "moved", "ready"], { label: "Kind", default: "joined" }),
  customer: prop.text({ label: "First name", maxLength: 40, guidance: "Leave it out when you don't know it" }),
  product: prop.text({ label: "What they're waiting for", required: true, maxLength: 40, guidance: "The product or feature: Keel Studio" }),
  position: prop.number({ label: "Spot", required: true, min: 1, max: 10000000, guidance: "Their place in line now: 1 is next" }),
  previousPosition: prop.number({ label: "Spot before", min: 1, max: 10000000, guidance: "Their place before they moved up, for kind moved" }),
  total: prop.number({ label: "People in line", required: true, min: 1, max: 10000000 }),
  joinedOn: prop.date({ label: "Joined", required: true, guidance: "The day they joined the waitlist, YYYY-MM-DD" }),
  sentOn: prop.date({ label: "Email sent", required: true }),
  invitesPerWeek: prop.number({ label: "Invites a week", min: 1, max: 1000000, guidance: "How many people you're letting in each week. Leave it out and no wait is estimated" }),
  preview: field.image({ label: "Product picture", aspect: { min: 1.5, max: 2.2 }, minWidth: 600, accepts: ["gif", "png", "jpeg"], guidance: "Optional: a screenshot of what they're waiting for (a GIF can move)" }),
  features: prop.list(
    prop.object(
      {
        icon: field.image({ label: "Icon", required: true, aspect: { min: 1, max: 1 }, minWidth: 96, accepts: ["png", "jpeg"] }),
        title: prop.text({ label: "Feature", required: true, maxLength: 40 }),
        detail: prop.text({ label: "In a line", required: true, maxLength: 110 }),
      },
      { label: "Feature" },
    ),
    { label: "What they'll get", min: 0, max: 3, guidance: "Up to three things the product does today. Not the roadmap" },
  ),
  referral: prop.object(
    {
      link: prop.link({ label: "Their referral link", required: true }),
      spots: prop.number({ label: "Spots per friend", required: true, min: 1, max: 100000, guidance: "How far up each friend who joins moves them" }),
      friends: prop.number({ label: "Friends so far", min: 0, max: 100000, default: 0 }),
    },
    { label: "Referral", guidance: "Leave it out if there's no referral program" },
  ),
  accessLink: prop.link({ label: "Way in", guidance: "Required for kind ready: where they claim their spot" }),
  holdHours: prop.number({ label: "Spot held for (hours)", min: 24, max: 168, default: 72 }),
  sendTime: prop.text({ label: "Send time", pattern: "^([01]\\d|2[0-3]):[0-5]\\d [A-Z]{2,5}$", default: "09:00 UTC", guidance: "When the email goes out, for the hold's end: 09:00 UTC" }),
};

export function waitlist(brand: Brand) {
  const lang = brand.lang ?? "en";
  const count = (n: number) => new Intl.NumberFormat(lang).format(n);
  const short = (t: number) => new Intl.DateTimeFormat(lang, { month: "short", day: "numeric", timeZone: "UTC" }).format(t);
  const day = (t: number) => new Intl.DateTimeFormat(lang, { month: "long", day: "numeric", timeZone: "UTC" }).format(t);
  const when = (t: number) => new Intl.DateTimeFormat(lang, { weekday: "long", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "UTC" }).format(t);
  const small = { fontSize: token("fontSizes.small"), color: token("colors.muted") } as const;
  const label = { fontSize: token("fontSizes.small"), fontWeight: 700, letterSpacing: 1.2, textTransform: "uppercase", color: token("colors.muted") } as const;
  const onBand = { color: token("colors.primaryForeground") } as const;
  const rule = { borderTop: { width: 1, style: "solid", color: token("colors.border") } } as const;
  const button = { borderRadius: token("radii.sm"), padding: [token("spacing.sm"), token("spacing.xl")], fontWeight: 700, fontSize: 18, mobile: { width: "100%" } } as const;

  return template({
    id: "emails.Waitlist",
    version: "1.0.0",
    label: "Waitlist update",
    description: "Joined, moved up, or your spot is ready: their real place in line, a wait worked out from the invite rate, a picture of the product, and a referral offer that says what it's worth",
    guidance: "Give their spot, the length of the line and, if you know it, how many you let in each week; the template writes the rest and refuses numbers that don't add up.",
    root: "Email",
    fields,
    rules: {
      plugins: { lint: lint({ kind: "transactional" }) },
      require: { lint: ["preview-text", "link-text", "alt-text", "contrast", "text-size", "lang"], core: ["layout/overflow"] },
      links: { domains: [...brand.links.domains] },
    },
    example: { kind: "joined", product: "Keel Studio", position: 1284, total: 9870, joinedOn: "2026-11-29", sentOn: "2026-11-29", features: [] },
    render: (v) => {
      const ready = v.kind === "ready";
      const moved = v.kind === "moved";
      const joined = Date.parse(`${v.joinedOn}T00:00:00Z`);
      const sent = Date.parse(`${v.sentOn}T00:00:00Z`);
      if (sent < joined) throw new Error(`sentOn (${v.sentOn}) is before they joined (${v.joinedOn})`);
      if (v.position > v.total) throw new Error(`position (${v.position}) is past the end of the line (${v.total} people)`);
      if (moved && !v.previousPosition) throw new Error(`previousPosition is required for kind "moved": the email says how far they moved`);
      if (moved && v.previousPosition! <= v.position) throw new Error(`previousPosition (${v.previousPosition}) isn't behind position (${v.position}): that's not moving up`);
      if (moved && v.previousPosition! > v.total) throw new Error(`previousPosition (${v.previousPosition}) is past the end of the line (${v.total} people)`);
      if (ready && !v.accessLink) throw new Error(`accessLink is required for kind "ready": it's how they claim the spot`);
      if (!ready && v.accessLink) throw new Error(`accessLink is only for kind "ready": don't send a way in before their spot comes up`);
      if (v.referral && v.referral.friends * v.referral.spots > v.total) throw new Error(`referral.friends × referral.spots is more than the whole line: check the numbers`);

      const ahead = v.position - 1;
      const behind = v.total - v.position;
      const weeks = v.invitesPerWeek ? Math.max(1, Math.ceil(ahead / v.invitesPerWeek)) : undefined;
      const turn = weeks ? sent + weeks * 7 * DAY : undefined;
      const jump = moved ? v.previousPosition! - v.position : 0;
      const [hh, mm] = v.sendTime.split(/[: ]/).map(Number);
      const until = sent + (hh * 60 + mm) * 60_000 + v.holdHours * HOUR;
      const waited = Math.round((sent - joined) / DAY);
      const heading = ready ? `Your spot for ${v.product} is ready` : moved ? `You moved up ${count(jump)} spots` : `You're on the ${v.product} waitlist`;
      const subject = ready ? `${v.customer ? `${v.customer}, you're` : "You're"} in: your ${v.product} spot is ready` : moved ? `You moved up to #${count(v.position)} for ${v.product}` : `You're #${count(v.position)} on the ${v.product} waitlist`;
      const preview = ready
        ? `After ${waited} days in line, it's your turn. Your spot is held until ${when(until)} UTC.`
        : `You're #${count(v.position)} of ${count(v.total)} for ${v.product}: ${count(ahead)} ${ahead === 1 ? "person" : "people"} ahead of you${weeks ? `, about ${weeks} week${weeks === 1 ? "" : "s"} at the current pace` : ""}.`;

      const steps = ready
        ? [
            { at: joined, text: `You joined the line, at #${count(v.previousPosition ?? v.position)}`, done: true, strong: false },
            { at: sent, text: "Your spot came up", done: true, strong: false },
            { at: until, text: "Claim it by then, or it goes to the next person", done: false, strong: true },
          ]
        : [
            { at: joined, text: "You joined the line", done: true, strong: false },
            ...(moved ? [{ at: sent, text: `You moved up to #${count(v.position)}`, done: true, strong: false }] : []),
            ...(turn ? [{ at: turn, text: `Your turn, at ${count(v.invitesPerWeek!)} invites a week`, done: false, strong: true }] : []),
          ];

      const tile = (n: string, what: string, bind?: string) => (
        <Column style={{ gap: 2, padding: token("spacing.md"), borderRadius: token("radii.sm"), backgroundColor: token("colors.surface"), alignItems: "center", textAlign: "center" }}>
          <Text field={bind} style={{ fontSize: 26, fontWeight: 800, lineHeight: 1.1, color: token("colors.primary") }}>{n}</Text>
          <Text style={small}>{what}</Text>
        </Column>
      );

      return (
        <Email width={600} title={subject} previewText={preview} lang={lang} dir={brand.dir} theme={brand.theme} fonts={brand.fonts}
          style={{ backgroundColor: token("colors.surface"), color: token("colors.foreground"), fontSize: token("fontSizes.body"), lineHeight: token("lineHeights.body") }}>
          <Column style={{ padding: [token("spacing.lg"), token("spacing.md")], gap: token("spacing.md"), mobile: { padding: [token("spacing.md"), token("spacing.xs")] } }}>
            <Row stackOnMobile={false} style={{ alignItems: "center", gap: token("spacing.md") }}>
              <Column>
                <Image src={{ src: brand.logo.src, width: brand.logo.width, height: brand.logo.height }} alt={brand.logo.alt} style={{ width: 140 }} />
              </Column>
              <Column>
                <Text field="product" style={{ ...small, textAlign: "right" }}>{`${v.product} waitlist`}</Text>
              </Column>
            </Row>

            <Column style={{ backgroundColor: token("colors.background"), borderRadius: token("radii.md"), border: { width: 1, style: "solid", color: token("colors.border") }, overflow: "hidden" }}>
              <Column style={{ backgroundColor: token("colors.primary"), padding: [token("spacing.xl"), token("spacing.lg")], gap: token("spacing.sm"), mobile: { padding: [token("spacing.lg"), token("spacing.md")] } }}>
                <Text style={{ ...onBand, fontSize: token("fontSizes.small"), fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase" }}>{ready ? "It's your turn" : moved ? "You moved up" : "Welcome to the line"}</Text>
                <Heading level={1} style={{ ...onBand, fontSize: 30, lineHeight: 1.2 }}>{heading}</Heading>
                {ready ? (
                  <Row stackOnMobile={false} style={{ gap: token("spacing.md"), alignItems: "end", padding: [token("spacing.sm"), 0, 0] }}>
                    <Column>
                      <Text field="holdHours" style={{ ...onBand, fontSize: 44, fontWeight: 800, lineHeight: 1.05, letterSpacing: -1 }}>{`${v.holdHours} hours`}</Text>
                      <Text style={{ ...onBand, fontSize: token("fontSizes.small") }}>to claim your spot</Text>
                    </Column>
                    <Column>
                      <Text style={{ ...onBand, textAlign: "right", fontWeight: 700 }}>{`Until ${short(until)}`}</Text>
                      <Text field="sendTime" style={{ ...onBand, textAlign: "right", fontSize: token("fontSizes.small") }}>{`${v.sendTime}`}</Text>
                    </Column>
                  </Row>
                ) : (
                  <Column style={{ gap: token("spacing.xs"), padding: [token("spacing.sm"), 0, 0] }}>
                    <Row stackOnMobile={false} style={{ gap: token("spacing.md"), alignItems: "end" }}>
                      <Column>
                        <Text field="position" style={{ ...onBand, fontSize: 48, fontWeight: 800, lineHeight: 1.05, letterSpacing: -1 }}>{`#${count(v.position)}`}</Text>
                        <Text style={{ ...onBand, fontSize: token("fontSizes.small") }}>{moved ? `up from #${count(v.previousPosition!)}` : "your place in line"}</Text>
                      </Column>
                      <Column>
                        <Text field="total" style={{ ...onBand, textAlign: "right", fontWeight: 700 }}>{`of ${count(v.total)}`}</Text>
                        <Text style={{ ...onBand, textAlign: "right", fontSize: token("fontSizes.small") }}>people waiting</Text>
                      </Column>
                    </Row>
                    <Row stackOnMobile={false} style={{ height: 8, borderRadius: 4, overflow: "hidden", backgroundColor: token("colors.primaryForeground") }}>
                      {ahead > 0 ? <Column style={{ flex: ahead, height: 8, backgroundColor: token("colors.primaryForeground") }} /> : null}
                      <Column style={{ flex: Math.max(behind, 1), height: 8, backgroundColor: token("colors.primary"), border: { width: 2, style: "solid", color: token("colors.primaryForeground") } }} />
                    </Row>
                    <Text style={{ ...onBand, fontSize: token("fontSizes.small") }}>{`${count(ahead)} ahead of you · ${count(behind)} behind`}</Text>
                  </Column>
                )}
              </Column>

              <Column style={{ padding: token("spacing.lg"), gap: token("spacing.lg"), mobile: { padding: token("spacing.md") } }}>
                <Column style={{ gap: token("spacing.sm") }}>
                  <Text field="customer" style={{ fontWeight: 700 }}>{v.customer ? `Hi ${v.customer},` : "Hi there,"}</Text>
                  {ready ? (
                    <Text>{`After ${waited} days in line, your spot for ${v.product} is ready. It's held for you for ${v.holdHours} hours, until ${when(until)} UTC. After that it goes to the next person waiting, and you'd rejoin the line.`}</Text>
                  ) : moved ? (
                    <Text>{`You've moved from #${count(v.previousPosition!)} to #${count(v.position)} in the ${v.product} line${v.referral?.friends ? `, thanks to the ${count(v.referral.friends)} friend${v.referral.friends === 1 ? "" : "s"} who joined with your link` : ""}. ${weeks ? `At the pace we're letting people in, ${count(v.invitesPerWeek!)} a week, your turn should come in about ${weeks} week${weeks === 1 ? "" : "s"}, around ${day(turn!)}.` : "We'll email you the moment it's your turn."}`}</Text>
                  ) : (
                    <Text>{`Thanks for joining the waitlist for ${v.product}. We let people in in the order they joined, so nobody skips the line except by inviting friends. ${weeks ? `We're letting in ${count(v.invitesPerWeek!)} people a week, so your turn should come in about ${weeks} week${weeks === 1 ? "" : "s"}, around ${day(turn!)}.` : "We'll email you the moment it's your turn."}`}</Text>
                  )}
                </Column>

                {ready ? (
                  <Column style={{ alignItems: "center", gap: token("spacing.xs") }}>
                    <Button field="accessLink" href={v.accessLink!} style={button}>{`Claim my spot →`}</Button>
                  </Column>
                ) : (
                  <Row stackOnMobile={false} style={{ gap: token("spacing.sm") }}>
                    {tile(count(ahead), ahead === 1 ? "person ahead" : "people ahead", "position")}
                    {tile(count(behind), behind === 1 ? "person behind" : "people behind", "total")}
                    {weeks ? tile(`~${weeks} wk${weeks === 1 ? "" : "s"}`, "estimated wait", "invitesPerWeek") : null}
                  </Row>
                )}

                {v.preview ? (
                  <Column style={{ gap: token("spacing.xs") }}>
                    <Image field="preview" src={v.preview} alt={`A look at ${v.product}`} style={{ width: "100%", borderRadius: token("radii.md") }} />
                    <Text style={{ ...small, textAlign: "center" }}>{ready ? `What's waiting for you in ${v.product}` : `A look at ${v.product}`}</Text>
                  </Column>
                ) : null}

                {v.features.length ? (
                  <Column style={{ gap: token("spacing.md") }}>
                    <Heading level={2} style={{ fontSize: 20 }}>{ready ? "Where to start" : `What ${v.product} does`}</Heading>
                    {v.features.map((f, i) => (
                      <Row key={i} stackOnMobile={false} style={{ gap: token("spacing.md"), alignItems: "center" }}>
                        <Column style={{ width: 56 }}>
                          <Image field={`features[${i}].icon`} src={f.icon} alt="" style={{ width: 56, borderRadius: 14 }} />
                        </Column>
                        <Column style={{ gap: 2 }}>
                          <Text field={`features[${i}].title`} style={{ fontWeight: 700 }}>{f.title}</Text>
                          <Text field={`features[${i}].detail`} style={small}>{f.detail}</Text>
                        </Column>
                      </Row>
                    ))}
                  </Column>
                ) : null}

                {steps.length > 1 ? (
                  <Column style={{ gap: token("spacing.sm") }}>
                    <Text style={label}>{ready ? "Your place, start to finish" : "Where you are"}</Text>
                    <Column style={{ border: { width: 1, style: "solid", color: token("colors.border") }, borderRadius: token("radii.sm") }}>
                      {steps.map((s, i) => (
                        <Fragment key={i}>
                          {i > 0 ? <Divider style={rule} /> : null}
                          <Row stackOnMobile={false} style={{ gap: token("spacing.sm"), alignItems: "center", padding: [token("spacing.sm"), token("spacing.md")] }}>
                            <Column style={{ width: 18 }}>
                              <Text style={{ fontSize: 14, lineHeight: 1, color: s.strong || s.done ? token("colors.primary") : token("colors.muted") }}>{s.strong ? "◆" : s.done ? "●" : "○"}</Text>
                            </Column>
                            <Column style={{ width: 72 }}>
                              <Text style={{ ...small, fontWeight: 700 }}>{short(s.at)}</Text>
                            </Column>
                            <Column>
                              <Text style={{ fontWeight: s.strong ? 700 : 400 }}>{s.text}</Text>
                            </Column>
                          </Row>
                        </Fragment>
                      ))}
                    </Column>
                  </Column>
                ) : null}

                {v.referral && !ready ? (
                  <Row stackOnMobile={false} style={{ gap: token("spacing.md"), alignItems: "center", padding: token("spacing.md"), borderRadius: token("radii.md"), border: { width: 2, style: "dashed", color: token("colors.primary") } }}>
                    <Column style={{ width: 64 }}>
                      <Image src={{ src: `${ART}icon-gift.png`, width: 192, height: 192 }} alt="" style={{ width: 64, borderRadius: 16 }} />
                    </Column>
                    <Column style={{ gap: 4 }}>
                      <Text field="referral.spots" style={{ fontWeight: 700, fontSize: 18 }}>{`Skip ahead ${count(v.referral.spots)} spots per friend`}</Text>
                      <Text style={small}>{`Each friend who joins with your link moves you up ${count(v.referral.spots)} spots.${v.referral.friends ? ` ${count(v.referral.friends)} ${v.referral.friends === 1 ? "has" : "have"} so far.` : ""}`}</Text>
                      <Link field="referral.link" href={v.referral.link} style={{ fontWeight: 700 }}>Share my link</Link>
                    </Column>
                  </Row>
                ) : null}
              </Column>
            </Column>

            <Column style={{ gap: token("spacing.xs"), alignItems: "center", textAlign: "center", padding: [token("spacing.sm"), token("spacing.md")] }}>
              <Text style={small}>
                {`You're getting this because you joined the ${v.product} waitlist on ${day(joined)}. `}
                <Link href={brand.links.unsubscribe}>Leave the waitlist</Link>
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

export default waitlist(brand);
