(()=>{"use strict";
const D=OPENPREP_DATA,C=OpenPrepCore,$=s=>document.querySelector(s);
const esc=x=>String(x??"").replace(/[&<>"']/g,k=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[k]));
const subject=id=>D.subjects.find(s=>s.id===id)?.name||"General";
const opt=(value,label,selected)=>`<option value="${esc(value)}"${value===selected?" selected":""}>${esc(label)}</option>`;
const subjectOpts=(selected,all=false)=>(all?opt("all","All subjects",selected):opt("","General",selected))+D.subjects.map(s=>opt(s.id,s.name,selected)).join("");
const STORAGE="upsc-openprep-state-v1";
let state=C.EMPTY(),storageOk=true;
try{const raw=localStorage.getItem(STORAGE);if(raw)state=C.normalize(JSON.parse(raw))}catch{storageOk=false}
let route="dashboard",filter="all",noteQuery="",quiz=null,flash=null,toastTimeout;
let modalReturnFocus;
const navItems=[["WORKSPACE",[["dashboard","Overview","<rect x='3' y='3' width='7' height='7' rx='1'/><rect x='14' y='3' width='7' height='7' rx='1'/><rect x='3' y='14' width='7' height='7' rx='1'/><rect x='14' y='14' width='7' height='7' rx='1'/>"],["syllabus","Syllabus tracker","<path d='M4 6h16M4 12h16M4 18h16'/><path d='M2 6h.1M2 12h.1M2 18h.1'/>"],["planner","Study planner","<rect x='3' y='5' width='18' height='16' rx='2'/><path d='M7 3v4M17 3v4M3 10h18'/>"],["notes","Current affairs & notes","<path d='M5 3h14v18H5zM8 8h8M8 12h8M8 16h5'/>"]]],["PRACTICE",[["quiz","Practice questions","<circle cx='12' cy='12' r='9'/><path d='M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2M12 17h.01'/>"],["revision","Flashcard revision","<rect x='3' y='5' width='15' height='13' rx='2'/><path d='M21 8v13H6M7 10h7M7 14h4'/>"],["resources","Resources","<path d='M4 19V5a2 2 0 0 1 2-2h13v17H6a2 2 0 0 1 0-4h13'/>"]]],["PREFERENCES",[["settings","Data & privacy","<circle cx='12' cy='12' r='3'/><path d='M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2'/>"]]]];
const flat=navItems.flatMap(x=>x[1]);
function notify(message){$("#toast").textContent=message;$("#toast").classList.add("show");clearTimeout(toastTimeout);toastTimeout=setTimeout(()=>$("#toast").classList.remove("show"),3000)}
function save(){try{localStorage.setItem(STORAGE,JSON.stringify(state));storageOk=true}catch{storageOk=false;notify("Local storage unavailable. Export a backup before leaving.")}}
function record(){const key=C.dateKey();state.activity[key]=(state.activity[key]||0)+1}
function mutate(fn,activity=false){fn();if(activity)record();save();render()}
function renderNav(){ $("#nav").innerHTML=navItems.map(([title,items])=>`<div class="nav-title">${title}</div>`+items.map(([id,label,svg])=>`<a class="nav-item ${id===route?"active":""}" href="#${id}" ${id===route?'aria-current="page"':""}><svg viewBox="0 0 24 24" aria-hidden="true">${svg}</svg>${label}</a>`).join("")).join("");$("#sectionName").textContent=flat.find(x=>x[0]===route)?.[1]||"Overview"; }
const ids=s=>s.topics.map((_,i)=>s.id+":"+i), total=D.subjects.reduce((n,s)=>n+s.topics.length,0);
const completed=s=>ids(s).filter(id=>state.completed.includes(id)).length;
const overall=()=>D.subjects.reduce((n,s)=>n+completed(s),0);
const dueCards=()=>D.flashcards.filter(c=>C.isDue(state.reviews[c.id]));
const heading=(title,sub,action="")=>`<div class="page-heading"><div><h1>${title}</h1><p class="sub">${sub}</p></div>${action}</div>`;
const button=(label,action,cls="")=>`<button class="btn ${cls}" data-action="${action}">${label}</button>`;
function taskMarkup(t){return `<div class="task ${t.done?"done":""}"><input type="checkbox" aria-label="Complete ${esc(t.title)}" data-task="${esc(t.id)}" ${t.done?"checked":""}><div class="task-text"><strong>${esc(t.title)}</strong><small>${esc(subject(t.subject))} · ${esc(t.due||"No due date")}</small></div><button class="delete" aria-label="Delete ${esc(t.title)}" data-delete-task="${esc(t.id)}">×</button></div>`}
function sortTasks(items){return [...items].sort((a,b)=>Number(a.done)-Number(b.done)||(a.due||"9999").localeCompare(b.due||"9999"))}
function stat(label,value,description,icon){return `<div class="stat"><div class="stat-label">${label}<span aria-hidden="true">${icon}</span></div><strong>${value}</strong><small>${description}</small></div>`}
function dashboard(){const done=overall(),pending=state.tasks.filter(t=>!t.done),accuracy=state.attempts.length?C.accuracy(state.attempts)+"%":"—",questions=state.attempts.reduce((n,x)=>n+x.total,0);const week=Array.from({length:7},(_,i)=>C.addDays(new Date(),i-6));const top=Math.max(1,...week.map(d=>state.activity[C.dateKey(d)]||0));return heading("Your study dashboard","Plan, practise and review at your own pace.")+
`<section class="hero"><div><h2>Build your study routine</h2><p>Track the topics you have covered, organise your study day and strengthen your recall.</p><a href="#planner" class="btn">Plan your study day <span aria-hidden="true">↗</span></a></div><div class="hero-progress"><div class="ring" role="img" aria-label="${C.pct(done,total)} percent complete" style="--p:${C.pct(done,total)}%"><strong>${C.pct(done,total)}%</strong></div><span>Topic coverage</span></div></section>
<div class="stats">${stat("Topics completed",done+"/"+total,"Across 10 study areas","◉")}${stat("Pending tasks",pending.length,"In your planner","≡")}${stat("Practice accuracy",accuracy,questions+" questions answered","◎")}${stat("Cards due",dueCards().length,"Ready for review","↻")}</div>
<div class="two-col"><section class="card"><div class="card-head"><h2>Study area progress</h2><a href="#syllabus">View tracker ↗</a></div><div class="subject-list">${D.subjects.slice(0,6).map(s=>`<div class="subject-row"><span class="dot" style="background:${s.color}"></span><div><b>${s.name}</b><div class="bar"><span style="width:${C.pct(completed(s),s.topics.length)}%"></span></div></div><small>${completed(s)}/${s.topics.length}</small></div>`).join("")}</div></section>
<section class="card"><div class="card-head"><h2>Upcoming study tasks</h2><button class="btn small secondary" data-action="new-task">＋ Add task</button></div><div class="task-list">${pending.length?sortTasks(pending).slice(0,4).map(taskMarkup).join(""):'<p class="empty">Your planner is empty. Add a topic, reading session or practice goal.</p>'}</div><div class="spacer"></div><div class="card-head"><h2>Last 7 days</h2><span class="muted">Study actions</span></div><div class="week">${week.map(d=>{const n=state.activity[C.dateKey(d)]||0;return `<div class="day"><span>${n}</span><div title="${n} study actions" class="day-bar ${n?"filled":""}" style="height:${Math.max(5,n/top*64)}px"></div><span>${d.toLocaleDateString("en-IN",{weekday:"short"})}</span></div>`}).join("")}</div></section></div>`}
function syllabus(){return heading("Syllabus tracker","A curated topic map, organised around the Civil Services examination.")+`<div class="notice">This starter checklist is not a complete official syllabus. Verify the requirements for your exam year on <a href="${D.syllabusSource}" target="_blank" rel="noopener noreferrer">UPSC's official notification ↗</a>.</div><div class="filters">${["all","prelims","mains"].map(x=>`<button class="chip ${filter===x?"active":""}" data-filter="${x}">${x==="all"?"All topics":x==="prelims"?"Prelims":"Mains"}</button>`).join("")}</div><div class="topic-grid">${D.subjects.filter(s=>filter==="all"||s.paper.toLowerCase().includes(filter)).map(s=>`<section class="card topic-card"><div class="card-head"><div><h2>${s.name}</h2><span class="muted">${s.paper}</span></div><span class="pill">${completed(s)}/${s.topics.length}</span></div><div class="bar"><span style="width:${C.pct(completed(s),s.topics.length)}%"></span></div><div class="progress-summary"><span>Topic coverage</span><b>${C.pct(completed(s),s.topics.length)}%</b></div><div class="topic-list">${s.topics.map((t,i)=>`<label class="topic"><input type="checkbox" data-topic="${s.id}:${i}" ${state.completed.includes(s.id+":"+i)?"checked":""}><span>${t}</span></label>`).join("")}</div></section>`).join("")}</div>`}
function planner(){return heading("Study planner","Create a realistic study routine and check off your work.",button("＋ Add task","new-task"))+`<section class="card"><div class="card-head"><h2>All study tasks</h2><span class="pill">${state.tasks.filter(t=>t.done).length} done / ${state.tasks.length}</span></div><div class="task-list">${state.tasks.length?sortTasks(state.tasks).map(taskMarkup).join(""):'<p class="empty">Nothing planned yet. Add your first study task.</p>'}</div></section>`}
function notes(){const found=state.notes.filter(n=>[n.title,n.body,subject(n.subject)].join(" ").toLowerCase().includes(noteQuery.toLowerCase()));return heading("Current affairs & notes","Create your own source-linked notes; no automatic news feed.",button("＋ Add note","new-note"))+`<div class="notice">Capture the original source, date and syllabus relevance. Add your own interpretation rather than copying full articles.</div><div class="field"><label for="noteSearch">Search notes</label><input id="noteSearch" placeholder="Find a topic, keyword or subject" value="${esc(noteQuery)}"></div><div class="note-grid" id="noteResults">${renderNotes(found)}</div>`}
function renderNotes(found){return found.length?found.map(n=>`<article class="card note-card"><div class="card-head"><span class="pill">${esc(subject(n.subject))}</span><span class="muted">${esc(n.created)}</span></div><h2>${esc(n.title)}</h2><p>${esc(n.body)}</p>${C.safeUrl(n.url)?`<p><a href="${esc(C.safeUrl(n.url))}" target="_blank" rel="noopener noreferrer">Read source ↗</a></p>`:""}<div class="note-actions"><button class="btn small secondary" data-edit-note="${esc(n.id)}">Edit</button><button class="btn small danger" data-delete-note="${esc(n.id)}">Delete</button></div></article>`).join(""):'<div class="card empty">No notes found. Add your own current affairs analysis or revision notes.</div>'}
function quizView(){
 if(!quiz)return heading("Practice questions","Original concept checks for steady revision.")+`<section class="card quiz-wrap"><h2>Start a practice session</h2><p class="sub">${D.questions.length} starter questions covering foundational concepts; not official PYQs or a predicted exam.</p><div class="spacer"></div><div class="field"><label for="quizSubject">Subject</label><select id="quizSubject">${subjectOpts("all",true)}</select></div><div class="field"><label for="quizCount">Maximum questions</label><select id="quizCount"><option value="5">5</option><option value="10">10</option><option value="100">All available</option></select></div>${button("Start practice","start-quiz")}</section>`;
 if(quiz.index>=quiz.questions.length)return heading("Session complete","Review your progress and keep practising.")+`<section class="card quiz-wrap"><div class="hero-progress"><div class="ring" style="--p:${C.pct(quiz.correct,quiz.questions.length)}%"><strong>${C.pct(quiz.correct,quiz.questions.length)}%</strong></div><h2>${quiz.correct} of ${quiz.questions.length} correct</h2><p class="sub">Session saved to your dashboard.</p>${button("Practise again","reset-quiz")}</div></section>`;
 const q=quiz.questions[quiz.index],answered=quiz.selected!==null;
 return heading("Practice questions","Choose the best answer, then read the explanation.")+
 `<section class="card quiz-wrap"><div class="card-head"><span class="pill">${subject(q.subject)}</span><span class="muted">Question ${quiz.index+1} of ${quiz.questions.length}</span></div><div class="bar"><span style="width:${C.pct(quiz.index,quiz.questions.length)}%"></span></div><h2 class="quiz-q" tabindex="-1">${q.q}</h2><div class="quiz-options">${q.options.map((o,i)=>`<button class="option ${answered&&i===q.answer?"correct":answered&&i===quiz.selected?"wrong":""}" data-answer="${i}" ${answered?"disabled":""}><span>${String.fromCharCode(65+i)}</span>${o}</button>`).join("")}</div>${answered?`<div class="explain" role="status"><strong>${quiz.selected===q.answer?"Correct":"Not quite"}</strong><p>${q.explanation}</p></div>${button(quiz.index+1===quiz.questions.length?"Finish session":"Next question","next-question")}`:""}<div class="spacer"></div>${button("End session","end-quiz","secondary small")}</section>`;}
function revision(){const due=dueCards();if(!flash||!due.some(c=>c.id===flash.id))flash=due.length?{id:due[0].id,shown:false}:null;const card=flash?D.flashcards.find(c=>c.id===flash.id):null;return heading("Flashcard revision","Review concepts using a simple spaced-repetition schedule.")+`<section class="card quiz-wrap"><div class="card-head"><span class="pill">${due.length} cards due</span><span class="muted">${D.flashcards.length} total starter cards</span></div>${card?`<div class="study-card"><span class="muted">${subject(card.subject)}</span><h2 id="flashcard-question" tabindex="-1">${card.front}</h2>${flash.shown?`<p id="flashcard-answer" tabindex="-1">${card.back}</p><div class="buttons" style="justify-content:center">${button("Again tomorrow","review-again","secondary")}${button("Remembered","review-good")}</div>`:`<div>${button("Reveal answer","reveal")}</div>`}</div>`:'<div class="study-card"><h2>All caught up!</h2><p>Cards will return on their next scheduled review day.</p></div>'}</section>`}
function resources(){return heading("Study resources","Start with primary sources and verify exam information.")+`<section class="card"><div class="resources">${D.resources.map(r=>`<div class="resource"><div><strong>${esc(r.title)}</strong><p class="muted">${esc(r.desc)}</p></div><a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">Open ↗</a></div>`).join("")}</div></section>`}
function settings(){return heading("Data & privacy","Manage your study data.")+`<section class="card settings-card"><h2>Local storage</h2><p>Your completed topics, tasks, notes, practice results and review dates are stored in this browser. No sign-in, tracking, AI API or external database is used.</p><p class="muted">Your data does not sync across devices. Export a backup to move devices or protect against browser data loss.</p><div class="buttons">${button("Export backup","export")}${button("Import backup","import","secondary")}<input id="importFile" type="file" accept=".json,application/json" hidden></div><div class="spacer"></div><h2>Reset study data</h2><p>Deletes local study data after confirmation. Export a backup first.</p>${button("Reset data","reset","danger")}</section>`}
function render(){renderNav();const views={dashboard,syllabus,planner,notes,quiz:quizView,revision,resources,settings};$("#view").innerHTML=(!storageOk?'<div class="notice">Browser storage is unavailable. Export a backup before closing this page.</div>':"")+views[route]()}
function setMobileMenu(open){
 const sidebar=$("#sidebar"),toggle=$("#mobileMenu");
 sidebar.classList.toggle("open",open);
 toggle.setAttribute("aria-expanded",String(open));
 if(open) $("#nav [aria-current='page']")?.focus();
}
function changeRoute(){
 const next=location.hash.slice(1);
 route=flat.some(s=>s[0]===next)?next:"dashboard";
 filter="all";noteQuery="";
 setMobileMenu(false);
 render();
 $("#view").focus({preventScroll:true});
 window.scrollTo(0,0);
}
function openModal(content,handler){
 const modal=$("#modal"),form=$("#modalForm");
 const opener=document.activeElement;
 modalReturnFocus=opener?.id ? "#"+CSS.escape(opener.id)
  : opener?.dataset.editNote ? `[data-edit-note="${CSS.escape(opener.dataset.editNote)}"]`
  : opener?.dataset.action ? `[data-action="${CSS.escape(opener.dataset.action)}"]` : "#view";
 form.innerHTML=content+'<div class="buttons"><button type="submit" class="btn">Save</button><button type="button" class="btn secondary" data-action="close-modal">Cancel</button></div>';form.onsubmit=e=>{e.preventDefault();handler(new FormData(form));modal.close()};modal.showModal()
}
function taskDialog(){openModal(`<h2 id="modal-title">Add a study task</h2><div class="field"><label for="taskTitle">Task</label><input id="taskTitle" name="title" required maxlength="200" placeholder="e.g. Review fundamental rights"></div><div class="field"><label for="taskSubject">Subject</label><select name="subject" id="taskSubject">${subjectOpts("")}</select></div><div class="field"><label for="taskDue">Target date</label><input type="date" name="due" id="taskDue" value="${C.dateKey()}"></div>`,fd=>{const title=String(fd.get("title")).trim();if(!title){notify("Task title cannot be empty.");return}mutate(()=>state.tasks.push({id:C.uid(),title,subject:fd.get("subject"),due:fd.get("due"),done:false}));notify("Study task added.")})}
function noteDialog(n){openModal(`<h2 id="modal-title">${n?"Edit note":"Add a note"}</h2><div class="field"><label for="noteTitle">Title</label><input id="noteTitle" name="title" required maxlength="200" value="${esc(n?.title||"")}" placeholder="Topic or headline"></div><div class="field"><label for="noteSubject">Subject</label><select id="noteSubject" name="subject">${subjectOpts(n?.subject||"")}</select></div><div class="field"><label for="noteBody">Your analysis / revision notes</label><textarea name="body" id="noteBody" required maxlength="10000" placeholder="Key facts, significance, syllabus link…">${esc(n?.body||"")}</textarea></div><div class="field"><label for="noteUrl">Source URL (optional)</label><input type="url" id="noteUrl" name="url" value="${esc(n?.url||"")}" placeholder="https://…"></div>`,fd=>{const title=String(fd.get("title")).trim(),body=String(fd.get("body")).trim(),url=C.safeUrl(fd.get("url"));if(!title||!body){notify("Title and note text are required.");return}if(fd.get("url")&&!url){notify("Please use an HTTP or HTTPS source.");return}const note={id:n?.id||C.uid(),title,subject:fd.get("subject"),body,url,created:n?.created||C.dateKey()};mutate(()=>{if(n)state.notes=state.notes.map(x=>x.id===n.id?note:x);else state.notes.unshift(note)},true);notify("Note saved.")})}
function backup(){const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="openprep-backup-"+C.dateKey()+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);notify("Backup exported.")}
function focusResult(selector){($(selector)||$("#view")).focus({preventScroll:true})}
function finishQuiz(){mutate(()=>{state.attempts.push({date:C.dateKey(),subject:quiz.subject,total:quiz.questions.length,correct:quiz.correct});if(state.attempts.length>500)state.attempts.shift()},true)}
$("#modal").addEventListener("close",()=>{
 if(modalReturnFocus) focusResult(modalReturnFocus);
 modalReturnFocus=null;
});
document.addEventListener("keydown",e=>{
 const toggle=$("#mobileMenu");
 if(e.key==="Escape"&&toggle.getAttribute("aria-expanded")==="true"&&!$("#modal").open){
  e.preventDefault();
  setMobileMenu(false);
  toggle.focus();
 }
});
document.addEventListener("click",e=>{
 const menuLink=e.target.closest("#sidebar a");
 if(menuLink&&menuLink.hash===location.hash&&$("#mobileMenu").getAttribute("aria-expanded")==="true"){
  setMobileMenu(false);
  focusResult("#view");
 }
 const el=e.target.closest("button");if(!el)return;
 if(el.id==="mobileMenu"){setMobileMenu(el.getAttribute("aria-expanded")!=="true");return}
 if(el.id==="quickAdd"){taskDialog();return}
 if(el.dataset.filter){filter=el.dataset.filter;render();focusResult(`[data-filter="${filter}"]`);return}
 if(el.dataset.deleteTask&&confirm("Delete this study task?")){mutate(()=>state.tasks=state.tasks.filter(t=>t.id!==el.dataset.deleteTask));return}
 if(el.dataset.editNote){noteDialog(state.notes.find(n=>n.id===el.dataset.editNote));return}
 if(el.dataset.deleteNote&&confirm("Delete this note?")){mutate(()=>state.notes=state.notes.filter(n=>n.id!==el.dataset.deleteNote));return}
 if(el.dataset.answer!==undefined&&quiz&&quiz.selected===null){quiz.selected=Number(el.dataset.answer);if(quiz.selected===quiz.questions[quiz.index].answer)quiz.correct++;render();focusResult('[data-action="next-question"]');return}
 switch(el.dataset.action){
 case "new-task":taskDialog();break;
 case "new-note":noteDialog();break;
 case "close-modal":$("#modal").close();break;
 case "start-quiz":{const selected=$("#quizSubject").value,items=D.questions.filter(q=>selected==="all"||q.subject===selected);if(!items.length){notify("No starter questions for this subject yet.");return}quiz={subject:selected,questions:C.shuffled(items).slice(0,Number($("#quizCount").value)),index:0,correct:0,selected:null};render();focusResult(".quiz-q");break}
 case "next-question":if(quiz&&quiz.selected!==null){quiz.index++;quiz.selected=null;if(quiz.index===quiz.questions.length)finishQuiz();else render();focusResult(".quiz-q")}break;
 case "end-quiz":if(confirm("End this practice session? Unfinished sessions are not saved.")){quiz=null;render();focusResult('[data-action="start-quiz"]')}break;
 case "reset-quiz":quiz=null;render();focusResult('[data-action="start-quiz"]');break;
 case "reveal":flash.shown=true;render();focusResult("#flashcard-answer");break;
 case "review-again":case "review-good":{const id=flash.id,good=el.dataset.action==="review-good";flash=null;mutate(()=>state.reviews[id]=C.scheduleReview(state.reviews[id],good),true);notify(good?"Review scheduled.":"Scheduled for tomorrow.");focusResult("#flashcard-question");break}
 case "export":backup();break;
 case "import":$("#importFile").click();break;
 case "reset":if(confirm("Reset all local study data? This cannot be undone without a backup.")){state=C.EMPTY();flash=quiz=null;save();render();notify("Study data reset.")}break;
 }
});
document.addEventListener("change",async e=>{const el=e.target;if(el.dataset.topic){mutate(()=>{state.completed=el.checked?[...new Set([...state.completed,el.dataset.topic])]:state.completed.filter(id=>id!==el.dataset.topic)},el.checked);focusResult(`[data-topic="${CSS.escape(el.dataset.topic)}"]`);return}if(el.dataset.task){mutate(()=>{const t=state.tasks.find(t=>t.id===el.dataset.task);if(t)t.done=el.checked},el.checked);focusResult(`[data-task="${CSS.escape(el.dataset.task)}"]`);return}if(el.id==="importFile"){const f=el.files[0];if(!f)return;try{if(f.size>5*1024*1024)throw Error("Backup must be smaller than 5 MB.");const imported=C.normalize(JSON.parse(await f.text()));if(confirm("Replace all local study data with this backup?")){state=imported;flash=quiz=null;save();render();notify("Backup imported.")}}catch(err){notify("Could not import: "+err.message)}el.value=""}})
document.addEventListener("input",e=>{if(e.target.id==="noteSearch"){noteQuery=e.target.value;const found=state.notes.filter(n=>[n.title,n.body,subject(n.subject)].join(" ").toLowerCase().includes(noteQuery.toLowerCase()));$("#noteResults").innerHTML=renderNotes(found)}});
window.addEventListener("hashchange",changeRoute);$("#todayLabel").textContent=new Date().toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short"});changeRoute();
})();
