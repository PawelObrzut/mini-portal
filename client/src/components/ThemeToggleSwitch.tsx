import { FormControlLabel, Switch } from "@mui/material";
import { useAppTheme } from "../providers/AppThemeProvider";

const ThemeToggle = () => {
  const { mode, toggleTheme } = useAppTheme();

  return (
    <FormControlLabel
      control={
        <Switch
          checked={mode === "dark"}
          onChange={toggleTheme}
          slotProps={{ input: { "aria-label": "Toggle dark theme" } }}
        />
      }
      label={mode === "dark" ? "Dark" : "Light"}
    />
  );
};

export default ThemeToggle;
