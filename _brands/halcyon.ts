/** Halcyon. An airline's loyalty club: midnight navy and amber, Space Grotesk over DM Sans, crisp corners. */
import { defineTheme } from "@hyper-elements/react";
import type { Brand } from "../_brand";

export const brand: Brand = {
  name: "Halcyon",
  theme: defineTheme({
    colors: {
      background: "#ffffff",
      foreground: "#0f1a33",
      primary: "#14213d",
      primaryForeground: "#ffffff",
      border: "#dbe2f0",
      muted: "#566079",
      surface: "#eef2fa",
      accent: "#f5a524",
    },
    fonts: { body: "'DM Sans', 'Helvetica Neue', Arial, sans-serif", heading: "'Space Grotesk', 'DM Sans', 'Helvetica Neue', Arial, sans-serif" },
    fontSizes: { body: 16, small: 14 },
    lineHeights: { body: 1.6, heading: 1.15 },
    spacing: { xs: 6, sm: 12, md: 20, lg: 32, xl: 52 },
    radii: { sm: 8, md: 16 },
    elements: {
      Heading: {
        fontWeight: 700,
        by: {
          level: {
            1: { fontSize: 38, lineHeight: 1.15 },
            2: { fontSize: 27, lineHeight: 1.25 },
            3: { fontSize: 20, lineHeight: 1.25 },
          },
        },
      },
    },
  }),
  logo: { src: "https://hyperelements.dev/generated/gallery/assets/brands/halcyon/logo.png", width: 480, height: 120, alt: "Halcyon" },
  address: "Terminal Road 4, Dublin Airport",
  links: {
    site: "https://halcyon.example",
    domains: ["halcyon.example", "*.halcyon.example"],
    unsubscribe: "https://halcyon.example/unsubscribe",
    preferences: "https://halcyon.example/account/emails",
    help: "https://halcyon.example/help",
  },
  currency: "EUR",
  legal: { entity: "Halcyon Airways DAC" },
  support: { phone: "+44 20 7946 0000", hours: "9am to 6pm" },
  lang: "en",
  fonts: [
    { family: "DM Sans", src: "https://hyperelements.dev/generated/gallery/assets/fonts/DMSans-400.ttf", weight: 400, style: "normal" },
    { family: "DM Sans", src: "https://hyperelements.dev/generated/gallery/assets/fonts/DMSans-700.ttf", weight: 700, style: "normal" },
    { family: "DM Sans", src: "https://hyperelements.dev/generated/gallery/assets/fonts/DMSans-800.ttf", weight: 800, style: "normal" },
    { family: "Space Grotesk", src: "https://hyperelements.dev/generated/gallery/assets/fonts/SpaceGrotesk-700.ttf", weight: 700, style: "normal" },
  ],
};
