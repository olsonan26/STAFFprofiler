// Everything in this public workspace is fixed fictional sample material. No name,
// birth-date, contact or other free-text entry is accepted or retained.
export const publicDemo=true;
export const storageKey='staffprofiler.actualPublicReview.v1';
export const COMPANIES=Object.freeze(['Harbor Studio (example)','Oak Workshop (example)','River Projects (example)']);
export const PEOPLE=Object.freeze(['Sam Example','Riley Example','Jordan Example','Casey Example']);
export const OBSERVATIONS=Object.freeze(['No note yet.','Sample note: project tasks were reviewed together.','Sample note: a clearer handoff was requested.','Sample note: follow-up was agreed at the team meeting.']);
export const SAMPLE_PERSON=Object.freeze({id:'fictional-reading',FullName:'Taylor Rowan Example',CalledName:'Taylor Example',txtBirthdate:'01-02-1970',demo:true});
// Optional local labels are for a company display name or a role/fictional alias,
 // never contact details, birth dates or employee identification fields.
const validLabel=v=>typeof v==='string'&&v.trim().length>=2&&v.trim().length<=64&&/^[\p{L}\p{N} .,'&()/_-]+$/u.test(v.trim())&&!/\d{7,}/.test(v);
const custom=v=>validLabel(v)&&v.trim()!=='__custom'?v.trim():null;
const validId=v=>typeof v==='string'&&/^[a-zA-Z0-9-]{1,60}$/.test(v);
export function fresh(){return {clients:[],staff:[],applicants:[],jobs:[],users:[],account:{Display:'Sample workspace'},activeClient:'root'};}
export function cleanWorkspace(raw){
 const d=fresh();
 for(const r of (Array.isArray(raw?.clients)?raw.clients:[]).slice(0,12)){
  if(validId(r?.id)&&custom(r.Client)&&r.id!=='root'&&!d.clients.some(x=>x.id===r.id))d.clients.push({id:r.id,Client:custom(r.Client),parent:'root',IsActive:r.IsActive!==false});
 }
 for(const r of (Array.isArray(raw?.staff)?raw.staff:[]).slice(0,24)){
  if(validId(r?.id)&&custom(r.FullName)&&d.clients.some(x=>x.id===r.client)&&!d.staff.some(x=>x.id===r.id&&x.client===r.client))d.staff.push({id:r.id,client:r.client,FullName:custom(r.FullName),CalledName:custom(r.FullName),Notes:OBSERVATIONS.includes(r.Notes)?r.Notes:OBSERVATIONS[0],IsActive:r.IsActive!==false,demo:true});
 }
 if(d.clients.some(r=>r.id===raw?.activeClient))d.activeClient=raw.activeClient;
 return d;
}
export function loadWorkspace(){let raw;try{raw=JSON.parse(localStorage.getItem(storageKey)||'null')}catch{}return cleanWorkspace(raw);}
export const safeWorkspace=db=>cleanWorkspace(db);
export function publicFields(group,fields){
 if(group==='clients'){const value=fields.Client==='__custom'?custom(fields.CustomLabel):COMPANIES.includes(fields.Client)?fields.Client:null;return value?{Client:value,IsActive:fields.IsActive!==false}:null;}
 if(group==='staff'&&OBSERVATIONS.includes(fields.Notes)){const value=fields.FullName==='__custom'?custom(fields.CustomLabel):PEOPLE.includes(fields.FullName)?fields.FullName:null;return value?{FullName:value,CalledName:value,Notes:fields.Notes,IsActive:fields.IsActive!==false,demo:true}:null;}
 return null;
}
export const publicRoute=(group,id)=>(['dashboard','clients','staff','sample-reports','practice-tools'].includes(group)&&(!id||['clients','staff'].includes(group)))||(group==='sample-comparison'&&id==='results');
function selectField(form,id,name,title,options,value){
 const prior=form.querySelector('#'+id),label=form.querySelector('label[for="'+id+'"]');
 if(!prior||!label)return;
 const select=document.createElement('select');select.id=id;select.name=name;select.className='form-select form-control';select.required=true;
 for(const item of options){const option=document.createElement('option');option.value=item;option.textContent=item;select.append(option)}
 select.value=options.includes(value)?value:options[0];
 label.textContent=title;prior.replaceWith(select);
}
function customLabel(form,id,current,options,title){
 const select=form.querySelector('#'+id);if(!select)return;
 const customChoice=select.querySelector('option[value="__custom"]');
 customChoice.textContent=id==='txtClient'?'Enter my company name':'Enter a role label or fictional alias';
 const exampleOptions=document.createElement('optgroup');exampleOptions.label=id==='txtClient'?'Use an example company':'Use an example team member';
 for(const option of [...select.options])if(option!==customChoice)exampleOptions.append(option);
 select.append(exampleOptions);
 const row=document.createElement('div');row.className='mb-3';row.innerHTML='<label class="form-label" for="custom-record-label"></label><input id="custom-record-label" name="CustomLabel" class="form-control" type="text" maxlength="64" autocomplete="off">';
 row.querySelector('label').textContent=title;const field=row.querySelector('input');
 if(current&&!options.includes(current)){select.value='__custom';field.value=current;}
 (select.closest('.mb-3')||select).insertAdjacentElement('afterend',row);
 const toggle=()=>{const show=select.value==='__custom';row.hidden=!show;field.disabled=!show;field.required=show;};
 select.addEventListener('change',toggle);toggle();
}
export function makePublicForm(root,group,record){
 const form=root.querySelector('form');if(!form)return;
 const submit=form.querySelector('button[type=submit]');if(submit)submit.textContent=group==='clients'?'Save company and open team':'Save team member';
 for(const cancel of form.querySelectorAll('button[type=button].btn-secondary')){cancel.classList.remove('btn-secondary');cancel.classList.add('btn-outline-secondary');}
 const active=form.querySelector('#chkIsActive');if(active&&!record)active.checked=true;
 const keep=group==='clients'?['txtClient','chkIsActive']:['txtFullName','txtNotes','chkIsActive'];
 for(const para of form.querySelectorAll('p:not(.info-banner)'))para.remove();
 for(const field of [...form.querySelectorAll('input,textarea,select')]){
  if(keep.includes(field.id))continue;
  const label=form.querySelector('label[for="'+field.id+'"]');const parent=field.closest('.mb-3');
  if(parent&&parent.contains(label)){parent.remove();continue}
  label?.remove();field.remove();
 }
 if(group==='clients'){selectField(form,'txtClient','Client','Company name',['__custom',...COMPANIES],record?.Client);customLabel(form,'txtClient',record?.Client,COMPANIES,'Enter company display name');}
 else{
  selectField(form,'txtFullName','FullName','Team member',['__custom',...PEOPLE],record?.FullName);customLabel(form,'txtFullName',record?.FullName,PEOPLE,'Role label or fictional alias (no employee names)');
  selectField(form,'txtNotes','Notes','Example note',OBSERVATIONS,record?.Notes);
  if(!form.querySelector('#chkIsActive'))form.insertAdjacentHTML('beforeend','<label class="form-label"><input id="chkIsActive" name="IsActive" type="checkbox" checked> Active sample team member</label>');
 }
}

// Separate owner-only practice database. Every accepted value is a fixed
// fictional choice; this storage never receives the ordinary Team records.
export const practiceKey='staffprofiler.ownerPracticeReview.v1';
const practiceCompanies=['Harbor Practice (example)','Oak Practice (example)','River Practice (example)','Sample child company'];
const practicePeople=[
 ['Avery Quinn Example','Avery Example','01-02-1970'],
 ['Morgan Lee Example','Morgan Example','17-04-1981'],
 ['Robin Sage Example','Robin Example','22-09-1990'],
 ['Jordan Vale Example','Jordan Example','05-06-1988'],
 ['Casey Reed Example','Casey Example','11-03-1995'],
 ['Riley North Example','Riley Example','08-11-1984']
];
const practiceJobs=['Fictional group comparison','Fictional applicant example','Fictional practice group','Fictional project group'];
const choices={
 Client:practiceCompanies,Contact:['Demo Contact','Sample Contact'],Email:['sample@example.test','practice@example.test'],
 FullName:practicePeople.map(x=>x[0]),CalledName:practicePeople.map(x=>x[1]),txtBirthdate:practicePeople.map(x=>x[2]),
 Remote:['Not specified','Example remote role'],Notes:['No note yet.','Fictional sample note','Sample note: project tasks were reviewed together.','Sample note: a clearer handoff was requested.'],
 CountryLocation:['Fictional location','Example office'],
 Job:practiceJobs,Description:['Fictional group for learning the original report and comparison workflow.','Fictional practice group for reviewing the app.'],
 JobContact:['Demo Contact','Sample Contact'],JobPhone:['000 000 0000'],JobEmail:['sample@example.test','practice@example.test'],
 JobReference:['EXAMPLE-1','EXAMPLE-2'],JobQualification:['Fictional sample details','Not specified'],JobTags:['Fictional sample duties','Not specified'],
 Display:['Sample Administrator','Demo User','Practice Owner'],UserName:['sample-admin','sample-user','practice-owner'],
 txtDateFrom:['01-01-2025','01-01-2026'],txtDateTo:['31-12-2030','31-12-2029'],txtDateLapse:['31-12-2030','31-12-2029'],
 Phone:['000 000 0000'],Address:['Fictional address (example)'],Postal:['Example postal address'],
 ServiceFee:['0','10'],ApplicantLimit:['0','5','10'],JobCost:['0','5'],ShuffleCost:['0','5']
};
const exampleOptionLabels=new Set();
export function registerPracticeOptions(templates){
 if(typeof document==='undefined')return;
 for(const key of ['user-reports','user-datafiles','user-abilities']){
  const template=document.createElement('template');template.innerHTML=templates[key]||'';
  for(const item of template.content.querySelectorAll('.p4-applicant-item .btn'))exampleOptionLabels.add(item.textContent.trim());
 }
}
const allowed=(k,v)=>choices[k]?.includes(String(v));
const allowedJob=v=>typeof v==='string'&&practiceJobs.some(name=>v.startsWith(name)&&/^( \(copy\)){0,6}$/.test(v.slice(name.length)));
const localId=(v)=>validId(v)&&v!=='root';
const booleanKeys=new Set(['IsActive','IsCompany','IsLocked','WelcomeEmailSent','ShowTimelineCalculations']);
const selectionKeys=new Set(['user-reports','user-datafiles','user-abilities','user-fees','job-selection','job-selection-ids']);
const fieldGroups={
 clients:['Client','Contact','Email','IsActive'],
 staff:['FullName','CalledName','txtBirthdate','Remote','Notes','CountryLocation','IsActive','IsCompany'],
 applicants:['FullName','CalledName','txtBirthdate','Remote','Notes','CountryLocation','IsActive','IsCompany'],
 jobs:['Job','Description','JobContact','JobPhone','JobEmail','JobReference','JobQualification','JobTags','Notes','StaffID','ReferencePersonID','mode','CompatibilitySort','job-selection','job-selection-ids','IsActive'],
 users:['Display','UserName','Email','txtDateFrom','txtDateTo','txtDateLapse','Phone','Address','Postal','IsActive','IsLocked','WelcomeEmailSent','ServiceFee','ApplicantLimit','JobCost','ShuffleCost','user-reports','user-datafiles','user-abilities','user-fees'],
 account:['Display','Email','Phone','Address','Postal','ShowTimelineCalculations']
};
export function practiceFields(group,fields){
 const out={};
 for(const k of (fieldGroups[group]||[])){
  const v=fields?.[k];if(v===undefined)continue;
  if(booleanKeys.has(k)){out[k]=v===true;continue}
  if(k==='Job'&&allowedJob(v)){out[k]=v;continue}
  if(k==='mode'&&['regular','shuffle'].includes(v)){out[k]=v;continue}
  if(k==='CompatibilitySort'&&['whole','called','overall','positive','negative','alphabetical'].includes(v)){out[k]=v;continue}
  if(['StaffID','ReferencePersonID'].includes(k)&&localId(v)){out[k]=v;continue}
  if(selectionKeys.has(k)&&Array.isArray(v)){
   out[k]=v.filter(item=>k==='job-selection-ids'?localId(item):k==='job-selection'?choices.CalledName.includes(item)||choices.FullName.includes(item):exampleOptionLabels.has(item)).slice(0,200);continue;
  }
  if(allowed(k,v))out[k]=String(v);
 }
 if(['staff','applicants'].includes(group)&&out.FullName&&out.CalledName&&out.txtBirthdate)out.demo=true;
 if(group==='jobs')out.demoChart=true;
 return out;
}
function person(i,group='staff'){
 const [FullName,CalledName,txtBirthdate]=practicePeople[i];
 return {id:'practice-'+group+'-'+i,client:'practice-company',FullName,CalledName,txtBirthdate,Notes:'Fictional sample note',CountryLocation:'Fictional location',IsActive:true,demo:true};
}
export function freshPractice(){
 const staff=[person(0),person(1),person(2)],applicants=[person(3,'applicant'),person(4,'applicant')];
 const common={client:'practice-company',Description:choices.Description[0],JobContact:'Demo Contact',JobPhone:'000 000 0000',JobEmail:'sample@example.test',StaffID:staff[0].id,ReferencePersonID:staff[0].id,IsActive:true,demoChart:true};
 const shuffle={...common,id:'practice-group',Job:practiceJobs[0],mode:'shuffle','job-selection-ids':staff.map(x=>x.id),'job-selection':staff.map(x=>x.CalledName),CompatibilitySort:'whole'};
 const regular={...common,id:'practice-applicants',Job:practiceJobs[1],mode:'regular','job-selection-ids':applicants.map(x=>x.id),'job-selection':applicants.map(x=>x.CalledName),CompatibilitySort:'whole'};
 return {clients:[{id:'practice-company',Client:practiceCompanies[0],parent:'root',Contact:'Demo Contact',Email:'sample@example.test',IsActive:true},{id:'practice-child',Client:practiceCompanies[3],parent:'practice-company',IsActive:true}],staff,applicants,jobs:[shuffle,regular],users:[{id:'practice-user',client:'practice-company',Display:'Demo User',UserName:'sample-user',Email:'sample@example.test',txtDateFrom:'01-01-2026',txtDateTo:'31-12-2030',IsActive:true}],account:{Display:'Practice Owner',Email:'practice@example.test',Phone:'000 000 0000',Address:'Fictional address (example)',Postal:'Example postal address',ShowTimelineCalculations:false},activeClient:'practice-company'};
}
export function safePracticeWorkspace(raw){
 const out={clients:[],staff:[],applicants:[],jobs:[],users:[],account:{Display:'Practice Owner',...practiceFields('account',raw?.account)},activeClient:'root'};
 for(const r of (Array.isArray(raw?.clients)?raw.clients:[]).slice(0,24)){
  const f=practiceFields('clients',r);if(localId(r?.id)&&f.Client&&!out.clients.some(x=>x.id===r.id))out.clients.push({id:r.id,parent:localId(r.parent)?r.parent:'root',...f});
 }
 for(const r of out.clients)if(r.parent===r.id||r.parent!=='root'&&!out.clients.some(x=>x.id===r.parent))r.parent='root';
 const clientOK=id=>out.clients.some(c=>c.id===id);
 for(const group of ['staff','applicants','jobs','users'])for(const r of (Array.isArray(raw?.[group])?raw[group]:[]).slice(0,60)){
  if(!localId(r?.id)||!clientOK(r.client)||out[group].some(x=>x.id===r.id))continue;
  const f=practiceFields(group,r);
  if(['staff','applicants'].includes(group)&&!(f.FullName&&f.CalledName&&f.txtBirthdate))continue;
  if(group==='users'&&!(f.Display&&f.UserName&&f.Email))continue;
  if(group==='jobs'){
   if(!f.Job||!f.mode)continue;
   const matches=(f.mode==='shuffle'?out.staff:out.applicants).filter(x=>x.client===r.client);
   f['job-selection-ids']=(f['job-selection-ids']||[]).filter(id=>matches.some(x=>x.id===id));
   f['job-selection']=matches.filter(x=>f['job-selection-ids'].includes(x.id)).map(x=>x.CalledName);
   for(const k of ['StaffID','ReferencePersonID'])if(!out.staff.some(x=>x.id===f[k]&&x.client===r.client))delete f[k];
  }
  out[group].push({id:r.id,client:r.client,...f});
 }
 if(clientOK(raw?.activeClient))out.activeClient=raw.activeClient;
 return out;
}
export function loadPracticeWorkspace(){let raw;try{raw=JSON.parse(localStorage.getItem(practiceKey)||'null')}catch{}return safePracticeWorkspace(raw||freshPractice());}
export function makePracticeForm(root,group,record){
 const form=root.querySelector('form');if(!form)return;
 for(const field of [...form.querySelectorAll('input,textarea')]){
  if(field.type==='checkbox'||field.type==='radio'||field.type==='hidden')continue;
  const key=field.name||field.id,label=form.querySelector('label[for="'+field.id+'"]');
  if(field.type==='password'){field.value='';field.disabled=true;continue}
  let options=choices[key];
  if(key==='Job'&&allowedJob(field.value)&&!options.includes(field.value))options=[...options,field.value];
  if(!options){field.value='';field.disabled=true;continue}
  const current=field.value||record?.[key],select=document.createElement('select');select.id=field.id;select.name=key;select.className='form-select form-control';select.required=field.required;
  for(const item of options){const o=document.createElement('option');o.value=item;o.textContent=item;select.append(o)}
  select.value=options.includes(String(current))?String(current):options[0];field.replaceWith(select);
  if(label&&key==='txtBirthdate')label.textContent='Fictional sample birth date';
 }
}
