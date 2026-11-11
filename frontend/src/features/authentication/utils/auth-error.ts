import axios from "axios";

import type { ApiErrorResponse } from "@/types/api";

export function getAuthErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    return (
      error.response?.data?.message ?? "Something went wrong. Please try again."
    );
  }

  return "An unexpected error occurred. Please try again.";
}

export function getAuthFieldErrors(error: unknown): Record<string, string[]> {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    return error.response?.data?.errors ?? {};
  }

  return {};
}
