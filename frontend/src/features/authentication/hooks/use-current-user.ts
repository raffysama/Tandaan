import { useQuery } from "@tanstack/react-query";

import { authenticationService } from "../services/authentication.service";

export function useCurrentUser() {
  return useQuery({
    queryKey: ["auth", "user"],
    queryFn: authenticationService.getCurrentUser,
    retry: false,
  });
}
