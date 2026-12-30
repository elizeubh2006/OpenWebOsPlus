'use strict';
const $ = id => document.getElementById(id);
const nav = Array.from(document.querySelectorAll('nav button'));
const output = document.querySelector('textarea');
const panel = $('panel');
function tick(){
  const now = new Date();
  $('clock').textContent = now.toTimeString().slice(0,5);
  $('date').textContent = now.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'});
}
tick();
setInterval(tick,10000);
let prefs = {};
try { prefs = JSON.parse(localStorage.getItem('open-webos-plus.v1')) || {}; } catch(e) {}
let revision = 0;
async function json(url){
  const controller = new AbortController();
  const timer = setTimeout(()=>controller.abort(),10000);
  try {
    const response = await fetch(url,{signal:controller.signal,credentials:'omit'});
    if(!response.ok) throw Error();
    return await response.json();
  } finally {clearTimeout(timer);}
}
async function weather(){
  const current = ++revision;
  $('city').textContent = 'Clima local';
  $('weather').textContent = prefs.place ? 'Consultando…' : 'Escolha a cidade em Configurar';
  if(!prefs.place) return;
  try{
    const geo = await json('https://geocoding-api.open-meteo.com/v1/search?count=1&language=pt&name='+encodeURIComponent(prefs.place));
    if(current!==revision) return;
    const city = geo.results && geo.results[0];
    if(!city){ $('weather').textContent='Cidade não encontrada'; return; }
    $('city').textContent = [city.name,city.admin1,city.country_code].filter(Boolean).join(' · ');
    const data = await json('https://api.open-meteo.com/v1/forecast?current=temperature_2m&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1&latitude='+Number(city.latitude)+'&longitude='+Number(city.longitude));
    if(current!==revision) return;
    const temps=[data.current.temperature_2m,data.daily.temperature_2m_min[0],data.daily.temperature_2m_max[0]];
    if(!temps.every(Number.isFinite)) throw Error();
    const t=temps.map(Math.round);
    $('weather').textContent=t[0]+' °C  ·  Hoje '+t[1]+'° a '+t[2]+'°';
  }catch(e){ if(current===revision) $('weather').textContent='Clima indisponível no momento'; }
}
weather();
setInterval(weather,1800000);
function preview(){
  const source = $('source').value;
  output.hidden = !source;
  output.value = !source ? '' : `alias: Open WebOS Plus - início
triggers:
  - trigger: state
    entity_id: media_player.sua_tv
    to: "on"
actions:
  - action: media_player.select_source
    target:
      entity_id: media_player.sua_tv
    data:
      source: "${source}"`;
}
$('source').onchange=preview;
$('settings').onclick=()=>{
  $('place').value=prefs.place||'';
  $('source').value=prefs.source||'';
  panel.hidden=false;
  document.querySelector('main').hidden=true;
  preview();
  $('place').focus();
};
function closePanel(){
  panel.hidden=true;
  document.querySelector('main').hidden=false;
  $('settings').focus();
}
$('cancel').onclick=closePanel;
document.querySelector('form').onsubmit=e=>{
  e.preventDefault();
  prefs={place:$('place').value.trim(),source:$('source').value};
  try{
    localStorage.setItem('open-webos-plus.v1',JSON.stringify(prefs));
    $('tip').textContent=prefs.source?'Reabra Configurar para copiar o YAML. A ativação é manual no Home Assistant.':'Preferências salvas neste navegador.';
  }catch(err){$('tip').textContent='Preferências válidas somente nesta sessão.';}
  closePanel();
  weather();
};
nav.forEach((button,i)=>button.onclick=()=>{
  $('tip').textContent=i===2?'No controle, pressione Home e escolha LG Content Store para instalar aplicativos.':
    'Abra '+button.textContent+' pelo menu Home da LG. Com o app aberto, segure '+(i+1)+' no controle numérico e confirme o atalho, se disponível.';
});
document.addEventListener('keydown',e=>{
  if(!panel.hidden && (e.key==='Escape'||e.keyCode===461)){e.preventDefault();closePanel();return;}
  const keys=['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'];
  if(keys.indexOf(e.key)<0) return;
  if(!panel.hidden && (e.target.tagName==='TEXTAREA'||(e.target.tagName==='INPUT'&&[keys[0],keys[2]].includes(e.key))||e.target.tagName==='SELECT'&&[keys[1],keys[3]].includes(e.key)))return;
  const items=panel.hidden?[...nav,$('settings')]:Array.from(panel.querySelectorAll('input,select,button,textarea:not([hidden])'));
  const step=keys.indexOf(e.key)<2?-1:1;
  e.preventDefault();
  items[(items.indexOf(document.activeElement)+step+items.length)%items.length].focus();
});
nav[0].focus();
