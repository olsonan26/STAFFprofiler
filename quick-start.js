import {icon} from './icons.js';

// The practice lane is deliberately separate from personnel data and chart
// calculations. All inputs are fixed, fictional choices, not employee records.
const STORAGE_KEY = 'staffprofiler.practiceCheckIn.v1';
const SCENARIOS = [
  {
    id:'handoffs', title:'Handoffs are getting missed.', summary:'Start with clearer responsibilities.',
    observed:['Sam says instructions often arrive after work has started.','Riley says it is unclear who owns the final handoff.'],
    question:'Where does the handoff become unclear, and what would make the next one easier?',
    action:'At the next handoff, agree on the owner, due date, and what “done” looks like.'
  },
  {
    id:'workload', title:'Workload feels uneven.', summary:'Start with a conversation about capacity.',
    observed:['Sam says interruptions keep piling up.','Riley says there is extra capacity on some mornings.'],
    question:'Which tasks or interruptions are taking more time than expected, and what could we share differently?',
    action:'At the next check-in, list the team’s current tasks and agree on one small change to try.'
  },
  {
    id:'meetings', title:'Meetings go in circles.', summary:'Start with a more useful meeting rhythm.',
    observed:['Sam says decisions are often hard to find later.','Riley says it is difficult to tell what happens next.'],
    question:'What could we do at the end of a meeting so everyone knows the decision and next step?',
    action:'Close the next meeting by reading back one decision, its owner, and the next check-in date.'
  }
];
const OWNERS = ['Team lead','Team together','Meeting facilitator'];
const REVISIT_OPTIONS = [3,7,14];
const scenarioById = id => SCENARIOS.find(s => s.id === id);
const isoDate = (days=0) => {const d=new Date(); d.setDate(d.getDate()+days); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const validDate = s => typeof s==='string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s+'T12:00:00'));
const dateLabel = iso => new Date(iso+'T12:00:00').toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'});

function readPlan() {
  try {
    const p=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null');
    return p && scenarioById(p.scenario) && OWNERS.includes(p.owner) &&
      REVISIT_OPTIONS.includes(p.revisitDays) && validDate(p.revisitDate) && validDate(p.savedOn)
      ? p : null;
  } catch { return null; }
}

export function createQuickStart({modal,go,esc}) {
  let activeScenario, previousPlan;
  const frame=(title,step,body)=>`<div class="dialog-content practice-dialog" role="dialog" aria-modal="true" aria-labelledby="practice-title">
    <button class="dialog-close" data-close aria-label="Close practice">${icon('close')}</button><div class="dialog-body">
    <span class="eyebrow practice-kicker">START HERE · ${step}</span><h2 id="practice-title">${title}</h2>${body}</div></div>`;
  const btn=(action,label,id='',extra='btn-primary')=>`<button type="button" class="btn ${extra}" data-work="${action}" ${id?`data-id="${id}"`:''}>${label}</button>`;
  const caveat=`<p class="practice-note">${icon('help')} Fictional example, not a chart reading or a measurement of employee ability, stress, or performance. No birth details needed.</p>`;
  function choose() {
    modal(frame('What would you like to work on?', 'STEP 1 OF 2',
      `<p>Imagine you lead the fictional Harbor Studio team. Pick a situation and get a question you can bring to the next team check-in.</p>
      <div class="practice-options">${SCENARIOS.map(s=>`<button type="button" class="practice-option" data-work="practice-choose" data-id="${s.id}"><span><strong>${s.title}</strong><small>${s.summary}</small></span>${icon('arrow')}</button>`).join('')}</div>${caveat}`));
  }
  function details(id,plan) {
    activeScenario=scenarioById(id);
    if(!activeScenario)return choose();
    previousPlan=plan?.scenario===id?plan:null;
    const owner=previousPlan?.owner||OWNERS[0];
    const revisit=previousPlan?.revisitDays||7;
    modal(frame('Your next check-in', 'STEP 2 OF 2',
      `<p class="practice-badge">Harbor Studio · Fictional example</p>
      <h3>${activeScenario.title}</h3>
      <section class="practice-observed"><h4>What the team has said</h4><ul>${activeScenario.observed.map(t=>`<li>${t}</li>`).join('')}</ul></section>
      <section class="practice-prompt"><span class="eyebrow">ONE QUESTION TO ASK</span><p>${activeScenario.question}</p><small class="practice-prompt-note">Fictional team feedback, not a chart or an employee assessment.</small></section>
      <section class="practice-action"><h4>One small thing to try</h4><p>${activeScenario.action}</p></section>
      <div class="practice-fields">
        <label for="practice-owner">Who owns the follow-up?<select id="practice-owner">${OWNERS.map(x=>`<option${x===owner?' selected':''}>${x}</option>`).join('')}</select></label>
        <label for="practice-revisit">Revisit in<select id="practice-revisit">${REVISIT_OPTIONS.map(x=>`<option value="${x}"${x===revisit?' selected':''}>${x===7?'1 week':x===14?'2 weeks':'3 days'}</option>`).join('')}</select></label>
      </div>
      <p id="practice-error" role="alert" class="practice-error" hidden></p>
      <div class="practice-footer"><div class="practice-buttons">${btn('practice-start','Change situation','','btn-outline-secondary')}${btn('practice-save','Save sample plan '+icon('check'))}</div>
      <small class="practice-privacy">Only these example choices are saved here, in this browser.</small></div>`));
  }
  function save() {
    if(!activeScenario)return;
    const owner=document.getElementById('practice-owner')?.value;
    const revisitDays=Number(document.getElementById('practice-revisit')?.value);
    if(!OWNERS.includes(owner)||!REVISIT_OPTIONS.includes(revisitDays))return;
    // Keep the original date on reopening an unchanged plan; change the date
    // only if a different interval is deliberately chosen.
    const revisitDate=previousPlan?.revisitDays===revisitDays
      ? previousPlan.revisitDate : isoDate(revisitDays);
    const plan={scenario:activeScenario.id,owner,revisitDays,revisitDate,savedOn:isoDate()};
    try {
      localStorage.setItem(STORAGE_KEY,JSON.stringify(plan));
      if(!readPlan())throw new Error('Storage check failed');
    } catch {
      const err=document.getElementById('practice-error');
      if(err){err.hidden=false;err.textContent='This browser could not save the practice plan. Leave this window open to keep the question.';}
      return;
    }
    go('/');
    document.querySelector('#practice-saved')?.focus({preventScroll:true});
  }
  function confirmClear() {
    modal(frame('Clear your saved sample?', 'FICTIONAL EXAMPLE',
      `<p>This removes only your fictional check-in plan from this browser. Your organizations, staff, applicants, and jobs are not affected.</p>
      <p id="practice-error" role="alert" class="practice-error" hidden></p>
      <div class="practice-buttons">${btn('practice-resume','Keep my sample','','btn-outline-secondary')}${btn('practice-clear','Clear sample plan')}</div>`));
  }
  function clear() {
    try { localStorage.removeItem(STORAGE_KEY); if(readPlan())throw new Error('Clear check failed'); }
    catch {
      const err=document.getElementById('practice-error');
      if(err){err.hidden=false;err.textContent='This browser could not clear the saved sample.';}
      return;
    }
    go('/');
    document.querySelector('[data-work="practice-start"]')?.focus();
  }
  function setup() {
    modal(frame('Set up my organization', 'YOUR WORKSPACE',
      `<p>Keep each organization’s work separate, then add the information you actually need.</p>
      <ol class="practice-setup-list"><li><strong>Choose or create an organization.</strong> This keeps clients and their work separate.</li><li><strong>Review what information is needed.</strong> Use fictional sample data for testing. Do not enter real employee details into this local demo.</li><li><strong>Explore the workspace.</strong> The interactive tour explains the existing charts, reports, and settings.</li></ol>
      <p class="practice-note">${icon('help')} This local demo is not a shared employee database. Real employee use needs appropriate consent, access controls, and data protections.</p>
      <div class="practice-buttons">${btn('practice-existing','Choose an existing organization','','btn-outline-secondary')}${btn('practice-neworg','Add an organization '+icon('arrow'))}</div>`));
  }
  function handle(action,id) {
    switch(action) {
      case 'practice-start': choose(); break;
      case 'practice-choose': details(id,readPlan()); break;
      case 'practice-resume': {const p=readPlan();if(p)details(p.scenario,p);else choose(); break;}
      case 'practice-save': save();break;
      case 'practice-clear-confirm': confirmClear();break;
      case 'practice-clear': clear();break;
      case 'practice-setup': setup();break;
      case 'practice-existing': go('/clients');break;
      case 'practice-neworg': go('/clients/new');break;
      default: return false;
    }
    return true;
  }
  function hero() {
    return `<div class="practice-hero-buttons">${btn('practice-start','Try a fictional team check-in '+icon('arrow'),'','btn-cream')}${btn('practice-setup','Set up my organization','','practice-secondary')}</div>
      <div class="practice-hero-meta">2 minutes · No employee data needed · <a href="/jobs">Explore your jobs instead</a></div>`;
  }
  function card() {
    const p=readPlan();
    if(!p)return '';
    const s=scenarioById(p.scenario);
    return `<section class="surface practice-saved" id="practice-saved" tabindex="-1" aria-label="Saved fictional check-in plan">
      <div class="practice-card-header"><div><span class="eyebrow">SAVED IN THIS BROWSER · FICTIONAL SAMPLE</span><h2>Your next check-in</h2><p>${s.title}</p></div>${btn('practice-resume','Continue sample '+icon('arrow'))}</div>
      <div class="practice-card-content"><div><span class="eyebrow">QUESTION</span><p>${s.question}</p><span class="eyebrow">ACTION</span><p>${s.action}</p></div><dl><dt>Follow-up owner</dt><dd>${esc(p.owner)}</dd><dt>Revisit on</dt><dd>${esc(dateLabel(p.revisitDate))}</dd></dl></div>
      <div class="practice-card-footer">${btn('practice-clear-confirm','Clear saved sample','','btn-outline-secondary')}</div>
    </section>`;
  }
  return {handle,hero,card};
}
