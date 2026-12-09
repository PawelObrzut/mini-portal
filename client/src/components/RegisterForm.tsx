import {
  Box,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
} from "@mui/material";

type RegisterFormProps = {
  open: boolean;
  onClose: () => void;
};

const RegisterForm = ({ open, onClose }: RegisterFormProps) => {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Create an account</DialogTitle>

      <DialogContent>
        <Box component="form" sx={{ pt: 1 }}>
          <Stack spacing={2}>
            <TextField
              label="Email"
              type="email"
              name="registerEmail"
              autoComplete="email"
              fullWidth
              required
            />

            <TextField
              label="Password"
              type="password"
              name="registerPassword"
              autoComplete="new-password"
              fullWidth
              required
            />

            <Button type="submit" variant="contained" fullWidth >
              Register
            </Button>
          </Stack>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default RegisterForm;