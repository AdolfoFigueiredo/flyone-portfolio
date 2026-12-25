"use client";

import { useActionState } from "react";

import type { ActionState } from "@/lib/actions";

type Props = {
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  label: string;
  hidden?: Record<string, string>;
  confirm?: string;
  className?: string;
  pendingLabel?: string;
  successLabel?: string;
};

export default function ActionButton({
  action,
  label,
  hidden,
  confirm,
  className = "rounded border border-white/15 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-muted hover:border-cyan hover:text-cyan",
  pendingLabel = "A guardar…",
  successLabel = "Feito.",
}: Props) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (confirm && !window.confirm(confirm)) event.preventDefault();
      }}
    >
      {Object.entries(hidden ?? {}).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <button type="submit" disabled={pending} className={`${className} disabled:opacity-60`}>
        {pending ? pendingLabel : label}
      </button>
      {state.error && <p className="mt-1 text-xs text-red-400" role="alert">{state.error}</p>}
      {state.success && <p className="mt-1 text-xs text-emerald-400">{state.message ?? successLabel}</p>}
    </form>
  );
}
