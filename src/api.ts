import { firebaseAuth } from "./firebase";

const API_ORIGIN = import.meta.env.VITE_API_URL ?? "https://localhost:7030";

export const API_BASE_URL = `${API_ORIGIN.replace(/\/$/, "")}/api`;

export function apiFetch(input: RequestInfo | URL, init: RequestInit = {}): Promise<Response> {
  return (async () => {
    const headers = new Headers(init.headers);
    const user = firebaseAuth?.currentUser;
    if (user) headers.set("Authorization", `Bearer ${await user.getIdToken()}`);
    return fetch(input, { ...init, headers });
  })();
}
