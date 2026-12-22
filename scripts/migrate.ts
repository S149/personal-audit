import "./env";
import { migrate } from "drizzle-orm/libsql/migrator";
import { createDb } from "../src/db/client";

await migrate(createDb(), { migrationsFolder: "drizzle" });
console.log("Migrations applied.");
