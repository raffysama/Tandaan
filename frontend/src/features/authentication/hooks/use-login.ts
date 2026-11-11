import { useMutation, useQueryClient } from "@tanstack/react-query";

import { authenticationService } from "../services/authentication.service";

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: authenticationService.login,
    onSuccess: (response) => {
      queryClient.setQueryData(["auth", "user"], response.data);
    },
  });
}
