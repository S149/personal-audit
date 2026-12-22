"use server";

import { redirect } from "next/navigation";
import { signIn, signOut } from "@/lib/auth";

export async function login(_: unknown, form: FormData) {
  if (!(await signIn(String(form.get("password") ?? "")))) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return { error: "Неправильний пароль" };
  }
  redirect("/gym");
}

export async function logout() {
  await signOut();
  redirect("/login");
}
