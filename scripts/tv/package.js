'use strict';
const {execFileSync} = require('node:child_process');
const {verifyIpk} = require('../verify-ipk');
const file = process.argv[2];
const id = 'io.github.elizeubh2006.openwebosplus';
const version = '1.0.0';

function tar(args, input) {
  return execFileSync('tar.exe', args, {input, maxBuffer:64*1024*1024});
}
function member(archive, name) {
  const data = tar(['-xOf',file,archive+'.tar.gz']);
  return tar(['-xOf','-',name],data).toString('utf8');
}
verifyIpk(file);
const control = member('control','control');
const app = JSON.parse(member('data','usr/palm/applications/'+id+'/appinfo.json'));
const field = name => control.match(new RegExp('^'+name+': ([^\\r\\n]+)','m'))?.[1];
if (field('Package') !== id || field('Version') !== version || app.id !== id ||
    app.version !== version || app.title !== 'Open WebOS Plus' || app.type !== 'web' ||
    !Number.isSafeInteger(+field('Installed-Size')) || +field('Installed-Size') <= 0) {
  throw Error('Metadados do IPK divergentes');
}
console.log(field('Installed-Size'));
