import { Pool } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import * as schema from "@shared/schema";
import 'dotenv/config';

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

// Créer la pool
export const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// Drizzle ORM client
export const db = drizzle(pool, { schema });
