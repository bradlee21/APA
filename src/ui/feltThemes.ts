export type FeltTheme = {
  id: string;
  name: string;
  background: string;
  background2: string;
  vignette: string;
  card: string;
  cardBorder: string;
};

export const FELT_THEMES: FeltTheme[] = [
  {
    id: "darkFelt",
    name: "Dark Felt",
    background: "#0b0f14",
    background2: "#121a22",
    vignette: "rgba(0,0,0,0.4)",
    card: "#121a22",
    cardBorder: "#1f2a36",
  },
  {
    id: "classicGreen",
    name: "Classic Green",
    background: "#0f2d1f",
    background2: "#143a28",
    vignette: "rgba(0,0,0,0.35)",
    card: "#173b29",
    cardBorder: "#1f4a36",
  },
  {
    id: "tournamentBlue",
    name: "Tournament Blue",
    background: "#0c1f33",
    background2: "#112a44",
    vignette: "rgba(0,0,0,0.35)",
    card: "#142d48",
    cardBorder: "#1b3a5b",
  },
];

export function getDefaultFeltTheme(): FeltTheme {
  return FELT_THEMES[0];
}
