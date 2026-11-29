import CartReminder from "../template";

export const meta = { label: "Second reminder: a code that ends soon, and an item that sold out" };

const PHOTOS = "https://hyperelements.dev/generated/gallery/assets/products/";

export default function CartWithCode() {
  return (
    <CartReminder
      kind="cart"
      items={[
        { image: { src: `${PHOTOS}candle.png`, width: 640, height: 640 }, name: "Soy candle", variant: "Fig + cedar, 220 g", price: 34, stock: 18, link: "https://casaalbero.example/shop/soy-candle" },
        { image: { src: `${PHOTOS}tote.png`, width: 640, height: 640 }, name: "Canvas tote", variant: "Olive", price: 19, stock: 0, link: "https://casaalbero.example/shop/canvas-tote" },
        { image: { src: `${PHOTOS}notebook.png`, width: 640, height: 640 }, name: "Linen notebook", variant: "Slate, A5 dotted", price: 22, link: "https://casaalbero.example/shop/linen-notebook" },
      ]}
      discount={{ code: "COMEBACK10", percent: 10, endsOn: "2026-12-07" }}
      sentOn="2026-12-05"
      link="https://casaalbero.example/cart"
    />
  );
}
