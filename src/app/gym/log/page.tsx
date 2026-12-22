import Link from "next/link";
import { requireAuth } from "@/lib/auth";
import { formatDate } from "@/lib/dates";
import { billingLabels, workoutTypeLabels } from "@/lib/labels";
import { loadGym } from "@/lib/queries";

export default async function LogPage() {
  await requireAuth();
  const data = await loadGym();
  return (
    <div className="space-y-3">
      <h1 className="text-xl font-semibold">Журнал</h1>
      <Link href="/gym/log/new" className="button">Додати тренування</Link>
      {data.workouts.length === 0 && <p>Тренувань ще немає.</p>}
      {data.workouts.map((w) => (
        <Link key={w.id} href={`/gym/log/${w.id}`} className="card block">
          <p className="font-medium">{formatDate(w.date)} · {workoutTypeLabels[w.type]}</p>
          <p className="text-sm text-neutral-500">
            {[
              w.trainerId && data.trainerName.get(w.trainerId),
              w.durationMin && `${w.durationMin} хв`,
              w.billing !== "none" && billingLabels[w.billing],
              w.billing === "single" && !w.paidDate && "не оплачено",
            ].filter(Boolean).join(" · ")}
          </p>
          {w.focus && <p className="text-sm">{w.focus}</p>}
          {w.notes && <p className="text-sm text-neutral-500">{w.notes}</p>}
        </Link>
      ))}
    </div>
  );
}
