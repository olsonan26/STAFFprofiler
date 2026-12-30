import {createPersonalCharts} from '../../personal-chart.js';
const person={id:'fixture',FullName:'Amelia Rose Morgan',CalledName:'Amelia Morgan',txtBirthdate:'01-02-1970',demo:true};
const esc=value=>String(value??'').replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const personal=createPersonalCharts({personFor:()=>person,esc,canVerifyTimeline:()=>true,dialog:(title,body)=>{
  document.querySelector('#dialogs').innerHTML=`<div class="modal-backdrop-local"></div><div class="dialog-content dialog-content-lg" role="dialog" aria-modal="true" aria-labelledby="chart-dialog-title"><div class="dialog-body"><h2 id="chart-dialog-title">${title}</h2>${body}</div></div>`;
}});
personal.show(person.id,2026);
document.addEventListener('click',event=>{const target=event.target.closest('[data-chart-action]');if(target)personal.handleClick(target);});
document.addEventListener('input',personal.handleInput);
document.addEventListener('change',personal.handleChange);
