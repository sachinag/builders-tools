// Update an explicitly designated generated mirror, never a live product.
// Preflight every path against the previous reviewed starter, and don't delete files.
import { access, lstat, mkdir, readFile, readdir, realpath, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const canonical=resolve(dirname(fileURLToPath(import.meta.url)),'../templates/new-project');
async function snapshot(directory) {
  const entries=new Map();
  async function walk(dir,prefix=''){
    for(const item of await readdir(dir,{withFileTypes:true})){
      if(!prefix&&item.name==='.git')continue;
      const rel=prefix+item.name;
      if(item.isSymbolicLink()) throw Error('Refusing symbolic link: '+rel);
      if(item.isDirectory())await walk(join(dir,item.name),rel+'/');
      else if(item.isFile())entries.set(rel,await readFile(join(dir,item.name)));
      else throw Error('Unexpected file type: '+rel);
    }
  }
  await walk(directory);
  return entries;
}

export async function syncTemplate(target,previous,{apply=false,source=canonical}={}){
  const [to,prior,from]=await Promise.all([target,previous,source].map(p=>realpath(p)));
  if(new Set([to,prior,from]).size!==3)throw Error('Target, previous and canonical source must be distinct directories.');
  const [old,current,next]=await Promise.all([prior,to,from].map(snapshot));
  for(const required of ['AGENTS.md','RUNBOOK.md','VERSION','README.md']){
    if(!old.has(required)||!current.has(required)||!next.has(required))throw Error('Not a recognized starter mirror: missing '+required);
  }
  const plan=[],conflicts=[];
  for(const [path,bytes] of current){
    if(!old.has(path)&&!next.has(path))conflicts.push('Unknown target path: '+path);
    else if(!next.has(path))conflicts.push('Removed upstream; review deletion manually: '+path);
    else if(!bytes.equals(next.get(path))&&!old.get(path)?.equals(bytes))conflicts.push('Locally changed: '+path);
  }
  for(const [path,bytes] of next){
    const now=current.get(path);
    if(now?.equals(bytes))plan.push({path,status:'same'});
    else if(!now&&old.has(path))conflicts.push('Missing previously managed path: '+path);
    else plan.push({path,status:now?'update':'add'});
  }
  if(conflicts.length)throw Error('Mirror sync refused; no files written.\n'+conflicts.sort().join('\n'));
  if(apply){
    for(const {path,status} of plan){
      if(status==='same')continue;
      const dest=join(to,path);
      // Recheck destination before writing; do not clobber a change after preflight.
      if(status==='update'){
        if(!(await lstat(dest)).isFile()||!(await readFile(dest)).equals(current.get(path))) throw Error('Target moved after preflight: '+path);
      }else{
        try{await access(dest);throw Error('Target appeared after preflight: '+path);}
        catch(e){if(e.code!=='ENOENT')throw e;}
      }
      await mkdir(dirname(dest),{recursive:true});
      await writeFile(dest,next.get(path),{flag:status==='add'?'wx':'w'});
    }
  }
  return plan;
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{
    const args=process.argv.slice(2),ti=args.indexOf('--target'),pi=args.indexOf('--previous');
    if(ti<0||pi<0||!args[ti+1]||!args[pi+1]||args[ti+1].startsWith('--')||args[pi+1].startsWith('--')||args.some((a,i)=>a!=='--apply'&&i!==ti&&i!==ti+1&&i!==pi&&i!==pi+1))throw Error('Usage: node scripts/sync-template.mjs --target <generated-mirror> --previous <prior-reviewed-starter> [--apply]');
    const plan=await syncTemplate(args[ti+1],args[pi+1],{apply:args.includes('--apply')});
    for(const {path,status} of plan)console.log(status.padEnd(8),path);
    console.log(args.includes('--apply')?'Local mirror synchronized; review and commit in a separate PR.':'Dry run only. Review, then rerun with --apply.');
  }catch(e){console.error(e.message);process.exitCode=1;}
}
