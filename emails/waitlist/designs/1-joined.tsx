import Waitlist from "../template";

export const meta = { label: "Joined: the spot, the line and a wait from the invite rate" };

const ART = "https://hyperelements.dev/generated/gallery/assets/illustrations/";
const icon = (n: string) => ({ src: `${ART}icon-${n}.png`, width: 192, height: 192 });

export default function Joined() {
  return (
    <Waitlist
      kind="joined"
      customer="Ava"
      product="Keel Studio"
      position={1284}
      total={9870}
      joinedOn="2026-11-29"
      sentOn="2026-11-29"
      invitesPerWeek={400}
      preview={{ src: `${ART}dashboard.gif`, width: 1040, height: 520 }}
      features={[
        { icon: icon("bolt"), title: "Reports that build themselves", detail: "Revenue, hours and projects, updated as you work." },
        { icon: icon("calendar"), title: "Invoices on a schedule", detail: "Send them monthly or per milestone, and get paid by card." },
        { icon: icon("chat"), title: "One place for each client", detail: "Files, notes and messages together." },
      ]}
      referral={{ link: "https://keel.example/w/ava-7f3k", spots: 50 }}
    />
  );
}
