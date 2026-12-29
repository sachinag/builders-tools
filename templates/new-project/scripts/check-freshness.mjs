// Compares live tips without switching branches, updating tracking refs or touching files.
import {execFileSync} from 'node:child_process';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

export function verify(cwd, remote='origin', base='main') {
  const git = (...args) => execFileSync('git',args,{cwd,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
  const branch = git('symbolic-ref','--quiet','--short','HEAD');
  const head = git('rev-parse','HEAD');
  const errors = [];
  const evidence = ['Local '+branch+' '+head];
  if (git('status','--porcelain','--untracked-files=normal')) errors.push('Uncommitted work. Preserve it and identify what belongs in the handoff.');
  function check(name,ref,optional=false) {
    if (!git('remote').split('\n').includes(name) || name.startsWith('-')) throw Error('Expected a configured Git remote.');
    git('check-ref-format',ref);
    const rows = git('ls-remote','--heads',name,ref).split('\n');
    const sha = rows.find(row=>row.endsWith('\t'+ref))?.split('\t')[0];
    if (!sha && optional) { evidence.push('No matching remote branch. Work is local only.'); return; }
    if (!sha || !/^[a-f0-9]{40,64}$/.test(sha)) throw Error('Cannot verify '+name+' '+ref);
    evidence.push(name+' '+ref+' '+sha);
    try { git('cat-file','-e',sha+'^{commit}'); }
    catch { git('fetch','--no-tags','--no-write-fetch-head',name,sha); }
    try { git('merge-base','--is-ancestor',sha,head); }
    catch { errors.push('Cannot prove HEAD includes '+name+' '+ref+'. Check shallow history and reconcile missing commits.'); }
  }
  check(remote,'refs/heads/'+base);
  const info = format => git('for-each-ref','--format=%(upstream:'+format+')','refs/heads/'+branch).split('\n')[0];
  const upstream = info('remotename');
  const ref = info('remoteref');
  if (upstream && upstream !== '.') {
    if (upstream!==remote || ref!=='refs/heads/'+base) check(upstream,ref);
  } else if (branch!==base) check(remote,'refs/heads/'+branch,true);
  if (git('rev-parse','HEAD')!==head) errors.push('HEAD moved during verification. Retry.');
  if (errors.length) throw Error([...evidence,...errors].join('\n'));
  return evidence;
}

if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  try { console.log(verify(process.cwd(),...process.argv.slice(2)).join('\n')); }
  catch(e) { console.error('Freshness unverified.',e.message); process.exitCode=1; }
}
