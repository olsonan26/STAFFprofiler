// Explicit local legacy mode. This file is NOT emitted in the public preview.
import {installChartExamples} from './chart-data.js';
import {installBlennerhassettStaff} from './blennerhassett-staff.js';
import {installWorldLeaders} from './world-leaders-staff.js';
import {installNZPoliticalWatch} from './nz-political-watch-staff.js';
export const publicDemo=false;
export const storageKey='staffprofiler.recreation.v1';
const fresh=()=>({clients:[],staff:[],applicants:[],jobs:[],users:[],account:{Display:'Local workspace'},activeClient:'root'});
export function loadWorkspace(){let db;try{db=JSON.parse(localStorage.getItem(storageKey))||fresh()}catch{db=fresh()}const installed=installChartExamples(db)|installBlennerhassettStaff(db)|installWorldLeaders(db)|installNZPoliticalWatch(db);if(installed)try{localStorage.setItem(storageKey,JSON.stringify(db))}catch{}return db;}
export const safeWorkspace=db=>db;
export const makePublicForm=()=>{};
export const publicFields=(_group,fields)=>fields;
export const publicRoute=()=>true;
// The private legacy entry never enters the separate synthetic owner-practice mode.
export const practiceKey='staffprofiler.ownerPracticeReview.v1';
export const registerPracticeOptions=()=>{};
export const loadPracticeWorkspace=()=>({});
export const safePracticeWorkspace=db=>db;
export const practiceFields=(_group,fields)=>fields;
export const makePracticeForm=()=>{};
