import { useCurrentUser } from "./use-current-user";

export function useAuth() {
  const { data, isPending, isError, error } = useCurrentUser();

  return {
    user: data ?? null,
    isAuthenticated: !!data,
    isLoading: isPending,
    isError,
    error,
  };
}
