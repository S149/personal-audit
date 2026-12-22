import { saveWorkout } from "@/app/gym/actions";
import type { Trainer, Workout } from "@/db/schema";
import { billingLabels, workoutTypeLabels } from "@/lib/labels";
import { ActionForm } from "./action-form";
import { Field, MethodField, Options, TrainerFields } from "./fields";

export function WorkoutForm({ trainers, workout }: { trainers: Trainer[]; workout: Partial<Workout> }) {
  return (
    <ActionForm action={saveWorkout} submitLabel="Зберегти">
      <input type="hidden" name="id" value={workout.id ?? ""} />
      <Field label="Дата">
        <input type="date" name="date" required defaultValue={workout.date} className="input" />
      </Field>
      <Field label="Тип">
        <select name="type" defaultValue={workout.type} className="input"><Options labels={workoutTypeLabels} /></select>
      </Field>
      <TrainerFields trainers={trainers} selected={workout.trainerId} />
      <Field label="Оплата тренеру">
        <select name="billing" defaultValue={workout.billing} className="input"><Options labels={billingLabels} /></select>
      </Field>
      <details open={workout.billing === "single"} className="card">
        <summary className="text-sm">Деталі разової оплати</summary>
        <div className="mt-3 space-y-3">
          <Field label="Вартість, ₴">
            <input name="price" inputMode="decimal" defaultValue={workout.priceMinor != null ? workout.priceMinor / 100 : ""} className="input" />
          </Field>
          <Field label="Дата оплати (порожньо, якщо ще не оплачено)">
            <input type="date" name="paidDate" defaultValue={workout.paidDate ?? ""} className="input" />
          </Field>
          <MethodField selected={workout.paymentMethod} />
        </div>
      </details>
      <Field label="Тривалість, хв">
        <input name="durationMin" inputMode="numeric" defaultValue={workout.durationMin ?? ""} className="input" />
      </Field>
      <Field label="Фокус">
        <input name="focus" defaultValue={workout.focus ?? ""} className="input" />
      </Field>
      <Field label="Нотатки">
        <textarea name="notes" rows={3} defaultValue={workout.notes ?? ""} className="input" />
      </Field>
    </ActionForm>
  );
}
