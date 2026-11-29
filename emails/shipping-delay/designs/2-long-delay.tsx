import ShippingDelay from "../template";

export const meta = { label: "Six weeks late: the customer has to agree" };

export default function LongDelay() {
  return (
    <ShippingDelay
      customer="Dev"
      orderNumber="PA-20502"
      orderedOn="2026-11-24"
      promisedBy="2026-12-08"
      newShipBy="2027-01-22"
      why="The walnut for this desk failed our moisture check, and the next kiln-dried batch arrives in January."
      items={[{ name: "Walnut writing desk" }]}
      paid={1240}
      sentOn="2026-12-02"
      cancelLink="https://pellashby.example/orders/PA-20502/cancel"
      consentLink="https://pellashby.example/orders/PA-20502/wait"
    />
  );
}
