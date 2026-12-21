(function(root){
"use strict";
const EMPTY = () => ({version:1,completed:[],tasks:[],notes:[],reviews:{},attempts:[],activity:{}});
const dateKey=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const pct=(part,total)=>total?Math.round(100*part/total):0;
const uid=()=>globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
const safeUrl=(url)=>{try{const parsed=new URL(url);return ["https:","http:"].includes(parsed.protocol)?parsed.href:""}catch{return ""}};
const text=(x,max=10000)=>typeof x==="string"?x.slice(0,max):"";
function normalize(raw) {
 if(!raw||raw.version!==1||typeof raw!=="object")throw new Error("Invalid OpenPrep backup.");
 const s=EMPTY();
 if(Array.isArray(raw.completed)) s.completed=[...new Set(raw.completed.filter(x=>typeof x==="string").slice(0,2000))];
 if(Array.isArray(raw.tasks))s.tasks=raw.tasks.filter(t=>t&&typeof t.title==="string").slice(0,1000).map(t=>({id:text(t.id,100)||uid(),title:text(t.title,200),subject:text(t.subject,40),due:text(t.due,10),done:!!t.done}));
 if(Array.isArray(raw.notes))s.notes=raw.notes.filter(n=>n&&typeof n.title==="string").slice(0,1000).map(n=>({id:text(n.id,100)||uid(),title:text(n.title,200),subject:text(n.subject,40),body:text(n.body),url:safeUrl(n.url),created:text(n.created,10)}));
 if(raw.reviews&&typeof raw.reviews==="object")for(const [k,v] of Object.entries(raw.reviews).slice(0,2000)){if(/^f\w{1,30}$/.test(k)&&v&&/^\d{4}-\d{2}-\d{2}$/.test(v.due))s.reviews[k]={interval:Math.max(1,Math.min(365,Number(v.interval)||1)),due:v.due};}
 if(Array.isArray(raw.attempts))s.attempts=raw.attempts.filter(a=>a&&Number.isInteger(a.correct)&&Number.isInteger(a.total)&&a.total>0&&a.correct>=0&&a.correct<=a.total).slice(-500).map(a=>({correct:a.correct,total:a.total,date:text(a.date,10),subject:text(a.subject,40)}));
 if(raw.activity&&typeof raw.activity==="object") for(const [k,v] of Object.entries(raw.activity).slice(-2000)){if(/^\d{4}-\d{2}-\d{2}$/.test(k)&&Number.isInteger(v)&&v>0)s.activity[k]=Math.min(v,100000)}
 return s;
}
function scheduleReview(previous, remembered, now=new Date()) {
 const interval=remembered?Math.min(30,Math.max(3,(previous?.interval||1)*2)):1;
 return {interval,due:dateKey(addDays(now,interval))};
}
function isDue(review,now=new Date()){return !review||review.due<=dateKey(now)}
function accuracy(attempts){return pct(attempts.reduce((a,x)=>a+x.correct,0),attempts.reduce((a,x)=>a+x.total,0))}
function shuffled(items,random=Math.random){const arr=[...items];for(let i=arr.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}return arr}
const api={EMPTY,dateKey,addDays,pct,uid,safeUrl,normalize,scheduleReview,isDue,accuracy,shuffled};
if(typeof module!=="undefined")module.exports=api;else root.OpenPrepCore=api;
})(typeof window!=="undefined"?window:globalThis);
