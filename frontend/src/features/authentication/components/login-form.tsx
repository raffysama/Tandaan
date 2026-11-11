"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { useLogin } from "@/features/authentication/hooks/use-login";
import { getAuthErrorMessage, getAuthFieldErrors } from "../utils/auth-error";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const router = useRouter();
  const loginMutation = useLogin();
  const isLoading = loginMutation.isPending;

  const errorMessage = loginMutation.isError
    ? getAuthErrorMessage(loginMutation.error)
    : null;

  const fieldErrors = loginMutation.isError
    ? getAuthFieldErrors(loginMutation.error)
    : {};

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    loginMutation.mutate(
      { email, password },
      { onSuccess: () => router.push("/dashboard") },
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-[#12263A]">Welcome back</h1>
      <p className="mt-2 text-sm text-slate-500">
        Sign in to continue preparing print-ready ID photos.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        {errorMessage && (
          <p
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
          >
            {errorMessage}
          </p>
        )}

        <Input
          id="email"
          label="Email"
          type="email"
          placeholder="you@yourstudio.com"
          autoComplete="email"
          autoFocus
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fieldErrors.email?.[0]}
        />

        <PasswordInput
          id="password"
          label="Password"
          placeholder="Enter your password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={fieldErrors.password?.[0]}
        />

        <Button type="submit" isLoading={isLoading}>
          {isLoading ? "Signing in..." : "Sign in"}
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-slate-500">
        New to Tandaan Studio?{" "}
        <Link
          href="/register"
          className="font-semibold text-[#0B5A7F] hover:underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
