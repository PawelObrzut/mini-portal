import { Box, Button, Typography } from "@mui/material";
import { Link } from "react-router-dom";

const LandingPage = () => {
  return (
    <Box
      component="main"
      sx={{
        minHeight: "80vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        p: 3,
      }}
    >
      <Typography variant="h3" component="h1">
        Welcome to Mini Portal
      </Typography>

      <Typography color="text.secondary">
        Your personal notes, all in one place.
      </Typography>

      <Button
        component={Link}
        to="/login"
        variant="contained"
        size="large"
        sx={{ mt: 5 }}
      >
        Login
      </Button>
    </Box>
  );
};

export default LandingPage;