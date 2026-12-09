import { describe, expect, it } from "vitest";
import { createAppTheme, themeColors } from "../theme";

describe("Application theme", () => {
  it("applies the requested light palette", () => {
    const theme = createAppTheme("light");

    expect(theme.palette.text.primary).toBe(themeColors.light.blueSlate);
    expect(theme.palette.secondary.main).toBe(themeColors.light.paleSky);
    expect(theme.palette.background.default).toBe(themeColors.light.ghostWhite);
  });

  it("applies the requested dark palette", () => {
    const theme = createAppTheme("dark");

    expect(theme.palette.background.default).toBe(themeColors.dark.prussianBlue);
    expect(theme.palette.text.primary).toBe(themeColors.dark.ashGrey);
    expect(theme.palette.secondary.main).toBe(themeColors.dark.brandy);
  });
});
