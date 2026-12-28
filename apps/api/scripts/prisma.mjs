import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const apiRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repositoryRoot = path.resolve(apiRoot, '../..');
dotenv.config({ path: path.join(repositoryRoot, '.env') });

const prismaCli = path.join(repositoryRoot, 'node_modules', 'prisma', 'build', 'index.js');
const result = spawnSync(process.execPath, [prismaCli, ...process.argv.slice(2)], {
  cwd: apiRoot,
  env: process.env,
  stdio: 'inherit'
});
if (result.error) throw result.error;
process.exit(result.status ?? 1);
