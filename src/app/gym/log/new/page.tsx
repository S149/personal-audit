import { WorkoutForm } from "@/components/workout-form";
import { requireAuth } from "@/lib/auth";
import { today } from "@/lib/dates";
import { allocatePackages } from "@/lib/gym";
import { loadGym } from "@/lib/queries";

export default async function NewWorkoutPage() {
  await requireAuth();
  const data = await loadGym();
  const open = allocatePackages(data.workouts, data.packages).packages.find((p) => p.left > 0);
  return (
    <div className="space-y-3">
      <h1 className="text-xl font-semibold">Нове тренування</h1>
      <WorkoutForm
        trainers={data.trainers}
        workout={{
          date: today(),
          type: open ? "with_trainer" : "solo",
          trainerId: open?.trainerId,
          billing: open ? "package" : "none",
          durationMin: 60,
        }}
      />
    </div>
  );
}
