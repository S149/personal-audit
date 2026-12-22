"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";

type State = { error?: string; saved?: number };

/** Keeps the typed values when validation fails; clears the form after saving. */
export function ActionForm({
  action,
  submitLabel,
  children,
}: {
  action: (state: State, form: FormData) => Promise<State>;
  submitLabel: string;
  children: React.ReactNode;
}) {
  const [state, run, pending] = useActionState(action, {});
  const ref = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.saved) ref.current?.reset();
  }, [state.saved]);

  return (
    <form
      ref={ref}
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => run(data));
      }}
    >
      {children}
      {state.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}
      {state.saved && <p className="text-sm text-green-700">Збережено</p>}
      <button type="submit" disabled={pending} className="button w-full">
        {pending ? "Зберігаю…" : submitLabel}
      </button>
    </form>
  );
}
