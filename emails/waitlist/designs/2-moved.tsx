import Waitlist from "../template";

export const meta = { label: "Moved up, after three friends joined" };

export default function Moved() {
  return (
    <Waitlist
      kind="moved"
      customer="Ava"
      product="Keel Studio"
      position={812}
      previousPosition={962}
      total={10450}
      invitesPerWeek={400}
      referral={{ link: "https://keel.example/w/ava-7f3k", spots: 50, friends: 3 }}
      sentOn="2026-12-06"
    />
  );
}
