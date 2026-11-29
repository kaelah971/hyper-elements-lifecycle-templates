import AccountDeletion from "../template";

export const meta = { label: "Completed under the CCPA, nothing kept" };

export default function Completed() {
  return (
    <AccountDeletion
      kind="completed"
      customer="Jordan"
      reference="DEL-31882"
      region="us-ca"
      requestedOn="2026-11-02"
      sentOn="2026-11-16"
      deletesOn="2026-11-16"
      deleted={["Your profile and sign-in details", "Your saved addresses and payment methods", "Your order history and wishlists"]}
      kept={[]}
    />
  );
}
