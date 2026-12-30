const { createHash } = require('node:crypto');
const id = 'io.github.elizeubh2006.openwebosplus';

async function connect(port) {
  const origin = 'http://127.0.0.1:' + Number(port);
  const pages = await (await fetch(origin + '/json', {signal: AbortSignal.timeout(5000)})).json();
  const page = pages.find(p => p.type === 'page' && p.url.includes('/' + id + '/'));
  if (!page) throw Error('Pagina do Launcher ausente');
  const url = new URL(page.webSocketDebuggerUrl);
  const ws = new WebSocket(origin.replace('http:', 'ws:') + url.pathname);
  let seq = 0;
  const pending = new Map();
  const events = {exceptions:0, consoleErrors:0, warnings:0, networkFailures:0, httpErrors:0, fileFetchErrors:0,certificateErrors:0};
  ws.onmessage = ({data}) => {
    const {id, result, method, params:p} = JSON.parse(data);
    if (id) return pending.get(id)?.(result);
    if (method === 'Runtime.exceptionThrown') events.exceptions++;
    if (method === 'Runtime.consoleAPICalled' || method === 'Log.entryAdded') {
      const level = p.entry?.level || p.type;
      if (level === 'error') events.consoleErrors++;
      if (['warning','warn'].includes(level)) events.warnings++;
      if (p.entry?.text?.includes('net::ERR_CERT_INVALID')) events.certificateErrors++;
      if (p.entry?.text?.includes('Fetch API cannot load file:')) events.fileFetchErrors++;
    }
    if (method === 'Network.loadingFailed' && !p.canceled) events.networkFailures++;
    if (method === 'Network.responseReceived' && p.response.status >= 400) events.httpErrors++;
  };
  function call(method, params={}) {
    return new Promise((resolve,reject) => {
      const id = ++seq;
      const timer = setTimeout(() => {pending.delete(id);reject(Error('Tempo esgotado no inspetor'))},5000);
      pending.set(id, r => {clearTimeout(timer);pending.delete(id);resolve(r)});
      ws.send(JSON.stringify({id,method,params}));
    });
  }
  await new Promise((resolve,reject) => {
    const t = setTimeout(()=>reject(Error('Inspetor indisponivel')),5000);
    ws.onopen = () => {clearTimeout(t); resolve()};
    ws.onerror = () => {clearTimeout(t); reject(Error('Inspetor desconectado'))};
  });
  for (const domain of ['Runtime','Log','Network']) await call(domain+'.enable');
  return {
    close:()=>ws.close(),
    async sample() {
      const start = Date.now();
      const r = await call('Runtime.evaluate',{returnByValue:true,expression: `(function(){
        return {ready:document.readyState, visible:!document.hidden, nodes:document.querySelectorAll('*').length,
          chrome:(navigator.userAgent.match(/Chrome\\/[0-9.]+/)||[])[0],
          images:document.images.length,
          resources:performance.getEntriesByType('resource').length,
          brokenImages:Array.from(document.images).filter(i=>i.src && i.complete && !i.naturalWidth).length,
          config:localStorage.getItem('openwebosplus.config.v1')};
      })()`});
      const v = r?.result?.value;
      if (!v) throw Error('Sem resposta do Launcher');
      const {config,...status} = v;
      const latencyMs = Date.now()-start;
      const heap = await call('Runtime.getHeapUsage');
      return {status:{...status,latencyMs,heapBytes:heap?.usedSize,hasConfig:config!==null,...events},
        fingerprint:config===null ? null : createHash('sha256').update(config).digest('hex')};
    }
  };
}
module.exports = {connect};
