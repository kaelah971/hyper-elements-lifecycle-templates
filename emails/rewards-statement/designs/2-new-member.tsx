import RewardsStatement from "../template";

export const meta = { label: "A new member's first statement" };

const ART = "https://hyperelements.dev/generated/gallery/assets/illustrations/";
const pic = (n: string) => ({ src: `${ART}reward-${n}.png`, width: 320, height: 320 });

export default function NewMember() {
  return (
    <RewardsStatement
      program="Halcyon Club"
      member={{ name: "Leo Brandt", number: "HC 9902 1180" }}
      periodFrom="2026-11-01"
      periodTo="2026-11-30"
      sentOn="2026-12-01"
      openingBalance={0}
      activity={[
        { date: "2026-11-02", what: "Welcome bonus", points: 1000 },
        { date: "2026-11-19", what: "Flight DUB to AMS", points: 900 },
      ]}
      tiers={[{ name: "Blue", from: 0 }, { name: "Silver", from: 15000 }, { name: "Gold", from: 40000 }]}
      qualifying={900}
      tierDeadline="2027-10-31"
      rewards={[
        { name: "Lounge pass", cost: 2500, image: pic("lounge") },
        { name: "Extra bag", cost: 6000, image: pic("bag") },
      ]}
      rewardsLink="https://halcyon.example/club/rewards"
    />
  );
}
