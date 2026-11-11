import { api } from "./axios";

export async function initializeCsrf() {
  await api.get("/sanctum/csrf-cookie");
}
