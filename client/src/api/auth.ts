import { API_BASE_URL } from "./config";

import type { LoginFormValues } from "../schema/auth.schema";

export type User = {
  id: number;
  email: string;
  created_at: string;
};

export const login = async (
  credentials: LoginFormValues
): Promise<User> => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(credentials),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.error ?? "Login failed.");
  }

  return data as User;
};