import { useState } from "react";
import {
  Box,
  Button,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import RegisterForm from "../components/RegisterForm";

const LoginForm = () => {
  const [registerOpen, setRegisterOpen] = useState(false);

  const toggleRegister = () => setRegisterOpen((prev) => !prev);

  return (
    <Box
      sx={{
        minHeight: "80vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        p: 2,
      }}
    >
      <Paper elevation={3} sx={{ width: "100%", maxWidth: 400, p: 4 }}>
        <Stack spacing={3}>
          <Typography variant="h5" component="h1" sx={{ textAlign: "center" }}>
            Sign in
          </Typography>

          <Box component="form">
            <Stack spacing={2}>
              <TextField
                label="Email"
                type="email"
                name="email"
                autoComplete="email"
                fullWidth
                required
              />

              <TextField
                label="Password"
                type="password"
                name="password"
                autoComplete="current-password"
                fullWidth
                required
              />

              <Button type="submit" variant="contained" fullWidth>
                Login
              </Button>
            </Stack>
          </Box>
        </Stack>
      </Paper>

      <Stack
        direction="column"
        spacing={1}
        sx={{ mt: 2, alignItems: "center" }}
      >
        <Typography color="text.secondary">
          Not a user? Create an account.
        </Typography>

        <Button
          onClick={toggleRegister}
          variant="contained"
          sx={{
            minWidth: 180,
            bgcolor: "#005c69",
            "&:hover": { bgcolor: "#c2185b" },
          }}
        >
          Register
        </Button>
      </Stack>

      <RegisterForm open={registerOpen} onClose={toggleRegister} />
    </Box>
  );
};

export default LoginForm;
