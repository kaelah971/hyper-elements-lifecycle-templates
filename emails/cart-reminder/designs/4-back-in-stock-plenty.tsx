import CartReminder from "../template";

export const meta = { label: "Back in stock: plenty, so no count is shown" };

export default function BackInStockPlenty() {
  return (
    <CartReminder
      kind="restock"
      items={[
        { image: { src: "https://hyperelements.dev/generated/gallery/assets/products/tote.png", width: 640, height: 640 }, name: "Canvas tote", variant: "Olive", price: 19, stock: 250, link: "https://casaalbero.example/shop/canvas-tote" },
      ]}
      sentOn="2026-12-03"
      link="https://casaalbero.example/shop/canvas-tote"
    />
  );
}
