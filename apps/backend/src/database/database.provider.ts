import { drizzle, NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema/index.js";

export type Database = NodePgDatabase<typeof schema>;

export const databaseProvider = {
  provide: "DATABASE",
  useFactory: () => {
    const pool = new Pool({
      connectionString:
        process.env.DATABASE_URL ??
        "postgres://postgres:postgres@localhost:5432/helpdesk",
    });

    return drizzle(pool, { schema });
  },
};
