import Link from "next/link";
import { addMembership, addPackage, remove } from "@/app/gym/actions";
import { ActionForm } from "@/components/action-form";
import { DeleteButton } from "@/components/delete-button";
import { Field, MethodField, Options, TrainerFields } from "@/components/fields";
import { requireAuth } from "@/lib/auth";
import { formatDate, today } from "@/lib/dates";
import { allocatePackages, countVisits } from "@/lib/gym";
import { membershipLabels, methodLabels } from "@/lib/labels";
import { formatMoney } from "@/lib/money";
import { loadGym } from "@/lib/queries";

export default async function PaymentsPage() {
  await requireAuth();
  const data = await loadGym();
  const visits = countVisits(data.workouts, data.memberships);
  const packages = allocatePackages(data.workouts, data.packages).packages.reverse();
  const singles = data.workouts.filter((w) => w.billing === "single");

  return (
    <div className="space-y-3">
      <h1 className="text-xl font-semibold">Оплати</h1>

      <h2 className="pt-2 font-medium">Абонементи</h2>
      <details className="card">
        <summary>Додати абонемент</summary>
        <div className="mt-3">
          <ActionForm action={addMembership} submitLabel="Додати">
            <Field label="Тип"><select name="type" className="input"><Options labels={membershipLabels} /></select></Field>
            <Field label="Дата оплати"><input type="date" name="paidDate" required defaultValue={today()} className="input" /></Field>
            <Field label="Початок"><input type="date" name="startDate" required className="input" /></Field>
            <Field label="Кінець"><input type="date" name="endDate" required className="input" /></Field>
            <Field label="Сума, ₴"><input name="amount" required inputMode="decimal" className="input" /></Field>
          </ActionForm>
        </div>
      </details>
      {data.memberships.map((m) => (
        <div key={m.id} className="card">
          <p className="font-medium">{membershipLabels[m.type]} · {formatMoney(m.amountMinor)}</p>
          <p className="text-sm">{formatDate(m.startDate)} – {formatDate(m.endDate)}</p>
          <p className="text-sm text-neutral-500">Оплачено {formatDate(m.paidDate)} · візитів: {visits.get(m.id)}</p>
          <DeleteButton action={remove.bind(null, "membership", m.id)} question="Видалити цей абонемент?" />
        </div>
      ))}

      <h2 className="pt-2 font-medium">Пакети тренувань</h2>
      <details className="card">
        <summary>Додати пакет</summary>
        <div className="mt-3">
          <ActionForm action={addPackage} submitLabel="Додати">
            <TrainerFields trainers={data.trainers} selected={data.packages[0]?.trainerId} />
            <Field label="Дата оплати"><input type="date" name="paidDate" required defaultValue={today()} className="input" /></Field>
            <Field label="Тренувань у пакеті"><input name="sessions" required inputMode="numeric" className="input" /></Field>
            <Field label="Сума, ₴"><input name="amount" required inputMode="decimal" className="input" /></Field>
            <MethodField />
          </ActionForm>
        </div>
      </details>
      {packages.map((p) => (
        <div key={p.id} className="card">
          <p className="font-medium">Тренувань: {p.sessions} · {formatMoney(p.amountMinor)}</p>
          <p className="text-sm">{data.trainerName.get(p.trainerId)} · залишилось {p.left}</p>
          <p className="text-sm text-neutral-500">
            Оплачено {formatDate(p.paidDate)}{p.paymentMethod && ` · ${methodLabels[p.paymentMethod]}`}
          </p>
          <DeleteButton action={remove.bind(null, "package", p.id)} question="Видалити цей пакет?" />
        </div>
      ))}

      <h2 className="pt-2 font-medium">Разові тренування</h2>
      <p className="text-sm text-neutral-500">Додаються через «Журнал» з позначкою «Разова оплата».</p>
      {singles.map((w) => (
        <Link key={w.id} href={`/gym/log/${w.id}`} className="card block">
          <p className="font-medium">{formatDate(w.date)} · {formatMoney(w.priceMinor ?? 0)}</p>
          <p className={`text-sm ${w.paidDate ? "text-neutral-500" : "text-red-600"}`}>
            {w.paidDate ? `Оплачено ${formatDate(w.paidDate)}` : "Не оплачено"}
          </p>
        </Link>
      ))}
    </div>
  );
}
