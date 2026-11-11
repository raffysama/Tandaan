import type { User } from "@/types/user";
import type { ApiResponse } from "@/types/api";

export type RegisterPayload = {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};
export type AuthenticationResponse = ApiResponse<User>;

export type LogoutResponse = ApiResponse<null>;
