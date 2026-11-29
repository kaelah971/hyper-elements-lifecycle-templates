import WinBack from "../template";

export const meta = { label: "They left over a missing feature, and it shipped" };

const ART = "https://hyperelements.dev/generated/gallery/assets/illustrations/";
const icon = (n: string) => ({ src: `${ART}icon-${n}.png`, width: 192, height: 192 });

export default function AskedForIt() {
  return (
    <WinBack
      customer="Sam"
      plan="Pro"
      cancelledOn="2026-08-30"
      sentOn="2026-11-29"
      reason="missing-feature"
      news={[
        { title: "Calendar sync", detail: "Deadlines show up in Google and Outlook calendars, and move when the plan does.", shippedOn: "2026-11-04", icon: icon("calendar") },
        { title: "Offline mode", detail: "Work on a plane: everything syncs the moment you're back online.", shippedOn: "2026-10-20", icon: icon("phone"), picture: { src: `${ART}offline.gif`, width: 1040, height: 520 }, requested: true },
        { title: "Twice as fast", detail: "Boards with thousands of cards now open in under a second.", shippedOn: "2026-09-18", icon: icon("bolt") },
      ]}
      price={12}
      keptUntil="2027-02-28"
      restartLink="https://oyen.example/account/restart"
    />
  );
}
