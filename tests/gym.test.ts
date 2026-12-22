import { describe, expect, it } from "vitest";
import type { Membership, Package, Workout } from "../src/db/schema";
import { today } from "../src/lib/dates";
import { allocatePackages, countVisits, membershipStatus, summarizeYear } from "../src/lib/gym";
import { parseMoney } from "../src/lib/money";

const workout = (id: number, date: string, extra: Partial<Workout> = {}): Workout => ({
  id, date, type: "with_trainer", trainerId: 1, billing: "package", priceMinor: null,
  currency: "UAH", paidDate: null, paymentMethod: null, durationMin: 60, focus: null, notes: null,
  ...extra,
});
const pack = (id: number, paidDate: string, sessions: number, amountMinor: number): Package => ({
  id, trainerId: 1, paidDate, sessions, amountMinor, currency: "UAH", paymentMethod: null,
});
const membership = (id: number, startDate: string, endDate: string): Membership => ({
  id, type: "month", paidDate: startDate, startDate, endDate, amountMinor: 90000, currency: "UAH",
});

describe("allocatePackages", () => {
  it("spends packages in order and reports uncovered workouts", () => {
    const workouts = [workout(1, "2026-01-01"), workout(2, "2026-01-02"), workout(3, "2026-01-03"), workout(4, "2026-01-04")];
    const result = allocatePackages(workouts, [pack(2, "2026-01-03", 1, 500), pack(1, "2026-01-01", 2, 800)]);
    expect(result.packages.map((p) => [p.id, p.left])).toEqual([[1, 0], [2, 0]]);
    expect([...result.prices.values()]).toEqual([400, 400, 500]);
    expect(result.uncovered.map((w) => w.id)).toEqual([4]);
  });

  it("does not use another trainer's package", () => {
    const result = allocatePackages([workout(1, "2026-01-01", { trainerId: 2 })], [pack(1, "2026-01-01", 5, 100)]);
    expect(result.uncovered).toHaveLength(1);
    expect(result.packages[0].left).toBe(5);
  });
});

describe("memberships", () => {
  const list = [membership(1, "2026-10-05", "2026-11-04"), membership(2, "2026-11-04", "2026-12-05")];

  it("counts a shared boundary day once, for the later membership", () => {
    const visits = countVisits([workout(1, "2026-11-04")], list);
    expect([visits.get(1), visits.get(2)]).toEqual([0, 1]);
  });

  it("reports days left and expiry", () => {
    expect(membershipStatus(list, "2026-12-01")).toEqual({ endDate: "2026-12-05", daysLeft: 4, active: true });
    expect(membershipStatus(list, "2026-12-06")?.active).toBe(false);
    expect(membershipStatus([], "2026-12-06")).toBeNull();
  });
});

describe("summarizeYear", () => {
  it("averages only held sessions", () => {
    const result = summarizeYear(2026, {
      workouts: [workout(1, "2026-03-02")],
      packages: [pack(1, "2026-03-01", 5, 200000)],
      memberships: [],
    });
    expect(result.averageSession).toBe(40000);
    expect(result.totals.total).toBe(200000);
    expect(result.months[2].workouts).toBe(1);
  });
});

describe("helpers", () => {
  it("parses money into kopiykas", () => {
    expect(parseMoney("1 234,5")).toBe(123450);
    expect(parseMoney("828")).toBe(82800);
    expect(parseMoney("-5")).toBeNull();
    expect(parseMoney("")).toBeNull();
  });

  it("takes today's date in Kyiv", () => {
    expect(today(new Date("2026-12-31T23:00:00Z"))).toBe("2027-01-01");
  });
});
