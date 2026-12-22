import { notFound } from "next/navigation";
import { remove } from "@/app/gym/actions";
import { DeleteButton } from "@/components/delete-button";
import { WorkoutForm } from "@/components/workout-form";
import { requireAuth } from "@/lib/auth";
import { loadGym } from "@/lib/queries";

export default async function EditWorkoutPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAuth();
  const id = Number((await params).id);
  const data = await loadGym();
  const workout = data.workouts.find((w) => w.id === id);
  if (!workout) notFound();
  return (
    <div className="space-y-3">
      <h1 className="text-xl font-semibold">Тренування</h1>
      <WorkoutForm trainers={data.trainers} workout={workout} />
      <DeleteButton action={remove.bind(null, "workout", id)} question="Видалити це тренування?" />
    </div>
  );
}
