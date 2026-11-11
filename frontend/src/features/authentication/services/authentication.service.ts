import { api } from "@/lib/api/axios";
import { initializeCsrf } from "@/lib/api/csrf";

import type {
  AuthenticationResponse,
  LoginPayload,
  LogoutResponse,
  RegisterPayload,
} from "../types/auth.types";

import type { UserResponse } from "@/types/user";

export const authenticationService = {
  async register(payload: RegisterPayload): Promise<AuthenticationResponse> {
    await initializeCsrf();

    const { data } = await api.post<AuthenticationResponse>(
      "/api/register",
      payload,
    );

    return data;
  },

  async login(payload: LoginPayload): Promise<AuthenticationResponse> {
    await initializeCsrf();

    const { data } = await api.post<AuthenticationResponse>(
      "/api/login",
      payload,
    );

    return data;
  },

  async getCurrentUser(): Promise<UserResponse> {
    const { data } = await api.get<UserResponse>("/api/user");

    return data;
  },

  async logout(): Promise<LogoutResponse> {
    await initializeCsrf();

    const { data } = await api.post<LogoutResponse>("/api/logout");

    return data;
  },
};
