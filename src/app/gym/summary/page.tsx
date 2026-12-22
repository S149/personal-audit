import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import { today } from "@/lib/dates";
import { summarizeYear } from "@/lib/gym";
import { monthLabels } from "@/lib/labels";
import { formatMoney } from "@/lib/money";
import { loadGym } from "@/lib/queries";

export default async function SummaryPage({ searchParams }: { searchParams: Promise<{ year?: string }> }) {
  await requireAuth();
  const requested = Number((await searchParams).year);
  const year = Number.isInteger(requested) && requested > 2000 && requested < 2100 ? requested : Number(today().slice(0, 4));
  const { months, totals, averageSession } = summarizeYear(year, await loadGym());
  const active = months.filter((m) => m.workouts > 0 || m.total > 0);
  const max = Math.max(1, ...active.map((m) => m.total));

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Link href={`?year=${year - 1}`} className="px-3 py-2">← {year - 1}</Link>
        <h1 className="text-xl font-semibold">{year}</h1>
        <Link href={`?year=${year + 1}`} className="px-3 py-2">{year + 1} →</Link>
      </div>

      <section className="card">
        <p className="text-3xl font-semibold">{formatMoney(totals.total)}</p>
        <p className="text-sm">Тренер {formatMoney(totals.trainer)} · Зал {formatMoney(totals.membership)}</p>
        <p className="text-sm">Тренувань: {totals.workouts}, з тренером: {totals.withTrainer}</p>
        {averageSession != null && <p className="text-sm">Середня ціна тренування з тренером: {formatMoney(averageSession)}</p>}
      </section>

      {active.length === 0 && <p>За цей рік даних немає.</p>}
      {active.length > 0 && (
        <p className="flex gap-4 text-sm">
          <span><span className="mr-1 inline-block size-3 rounded-sm bg-indigo-600" />Тренер</span>
          <span><span className="mr-1 inline-block size-3 rounded-sm bg-amber-500" />Зал</span>
        </p>
      )}
      {active.map((m) => (
        <section key={m.month} className="card space-y-1">
          <div className="flex justify-between font-medium">
            <span>{monthLabels[m.month - 1]}</span>
            <span>{formatMoney(m.total)}</span>
          </div>
          <div className="flex h-3 gap-0.5" aria-hidden>
            <div className="rounded-sm bg-indigo-600" style={{ width: `${(m.trainer / max) * 100}%` }} />
            <div className="rounded-sm bg-amber-500" style={{ width: `${(m.membership / max) * 100}%` }} />
          </div>
          <p className="text-sm text-neutral-500">
            Тренер {formatMoney(m.trainer)} · Зал {formatMoney(m.membership)}
          </p>
          <p className="text-sm text-neutral-500">Тренувань: {m.workouts}, з тренером: {m.withTrainer}</p>
        </section>
      ))}
    </div>
  );
}
