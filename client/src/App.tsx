import { Box, IconButton, Tooltip } from "@mui/material";
import { Navigate, Route, Routes } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import LandingPage from "./pages/LandingPage";
import ThemeToggleSwitch from "./components/ThemeToggleSwitch";
import LoginPage from "./pages/LoginPage";
import HomeIcon from "@mui/icons-material/Home";
import { Link } from "react-router-dom";

function App() {
  return (
    <>
      <Box
        sx={{
          display: "flex",
          justifyContent: "flex-end",
          alignItems: "center",
          gap: 1,
          p: 2,
        }}
      >
        <Tooltip title="Home">
          <Link to="/" aria-label="Home">
            <IconButton color="primary">
              <HomeIcon />
            </IconButton>
          </Link>
        </Tooltip>
        <ThemeToggleSwitch />
      </Box>

      <Box component="main">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Box>
    </>
  );
}

export default App;
