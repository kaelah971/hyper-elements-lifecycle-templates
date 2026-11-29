import TrialEnding from "../template";

export const meta = { label: "Card on file: a 14-day trial, 3 days to go" };

export default function CardOnFile() {
  return (
    <TrialEnding
      customer="Riley"
      plan="Pro"
      billing="monthly"
      price={18}
      startedOn="2026-11-18"
      endsOn="2026-12-02"
      chargeTime="09:00 UTC"
      sentOn="2026-11-29"
      card={{ network: "Visa", last4: "4242" }}
      preview={{ src: "https://hyperelements.dev/generated/gallery/assets/illustrations/team-board.gif", width: 1040, height: 520 }}
      usage={[
        { value: 12, label: "projects created" },
        { value: 3, label: "teammates invited" },
        { value: 248, label: "files synced" },
      ]}
      cancelLink="https://keel.example/account/cancel"
      planLink="https://keel.example/account/plan"
    />
  );
}
