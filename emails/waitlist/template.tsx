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
 * - A wait estimate is shown only when `invitesPerWeek` (the real rate) is given, and is worked out from it.
 * - The referral offer says exactly how many spots a friend moves them up (`referral.spots`), and what their friends
 *   have done so far.
 * - A `ready` email holds the spot for 24 hours to 7 days (`holdHours`), and says until when.
 *
 * It opens with an animated illustration of the line (a GIF whose first frame works alone, for Outlook), with the
 * reader marked "YOU"; the `ready` email shows the door open. It's made from a brand (`waitlist(brand)`).
 */
import { Button, Column, Email, Heading, Image, Link, Row, Text, prop, token } from "@hyper-elements/react";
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
  invitesPerWeek: prop.number({ label: "Invites a week", min: 1, max: 1000000, guidance: "How many people you're letting in each week. Leave it out and no wait is estimated" }),
  referral: prop.object(
    {
      link: prop.link({ label: "Their referral link", required: true }),
      spots: prop.number({ label: "Spots per friend", required: true, min: 1, max: 100000, guidance: "How far up each friend who joins moves them" }),
      friends: prop.number({ label: "Friends so far", min: 0, max: 100000, default: 0 }),
    },
    { label: "Referral", guidance: "Leave it out if there's no referral program" },
  ),
  sentOn: prop.date({ label: "Email sent", required: true }),
  accessLink: prop.link({ label: "Way in", guidance: "Required for kind ready: where they claim their spot" }),
  holdHours: prop.number({ label: "Spot held for (hours)", min: 24, max: 168, default: 72 }),
  sendTime: prop.text({ label: "Send time", pattern: "^([01]\\d|2[0-3]):[0-5]\\d [A-Z]{2,5}$", default: "09:00 UTC", guidance: "When the email goes out, for the hold's end: 09:00 UTC" }),
  illustration: field.image({ label: "Illustration", aspect: { min: 2, max: 2 }, minWidth: 600, accepts: ["gif", "png", "jpeg"], guidance: "A 2:1 picture. Leave it out for the built-in animation" }),
};

export function waitlist(brand: Brand) {
  const lang = brand.lang ?? "en";
  const count = (n: number) => new Intl.NumberFormat(lang).format(n);
  const when = (t: number) => new Intl.DateTimeFormat(lang, { weekday: "long", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "UTC" }).format(t);
  const small = { fontSize: token("fontSizes.small"), color: token("colors.muted") } as const;
  const label = { fontSize: token("fontSizes.small"), fontWeight: 700, letterSpacing: 1.2, textTransform: "uppercase", color: token("colors.muted") } as const;
  const onBand = { color: token("colors.primaryForeground") } as const;
  const button = { borderRadius: token("radii.sm"), padding: [token("spacing.sm"), token("spacing.xl")], fontWeight: 700, fontSize: 18, mobile: { width: "100%" } } as const;

  return template({
    id: "emails.Waitlist",
    version: "1.0.0",
    label: "Waitlist update",
    description: "Joined, moved up, or your spot is ready: an animated line with the reader marked, their real place, a wait worked out from the invite rate, and a referral offer that says what it's worth",
    guidance: "Give their spot, the length of the line and, if you know it, how many you let in each week; the template writes the rest and refuses numbers that don't add up.",
    root: "Email",
    fields,
    rules: {
      plugins: { lint: lint({ kind: "transactional" }) },
      require: { lint: ["preview-text", "link-text", "alt-text", "contrast", "text-size", "lang"], core: ["layout/overflow"] },
      links: { domains: [...brand.links.domains] },
    },
    example: { kind: "joined", product: "Keel Studio", position: 1284, total: 9870, sentOn: "2026-11-29" },
    render: (v) => {
      const ready = v.kind === "ready";
      const moved = v.kind === "moved";
      if (v.position > v.total) throw new Error(`position (${v.position}) is past the end of the line (${v.total} people)`);
      if (moved && !v.previousPosition) throw new Error(`previousPosition is required for kind "moved": the email says how far they moved`);
      if (moved && v.previousPosition! <= v.position) throw new Error(`previousPosition (${v.previousPosition}) isn't behind position (${v.position}): that's not moving up`);
      if (moved && v.previousPosition! > v.total) throw new Error(`previousPosition (${v.previousPosition}) is past the end of the line (${v.total} people)`);
      if (ready && !v.accessLink) throw new Error(`accessLink is required for kind "ready": it's how they claim the spot`);
      if (!ready && v.accessLink) throw new Error(`accessLink is only for kind "ready": don't send a way in before their spot comes up`);
      if (v.referral && v.referral.friends * v.referral.spots > v.total) throw new Error(`referral.friends × referral.spots is more than the whole line: check the numbers`);

      const hello = v.customer ? `${v.customer}, ` : "";
      const ahead = v.position - 1;
      const behind = v.total - v.position;
      const weeks = v.invitesPerWeek ? Math.max(1, Math.ceil(ahead / v.invitesPerWeek)) : undefined;
      const jump = moved ? v.previousPosition! - v.position : 0;
      const [hh, mm] = v.sendTime.split(/[: ]/).map(Number);
      const until = Date.parse(`${v.sentOn}T00:00:00Z`) + (hh * 60 + mm) * 60_000 + v.holdHours * HOUR;
      const heading = ready ? `Your spot is ready` : moved ? `You moved up ${count(jump)} spots` : `You're on the list`;
      const subject = ready ? `${hello}you're in: your ${v.product} spot is ready` : moved ? `You moved up to #${count(v.position)} for ${v.product}` : `You're #${count(v.position)} on the ${v.product} waitlist`;
      const preview = ready
        ? `Your spot is held until ${when(until)} UTC. Claim it in one click.`
        : `You're #${count(v.position)} of ${count(v.total)} for ${v.product}: ${count(ahead)} ${ahead === 1 ? "person" : "people"} ahead of you${weeks ? `, about ${weeks} week${weeks === 1 ? "" : "s"} at the current pace` : ""}.${v.referral ? ` Each friend who joins moves you up ${count(v.referral.spots)}.` : ""}`;
      const art = ready ? "waitlist-ready.gif" : "waitlist.gif";
      const alt = ready ? "A line of round cartoon characters at an open door marked COME IN, celebrating" : "A line of round cartoon characters waiting at a door marked SOON, with you marked in the line";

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
              <Image field="illustration" src={v.illustration ?? { src: `${ART}${art}`, width: 1040, height: 520 }} alt={alt} style={{ width: "100%" }} />

              <Column style={{ backgroundColor: token("colors.primary"), padding: [token("spacing.lg"), token("spacing.lg")], gap: token("spacing.xs"), alignItems: "center", textAlign: "center", mobile: { padding: token("spacing.md") } }}>
                <Text style={{ ...onBand, fontSize: token("fontSizes.small"), fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase" }}>{ready ? "It's your turn" : moved ? "Good news" : "Welcome to the line"}</Text>
                <Heading level={1} style={{ ...onBand, fontSize: 32, lineHeight: 1.15 }}>{heading}</Heading>
                {ready ? (
                  <Text field="holdHours" style={onBand}>{`Held for you until ${when(until)} UTC`}</Text>
                ) : (
                  <Row stackOnMobile={false} style={{ gap: token("spacing.sm"), alignItems: "end", justifyContent: "center", padding: [token("spacing.xs"), 0, 0] }}>
                    {moved ? (
                      <Column style={{ width: 120, alignItems: "center" }}>
                        <Text field="previousPosition" style={{ ...onBand, fontSize: 24, fontWeight: 700, textDecoration: "line-through" }}>{`#${count(v.previousPosition!)}`}</Text>
                      </Column>
                    ) : null}
                    {moved ? (
                      <Column style={{ width: 40, alignItems: "center" }}>
                        <Text style={{ ...onBand, fontSize: 24 }}>→</Text>
                      </Column>
                    ) : null}
                    <Column style={{ width: 200, alignItems: "center" }}>
                      <Text field="position" style={{ ...onBand, fontSize: 56, fontWeight: 800, lineHeight: 1, letterSpacing: -1.5 }}>{`#${count(v.position)}`}</Text>
                    </Column>
                  </Row>
                )}
              </Column>

              <Column style={{ padding: token("spacing.lg"), gap: token("spacing.lg"), mobile: { padding: token("spacing.md") } }}>
                {ready ? (
                  <Column style={{ gap: token("spacing.md"), alignItems: "center", textAlign: "center" }}>
                    <Text field="customer">{`${v.customer ? `Hi ${v.customer}, the` : "The"} wait is over: ${v.product} is ready for you. Your spot is held for ${v.holdHours} hours; after that it goes to the next person in line.`}</Text>
                    <Button field="accessLink" href={v.accessLink!} style={button}>{`Claim my spot →`}</Button>
                    <Text style={small}>{`Out of ${count(v.total)} people in line, you were #${count(v.position)}.`}</Text>
                  </Column>
                ) : (
                  <Column style={{ gap: token("spacing.md") }}>
                    <Text field="customer">
                      {moved
                        ? `${v.customer ? `Hi ${v.customer}, you've` : "You've"} moved from #${count(v.previousPosition!)} to #${count(v.position)}${v.referral?.friends ? `, thanks to the ${count(v.referral.friends)} friend${v.referral.friends === 1 ? "" : "s"} who joined with your link` : ""}.`
                        : `${v.customer ? `Hi ${v.customer}, you're` : "You're"} in line for ${v.product}. We let people in in order, and we'll email you the moment it's your turn.`}
                    </Text>
                    <Column style={{ gap: token("spacing.xs") }}>
                      <Row stackOnMobile={false} style={{ height: 12, borderRadius: 6, overflow: "hidden", backgroundColor: token("colors.surface"), border: { width: 1, style: "solid", color: token("colors.border") } }}>
                        {ahead > 0 ? <Column style={{ flex: ahead, height: 12, backgroundColor: token("colors.primary") }} /> : null}
                        <Column style={{ flex: Math.max(behind, 1), height: 12 }} />
                      </Row>
                      <Row stackOnMobile={false}>
                        <Column>
                          <Text style={small}>Front of the line</Text>
                        </Column>
                        <Column>
                          <Text style={{ ...small, textAlign: "right" }}>{`${count(v.total)} people`}</Text>
                        </Column>
                      </Row>
                    </Column>
                    <Row stackOnMobile={false} style={{ gap: token("spacing.sm") }}>
                      {tile(count(ahead), ahead === 1 ? "person ahead" : "people ahead")}
                      {tile(count(behind), behind === 1 ? "person behind" : "people behind", "total")}
                      {weeks ? tile(`~${weeks} wk${weeks === 1 ? "" : "s"}`, `at ${count(v.invitesPerWeek!)} invites a week`, "invitesPerWeek") : null}
                    </Row>
                  </Column>
                )}

                {v.referral && !ready ? (
                  <Row stackOnMobile={false} style={{ gap: token("spacing.md"), alignItems: "center", padding: token("spacing.md"), borderRadius: token("radii.md"), border: { width: 2, style: "dashed", color: token("colors.primary") } }}>
                    <Column style={{ width: 72 }}>
                      <Image src={{ src: `${ART}icon-rocket.png`, width: 192, height: 192 }} alt="A small rocket" style={{ width: 72, borderRadius: 16 }} />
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
                {`You're getting this because you joined the ${v.product} waitlist. `}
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
