"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { BILLING, MEMBERSHIP_TYPES, PAYMENT_METHODS, WORKOUT_TYPES, memberships, packages, trainers, workouts } from "@/db/schema";
import { requireAuth } from "@/lib/auth";
import { isDate } from "@/lib/dates";
import { parseMoney } from "@/lib/money";

export type FormState = { error?: string; saved?: number };

class InputError extends Error {}

const field = (form: FormData, name: string) => String(form.get(name) ?? "").trim();

function need<T>(value: T | null | undefined, message: string): T {
  if (value == null) throw new InputError(message);
  return value;
}

const readDate = (form: FormData, name: string, label: string) =>
  need(isDate(field(form, name)) ? field(form, name) : null, `Вкажіть дату: ${label}`);

const readMoney = (form: FormData, name: string) =>
  need(parseMoney(field(form, name)), "Вкажіть суму, наприклад 900 або 450,50");

const readOption = <T extends string>(form: FormData, name: string, options: readonly T[]) =>
  options.find((option) => option === field(form, name));

function readInt(form: FormData, name: string, label: string) {
  const value = Number(field(form, name));
  return need(Number.isInteger(value) && value > 0 && value < 1000 ? value : null, `${label}: вкажіть ціле число`);
}

/** A typed name takes priority over the selected trainer. */
async function readTrainer(form: FormData): Promise<number | null> {
  const name = field(form, "newTrainer");
  if (!name) return Number(field(form, "trainerId")) || null;
  await db().insert(trainers).values({ name }).onConflictDoNothing();
  const [row] = await db().select().from(trainers).where(eq(trainers.name, name));
  return row.id;
}

async function handle(work: () => Promise<void>): Promise<FormState> {
  try {
    await work();
  } catch (error) {
    if (error instanceof InputError) return { error: error.message };
    throw error;
  }
  revalidatePath("/gym", "layout");
  return { saved: Date.now() };
}

export async function saveWorkout(_: FormState, form: FormData): Promise<FormState> {
  await requireAuth();
  const state = await handle(async () => {
    const billing = need(readOption(form, "billing", BILLING), "Оберіть спосіб обліку");
    const single = billing === "single";
    const paidDate = single && field(form, "paidDate") ? readDate(form, "paidDate", "оплата") : null;
    const values = {
      date: readDate(form, "date", "тренування"),
      type: need(readOption(form, "type", WORKOUT_TYPES), "Оберіть тип"),
      billing,
      priceMinor: single ? readMoney(form, "price") : null,
      paidDate,
      paymentMethod: paidDate ? (readOption(form, "paymentMethod", PAYMENT_METHODS) ?? null) : null,
      durationMin: field(form, "durationMin") ? readInt(form, "durationMin", "Тривалість") : null,
      focus: field(form, "focus") || null,
      notes: field(form, "notes") || null,
    };
    const trainerId = await readTrainer(form);
    if (billing !== "none") need(trainerId, "Для оплати тренеру оберіть тренера");

    const id = Number(field(form, "id"));
    if (id) await db().update(workouts).set({ ...values, trainerId }).where(eq(workouts.id, id));
    else await db().insert(workouts).values({ ...values, trainerId });
  });
  if (state.error) return state;
  redirect("/gym/log");
}

export async function addMembership(_: FormState, form: FormData): Promise<FormState> {
  await requireAuth();
  return handle(async () => {
    const startDate = readDate(form, "startDate", "початок");
    const endDate = readDate(form, "endDate", "кінець");
    if (endDate < startDate) throw new InputError("Кінець абонемента раніше за початок");
    await db().insert(memberships).values({
      type: need(readOption(form, "type", MEMBERSHIP_TYPES), "Оберіть тип"),
      paidDate: readDate(form, "paidDate", "оплата"),
      startDate,
      endDate,
      amountMinor: readMoney(form, "amount"),
    });
  });
}

export async function addPackage(_: FormState, form: FormData): Promise<FormState> {
  await requireAuth();
  return handle(async () => {
    const values = {
      paidDate: readDate(form, "paidDate", "оплата"),
      sessions: readInt(form, "sessions", "Кількість тренувань"),
      amountMinor: readMoney(form, "amount"),
      paymentMethod: readOption(form, "paymentMethod", PAYMENT_METHODS) ?? null,
    };
    const trainerId = need(await readTrainer(form), "Оберіть тренера");
    await db().insert(packages).values({ ...values, trainerId });
  });
}

const tables = { workout: workouts, membership: memberships, package: packages };

export async function remove(kind: keyof typeof tables, id: number) {
  await requireAuth();
  const table = tables[kind];
  await db().delete(table).where(eq(table.id, id));
  revalidatePath("/gym", "layout");
  if (kind === "workout") redirect("/gym/log");
}
