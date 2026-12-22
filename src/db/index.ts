import "server-only";
import { createDb } from "./client";

let instance: ReturnType<typeof createDb> | undefined;

export function db() {
  return (instance ??= createDb());
}
