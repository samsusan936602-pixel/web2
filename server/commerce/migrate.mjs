import { readFile } from 'node:fs/promises';
import { createPostgresPool, runCommerceMigrations } from './order-repository.mjs';

async function main() {
  const databaseCa = process.env.DATABASE_CA_FILE
    ? await readFile(process.env.DATABASE_CA_FILE, 'utf8')
    : '';
  const pool = createPostgresPool({
    connectionString: process.env.DATABASE_URL,
    ssl: String(process.env.DATABASE_SSL || process.env.NODE_ENV === 'production') === 'true',
    sslCa: databaseCa
  });
  try {
    await runCommerceMigrations(pool);
    console.log('Commerce database migrations completed.');
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error('Commerce migration failed:', error instanceof Error ? error.message : 'unknown error');
  process.exitCode = 1;
});
