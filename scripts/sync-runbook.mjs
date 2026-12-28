// The template is the sole editable source for shared policy references.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const pairs=[
  ['AGENTS.md','AGENTS.md'],
  ['RUNBOOK.md','RUNBOOK.md'],
  ['docs/agent-setup.md','agent-setup.md'],
];
const args=process.argv.slice(2);
if(args.some(a=>a!=='--write')||args.length>1) throw Error('Usage: node scripts/sync-runbook.mjs [--write]');
let mismatches=0;
for(const [source,dest] of pairs){
  const src=resolve(root,'templates/new-project',source);
  const dst=resolve(root,'skills/product-runbook/references',dest);
  const bytes=await readFile(src);
  let current=null;
  try {current=await readFile(dst);}catch(e){if(e.code!=='ENOENT')throw e;}
  if(current?.equals(bytes)) continue;
  if(args.includes('--write')){await mkdir(dirname(dst),{recursive:true});await writeFile(dst,bytes);console.log('Generated',dest);}
  else{console.error('Drift:',dest);mismatches++;}
}
if(mismatches)process.exitCode=1;
else console.log('Product Runbook references match the canonical template.');
