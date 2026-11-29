import PaymentRecovery from "../template";

export const meta = { label: "Recovered: the second retry went through" };

export default function Recovered() {
  return (
    <PaymentRecovery
      status="recovered"
      reason="funds"
      customer="Priya"
      plan="Team plan, monthly"
      amount={49}
      card={{ network: "Visa", last4: "4242" }}
      failedOn="2026-12-01"
      sentOn="2026-12-06"
      retries={[3, 5, 7]}
      graceDays={14}
      updateLink="https://orbit.example/billing/payment-method"
    />
  );
}
