import type { Membership, Package, Workout } from "../db/schema";
import { daysBetween } from "./dates";

const byDate = <T extends { id: number }>(key: (item: T) => string) => (a: T, b: T) =>
  key(a).localeCompare(key(b)) || a.id - b.id;

/**
 * Spends each trainer's packages in the order they were paid.
 * `prices` holds the cost of every covered workout, `uncovered` the workouts
 * marked as "package" for which no paid package is left.
 */
export function allocatePackages(workouts: Workout[], packages: Package[]) {
  const queue = [...packages]
    .sort(byDate((p) => p.paidDate))
    .map((p) => ({ ...p, used: 0 }));
  const prices = new Map<number, number>();
  const uncovered: Workout[] = [];

  for (const workout of [...workouts].sort(byDate((w) => w.date))) {
    if (workout.billing !== "package") continue;
    const target = queue.find((p) => p.trainerId === workout.trainerId && p.used < p.sessions);
    if (!target) {
      uncovered.push(workout);
      continue;
    }
    target.used += 1;
    prices.set(workout.id, target.amountMinor / target.sessions);
  }

  return {
    packages: queue.map((p) => ({ ...p, left: p.sessions - p.used })),
    prices,
    uncovered,
  };
}

/**
 * Counts visits per membership. A day shared by two memberships
 * (one ends, the next starts) belongs to the later one.
 */
export function countVisits(workouts: Workout[], memberships: Membership[]) {
  const newestFirst = [...memberships].sort(byDate((m) => m.startDate)).reverse();
  const visits = new Map<number, number>(memberships.map((m) => [m.id, 0]));
  for (const { date } of workouts) {
    const match = newestFirst.find((m) => m.startDate <= date && date <= m.endDate);
    if (match) visits.set(match.id, visits.get(match.id)! + 1);
  }
  return visits;
}

/** The latest paid end date and the days left until it. */
export function membershipStatus(memberships: Membership[], todayDate: string) {
  const endDate = memberships.map((m) => m.endDate).sort().at(-1);
  if (!endDate) return null;
  const days = daysBetween(todayDate, endDate);
  return { endDate, daysLeft: Math.max(0, days), active: days >= 0 };
}

export function summarizeYear(
  year: number,
  data: { workouts: Workout[]; memberships: Membership[]; packages: Package[] },
) {
  const { prices } = allocatePackages(data.workouts, data.packages);
  const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

  const months = Array.from({ length: 12 }, (_, index) => {
    const prefix = `${year}-${String(index + 1).padStart(2, "0")}`;
    const inMonth = (date: string | null) => date?.startsWith(prefix) ?? false;
    const held = data.workouts.filter((w) => inMonth(w.date));
    const singles = sum(
      data.workouts.filter((w) => w.billing === "single" && inMonth(w.paidDate)).map((w) => w.priceMinor ?? 0),
    );
    const bought = sum(data.packages.filter((p) => inMonth(p.paidDate)).map((p) => p.amountMinor));
    const membership = sum(data.memberships.filter((m) => inMonth(m.paidDate)).map((m) => m.amountMinor));
    return {
      month: index + 1,
      workouts: held.length,
      withTrainer: held.filter((w) => w.type === "with_trainer").length,
      trainer: singles + bought,
      membership,
      total: singles + bought + membership,
    };
  });

  // Average cost of trainer sessions already held, not of everything bought.
  const sessionCosts = data.workouts
    .filter((w) => w.date.startsWith(`${year}-`))
    .flatMap((w) => {
      const cost = w.billing === "single" ? w.priceMinor : prices.get(w.id);
      return cost == null ? [] : [cost];
    });

  return {
    months,
    totals: {
      workouts: sum(months.map((m) => m.workouts)),
      withTrainer: sum(months.map((m) => m.withTrainer)),
      trainer: sum(months.map((m) => m.trainer)),
      membership: sum(months.map((m) => m.membership)),
      total: sum(months.map((m) => m.total)),
    },
    averageSession: sessionCosts.length ? Math.round(sum(sessionCosts) / sessionCosts.length) : null,
  };
}
