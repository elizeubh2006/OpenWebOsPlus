const {spawn} = require('node:child_process');
const {createInterface} = require('node:readline');
const {appendFileSync} = require('node:fs');
const path = require('node:path');
const id = 'io.github.elizeubh2006.openwebosplus';

function monitor(device,file,interval=30) {
  const cli = path.resolve(__dirname,'../../node_modules/@webos-tools/cli/bin/ares-device.js');
  const child = spawn(process.execPath,[cli,'-d',device,'-r','-id',id,'-t',String(interval)],
    {stdio:['ignore','pipe','ignore'],windowsHide:true});
  createInterface({input:child.stdout}).on('line',line=>{
    const parts = line.trim().split(/\s+/);
    if(parts[1]!==id || !/^\d+$/.test(parts[0])) return;
    const row = {time:new Date().toISOString(),pid:+parts[0],cpu:+parts[3],memoryKB:+parts[5]};
    child.latest = row;
    appendFileSync(file,JSON.stringify(row)+'\n');
  });
  return child;
}
module.exports = monitor;

