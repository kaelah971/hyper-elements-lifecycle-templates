import ShippingDelay from "../template";

export const meta = { label: "Two weeks late: silence means wait" };

export default function ShortDelay() {
  return (
    <ShippingDelay
      customer="Robin"
      orderNumber="PA-20418"
      orderedOn="2026-11-20"
      promisedBy="2026-12-04"
      newShipBy="2026-12-18"
      why="The kiln at our pottery failed, and the next firing is on December 15."
      items={[{ name: "Speckled dinner plates, set of 4" }, { name: "Serving bowl, large", quantity: 1 }]}
      paid={148}
      sentOn="2026-12-01"
      cancelLink="https://pellashby.example/orders/PA-20418/cancel"
    />
  );
}
