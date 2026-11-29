import TrialEnding from "../template";

export const meta = { label: "No card on file: the trial ends with no charge" };

export default function NoCard() {
  return (
    <TrialEnding
      customer="Sam"
      plan="Team"
      billing="monthly"
      price={12}
      startedOn="2026-11-15"
      endsOn="2026-11-29"
      sentOn="2026-11-27"
      keeps="Your boards stay, read-only, for 90 days. You can export them any time, or pick a plan to keep editing."
      usage={[
        { value: 6, label: "boards made" },
        { value: 87, label: "cards moved" },
      ]}
      cancelLink="https://keel.example/account/close"
      planLink="https://keel.example/account/plan"
    />
  );
}
