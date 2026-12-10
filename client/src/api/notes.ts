
import { API_BASE_URL } from "./config";
import type { Note } from "../types/types";

const handleResponse = async (response: Response) => {
  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(data?.error ?? "Something went wrong.");
  }
};

export const getNotes = async (): Promise<Note[]> => {
  const response = await fetch(`${API_BASE_URL}/notes`, {
    credentials: "include",
  });

  await handleResponse(response);
  return response.json();
};

export const deleteNote = async (id: number): Promise<void> => {
  const response = await fetch(`${API_BASE_URL}/notes/${id}`, {
    method: "DELETE",
    credentials: "include",
  });

  await handleResponse(response);
};
