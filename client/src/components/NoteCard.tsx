import {
  Card,
  CardContent,
  Chip,
  Stack,
  Typography,
} from "@mui/material";

import type { Note } from "../types/types";

type NoteCardProps = {
  note: Note;
};

const NoteCard = ({ note }: NoteCardProps) => (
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

        <Typography variant="caption" color="text.disabled">
          Created:{" "}
          {new Date(
            note.created_at.replace(" ", "T") + "Z",
          ).toLocaleDateString()}
        </Typography>
      </Stack>
    </CardContent>
  </Card>
);

export default NoteCard;