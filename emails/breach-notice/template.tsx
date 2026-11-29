/**
 * Data breach notice: the email a company sends people whose personal information was exposed. The law says what it
 * has to contain (GDPR Article 34 in the EU and UK; each US state's breach law, most of them alike): what happened and
 * when, what information was involved, what the company has done, what the person can do, and who to contact. Every
 * one of those is a required field here, so none can be left out.
 *
 * It also stops the things breach notices are criticised for:
 * - **Spin.** "Out of an abundance of caution", "sophisticated attack", "we take your security seriously" and
 *   "isolated incident" are refused in the description: say what happened.
 * - **Generic advice.** The template writes "What you can do" itself, from the kinds of data involved: a password
 *   gets "change it, and anywhere you reused it"; a government ID in the US gets the free fraud alert and credit
 *   freeze, with the three bureaus' numbers; an email address gets a warning about phishing that copies this notice.
 * - **Hidden delay.** The notice states when the incident was found and how many days later it's being sent.
 * - **Phishing look-alikes.** It has no "sign in" button, tells the reader to type the site's address themselves, and
 *   writes the contact address on the brand's own domain itself.
 * - **Missing remedies.** A US notice where a government ID was involved must offer at least 12 months of free credit
 *   monitoring (several states require it); an EU/UK notice must name the data protection authority.
 *
 * Its PDF twin, `documents/breach-letter`, takes the same facts for the letter some laws require by post. It's made
 * from a brand (`breachNotice(brand)`). It isn't legal advice.
 */
import { Fragment } from "react";
import { Column, Divider, Email, Heading, Image, Link, List, ListItem, Row, Span, Text, prop, token } from "@hyper-elements/react";
import { template } from "@hyper-elements/react/template";
import type { ReactNode } from "react";
import { lint } from "@hyper-elements/lint";
import type { Brand } from "../../_brand";
import { brand } from "../../_brands/orbit";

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
const DATA = ["name", "email", "phone", "address", "birth-date", "password", "payment-card", "bank-account", "government-id", "health", "activity"] as const;
type Data = (typeof DATA)[number];
const LABEL: Record<Data, string> = {
  name: "Your name",
  email: "Your email address",
  phone: "Your phone number",
  address: "Your postal address",
  "birth-date": "Your date of birth",
  password: "Your password, stored encrypted (hashed)",
  "payment-card": "Payment card details",
  "bank-account": "Bank account details",
  "government-id": "A government ID number (such as a Social Security or passport number)",
  health: "Health information",
  activity: "How you used the service (activity logs)",
};
/** Phrases breach notices are criticised for: they play the incident down instead of describing it. */
const SPIN = "^(?![\\s\\S]*(abundance of caution|sophisticated|take (your |the )?(privacy|security|data)[a-z ]{0,20} seriously|isolated incident|no evidence (of|that)[a-z ]{0,20}misuse|highly secure))[\\s\\S]{40,600}$";

const fields = {
  reference: prop.text({ label: "Reference", required: true, pattern: "^[A-Z0-9-]{4,20}$", guidance: "The notice's reference, to quote when contacting you: SEC-2026-11" }),
  customer: prop.text({ label: "Name", required: true, maxLength: 60, guidance: "The person's name, as on their account" }),
  happened: prop.text({
    label: "What happened",
    required: true,
    pattern: SPIN,
    guidance: "Two to four plain sentences: who got in, how, and to what. 40 to 600 characters. No 'abundance of caution', 'sophisticated' or 'we take security seriously'",
  }),
  startedOn: prop.date({ label: "Started", required: true, guidance: "When the incident started, or the earliest date it could have, YYYY-MM-DD" }),
  endedOn: prop.date({ label: "Ended", guidance: "When it was stopped, YYYY-MM-DD. Leave it out if it isn't contained yet" }),
  foundOn: prop.date({ label: "Found", required: true, guidance: "When the company found out, YYYY-MM-DD" }),
  sentOn: prop.date({ label: "Notice sent", required: true }),
  involved: prop.list(prop.choice([...DATA], { label: "Kind of data", required: true }), {
    label: "Information involved",
    required: true,
    min: 1,
    max: 11,
    guidance: "Every kind of this person's information that was, or may have been, exposed",
  }),
  notInvolved: prop.list(prop.choice([...DATA], { label: "Kind of data", required: true }), {
    label: "Not involved",
    min: 0,
    max: 11,
    guidance: "Kinds the company has confirmed were not exposed, where people will worry about them: payment-card, password",
  }),
  done: prop.list(prop.text({ label: "Step", required: true, maxLength: 180 }), {
    label: "What we've done",
    required: true,
    min: 1,
    max: 5,
    guidance: "What the company has done or will do, one step per line, past or future tense: We reset every affected password.",
  }),
  region: prop.choice(["us", "eu-uk"], { label: "Region", required: true, guidance: "Where the person is: it decides the remedies and the authority named" }),
  authority: prop.object(
    {
      name: prop.text({ label: "Authority", required: true, maxLength: 80, guidance: "The data protection authority: Information Commissioner's Office (ICO)" }),
      link: prop.link({ label: "Its website", required: true }),
    },
    { label: "Data protection authority", guidance: "Required for eu-uk: where the person can complain" },
  ),
  monitoring: prop.object(
    {
      provider: prop.text({ label: "Provider", required: true, maxLength: 40 }),
      months: prop.number({ label: "Months", required: true, min: 6, max: 60 }),
      code: prop.text({ label: "Activation code", required: true, pattern: "^[A-Z0-9-]{6,24}$" }),
      enrollBy: prop.date({ label: "Enroll by", required: true }),
      link: prop.link({ label: "Enrollment page", required: true }),
    },
    { label: "Free credit monitoring", guidance: "Required in the US when a government ID was involved, for 12 months or more" },
  ),
  contact: prop.object(
    {
      mailbox: prop.text({ label: "Mailbox", required: true, pattern: "^[a-z0-9._-]{1,40}$", guidance: "The part before the @: privacy. The address is always on the brand's own domain, so it can't point anywhere else" }),
      phone: prop.text({ label: "Phone", maxLength: 30, guidance: "A dedicated line, if there is one: 1-800-555-0142" }),
      hours: prop.text({ label: "Hours", maxLength: 60 }),
    },
    { label: "Contact", required: true },
  ),
};

export function breachNotice(brand: Brand) {
  const lang = brand.lang ?? "en";
  const day = (t: number) => new Intl.DateTimeFormat(lang, { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(t);
  const small = { fontSize: token("fontSizes.small"), color: token("colors.muted") } as const;
  const rule = { borderTop: { width: 1, style: "solid", color: token("colors.border") } } as const;
  const host = new URL(brand.links.site).host;
  const bold = { fontWeight: 700 } as const;
  const short = (t: number) => new Intl.DateTimeFormat(lang, { month: "short", day: "numeric", timeZone: "UTC" }).format(t);

  return template({
    id: "emails.BreachNotice",
    version: "1.0.0",
    label: "Data breach notice",
    description:
      "A notice to people whose data was exposed: what happened and when, what was and wasn't involved, what was done, advice worked out from the data involved, and who to contact",
    guidance:
      "Give the facts plainly; the template writes the advice from the kinds of data involved. Don't add reassurance the facts don't support.",
    root: "Email",
    fields,
    rules: {
      plugins: { lint: lint({ kind: "transactional" }) },
      require: { lint: ["preview-text", "link-text", "alt-text", "contrast", "text-size", "lang"], core: ["layout/overflow"] },
      links: { domains: [...brand.links.domains, "consumer.ftc.gov", "www.identitytheft.gov", "identitytheft.gov", "*.gov.uk", "ico.org.uk", "*.europa.eu", "*.ftc.gov"], schemes: ["mailto", "tel"] },
    },
    example: {
      reference: "SEC-2026-11",
      customer: "Alex Morgan",
      happened:
        "An attacker used a stolen employee password to sign in to our customer support tool and exported customer records from it. The tool did not hold passwords or payment details.",
      startedOn: "2026-11-02",
      endedOn: "2026-11-04",
      foundOn: "2026-11-06",
      sentOn: "2026-11-20",
      involved: ["name", "email", "phone"],
      notInvolved: ["password", "payment-card"],
      done: ["We locked the employee account and reset every support-tool password.", "We now require a hardware security key to sign in to internal tools."],
      region: "us",
      contact: { mailbox: "privacy" },
    },
    render: (v) => {
      const at = (d: string) => Date.parse(`${d}T00:00:00Z`);
      const started = at(v.startedOn);
      const ended = v.endedOn ? at(v.endedOn) : undefined;
      const found = at(v.foundOn);
      const sent = at(v.sentOn);
      const involved = new Set(v.involved as readonly Data[]);
      const us = v.region === "us";

      if (found < started) throw new Error(`foundOn (${v.foundOn}) is before startedOn (${v.startedOn})`);
      if (ended !== undefined && ended < started) throw new Error(`endedOn (${v.endedOn}) is before startedOn (${v.startedOn})`);
      if (sent < found) throw new Error(`sentOn (${v.sentOn}) is before foundOn (${v.foundOn})`);
      const both = (v.notInvolved as readonly Data[]).filter((d) => involved.has(d));
      if (both.length) throw new Error(`${both.join(", ")} is listed as both involved and not involved`);
      const email = `${v.contact.mailbox}@${host.replace(/^www\./, "")}`;
      if (!us && !v.authority) throw new Error(`an EU or UK notice has to name the data protection authority the person can complain to: give authority`);
      if (us && involved.has("government-id") && (!v.monitoring || v.monitoring.months < 12))
        throw new Error(`a government ID number was involved: a US notice has to offer free credit monitoring for at least 12 months (give monitoring)`);
      if (v.monitoring && at(v.monitoring.enrollBy) <= sent) throw new Error(`monitoring.enrollBy (${v.monitoring.enrollBy}) has to be after the notice is sent`);

      const delay = Math.round((sent - found) / DAY);
      const when = ended ? `between ${day(started)} and ${day(ended)}` : `from ${day(started)}, and it isn't fully contained yet`;

      // What the person can do, worked out from what was involved.
      const advice: Array<{ title: string; text: string }> = [];
      if (involved.has("password"))
        advice.push({ title: "Change your password.", text: `Go to ${host} yourself (type it in, don't follow a link) and choose a new password. If you used the same password anywhere else, change it there too. Turn on two-step sign-in if you haven't.` });
      if (involved.has("email") || involved.has("phone"))
        advice.push({ title: "Watch for messages that pretend to be us.", text: `Someone may use this to contact you as ${brand.name}, even quoting this notice. We will never ask for your password, a sign-in code or your card number by email, text or phone.` });
      if (involved.has("payment-card"))
        advice.push({ title: "Check your card statements.", text: "Report any charge you don't recognise to your card issuer, and ask them for a new card number if you're worried." });
      if (involved.has("bank-account"))
        advice.push({ title: "Check your bank account.", text: "Tell your bank this happened, watch for direct debits or payments you didn't set up, and report any at once." });
      if (involved.has("government-id") || (involved.has("birth-date") && involved.has("address")))
        advice.push(
          us
            ? { title: "Protect your credit, for free.", text: "Place a fraud alert or a credit freeze with Equifax (1-888-298-0045), Experian (1-888-397-3742) and TransUnion (1-888-909-8872). Both are free, and a freeze stops new credit being opened in your name. If you see signs of identity theft, report it at IdentityTheft.gov." }
            : { title: "Guard against identity fraud.", text: "Tell the office that issued your ID, check your credit report with a credit reference agency, and report any fraud to the police." },
        );
      if (involved.has("health"))
        advice.push({ title: "Check statements from your health insurer.", text: "Look for care or prescriptions you didn't receive, and tell your insurer about any." });
      advice.push({ title: "Keep this notice.", text: `If you contact us about it, quote ${v.reference}.` });

      const subject = `Security notice: an incident involving your ${brand.name} information`;
      const preview = `What happened, what was involved (${v.involved.length} kind${v.involved.length > 1 ? "s" : ""} of information), and what you can do. Reference ${v.reference}.`;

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
                <Text field="reference" style={{ ...small, textAlign: "right" }}>{`Reference ${v.reference}`}</Text>
              </Column>
            </Row>

            <Column style={{ backgroundColor: token("colors.background"), borderRadius: token("radii.md"), border: { width: 1, style: "solid", color: token("colors.border") }, overflow: "hidden" }}>
            <Column style={{ backgroundColor: token("colors.primary"), padding: [token("spacing.xl"), token("spacing.lg")], gap: token("spacing.sm"), mobile: { padding: [token("spacing.lg"), token("spacing.md")] } }}>
              <Text style={{ fontSize: token("fontSizes.small"), fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase", color: token("colors.primaryForeground") }}>{"Security notice"}</Text>
              <Heading level={1} style={{ color: token("colors.primaryForeground"), fontSize: 32, lineHeight: 1.15 }}>{`An incident involved your ${brand.name} information`}</Heading>
            </Column>
            <Column style={{ padding: token("spacing.lg"), gap: token("spacing.lg"), mobile: { padding: token("spacing.md") } }}>
            <Column style={{ gap: token("spacing.sm") }}>
              <Text field="customer">{`Dear ${v.customer},`}</Text>
              <Text>{`We're writing to tell you about a security incident that involved some of your information, what we've done about it, and what you can do.`}</Text>
            </Column>

            <Column style={{ backgroundColor: token("colors.surface"), padding: token("spacing.lg"), gap: token("spacing.sm"), borderRadius: token("radii.md"), mobile: { padding: token("spacing.md") } }}>
              <Row stackOnMobile style={{ gap: token("spacing.md") }}>
                <Column style={{ gap: 2 }}>
                  <Text style={small}>When it happened</Text>
                  <Text field="startedOn" style={bold}>{ended ? `${short(started)} – ${short(ended)}` : `From ${short(started)}`}</Text>
                </Column>
                <Column style={{ gap: 2 }}>
                  <Text style={small}>We found it</Text>
                  <Text field="foundOn" style={bold}>{short(found)}</Text>
                </Column>
                <Column style={{ gap: 2 }}>
                  <Text style={small}>This notice</Text>
                  <Text field="sentOn" style={bold}>{`${short(sent)}, ${delay} day${delay === 1 ? "" : "s"} later`}</Text>
                </Column>
              </Row>
            </Column>

            <Column style={{ gap: token("spacing.sm") }}>
              {titled("alert", <Heading level={2}>What happened</Heading>)}
              <Text field="happened">{v.happened}</Text>
              <Text>{`It happened ${when}.`}</Text>
            </Column>

            <Column style={{ gap: token("spacing.sm") }}>
              {titled("id", <Heading level={2}>What information was involved</Heading>)}
              <List>
                {v.involved.map((d, i) => (
                  <ListItem key={i} field={`involved[${i}]`}>{LABEL[d as Data]}</ListItem>
                ))}
              </List>
              {v.notInvolved.length ? (
                <Text field="notInvolved" style={small}>
                  {`Not involved: ${v.notInvolved.map((d) => LABEL[d as Data].replace(/^Your /, "your ").replace(/^([A-Z])/, (c) => c.toLowerCase())).join("; ")}.`}
                </Text>
              ) : null}
            </Column>

            <Column style={{ gap: token("spacing.sm") }}>
              {titled("shield", <Heading level={2}>What we've done</Heading>)}
              <List>
                {v.done.map((step, i) => (
                  <ListItem key={i} field={`done[${i}]`}>{step}</ListItem>
                ))}
              </List>
            </Column>

            <Column style={{ gap: token("spacing.sm") }}>
              {titled("key", <Heading level={2}>What you can do</Heading>)}
              {advice.map((a, i) =>
                point(
                  "check",
                  <Text>
                    <Span style={bold}>{`${a.title} `}</Span>
                    {a.text}
                  </Text>,
                  i,
                ),
              )}
              {v.monitoring ? (
                <Column style={{ backgroundColor: token("colors.surface"), padding: token("spacing.md"), gap: token("spacing.xs"), borderRadius: token("radii.sm"), border: { width: 2, style: "solid", color: token("colors.primary") } }}>
                  {titled("lock", <Text field="monitoring.provider" style={bold}>{`Free credit monitoring for ${v.monitoring.months} months, from ${v.monitoring.provider}`}</Text>)}
                  <Text field="monitoring.code">
                    {`Enroll by ${day(at(v.monitoring.enrollBy))} with the code `}
                    <Span style={bold}>{v.monitoring.code}</Span>
                    {" at "}
                    <Link href={v.monitoring.link}>{`${v.monitoring.provider}'s enrollment page`}</Link>
                    {". It costs nothing, and you won't be asked for a card."}
                  </Text>
                </Column>
              ) : null}
            </Column>

            </Column>
            </Column>

            <Column style={{ gap: token("spacing.xs"), alignItems: "center", textAlign: "center", padding: [token("spacing.sm"), token("spacing.md")] }}>
              <Heading level={3}>For more information</Heading>
              <Text field="contact.mailbox">
                {"Email "}
                <Link href={`mailto:${email}`}>{email}</Link>
                {v.contact.phone ? (
                  <Fragment>
                    {" or call "}
                    <Link href={`tel:${v.contact.phone.replace(/[^0-9+]/g, "")}`}>{v.contact.phone}</Link>
                    {v.contact.hours ? ` (${v.contact.hours})` : ""}
                  </Fragment>
                ) : null}
                {`, and quote ${v.reference}.`}
              </Text>
              {v.authority ? (
                <Text field="authority.name">
                  {"You also have the right to complain to the "}
                  <Link href={v.authority.link}>{v.authority.name}</Link>.
                </Text>
              ) : null}
              <Text style={small}>{`This notice has no sign-in link on purpose. To reach your account, type ${host} into your browser.`}</Text>
              <Text style={small}>{[brand.legal?.entity ?? brand.name, brand.address].filter(Boolean).join(" · ")}</Text>
            </Column>
          </Column>
        </Email>
      );
    },
  });
}

export default breachNotice(brand);
