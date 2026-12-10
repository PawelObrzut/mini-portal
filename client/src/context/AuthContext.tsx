
import {
  createContext,
  useContext,
  type ReactNode,
} from "react";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  login as loginRequest,
  logout as logoutRequest,
  getCurrentUser,
} from "../api/auth";

import type { User } from "../types/types";
import type { LoginFormValues } from "../schema/auth.schema";

type AuthContextType = {
  user: User | null;
  isLoading: boolean;
  login: (credentials: LoginFormValues) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

type AuthProviderProps = {
  children: ReactNode;
};

const CURRENT_USER_QUERY_KEY = ["currentUser"];

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const queryClient = useQueryClient();

  const {
    data: user = null,
    isPending,
  } = useQuery({
    queryKey: CURRENT_USER_QUERY_KEY,
    queryFn: getCurrentUser,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  const loginMutation = useMutation({
    mutationFn: loginRequest,
    onSuccess: (loggedInUser) => {
      queryClient.setQueryData(CURRENT_USER_QUERY_KEY, loggedInUser);

      queryClient.removeQueries({ queryKey: ["notes"] });
    },
  });

  const logoutMutation = useMutation({
    mutationFn: logoutRequest,
    onSuccess: () => {
      queryClient.setQueryData(CURRENT_USER_QUERY_KEY, null);

      queryClient.removeQueries({ queryKey: ["notes"] });
    },
  });

  const login = async (credentials: LoginFormValues) => {
    await loginMutation.mutateAsync(credentials);
  };

  const logout = async () => {
    await logoutMutation.mutateAsync();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading: isPending,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }

  return context;
};
