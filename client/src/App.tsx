import { Box, IconButton, Tooltip } from "@mui/material";
import { Navigate, Route, Routes } from "react-router-dom";
import { Link, useNavigate } from "react-router-dom";
import HomeIcon from "@mui/icons-material/Home";
import LogoutIcon from "@mui/icons-material/Logout";
import DashboardIcon from "@mui/icons-material/Dashboard";

import ProtectedRoute from "./components/ProtectedRoute";
import Dashboard from "./pages/Dashboard";
import LandingPage from "./pages/LandingPage";
import ThemeToggleSwitch from "./components/ThemeToggleSwitch";
import LoginPage from "./pages/LoginPage";
import { useAuth } from "./context/AuthContext";

function App() {
  const { user, isLoading, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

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

        <Tooltip title="Dashboard">
          <Link to="/dashboard" aria-label="Dashboard">
            <IconButton color="primary">
              <DashboardIcon />
            </IconButton>
          </Link>
        </Tooltip>

        {!isLoading && user && (
          <Tooltip title="Log out">
            <IconButton onClick={handleLogout} color="primary">
              <LogoutIcon />
            </IconButton>
          </Tooltip>
        )}

        <ThemeToggleSwitch />
      </Box>

      <Box component="main">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Box>
    </>
  );
}

export default App;
