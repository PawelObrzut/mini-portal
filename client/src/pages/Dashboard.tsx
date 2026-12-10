import {
  Alert,
  Box,
  CircularProgress,
  Stack,
  Typography,
} from "@mui/material";

import { useQuery } from "@tanstack/react-query";

import { getNotes } from "../api/notes";
import NoteCard from "../components/NoteCard";

const Dashboard = () => {
  const {
    data: notes = [],
    isPending,
    isError,
    error,
    isRefetchError,
  } = useQuery({
    queryKey: ["notes"],
    queryFn: getNotes,
  });

  return (
    <Box sx={{ maxWidth: 1400, mx: "auto", p: 3 }}>
      <Stack spacing={3}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            Notes:
          </Typography>
        </Box>

        {isPending && (
          <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
            <CircularProgress />
          </Box>
        )}

        {isError && !notes.length && (
          <Alert severity="error">
            {error instanceof Error
              ? error.message
              : "Could not retrieve notes."}
          </Alert>
        )}

        {isRefetchError && (
          <Alert severity="warning">
            Could not refresh your notes. Displaying previously loaded data.
          </Alert>
        )}

        {!isPending && !isError && notes.length === 0 && (
          <Typography color="text.secondary">
            You haven't created any notes yet.
          </Typography>
        )}

        {notes.length > 0 && (
          <Box
            sx={{
              columnCount: { xs: 1, sm: 2, lg: 3 },
              columnGap: 2,
            }}
          >
            {notes.map((note) => (
              <Box
                key={note.id}
                sx={{
                  display: "inline-block",
                  width: "100%",
                  mb: 2,
                  breakInside: "avoid",
                }}
              >
                <NoteCard note={note} />
              </Box>
            ))}
          </Box>
        )}
      </Stack>
    </Box>
  );
};

export default Dashboard;