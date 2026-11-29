import TeamInvite from "../template";

export const meta = { label: "Admin invite, a small team" };

const ART = "https://hyperelements.dev/generated/gallery/assets/illustrations/";
const face = (n: string) => ({ src: `${ART}avatar-${n}.png`, width: 192, height: 192 });

export default function Admin() {
  return (
    <TeamInvite
      inviter={{ name: "Leo Brandt", email: "leo@harbor.example", avatar: face("leo") }}
      invitee="sol@harbor.example"
      team="Harbor Ops"
      about="running support and operations"
      preview={{ src: `${ART}inbox.png`, width: 1040, height: 520 }}
      role="admin"
      members={[
        { name: "Leo", avatar: face("leo") },
        { name: "Ivy", avatar: face("ivy") },
      ]}
      memberCount={2}
      sentOn="2026-11-29"
      expiresOn="2026-12-13"
      acceptLink="https://orbit.example/invite/accept"
    />
  );
}
