import TeamInvite from "../template";

export const meta = { label: "Viewer invite, no photos: initials instead" };

export default function Viewer() {
  return (
    <TeamInvite
      inviter={{ name: "Ren Okafor", email: "ren@studio.example" }}
      invitee="client@acme.example"
      team="Acme rebrand"
      about="sharing drafts of the new identity"
      role="viewer"
      note="Here's where we'll share drafts. Comment on anything."
      members={[{ name: "Ren Okafor" }, { name: "Kit Moreau" }, { name: "Ivy Chen" }]}
      memberCount={5}
      sentOn="2026-11-29"
      expiresOn="2026-12-29"
      acceptLink="https://orbit.example/invite/accept"
    />
  );
}
