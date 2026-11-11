"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { useAuth } from "@/features/authentication/hooks/use-auth";
import { useLogout } from "@/features/authentication/hooks/use-logout";

export function AppHeader() {
  const { user, isLoading } = useAuth();
  const logoutMutation = useLogout();
  const router = useRouter();

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    }

    function handleEscapeKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscapeKey);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscapeKey);
    };
  }, []);

  function handleLogout() {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        router.replace("/login");
      },
    });
  }

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <Link href="/dashboard" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B5A7F]">
            <span className="h-4 w-4 rounded-full border-[3px] border-white" />
          </span>

          <span className="leading-tight">
            <span className="block text-base font-semibold text-[#12263A]">
              Tandaan Studio
            </span>
            <span className="block text-xs text-slate-500">
              ID Photo Generator
            </span>
          </span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            className="rounded-full border border-slate-300 px-3 py-2 text-xs font-medium text-[#0B5A7F] transition hover:bg-slate-50 sm:px-4 sm:text-sm"
          >
            History
          </button>

          <button
            type="button"
            className="rounded-full border border-slate-300 px-3 py-2 text-xs font-medium text-[#0B5A7F] transition hover:bg-slate-50 sm:px-4 sm:text-sm"
          >
            + New Session
          </button>

          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setIsDropdownOpen((prev) => !prev)}
              aria-expanded={isDropdownOpen}
              aria-haspopup="menu"
              aria-label="Open profile menu"
              className="flex items-center gap-2 rounded-full border border-slate-200 p-1.5 transition hover:bg-slate-50"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-[#0B5A7F]">
                {isLoading ? (
                  <span className="h-4 w-4 animate-pulse rounded-full bg-slate-300" />
                ) : (
                  (user?.name?.charAt(0).toUpperCase() ?? "U")
                )}
              </span>

              <svg
                className={`mr-1 h-4 w-4 text-slate-500 transition-transform ${
                  isDropdownOpen ? "rotate-180" : ""
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m19 9-7 7-7-7"
                />
              </svg>
            </button>

            {isDropdownOpen && (
              <div
                role="menu"
                className="absolute right-0 z-50 mt-2 w-64 rounded-xl border border-slate-200 bg-white p-2 shadow-lg"
              >
                <div className="border-b border-slate-100 px-3 py-3">
                  <p className="truncate text-sm font-semibold text-[#12263A]">
                    {user?.name}
                  </p>
                  <p className="truncate text-xs text-slate-500">
                    {user?.email}
                  </p>
                </div>

                <button
                  type="button"
                  role="menuitem"
                  onClick={handleLogout}
                  disabled={logoutMutation.isPending}
                  className="mt-2 w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {logoutMutation.isPending ? "Signing out..." : "Logout"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
