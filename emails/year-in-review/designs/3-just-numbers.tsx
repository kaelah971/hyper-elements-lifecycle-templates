import YearInReview from "../template";

export const meta = { label: "A light year: just the numbers, an honest rank" };

export default function JustNumbers() {
  return (
    <YearInReview
      customer="Leo"
      year={2026}
      sentOn="2026-12-20"
      visits={[0, 0, 0, 1, 0, 2, 1, 0, 0, 1, 0, 0]}
      items={7}
      rank={{ position: 11200, of: 18400 }}
      link="https://sherbet.example/year/2026"
    />
  );
}
