import ReviewRequest from "../template";

export const meta = { label: "A mug, nine days after delivery" };

const PHOTOS = "https://hyperelements.dev/generated/gallery/assets/products/";

export default function Mug() {
  return (
    <ReviewRequest
      customer="Sam"
      product={{ name: "Stoneware mug", variant: "Terracotta, 350 ml", image: { src: `${PHOTOS}mug.png`, width: 640, height: 640 } }}
      order="#10482"
      deliveredOn="2026-11-20"
      sentOn="2026-11-29"
      ask="We're a small studio, and reviews from people who use our pieces every day are how new customers find us."
      reviewLink="https://casaalbero.example/reviews/new/stoneware-mug"
      guidelinesLink="https://casaalbero.example/reviews/guidelines"
    />
  );
}
