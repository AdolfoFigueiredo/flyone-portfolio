"use client";

import { useActionState } from "react";
import { LogIn } from "lucide-react";

import { signIn, type ActionState } from "@/lib/actions";

const initialState: ActionState = {};

export default function LoginForm({ next = "/painel" }: { next?: string }) {
  const [state, action, pending] = useActionState(signIn, initialState);

  return (
    <form action={action} className="mt-8 space-y-5">
      <input type="hidden" name="next" value={next} />
      <label className="block">
        <span className="field-label">Email</span>
        <input
          name="email"
          type="email"
          autoComplete="username"
          required
          className="field mt-2"
        />
      </label>
      <label className="block">
        <span className="field-label">Palavra-passe</span>
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="field mt-2"
        />
      </label>
      {state.error && <p className="text-sm text-red-400" role="alert">{state.error}</p>}
      <button type="submit" disabled={pending} className="btn-primary w-full">
        <LogIn size={15} /> {pending ? "A entrar…" : "Entrar"}
      </button>
    </form>
  );
}
