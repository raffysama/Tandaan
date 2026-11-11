"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { useRegister } from "@/features/authentication/hooks/use-register";
import { getAuthErrorMessage, getAuthFieldErrors } from "../utils/auth-error";

export function RegisterForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");

  const router = useRouter();
  const registerMutation = useRegister();
  const isLoading = registerMutation.isPending;

  const errorMessage = registerMutation.isError
    ? getAuthErrorMessage(registerMutation.error)
    : null;

  const fieldErrors = registerMutation.isError
    ? getAuthFieldErrors(registerMutation.error)
    : {};

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    registerMutation.mutate(
      {
        name,
        email,
        password,
        password_confirmation: passwordConfirmation,
      },
      { onSuccess: () => router.push("/login") },
    );
  }

  return (
    <div>
      <h1 className="text-3xl font-bold text-[#12263A]">Create your account</h1>
      <p className="mt-2 text-sm text-slate-500">
        Start preparing print-ready ID photos in just a few steps.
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
          id="name"
          label="Full name"
          type="text"
          placeholder="Juan Dela Cruz"
          autoComplete="name"
          autoFocus
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={fieldErrors.name?.[0]}
        />

        <Input
          id="email"
          label="Email"
          type="email"
          placeholder="you@yourstudio.com"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fieldErrors.email?.[0]}
        />

        <PasswordInput
          id="password"
          label="Password"
          placeholder="Create a password"
          autoComplete="new-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={fieldErrors.password?.[0]}
        />

        <PasswordInput
          id="password_confirmation"
          label="Confirm password"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          required
          value={passwordConfirmation}
          onChange={(e) => setPasswordConfirmation(e.target.value)}
          error={fieldErrors.password_confirmation?.[0]}
        />

        <Button type="submit" isLoading={isLoading}>
          {isLoading ? "Creating account..." : "Create account"}
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-[#0B5A7F] hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
