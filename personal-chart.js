import {annualMarkers,renderAnnualMarkers} from './chart-markers.js';
import {buildReportPeriod,renderReportPeriod} from './report-periods.js';
import {buildPersonReport,renderPersonReport,renderDescriptionLibrary,buildReportYearExplorer,renderReportYearExplorer,renderPrintablePersonReport} from './person-report.js';
import {renderTimelineSheet} from './timeline-sheet.js';
import {PMEI_PLANES} from './pmei.js';
import {buildPersonChart,buildTimelineChart,formatCompound} from './assets/chart-engine.js';
import {icon} from './icons.js';
export const categories=['Physical','Mental','Emotional','Intuitive'];
export function composition(pmei){
  const details=PMEI_PLANES.map((plane,i)=>`${categories[i]}: ${pmei[plane].count} ${pmei[plane].count===1?'letter':'letters'} · ${pmei[plane].percentage.toFixed(1)}% of name letters`);
  const summary=pmei.totalLetters?details.join(', '):'Letter counts are unavailable without a name using A–Z letters.';
  return `<div class="profile-bar" role="img" aria-label="${summary}" title="${summary}">${PMEI_PLANES.map((plane,i)=>`<span class="profile-segment segment-${i}" style="width:${pmei[plane].percentage}%" title="${details[i]}" data-tooltip="${details[i]}"></span>`).join('')}</div>`;
}
export function createPersonalCharts({personFor,dialog,esc,canBrowseDescriptions=()=>false,canVerifyTimeline=()=>false,isActive=()=>true,isOwnReport=()=>false}) {
  let selectedPerson=null,focusYear=new Date().getFullYear(),selectedMonth=new Date().getMonth()+1,fitSheet=true,chartZoom=100,resizeObserver;
  let reportPerson=null,reportYear=null,explorerCenter=null,openYear=null,openMonth=null,periodPinned=false,previewTimer=null,suppressPreview=false,reportReturn=null;
  const months=['January','February','March','April','May','June','July','August','September','October','November','December'];
  const sheet=calc=>renderTimelineSheet(calc,{personId:selectedPerson,selectedMonth});
  function details(calc){
    const annual=calc.focus,month=calc.monthly[1].months[selectedMonth-1];
    const values=rows=>rows.map(([label,value])=>`<dt>${label}</dt><dd>${esc(formatCompound(value))}</dd>`).join('');
    return `<details><summary>How the chart numbers are displayed · ${focusYear} / ${months[selectedMonth-1]}</summary><dl>${values([['PYE',annual.ess],['COM',annual.com],['PY',annual.py],['CY',annual.cy],['PME',month.pme],['MCOM',month.mcom],['PM',month.pm]])}</dl><p>Each chart row shows the last digit in its number trail. Point to a cell to see the full trail. PYE is the yearly name-letter number, PY the personal year, COM the combined year, CY the calendar year, PM the personal month, PME the monthly feeling-theme number and MCOM the combined month. CM means calendar month. The source letter cycles and calendar calculations are unchanged. These are arithmetic values, not evidence about a person's ability, feelings or future.</p></details>`;
  }
  function fit(){
    const viewport=document.querySelector('#personal-chart-viewport'),paper=viewport?.querySelector('.timeline-report-sheet');if(!paper)return;
    const scale=fitSheet?Math.min(1,Math.max(100,viewport.clientWidth-24)/794,Math.max(240,innerHeight-260)/1048):1;
    paper.style.zoom=scale*chartZoom/100;
    const button=document.querySelector('[data-chart-action="fit-sheet"]');if(button){button.textContent=fitSheet?'Make chart larger':'Fit chart on screen';button.setAttribute('aria-pressed',String(fitSheet));}
  }
  function refresh(calc){
    focusYear=calc.focus.calendarYear;
    document.querySelector('#chart-year').value=focusYear;
    document.querySelector('#chart-age').value=calc.focusAge;
    document.querySelector('#chart-month').value=selectedMonth;
    document.querySelector('#chart-position').textContent=`${focusYear} · Age ${calc.focusAge}`;
    document.querySelector('#personal-chart-viewport').innerHTML=sheet(calc);
    document.querySelector('#personal-chart-details').innerHTML=renderAnnualMarkers(annualMarkers(calc,focusYear),esc)+details(calc);
    document.querySelector('[data-chart-action="previous-year"]').disabled=focusYear<=calc.identity.year;
    document.querySelector('[data-chart-action="next-year"]').disabled=focusYear>=calc.identity.year+254;
    fit();
  }
  function show(id,year=new Date().getFullYear()) {
    if(!canVerifyTimeline()){dialog('Number chart unavailable','<p>Number calculations are reserved for the private local practitioner workspace.</p>');return;}
    selectedPerson=id;const p=personFor(id);if(!p)return;let calc;
    try{calc=buildTimelineChart(p,year)}catch(e){dialog('Complete the chart inputs',`<p>${esc(e.message)}</p><button class="btn btn-primary" data-chart-action="edit" data-person="${esc(id)}">${icon('edit')}Edit inputs</button>`);return;}
    focusYear=year;const {identity,pmei}=calc;
    dialog('Private number chart',`<div class="personal-chart"><div class="chart-time-controls"><div class="chart-time-heading"><strong>${esc(p.CalledName||p.FullName)}</strong><small id="chart-position">${year} · Age ${calc.focusAge}</small></div><div class="year-controls"><button class="icon-button" data-chart-action="previous-year" data-person="${esc(id)}" aria-label="Previous year" ${year<=identity.year?'disabled':''}>${icon('arrow','back-arrow')}</button><label for="chart-year" class="sr-only">Year</label><input id="chart-year" type="number" min="${identity.year}" max="${identity.year+254}" value="${year}" data-person="${esc(id)}"><button class="icon-button" data-chart-action="next-year" data-person="${esc(id)}" aria-label="Next year" ${year>=identity.year+254?'disabled':''}>${icon('arrow')}</button><button class="text-button" data-chart-action="today" data-person="${esc(id)}">Current month</button></div><label class="month-control">Month<select id="chart-month" data-person="${esc(id)}">${months.map((month,i)=>`<option value="${i+1}" ${selectedMonth===i+1?'selected':''}>${month}</option>`).join('')}</select></label></div><div class="sheet-view-controls"><button class="btn btn-outline-secondary" data-chart-action="fit-sheet" aria-pressed="${fitSheet}">${fitSheet?'Make chart larger':'Fit chart on screen'}</button><label>Chart size <input id="chart-size" type="range" min="75" max="135" step="5" value="${chartZoom}" aria-label="Chart size"><output id="chart-size-label">${chartZoom}%</output></label><label class="sheet-age-control">Choose chart age<input id="chart-age" type="range" min="0" max="254" value="${calc.focusAge}" data-person="${esc(id)}" aria-label="Choose chart age"></label></div><div id="personal-chart-viewport" class="timeline-sheet-viewport" tabindex="0" role="region" aria-label="Complete number chart. Zoom or scroll to see more.">${sheet(calc)}</div><div class="personal-profile"><p>Letter groups: the labels below are source categories, not measured qualities.</p><div>${composition(pmei)}</div>${PMEI_PLANES.map((plane,i)=>`<span><i class="segment-${i}"></i>${categories[i]} <strong>${pmei[plane].percentage.toFixed(1)}%</strong></span>`).join('')}</div><div id="personal-chart-details" class="personal-details">${renderAnnualMarkers(annualMarkers(calc,focusYear),esc)}${details(calc)}</div><p class="personal-provenance">Private practitioner study only. The numbers and highlights follow the LFS rules; the letter-group bars count name letters, not abilities or characteristics. No calculation predicts real events or supports employment decisions. ${p.demo?'Fictional example. No real person.':''}</p></div>`,true);
    resizeObserver?.disconnect();
    requestAnimationFrame(()=>{fit();const viewport=document.querySelector('#personal-chart-viewport');if(viewport){resizeObserver=new ResizeObserver(fit);resizeObserver.observe(viewport);}});
  }
  function scrollToReportPart(element){if(!element)return;element.focus({preventScroll:true});element.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});}
  function periodSelector(year,month){return `[data-report-period][data-year="${year}"]${month===null?':not([data-month])':`[data-month="${month}"]`}`;}
  function dismissYearInsights(target,force=false){
    if(!isActive())return false;
    if(openYear===null||(!force&&periodPinned))return false;
    const panel=document.querySelector('#report-year-panel');
    if(!panel||panel.hidden||(!force&&target?.closest('#report-year-panel,[data-report-period]')))return false;
    clearTimeout(previewTimer);panel.hidden=true;openYear=null;openMonth=null;periodPinned=false;
    document.querySelectorAll('[data-report-period]').forEach(button=>button.setAttribute('aria-expanded','false'));
    return true;
  }
  function chooseReportYear(year,scroll=true,month=null,pinned=true){
    if(!isActive())return;
    const p=personFor(reportPerson),panel=document.querySelector('#report-year-panel');if(!p||!panel)return;
    clearTimeout(previewTimer);
    panel.innerHTML=renderReportPeriod(buildReportPeriod(p,year,month),esc,pinned,{canVerifyTimeline:canVerifyTimeline(),isOwnReport:isOwnReport(p)});panel.hidden=false;panel.dataset.pinned=String(pinned);
    openYear=year;openMonth=month;periodPinned=pinned;
    const shell=panel.closest('.dialog-content');if(shell&&panel.parentElement!==shell)shell.append(panel);
    document.querySelectorAll('[data-report-period]').forEach(button=>button.setAttribute('aria-expanded',String(Number(button.dataset.year)===year&&(button.dataset.month?Number(button.dataset.month):null)===month)));
    const anchor=document.querySelector(periodSelector(year,month));
    if(shell){
      const bounds=shell.getBoundingClientRect(),tile=anchor?.getBoundingClientRect();
      panel.style.removeProperty('max-height');panel.style.removeProperty('left');panel.style.removeProperty('right');
      if(!pinned&&tile){
        // Keep a brief preview wholly above or below its tile, away from the pointer.
        const above=Math.max(0,tile.top-bounds.top-12),below=Math.max(0,bounds.bottom-tile.bottom-12);
        const useAbove=above>=below,space=useAbove?above:below;
        if(space<90){dismissYearInsights(null,true);return;}
        panel.style.maxHeight=Math.min(230,space)+'px';
        const left=Math.max(12,Math.min(shell.clientWidth-panel.offsetWidth-12,tile.left-bounds.left));
        panel.style.left=left+'px';panel.style.right='auto';
        panel.style.top=(shell.scrollTop+(useAbove?tile.top-bounds.top-panel.offsetHeight-12:tile.bottom-bounds.top+12))+'px';
      }else{
        panel.style.top=(shell.scrollTop+Math.max(58,Math.min(shell.clientHeight-panel.offsetHeight-18,(tile?.top??bounds.bottom)-bounds.top-panel.offsetHeight-14)))+'px';
      }
    }
    if(scroll&&pinned)panel.focus({preventScroll:true});
  }
  function previewPeriod(event){
    if(!isActive())return;
    if(periodPinned||suppressPreview)return;
    const tile=event.target.closest?.('[data-report-period]');
    if(tile){if(event.relatedTarget&&tile.contains(event.relatedTarget))return;chooseReportYear(Number(tile.dataset.year),false,tile.dataset.month?Number(tile.dataset.month):null,false);}
    else if(event.target.closest?.('#report-year-panel'))clearTimeout(previewTimer);
  }
  function leavePeriod(event){
    if(!isActive())return;
    if(periodPinned||!event.target.closest?.('[data-report-period],#report-year-panel'))return;
    if(event.relatedTarget?.closest?.('[data-report-period],#report-year-panel'))return;
    clearTimeout(previewTimer);previewTimer=setTimeout(()=>dismissYearInsights(null),160);
  }
  function report(id,year=new Date().getFullYear(),restore=null){
    const p=personFor(id);if(!p)return;reportPerson=id;reportYear=year;explorerCenter=restore?.center??year;openYear=null;openMonth=null;periodPinned=false;clearTimeout(previewTimer);
    dialog((p.CalledName||p.FullName)+'’s report',renderPersonReport(buildPersonReport(p,year),esc,{canBrowseDescriptions:canBrowseDescriptions(),canVerifyTimeline:canVerifyTimeline(),isOwnReport:isOwnReport(p)}),true);
    if(restore){
      document.querySelector('[data-report-year-range]').innerHTML=renderReportYearExplorer(buildReportYearExplorer(p,explorerCenter),esc,{canVerifyTimeline:canVerifyTimeline()});
      if(restore.openYear!==null)chooseReportYear(restore.openYear,false,restore.openMonth??null,true);
      document.querySelector('.dialog-content:has(.person-report) .dialog-body').scrollTop=restore.scroll;
    }
  }
  function handleClick(t){
    const a=t.dataset.chartAction;
    if(a==='report-section'){const section=document.getElementById(t.dataset.section);if(section){section.tabIndex=-1;scrollToReportPart(section);}return;}
    if(a==='report-explore-year'||a==='report-explore-month'){chooseReportYear(Number(t.dataset.year),true,t.dataset.month?Number(t.dataset.month):null,true);return;}
    if(a==='close-report-year'){const year=openYear,month=openMonth;dismissYearInsights(null,true);suppressPreview=true;document.querySelector(periodSelector(year,month))?.focus({preventScroll:true});suppressPreview=false;return;}
    if(a==='report-year-range'){const p=personFor(reportPerson);if(!p)return;explorerCenter=Number(t.dataset.year);document.querySelector('[data-report-year-range]').innerHTML=renderReportYearExplorer(buildReportYearExplorer(p,explorerCenter),esc,{canVerifyTimeline:canVerifyTimeline()});if(openYear!==null)chooseReportYear(openYear,false,openMonth,periodPinned);return;}
    if(a==='back-to-report'&&reportPerson){report(reportPerson,reportYear,reportReturn);return;}
    if(a==='update-report-year'){const field=document.querySelector('[data-report-year]');if(field?.reportValidity())report(t.dataset.person,Number(field.value));return;}
    if(a==='description-library'&&canBrowseDescriptions()&&canVerifyTimeline()){reportReturn={center:explorerCenter,openYear:periodPinned?openYear:null,openMonth,scroll:document.querySelector('.dialog-content:has(.person-report) .dialog-body')?.scrollTop||0};dialog('Private source archive',renderDescriptionLibrary('First Name Number',1,esc),true);return;}
    if(a==='print-report'){reportReturn={center:explorerCenter,openYear:periodPinned?openYear:null,openMonth,scroll:document.querySelector('.dialog-content:has(.person-report) .dialog-body')?.scrollTop||0};const p=personFor(reportPerson);if(p)dialog('Private print preview',renderPrintablePersonReport(buildPersonReport(p,reportYear),esc,{canVerifyTimeline:canVerifyTimeline(),isOwnReport:isOwnReport(p)}),true);return;}
    if(a==='print-report-now'){window.print();return;}
    if(a==='fit-sheet'){fitSheet=!fitSheet;fit();return;}
    if(a==='sheet-month'){selectedMonth=Number(t.dataset.month);show(selectedPerson,Number(t.dataset.year));return;}
    if(a==='today')selectedMonth=new Date().getMonth()+1;
    if(['previous-year','next-year','today','focus-year'].includes(a))show(t.dataset.person,a==='today'?new Date().getFullYear():a==='focus-year'?Number(t.dataset.year):focusYear+(a==='previous-year'?-1:1));
  }
  function handleInput(e){
    const target=e.target;
    if(target.id==='chart-size'){chartZoom=Number(target.value);document.querySelector('#chart-size-label').textContent=chartZoom+'%';fit();return;}
    if(!['chart-age','chart-year','chart-month'].includes(target.id))return;
    const p=personFor(target.dataset.person);if(!p)return;
    const year=target.id==='chart-age'?Number(p.txtBirthdate.slice(-4))+Number(target.value):target.id==='chart-year'?Number(target.value):focusYear;
    try{const calc=buildTimelineChart(p,year);if(target.id==='chart-month')selectedMonth=Number(target.value);refresh(calc);target.setCustomValidity('');}
    catch{if(target.id==='chart-year')target.setCustomValidity('Choose a supported chart year (birth year to birth year + 254).');}
  }
  function handleChange(e){if(e.target.matches?.('[data-description-category],[data-description-number]')){if(!canBrowseDescriptions()||!canVerifyTimeline())return;const category=e.target.matches('[data-description-category]')?e.target.value:e.target.dataset.category;const number=e.target.matches('[data-description-number]')?Number(e.target.value):undefined;dialog('Private source archive',renderDescriptionLibrary(category,number,esc),true);return;}if(e.target.matches?.('[data-report-year]')){if(!e.target.reportValidity())return;report(e.target.dataset.person,Number(e.target.value));return;}if(e.target.id==='chart-year'){handleInput(e);e.target.reportValidity();}}
  addEventListener('pointerover',previewPeriod);
  addEventListener('pointerout',leavePeriod);
  addEventListener('focusin',previewPeriod);
  addEventListener('focusout',leavePeriod);
  // A moving timeline must never leave a hover card floating over the next tile.
  addEventListener('scroll',()=>dismissYearInsights(null),true);
  addEventListener('wheel',()=>dismissYearInsights(null),{passive:true,capture:true});
  addEventListener('resize',()=>{fit();if(openYear!==null)chooseReportYear(openYear,false,openMonth,periodPinned);});
  addEventListener('keydown',event=>{if(event.key==='Escape'&&dismissYearInsights(null,true)){event.preventDefault();event.stopImmediatePropagation();}},true);
  return {show,report,handleClick,handleInput,handleChange,dismissYearInsights};
}
