import PriceChange from "../template";

export const meta = { label: "Price increase: a monthly team plan, with a reason" };

export default function Increase() {
  return (
    <PriceChange
      kind="increase"
      customer="Jordan"
      plan="Team"
      billing="monthly"
      seats={8}
      currentPrice={12}
      newPrice={15}
      reason="Hosting and support cost us more per seat than when we set this price in 2023, and Team has since gained version history and single sign-on."
      included={["Unlimited projects and version history", "Single sign-on (SAML) for your whole team", "Priority support, answered within one business day"]}
      sentOn="2026-12-01"
      effectiveOn="2027-01-15"
      cancelLink="https://keel.example/account/cancel"
      manageLink="https://keel.example/account/plan"
    />
  );
}
