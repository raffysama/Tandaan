"use client";

import { useEffect, useState } from "react";
import { api } from "../lib/api/axios";

type ApiResponse = {
  success: boolean;
  message: string;
};

export function ApiConnectionTest() {
  const [data, setData] = useState<ApiResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function testConnection() {
      try {
        const response = await api.get<ApiResponse>("/api/health");
        setData(response.data);
      } catch {
        setError("Unable to connect to Laravel API.");
      } finally {
        setIsLoading(false);
      }
    }

    testConnection();
  }, []);

  if (isLoading) return <p>Connecting to Laravel API...</p>;

  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <div className="rounded-lg border border-border p-4">
      <p className="font-semibold text-green-600">Laravel API Connected!</p>
      <p className="mt-2 text-sm">{data?.message}</p>
    </div>
  );
}
