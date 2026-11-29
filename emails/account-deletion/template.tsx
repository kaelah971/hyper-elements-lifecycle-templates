/**
 * Account deletion: the email that answers a request to delete someone's account and data (GDPR Article 17, the
 * CCPA/CPRA right to delete). Two kinds:
 *
 * - `scheduled`: the request is accepted and the account will be deleted on a date. The email gives the date, a link
 *   to undo it before then, and, when there is one, a link to download their data first.
 * - `completed`: it's done. The email lists what was erased.
 *
 * Either way it says what is kept, and why, and until when. A company usually has to keep some records (invoices for
 * tax law, a fraud flag); the template refuses a kept item without a reason and an end date, so "we keep some data"
 * can't stay vague. It also checks the deadline the law sets for answering: one month under GDPR (`region: "eu-uk"`),
 * 45 days under the CCPA (`region: "us-ca"`), extendable to 90 days only with a stated reason. A deletion date past
 * the deadline is refused.
 *
 * It's made from a brand (`accountDeletion(brand)`), which sets its colors, fonts and logo, and the domains its links
 * may go to.
 */
import { Fragment } from "react";
import { Button, Column, Divider, Email, Heading, Image, Link, Row, Text, prop, token } from "@hyper-elements/react";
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

const fields = {
  kind: prop.choice(["scheduled", "completed"], {
    label: "Kind",
    default: "scheduled",
    guidance: "scheduled: the request is accepted and deletion is set for a date; completed: the data has been deleted",
  }),
  customer: prop.text({ label: "First name", required: true, maxLength: 40 }),
  reference: prop.text({ label: "Request reference", required: true, pattern: "^[A-Z0-9-]{4,24}$", guidance: "The request's ID, to quote if they get in touch: DEL-20417" }),
  region: prop.choice(["eu-uk", "us-ca", "other"], {
    label: "Law",
    required: true,
    guidance: "eu-uk: GDPR, answer within one month; us-ca: CCPA, within 45 days; other: the stricter of the two is used",
  }),
  requestedOn: prop.date({ label: "Requested", required: true, guidance: "The day the request arrived, YYYY-MM-DD" }),
  sentOn: prop.date({ label: "Email sent", required: true, guidance: "The day this email goes out, YYYY-MM-DD" }),
  deletesOn: prop.date({ label: "Deleted on", required: true, guidance: "The day the data is (or was) deleted, YYYY-MM-DD" }),
  extension: prop.text({
    label: "Why it takes longer",
    maxLength: 200,
    guidance: "Only when deletion comes after the legal deadline: the reason, which the law asks you to give. Up to 90 days from the request",
  }),
  deleted: prop.list(prop.text({ label: "Item", required: true, maxLength: 80 }), {
    label: "What's deleted",
    required: true,
    min: 1,
    max: 6,
    guidance: "Each kind of data that's erased, plainly: 'Your profile, name and email address'",
  }),
  kept: prop.list(
    prop.object(
      {
        what: prop.text({ label: "What", required: true, maxLength: 60, guidance: "Invoices for your payments" }),
        why: prop.text({ label: "Why", required: true, maxLength: 120, guidance: "The law or reason that requires it: 'Tax law requires us to keep invoices for 10 years'" }),
        until: prop.date({ label: "Kept until", required: true, guidance: "The day it's deleted too, YYYY-MM-DD" }),
      },
      { label: "Kept item" },
    ),
    { label: "What's kept", min: 0, max: 4, guidance: "Anything you must keep after deletion, each with its reason and end date. Leave it empty when nothing is kept" },
  ),
  backupDays: prop.number({ label: "Backups overwritten within", min: 1, max: 90, guidance: "Days until backups holding their data are overwritten, if any. Leave it out only if there are no backups" }),
  exportLink: prop.link({ label: "Data download", guidance: "Where they can download a copy of their data, for a scheduled deletion" }),
  exportUntil: prop.date({ label: "Download until", guidance: "The last day the download works, YYYY-MM-DD. It can't outlast the deletion" }),
  undoLink: prop.link({ label: "Undo page", guidance: "Where they cancel the deletion, required for a scheduled one" }),
  privacyEmail: prop.text({ label: "Privacy mailbox", default: "privacy", pattern: "^[a-z0-9._-]{1,40}$", guidance: "The part before the @ of the address that handles data requests: privacy" }),
};

export function accountDeletion(brand: Brand) {
  const lang = brand.lang ?? "en";
  const day = (t: number) => new Intl.DateTimeFormat(lang, { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }).format(t);
  const short = (t: number) => new Intl.DateTimeFormat(lang, { month: "short", day: "numeric", timeZone: "UTC" }).format(t);
  const dated = (t: number) => new Intl.DateTimeFormat(lang, { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }).format(t);
  const at = (d: string) => Date.parse(`${d}T00:00:00Z`);
  const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
  const small = { fontSize: token("fontSizes.small"), color: token("colors.muted") } as const;
  const label = { fontSize: token("fontSizes.small"), fontWeight: 700, letterSpacing: 1.2, textTransform: "uppercase", color: token("colors.muted") } as const;
  const onBand = { color: token("colors.primaryForeground") } as const;
  const rule = { borderTop: { width: 1, style: "solid", color: token("colors.border") } } as const;
  const host = new URL(brand.links.site).hostname;

  return template({
    id: "emails.AccountDeletion",
    version: "1.0.0",
    label: "Account deletion confirmation",
    description:
      "Answers a request to delete an account: the date, an undo link, a data download, what's erased, and what's kept with its reason and end date. Checks the GDPR and CCPA deadlines",
    guidance:
      "Give the request's dates, what's deleted and what's kept; the template writes the confirmation. It refuses a date past the legal deadline without a reason, and a kept item without a reason or end date.",
    root: "Email",
    fields,
    rules: {
      plugins: { lint: lint({ kind: "transactional" }) },
      require: { lint: ["preview-text", "link-text", "alt-text", "contrast", "text-size", "lang"], core: ["layout/overflow"] },
      links: { domains: [...brand.links.domains] },
    },
    example: {
      kind: "scheduled",
      customer: "Alex",
      reference: "DEL-20417",
      region: "eu-uk",
      requestedOn: "2026-11-27",
      sentOn: "2026-11-27",
      deletesOn: "2026-12-11",
      deleted: ["Your profile, name and email address", "Your projects, files and comments"],
      kept: [],
      undoLink: `${brand.links.site}/account/deletion/cancel`,
    },
    render: (v) => {
      const requested = at(v.requestedOn);
      const sent = at(v.sentOn);
      const deletes = at(v.deletesOn);
      const scheduled = v.kind === "scheduled";
      const limit = v.region === "us-ca" ? 45 : 30;
      const lawName = v.region === "eu-uk" ? "GDPR" : v.region === "us-ca" ? "the CCPA" : "data protection law";
      const took = Math.round((deletes - requested) / DAY);

      if (sent < requested) throw new Error(`sentOn (${v.sentOn}) is before the request arrived (${v.requestedOn})`);
      if (deletes < requested) throw new Error(`deletesOn (${v.deletesOn}) is before the request arrived (${v.requestedOn})`);
      if (took > 90) throw new Error(`deletion ${took} days after the request is past even an extended deadline (90 days): move deletesOn to ${iso(requested + 90 * DAY)} or earlier`);
      if (took > limit && !v.extension)
        throw new Error(`${lawName} gives ${limit} days to act on a deletion request, and this one takes ${took}: delete by ${iso(requested + limit * DAY)}, or give the reason for the extension in extension`);
      if (took > limit && sent - requested > limit * DAY)
        throw new Error(`an extension has to be explained within the first ${limit} days (by ${iso(requested + limit * DAY)}), and this email goes out on ${v.sentOn}`);
      if (scheduled && deletes <= sent) throw new Error(`a scheduled deletion has to be after the email (${v.sentOn}): use kind "completed" once it's done`);
      if (!scheduled && deletes > sent) throw new Error(`a "completed" email can't go out (${v.sentOn}) before the deletion (${v.deletesOn})`);
      if (scheduled && !v.undoLink) throw new Error(`undoLink is required for a scheduled deletion: they must be able to change their mind before ${v.deletesOn}`);
      if (!scheduled && v.exportLink) throw new Error(`a data download can't be offered after the data is deleted: leave exportLink out of a completed email`);
      if (v.exportLink && !v.exportUntil) throw new Error(`exportUntil is required with exportLink: say how long the download works`);
      if (v.exportUntil && at(v.exportUntil) > deletes) throw new Error(`the download (until ${v.exportUntil}) can't outlast the deletion (${v.deletesOn})`);
      v.kept.forEach((k, i) => {
        if (at(k.until) <= deletes) throw new Error(`kept[${i}] (${k.what}) is kept until ${k.until}, which isn't after the deletion: then it's deleted, list it there`);
      });

      const heading = scheduled ? `Your account will be deleted on ${short(deletes)}` : "Your account has been deleted";
      const subject = scheduled ? `Your ${brand.name} account will be deleted on ${day(deletes)}` : `Your ${brand.name} account and data have been deleted`;
      const preview = scheduled
        ? `We got your request on ${day(requested)}.${v.exportLink ? " Download your data before then." : ""} Changed your mind? You can undo it until ${day(deletes - DAY)}.`
        : `As you asked on ${day(requested)}. Here is what we deleted${v.kept.length ? ", and the little we must keep, until when" : ""}.`;

      const steps = [
        { at: requested, text: "You asked us to delete your account", done: true, strong: false },
        ...(v.exportUntil ? [{ at: at(v.exportUntil), text: "Last day to download your data", done: false, strong: false }] : []),
        { at: deletes, text: scheduled ? "Your account and data are deleted" : "Your account and data were deleted", done: !scheduled, strong: true },
        ...v.kept.map((k) => ({ at: at(k.until), text: `${k.what}: deleted too`, done: false, strong: false })),
      ].sort((a, b) => a.at - b.at);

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
                <Text field="reference" style={{ ...small, textAlign: "right" }}>{`Request ${v.reference}`}</Text>
              </Column>
            </Row>

            <Column style={{ backgroundColor: token("colors.background"), borderRadius: token("radii.md"), border: { width: 1, style: "solid", color: token("colors.border") }, overflow: "hidden" }}>
              <Column style={{ backgroundColor: token("colors.primary"), padding: [token("spacing.xl"), token("spacing.lg")], gap: token("spacing.sm"), mobile: { padding: [token("spacing.lg"), token("spacing.md")] } }}>
                <Text style={{ ...onBand, fontSize: token("fontSizes.small"), fontWeight: 700, letterSpacing: 1.5, textTransform: "uppercase" }}>{scheduled ? "Deletion scheduled" : "Deletion complete"}</Text>
                <Heading level={1} style={{ ...onBand, fontSize: 32, lineHeight: 1.15 }}>{heading}</Heading>
                <Text field="deletesOn" style={onBand}>
                  {`${took === 0 ? "The same day as" : `${took} day${took === 1 ? "" : "s"} after`} your request${took <= limit ? `, within the ${limit} days ${lawName} allows` : ", extended for the reason below"}.`}
                </Text>
              </Column>

              <Column style={{ padding: token("spacing.lg"), gap: token("spacing.lg"), mobile: { padding: token("spacing.md") } }}>
                <Column style={{ gap: token("spacing.sm") }}>
                  <Text field="customer" style={{ fontWeight: 700 }}>{`Hi ${v.customer},`}</Text>
                  <Text field="requestedOn">
                    {scheduled
                      ? `We received your request to delete your ${brand.name} account on ${day(requested)}. It will be deleted on ${day(deletes)}, along with the data listed below. Until then you can still sign in, and undo it.`
                      : `As you asked on ${day(requested)}, we deleted your ${brand.name} account on ${day(deletes)}, along with the data listed below. You don't need to do anything.`}
                  </Text>
                  {v.extension ? (
                    <Text field="extension" style={small}>{`Why it takes ${took} days: ${v.extension}`}</Text>
                  ) : null}
                </Column>

                {v.exportLink ? (
                  <Row stackOnMobile={false} style={{ gap: token("spacing.md"), alignItems: "center", padding: token("spacing.md"), borderRadius: token("radii.md"), backgroundColor: token("colors.surface") }}>
                    <Column style={{ width: 48 }}>{icon("download", 48)}</Column>
                    <Column>
                      <Text style={{ fontWeight: 700 }}>Your data is ready to download</Text>
                      <Text field="exportUntil" style={small}>{`A copy of everything, until ${day(at(v.exportUntil!))}`}</Text>
                    </Column>
                    <Column style={{ width: 150, alignItems: "end" }}>
                      <Link href={v.exportLink} style={{ fontWeight: 700 }}>Download my data</Link>
                    </Column>
                  </Row>
                ) : null}

                <Column style={{ gap: token("spacing.sm") }}>
                  {titled("trash", <Text style={label}>{scheduled ? "What will be deleted" : "What we deleted"}</Text>, 36)}
                  <Column style={{ gap: token("spacing.xs") }}>
                    {v.deleted.map((d, i) => (
                      <Row key={i} stackOnMobile={false} style={{ gap: token("spacing.sm") }}>
                        <Column style={{ width: 22 }}>
                          <Text style={{ fontWeight: 700, color: token("colors.primary") }}>✓</Text>
                        </Column>
                        <Column>
                          <Text field={`deleted[${i}]`}>{d}</Text>
                        </Column>
                      </Row>
                    ))}
                  </Column>
                </Column>

                <Column style={{ gap: token("spacing.sm") }}>
                  {titled("box", <Text style={label}>What we keep, and why</Text>, 36)}
                  {v.kept.length ? (
                    <Column style={{ border: { width: 1, style: "solid", color: token("colors.border") }, borderRadius: token("radii.sm") }}>
                      {v.kept.map((k, i) => (
                        <Fragment key={i}>
                          {i > 0 ? <Divider style={rule} /> : null}
                          <Column style={{ gap: 2, padding: [token("spacing.sm"), token("spacing.md")] }}>
                            <Row stackOnMobile={false} style={{ gap: token("spacing.sm") }}>
                              <Column>
                                <Text field={`kept[${i}].what`} style={{ fontWeight: 700 }}>{k.what}</Text>
                              </Column>
                              <Column style={{ width: 150 }}>
                                <Text field={`kept[${i}].until`} style={{ ...small, textAlign: "right", fontWeight: 700 }}>{`Until ${dated(at(k.until))}`}</Text>
                              </Column>
                            </Row>
                            <Text field={`kept[${i}].why`} style={small}>{k.why}</Text>
                          </Column>
                        </Fragment>
                      ))}
                    </Column>
                  ) : (
                    <Text field="backupDays">{v.backupDays ? `Nothing. Our backups still hold a copy until they're overwritten, within ${v.backupDays} days; they're never used to restore your account.` : "Nothing. Once it's deleted, we keep no copy of your data."}</Text>
                  )}
                  {v.kept.length ? <Text style={small}>We use these only for the reason given, and delete each on its date.</Text> : null}
                </Column>

                <Column style={{ gap: token("spacing.sm") }}>
                  {titled("clock", <Text style={label}>Timeline</Text>, 36)}
                  <Column style={{ border: { width: 1, style: "solid", color: token("colors.border") }, borderRadius: token("radii.sm") }}>
                    {steps.map((s, i) => (
                      <Fragment key={i}>
                        {i > 0 ? <Divider style={rule} /> : null}
                        <Row stackOnMobile={false} style={{ gap: token("spacing.sm"), alignItems: "center", padding: [token("spacing.sm"), token("spacing.md")] }}>
                          <Column style={{ width: 18 }}>
                            <Text style={{ fontSize: 14, lineHeight: 1, color: s.strong || s.done ? token("colors.primary") : token("colors.muted") }}>{s.strong ? "◆" : s.done ? "●" : "○"}</Text>
                          </Column>
                          <Column style={{ width: 96 }}>
                            <Text style={{ ...small, fontWeight: 700 }}>{new Date(s.at).getUTCFullYear() === new Date(requested).getUTCFullYear() ? short(s.at) : dated(s.at)}</Text>
                          </Column>
                          <Column>
                            <Text style={{ fontWeight: s.strong ? 700 : 400 }}>{s.text}</Text>
                          </Column>
                        </Row>
                      </Fragment>
                    ))}
                  </Column>
                </Column>

                {scheduled ? (
                  <Column style={{ gap: token("spacing.sm") }}>
                    <Text>{`Changed your mind? Undo it before ${day(deletes)} and nothing is lost.`}</Text>
                    <Button field="undoLink" href={v.undoLink!} style={{ borderRadius: token("radii.sm"), padding: [token("spacing.sm"), token("spacing.xl")], fontWeight: 700, fontSize: 17, mobile: { width: "100%" } }}>
                      {"Keep my account →"}
                    </Button>
                  </Column>
                ) : null}
              </Column>
            </Column>

            <Column style={{ gap: token("spacing.xs"), alignItems: "center", textAlign: "center", padding: [token("spacing.sm"), token("spacing.md")] }}>
              <Text field="privacyEmail" style={small}>
                {`Didn't ask for this, or have a question? Write to ${v.privacyEmail}@${host} and quote ${v.reference}.`}
              </Text>
              <Text style={small}>{[brand.legal?.entity ?? brand.name, brand.address].filter(Boolean).join(" · ")}</Text>
            </Column>
          </Column>
        </Email>
      );
    },
  });
}

export default accountDeletion(brand);
