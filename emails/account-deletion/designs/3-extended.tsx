import AccountDeletion from "../template";

export const meta = { label: "Extended past one month, with the reason" };

export default function Extended() {
  return (
    <AccountDeletion
      kind="scheduled"
      customer="Mina"
      reference="DEL-40551"
      region="eu-uk"
      requestedOn="2026-11-10"
      sentOn="2026-11-24"
      deletesOn="2026-12-28"
      extension="Your account owns a team workspace with 14 members. We need until then to move its ownership to another member, so their work isn't deleted with yours."
      deleted={["Your profile, name and email address", "Your personal projects and files"]}
      kept={[{ what: "Invoices for your payments", why: "Tax law requires us to keep invoices for 10 years.", until: "2036-12-31" }]}
      backupDays={35}
      undoLink="https://orbit.example/account/deletion/cancel"
    />
  );
}
