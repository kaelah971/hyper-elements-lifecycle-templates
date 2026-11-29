import BreachLetter from "../template";

export const meta = { label: "UK: hashed passwords, not yet fully contained" };

export default function UkPasswords() {
  return (
    <BreachLetter
      reference="SEC-2026-17"
      customer="Priya Shah"
      happened="Someone exploited a flaw in a third-party library our login service used, and copied part of our accounts database. We have patched the flaw and are still checking whether any other system was reached."
      startedOn="2026-11-21"
      foundOn="2026-11-23"
      sentOn="2026-11-25"
      involved={["email", "password"]}
      notInvolved={["payment-card", "bank-account"]}
      done={["We patched the library and signed every account out.", "We reported the incident to the ICO within 72 hours.", "We'll email you again when our investigation is complete."]}
      region="eu-uk"
      authority={{ name: "Information Commissioner's Office (ICO)", link: "https://ico.org.uk/make-a-complaint/" }}
      recipient={["14 Albion Street", "Leeds LS1 6HX", "United Kingdom"]}
      signer={{ name: "Dana Whitfield", title: "Chief Information Security Officer" }}
      contact={{ mailbox: "privacy" }}
    />
  );
}
