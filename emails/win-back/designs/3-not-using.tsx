import WinBack from "../template";

export const meta = { label: "They weren't using it: one change, no offer" };

const ART = "https://hyperelements.dev/generated/gallery/assets/illustrations/";

export default function NotUsing() {
  return (
    <WinBack
      customer="Leo"
      plan="Plus"
      cancelledOn="2026-10-01"
      sentOn="2026-11-29"
      reason="not-using"
      news={[{ title: "A weekly digest", detail: "One short email on Monday with what changed, so you don't have to check in.", shippedOn: "2026-11-02", icon: { src: `${ART}icon-heart.png`, width: 192, height: 192 } }]}
      price={8}
      restartLink="https://oyen.example/account/restart"
    />
  );
}
