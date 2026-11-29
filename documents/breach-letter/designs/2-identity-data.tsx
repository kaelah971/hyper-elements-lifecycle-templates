import BreachLetter from "../template";

export const meta = { label: "US: Social Security numbers, with credit monitoring" };

export default function IdentityData() {
  return (
    <BreachLetter
      reference="SEC-2026-14"
      customer="Jamie Ortiz"
      happened="A storage bucket holding scanned tax forms that customers uploaded for payroll setup was left readable from the internet after a configuration change. We can see it was downloaded by an address we don't recognise."
      startedOn="2026-10-18"
      endedOn="2026-11-09"
      foundOn="2026-11-09"
      sentOn="2026-11-27"
      involved={["name", "address", "birth-date", "government-id"]}
      notInvolved={["bank-account", "password"]}
      done={["We closed public access to the bucket the hour we found it.", "We now block any change that makes customer storage public.", "We hired an outside firm to review every storage bucket we run."]}
      region="us"
      monitoring={{ provider: "Experian IdentityWorks", months: 24, code: "ORB-7Q2K-91XD", enrollBy: "2027-02-28", link: "https://orbit.example/security/monitoring" }}
      recipient={["48 Harbor Road", "Portland, OR 97209"]}
      signer={{ name: "Dana Whitfield", title: "Chief Information Security Officer" }}
      contact={{ mailbox: "privacy", phone: "1-800-555-0142", hours: "Every day, 8am–10pm ET" }}
    />
  );
}
