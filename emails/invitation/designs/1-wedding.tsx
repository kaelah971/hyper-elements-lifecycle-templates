import Invitation from "../template";

export const meta = { label: "A garden wedding, with the day's schedule" };

export default function Wedding() {
  return (
    <Invitation
      kind="wedding"
      hosts={["Amara", "Theo"]}
      guest="Priya and Sam"
      plusOnes={0}
      date="2027-06-12"
      startTime="14:00"
      endTime="23:30"
      venue={{ name: "The Orchard Barn", address: "Old Orchard Lane, Stow-on-the-Wold", mapLink: "https://maps.google.com/?q=Stow-on-the-Wold" }}
      schedule={[
        { time: "14:00", what: "The ceremony, under the old pear tree", icon: "rings" },
        { time: "15:00", what: "Drinks and lawn games", icon: "glass" },
        { time: "16:30", what: "Photographs by the orchard wall", icon: "camera" },
        { time: "18:00", what: "Dinner in the barn", icon: "dinner" },
        { time: "20:30", what: "Cake, then dancing", icon: "music" },
      ]}
      dressCode="Garden formal: the lawn is soft, so leave the stilettos"
      note="We can't wait to celebrate with the people we love most."
      rsvpBy="2027-05-01"
      rsvpLink="https://juniper.example/rsvp/amara-theo"
      calendarLink="https://juniper.example/rsvp/amara-theo/calendar.ics"
      registryLink="https://juniper.example/gifts/amara-theo"
      sentOn="2027-03-01"
    />
  );
}
