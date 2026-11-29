import CartReminder from "../template";

export const meta = { label: "Cart reminder: two items, one running low" };

const PHOTOS = "https://hyperelements.dev/generated/gallery/assets/products/";

export default function Cart() {
  return (
    <CartReminder
      kind="cart"
      customer="Sam"
      items={[
        { image: { src: `${PHOTOS}mug.png`, width: 640, height: 640 }, name: "Stoneware mug", variant: "Terracotta, 350 ml", price: 28, quantity: 2, stock: 3, link: "https://casaalbero.example/shop/stoneware-mug" },
        { image: { src: `${PHOTOS}notebook.png`, width: 640, height: 640 }, name: "Linen notebook", variant: "Slate, A5 dotted", price: 22, stock: 140, link: "https://casaalbero.example/shop/linen-notebook" },
      ]}
      sentOn="2026-12-02"
      link="https://casaalbero.example/cart"
    />
  );
}
