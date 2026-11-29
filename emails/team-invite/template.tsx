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
 * A screenshot of the workspace (`preview`, which can be an animated GIF) sits between the note and the role. It's made
 * from a brand (`teamInvite(brand)`), which sets its colors, fonts and logo, and the domains its links may go to.
 */
import { Button, Column, Email, Heading, Image, Link, Row, Span, Text, prop, token } from "@hyper-elements/react";
import { field, template } from "@hyper-elements/react/template";
import { lint } from "@hyper-elements/lint";
import type { Brand } from "../../_brand";
import { brand } from "../../_brands/orbit";

const DAY = 86_400_000;
const ART = "https://hyperelements.dev/generated/gallery/assets/illustrations/";
const avatar = (label: string) => field.image({ label, aspect: { min: 1, max: 1 }, minWidth: 96, accepts: ["png", "jpeg"] });

/** What each role can and can't do: the email says this, so the filler doesn't have to. */
const ROLES = {
  viewer: { name: "viewer", can: ["See every project and file", "Leave comments and reactions"], cannot: ["Edit or delete work", "Invite people or see billing"] },
  member: { name: "member", can: ["Create and edit projects", "Comment, share and upload files"], cannot: ["Remove people", "See or change billing"] },
  admin: { name: "admin", can: ["Everything a member can do", "Invite and remove people", "Manage billing and plans"], cannot: [] as string[] },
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
  about: prop.text({ label: "What the workspace is for", maxLength: 120, guidance: "Optional, a short phrase: 'planning the spring launch'" }),
  role: prop.choice(["viewer", "member", "admin"], { label: "Role", required: true }),
  note: prop.text({ label: "Personal note", maxLength: 180, guidance: "Optional, in the inviter's words" }),
  preview: field.image({ label: "Workspace picture", aspect: { min: 1.5, max: 2.2 }, minWidth: 600, accepts: ["gif", "png", "jpeg"], guidance: "Optional: a screenshot of the workspace (a GIF can move)" }),
  members: prop.list(
    prop.object({ name: prop.text({ label: "Name", required: true, maxLength: 24 }), avatar: avatar("Photo") }, { label: "Member" }),
    { label: "Some of the team", min: 0, max: 5, guidance: "Up to five people already in it, to show who they'll work with" },
  ),
  memberCount: prop.number({ label: "Members", required: true, min: 1, max: 100000, guidance: "How many people are in the workspace now" }),
  sentOn: prop.date({ label: "Sent", required: true }),
  expiresOn: prop.date({ label: "Expires", required: true, guidance: "The last day the invite works, 1 to 30 days after it's sent" }),
  acceptLink: prop.link({ label: "Accept page", required: true }),
};

export function teamInvite(brand: Brand) {
  const lang = brand.lang ?? "en";
  const day = (t: number) => new Intl.DateTimeFormat(lang, { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" }).format(t);
  const short = (t: number) => new Intl.DateTimeFormat(lang, { month: "short", day: "numeric", timeZone: "UTC" }).format(t);
  const count = (n: number) => new Intl.NumberFormat(lang).format(n);
  const small = { fontSize: token("fontSizes.small"), color: token("colors.muted") } as const;
  const label = { fontSize: token("fontSizes.small"), fontWeight: 700, letterSpacing: 1.2, textTransform: "uppercase", color: token("colors.muted") } as const;
  const onBand = { color: token("colors.primaryForeground") } as const;
  const initials = (name: string) => name.split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();
  const icon = (name: string, size = 48) => <Image src={{ src: `${ART}icon-${name}.png`, width: 192, height: 192 }} alt="" style={{ width: size, borderRadius: size / 4 }} />;

  return template({
    id: "emails.TeamInvite",
    version: "1.0.0",
    label: "Team invite",
    description: "An invite to a workspace: who sent it, a picture of the workspace, the team's faces, what the role can and can't do, and when it expires",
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
      const a = role.name === "admin" ? "an" : "a";
      const first = v.inviter.name.split(/\s+/)[0];
      const others = v.memberCount - v.members.length;
      const firstNames = v.members.map((m) => m.name.split(/\s+/)[0]);
      const who = firstNames.length
        ? `${firstNames.join(", ")}${others > 0 ? ` and ${count(others)} other${others === 1 ? "" : "s"}` : ""}`
        : `${count(v.memberCount)} ${v.memberCount === 1 ? "person" : "people"}`;
      const verb = v.memberCount === 1 && !firstNames.length ? "is" : firstNames.length === 1 && others === 0 ? "is" : "are";
      const subject = `${first} invited you to ${v.team} on ${brand.name}`;
      const preview = `Join ${v.team} as ${a} ${role.name}. ${who} ${verb} already there. The invite works until ${day(expires)}.`;
      const face = (name: string, src: { src: string; width: number; height: number } | undefined, size: number, bind?: string, ring = false) =>
        src ? (
          <Image field={bind} src={src} alt={name} style={{ width: size, borderRadius: size / 2 }} />
        ) : (
          <Column style={{ width: size, padding: [Math.round((size - Math.round(size / 2.6)) / 2), 0], borderRadius: size / 2, backgroundColor: ring ? token("colors.primaryForeground") : token("colors.primary"), alignItems: "center", textAlign: "center" }}>
            <Text style={{ color: ring ? token("colors.primary") : token("colors.primaryForeground"), fontWeight: 700, fontSize: Math.round(size / 2.6), lineHeight: 1 }}>{initials(name)}</Text>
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
                <Text style={{ ...small, textAlign: "right" }}>{`Invite from ${first}`}</Text>
              </Column>
            </Row>

            <Column style={{ backgroundColor: token("colors.background"), borderRadius: token("radii.md"), border: { width: 1, style: "solid", color: token("colors.border") }, overflow: "hidden" }}>
              <Column style={{ backgroundColor: token("colors.primary"), padding: [token("spacing.xl"), token("spacing.lg")], gap: token("spacing.md"), mobile: { padding: [token("spacing.lg"), token("spacing.md")] } }}>
                <Column style={{ gap: token("spacing.xs") }}>
                  <Text style={{ ...onBand, fontSize: token("fontSizes.small"), fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase" }}>Workspace invite</Text>
                  <Heading level={1} style={{ ...onBand, fontSize: 32, lineHeight: 1.15 }}>{`Join ${v.team} on ${brand.name}`}</Heading>
                </Column>
                <Row stackOnMobile={false} style={{ gap: token("spacing.sm"), alignItems: "center" }}>
                  <Column style={{ width: 56 }}>{face(v.inviter.name, v.inviter.avatar, 56, "inviter.avatar", true)}</Column>
                  <Column>
                    <Text field="inviter.name" style={{ ...onBand, fontWeight: 700 }}>{v.inviter.name}</Text>
                    <Text field="inviter.email" style={{ ...onBand, fontSize: token("fontSizes.small") }}>{v.inviter.email}</Text>
                  </Column>
                  <Column style={{ width: 150 }}>
                    <Text field="role" style={{ ...onBand, textAlign: "right", fontWeight: 700 }}>{`As ${a} ${role.name}`}</Text>
                    <Text field="expiresOn" style={{ ...onBand, textAlign: "right", fontSize: token("fontSizes.small") }}>{`Until ${short(expires)}`}</Text>
                  </Column>
                </Row>
              </Column>

              <Column style={{ padding: token("spacing.lg"), gap: token("spacing.lg"), mobile: { padding: token("spacing.md") } }}>
                <Column style={{ gap: token("spacing.sm") }}>
                  <Text style={{ fontWeight: 700 }}>Hi there,</Text>
                  <Text field="about">
                    {`${v.inviter.name} has invited you to ${v.team}, a workspace on ${brand.name}${v.about ? ` for ${v.about}` : ""}. ${who} ${verb} already in it, and you'd join as ${a} ${role.name}.`}
                  </Text>
                  {v.note ? (
                    <Row stackOnMobile={false} style={{ gap: token("spacing.sm"), padding: token("spacing.md"), borderRadius: token("radii.md"), backgroundColor: token("colors.surface") }}>
                      <Column style={{ width: 40 }}>{face(v.inviter.name, v.inviter.avatar, 40)}</Column>
                      <Column style={{ gap: 2 }}>
                        <Text field="note" style={{ fontStyle: "italic" }}>{`“${v.note}”`}</Text>
                        <Text style={{ ...small, fontWeight: 700 }}>{first}</Text>
                      </Column>
                    </Row>
                  ) : null}
                </Column>

                {v.preview ? (
                  <Column style={{ gap: token("spacing.xs") }}>
                    <Image field="preview" src={v.preview} alt={`A look inside ${v.team} on ${brand.name}`} style={{ width: "100%", borderRadius: token("radii.md") }} />
                    <Text style={{ ...small, textAlign: "center" }}>{`Inside ${v.team}`}</Text>
                  </Column>
                ) : null}

                <Column style={{ gap: token("spacing.sm"), alignItems: "center", textAlign: "center" }}>
                  <Button field="acceptLink" href={v.acceptLink} style={{ borderRadius: token("radii.sm"), padding: [token("spacing.sm"), token("spacing.xl")], fontWeight: 700, fontSize: 18, mobile: { width: "100%" } }}>
                    {`Join ${v.team} →`}
                  </Button>
                  <Text style={small}>{`For ${v.invitee} · works until ${day(expires)}`}</Text>
                </Column>

                {v.members.length ? (
                  <Column style={{ gap: token("spacing.sm") }}>
                    <Text style={label}>{`Who you'll work with · ${count(v.memberCount)}`}</Text>
                    <Row stackOnMobile={false} style={{ gap: token("spacing.xs") }}>
                      {v.members.map((m, i) => (
                        <Column key={i} style={{ width: 76, alignItems: "center", textAlign: "center", gap: 4 }}>
                          {face(m.name, m.avatar, 56, `members[${i}].avatar`)}
                          <Text field={`members[${i}].name`} style={{ ...small, fontWeight: 700 }}>{m.name.split(/\s+/)[0]}</Text>
                        </Column>
                      ))}
                      {others > 0 ? (
                        <Column style={{ width: 76, alignItems: "center", textAlign: "center", gap: 4 }}>
                          <Column style={{ width: 56, padding: [17, 0], borderRadius: 28, backgroundColor: token("colors.surface"), border: { width: 2, style: "dashed", color: token("colors.border") }, alignItems: "center", textAlign: "center" }}>
                            <Text field="memberCount" style={{ fontWeight: 700, fontSize: 18, lineHeight: 1 }}>{`+${count(others)}`}</Text>
                          </Column>
                          <Text style={small}>more</Text>
                        </Column>
                      ) : null}
                    </Row>
                  </Column>
                ) : null}

                <Column style={{ gap: token("spacing.sm"), padding: token("spacing.lg"), borderRadius: token("radii.md"), backgroundColor: token("colors.surface"), mobile: { padding: token("spacing.md") } }}>
                  <Row stackOnMobile={false} style={{ gap: token("spacing.sm"), alignItems: "center" }}>
                    <Column style={{ width: 48 }}>{icon("key")}</Column>
                    <Column>
                      <Heading level={2} style={{ fontSize: 20 }}>{`What ${a} ${role.name} can do`}</Heading>
                    </Column>
                  </Row>
                  {role.can.map((c, i) => (
                    <Text key={`c${i}`}>
                      <Span style={{ color: token("colors.primary"), fontWeight: 700 }}>{"✓  "}</Span>
                      {c}
                    </Text>
                  ))}
                  {role.cannot.map((c, i) => (
                    <Text key={`n${i}`} style={{ color: token("colors.muted") }}>{`✕  ${c}`}</Text>
                  ))}
                </Column>

                <Row stackOnMobile={false} style={{ gap: token("spacing.sm"), alignItems: "center" }}>
                  <Column style={{ width: 48 }}>{icon("shield")}</Column>
                  <Column>
                    <Text style={{ fontWeight: 700 }}>Is this really from your team?</Text>
                    <Text style={small}>{`${first} sent it from ${v.inviter.email} to ${v.invitee}. ${brand.name} will never ask for your password by email. Not expecting it? Ignore it: it stops working after ${short(expires)}.`}</Text>
                  </Column>
                </Row>
              </Column>
            </Column>

            <Column style={{ gap: token("spacing.xs"), alignItems: "center", textAlign: "center", padding: [token("spacing.sm"), token("spacing.md")] }}>
              <Text style={small}>
                {"Questions? "}
                <Link href={brand.links.help}>Get help from {brand.name}</Link>.
              </Text>
              <Text style={small}>{[brand.legal?.entity ?? brand.name, brand.address].filter(Boolean).join(" · ")}</Text>
            </Column>
          </Column>
        </Email>
      );
    },
  });
}

export default teamInvite(brand);
