/**
 * Team invite: the email someone gets when a teammate invites them into a workspace. Invites are a favourite disguise
 * for phishing, so this one says plainly who sent it, which address it's for, what the role can and can't do, and
 * when it expires, and its links can only go to the brand's own domains.
 *
 * - What the role allows is worked out from `role` (viewer, member, admin), not written by hand, so an "admin" invite
 *   always says it can manage billing and remove people.
 * - The faces shown are real members (`members`, with `memberCount` for the rest); the template refuses a count
 *   smaller than the faces it's given.
 * - An invite has to expire, 1 to 30 days after it's sent, and one that's already expired is refused.
 *
 * It opens with an animated illustration (a GIF whose first frame works alone, for Outlook); `illustration` swaps it.
 * It's made from a brand (`teamInvite(brand)`), which sets its colors, fonts and logo, and the domains its links may
 * go to.
 */
import { Fragment } from "react";
import { Button, Column, Divider, Email, Heading, Image, Link, Row, Text, prop, token } from "@hyper-elements/react";
import { field, template } from "@hyper-elements/react/template";
import { lint } from "@hyper-elements/lint";
import type { Brand } from "../../_brand";
import { brand } from "../../_brands/orbit";

const DAY = 86_400_000;
const ART = "https://hyperelements.dev/generated/gallery/assets/illustrations/";
const avatar = (label: string) => field.image({ label, aspect: { min: 1, max: 1 }, minWidth: 96, accepts: ["png", "jpeg"] });

/** What each role can and can't do: the email says this, so the filler doesn't have to. */
const ROLES = {
  viewer: { name: "Viewer", can: ["See every project and file", "Leave comments"], cannot: ["Edit or delete work", "Invite people or see billing"] },
  member: { name: "Member", can: ["Create and edit projects", "Comment and share links"], cannot: ["Remove people", "See or change billing"] },
  admin: { name: "Admin", can: ["Everything a member can do", "Invite and remove people", "Manage billing and plans"], cannot: [] as string[] },
} as const;

const fields = {
  inviter: prop.object(
    {
      name: prop.text({ label: "Name", required: true, maxLength: 40 }),
      email: prop.text({ label: "Email", required: true, pattern: "^[^@\\s]+@[^@\\s]+\\.[a-z]{2,}$" }),
      avatar: avatar("Photo"),
    },
    { label: "Who invited them", required: true },
  ),
  invitee: prop.text({ label: "Invited address", required: true, pattern: "^[^@\\s]+@[^@\\s]+\\.[a-z]{2,}$", guidance: "The address the invite is for" }),
  team: prop.text({ label: "Workspace", required: true, maxLength: 40, guidance: "The team or workspace name: Northwind Design" }),
  role: prop.choice(["viewer", "member", "admin"], { label: "Role", required: true }),
  note: prop.text({ label: "Personal note", maxLength: 180, guidance: "Optional, in the inviter's words" }),
  members: prop.list(
    prop.object({ name: prop.text({ label: "Name", required: true, maxLength: 24 }), avatar: avatar("Photo") }, { label: "Member" }),
    { label: "Some of the team", min: 0, max: 5, guidance: "Up to five people already in it, to show who they'll work with" },
  ),
  memberCount: prop.number({ label: "Members", required: true, min: 1, max: 100000, guidance: "How many people are in the workspace now" }),
  sentOn: prop.date({ label: "Sent", required: true }),
  expiresOn: prop.date({ label: "Expires", required: true, guidance: "The last day the invite works, 1 to 30 days after it's sent" }),
  acceptLink: prop.link({ label: "Accept page", required: true }),
  illustration: field.image({ label: "Illustration", aspect: { min: 2, max: 2 }, minWidth: 600, accepts: ["gif", "png", "jpeg"], guidance: "A 2:1 picture to open with. Leave it out for the built-in animation" }),
};

export function teamInvite(brand: Brand) {
  const lang = brand.lang ?? "en";
  const day = (t: number) => new Intl.DateTimeFormat(lang, { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" }).format(t);
  const count = (n: number) => new Intl.NumberFormat(lang).format(n);
  const small = { fontSize: token("fontSizes.small"), color: token("colors.muted") } as const;
  const label = { fontSize: token("fontSizes.small"), fontWeight: 700, letterSpacing: 1.2, textTransform: "uppercase", color: token("colors.muted") } as const;
  const onBand = { color: token("colors.primaryForeground") } as const;
  const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();

  return template({
    id: "emails.TeamInvite",
    version: "1.0.0",
    label: "Team invite",
    description: "An invite to a workspace, with an animated illustration, the team's faces, what the role can do, who sent it and when it expires",
    guidance: "Give who invited whom, to which workspace and role, and some of the team; the template writes the invite and the role's permissions.",
    root: "Email",
    fields,
    rules: {
      plugins: { lint: lint({ kind: "transactional" }) },
      require: { lint: ["preview-text", "link-text", "alt-text", "contrast", "text-size", "lang"], core: ["layout/overflow"] },
      links: { domains: [...brand.links.domains] },
    },
    example: {
      inviter: { name: "Maya Patel", email: "maya@northwind.example" },
      invitee: "leo@northwind.example",
      team: "Northwind Design",
      role: "member",
      members: [],
      memberCount: 12,
      sentOn: "2026-11-29",
      expiresOn: "2026-12-06",
      acceptLink: `${brand.links.site}/invite/accept`,
    },
    render: (v) => {
      const sent = Date.parse(`${v.sentOn}T00:00:00Z`);
      const expires = Date.parse(`${v.expiresOn}T00:00:00Z`);
      const days = Math.round((expires - sent) / DAY);
      if (days < 1) throw new Error(`expiresOn (${v.expiresOn}) has to be after sentOn (${v.sentOn}): an invite that's already expired can't be accepted`);
      if (days > 30) throw new Error(`the invite lasts ${days} days: an invite link should expire within 30 days, so an old email can't be used to get in`);
      if (v.memberCount < v.members.length) throw new Error(`memberCount (${v.memberCount}) is smaller than the ${v.members.length} members shown`);
      if (v.invitee.toLowerCase() === v.inviter.email.toLowerCase()) throw new Error(`the invite is addressed to the inviter's own address`);

      const role = ROLES[v.role];
      const first = v.inviter.name.split(/\s+/)[0];
      const others = v.memberCount - v.members.length;
      const who = v.members.length
        ? `${v.members.map((m) => m.name).join(", ")}${others > 0 ? ` and ${count(others)} other${others === 1 ? "" : "s"}` : ""}`
        : `${count(v.memberCount)} ${v.memberCount === 1 ? "person" : "people"}`;
      const subject = `${first} invited you to ${v.team} on ${brand.name}`;
      const preview = `Join ${v.team} as ${role.name.toLowerCase()}. ${who} ${v.memberCount === 1 ? "is" : "are"} already there. The invite works until ${day(expires)}.`;
      const face = (name: string, src: { src: string; width: number; height: number } | undefined, size: number, bind?: string) =>
        src ? (
          <Image field={bind} src={src} alt={name} style={{ width: size, borderRadius: size / 2 }} />
        ) : (
          <Column style={{ width: size, padding: [Math.round((size - Math.round(size / 2.6)) / 2), 0], borderRadius: size / 2, backgroundColor: token("colors.primary"), alignItems: "center", textAlign: "center" }}>
            <Text style={{ ...onBand, fontWeight: 700, fontSize: Math.round(size / 2.6), lineHeight: 1 }}>{initials(name)}</Text>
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
                <Text style={{ ...small, textAlign: "right" }}>Workspace invite</Text>
              </Column>
            </Row>

            <Column style={{ backgroundColor: token("colors.background"), borderRadius: token("radii.md"), border: { width: 1, style: "solid", color: token("colors.border") }, overflow: "hidden" }}>
              <Image
                field="illustration"
                src={v.illustration ?? { src: `${ART}team-invite.gif`, width: 1040, height: 520 }}
                alt={`${first} waving you in through an open door, with the team cheering`}
                style={{ width: "100%" }}
              />

              <Column style={{ padding: [token("spacing.lg"), token("spacing.lg"), token("spacing.md")], gap: token("spacing.md"), alignItems: "center", textAlign: "center", mobile: { padding: token("spacing.md") } }}>
                {face(v.inviter.name, v.inviter.avatar, 72, "inviter.avatar")}
                <Heading level={1} style={{ fontSize: 30, lineHeight: 1.2 }}>{`${first} invited you to join ${v.team}`}</Heading>
                <Text field="inviter.email" style={small}>{`${v.inviter.name} · ${v.inviter.email}`}</Text>
                {v.note ? (
                  <Column style={{ backgroundColor: token("colors.surface"), borderRadius: token("radii.md"), padding: [token("spacing.sm"), token("spacing.md")], border: { width: 2, style: "solid", color: token("colors.primary") } }}>
                    <Text field="note" style={{ fontStyle: "italic" }}>{`“${v.note}”`}</Text>
                    <Text style={{ ...small, fontWeight: 700 }}>{`— ${first}`}</Text>
                  </Column>
                ) : null}
                <Button field="acceptLink" href={v.acceptLink} style={{ borderRadius: token("radii.sm"), padding: [token("spacing.sm"), token("spacing.xl")], fontWeight: 700, fontSize: 18, mobile: { width: "100%" } }}>
                  {`Join ${v.team} →`}
                </Button>
                <Text field="expiresOn" style={small}>{`This invite is for ${v.invitee} and works until ${day(expires)}.`}</Text>
              </Column>

              {v.members.length ? (
                <Column style={{ padding: [0, token("spacing.lg"), token("spacing.lg")], gap: token("spacing.sm"), alignItems: "center", textAlign: "center", mobile: { padding: [0, token("spacing.md"), token("spacing.md")] } }}>
                  <Text style={label}>{`Who's there · ${count(v.memberCount)}`}</Text>
                  <Row stackOnMobile={false} style={{ gap: token("spacing.sm"), justifyContent: "center" }}>
                    {v.members.map((m, i) => (
                      <Column key={i} style={{ width: 72, alignItems: "center", gap: 4 }}>
                        {face(m.name, m.avatar, 56, `members[${i}].avatar`)}
                        <Text field={`members[${i}].name`} style={{ ...small, fontWeight: 700 }}>{m.name.split(/\s+/)[0]}</Text>
                      </Column>
                    ))}
                    {others > 0 ? (
                      <Column style={{ width: 72, alignItems: "center", gap: 4 }}>
                        <Column style={{ width: 56, padding: [17, 0], borderRadius: 28, backgroundColor: token("colors.surface"), border: { width: 2, style: "dashed", color: token("colors.border") }, alignItems: "center", textAlign: "center" }}>
                          <Text field="memberCount" style={{ fontWeight: 700, fontSize: 18, lineHeight: 1 }}>{`+${count(others)}`}</Text>
                        </Column>
                        <Text style={small}>more</Text>
                      </Column>
                    ) : null}
                  </Row>
                </Column>
              ) : null}

              <Column style={{ backgroundColor: token("colors.primary"), padding: [token("spacing.lg"), token("spacing.lg")], gap: token("spacing.sm"), mobile: { padding: token("spacing.md") } }}>
                <Text style={{ ...onBand, fontSize: token("fontSizes.small"), fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase" }}>Your role</Text>
                <Heading level={2} style={{ ...onBand, fontSize: 24 }}>{`You'll join as ${role.name.toLowerCase() === "admin" ? "an admin" : `a ${role.name.toLowerCase()}`}`}</Heading>
                <Row style={{ gap: token("spacing.md") }}>
                  <Column style={{ gap: 4 }}>
                    {role.can.map((c, i) => (
                      <Text key={i} field="role" style={onBand}>{`✓  ${c}`}</Text>
                    ))}
                  </Column>
                  {role.cannot.length ? (
                    <Column style={{ gap: 4 }}>
                      {role.cannot.map((c, i) => (
                        <Fragment key={i}>
                          <Text style={onBand}>{`✕  ${c}`}</Text>
                        </Fragment>
                      ))}
                    </Column>
                  ) : null}
                </Row>
              </Column>
            </Column>

            <Column style={{ gap: token("spacing.xs"), alignItems: "center", textAlign: "center", padding: [token("spacing.sm"), token("spacing.md")] }}>
              <Text style={small}>
                {`Not expecting this? You can ignore it: nothing happens, and it stops working after ${day(expires)}. `}
                <Link href={brand.links.help}>Get help from {brand.name}</Link>.
              </Text>
              <Divider style={{ borderTop: { width: 1, style: "solid", color: token("colors.border") } }} />
              <Text style={small}>{[brand.legal?.entity ?? brand.name, brand.address].filter(Boolean).join(" · ")}</Text>
            </Column>
          </Column>
        </Email>
      );
    },
  });
}

export default teamInvite(brand);
