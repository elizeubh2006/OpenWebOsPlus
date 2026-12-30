'use strict';
const {spawn, execFileSync} = require('node:child_process');
const {appendFileSync, mkdirSync} = require('node:fs');
const path = require('node:path');
const {setTimeout:wait} = require('node:timers/promises');
const {connect} = require('./inspect');
const monitor = require('./metrics');

const id = 'io.github.elizeubh2006.openwebosplus';
const [device, mode] = process.argv.slice(2);
const bin = cmd => path.resolve(__dirname,'../../node_modules/@webos-tools/cli/bin/ares-'+cmd+'.js');
const folder = path.resolve(__dirname,'../../dist/tv');
const run = Date.now();
mkdirSync(folder,{recursive:true});
let tunnel, inspector, metrics;

function log(data) {
  const line = JSON.stringify({time:new Date().toISOString(),...data});
  appendFileSync(path.join(folder,'stability-'+run+'.jsonl'),line+'\n');
  console.log(line);
}

function launch(...args) {
  return execFileSync(process.execPath,[bin('launch'),'-d',device,...args],
    {timeout:25000,stdio:['ignore','pipe','pipe'],encoding:'utf8'});
}

async function running() {
  for (let attempt=0; attempt<2; attempt++) {
    try {
      return launch('-r').split(/\r?\n/).some(s=>s.trim().split(/\s+/)[0]===id);
    } catch (e) {
      if (!/Connection timed out/i.test(e.stderr)) throw e;
      log({timeout:'launch'});
      if (!attempt) await wait(3000);
    }
  }
  return null;
}

function detach() {
  inspector?.close();
  inspector = null;
  tunnel?.kill();
}

async function attach() {
  detach();
  tunnel = spawn(process.execPath,[bin('inspect'),'-d',device,id],
    {windowsHide:true,stdio:['ignore','pipe','ignore']});
  const port = await new Promise((resolve,reject)=>{
    const timer = setTimeout(()=>reject(Error()),15000);
    tunnel.once('exit',()=>{clearTimeout(timer);reject(Error())});
    tunnel.stdout.on('data',b=>{
      const m = /http:\/\/[^/]+?:(\d+)/.exec(b.toString());
      if (m) {clearTimeout(timer);resolve(m[1])}
    });
  });
  inspector = await connect(port);
}

async function inspect() {
  try {
    if (!inspector) await attach();
    return await inspector.sample();
  } catch {
    detach();
    log({inspector:false});
    return null;
  }
}

async function cycle() {
  const before = await inspect();
  if (before) log({phase:'before',...before.status});
  detach();
  launch('-c',id);
  await wait(5000);
  const closed = await running();
  log({phase:'closed',closed:closed===false});
  if (closed!==false) throw Error();
  await wait(3000);
  launch(id);
  await wait(5000);
  if (!await running()) throw Error();
  return before?.fingerprint;
}

async function main() {
  if (!await running()) throw Error();
  const before = mode==='cycle' ? await cycle() : null;
  metrics = monitor(device,path.join(folder,'metrics-'+run+'.jsonl'));
  await wait(3000);
  const start = performance.now();
  let failed = false;
  let attached = false;
  let previousPid;
  for (let n=0; n<=30; n++) {
    const due = start+n*60000;
    while (performance.now()<due) await wait(Math.ceil(due-performance.now()));
    const row = {minute:n,elapsedMs:Math.floor(performance.now()-start),running:await running()};
    if (row.running===false) {failed=true;log(row);continue}
    // ares-inspect can launch a stopped app. Never reconnect after a lost session.
    const sample = inspector || (n<=1 && row.running && !attached) ? await inspect() : null;
    if (sample) {
      attached = true;
      Object.assign(row,sample.status);
      if (n===0 && mode==='cycle') row.sameConfig=before ? before===sample.fingerprint : null;
      if (row.sameConfig===false || row.exceptions>0 || row.ready!=='complete') failed=true;
    } else row.inspector = false;
    const latest = metrics.latest;
    if (latest && Date.now()-Date.parse(latest.time)<45000) {
      row.metrics = latest;
      if (previousPid && latest.pid!==previousPid) failed=true;
      previousPid = latest.pid;
    } else row.metrics=false;
    if (row.running===null && !sample && !row.metrics) failed=true;
    log(row);
  }
  return failed ? 1 : 0;
}

function cleanup() {
  detach();
  metrics?.kill();
}
process.on('SIGINT',()=>{cleanup();process.exit(130)});
main().catch(()=>{console.error('Falha ao verificar ciclo da TV');return 1}).then(code=>{
  cleanup();
  process.exit(code);
});
