import "server-only";
import { asc, desc } from "drizzle-orm";
import { db } from "@/db";
import { memberships, packages, trainers, workouts } from "@/db/schema";

export async function loadGym() {
  const database = db();
  const [workoutList, membershipList, packageList, trainerList] = await Promise.all([
    database.select().from(workouts).orderBy(desc(workouts.date), desc(workouts.id)),
    database.select().from(memberships).orderBy(desc(memberships.startDate)),
    database.select().from(packages).orderBy(desc(packages.paidDate), desc(packages.id)),
    database.select().from(trainers).orderBy(asc(trainers.name)),
  ]);
  return {
    workouts: workoutList,
    memberships: membershipList,
    packages: packageList,
    trainers: trainerList,
    trainerName: new Map(trainerList.map((t) => [t.id, t.name])),
  };
}
