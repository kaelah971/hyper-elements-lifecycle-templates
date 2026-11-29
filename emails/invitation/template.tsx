/**
 * Invitation with RSVP: a wedding, a party or a dinner, as an email that reads like a printed card. A double-line
 * frame, a floral header (animated: petals fall), the hosts' names large, the date set out the classic way (weekday ·
 * day and month · time) with dotted rules between, the day's schedule with fine line icons, the venue with a map link,
 * and the RSVP card.
 *
 * Everything it says comes from data, and the template checks that it adds up:
 * - who's invited: "for you and one guest" comes from `plusOnes`, so a guest can't be told they may bring someone by
 *   a wording mistake;
 * - the reply date has to come after the email and before the day, and the email counts the days left;
 * - the schedule has to run in order, from the start time (and to the end time, when there is one);
 * - a wedding names two people, and a party or dinner says what it's for.
 *
 * It's made from a brand (`invitation(brand)`): its fonts and colors set the card. Links go to the brand's domains,
 * and the venue's map link to a maps service.
 */
import { Fragment } from "react";
import { Button, Column, Email, Heading, Image, Link, Row, Span, Text, prop, token } from "@hyper-elements/react";
import { field, template } from "@hyper-elements/react/template";
import { lint } from "@hyper-elements/lint";
import type { Brand } from "../../_brand";
import { brand } from "../../_brands/juniper";

const DAY = 86_400_000;
const ART = "https://hyperelements.dev/generated/gallery/assets/illustrations/";
const TIME = "^([01]\\d|2[0-3]):[0-5]\\d$";
const ICONS = ["rings", "glass", "dinner", "music", "cake", "moon", "camera", "gift"] as const;
const MAPS = ["maps.google.com", "www.google.com", "maps.apple.com", "www.openstreetmap.org"];

const fields = {
  kind: prop.choice(["wedding", "party", "dinner"], { label: "Kind", default: "wedding" }),
  hosts: prop.list(prop.text({ label: "Name", required: true, maxLength: 30 }), { label: "Hosts", required: true, min: 1, max: 2, guidance: "Who invites: the couple for a wedding, or one or two hosts" }),
  occasion: prop.text({ label: "What for", maxLength: 60, guidance: "Required for a party or dinner: 'Ava's thirtieth birthday'" }),
  guest: prop.text({ label: "Guest", required: true, maxLength: 60, guidance: "Who this invitation is for, as you'd write it: 'Priya and Sam'" }),
  plusOnes: prop.number({ label: "Extra guests", min: 0, max: 4, default: 0, guidance: "How many more people they may bring. 0 means the invitation is for them alone" }),
  date: prop.date({ label: "Date", required: true }),
  startTime: prop.text({ label: "Starts", required: true, pattern: TIME, guidance: "24-hour: 14:00" }),
  endTime: prop.text({ label: "Ends", pattern: TIME, guidance: "Optional, 24-hour: 23:30" }),
  venue: prop.object(
    {
      name: prop.text({ label: "Venue", required: true, maxLength: 60 }),
      address: prop.text({ label: "Address", required: true, maxLength: 120 }),
      mapLink: prop.link({ label: "Map", guidance: "A Google, Apple or OpenStreetMap link" }),
    },
    { label: "Where", required: true },
  ),
  schedule: prop.list(
    prop.object(
      {
        time: prop.text({ label: "Time", required: true, pattern: TIME }),
        what: prop.text({ label: "What", required: true, maxLength: 60 }),
        icon: prop.choice(ICONS, { label: "Icon", required: true }),
      },
      { label: "Moment" },
    ),
    { label: "The day", min: 0, max: 6, guidance: "Up to six moments, in order" },
  ),
  dressCode: prop.text({ label: "Dress code", maxLength: 60 }),
  note: prop.text({ label: "A note", maxLength: 220, guidance: "Optional, in the hosts' words" }),
  rsvpBy: prop.date({ label: "Reply by", required: true }),
  rsvpLink: prop.link({ label: "RSVP page", required: true }),
  calendarLink: prop.link({ label: "Add to calendar", guidance: "Optional: an .ics file or calendar page" }),
  registryLink: prop.link({ label: "Gift list", guidance: "Optional" }),
  sentOn: prop.date({ label: "Sent", required: true }),
  header: field.image({ label: "Header picture", aspect: { min: 2, max: 3 }, minWidth: 600, accepts: ["gif", "png", "jpeg"], guidance: "Optional. Leave it out for the built-in florals" }),
};

export function invitation(brand: Brand) {
  const lang = brand.lang ?? "en";
  const at = (d: string) => Date.parse(`${d}T00:00:00Z`);
  const weekday = (t: number) => new Intl.DateTimeFormat(lang, { weekday: "long", timeZone: "UTC" }).format(t);
  const dayMonth = (t: number) => new Intl.DateTimeFormat(lang, { day: "numeric", month: "long", timeZone: "UTC" }).format(t);
  const full = (t: number) => new Intl.DateTimeFormat(lang, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(t);
  const clock = (hm: string) => {
    const [h, m] = hm.split(":").map(Number);
    return new Intl.DateTimeFormat(lang, { hour: "numeric", minute: m ? "2-digit" : undefined, hour12: true, timeZone: "UTC" }).format(Date.UTC(2000, 0, 1, h, m)).toLowerCase();
  };
  const small = { fontSize: token("fontSizes.small"), color: token("colors.muted") } as const;
  const caps = { fontSize: token("fontSizes.small"), letterSpacing: 2.5, textTransform: "uppercase", color: token("colors.muted") } as const;
  const dotted = { width: 1, style: "dotted", color: token("colors.muted") } as const;
  const line = (name: string, size = 40) => <Image src={{ src: `${ART}line-${name}.png`, width: 192, height: 192 }} alt="" style={{ width: size }} />;
  const ornament = <Text style={{ textAlign: "center", color: token("colors.primary"), letterSpacing: 6 }}>{"·  ·  ·  ✦  ·  ·  ·"}</Text>;

  return template({
    id: "emails.Invitation",
    version: "1.0.0",
    label: "Invitation with RSVP",
    description: "A wedding, party or dinner invitation that reads like a printed card: floral header, the date set out the classic way, the day's schedule with line icons, the venue and an RSVP card",
    guidance: "Give the hosts, the guest, the date, the venue and the reply date; the template writes the card, and refuses a reply date after the day or a schedule out of order.",
    root: "Email",
    fields,
    rules: {
      plugins: { lint: lint({ kind: "transactional" }) },
      require: { lint: ["preview-text", "link-text", "alt-text", "contrast", "text-size", "lang"], core: ["layout/overflow"] },
      links: { domains: [...brand.links.domains, ...MAPS] },
    },
    example: {
      kind: "wedding",
      hosts: ["Amara", "Theo"],
      guest: "Priya and Sam",
      date: "2027-06-12",
      startTime: "14:00",
      venue: { name: "The Orchard Barn", address: "Old Orchard Lane, Stow-on-the-Wold" },
      schedule: [],
      rsvpBy: "2027-05-01",
      rsvpLink: `${brand.links.site}/rsvp`,
      sentOn: "2027-03-01",
    },
    render: (v) => {
      const day = at(v.date);
      const sent = at(v.sentOn);
      const reply = at(v.rsvpBy);
      const toMin = (hm: string) => Number(hm.slice(0, 2)) * 60 + Number(hm.slice(3));
      if (day <= sent) throw new Error(`the date (${v.date}) has to be after the email (${v.sentOn})`);
      if (reply <= sent) throw new Error(`rsvpBy (${v.rsvpBy}) has to be after the email goes out (${v.sentOn})`);
      if (reply >= day) throw new Error(`rsvpBy (${v.rsvpBy}) has to be before the day itself (${v.date})`);
      if (v.kind === "wedding" && v.hosts.length !== 2) throw new Error(`a wedding invitation names the two people getting married (hosts), and ${v.hosts.length} ${v.hosts.length === 1 ? "is" : "are"} given`);
      if (v.kind !== "wedding" && !v.occasion) throw new Error(`occasion is required for a ${v.kind}: say what it's for`);
      if (v.endTime && toMin(v.endTime) <= toMin(v.startTime)) throw new Error(`endTime (${v.endTime}) isn't after startTime (${v.startTime})`);
      v.schedule.forEach((s, i) => {
        if (toMin(s.time) < toMin(v.startTime)) throw new Error(`schedule[${i}] (${s.what}, ${s.time}) is before the start (${v.startTime})`);
        if (v.endTime && toMin(s.time) > toMin(v.endTime)) throw new Error(`schedule[${i}] (${s.what}, ${s.time}) is after the end (${v.endTime})`);
        if (i > 0 && toMin(s.time) < toMin(v.schedule[i - 1].time)) throw new Error(`schedule[${i}] (${s.time}) comes before schedule[${i - 1}] (${v.schedule[i - 1].time}): list the day in order`);
      });
      if (v.venue.mapLink) {
        const href = typeof v.venue.mapLink === "string" ? v.venue.mapLink : v.venue.mapLink.href;
        if (!MAPS.includes(new URL(href).hostname)) throw new Error(`venue.mapLink goes to ${new URL(href).hostname}: use a Google, Apple or OpenStreetMap link`);
      }

      const names = v.hosts.join(" & ");
      const daysLeft = Math.round((reply - sent) / DAY);
      const lead = v.kind === "wedding" ? "Together with their families" : v.kind === "party" ? "You're invited" : "Please join us";
      const purpose = v.kind === "wedding" ? `invite you to celebrate their wedding` : `${v.hosts.length === 2 ? "invite" : "invites"} you to ${v.occasion}`;
      const who = v.plusOnes === 0 ? `This invitation is for ${v.guest}.` : `This invitation is for ${v.guest} and ${v.plusOnes === 1 ? "one guest" : `${v.plusOnes} guests`}.`;
      const subject = v.kind === "wedding" ? `${names} are getting married: you're invited` : `You're invited: ${v.occasion}`;
      const preview = `${full(day)} at ${clock(v.startTime)}, ${v.venue.name}. Kindly reply by ${full(reply)}.`;

      return (
        <Email width={600} title={subject} previewText={preview} lang={lang} dir={brand.dir} theme={brand.theme} fonts={brand.fonts}
          style={{ backgroundColor: token("colors.surface"), color: token("colors.foreground"), fontSize: token("fontSizes.body"), lineHeight: token("lineHeights.body") }}>
          <Column style={{ padding: [token("spacing.lg"), token("spacing.md")], gap: token("spacing.md"), alignItems: "center", mobile: { padding: [token("spacing.md"), token("spacing.xs")] } }}>
            <Image src={{ src: brand.logo.src, width: brand.logo.width, height: brand.logo.height }} alt={brand.logo.alt} style={{ width: 150 }} />

            <Column style={{ backgroundColor: token("colors.background"), padding: 8, border: { width: 1, style: "solid", color: token("colors.accent") }, borderRadius: token("radii.md") }}>
              <Column style={{ padding: [token("spacing.lg"), token("spacing.lg")], gap: token("spacing.md"), alignItems: "center", textAlign: "center", border: { width: 1, style: "solid", color: token("colors.accent") }, borderRadius: token("radii.sm"), mobile: { padding: token("spacing.md") } }}>
                <Image field="header" src={v.header ?? { src: `${ART}floral.gif`, width: 1040, height: 400 }} alt="A garland of blush flowers and sage leaves, with petals falling" style={{ width: "100%", borderRadius: token("radii.sm") }} />

                <Text style={caps}>{lead}</Text>
                <Heading level={1} field="hosts" style={{ fontStyle: "italic", fontSize: 44, lineHeight: 1.1, color: token("colors.primary") }}>{names}</Heading>
                <Text field="occasion" style={{ fontSize: 19 }}>{purpose}</Text>
                {ornament}

                <Row stackOnMobile={false} style={{ alignItems: "center", gap: 0 }}>
                  <Column style={{ padding: [token("spacing.sm"), token("spacing.xs")] }}>
                    <Text style={caps}>{weekday(day)}</Text>
                  </Column>
                  <Column style={{ width: 200, padding: [token("spacing.xs"), token("spacing.sm")], borderRadius: 0, border: dotted }}>
                    <Text field="date" style={{ fontFamily: token("fonts.heading"), fontSize: 26, fontWeight: 700, lineHeight: 1.2, color: token("colors.primary") }}>{dayMonth(day)}</Text>
                    <Text style={small}>{String(new Date(day).getUTCFullYear())}</Text>
                  </Column>
                  <Column style={{ padding: [token("spacing.sm"), token("spacing.xs")] }}>
                    <Text field="startTime" style={caps}>{`at ${clock(v.startTime)}`}</Text>
                  </Column>
                </Row>

                <Column style={{ gap: 2, alignItems: "center" }}>
                  {line("pin", 36)}
                  <Text field="venue.name" style={{ fontWeight: 700 }}>{v.venue.name}</Text>
                  <Text field="venue.address" style={small}>{v.venue.address}</Text>
                  {v.venue.mapLink ? <Link field="venue.mapLink" href={v.venue.mapLink} style={{ fontSize: token("fontSizes.small") }}>See it on a map</Link> : null}
                </Column>

                {v.note ? <Text field="note" style={{ fontStyle: "italic" }}>{`“${v.note}”`}</Text> : null}

                {v.schedule.length ? (
                  <Column style={{ gap: token("spacing.sm") }}>
                    {ornament}
                    <Heading level={2} style={{ fontStyle: "italic" }}>The day</Heading>
                    <Column>
                      {v.schedule.map((s, i) => (
                        <Fragment key={i}>
                          <Row stackOnMobile={false} style={{ alignItems: "center", gap: token("spacing.sm"), padding: [token("spacing.xs"), 0] }}>
                            <Column style={{ width: 90 }}>
                              <Text field={`schedule[${i}].time`} style={{ ...caps, textAlign: "right", color: token("colors.primary"), fontWeight: 700 }}>{clock(s.time)}</Text>
                            </Column>
                            <Column style={{ width: 48 }}>{line(s.icon, 40)}</Column>
                            <Column>
                              <Text field={`schedule[${i}].what`} style={{ textAlign: "left" }}>{s.what}</Text>
                            </Column>
                          </Row>
                        </Fragment>
                      ))}
                      {v.endTime ? (
                        <Row stackOnMobile={false} style={{ alignItems: "center", gap: token("spacing.sm"), padding: [token("spacing.xs"), 0] }}>
                          <Column style={{ width: 90 }}>
                            <Text field="endTime" style={{ ...caps, textAlign: "right", color: token("colors.primary"), fontWeight: 700 }}>{clock(v.endTime)}</Text>
                          </Column>
                          <Column style={{ width: 48 }}>{line("moon", 40)}</Column>
                          <Column>
                            <Text style={{ textAlign: "left" }}>The evening ends</Text>
                          </Column>
                        </Row>
                      ) : null}
                    </Column>
                  </Column>
                ) : null}

                {v.dressCode ? (
                  <Text field="dressCode">
                    <Span style={{ fontWeight: 700 }}>{"Dress code: "}</Span>
                    {v.dressCode}
                  </Text>
                ) : null}

                <Column style={{ gap: token("spacing.sm"), alignItems: "center", padding: token("spacing.md"), border: { width: 1, style: "dashed", color: token("colors.primary") }, borderRadius: token("radii.sm"), backgroundColor: token("colors.surface") }}>
                  {line("envelope", 44)}
                  <Text field="rsvpBy" style={{ fontFamily: token("fonts.heading"), fontStyle: "italic", fontSize: 22 }}>{`Kindly reply by ${full(reply)}`}</Text>
                  <Text field="plusOnes" style={small}>{`${who} That's ${daysLeft} days from today.`}</Text>
                  <Button field="rsvpLink" href={v.rsvpLink} style={{ borderRadius: token("radii.sm"), padding: [token("spacing.sm"), token("spacing.xl")], fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase", fontSize: 15, mobile: { width: "100%" } }}>
                    Reply here
                  </Button>
                  {v.calendarLink ? <Link field="calendarLink" href={v.calendarLink} style={{ fontSize: token("fontSizes.small") }}>Add it to your calendar</Link> : null}
                </Column>

                {v.registryLink ? (
                  <Row stackOnMobile={false} style={{ gap: token("spacing.sm"), alignItems: "center" }}>
                    <Column style={{ width: 40 }}>{line("gift", 36)}</Column>
                    <Column>
                      <Text field="registryLink" style={{ ...small, textAlign: "left" }}>
                        {"Your being there is gift enough. If you'd like to give something, "}
                        <Link href={v.registryLink}>here's our list</Link>.
                      </Text>
                    </Column>
                  </Row>
                ) : null}
              </Column>
            </Column>

            <Column style={{ gap: token("spacing.xs"), alignItems: "center", textAlign: "center", padding: [token("spacing.sm"), token("spacing.md")] }}>
              <Text style={small}>
                {`Sent by ${brand.name} for ${names}. `}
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

export default invitation(brand);
