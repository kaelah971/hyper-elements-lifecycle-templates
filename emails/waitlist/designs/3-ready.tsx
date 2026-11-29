import Waitlist from "../template";

export const meta = { label: "Your spot is ready, held for 72 hours" };

const ART = "https://hyperelements.dev/generated/gallery/assets/illustrations/";
const icon = (n: string) => ({ src: `${ART}icon-${n}.png`, width: 192, height: 192 });

export default function Ready() {
  return (
    <Waitlist
      kind="ready"
      customer="Ava"
      product="Keel Studio"
      position={1}
      previousPosition={1284}
      total={8930}
      joinedOn="2026-11-29"
      sentOn="2026-12-20"
      accessLink="https://keel.example/w/claim/ava-7f3k"
      holdHours={72}
      preview={{ src: `${ART}welcome.gif`, width: 1040, height: 520 }}
      features={[
        { icon: icon("rocket"), title: "Name your studio", detail: "Add your logo and colors, and every invoice wears them." },
        { icon: icon("chat"), title: "Bring in a client", detail: "Import from a spreadsheet, or start with one by hand." },
      ]}
    />
  );
}
