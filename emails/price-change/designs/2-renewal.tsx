import PriceChange from "../template";

export const meta = { label: "Yearly renewal reminder, 30 days ahead, same price" };

export default function Renewal() {
  return (
    <PriceChange
      kind="renewal"
      customer="Amara"
      plan="Pro"
      billing="yearly"
      currentPrice={96}
      newPrice={96}
      sentOn="2026-12-01"
      effectiveOn="2026-12-31"
      cancelLink="https://keel.example/account/cancel"
      manageLink="https://keel.example/account/plan"
    />
  );
}
