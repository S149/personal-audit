import Link from "next/link";
import { logout } from "@/app/login/actions";
import { requireAuth } from "@/lib/auth";
import { formatDate, today } from "@/lib/dates";
import { allocatePackages, countVisits, membershipStatus } from "@/lib/gym";
import { formatMoney } from "@/lib/money";
import { loadGym } from "@/lib/queries";

export default async function GymPage() {
  await requireAuth();
  const data = await loadGym();
  const status = membershipStatus(data.memberships, today());
  const current = data.memberships.find((m) => m.startDate <= today() && today() <= m.endDate);
  const visits = current ? countVisits(data.workouts, data.memberships).get(current.id)! : 0;
  const { packages, uncovered } = allocatePackages(data.workouts, data.packages);
  const open = packages.filter((p) => p.left > 0);
  const left = open.reduce((total, p) => total + p.left, 0);
  const debt = data.workouts
    .filter((w) => w.billing === "single" && !w.paidDate)
    .reduce((total, w) => total + (w.priceMinor ?? 0), 0);

  return (
    <div className="space-y-3">
      <h1 className="text-xl font-semibold">Зал</h1>

      <section className="card">
        <h2 className="text-sm text-neutral-500">Абонемент</h2>
        {status?.active ? (
          <>
            <p className={`text-3xl font-semibold ${status.daysLeft <= 7 ? "text-amber-600" : ""}`}>
              {status.daysLeft} <span className="text-base font-normal">дн. до кінця</span>
            </p>
            <p className="text-sm">Діє до {formatDate(status.endDate)}</p>
            {current && (
              <p className="text-sm">
                Візитів: {visits}
                {visits > 0 && ` · ${formatMoney(Math.round(current.amountMinor / visits))} за візит`}
              </p>
            )}
          </>
        ) : (
          <p className="text-lg text-red-600">
            {status ? `Закінчився ${formatDate(status.endDate)}` : "Ще немає абонемента"}
          </p>
        )}
      </section>

      <section className="card">
        <h2 className="text-sm text-neutral-500">Тренування з тренером</h2>
        <p className={`text-3xl font-semibold ${left <= 1 ? "text-amber-600" : ""}`}>
          {left} <span className="text-base font-normal">залишилось у пакетах</span>
        </p>
        {open.map((p) => (
          <p key={p.id} className="text-sm">{data.trainerName.get(p.trainerId)}: {p.left} з {p.sessions}</p>
        ))}
        {uncovered.length > 0 && <p className="text-sm text-red-600">Без оплаченого пакета: {uncovered.length}</p>}
        {debt > 0 && <p className="text-sm text-red-600">Борг тренеру за разові: {formatMoney(debt)}</p>}
      </section>

      <Link href="/gym/log/new" className="button">Додати тренування</Link>

      <form action={logout} className="pt-6 text-center">
        <button type="submit" className="text-sm text-neutral-500">Вийти</button>
      </form>
    </div>
  );
}
