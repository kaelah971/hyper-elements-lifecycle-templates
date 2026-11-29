import AccountDeletion from "../template";

export const meta = { label: "Scheduled under GDPR, with a data download and records kept" };

export default function Scheduled() {
  return (
    <AccountDeletion
      kind="scheduled"
      customer="Alex"
      reference="DEL-20417"
      region="eu-uk"
      requestedOn="2026-11-27"
      sentOn="2026-11-27"
      deletesOn="2026-12-11"
      deleted={["Your profile, name and email address", "Your projects, files and comments", "Your team memberships and API keys", "Your usage history and settings"]}
      kept={[
        { what: "Invoices for your payments", why: "Tax law requires us to keep invoices for 10 years. They hold your name, billing address and the amounts.", until: "2036-12-31" },
        { what: "A record of this request", why: "To show we deleted your data when you asked. It holds only your email address and the dates.", until: "2029-12-11" },
      ]}
      backupDays={35}
      exportLink="https://orbit.example/account/export/DEL-20417"
      exportUntil="2026-12-10"
      undoLink="https://orbit.example/account/deletion/cancel"
    />
  );
}
