import { useState } from "react";
import { Box, Button, Stack, Typography } from "@mui/material";

import LoginForm from "../components/LoginForm";
import RegisterForm from "../components/RegisterForm";

const LoginPage = () => {
  const [registerOpen, setRegisterOpen] = useState(false);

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
          onClick={(event) => {
            event.currentTarget.blur();
            setRegisterOpen(true);
          }}
          variant="contained"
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
