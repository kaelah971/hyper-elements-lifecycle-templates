import RewardsStatement from "../template";

export const meta = { label: "Top tier, a big redemption" };

const ART = "https://hyperelements.dev/generated/gallery/assets/illustrations/";
const pic = (n: string) => ({ src: `${ART}reward-${n}.png`, width: 320, height: 320 });

export default function TopTier() {
  return (
    <RewardsStatement
      program="Halcyon Club"
      member={{ name: "Amara Okafor", number: "HC 0007 3314" }}
      periodFrom="2026-11-01"
      periodTo="2026-11-30"
      sentOn="2026-12-02"
      openingBalance={96400}
      activity={[
        { date: "2026-11-05", what: "Flight DUB to JFK", points: 6200 },
        { date: "2026-11-12", what: "Seat upgrade redeemed", points: -18000 },
        { date: "2026-11-12", what: "Flight JFK to DUB", points: 6200 },
      ]}
      tiers={[{ name: "Blue", from: 0 }, { name: "Silver", from: 15000 }, { name: "Gold", from: 40000 }, { name: "Platinum", from: 80000 }]}
      qualifying={88600}
      tierDeadline="2026-12-31"
      rewards={[
        { name: "Seat upgrade", cost: 18000, image: pic("upgrade") },
        { name: "Wi-Fi for a year", cost: 52000, image: pic("wifi") },
      ]}
      rewardsLink="https://halcyon.example/club/rewards"
    />
  );
}
