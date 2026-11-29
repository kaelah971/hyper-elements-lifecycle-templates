import PaymentRecovery from "../template";

export const meta = { label: "Final notice: an expired card, no retries" };

export default function FinalNotice() {
  return (
    <PaymentRecovery
      reason="expired"
      customer="Ana"
      plan="Pro plan, monthly"
      amount={19}
      card={{ network: "Visa", last4: "0071", expires: "11/26" }}
      failedOn="2026-12-01"
      sentOn="2026-12-12"
      graceDays={14}
      keptDays={60}
      updateLink="https://orbit.example/billing/payment-method"
    />
  );
}
