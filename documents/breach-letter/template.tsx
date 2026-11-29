/**
 * Data breach letter: the printed twin of `emails/breach-notice`, for the notice some laws require by post (many US
 * states make a mailed letter the default) and for people with no email on file. It takes the same facts and refuses
 * the same things: spin in the description, a missing remedy, dates that don't add up. It adds the recipient's postal
 * address and who signs it. Two A4 pages: what happened and what was involved, then what was done, what the reader
 * can do and who to contact. It's made from a brand (`breachLetter(brand)`). It isn't legal advice.
 */
import { Fragment } from "react";
import { Column, Divider, Document, Heading, Image, Link, List, ListItem, PageFooter, PageNumber, Row, Span, Text, prop, token } from "@hyper-elements/react";
import { template } from "@hyper-elements/react/template";
import type { Brand } from "../../_brand";
import { brand } from "../../_brands/orbit";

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
  recipient: prop.list(prop.text({ label: "Address line", required: true, maxLength: 60 }), {
    label: "Postal address",
    required: true,
    min: 2,
    max: 6,
    guidance: "The address the letter goes to, one line each, without the name: 48 Harbor Road / Portland, OR 97209",
  }),
  signer: prop.object(
    {
      name: prop.text({ label: "Name", required: true, maxLength: 60 }),
      title: prop.text({ label: "Title", required: true, maxLength: 80, guidance: "Their role: Chief Information Security Officer" }),
    },
    { label: "Signed by", required: true },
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

export function breachLetter(brand: Brand) {
  const lang = brand.lang ?? "en";
  const day = (t: number) => new Intl.DateTimeFormat(lang, { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(t);
  const small = { fontSize: 9.5, color: token("colors.muted") } as const;
  const rule = { borderTop: { width: 1, style: "solid", color: token("colors.border") } } as const;
  const host = new URL(brand.links.site).host;
  const bold = { fontWeight: 700 } as const;
  const short = (t: number) => new Intl.DateTimeFormat(lang, { month: "short", day: "numeric", timeZone: "UTC" }).format(t);

  return template({
    id: "documents.BreachLetter",
    version: "1.0.0",
    label: "Data breach letter",
    description:
      "The printed letter to people whose data was exposed: what happened and when, what was and wasn't involved, what was done, advice worked out from the data involved, and who to contact",
    guidance:
      "Give the facts plainly; the template writes the advice from the kinds of data involved. Don't add reassurance the facts don't support.",
    root: "Document",
    fields,
    rules: {
      require: { core: ["layout/overflow", "document/overflow"] },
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
      recipient: ["48 Harbor Road", "Portland, OR 97209"],
      signer: { name: "Dana Whitfield", title: "Chief Information Security Officer" },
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


      const section = { gap: token("spacing.xs") } as const;
      const h2 = { fontSize: 16 } as const;
      const footer = (
        <PageFooter>
          <Row stackOnMobile={false} style={{ gap: token("spacing.md") }}>
            <Column>
              <Text style={small}>{`${brand.name} · Security notice ${v.reference}`}</Text>
            </Column>
            <Column>
              <Text style={{ ...small, textAlign: "right" }}>
                {"Page "}
                <PageNumber />
                {" of "}
                <PageNumber total={true} />
              </Text>
            </Column>
          </Row>
        </PageFooter>
      );
      const bare = (link: unknown) => (typeof link === "string" ? link : (link as { href: string }).href).replace(/^https?:\/\//, "");

      return (
        <Document
          size="A4"
          margin={[48, 60, 64, 60]}
          title={`Security notice ${v.reference}, ${brand.name}`}
          lang={lang}
          dir={brand.dir}
          theme={brand.theme}
          fonts={brand.fonts}
          style={{ fontSize: 11.5, lineHeight: token("lineHeights.body") }}
        >
          <Document.Page style={{ gap: token("spacing.lg") }}>
            <Column style={{ height: 6, backgroundColor: token("colors.primary"), borderRadius: 3 }} />
            <Row stackOnMobile={false} style={{ alignItems: "start", gap: token("spacing.md") }}>
              <Column>
                <Image src={{ src: brand.logo.src, width: brand.logo.width, height: brand.logo.height }} alt={brand.logo.alt} style={{ width: 130 }} />
              </Column>
              <Column>
                <Text style={{ ...small, textAlign: "right" }}>{[brand.legal?.entity ?? brand.name, brand.address].filter(Boolean).join(" · ")}</Text>
              </Column>
            </Row>
            <Row stackOnMobile={false} style={{ alignItems: "end", gap: token("spacing.md") }}>
              <Column style={{ gap: 1 }}>
                <Text field="customer" style={bold}>{v.customer}</Text>
                {v.recipient.map((line, i) => (
                  <Text key={i} field={`recipient[${i}]`}>{line}</Text>
                ))}
              </Column>
              <Column style={{ gap: 1 }}>
                <Text field="sentOn" style={{ textAlign: "right" }}>{day(sent)}</Text>
                <Text field="reference" style={{ ...small, textAlign: "right" }}>{`Reference ${v.reference}`}</Text>
              </Column>
            </Row>
            <Heading level={1} style={{ fontSize: 24 }}>{`Notice of a security incident involving your ${brand.name} information`}</Heading>
            <Text>{`Dear ${v.customer}, we're writing to tell you about a security incident that involved some of your information, what we've done about it, and what you can do.`}</Text>
            <Row stackOnMobile={false} style={{ gap: token("spacing.md"), backgroundColor: token("colors.surface"), padding: token("spacing.md"), borderRadius: token("radii.sm") }}>
              <Column style={{ gap: 1 }}>
                <Text style={small}>When it happened</Text>
                <Text field="startedOn" style={bold}>{ended ? `${short(started)} – ${short(ended)}` : `From ${short(started)}`}</Text>
              </Column>
              <Column style={{ gap: 1 }}>
                <Text style={small}>We found it</Text>
                <Text field="foundOn" style={bold}>{short(found)}</Text>
              </Column>
              <Column style={{ gap: 1 }}>
                <Text style={small}>This letter</Text>
                <Text style={bold}>{`${short(sent)}, ${delay} day${delay === 1 ? "" : "s"} later`}</Text>
              </Column>
            </Row>
            <Column style={section}>
              <Heading level={2} style={h2}>What happened</Heading>
              <Text field="happened">{`${v.happened} It happened ${when}.`}</Text>
            </Column>
            <Column style={section}>
              <Heading level={2} style={h2}>What information was involved</Heading>
              <List>
                {v.involved.map((d, i) => (
                  <ListItem key={i} field={`involved[${i}]`}>{LABEL[d as Data]}</ListItem>
                ))}
              </List>
              {v.notInvolved.length ? (
                <Text field="notInvolved" style={small}>
                  {`Not involved: ${v.notInvolved.map((d) => LABEL[d as Data].replace(/^([A-Z])/, (c) => c.toLowerCase())).join("; ")}.`}
                </Text>
              ) : null}
            </Column>
            <Column style={section}>
              <Heading level={2} style={h2}>What we've done</Heading>
              <List>
                {v.done.map((step, i) => (
                  <ListItem key={i} field={`done[${i}]`}>{step}</ListItem>
                ))}
              </List>
            </Column>
          </Document.Page>
          <Document.Page style={{ gap: token("spacing.lg") }}>
            <Column style={{ height: 6, backgroundColor: token("colors.primary"), borderRadius: 3 }} />
            <Column style={{ gap: token("spacing.sm") }}>
              <Heading level={2} style={h2}>What you can do</Heading>
              {advice.map((a, i) => (
                <Text key={i}>
                  <Span style={bold}>{`${a.title} `}</Span>
                  {a.text}
                </Text>
              ))}
              {v.monitoring ? (
                <Column style={{ backgroundColor: token("colors.surface"), padding: token("spacing.md"), gap: token("spacing.xs"), borderRadius: token("radii.sm") }}>
                  <Text field="monitoring.provider" style={bold}>{`Free credit monitoring for ${v.monitoring.months} months, from ${v.monitoring.provider}`}</Text>
                  <Text field="monitoring.code">
                    {`Enroll by ${day(at(v.monitoring.enrollBy))} at `}
                    <Link href={v.monitoring.link}>{bare(v.monitoring.link)}</Link>
                    {" with the code "}
                    <Span style={bold}>{v.monitoring.code}</Span>
                    {". It costs nothing, and you won't be asked for a card."}
                  </Text>
                </Column>
              ) : null}
            </Column>
            <Column style={section}>
              <Heading level={2} style={h2}>For more information</Heading>
              <Text field="contact.mailbox">
                {`Email ${email}`}
                {v.contact.phone ? (
                  <Fragment>
                    {` or call ${v.contact.phone}`}
                    {v.contact.hours ? ` (${v.contact.hours})` : ""}
                  </Fragment>
                ) : null}
                {`, and quote ${v.reference}.`}
              </Text>
              {v.authority ? (
                <Text field="authority.name">{`You also have the right to complain to the ${v.authority.name}, at ${bare(v.authority.link)}.`}</Text>
              ) : null}
              <Text style={small}>{`We'll never ask you to sign in because of this letter. To reach your account, type ${host} into your browser.`}</Text>
            </Column>
            <Divider style={rule} />
            <Column style={{ gap: 1 }}>
              <Text>Sincerely,</Text>
              <Text field="signer.name" style={{ ...bold, padding: [token("spacing.md"), 0, 0] }}>{v.signer.name}</Text>
              <Text field="signer.title" style={small}>{`${v.signer.title}, ${brand.legal?.entity ?? brand.name}`}</Text>
            </Column>
          </Document.Page>
          {footer}
        </Document>
      );
    },
  });
}

export default breachLetter(brand);
