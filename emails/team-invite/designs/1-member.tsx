import TeamInvite from "../template";

export const meta = { label: "Member invite, with a note and five faces" };

const ART = "https://hyperelements.dev/generated/gallery/assets/illustrations/";
const face = (n: string) => ({ src: `${ART}avatar-${n}.png`, width: 192, height: 192 });

export default function Member() {
  return (
    <TeamInvite
      inviter={{ name: "Maya Patel", email: "maya@northwind.example", avatar: face("maya") }}
      invitee="leo@northwind.example"
      team="Northwind Design"
      about="planning the spring launch"
      preview={{ src: `${ART}team-board.gif`, width: 1040, height: 520 }}
      role="member"
      note="We're moving the spring launch here. Your boards from last quarter are already in, come say hi!"
      members={[
        { name: "Ivy", avatar: face("ivy") },
        { name: "Sol", avatar: face("sol") },
        { name: "Kit", avatar: face("kit") },
        { name: "Ren", avatar: face("ren") },
      ]}
      memberCount={12}
      sentOn="2026-11-29"
      expiresOn="2026-12-06"
      acceptLink="https://orbit.example/invite/accept"
    />
  );
}
