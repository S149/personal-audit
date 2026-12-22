"use client";

export function DeleteButton({ action, question }: { action: () => Promise<void>; question: string }) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!confirm(question)) event.preventDefault();
      }}
    >
      <button type="submit" className="py-1 text-sm text-red-600">Видалити</button>
    </form>
  );
}
