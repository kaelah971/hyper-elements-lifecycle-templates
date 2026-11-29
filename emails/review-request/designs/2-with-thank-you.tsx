import ReviewRequest from "../template";

export const meta = { label: "With a thank-you for any honest review" };

const PHOTOS = "https://hyperelements.dev/generated/gallery/assets/products/";

export default function WithThankYou() {
  return (
    <ReviewRequest
      customer="Priya"
      product={{ name: "Soy candle", variant: "Fig & cedar, 220 g", image: { src: `${PHOTOS}candle.png`, width: 640, height: 640 } }}
      order="#20817"
      deliveredOn="2026-11-10"
      sentOn="2026-11-24"
      waitDays={14}
      incentive="10% off your next order"
      reviewLink="https://casaalbero.example/reviews/new/soy-candle"
      guidelinesLink="https://casaalbero.example/reviews/guidelines"
    />
  );
}
