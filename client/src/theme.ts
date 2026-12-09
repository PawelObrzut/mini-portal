import { createTheme } from "@mui/material/styles";
import type { PaletteMode } from "@mui/material";

export const themeColors = {
  light: {
    blueSlate: "#495867",
    paleSky: "#BDD5EA",
    ghostWhite: "#f7f7ff",
  },
  dark: {
    prussianBlue: "#01172f",
    ashGrey: "#ACBFA4",
    brandy: "#742d07",
    raisedSurface: "#082440",
  },
} as const;

export const createAppTheme = (mode: PaletteMode) =>
  createTheme({
    palette:
      mode === "light"
        ? {
            mode,
            primary: { main: themeColors.light.blueSlate },
            secondary: { main: themeColors.light.paleSky },
            text: {
              primary: themeColors.light.blueSlate,
              secondary: themeColors.light.blueSlate,
            },
            background: {
              default: themeColors.light.ghostWhite,
              paper: "#ffffff",
            },
          }
        : {
            mode,
            primary: { main: themeColors.dark.ashGrey },
            secondary: { main: themeColors.dark.brandy },
            text: {
              primary: themeColors.dark.ashGrey,
              secondary: themeColors.dark.ashGrey,
            },
            background: {
              default: themeColors.dark.prussianBlue,
              paper: themeColors.dark.raisedSurface,
            },
          },
  });