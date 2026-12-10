
import {
  useForm,
  Controller,
} from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  TextField,
} from "@mui/material";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createNote } from "../api/notes";
import {
  noteSchema,
  noteCategories,
  type NoteFormValues,
} from "../schema/note.schema";

type NoteFormProps = {
  open: boolean;
  onClose: () => void;
};

const NoteForm = ({ open, onClose }: NoteFormProps) => {
  const queryClient = useQueryClient();

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NoteFormValues>({
    resolver: zodResolver(noteSchema),
    defaultValues: {
      title: "",
      content: "",
      category: undefined,
    },
  });

  const createMutation = useMutation({
    mutationFn: createNote,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["notes"],
      });

      reset();
      onClose();
    },
  });

  const handleClose = () => {
    if (createMutation.isPending) return;

    reset();
    createMutation.reset();
    onClose();
  };

  const onSubmit = (values: NoteFormValues) => {
    createMutation.mutate(values);
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="sm"
    >
      <Box component="form" onSubmit={handleSubmit(onSubmit)}>
        <DialogTitle>Create a note</DialogTitle>

        <DialogContent>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
            <TextField
              label="Title"
              fullWidth
              autoFocus
              {...register("title")}
              error={!!errors.title}
              helperText={errors.title?.message}
            />

            <TextField
              label="Content"
              fullWidth
              multiline
              minRows={4}
              {...register("content")}
            />

            <Controller
              name="category"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  label="Category"
                  fullWidth
                  value={field.value ?? ""}
                  onChange={(event) => {
                    field.onChange(
                      event.target.value === ""
                        ? undefined
                        : event.target.value,
                    );
                  }}
                >
                  <MenuItem value="">No category</MenuItem>

                  {noteCategories.map((category) => (
                    <MenuItem key={category} value={category}>
                      {category}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />

            {createMutation.isError && (
              <Alert severity="error">
                {createMutation.error instanceof Error
                  ? createMutation.error.message
                  : "Could not create the note."}
              </Alert>
            )}
          </Box>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={handleClose}
            disabled={createMutation.isPending}
          >
            Cancel
          </Button>

          <Button
            type="submit"
            variant="contained"
            disabled={createMutation.isPending}
          >
            {createMutation.isPending ? "Creating..." : "Create note"}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
};

export default NoteForm;
