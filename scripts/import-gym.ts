/**
 * One-time import of the gym spreadsheet into an empty database.
 * Usage: npm run import:gym -- "data/<file>.xlsx"
 */
import "./env";
import ExcelJS from "exceljs";
import { createDb } from "../src/db/client";
import * as s from "../src/db/schema";
import { isDate, today } from "../src/lib/dates";
import { allocatePackages, membershipStatus, summarizeYear } from "../src/lib/gym";

const file = process.argv[2];
if (!file) throw new Error('Usage: npm run import:gym -- "data/<file>.xlsx"');

const book = new ExcelJS.Workbook();
await book.xlsx.readFile(file);

function rows(name: string, firstRow: number, keyColumn: string) {
  const sheet = book.getWorksheet(name);
  if (!sheet) throw new Error(`Sheet not found: ${name}`);
  const result: ExcelJS.Row[] = [];
  sheet.eachRow((row, number) => {
    if (number >= firstRow && row.getCell(keyColumn).value != null) result.push(row);
  });
  return result;
}

function fail(row: ExcelJS.Row, column: string, what: string): never {
  throw new Error(`${row.worksheet.name}!${column}${row.number}: ${what}`);
}

const text = (row: ExcelJS.Row, column: string) => row.getCell(column).text.trim() || null;

function date(row: ExcelJS.Row, column: string): string {
  const value = row.getCell(column).value;
  const result = value instanceof Date ? value.toISOString().slice(0, 10) : "";
  return isDate(result) ? result : fail(row, column, "expected a date");
}

function int(row: ExcelJS.Row, column: string): number {
  const value = row.getCell(column).value;
  return typeof value === "number" && Number.isInteger(value) && value > 0 ? value : fail(row, column, "expected a positive whole number");
}

function money(row: ExcelJS.Row, column: string): number {
  const value = row.getCell(column).value;
  return typeof value === "number" && value >= 0 ? Math.round(value * 100) : fail(row, column, "expected an amount");
}

function pick<T>(row: ExcelJS.Row, column: string, map: Record<string, T>): T {
  const value = text(row, column);
  return value && value in map ? map[value] : fail(row, column, `unknown value "${value}"`);
}

const types = { "З тренером": "with_trainer", "Самостійне": "solo", "Групове": "group" } as const;
const methods = { "Готівка": "cash", "Картка": "card", "Переказ": "transfer" } as const;
const membershipTypes = { "Місячний": "month", "Квартальний": "quarter", "Піврічний": "half_year", "Річний": "year" } as const;

const workoutRows = rows("Тренування", 5, "B");
const membershipRows = rows("Абонемент", 5, "B");
const packageRows = rows("Пакети", 5, "A");
const trainerNames = rows("Довідники", 2, "A").map((row) => text(row, "A")!);

await createDb().transaction(async (tx) => {
  for (const table of [s.workouts, s.memberships, s.packages, s.trainers]) {
    if ((await tx.select().from(table).limit(1)).length) throw new Error("The database is not empty, nothing was imported.");
  }

  const names = new Set([
    ...trainerNames,
    ...workoutRows.map((r) => text(r, "E")).filter((n) => n !== null),
    ...packageRows.map((r) => text(r, "B")!),
  ]);
  const saved = await tx.insert(s.trainers).values([...names].map((name) => ({ name }))).returning();
  const trainerId = new Map(saved.map((t) => [t.name, t.id]));

  // A payment date noted on a package-covered workout belongs to the package.
  const packageMethods = new Map(
    workoutRows
      .filter((r) => text(r, "G") === "З пакету" && text(r, "I"))
      .map((r) => [date(r, "H"), pick(r, "I", methods)]),
  );

  await tx.insert(s.packages).values(
    packageRows.map((r) => ({
      paidDate: date(r, "A"),
      trainerId: trainerId.get(text(r, "B")!)!,
      sessions: int(r, "C"),
      amountMinor: money(r, "D"),
      paymentMethod: packageMethods.get(date(r, "A")) ?? null,
    })),
  );

  await tx.insert(s.memberships).values(
    membershipRows.map((r) => ({
      type: pick(r, "A", membershipTypes),
      paidDate: date(r, "B"),
      startDate: date(r, "C"),
      endDate: date(r, "D"),
      amountMinor: money(r, "E"),
    })),
  );

  await tx.insert(s.workouts).values(
    workoutRows.map((r) => {
      const status = text(r, "G");
      const single = status === "Оплачено" || status === "Не оплачено";
      const paid = status === "Оплачено";
      return {
        date: date(r, "B"),
        type: pick(r, "D", types),
        trainerId: text(r, "E") ? trainerId.get(text(r, "E")!)! : null,
        billing: status === "З пакету" ? ("package" as const) : single ? ("single" as const) : ("none" as const),
        priceMinor: single ? money(r, "F") : null,
        paidDate: paid ? date(r, "H") : null,
        paymentMethod: paid && text(r, "I") ? pick(r, "I", methods) : null,
        durationMin: r.getCell("J").value == null ? null : int(r, "J"),
        focus: text(r, "K"),
        notes: text(r, "L")?.replace(/\s*\(приклад\)$/, "") || null,
      };
    }),
  );
});

const database = createDb();
const data = {
  workouts: await database.select().from(s.workouts),
  memberships: await database.select().from(s.memberships),
  packages: await database.select().from(s.packages),
};
const allocation = allocatePackages(data.workouts, data.packages);
console.log({
  workouts: data.workouts.length,
  memberships: data.memberships.length,
  packages: data.packages.length,
  sessionsLeft: allocation.packages.reduce((n, p) => n + p.left, 0),
  uncovered: allocation.uncovered.length,
  membership: membershipStatus(data.memberships, today()),
  year: summarizeYear(Number(today().slice(0, 4)), data).totals,
  averageSession: summarizeYear(Number(today().slice(0, 4)), data).averageSession,
});
