import CartReminder from "../template";

export const meta = { label: "Back in stock: only a few came back" };

export default function BackInStock() {
  return (
    <CartReminder
      kind="restock"
      customer="Noor"
      items={[
        { image: { src: "https://hyperelements.dev/generated/gallery/assets/products/candle.png", width: 640, height: 640 }, name: "Soy candle", variant: "Fig + cedar, 220 g", price: 34, stock: 4, link: "https://casaalbero.example/shop/soy-candle" },
      ]}
      sentOn="2026-12-03"
      link="https://casaalbero.example/shop/soy-candle"
    />
  );
}
