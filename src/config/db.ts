import { Pool } from "pg";
import { env } from "./env";

export const pool = new Pool({
  connectionString: env.DATABASE_URL
});

pool.on("error", (error: Error) => {
  console.error("Unexpected error on an idle PostgreSQL client", error);
});
