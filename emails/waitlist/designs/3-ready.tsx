import Waitlist from "../template";

export const meta = { label: "Your spot is ready, held for 72 hours" };

export default function Ready() {
  return (
    <Waitlist
      kind="ready"
      customer="Ava"
      product="Keel Studio"
      position={1}
      total={8930}
      sentOn="2026-12-20"
      accessLink="https://keel.example/w/claim/ava-7f3k"
      holdHours={72}
    />
  );
}
