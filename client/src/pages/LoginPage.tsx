import { useState } from "react";
import { Box, Button, Stack, Typography } from "@mui/material";

import LoginForm from "../components/LoginForm";
import RegisterForm from "../components/RegisterForm";

const LoginPage = () => {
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
      <LoginForm />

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
            "&:hover": { bgcolor: "#004650" },
          }}
        >
          Register
        </Button>
      </Stack>

      <RegisterForm
        open={registerOpen}
        onClose={() => setRegisterOpen(false)}
      />
    </Box>
  );
};

export default LoginPage;