
import { useState } from "react";

import {
  Alert,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";

import DeleteIcon from "@mui/icons-material/Delete";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteNote } from "../api/notes";
import type { Note } from "../schema/note.schema";

type NoteCardProps = {
  note: Note;
};

const NoteCard = ({ note }: NoteCardProps) => {
  const [confirmOpen, setConfirmOpen] = useState(false);

  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: () => deleteNote(note.id),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["notes"],
      });

      setConfirmOpen(false);
    },
  });

  const handleDelete = () => {
    deleteMutation.mutate();
  };

  return (
    <>
      <Card variant="outlined">
        <CardContent>
          <Stack spacing={1.5}>
            <Typography variant="h6" component="h2">
              {note.title}
            </Typography>

            {note.category && (
              <Stack direction="row">
                <Chip
                  label={note.category}
                  size="small"
                  color="primary"
                  sx={{ borderRadius: 1 }}
                />
              </Stack>
            )}

            {note.content && (
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                  whiteSpace: "pre-wrap",
                  overflowWrap: "anywhere",
                }}
              >
                {note.content}
              </Typography>
            )}

            <Stack
              direction="row"
              spacing={1}
              sx={{
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Typography variant="caption" color="text.disabled">
                Created:{" "}
                {new Date(
                  note.created_at.replace(" ", "T") + "Z",
                ).toLocaleDateString("pl-PL")}
              </Typography>

              <Tooltip title="Delete note">
                <IconButton
                  onClick={() => setConfirmOpen(true)}
                  color="error"
                  size="small"
                  aria-label="Delete note"
                >
                  <DeleteIcon />
                </IconButton>
              </Tooltip>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      <Dialog
        open={confirmOpen}
        onClose={() => {
          if (!deleteMutation.isPending) {
            setConfirmOpen(false);
          }
        }}
      >
        <DialogTitle>Delete note?</DialogTitle>

        <DialogContent>
          <DialogContentText>
            {note.title}
          </DialogContentText>

          {deleteMutation.isError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {deleteMutation.error instanceof Error
                ? deleteMutation.error.message
                : "Could not delete the note."}
            </Alert>
          )}
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => setConfirmOpen(false)}
            disabled={deleteMutation.isPending}
          >
            Cancel
          </Button>

          <Button
            onClick={handleDelete}
            color="error"
            variant="contained"
            disabled={deleteMutation.isPending}
          >
            {deleteMutation.isPending ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default NoteCard;
