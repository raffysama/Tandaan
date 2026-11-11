import { useMutation } from "@tanstack/react-query";

import { authenticationService } from "../services/authentication.service";

export function useRegister() {
  return useMutation({
    mutationFn: authenticationService.register,
  });
}
