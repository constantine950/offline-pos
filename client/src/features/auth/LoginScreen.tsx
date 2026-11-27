import { type FormEvent, useState } from "react";
import { postJson } from "../../lib/api";
import { syncNow } from "../../sync/syncEngine";
import { type AuthUser, useAuth } from "./authStore";

export function LoginScreen() {
  const setSession = useAuth((s) => s.setSession);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const res = await postJson<{ token: string; user: AuthUser }>(
        "/api/auth/login",
        {
          username,
          password,
        },
      );
      setSession(res.token, res.user);
      syncNow();
    } catch (err) {
      const offline =
        err instanceof TypeError || (err as Error).name === "TimeoutError";
      setError(
        offline
          ? "Can't reach the server. Logging in needs internet the first time."
          : (err as Error).message,
      );
    } finally {
      setBusy(false);
    }
  }

  const input = "w-full rounded border p-3";

  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-100 p-4">
      <form
        onSubmit={submit}
        className="w-full max-w-sm space-y-4 rounded-xl bg-white p-6 shadow"
      >
        <h1 className="text-xl font-bold">Offline POS</h1>
        <p className="text-sm text-neutral-500">Log in to start selling.</p>

        <input
          className={input}
          placeholder="Username"
          autoCapitalize="none"
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <input
          className={input}
          type="password"
          placeholder="Password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={busy || !username || !password}
          className="w-full rounded-lg bg-black py-3 font-semibold text-white disabled:opacity-40"
        >
          {busy ? "Logging in..." : "Log in"}
        </button>
      </form>
    </div>
  );
}
