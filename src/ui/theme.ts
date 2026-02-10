import { getDefaultFeltTheme, type FeltTheme } from "./feltThemes";

export type AppTheme = {
  felt: FeltTheme;
  colors: {
    background: string;
    background2: string;
    vignette: string;
    card: string;
    cardBorder: string;
    text: string;
    muted: string;
    primary: string;
  };
};

export function createTheme(felt: FeltTheme): AppTheme {
  return {
    felt,
    colors: {
      background: felt.background,
      background2: felt.background2,
      vignette: felt.vignette,
      card: felt.card,
      cardBorder: felt.cardBorder,
      text: "#f2f5f7",
      muted: "#9aa7b5",
      primary: "#4da3ff",
    },
  };
}

export function getDefaultTheme(): AppTheme {
  return createTheme(getDefaultFeltTheme());
}
