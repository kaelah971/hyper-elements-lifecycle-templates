import RewardsStatement from "../template";

export const meta = { label: "Silver member, close to Gold, points expiring" };

const ART = "https://hyperelements.dev/generated/gallery/assets/illustrations/";
const pic = (n: string) => ({ src: `${ART}reward-${n}.png`, width: 320, height: 320 });

export default function Silver() {
  return (
    <RewardsStatement
      program="Halcyon Club"
      member={{ name: "Noor Haddad", number: "HC 4417 2093" }}
      periodFrom="2026-11-01"
      periodTo="2026-11-30"
      sentOn="2026-12-01"
      openingBalance={41200}
      activity={[
        { date: "2026-11-03", what: "Flight DUB to LIS", points: 1240 },
        { date: "2026-11-07", what: "Flight LIS to DUB", points: 1240 },
        { date: "2026-11-15", what: "Hotel partner, 2 nights", points: 800 },
        { date: "2026-11-22", what: "Lounge pass redeemed", points: -2500 },
        { date: "2026-11-28", what: "Card spend bonus", points: 650 },
      ]}
      tiers={[{ name: "Blue", from: 0 }, { name: "Silver", from: 15000 }, { name: "Gold", from: 40000 }, { name: "Platinum", from: 80000 }]}
      qualifying={34800}
      tierDeadline="2026-12-31"
      picture={{ src: `${ART}route.gif`, width: 1040, height: 400 }}
      rewards={[
        { name: "Lounge pass", cost: 2500, image: pic("lounge") },
        { name: "Seat upgrade", cost: 18000, image: pic("upgrade") },
        { name: "Extra bag", cost: 6000, image: pic("bag") },
        { name: "Wi-Fi for a year", cost: 52000, image: pic("wifi") },
      ]}
      expiring={{ points: 1200, on: "2027-01-31" }}
      rewardsLink="https://halcyon.example/club/rewards"
    />
  );
}
