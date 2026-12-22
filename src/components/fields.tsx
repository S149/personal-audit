import type { Trainer } from "@/db/schema";
import { methodLabels } from "@/lib/labels";

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-sm text-neutral-500">{label}</span>
      {children}
    </label>
  );
}

export function Options({ labels }: { labels: Record<string, string> }) {
  return Object.entries(labels).map(([value, label]) => <option key={value} value={value}>{label}</option>);
}

export function TrainerFields({ trainers, selected }: { trainers: Trainer[]; selected?: number | null }) {
  return (
    <>
      <Field label="Тренер">
        <select name="trainerId" defaultValue={selected ?? ""} className="input">
          <option value="">Без тренера</option>
          {trainers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </Field>
      <Field label="Або новий тренер">
        <input name="newTrainer" className="input" placeholder="Ім’я та прізвище" />
      </Field>
    </>
  );
}

export function MethodField({ selected }: { selected?: string | null }) {
  return (
    <Field label="Спосіб оплати">
      <select name="paymentMethod" defaultValue={selected ?? "card"} className="input">
        <Options labels={methodLabels} />
      </select>
    </Field>
  );
}
