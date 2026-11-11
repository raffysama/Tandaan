"use client";

import { useState } from "react";
import type { InputHTMLAttributes } from "react";
import { Input } from "./input";

type PasswordInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "id" | "type"
> & {
  id: string;
  label: string;
  error?: string;
};

export function PasswordInput(props: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <Input
      {...props}
      type={visible ? "text" : "password"}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="px-3.5 text-xs font-medium text-slate-500 hover:text-[#0B5A7F]"
        >
          {visible ? "Hide" : "Show"}
        </button>
      }
    />
  );
}
