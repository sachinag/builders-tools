import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm,cp,readFile,writeFile,access,symlink} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {syncTemplate} from '../scripts/sync-template.mjs';

const canonical=fileURLToPath(new URL('../templates/new-project/',import.meta.url));
async function fixture(t){
 const root=await mkdtemp(join(tmpdir(),'mirror-'));t.after(()=>rm(root,{recursive:true,force:true}));
 const previous=join(root,'previous'),target=join(root,'target'),source=join(root,'source');
 for(const d of [previous,target,source])await cp(canonical,d,{recursive:true});
 await writeFile(join(source,'VERSION'),'9.9.9\n');
 await writeFile(join(source,'NEW.md'),'New starter content\n');
 return {previous,target,source};
}
test('dry run preserves target; apply updates exact prior files and adds newcomers',async t=>{
 const {previous,target,source}=await fixture(t);
 const before=await readFile(join(target,'VERSION'),'utf8');
 const plan=await syncTemplate(target,previous,{source});
 assert.equal(plan.find(p=>p.path==='VERSION').status,'update');
 assert.equal(plan.find(p=>p.path==='NEW.md').status,'add');
 assert.equal(await readFile(join(target,'VERSION'),'utf8'),before);
 await assert.rejects(access(join(target,'NEW.md')));
 await syncTemplate(target,previous,{source,apply:true});
 assert.equal(await readFile(join(target,'VERSION'),'utf8'),'9.9.9\n');
 assert.equal(await readFile(join(target,'NEW.md'),'utf8'),'New starter content\n');
 assert.ok((await syncTemplate(target,previous,{source})).every(p=>p.status==='same'));
});
test('local overrides and unknown files refuse update without any writes',async t=>{
 const {previous,target,source}=await fixture(t);
 await writeFile(join(target,'PROJECT.md'),'Project-specific instructions');
 await writeFile(join(target,'private.txt'),'Local-only material');
 await assert.rejects(syncTemplate(target,previous,{source,apply:true}),/Locally changed: PROJECT.md[\s\S]*Unknown target path: private.txt/);
 await assert.rejects(access(join(target,'NEW.md')));
 assert.equal(await readFile(join(target,'PROJECT.md'),'utf8'),'Project-specific instructions');
});
test('upstream removals are not automatically deleted',async t=>{
 const {previous,target,source}=await fixture(t);
 await rm(join(source,'GROK.md'));
 await assert.rejects(syncTemplate(target,previous,{source,apply:true}),/Removed upstream/);
 await access(join(target,'GROK.md'));
});
test('refuses symlinked files before writes',async t=>{
 const {previous,target,source}=await fixture(t);
 await symlink(join(previous,'README.md'),join(target,'link.md'));
 await assert.rejects(syncTemplate(target,previous,{source,apply:true}),/symbolic link/);
});
test('public bootstrap CLI works without installing dependencies',async t=>{
 const target=await mkdtemp(join(tmpdir(),'bootstrap-'));t.after(()=>rm(target,{recursive:true,force:true}));
 const cli=fileURLToPath(new URL('../scripts/bootstrap.mjs',import.meta.url));
 execFileSync(process.execPath,[cli,'--target',target,'--dry-run']);
 await assert.rejects(access(join(target,'AGENTS.md')));
 execFileSync(process.execPath,[cli,'--target',target]);
 assert.match(await readFile(join(target,'AGENTS.md'),'utf8'),/builders-tools/);
 const version=(await readFile(join(canonical,'VERSION'),'utf8')).trim();
 assert.match(version,/^\d+\.\d+\.\d+$/);
 assert.ok((await readFile(join(target,'TEMPLATE-SOURCE.md'),'utf8')).includes('Version: '+version+' (see VERSION).'));
 await access(join(target,'scripts/check-freshness.mjs'));
});
test('standalone skill has generated equal references and only required frontmatter',async()=>{
 const path=fileURLToPath(new URL('../skills/product-runbook/SKILL.md',import.meta.url));
 const skill=await readFile(path,'utf8');
 assert.match(skill,/^---\nname: product-runbook\ndescription: [^\n]+\n---\n/);
 for(const [source,ref] of [['AGENTS.md','AGENTS.md'],['RUNBOOK.md','RUNBOOK.md'],['docs/agent-setup.md','agent-setup.md']]){
   assert.ok(skill.includes('references/'+ref));
   assert.deepEqual(await readFile(join(canonical,source)),await readFile(new URL('../skills/product-runbook/references/'+ref,import.meta.url)));
 }
});
