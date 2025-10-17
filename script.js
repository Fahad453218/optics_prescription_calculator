function fmt(val){
  if(val===''||val===null||val===undefined||isNaN(val))return(0).toFixed(2);
  const n=Number(val);
  return(n>0?'+':'')+n.toFixed(2);
}

const rSph=document.getElementById('rSph');
const rCyl=document.getElementById('rCyl');
const rAxis=document.getElementById('rAxis');
const lSph=document.getElementById('lSph');
const lCyl=document.getElementById('lCyl');
const lAxis=document.getElementById('lAxis');
const addEl=document.getElementById('add');
const odDistance=document.getElementById('odDistance');
const odNear=document.getElementById('odNear');
const osDistance=document.getElementById('osDistance');
const osNear=document.getElementById('osNear');
const timeStamp=document.getElementById('timeStamp');
const calcBtn=document.getElementById('calcBtn');
const clearAllBtn=document.getElementById('clearAll');
const printBtn=document.getElementById('printBtn');
const saveFileBtn=document.getElementById('saveRecordBtn');
const saveHistBtn=document.getElementById('saveHistBtn');
const historyBox=document.getElementById('history');
const exportHistBtn=document.getElementById('exportHistBtn');
const clearHistoryBtn=document.getElementById('clearHistoryBtn');
const patientNameInput=document.getElementById('patientName');
const themeBtn=document.getElementById('themeBtn');
const HISTORY_KEY='optics_pro_history_v1';

function getInputs(){
  const vals={
    patient:(patientNameInput.value||'').trim(),
    rSph:parseFloat(rSph.value)||0,
    rCyl:parseFloat(rCyl.value)||0,
    rAxis:(rAxis.value||'-'),
    lSph:parseFloat(lSph.value)||0,
    lCyl:parseFloat(lCyl.value)||0,
    lAxis:(lAxis.value||'-'),
    add:parseFloat(addEl.value)||0,
    ts:new Date().toISOString()
  };
  vals.rNear=Number((vals.rSph+vals.add).toFixed(2));
  vals.lNear=Number((vals.lSph+vals.add).toFixed(2));
  return vals;
}

function renderResult(){
  const v=getInputs();
  odDistance.textContent=`Right (Distance): ${fmt(v.rSph)} SPH   ${fmt(v.rCyl)} CYL   Axis ${v.rAxis}°`;
  odNear.textContent=`Right (Near):     ${fmt(v.rNear)} SPH   ${fmt(v.rCyl)} CYL   Axis ${v.rAxis}°`;
  osDistance.textContent=`Left (Distance):  ${fmt(v.lSph)} SPH   ${fmt(v.lCyl)} CYL   Axis ${v.lAxis}°`;
  osNear.textContent=`Left (Near):      ${fmt(v.lNear)} SPH   ${fmt(v.lCyl)} CYL   Axis ${v.lAxis}°`;
  timeStamp.textContent=(new Date()).toLocaleString();
}

[rSph,rCyl,rAxis,lSph,lCyl,lAxis,addEl,patientNameInput].forEach(el=>{
  el.addEventListener('input',()=>{renderResult();saveTempToSession();});
});
renderResult();
calcBtn.addEventListener('click',()=>{renderResult();alert('Calculation updated — check right panel.')});
clearAllBtn.addEventListener('click',()=>{if(!confirm('Clear all fields?'))return;[rSph,rCyl,rAxis,lSph,lCyl,lAxis,addEl,patientNameInput].forEach(i=>i.value='');renderResult();});
printBtn.addEventListener('click',()=>{window.print()});

saveFileBtn.addEventListener('click',()=>{
  const v=getInputs();
  const filename=(v.patient?v.patient+' - ':'')+'prescription.txt';
  const content=formatPrescriptionText(v);
  downloadText(filename,content);
});

function formatPrescriptionText(v){
  return[
    '---- Optics Pro Prescription ----',
    `Patient: ${v.patient||'—'}`,
    `Date: ${new Date(v.ts).toLocaleString()}`,
    '',
    'Right Eye (OD):',
    `  Distance: ${fmt(v.rSph)} SPH   ${fmt(v.rCyl)} CYL   Axis ${v.rAxis}°`,
    `  Near:     ${fmt(v.rNear)} SPH   ${fmt(v.rCyl)} CYL   Axis ${v.rAxis}°`,
    '',
    'Left Eye (OS):',
    `  Distance: ${fmt(v.lSph)} SPH   ${fmt(v.lCyl)} CYL   Axis ${v.lAxis}°`,
    `  Near:     ${fmt(v.lNear)} SPH   ${fmt(v.lCyl)} CYL   Axis ${v.lAxis}°`,
    '',
    `Add: ${fmt(v.add)} D`,
    '---------------------------------'
  ].join('\n');
}

function downloadText(filename,text){
  const blob=new Blob([text],{type:'text/plain'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;a.download=filename;
  document.body.appendChild(a);a.click();
  document.body.removeChild(a);URL.revokeObjectURL(url);
}

function loadHistory(){const raw=localStorage.getItem(HISTORY_KEY);try{return raw?JSON.parse(raw):[]}catch(e){return[];}}
function saveHistory(list){localStorage.setItem(HISTORY_KEY,JSON.stringify(list));}
function renderHistory(){
  const list=loadHistory();
  historyBox.innerHTML='';
  if(list.length===0){historyBox.innerHTML='<div class="meta">No saved sessions yet.</div>';return;}
  list.slice().reverse().forEach(item=>{
    const el=document.createElement('div');
    el.className='history-item';
    el.innerHTML=`<div style="font-weight:700">${item.patient||'—'} <span style="font-weight:500;color:var(--muted);font-size:0.82rem">(${new Date(item.ts).toLocaleString()})</span></div>
      <div class="meta">${fmt(item.rSph)} / ${fmt(item.rCyl)} AX ${item.rAxis}° → ${fmt(item.rNear)} | ${fmt(item.lSph)} / ${fmt(item.lCyl)} AX ${item.lAxis}° → ${fmt(item.lNear)}</div>`;
    el.addEventListener('click',()=>{
      patientNameInput.value=item.patient||'';
      rSph.value=item.rSph;rCyl.value=item.rCyl;rAxis.value=item.rAxis;
      lSph.value=item.lSph;lCyl.value=item.lCyl;lAxis.value=item.lAxis;
      addEl.value=item.add;
      renderResult();
      window.scrollTo({top:0,behavior:'smooth'});
    });
    historyBox.appendChild(el);
  });
}

saveHistBtn.addEventListener('click',()=>{
  const v=getInputs();const list=loadHistory();list.push(v);saveHistory(list);renderHistory();alert('Session saved to history.');
});
exportHistBtn.addEventListener('click',()=>{
  const list=loadHistory();
  if(list.length===0){alert('No history to export.');return;}
  const content=list.map(it=>formatPrescriptionText(it)).join('\n\n');
  downloadText('optics_history.txt',content);
});
clearHistoryBtn.addEventListener('click',()=>{
  if(!confirm('Clear all saved history?'))return;
  localStorage.removeItem(HISTORY_KEY);
  renderHistory();
});

function saveTempToSession(){const v=getInputs();sessionStorage.setItem('optics_pro_temp',JSON.stringify(v));}
function loadTempFromSession(){
  const raw=sessionStorage.getItem('optics_pro_temp');if(!raw)return;
  try{const v=JSON.parse(raw);
    patientNameInput.value=v.patient||'';
    rSph.value=v.rSph||'';
    rCyl.value=v.rCyl||'';
    rAxis.value=v.rAxis||'';
    lSph.value=v.lSph||'';
    lCyl.value=v.lCyl||'';
    lAxis.value=v.lAxis||'';
    addEl.value=v.add||'';
  }catch(e){}
}

const root=document.body;
function setTheme(t){root.setAttribute('data-theme',t);localStorage.setItem('optics_theme',t);}
themeBtn.addEventListener('click',()=>{
  const cur=root.getAttribute('data-theme')==='dark'?'light':'dark';
  setTheme(cur);
});
(function init(){
  const savedTheme=localStorage.getItem('optics_theme')||'light';
  setTheme(savedTheme);
  loadTempFromSession();
  renderResult();
  renderHistory();
})();
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();saveFileBtn.click();}
});
