import Invitation from "../template";

export const meta = { label: "A thirtieth birthday party, bring a friend" };

export default function Birthday() {
  return (
    <Invitation
      kind="party"
      hosts={["Ava"]}
      occasion="her thirtieth birthday party"
      guest="Leo"
      plusOnes={1}
      date="2027-02-20"
      startTime="19:00"
      venue={{ name: "The Glasshouse", address: "12 Canal Street, Bath", mapLink: "https://maps.apple.com/?q=Bath" }}
      schedule={[
        { time: "19:00", what: "Cocktails", icon: "glass" },
        { time: "20:00", what: "Small plates", icon: "dinner" },
        { time: "21:30", what: "Cake and a toast", icon: "cake" },
        { time: "22:00", what: "The DJ takes over", icon: "music" },
      ]}
      dressCode="Something sparkly"
      rsvpBy="2027-02-06"
      rsvpLink="https://juniper.example/rsvp/ava-30"
      sentOn="2027-01-10"
    />
  );
}
