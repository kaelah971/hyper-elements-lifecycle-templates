import BreachLetter from "../template";

export const meta = { label: "US: contact details taken from a support tool" };

export default function ContactDetails() {
  return (
    <BreachLetter
      reference="SEC-2026-11"
      customer="Alex Morgan"
      happened="An attacker used a stolen employee password to sign in to our customer support tool and exported customer records from it. The tool did not hold passwords or payment details."
      startedOn="2026-11-02"
      endedOn="2026-11-04"
      foundOn="2026-11-06"
      sentOn="2026-11-20"
      involved={["name", "email", "phone"]}
      notInvolved={["password", "payment-card"]}
      done={["We locked the employee account and reset every support-tool password.", "We now require a hardware security key to sign in to internal tools.", "We reported the incident to the FBI and to state attorneys general."]}
      region="us"
      recipient={["48 Harbor Road", "Portland, OR 97209"]}
      signer={{ name: "Dana Whitfield", title: "Chief Information Security Officer" }}
      contact={{ mailbox: "privacy", phone: "1-800-555-0142", hours: "Mon–Fri, 8am–8pm ET" }}
    />
  );
}
