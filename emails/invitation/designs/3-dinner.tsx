import Invitation from "../template";

export const meta = { label: "A supper club dinner, no schedule" };

export default function Dinner() {
  return (
    <Invitation
      kind="dinner"
      hosts={["Mina", "Jules"]}
      occasion="a midsummer supper in the walled garden"
      guest="Dr. Kofi Mensah"
      date="2027-06-21"
      startTime="19:30"
      venue={{ name: "The Walled Garden", address: "Hartwell House, Aylesbury" }}
      note="Five courses from the garden, long tables, and candles until the light goes."
      rsvpBy="2027-06-07"
      rsvpLink="https://juniper.example/rsvp/midsummer"
      calendarLink="https://juniper.example/rsvp/midsummer/calendar.ics"
      sentOn="2027-05-10"
    />
  );
}
