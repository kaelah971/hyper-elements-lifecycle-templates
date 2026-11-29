import TrialEnding from "../template";

export const meta = { label: "A 60-day trial on a yearly plan, reminded 14 days ahead" };

export default function LongTrial() {
  return (
    <TrialEnding
      customer="Noor"
      plan="Studio"
      billing="yearly"
      price={240}
      startedOn="2026-10-27"
      endsOn="2026-12-26"
      chargeTime="00:00 UTC"
      sentOn="2026-12-12"
      card={{ network: "Mastercard", last4: "8810" }}
      usage={[
        { value: 41, label: "invoices sent" },
        { value: 9, label: "clients added" },
      ]}
      cancelLink="https://keel.example/account/cancel"
      planLink="https://keel.example/account/plan"
    />
  );
}
