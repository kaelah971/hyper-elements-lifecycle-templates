import PaymentRecovery from "../template";

export const meta = { label: "Reminder: a bank decline, after the first retry" };

export default function Reminder() {
  return (
    <PaymentRecovery
      reason="declined"
      customer="Marcus"
      plan="Business plan, yearly"
      amount={1188}
      card={{ network: "Mastercard", last4: "8830" }}
      failedOn="2026-12-01"
      sentOn="2026-12-05"
      retries={[3, 5, 7]}
      graceDays={14}
      updateLink="https://orbit.example/billing/payment-method"
    />
  );
}
