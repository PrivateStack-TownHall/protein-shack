import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error('Error: DATABASE_URL is not set. Please configure applications/api/.env first.');
  process.exit(1);
}

let parsed;
try {
  parsed = new URL(databaseUrl);
} catch {
  console.error('Error: DATABASE_URL is not a valid URL.');
  process.exit(1);
}

if (parsed.protocol !== 'postgresql:' && parsed.protocol !== 'postgres:') {
  console.error(`Error: Unsupported database protocol "${parsed.protocol}". Expected postgresql: or postgres:.`);
  process.exit(1);
}

const dbName = decodeURIComponent(parsed.pathname.replace(/^\//, ''));
if (!/^[a-zA-Z_][a-zA-Z0-9_-]*$/.test(dbName)) {
  console.error(`Error: Invalid or empty database name "${dbName}" in DATABASE_URL.`);
  process.exit(1);
}

const baseArgs = [
  '-h',
  parsed.hostname || 'localhost',
  '-p',
  parsed.port || '5432',
  '-U',
  decodeURIComponent(parsed.username || 'postgres'),
  '-d',
  'postgres',
  '-v',
  'ON_ERROR_STOP=1',
];

const env = { ...process.env };
if (parsed.password) {
  env.PGPASSWORD = decodeURIComponent(parsed.password);
}
const sslMode = parsed.searchParams.get('sslmode');
if (sslMode) {
  env.PGSSLMODE = sslMode;
}

try {
  const existsResult = execFileSync(
    'psql',
    [...baseArgs, '-tAc', `SELECT 1 FROM pg_database WHERE datname = '${dbName}'`],
    { env, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }
  ).trim();

  if (existsResult === '1') {
    console.log(`Database "${dbName}" already exists.`);
    process.exit(0);
  }

  execFileSync('psql', [...baseArgs, '-c', `CREATE DATABASE "${dbName}";`], {
    env,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  console.log(`Database "${dbName}" created successfully.`);
} catch (err) {
  if (err.code === 'ENOENT') {
    console.error('psql CLI was not found in PATH. Please install PostgreSQL client tools and add psql to PATH.');
  } else {
    const stderrMsg = err.stderr?.toString().trim();
    console.error(stderrMsg || err.message || 'Failed to create database.');
  }
  process.exit(1);
}
