export type User = {
  id: number;
  email: string;
  created_at: string;
};

export type NoteCategory =
  | "Praca"
  | "Dom"
  | "Inwestycje"
  | "Szkolenia"
  | "Inne";

export type Note = {
  id: number;
  title: string;
  content: string | null;
  category: NoteCategory | null;
  created_at: string;
  updated_at: string;
};
