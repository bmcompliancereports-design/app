"use client";
import { useActionState } from "react";
import { login } from "./actions";
import { DEFAULT_PASSCODE_HINT } from "./hint";

export function LoginForm({ showDefault }: { showDefault: boolean }) {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="mx-auto mt-10 grid max-w-sm gap-4 rounded-xl border border-choc/15 bg-white p-6">
      <h1 className="display text-[1.75rem] text-choc">Sign in</h1>
      <label className="field">
        <span>Dashboard passcode</span>
        <input className="input" type="password" name="passcode" autoComplete="current-password" required />
      </label>
      {showDefault && <p className="text-[0.8125rem] text-choc/70">Demo passcode: <code>{DEFAULT_PASSCODE_HINT}</code></p>}
      {state?.error && <p role="alert" className="text-[0.875rem] font-semibold text-red">{state.error}</p>}
      <button className="btn btn-red" disabled={pending}>{pending ? "Checking…" : "Sign in"}</button>
    </form>
  );
}
