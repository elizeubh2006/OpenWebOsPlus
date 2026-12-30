const { createHash } = require('node:crypto');
const id = 'io.github.elizeubh2006.openwebosplus';
const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);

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
    if (typeof data !== 'string') return;
    let message;
    try { message = JSON.parse(data); } catch { return; }
    if (!isObject(message)) return;
    const {id, result, error, method, params:p} = message;
    if (Object.hasOwn(message, 'id')) {
      if (!Number.isSafeInteger(id) || id <= 0 || !pending.has(id)) return;
      const callback = pending.get(id);
      if (typeof callback !== 'function' || method !== undefined) return;
      if (isObject(result) && error === undefined) callback(result);
      else if (result === undefined && isObject(error) && Number.isInteger(error.code)
          && typeof error.message === 'string') callback(null);
      return;
    }
    if (typeof method !== 'string' || !isObject(p)) return;
    if (method === 'Runtime.exceptionThrown') events.exceptions++;
    if (method === 'Runtime.consoleAPICalled' || method === 'Log.entryAdded') {
      const entry = method === 'Log.entryAdded' ? p.entry : null;
      const level = method === 'Log.entryAdded' ? entry?.level : p.type;
      if (typeof level !== 'string') return;
      const text = typeof entry?.text === 'string' ? entry.text : '';
      if (level === 'error') events.consoleErrors++;
      if (['warning','warn'].includes(level)) events.warnings++;
      if (text.includes('net::ERR_CERT_INVALID')) events.certificateErrors++;
      if (text.includes('Fetch API cannot load file:')) events.fileFetchErrors++;
    }
    if (method === 'Network.loadingFailed' && !p.canceled) events.networkFailures++;
    if (method === 'Network.responseReceived' && Number.isInteger(p.response?.status)
        && p.response.status >= 400) events.httpErrors++;
  };
  function call(method, params={}) {
    return new Promise((resolve,reject) => {
      const id = ++seq;
      const timer = setTimeout(() => {pending.delete(id);reject(Error('Tempo esgotado no inspetor'))},5000);
      pending.set(id, r => {
        clearTimeout(timer);
        pending.delete(id);
        if (r === null) reject(Error('Falha na operação do inspetor'));
        else resolve(r);
      });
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
