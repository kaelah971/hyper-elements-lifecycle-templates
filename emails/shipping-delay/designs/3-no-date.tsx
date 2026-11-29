import ShippingDelay from "../template";

export const meta = { label: "No new date, and no date was promised" };

export default function NoDate() {
  return (
    <ShippingDelay
      customer="Ines"
      orderNumber="PA-20377"
      orderedOn="2026-11-10"
      why="Customs is holding the shipment of linen these are made from, and hasn't told us when it will be released."
      items={[{ name: "Linen napkins, oat", quantity: 2 }]}
      paid={52}
      sentOn="2026-12-03"
      cancelLink="https://pellashby.example/orders/PA-20377/cancel"
      consentLink="https://pellashby.example/orders/PA-20377/wait"
    />
  );
}
