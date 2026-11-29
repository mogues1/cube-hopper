// Fails if the built game (dist/) is over budget. M5 exit criterion: assets under 1 MB.
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const BUDGET_BYTES = 1024 * 1024;
const dir = process.argv[2] ?? 'dist';

function walk(path) {
  return readdirSync(path).flatMap((name) => {
    const full = join(path, name);
    return statSync(full).isDirectory() ? walk(full) : [{ file: full, size: statSync(full).size }];
  });
}

const files = walk(dir);
const total = files.reduce((n, f) => n + f.size, 0);
for (const f of files.sort((a, b) => b.size - a.size)) console.log(`${String(f.size).padStart(9)}  ${f.file}`);
console.log(`${String(total).padStart(9)}  total (budget ${BUDGET_BYTES})`);
if (total > BUDGET_BYTES) {
  console.error(`Build is ${total - BUDGET_BYTES} bytes over the 1 MB budget.`);
  process.exit(1);
}
