/** Sherbet. An ice cream parlour with an app: bubblegum pink and sunny yellow, rounded Fredoka over Nunito, big soft corners. */
import { defineTheme } from "@hyper-elements/react";
import type { Brand } from "../_brand";

export const brand: Brand = {
  name: "Sherbet",
  theme: defineTheme({
    colors: {
      background: "#ffffff",
      foreground: "#3a1f3d",
      primary: "#c81d64",
      primaryForeground: "#ffffff",
      border: "#ffd3e4",
      muted: "#7a5a7c",
      surface: "#fff1f7",
      accent: "#ffd23f",
    },
    fonts: { body: "Nunito, 'Helvetica Neue', Arial, sans-serif", heading: "Fredoka, Nunito, 'Helvetica Neue', Arial, sans-serif" },
    fontSizes: { body: 17, small: 14 },
    lineHeights: { body: 1.6, heading: 1.15 },
    spacing: { xs: 6, sm: 12, md: 20, lg: 32, xl: 52 },
    radii: { sm: 16, md: 28 },
    elements: {
      Heading: {
        fontWeight: 600,
        by: {
          level: {
            1: { fontSize: 40, lineHeight: 1.15 },
            2: { fontSize: 28, lineHeight: 1.25 },
            3: { fontSize: 21, lineHeight: 1.25 },
          },
        },
      },
    },
  }),
  logo: { src: "https://hyperelements.dev/generated/gallery/assets/brands/sherbet/logo.png", width: 480, height: 120, alt: "Sherbet" },
  address: "22 Harbour Street, Brighton",
  links: {
    site: "https://sherbet.example",
    domains: ["sherbet.example", "*.sherbet.example"],
    unsubscribe: "https://sherbet.example/unsubscribe",
    preferences: "https://sherbet.example/account/emails",
    help: "https://sherbet.example/help",
  },
  currency: "GBP",
  legal: { entity: "Sherbet Ices Ltd" },
  support: { phone: "+44 20 7946 0000", hours: "9am to 6pm" },
  lang: "en-GB",
  fonts: [
    { family: "Nunito", src: "https://hyperelements.dev/generated/gallery/assets/fonts/Nunito-400.ttf", weight: 400, style: "normal" },
    { family: "Nunito", src: "https://hyperelements.dev/generated/gallery/assets/fonts/Nunito-700.ttf", weight: 700, style: "normal" },
    { family: "Nunito", src: "https://hyperelements.dev/generated/gallery/assets/fonts/Nunito-800.ttf", weight: 800, style: "normal" },
    { family: "Fredoka", src: "https://hyperelements.dev/generated/gallery/assets/fonts/Fredoka-600.ttf", weight: 600, style: "normal" },
  ],
};
