import YearInReview from "../template";

export const meta = { label: "A family's year, sent in January" };

const ART = "https://hyperelements.dev/generated/gallery/assets/illustrations/";
const img = (n: string, size: number) => ({ src: `${ART}${n}.png`, width: size, height: size });

export default function Sharing() {
  return (
    <YearInReview
      customer="Priya"
      year={2026}
      sentOn="2027-01-04"
      visits={[0, 1, 1, 2, 3, 4, 6, 6, 3, 1, 0, 2]}
      items={88}
      favourites={[
        { name: "Chocolate fudge", count: 30, image: img("scoop-chocolate", 320) },
        { name: "Blueberry swirl", count: 21, image: img("scoop-blueberry", 320) },
      ]}
      badges={[{ name: "Sharer", why: "Two or more scoops on 19 visits", image: img("badge-sharer", 240) }]}
      link="https://sherbet.example/year/2026"
    />
  );
}
