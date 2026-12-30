// Everything in this public workspace is fixed fictional sample material. No name,
// birth-date, contact or other free-text entry is accepted or retained.
export const publicDemo=true;
export const storageKey='staffprofiler.actualPublicReview.v1';
export const COMPANIES=Object.freeze(['Harbor Studio (example)','Oak Workshop (example)','River Projects (example)']);
export const PEOPLE=Object.freeze(['Sam Example','Riley Example','Jordan Example','Casey Example']);
export const OBSERVATIONS=Object.freeze(['No note yet.','Sample note: project tasks were reviewed together.','Sample note: a clearer handoff was requested.','Sample note: follow-up was agreed at the team meeting.']);
export const SAMPLE_PERSON=Object.freeze({id:'fictional-reading',FullName:'Taylor Rowan Example',CalledName:'Taylor Example',txtBirthdate:'01-02-1970',demo:true});
const validId=v=>typeof v==='string'&&/^[a-zA-Z0-9-]{1,60}$/.test(v);
export function fresh(){return {clients:[],staff:[],applicants:[],jobs:[],users:[],account:{Display:'Sample workspace'},activeClient:'root'};}
export function cleanWorkspace(raw){
 const d=fresh();
 for(const r of (Array.isArray(raw?.clients)?raw.clients:[]).slice(0,12)){
  if(validId(r?.id)&&COMPANIES.includes(r.Client)&&r.id!=='root'&&!d.clients.some(x=>x.id===r.id))d.clients.push({id:r.id,Client:r.Client,parent:'root',IsActive:r.IsActive!==false});
 }
 for(const r of (Array.isArray(raw?.staff)?raw.staff:[]).slice(0,24)){
  if(validId(r?.id)&&PEOPLE.includes(r.FullName)&&d.clients.some(x=>x.id===r.client)&&!d.staff.some(x=>x.id===r.id&&x.client===r.client))d.staff.push({id:r.id,client:r.client,FullName:r.FullName,CalledName:r.FullName,Notes:OBSERVATIONS.includes(r.Notes)?r.Notes:OBSERVATIONS[0],IsActive:r.IsActive!==false,demo:true});
 }
 if(d.clients.some(r=>r.id===raw?.activeClient))d.activeClient=raw.activeClient;
 return d;
}
export function loadWorkspace(){let raw;try{raw=JSON.parse(localStorage.getItem(storageKey)||'null')}catch{}return cleanWorkspace(raw);}
export const safeWorkspace=db=>cleanWorkspace(db);
export function publicFields(group,fields){
 if(group==='clients'&&COMPANIES.includes(fields.Client))return {Client:fields.Client,IsActive:fields.IsActive!==false};
 if(group==='staff'&&PEOPLE.includes(fields.FullName)&&OBSERVATIONS.includes(fields.Notes))return {FullName:fields.FullName,CalledName:fields.FullName,Notes:fields.Notes,IsActive:fields.IsActive!==false,demo:true};
 return null;
}
export const publicRoute=(group,id)=>(['dashboard','clients','staff','sample-reports'].includes(group)&&(!id||['clients','staff'].includes(group)))||(group==='sample-comparison'&&id==='results');
function selectField(form,id,name,title,options,value){
 const prior=form.querySelector('#'+id),label=form.querySelector('label[for="'+id+'"]');
 if(!prior||!label)return;
 const select=document.createElement('select');select.id=id;select.name=name;select.className='form-select form-control';select.required=true;
 for(const item of options){const option=document.createElement('option');option.value=item;option.textContent=item;select.append(option)}
 select.value=options.includes(value)?value:options[0];
 label.textContent=title;prior.replaceWith(select);
}
export function makePublicForm(root,group,record){
 const form=root.querySelector('form');if(!form)return;
 form.insertAdjacentHTML('afterbegin','<p class="info-banner">Fictional example only. Choose a sample; do not enter real company or employee details.</p>');
 const keep=group==='clients'?['txtClient','chkIsActive']:['txtFullName','txtNotes','chkIsActive'];
 for(const para of form.querySelectorAll('p:not(.info-banner)'))para.remove();
 for(const field of [...form.querySelectorAll('input,textarea,select')]){
  if(keep.includes(field.id))continue;
  const label=form.querySelector('label[for="'+field.id+'"]');const parent=field.closest('.mb-3');
  if(parent&&parent.contains(label)){parent.remove();continue}
  label?.remove();field.remove();
 }
 if(group==='clients')selectField(form,'txtClient','Client','Sample company name',COMPANIES,record?.Client);
 else{
  selectField(form,'txtFullName','FullName','Sample team member',PEOPLE,record?.FullName);
  selectField(form,'txtNotes','Notes','Example note',OBSERVATIONS,record?.Notes);
  if(!form.querySelector('#chkIsActive'))form.insertAdjacentHTML('beforeend','<label class="form-label"><input id="chkIsActive" name="IsActive" type="checkbox" checked> Active sample team member</label>');
 }
}
