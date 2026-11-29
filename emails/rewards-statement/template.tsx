/**
 * Rewards statement: a loyalty program's monthly statement, laid out like the membership card itself. The balance on
 * the card, the tier with its medal, a progress bar to the next tier with every tier's medal along it, the period's
 * activity on a ticket stub, the rewards (each with a picture) marked "redeem now" or "N to go", and points about to
 * expire.
 *
 * Loyalty emails are where numbers drift. Here they have to add up, or the template refuses:
 * - the closing balance is worked out from the opening balance and each line of activity, never typed in, and it
 *   can't go below zero; every line has to fall in the statement period;
 * - tiers have to rise from 0, and "N more points to Gold" is worked out from the member's qualifying points;
 * - "you can redeem this" appears only on rewards the balance covers; the rest say how many points to go;
 * - points about to expire can't be more than the balance, or expire before the email is sent.
 *
 * It's made from a brand (`rewardsStatement(brand)`), which sets its colors, fonts and logo.
 */
import { Fragment } from "react";
import { Button, Column, Divider, Email, Heading, Image, Link, Row, Text, prop, token } from "@hyper-elements/react";
import { field, template } from "@hyper-elements/react/template";
import { lint } from "@hyper-elements/lint";
import type { Brand } from "../../_brand";
import { brand } from "../../_brands/halcyon";

const ART = "https://hyperelements.dev/generated/gallery/assets/illustrations/";
const MEDALS = ["bronze", "silver", "gold", "platinum"] as const;

const fields = {
  program: prop.text({ label: "Program", required: true, maxLength: 30, guidance: "The program's name: Halcyon Club" }),
  member: prop.object(
    {
      name: prop.text({ label: "Name", required: true, maxLength: 40 }),
      number: prop.text({ label: "Member number", required: true, pattern: "^[A-Z0-9 ]{6,20}$" }),
    },
    { label: "Member", required: true },
  ),
  periodFrom: prop.date({ label: "Period from", required: true }),
  periodTo: prop.date({ label: "Period to", required: true }),
  sentOn: prop.date({ label: "Sent", required: true }),
  openingBalance: prop.number({ label: "Opening balance", required: true, min: 0, max: 100000000 }),
  activity: prop.list(
    prop.object(
      {
        date: prop.date({ label: "Date", required: true }),
        what: prop.text({ label: "What", required: true, maxLength: 50 }),
        points: prop.number({ label: "Points", required: true, min: -10000000, max: 10000000, guidance: "Earned is positive, spent is negative" }),
      },
      { label: "Line" },
    ),
    { label: "Activity", min: 0, max: 8 },
  ),
  tiers: prop.list(
    prop.object({ name: prop.text({ label: "Tier", required: true, maxLength: 16 }), from: prop.number({ label: "From (qualifying points)", required: true, min: 0, max: 100000000 }) }, { label: "Tier" }),
    { label: "Tiers", required: true, min: 2, max: 4, guidance: "Lowest first, the first from 0. Their medals are bronze, silver, gold and platinum, in order" },
  ),
  qualifying: prop.number({ label: "Qualifying points", required: true, min: 0, max: 100000000, guidance: "The points that count toward a tier this year" }),
  tierDeadline: prop.date({ label: "Tier year ends", required: true }),
  rewards: prop.list(
    prop.object(
      {
        name: prop.text({ label: "Reward", required: true, maxLength: 36 }),
        cost: prop.number({ label: "Points", required: true, min: 1, max: 100000000 }),
        image: field.image({ label: "Picture", required: true, aspect: { min: 1, max: 1 }, minWidth: 160, accepts: ["png", "jpeg"] }),
      },
      { label: "Reward" },
    ),
    { label: "Rewards", min: 0, max: 4 },
  ),
  expiring: prop.object(
    { points: prop.number({ label: "Points", required: true, min: 1, max: 100000000 }), on: prop.date({ label: "On", required: true }) },
    { label: "Expiring soon", guidance: "Points that expire next, and when. Leave it out when none do" },
  ),
  picture: field.image({ label: "Picture", aspect: { min: 2, max: 3 }, minWidth: 600, accepts: ["gif", "png", "jpeg"], guidance: "Optional, between the card and the activity" }),
  rewardsLink: prop.link({ label: "Rewards page", required: true }),
};

export function rewardsStatement(brand: Brand) {
  const lang = brand.lang ?? "en";
  const at = (d: string) => Date.parse(`${d}T00:00:00Z`);
  const pts = (n: number) => new Intl.NumberFormat(lang).format(n);
  const short = (t: number) => new Intl.DateTimeFormat(lang, { day: "numeric", month: "short", timeZone: "UTC" }).format(t);
  const day = (t: number) => new Intl.DateTimeFormat(lang, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(t);
  const month = (t: number) => new Intl.DateTimeFormat(lang, { month: "long", year: "numeric", timeZone: "UTC" }).format(t);
  const small = { fontSize: token("fontSizes.small"), color: token("colors.muted") } as const;
  const caps = { fontSize: token("fontSizes.small"), fontWeight: 700, letterSpacing: 2, textTransform: "uppercase" } as const;
  const onCard = { color: token("colors.primaryForeground") } as const;
  const dashedRule = { borderTop: { width: 1, style: "dashed", color: token("colors.border") } } as const;
  const medal = (i: number, size: number) => <Image src={{ src: `${ART}medal-${MEDALS[i]}.png`, width: 192, height: 192 }} alt={`${MEDALS[i]} medal`} style={{ width: size }} />;

  return template({
    id: "emails.RewardsStatement",
    version: "1.0.0",
    label: "Rewards statement",
    description: "A loyalty statement laid out like the membership card: the balance worked out from the activity, tier medals and progress, rewards marked redeemable or how far to go, and expiring points",
    guidance: "Give the opening balance, the period's activity, the tiers and the rewards; the template works out the balance and progress, and refuses numbers that don't add up.",
    root: "Email",
    fields,
    rules: {
      plugins: { lint: lint({ kind: "transactional" }) },
      require: { lint: ["preview-text", "link-text", "alt-text", "contrast", "text-size", "lang"], core: ["layout/overflow"] },
      links: { domains: [...brand.links.domains] },
    },
    example: {
      program: "Halcyon Club",
      member: { name: "Noor Haddad", number: "HC 4417 2093" },
      periodFrom: "2026-11-01",
      periodTo: "2026-11-30",
      sentOn: "2026-12-01",
      openingBalance: 12000,
      activity: [{ date: "2026-11-14", what: "Flight DUB to LIS", points: 1240 }],
      tiers: [{ name: "Blue", from: 0 }, { name: "Silver", from: 15000 }],
      qualifying: 9200,
      tierDeadline: "2026-12-31",
      rewards: [],
      rewardsLink: `${brand.links.site}/club/rewards`,
    },
    render: (v) => {
      const from = at(v.periodFrom);
      const to = at(v.periodTo);
      const sent = at(v.sentOn);
      if (to < from) throw new Error(`periodTo (${v.periodTo}) is before periodFrom (${v.periodFrom})`);
      if (sent < to) throw new Error(`the statement goes out (${v.sentOn}) before its period ends (${v.periodTo})`);
      v.activity.forEach((a, i) => {
        if (at(a.date) < from || at(a.date) > to) throw new Error(`activity[${i}] (${a.what}, ${a.date}) isn't in the statement period, ${v.periodFrom} to ${v.periodTo}`);
        if (a.points === 0) throw new Error(`activity[${i}] (${a.what}) is 0 points: leave it out`);
      });
      if (v.tiers[0].from !== 0) throw new Error(`the first tier has to start at 0 points, and ${v.tiers[0].name} starts at ${v.tiers[0].from}`);
      v.tiers.forEach((t, i) => {
        if (i > 0 && t.from <= v.tiers[i - 1].from) throw new Error(`tiers[${i}] (${t.name}, from ${t.from}) doesn't start above ${v.tiers[i - 1].name} (${v.tiers[i - 1].from}): list tiers lowest first`);
      });
      const earned = v.activity.filter((a) => a.points > 0).reduce((s, a) => s + a.points, 0);
      const spent = Math.abs(v.activity.filter((a) => a.points < 0).reduce((s, a) => s + a.points, 0));
      const balance = v.openingBalance + earned - spent;
      if (balance < 0) throw new Error(`the activity spends ${pts(spent)} points from ${pts(v.openingBalance + earned)}: the balance can't go below 0`);
      if (v.expiring && v.expiring.points > balance) throw new Error(`expiring.points (${v.expiring.points}) is more than the balance (${balance})`);
      if (v.expiring && at(v.expiring.on) <= sent) throw new Error(`expiring.on (${v.expiring.on}) has already passed when this goes out (${v.sentOn})`);
      if (at(v.tierDeadline) < sent) throw new Error(`tierDeadline (${v.tierDeadline}) has passed`);

      const tierIndex = v.tiers.reduce((k, t, i) => (v.qualifying >= t.from ? i : k), 0);
      const tier = v.tiers[tierIndex];
      const next = v.tiers[tierIndex + 1];
      const toNext = next ? next.from - v.qualifying : 0;
      const span = next ? next.from - tier.from : 1;
      const done = next ? v.qualifying - tier.from : 1;
      const first = v.member.name.split(/\s+/)[0];
      const affordable = v.rewards.filter((r) => r.cost <= balance).length;
      const subject = `Your ${v.program} statement for ${month(to)}: ${pts(balance)} points`;
      const preview = `${earned ? `You earned ${pts(earned)} points` : "No new points"} in ${month(to)}.${next ? ` ${pts(toNext)} more qualifying points to ${next.name}.` : ` You're at our top tier, ${tier.name}.`}${affordable ? ` ${affordable} reward${affordable === 1 ? "" : "s"} within reach.` : ""}`;

      return (
        <Email width={600} title={subject} previewText={preview} lang={lang} dir={brand.dir} theme={brand.theme} fonts={brand.fonts}
          style={{ backgroundColor: token("colors.surface"), color: token("colors.foreground"), fontSize: token("fontSizes.body"), lineHeight: token("lineHeights.body") }}>
          <Column style={{ padding: [token("spacing.lg"), token("spacing.md")], gap: token("spacing.md"), mobile: { padding: [token("spacing.md"), token("spacing.xs")] } }}>
            <Row stackOnMobile={false} style={{ alignItems: "center", gap: token("spacing.md") }}>
              <Column>
                <Image src={{ src: brand.logo.src, width: brand.logo.width, height: brand.logo.height }} alt={brand.logo.alt} style={{ width: 150 }} />
              </Column>
              <Column>
                <Text style={{ ...small, textAlign: "right" }}>{`Statement · ${month(to)}`}</Text>
              </Column>
            </Row>

            <Column style={{ backgroundColor: token("colors.primary"), borderRadius: token("radii.md"), padding: token("spacing.lg"), gap: token("spacing.md"), mobile: { padding: token("spacing.md") } }}>
              <Row stackOnMobile={false} style={{ alignItems: "start", gap: token("spacing.md") }}>
                <Column style={{ gap: 2 }}>
                  <Text field="program" style={{ ...onCard, ...caps }}>{v.program}</Text>
                  <Text field="member.name" style={{ ...onCard, fontSize: 20, fontWeight: 700 }}>{v.member.name}</Text>
                  <Text field="member.number" style={{ ...onCard, fontSize: token("fontSizes.small"), letterSpacing: 2 }}>{v.member.number}</Text>
                </Column>
                <Column style={{ width: 96, alignItems: "center", textAlign: "center", gap: 2 }}>
                  {medal(tierIndex, 72)}
                  <Text field="qualifying" style={{ ...onCard, ...caps }}>{tier.name}</Text>
                </Column>
              </Row>
              <Column style={{ gap: 0 }}>
                <Text style={{ ...onCard, fontSize: token("fontSizes.small") }}>Your balance</Text>
                <Text field="openingBalance" style={{ ...onCard, fontFamily: token("fonts.heading"), fontSize: 52, fontWeight: 700, lineHeight: 1.05, letterSpacing: -1 }}>{pts(balance)}</Text>
                <Text style={{ ...onCard, fontSize: token("fontSizes.small") }}>{`points on ${day(to)}`}</Text>
              </Column>
              <Row stackOnMobile={false} style={{ gap: token("spacing.sm") }}>
                <Column style={{ padding: [token("spacing.xs"), token("spacing.sm")], borderRadius: token("radii.sm"), border: { width: 1, style: "solid", color: token("colors.primaryForeground") } }}>
                  <Text style={{ ...onCard, fontSize: token("fontSizes.small") }}>{`Earned +${pts(earned)}`}</Text>
                </Column>
                <Column style={{ padding: [token("spacing.xs"), token("spacing.sm")], borderRadius: token("radii.sm"), border: { width: 1, style: "solid", color: token("colors.primaryForeground") } }}>
                  <Text style={{ ...onCard, fontSize: token("fontSizes.small") }}>{spent ? `Spent −${pts(spent)}` : "Spent 0"}</Text>
                </Column>
              </Row>
            </Column>

            <Column style={{ backgroundColor: token("colors.background"), borderRadius: token("radii.md"), border: { width: 1, style: "solid", color: token("colors.border") }, padding: token("spacing.lg"), gap: token("spacing.lg"), mobile: { padding: token("spacing.md") } }}>
              <Column style={{ gap: token("spacing.sm") }}>
                <Text style={{ fontWeight: 700 }}>{`Hi ${first},`}</Text>
                <Text>
                  {next
                    ? `You have ${pts(v.qualifying)} qualifying points this year. ${pts(toNext)} more by ${day(at(v.tierDeadline))} and you move up to ${next.name}.`
                    : `You have ${pts(v.qualifying)} qualifying points this year, and you're at our top tier, ${tier.name}.`}
                </Text>
              </Column>

              <Column style={{ gap: token("spacing.sm") }}>
                <Row stackOnMobile={false} style={{ alignItems: "end", gap: token("spacing.xs") }}>
                  {v.tiers.map((t, i) => (
                    <Column key={i} style={{ alignItems: "center", textAlign: "center", gap: 2 }}>
                      {medal(i, i === tierIndex ? 56 : 40)}
                      <Text field={`tiers[${i}].name`} style={{ ...small, fontWeight: i === tierIndex ? 700 : 400, color: i === tierIndex ? token("colors.foreground") : token("colors.muted") }}>{t.name}</Text>
                      <Text style={small}>{pts(t.from)}</Text>
                    </Column>
                  ))}
                </Row>
                {next ? (
                  <Row stackOnMobile={false} style={{ height: 12, borderRadius: 6, overflow: "hidden", backgroundColor: token("colors.surface"), border: { width: 1, style: "solid", color: token("colors.border") } }}>
                    {done > 0 ? <Column style={{ flex: done, height: 12, backgroundColor: token("colors.primary") }} /> : null}
                    <Column style={{ flex: Math.max(span - done, 1), height: 12 }} />
                  </Row>
                ) : null}
                {next ? <Text style={{ ...small, textAlign: "center" }}>{`${tier.name} → ${next.name}: ${pts(done)} of ${pts(span)}`}</Text> : null}
              </Column>

              {v.picture ? <Image field="picture" src={v.picture} alt={`Your ${v.program} activity in ${month(to)}`} style={{ width: "100%", borderRadius: token("radii.md") }} /> : null}

              {v.activity.length ? (
                <Column style={{ gap: 0, border: { width: 2, style: "dashed", color: token("colors.border") }, borderRadius: token("radii.md") }}>
                  <Row stackOnMobile={false} style={{ padding: [token("spacing.sm"), token("spacing.md")], gap: token("spacing.sm") }}>
                    <Column>
                      <Text style={{ ...caps, color: token("colors.muted") }}>{`Activity · ${short(from)} to ${short(to)}`}</Text>
                    </Column>
                  </Row>
                  <Divider style={dashedRule} />
                  {v.activity.map((a, i) => (
                    <Fragment key={i}>
                      <Row stackOnMobile={false} style={{ padding: [token("spacing.xs"), token("spacing.md")], gap: token("spacing.sm"), alignItems: "center" }}>
                        <Column style={{ width: 64 }}>
                          <Text field={`activity[${i}].date`} style={{ ...small, fontWeight: 700 }}>{short(at(a.date))}</Text>
                        </Column>
                        <Column>
                          <Text field={`activity[${i}].what`}>{a.what}</Text>
                        </Column>
                        <Column style={{ width: 110 }}>
                          <Text field={`activity[${i}].points`} style={{ textAlign: "right", fontWeight: 700, color: a.points > 0 ? token("colors.primary") : token("colors.muted") }}>{`${a.points > 0 ? "+" : "−"}${pts(Math.abs(a.points))}`}</Text>
                        </Column>
                      </Row>
                    </Fragment>
                  ))}
                  <Divider style={dashedRule} />
                  <Row stackOnMobile={false} style={{ padding: [token("spacing.sm"), token("spacing.md")], gap: token("spacing.sm") }}>
                    <Column>
                      <Text style={small}>{`Opening ${pts(v.openingBalance)} · earned +${pts(earned)} · spent ${spent ? `−${pts(spent)}` : "0"}`}</Text>
                    </Column>
                    <Column style={{ width: 130 }}>
                      <Text style={{ textAlign: "right", fontWeight: 700 }}>{`= ${pts(balance)}`}</Text>
                    </Column>
                  </Row>
                </Column>
              ) : null}

              {v.rewards.length ? (
                <Column style={{ gap: token("spacing.sm") }}>
                  <Heading level={2} style={{ fontSize: 22 }}>Your points could get you</Heading>
                  <Row style={{ gap: token("spacing.sm") }}>
                    {v.rewards.map((r, i) => {
                      const can = r.cost <= balance;
                      return (
                        <Column key={i} style={{ gap: 4, padding: token("spacing.sm"), borderRadius: token("radii.md"), border: can ? { width: 2, style: "solid", color: token("colors.primary") } : { width: 2, style: "dotted", color: token("colors.border") }, alignItems: "center", textAlign: "center" }}>
                          <Image field={`rewards[${i}].image`} src={r.image} alt={r.name} style={{ width: 80, borderRadius: token("radii.sm") }} />
                          <Text field={`rewards[${i}].name`} style={{ fontWeight: 700, fontSize: token("fontSizes.small") }}>{r.name}</Text>
                          <Text field={`rewards[${i}].cost`} style={small}>{`${pts(r.cost)} pts`}</Text>
                          <Text style={{ fontSize: token("fontSizes.small"), fontWeight: 700, color: can ? token("colors.primary") : token("colors.muted") }}>{can ? "✓ Yours to redeem" : `${pts(r.cost - balance)} to go`}</Text>
                        </Column>
                      );
                    })}
                  </Row>
                </Column>
              ) : null}

              {v.expiring ? (
                <Row stackOnMobile={false} style={{ gap: token("spacing.md"), alignItems: "center", padding: token("spacing.md"), borderRadius: token("radii.md"), border: { width: 2, style: "dotted", color: token("colors.primary") } }}>
                  <Column style={{ width: 44 }}>
                    <Image src={{ src: `${ART}icon-clock.png`, width: 192, height: 192 }} alt="" style={{ width: 44, borderRadius: 11 }} />
                  </Column>
                  <Column>
                    <Text field="expiring.points" style={{ fontWeight: 700 }}>{`${pts(v.expiring.points)} points expire on ${day(at(v.expiring.on))}`}</Text>
                    <Text style={small}>Use them on a reward before then, or they're gone.</Text>
                  </Column>
                </Row>
              ) : null}

              <Column style={{ alignItems: "center" }}>
                <Button field="rewardsLink" href={v.rewardsLink} style={{ borderRadius: token("radii.sm"), padding: [token("spacing.sm"), token("spacing.xl")], fontWeight: 700, fontSize: 17, mobile: { width: "100%" } }}>
                  {affordable ? "Redeem a reward →" : "See all rewards →"}
                </Button>
              </Column>
            </Column>

            <Column style={{ gap: token("spacing.xs"), alignItems: "center", textAlign: "center", padding: [token("spacing.sm"), token("spacing.md")] }}>
              <Text style={small}>
                {`Your ${v.program} statement, sent monthly. `}
                <Link href={brand.links.preferences}>Choose your emails</Link>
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

export default rewardsStatement(brand);
