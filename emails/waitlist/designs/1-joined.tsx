import Waitlist from "../template";

export const meta = { label: "Joined: the spot, the line and a wait from the invite rate" };

export default function Joined() {
  return (
    <Waitlist
      kind="joined"
      customer="Ava"
      product="Keel Studio"
      position={1284}
      total={9870}
      invitesPerWeek={400}
      referral={{ link: "https://keel.example/w/ava-7f3k", spots: 50 }}
      sentOn="2026-11-29"
    />
  );
}
