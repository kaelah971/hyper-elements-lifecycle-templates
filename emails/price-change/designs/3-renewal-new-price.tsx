import PriceChange from "../template";

export const meta = { label: "Yearly renewal at a new price" };

export default function RenewalNewPrice() {
  return (
    <PriceChange
      kind="renewal"
      customer="Felix"
      plan="Business"
      billing="yearly"
      seats={3}
      currentPrice={240}
      newPrice={264}
      reason="Business now includes audit logs and a 99.9% uptime commitment, which cost more to run."
      sentOn="2026-12-01"
      effectiveOn="2027-01-10"
      cancelLink="https://keel.example/account/cancel"
    />
  );
}
