import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, rm, readFile, writeFile, mkdir, symlink, access} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {bootstrap,scaffold} from '../scripts/bootstrap.mjs';
import {evaluate,linkedIssues,conflicts} from '../scripts/check-coordination.mjs';

test('dry run does not write; copiers add missing files and are idempotent', async t=>{
  const target=await mkdtemp(join(tmpdir(),'product-runbook-')); t.after(()=>rm(target,{recursive:true,force:true}));
  assert.equal((await bootstrap(target,{dryRun:true})).filter(r=>r.status==='add').length,scaffold.length);
  await assert.rejects(access(join(target,'AGENTS.md')));
  assert.equal((await bootstrap(target)).filter(r=>r.status==='add').length,scaffold.length);
  assert.match(await readFile(join(target,'AGENTS.md'),'utf8'),/RUNBOOK.md/);
  assert.ok((await bootstrap(target)).every(r=>r.status==='same'));
});
test('existing instructions preserved; conflicts reported',async t=>{
  const target=await mkdtemp(join(tmpdir(),'product-runbook-')); t.after(()=>rm(target,{recursive:true,force:true}));
  const original='Custom invariant — do not overwrite';
  await writeFile(join(target,'AGENTS.md'),original);
  assert.equal((await bootstrap(target)).find(r=>r.path==='AGENTS.md').status,'conflict');
  assert.equal(await readFile(join(target,'AGENTS.md'),'utf8'),original);
});
test('target symlink is rejected before writing',async t=>{
  const target=await mkdtemp(join(tmpdir(),'product-runbook-')); t.after(()=>rm(target,{recursive:true,force:true}));
  await mkdir(join(target,'outside'));
  await symlink(join(target,'outside'),join(target,'.github'),'dir');
  await assert.rejects(bootstrap(target),/symbolic link/);
  await assert.rejects(access(join(target,'AGENTS.md')));
});
test('same-repo issues only, deduplicated',()=>assert.deepEqual(linkedIssues('Closes #12 fixes #12 resolves #17 does not close other/repo#19'),[12,17]));
const pr={number:8,base:'main',state:'open',body:'Closes #14',files:['HANDOFF.md','app.js']};
test('older drafts on same base block overlap except shared handoff',()=>{
  const prior=[{number:3,base:'main',state:'open',body:'Closes #99',files:['HANDOFF.md','app.js']},{number:2,base:'main',state:'open',body:'Fixes #14',files:['HANDOFF.md']},{number:1,base:'main',state:'open',body:'Fixes #55',files:['HANDOFF.md']},{number:9,base:'main',state:'open',body:'Fixes #14',files:['app.js']},{number:4,base:'dev',state:'open',body:'Fixes #14',files:['app.js']}];
  assert.deepEqual(conflicts(pr,prior),[{number:3,files:['app.js'],issues:[]},{number:2,files:[],issues:[14]}]);
});
test('require real open issue plus handoff; clear when scope is clean',()=>{
  assert.equal(evaluate(pr,[],new Set([14])).length,0);
  assert.equal(evaluate({...pr,files:[]},[],new Set()).length,2);
});
test('all discovery pointers use canonical instructions and skill copies match', async ()=>{
  for (const path of ['CLAUDE.md','GEMINI.md','GROK.md','.github/copilot-instructions.md']) {
    assert.match(await readFile(new URL('../'+path,import.meta.url),'utf8'),/AGENTS\.md/);
  }
  assert.equal(await readFile(new URL('../.agents/skills/product-runbook/SKILL.md',import.meta.url),'utf8'),await readFile(new URL('../.claude/skills/product-runbook/SKILL.md',import.meta.url),'utf8'));
});
