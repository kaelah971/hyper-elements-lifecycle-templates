import WinBack from "../template";

export const meta = { label: "They left over price: news and an honest offer" };

const ART = "https://hyperelements.dev/generated/gallery/assets/illustrations/";
const icon = (n: string) => ({ src: `${ART}icon-${n}.png`, width: 192, height: 192 });

export default function PriceOffer() {
  return (
    <WinBack
      customer="Priya"
      plan="Team"
      cancelledOn="2026-09-30"
      sentOn="2026-11-29"
      reason="price"
      news={[
        { title: "Shared inbox", detail: "Answer customers together, without forwarding threads around.", shippedOn: "2026-11-10", icon: icon("chat"), picture: { src: `${ART}inbox.png`, width: 1040, height: 520 } },
        { title: "Automations", detail: "Assign, tag and follow up automatically, with no setup.", shippedOn: "2026-10-15", icon: icon("rocket") },
      ]}
      price={24}
      offer={{ percent: 40, months: 3, code: "WELCOMEBACK", endsOn: "2026-12-31" }}
      keptUntil="2026-12-31"
      restartLink="https://oyen.example/account/restart"
    />
  );
}
