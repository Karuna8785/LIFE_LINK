import fs from 'node:fs';
import path from 'node:path';

const EXTS = new Set(['.ts', '.tsx', '.css', '.html', '.mjs', '.js']);
const IGNORE = new Set(['node_modules', 'dist', '.git', 'coverage']);

function walk(dir) {
  let total = 0;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (IGNORE.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      total += walk(full);
    } else if (EXTS.has(path.extname(entry.name))) {
      const content = fs.readFileSync(full, 'utf8');
      total += content.split(/\r?\n/).length;
    }
  }
  return total;
}

const loc = walk(process.cwd());
console.log(`Total LOC: ${loc}`);
