// Copy reviewed, local template files without overwriting any project content.
import { access, copyFile, mkdir, readFile, lstat, realpath } from 'node:fs/promises';
import { constants } from 'node:fs';
import { dirname, join, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const scaffold = [
  'AGENTS.md','RUNBOOK.md','PROJECT.md','HANDOFF.md','OBJECTIVES.md','EXPERIMENTS.md',
  'CLAUDE.md','GEMINI.md','GROK.md','VERSION','TEMPLATE-SOURCE.md','.gitignore',
  '.github/copilot-instructions.md','.github/pull_request_template.md',
  '.github/ISSUE_TEMPLATE/change.md','.github/workflows/product-coordination.yml',
  '.agents/skills/product-runbook/SKILL.md','.claude/skills/product-runbook/SKILL.md',
  'docs/agent-setup.md','scripts/check-coordination.mjs','scripts/check-freshness.mjs',
];

async function exists(file) {
  try { await access(file); return true; } catch (err) {
    if (err.code === 'ENOENT') return false;
    throw err;
  }
}

// Decline symlinks in the target path so that the template cannot write outside it.
async function verifyPath(target, path) {
  let cursor = target;
  for (const part of path.split('/')) {
    cursor = join(cursor, part);
    try { if ((await lstat(cursor)).isSymbolicLink()) throw new Error('Refusing symbolic link: '+cursor); }
    catch (e) { if (e.code !== 'ENOENT') throw e; }
  }
}

export async function bootstrap(target, { dryRun = false, source = root } = {}) {
  target = await realpath(resolve(target)); // target must already exist
  source = await realpath(resolve(source));
  if (relative(source,target) === '') throw new Error('Target must differ from template.');
  const results = [];
  // Preflight everything before writing; never follow target symlinks.
  for (const path of scaffold) {
    await verifyPath(target, path);
    const src = join(source, path), dest = join(target, path);
    if (!(await lstat(src)).isFile()) throw new Error('Template file missing: '+src);
    const status = !(await exists(dest)) ? 'add' :
      (await lstat(dest)).isFile() && (await readFile(src)).equals(await readFile(dest)) ? 'same' : 'conflict';
    results.push({path, status});
  }
  if (!dryRun) for (const {path,status} of results) {
    if (status !== 'add') continue;
    const dest = join(target,path);
    await mkdir(dirname(dest), { recursive: true });
    await verifyPath(target,path);
    await copyFile(join(source,path), dest, constants.COPYFILE_EXCL);
  }
  return results;
}

export async function runCli() {
  try {
    const args = process.argv.slice(2), index = args.indexOf('--target');
    if (index < 0 || !args[index+1] || args[index+1].startsWith('--') ||
        args.some((arg,i)=>arg !== '--dry-run' && i !== index && i !== index+1)) {
      throw new Error('Usage: node scripts/bootstrap.mjs --target <existing-directory> [--dry-run]');
    }
    const results = await bootstrap(args[index+1], {dryRun: args.includes('--dry-run')});
    for (const { path, status } of results) console.log(status.padEnd(9), path);
    if (results.some(r=>r.status==='conflict')) {
      console.error('Conflicting project files were not overwritten; reconcile them manually.');
      process.exitCode = 2;
    }
  } catch (error) { console.error(error.message); process.exitCode = 1; }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await runCli();
