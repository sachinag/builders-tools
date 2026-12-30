import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {verify} from '../scripts/check-freshness.mjs';
import {requireCurrentBase} from '../scripts/check-coordination.mjs';
import {scaffold} from '../scripts/bootstrap.mjs';

test('bootstrap includes local check and coordination rejects stale or missing metadata',()=>{
  assert.ok(scaffold.includes('scripts/check-freshness.mjs'));
  requireCurrentBase({behind_by:0});
  for(const value of [undefined,{}, {behind_by:1}]) assert.throws(()=>requireCurrentBase(value));
});

test('live base, differently named upstream, dirty tree and reconciliation',t=>{
  const root=mkdtempSync(join(tmpdir(),'freshness-'));
  t.after(()=>rmSync(root,{recursive:true,force:true}));
  const work=join(root,'work'), remote=join(root,'origin'), peer=join(root,'peer');
  const git=(cwd,...args)=>execFileSync('git',['-c','user.name=Fixture','-c','user.email=test@example.invalid',...args],{cwd,stdio:'pipe'});
  git(root,'init','--bare','-b','trunk',remote);
  git(root,'init','-b','trunk',work);
  git(work,'remote','add','origin',remote);
  git(work,'commit','--allow-empty','-m','initial');
  git(work,'push','origin','trunk');
  git(work,'switch','-c','local');
  const check=()=>verify(work,'origin','trunk');
  assert.match(check().join(' '),/local only/);
  writeFileSync(join(work,'note'),'keep');
  assert.throws(check,/Uncommitted/);
  git(work,'add','note');
  git(work,'commit','-m','note');
  git(work,'push','-u','origin','local:shared');
  git(root,'clone',remote,peer);
  for(const branch of ['trunk','shared']){
    git(peer,'switch',branch);
    git(peer,'commit','--allow-empty','-m','change');
    git(peer,'push','origin',branch);
    assert.throws(check,new RegExp('Cannot prove HEAD includes origin refs/heads/'+branch));
    git(work,'fetch','origin',branch);
    git(work,'merge','--no-edit','FETCH_HEAD');
    check();
  }
});
