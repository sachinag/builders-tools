// A lightweight PR coordination gate. Reads GitHub metadata using the workflow's
// least-privilege token. Does not mutate GitHub, execute PR code, or contact production.
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export function requireCurrentBase(comparison) {
  if (comparison?.behind_by !== 0) throw Error('PR head must include the current base. Sync and rerun checks.');
}

export function linkedIssues(body='') {
  return [...new Set([...body.matchAll(/\b(?:close[sd]?|fix(?:es|ed)?|resolve[sd]?)\s+#(\d+)\b/gi)].map(m=>Number(m[1])))];
}
export function conflicts(current, older) {
  const mine = new Set(current.files.filter(f=>f!=='HANDOFF.md'));
  const mineIssues = new Set(linkedIssues(current.body));
  return older.flatMap(p=>{
    if (p.number >= current.number || p.base !== current.base || p.state !== 'open') return [];
    const files = p.files.filter(f=>mine.has(f));
    const issues = linkedIssues(p.body).filter(i=>mineIssues.has(i));
    return files.length || issues.length ? [{ number:p.number, files, issues }] : [];
  });
}
export function evaluate(current, older, openIssues) {
  const errors = [], issues = linkedIssues(current.body);
  if (!issues.length || issues.some(i=>!openIssues.has(i))) errors.push('Link actual open same-repo issue(s) with Closes #N.');
  if (!current.files.includes('HANDOFF.md')) errors.push('Update HANDOFF.md with verification and remaining work.');
  for (const conflict of conflicts(current,older)) errors.push('Coordinate with older PR #'+conflict.number+' (issues: '+conflict.issues.join(', ')+'; paths: '+conflict.files.join(', ')+').');
  return errors;
}

async function run() {
  const repo = process.env.GITHUB_REPOSITORY, token = process.env.GITHUB_TOKEN;
  const event = JSON.parse(await readFile(process.env.GITHUB_EVENT_PATH,'utf8'));
  if (!repo || !token || !event.pull_request || !/^[\w.-]+\/[\w.-]+$/.test(repo)) throw new Error('Run in pull_request workflow with read-only token.');
  const api = process.env.GITHUB_API_URL || 'https://api.github.com';
  if (!api.startsWith('https://')) throw new Error('HTTPS API required.');
  async function get(path) {
    const r = await fetch(api+'/repos/'+repo+path, {headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','User-Agent':'product-runbook-coordination'}});
    if (!r.ok) throw new Error('GitHub returned '+r.status+' reading coordination metadata');
    return r.json();
  }
  async function pages(path) {
    const result=[];
    for(let page=1;page<=40;page++){
      const data=await get(path+(path.includes('?')?'&':'?')+'per_page=100&page='+page);
      if (!Array.isArray(data)) throw new Error('Unexpected GitHub metadata.');
      result.push(...data);
      if(data.length<100) return result;
    }
    throw new Error('Coordination metadata exceeded pagination limit; review manually.');
  }
  async function snapshot(p) {
    const files = await pages('/pulls/'+p.number+'/files');
    if (p.changed_files != null && files.length < p.changed_files) throw new Error('Incomplete PR file list; review manually.');
    return {number:p.number,base:p.base.ref,state:p.state,body:p.body||'',files:[...new Set(files.flatMap(f=>[f.filename,...(f.previous_filename?[f.previous_filename]:[])]))]};
  }
  const currentPR = await get('/pulls/'+event.pull_request.number);
  if(currentPR.state!=='open') return;
  if(currentPR.head.sha!==event.pull_request.head.sha) throw Error('PR head changed. Use the latest run.');
  const base=await get('/commits/'+encodeURIComponent(currentPR.base.ref));
  if(base.sha!==event.pull_request.base.sha) throw Error('Base moved. Sync the branch to run the current protected checker.');
  requireCurrentBase(await get('/compare/'+base.sha+'...'+currentPR.head.sha+'?per_page=1'));
  const current=await snapshot(currentPR);
  const olderPRs=(await pages('/pulls?state=open&base='+encodeURIComponent(current.base))).filter(p=>p.number<current.number);
  const older=[]; for (const p of olderPRs) older.push(await snapshot(p));
  const openIssues=new Set(); for(const i of linkedIssues(current.body)) {
    const issue=await get('/issues/'+i); if (issue.state==='open' && !issue.pull_request) openIssues.add(i);
  }
  const errors=evaluate(current,older,openIssues);
  if(errors.length) { for(const e of errors) console.error(e); process.exitCode=1; }
  else console.log('Linked open issue(s), handoff and no declared older overlap at check time.');
}

if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) run().catch(e=>{console.error(e.message);process.exitCode=1;});
