import Waitlist from "../template";

export const meta = { label: "Moved up, after three friends joined" };

const ART = "https://hyperelements.dev/generated/gallery/assets/illustrations/";

export default function Moved() {
  return (
    <Waitlist
      kind="moved"
      customer="Ava"
      product="Keel Studio"
      position={812}
      previousPosition={962}
      total={10450}
      joinedOn="2026-11-29"
      sentOn="2026-12-06"
      invitesPerWeek={400}
      preview={{ src: `${ART}dashboard.gif`, width: 1040, height: 520 }}
      referral={{ link: "https://keel.example/w/ava-7f3k", spots: 50, friends: 3 }}
    />
  );
}
