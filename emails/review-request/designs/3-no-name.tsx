import ReviewRequest from "../template";

export const meta = { label: "A guest order, no name, a month on" };

const PHOTOS = "https://hyperelements.dev/generated/gallery/assets/products/";

export default function NoName() {
  return (
    <ReviewRequest
      product={{ name: "Canvas tote", image: { src: `${PHOTOS}tote.png`, width: 640, height: 640 } }}
      order="#30155"
      deliveredOn="2026-10-30"
      sentOn="2026-11-29"
      reviewLink="https://casaalbero.example/reviews/new/canvas-tote?ref=email"
      guidelinesLink="https://casaalbero.example/reviews/guidelines"
    />
  );
}
