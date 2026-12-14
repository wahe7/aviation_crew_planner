import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { planDay } from './plan.js';

async function main() {
  const inputPath = process.argv[2];
  if (!inputPath) {
    console.error('Usage: node src/cli.js <input.json>');
    process.exitCode = 1;
    return;
  }

  const absolutePath = resolve(inputPath);
  const raw = await readFile(absolutePath, 'utf8');
  const input = JSON.parse(raw);
  const result = planDay(input);
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
}

main().catch((error) => {
  console.error(error.message ?? error);
  process.exitCode = 1;
});
