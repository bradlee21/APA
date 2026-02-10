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
  {
    id: "emerald",
    name: "Emerald",
    background: "#0b2a22",
    background2: "#12362c",
    vignette: "rgba(0,0,0,0.35)",
    card: "#13382e",
    cardBorder: "#1b4a3c",
  },
  {
    id: "burgundy",
    name: "Burgundy",
    background: "#2a0f1a",
    background2: "#3a1624",
    vignette: "rgba(0,0,0,0.4)",
    card: "#321621",
    cardBorder: "#4a2331",
  },
  {
    id: "slate",
    name: "Slate",
    background: "#12161c",
    background2: "#1a2028",
    vignette: "rgba(0,0,0,0.35)",
    card: "#1c222b",
    cardBorder: "#2a333f",
  },
  {
    id: "teal",
    name: "Deep Teal",
    background: "#0b2430",
    background2: "#123040",
    vignette: "rgba(0,0,0,0.35)",
    card: "#143346",
    cardBorder: "#1a4258",
  },
  {
    id: "purple",
    name: "Purple",
    background: "#1f1233",
    background2: "#2a1942",
    vignette: "rgba(0,0,0,0.4)",
    card: "#2b1a44",
    cardBorder: "#3a2657",
  },
  {
    id: "pink",
    name: "Bright Pink",
    background: "#4a1230",
    background2: "#5e1a3e",
    vignette: "rgba(0,0,0,0.4)",
    card: "#5b1a3b",
    cardBorder: "#7a2752",
  },
];

export function getDefaultFeltTheme(): FeltTheme {
  return FELT_THEMES[0];
}
