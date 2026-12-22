"use client";

import { useActionState } from "react";
import { login } from "./actions";

export default function LoginPage() {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action} className="card mt-16 space-y-3">
      <h1 className="text-xl font-semibold">Вхід</h1>
      <input type="password" name="password" required autoComplete="current-password" aria-label="Пароль" placeholder="Пароль" className="input" />
      {state?.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}
      <button type="submit" disabled={pending} className="button w-full">Увійти</button>
    </form>
  );
}
