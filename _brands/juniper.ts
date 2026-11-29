/** Juniper & Vine. A garden venue and stationer: sage and gold on ivory, Playfair Display over Lora, fine lines. */
import { defineTheme } from "@hyper-elements/react";
import type { Brand } from "../_brand";

export const brand: Brand = {
  name: "Juniper & Vine",
  theme: defineTheme({
    colors: {
      background: "#fffdf8",
      foreground: "#2c2a25",
      primary: "#4a6650",
      primaryForeground: "#ffffff",
      border: "#e3dccd",
      muted: "#6b655b",
      surface: "#f5f0e6",
      accent: "#c4a165",
    },
    fonts: { body: "Lora, Georgia, 'Times New Roman', serif", heading: "'Playfair Display', Georgia, 'Times New Roman', serif" },
    fontSizes: { body: 17, small: 14 },
    lineHeights: { body: 1.65, heading: 1.15 },
    spacing: { xs: 6, sm: 12, md: 20, lg: 32, xl: 56 },
    radii: { sm: 2, md: 4 },
    elements: {
      Heading: {
        fontWeight: 700,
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
  logo: { src: "https://hyperelements.dev/generated/gallery/assets/brands/juniper/logo.png", width: 480, height: 120, alt: "Juniper & Vine" },
  address: "Old Orchard Lane, Stow-on-the-Wold",
  links: {
    site: "https://juniper.example",
    domains: ["juniper.example", "*.juniper.example"],
    unsubscribe: "https://juniper.example/unsubscribe",
    preferences: "https://juniper.example/account/emails",
    help: "https://juniper.example/help",
  },
  currency: "GBP",
  legal: { entity: "Juniper & Vine Ltd" },
  support: { phone: "+44 20 7946 0000", hours: "9am to 6pm" },
  lang: "en-GB",
  fonts: [
    { family: "Lora", src: "https://hyperelements.dev/generated/gallery/assets/fonts/Lora-400.ttf", weight: 400, style: "normal" },
    { family: "Lora", src: "https://hyperelements.dev/generated/gallery/assets/fonts/Lora-700.ttf", weight: 700, style: "normal" },
    { family: "Playfair Display", src: "https://hyperelements.dev/generated/gallery/assets/fonts/PlayfairDisplay-700.ttf", weight: 700, style: "normal" },
    { family: "Playfair Display", src: "https://hyperelements.dev/generated/gallery/assets/fonts/PlayfairDisplay-700-italic.ttf", weight: 700, style: "italic" },
    { family: "Playfair Display", src: "https://hyperelements.dev/generated/gallery/assets/fonts/PlayfairDisplay-400-italic.ttf", weight: 400, style: "italic" },
  ],
};
