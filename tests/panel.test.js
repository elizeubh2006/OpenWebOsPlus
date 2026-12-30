const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
function setup(fetch){
  const nodes = {};
  const el = id => nodes[id] ||= {hidden:id==='panel',focus(){document.activeElement=this;}};
  const document = {getElementById:el,querySelector:el,querySelectorAll:()=>['YouTube','Netflix','Store'].map(el),addEventListener(k,f){this[k]=f;}};
  const ctx = {document,fetch,AbortController,setTimeout,clearTimeout,setInterval(){},localStorage:{getItem(){return '{"place":"Demo"}';},setItem(){}}};
  vm.runInNewContext(fs.readFileSync('web/app.js','utf8'),ctx);
  return {el,document};
}
test('clima e fonte de início',async()=>{
  const {el}=setup(async url=>({ok:true,json:async()=>url.includes('search')?
    {results:[{name:'Demo',latitude:1,longitude:1}]}:
    {current:{temperature_2m:22},daily:{temperature_2m_min:[18],temperature_2m_max:[25]}}}));
  await new Promise(setImmediate);
  assert.match(el('weather').textContent,/22 °C.*18° a 25°/);
  el('source').value='Netflix';
  el('source').onchange();
  assert.match(el('textarea').value,/source: "Netflix"/);
  el('source').value='';
  el('source').onchange();
  assert.equal(el('textarea').value,'');
});
test('sem rede e controle',async()=>{
  const {el,document}=setup(async()=>{throw Error();});
  await new Promise(setImmediate);
  assert.match(el('weather').textContent,/indisponível/);
  document.keydown({key:'ArrowRight',preventDefault(){}});
  assert.equal(document.activeElement,el('Netflix'));
  el('Store').onclick();
  assert.match(el('tip').textContent,/LG Content Store/);
});
