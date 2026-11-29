import YearInReview from "../template";

export const meta = { label: "An ice cream regular's year: favourites, badges and a rank" };

const ART = "https://hyperelements.dev/generated/gallery/assets/illustrations/";
const img = (n: string, size: number) => ({ src: `${ART}${n}.png`, width: size, height: size });

export default function IceCream() {
  return (
    <YearInReview
      customer="Sam"
      year={2026}
      sentOn="2026-12-15"
      visits={[1, 0, 2, 3, 5, 7, 11, 9, 4, 2, 1, 1]}
      items={71}
      favourites={[
        { name: "Strawberry ripple", count: 24, image: img("scoop-strawberry", 320) },
        { name: "Pistachio", count: 17, image: img("scoop-pistachio", 320) },
        { name: "Mango sorbet", count: 9, image: img("scoop-mango", 320) },
      ]}
      saved={38}
      rank={{ position: 312, of: 18400 }}
      badges={[
        { name: "Early bird", why: "10 visits before noon", image: img("badge-earlybird", 240) },
        { name: "Weekender", why: "Most of your visits on Saturdays", image: img("badge-weekend", 240) },
        { name: "Explorer", why: "Tried 14 flavours", image: img("badge-explorer", 240) },
      ]}
      link="https://sherbet.example/year/2026"
    />
  );
}
