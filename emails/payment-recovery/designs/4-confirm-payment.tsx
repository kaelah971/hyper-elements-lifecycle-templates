import PaymentRecovery from "../template";

export const meta = { label: "First notice: the bank asks the customer to confirm (3-D Secure)" };

export default function ConfirmPayment() {
  return (
    <PaymentRecovery
      reason="authentication"
      customer="Lukas"
      plan="Starter plan, monthly"
      amount={12}
      card={{ network: "Mastercard", last4: "5100" }}
      failedOn="2026-12-01"
      sentOn="2026-12-01"
      graceDays={10}
      updateLink="https://orbit.example/billing/confirm"
    />
  );
}
