/* Lightweight DOM-contract smoke tests. Real-browser end-to-end tests remain a roadmap item. */
const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
function harness(){
 const elements={},handlers={},storage={};
 let focused;
 const element=(selector)=>elements[selector]??=( {innerHTML:"",textContent:"",value:"",setAttribute(name,value){this[name]=value},addEventListener(name,fn){handlers[name]=fn},classList:{add(){},remove(){},toggle(){}},parentElement:{classList:{remove(){}}},focus(){focused=selector},showModal(){},close(){}} );
 const scope={console,URL,Date,Math,CSS:{escape:String},setTimeout:()=>0,clearTimeout:()=>{},confirm:()=>true,localStorage:{getItem:k=>storage[k]||null,setItem:(k,v)=>storage[k]=v},document:{querySelector:element,addEventListener:(name,fn)=>handlers[name]=fn},location:{hash:"#dashboard"},window:{addEventListener:(name,fn)=>handlers[name]=fn,scrollTo(){}}};
 scope.addEventListener=scope.window.addEventListener; scope.scrollTo=scope.window.scrollTo; scope.window=scope;
 vm.createContext(scope);
 for(const file of ["data.js","core.js","app.js"])vm.runInContext(fs.readFileSync(path.join(__dirname,"../src",file),"utf8"),scope,{filename:file});
 const go=(hash)=>{scope.location.hash="#"+hash;handlers.hashchange()};
 const click=(dataset)=>handlers.click({target:{closest:s=>s==="button"?{dataset}:null}});
 const change=(dataset,checked)=>handlers.change({target:{dataset,checked}});
 return {elements,storage,go,click,change,element,focused:()=>focused};
}
test("app renders all routes and persists checklist changes",()=>{
 const h=harness();
 assert.match(h.elements["#view"].innerHTML,/Your study dashboard/);
 h.go("syllabus");assert.match(h.elements["#view"].innerHTML,/Constitution and fundamental rights/);
 h.change({topic:"polity:0"},true);
 h.go("dashboard");assert.match(h.elements["#view"].innerHTML,/1\/40/);
 assert.deepEqual(JSON.parse(h.storage["upsc-openprep-state-v1"]).completed,["polity:0"]);
 for(const route of ["planner","notes","quiz","revision","resources","settings"]){h.go(route); assert.ok(h.elements["#view"].innerHTML.includes("<h1>"))}
});
test("practice session and flashcard actions update progress",()=>{
 const h=harness();h.go("quiz");h.element("#quizSubject").value="ethics";h.element("#quizCount").value="5";h.click({action:"start-quiz"});h.click({answer:"0"});assert.match(h.elements["#view"].innerHTML,/Correct/);h.click({action:"next-question"});assert.match(h.elements["#view"].innerHTML,/1 of 1 correct/);
 h.go("revision");h.click({action:"reveal"});h.click({action:"review-good"});assert.match(h.elements["#view"].innerHTML,/7 cards due/);
 const s=JSON.parse(h.storage["upsc-openprep-state-v1"]);assert.equal(s.attempts[0].correct,1);assert.ok(s.reviews.f1.due);
});

test("checklist and study controls keep a keyboard focus target after rendering",()=>{
 const h=harness();
 h.go("syllabus");
 h.change({topic:"polity:0"},true);
 assert.equal(h.focused(),'[data-topic="polity:0"]');
 h.go("quiz");
 h.element("#quizSubject").value="ethics";
 h.element("#quizCount").value="5";
 h.click({action:"start-quiz"});
 assert.equal(h.focused(),".quiz-q");
 h.click({answer:"0"});
 assert.equal(h.focused(),'[data-action="next-question"]');
 h.go("revision");
 h.click({action:"reveal"});
 assert.equal(h.focused(),"#flashcard-answer");
 h.click({action:"review-good"});
 assert.equal(h.focused(),"#flashcard-question");
});
