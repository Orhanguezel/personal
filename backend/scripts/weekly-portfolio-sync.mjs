import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import { checkProjectCount } from './portfolio-public.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '../..');

const generatedFiles = [
  'backend/src/db/seed/sql/221_projects_seeder_en.sql',
  'backend/src/db/seed/sql/222_projects_seeder_tr.sql',
  'backend/src/db/seed/sql/223_projects_seeder_de.sql',
  'backend/src/db/seed/sql/241_resume_seeder.sql',
  'backend/src/db/seed/sql/251_skill_seeder.sql',
];

function run(command, args, options = {}) {
  const result = execFileSync(command, args, {
    cwd: repoRoot,
    stdio: ['ignore', 'pipe', 'pipe'],
    encoding: 'utf8',
    ...options,
  });

  if (typeof result !== 'string') return '';
  return result.trim();
}

function log(message) {
  console.log(`[weekly-sync] ${message}`);
}

function prepareFiles() {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-'));
  try {
    run('node', ['backend/scripts/generate-dynamic-portfolio-seeds.mjs', '--weekly'], {
      stdio: 'inherit', env: { ...process.env, PORTFOLIO_OUTPUT_DIR: temp },
    });
    const files = generatedFiles.map(file => {
      const content = fs.readFileSync(path.join(temp, path.basename(file)), 'utf8');
      if (!content.includes('INSERT INTO') || !content.trimEnd().endsWith('COMMIT;')) {
        throw new Error('Incomplete seed: ' + file);
      }
      return { file, content, before: fs.readFileSync(path.join(repoRoot, file), 'utf8') };
    });
    const count = text => (text.match(/^SET @p[0-9]+ := UUID\(\);/gm) || []).length;
    const previous = count(files[0].before);
    const current = count(files[0].content);
    log('Project coverage ' + previous + ' -> ' + current);
    checkProjectCount(previous, current);
    return files.filter(x => x.before !== x.content);
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
}

function main() {
  run('node', ['backend/scripts/validate-project-portfolios.mjs'], { stdio: 'inherit' });
  const files = prepareFiles();
  if (process.argv.includes('--check') || !files.length) return;
  if (run('git', ['status', '--porcelain'])) throw new Error('Working tree is not clean');
  for (const {file, content} of files) fs.writeFileSync(path.join(repoRoot, file), content);
  if (process.env.AUTO_COMMIT !== '1') return;
  const paths = files.map(x => x.file);
  run('git', ['add', '--', ...paths]);
  run('git', ['diff', '--cached', '--check', '--', ...paths]);
  const date = new Date().toISOString().slice(0, 10);
  run('git', ['commit', '-m', 'chore(portfolio): weekly sync ' + date, '--', ...paths], { stdio: 'inherit' });
  if (process.env.AUTO_PUSH === '1') run('git', ['push', 'origin', 'HEAD:main'], { stdio: 'inherit' });
}

try {
  main();
} catch (error) {
  console.error(`[weekly-sync][error] ${error.message}`);
  process.exitCode = 1;
}
