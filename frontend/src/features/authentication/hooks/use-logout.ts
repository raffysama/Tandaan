import { useMutation, useQueryClient } from "@tanstack/react-query";

import { authenticationService } from "../services/authentication.service";

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authenticationService.logout,
    onSuccess: () => {
      queryClient.clear();
    },
  });
}
