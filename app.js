(() => {
"use strict";
const $=id=>document.getElementById(id);
const screens=["welcome","consent","assessment","report","childTest","adultAssessment"];
const state={stage:0,answers:{},notes:{home:"",school:"",duration:"",impact:"",support:""},reportText:"",childSummary:null,parentReportReady:false};
let pendingParentResume=null;
const scale=["כמעט אף פעם","לעיתים רחוקות","לפעמים","לעיתים קרובות"];
const questions=[
["הילד/ה מצליח/ה להישאר עם משימה עד סופה.","מיקוד",true],
["רעשים, תנועה או שיחות בסביבה מסיטים את תשומת הלב של הילד/ה.","מיקוד"],
["הילד/ה עובר/ת בין כמה דברים בלי להשלים אותם.","מיקוד"],
["גם כשמשהו מעניין את הילד/ה, קשה לו/לה לשמור על רצף לאורך זמן.","מיקוד"],
["הילד/ה מפספס/ת פרטים בהוראות או במשימות.","מיקוד"],
["הילד/ה מתקשה להתחיל משימה גם כשההוראות ברורות.","התחלה"],
["הילד/ה מתקשה להיערך למשימה ולנהל את הזמן הנדרש לה.","התארגנות"],
["הילד/ה מצליח/ה לפרק משימה גדולה לשלבים קטנים וברורים.","התארגנות",true],
["הילד/ה זוכר/ת מה תכנן/ה לעשות בלי להזדקק לתזכורת.","זיכרון",true],
["הילד/ה שוכח/ת פרטים או הוראות שנאמרו זמן קצר קודם לכן.","זיכרון"],
["כשיש כמה הוראות ברצף, קשה לילד/ה לזכור את כולן.","זיכרון"],
["הילד/ה מצליח/ה לחזור למשימה אחרי הפרעה קצרה.","התמדה",true],
["במשימות ארוכות הילד/ה מאבד/ת עניין או מתעייף/ת מהר.","התמדה"],
["הילד/ה בודק/ת את העבודה ומבחין/ה בטעויות לפני סיום.","בקרה",true],
["הילד/ה מאבד/ת חפצים או מתקשה לזכור היכן הניח/ה אותם.","התארגנות"],
["היכולת של הילד/ה להתרכז משתנה לפי המקום, השעה או סוג הפעילות.","הקשר"]
];
let toastTimer;
function show(name){screens.concat(["vaultScreen"]).forEach(s=>{const el=$(s);if(el)el.classList.toggle("hidden",s!==name);});window.scrollTo({top:0,behavior:"smooth"});}
function persistDraft(){window.dispatchEvent(new CustomEvent("keshev:draft",{detail:{kind:"parent",draft:{stage:state.stage,answers:state.answers,notes:state.notes,age:$("childAge").value,contexts:Array.from(document.querySelectorAll("input[name=context]:checked")).map(x=>x.value)}}}));}
window.KeshevApp={getDraft:()=>({stage:state.stage,answers:state.answers,notes:state.notes,age:$("childAge").value,contexts:Array.from(document.querySelectorAll("input[name=context]:checked")).map(x=>x.value)}),restoreDraft:d=>{if(!d||!d.answers||!d.notes)return false;pendingParentResume=d;$("consentCheck").checked=false;$("consentContinue").disabled=true;show("consent");return true;}};
function toast(m){const t=$("toast");t.textContent=m;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2600);}
function escapeHtml(v){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
$("beginBtn").addEventListener("click",()=>show("consent"));
$("childBeginBtn").addEventListener("click",()=>{childReset();show("childTest");});
$("childBack").addEventListener("click",()=>show("welcome"));
$("consentCheck").addEventListener("change",e=>$("consentContinue").disabled=!e.target.checked);
$("consentContinue").addEventListener("click",()=>{if(pendingParentResume){const d=pendingParentResume;pendingParentResume=null;state.stage=Math.max(0,Math.min(2,Number(d.stage)||0));state.answers=d.answers||{};state.notes=d.notes||state.notes;$("childAge").value=d.age||"";document.querySelectorAll("input[name=context]").forEach(x=>x.checked=(d.contexts||[]).includes(x.value));}else{state.stage=0;}renderStage();show("assessment");});
$("restartTop").addEventListener("click",reset);
$("restartReport").addEventListener("click",reset);
function renderStage(){
const titles=["שאלון תצפית להורה","דוגמאות מהיום־יום","משך והשפעה"];
const desc=["בחר/י את התשובה שמתארת בצורה הטובה ביותר את מה שראית אצל הילד/ה בתקופה האחרונה.","תעד/י דוגמאות ממשיות מהבית וממסגרות נוספות, ככל שידוע לך.","תעד/י את משך הזמן ואת ההשפעה על חיי היום־יום."];
$("stageTitle").textContent=titles[state.stage];$("stageEyebrow").textContent="שלב "+(state.stage+1)+" מתוך 3";$("stageDescription").textContent=desc[state.stage];
$("progressFill").style.width=((state.stage+1)/3*100)+"%";$("progressText").textContent="שלב "+(state.stage+1)+" מתוך 3";
$("stepList").querySelectorAll("li").forEach((li,i)=>{li.classList.toggle("active",i===state.stage);li.classList.toggle("done",i<state.stage);});
$("stageBack").style.visibility=state.stage===0?"hidden":"visible";$("stageNext").textContent=state.stage===2?"הצגת הסיכום":"המשך";
if(state.stage===0)renderQuestions();if(state.stage===1)renderExamples();if(state.stage===2)renderImpact();persistDraft();
}
function renderQuestions(){
$("stageContent").innerHTML=questions.map((q,i)=>'<article class="question-card"><h3><span class="question-number">'+String(i+1).padStart(2,"0")+'</span>'+q[0]+'</h3><div class="answers" role="group" aria-label="תשובות לשאלה '+(i+1)+'">'+scale.map((s,j)=>'<button type="button" class="answer '+(state.answers[i]===j?"selected":"")+'" data-q="'+i+'" data-v="'+j+'">'+s+'</button>').join("")+'</div></article>').join("");
$("stageContent").querySelectorAll(".answer").forEach(b=>b.addEventListener("click",()=>{state.answers[b.dataset.q]=Number(b.dataset.v);renderQuestions();persistDraft();}));
}
function renderExamples(){
$("stageContent").innerHTML='<div class="task-card"><span class="report-pill">שלב 2 · דוגמאות מהיום־יום</span><h3>תעד/י דוגמאות שראית בפועל</h3><p class="task-instructions">תיאור קצר של מצבים ממשיים עוזר להבין את ההקשר. אין צורך לציין שמות או פרטים מזהים. אפשר להשאיר שדה ריק.</p><label for="homeExample">דוגמה מהבית או מהשגרה</label><textarea id="homeExample" class="observation-input" rows="4" placeholder="למשל: בזמן הכנת שיעורי בית..."></textarea><label for="schoolExample">דוגמה ממסגרת לימודית או חברתית (אם ידועה לך)</label><textarea id="schoolExample" class="observation-input" rows="4" placeholder="למשל: לפי דיווח הצוות החינוכי..."></textarea></div>';
$("homeExample").value=state.notes.home;$("schoolExample").value=state.notes.school;
$("homeExample").addEventListener("input",e=>{state.notes.home=e.target.value;persistDraft();});$("schoolExample").addEventListener("input",e=>{state.notes.school=e.target.value;persistDraft();});
}
function renderImpact(){
$("stageContent").innerHTML='<div class="task-card"><span class="report-pill">שלב 3 · משך והשפעה</span><h3>כמה זמן אתם מבחינים בדפוס, ועד כמה הוא משפיע?</h3><p class="task-instructions">בחר/י את התיאור הקרוב ביותר. אין כאן תשובה נכונה או ציון; המידע נועד לסייע בשיחה מקצועית.</p><label for="durationSelect">משך הזמן שבו שמתם לב לקשיים</label><select id="durationSelect" class="observation-select"><option value="">לא בטוח/ה</option><option>פחות מחודש</option><option>חודש עד חצי שנה</option><option>יותר מחצי שנה</option><option>לאורך כמה שנים</option></select><label for="impactSelect">השפעה על חיי היום־יום</label><select id="impactSelect" class="observation-select"><option value="">לא בטוח/ה</option><option>כמעט שאינה מפריעה</option><option>מפריעה לעיתים</option><option>מפריעה באופן תדיר</option><option>מקשה באופן משמעותי בכמה תחומים</option></select><label for="supportNotes">מה עוזר לילד/ה, או באילו תנאים קל יותר?</label><textarea id="supportNotes" class="observation-input" rows="4"></textarea></div>';
$("durationSelect").value=state.notes.duration;$("impactSelect").value=state.notes.impact;$("supportNotes").value=state.notes.support||"";
$("durationSelect").addEventListener("change",e=>{state.notes.duration=e.target.value;persistDraft();});$("impactSelect").addEventListener("change",e=>{state.notes.impact=e.target.value;persistDraft();});$("supportNotes").addEventListener("input",e=>{state.notes.support=e.target.value;persistDraft();});
}
$("stageBack").addEventListener("click",()=>{if(state.stage>0){state.stage--;renderStage();}});
$("stageNext").addEventListener("click",()=>{if(state.stage===0&&Object.keys(state.answers).length<questions.length){toast("נותרו "+(questions.length-Object.keys(state.answers).length)+" שאלות ללא מענה.");return;}if(state.stage===2){buildReport();show("report");return;}state.stage++;renderStage();});
function domainSummary(){const d={};questions.forEach((q,i)=>{d[q[1]]??=[];let v=state.answers[i];if(q[2])v=3-v;d[q[1]].push({question:q[0],value:v,response:scale[state.answers[i]]});});return Object.entries(d).map(([name,items])=>({name,items,total:items.length,often:items.filter(x=>x.value===3).length,sometimes:items.filter(x=>x.value===2).length,rare:items.filter(x=>x.value<=1).length}));}
/* Report cards expose item-level answers alongside descriptive domain distributions. */
function buildReport(){
const summaries=domainSummary(),cards=summaries.map(d=>'<article class="report-card"><span class="report-pill">'+d.name+'</span><h3>התפלגות התשובות</h3><p>״לעיתים קרובות״: '+d.often+' מתוך '+d.total+'; ״לפעמים״: '+d.sometimes+'; ״לעיתים רחוקות או כמעט אף פעם״: '+d.rare+'. בסעיפים שנוסחו כחוזקה, התשובה הותאמה לצורך סיכום התחום בלבד. אין כאן סף אבחוני או השוואה לנורמה.</p><div class="distribution-bar" role="img" aria-label="התפלגות התשובות בתחום '+d.name+'"><span style="width:'+(d.often/d.total*100)+'%" title="לעיתים קרובות"></span><span style="width:'+(d.sometimes/d.total*100)+'%" title="לפעמים"></span><span style="width:'+(d.rare/d.total*100)+'%" title="לעיתים רחוקות או כמעט אף פעם"></span></div><details class="item-response-details"><summary>הצגת התשובה לכל סעיף בתחום</summary><ol>'+d.items.map(x=>'<li><span>'+escapeHtml(x.question)+'</span><strong>'+escapeHtml(x.response)+'</strong></li>').join("")+'</ol></details><p class="chart-legend">ההתפלגות מסכמת את התשובות בתחום ואינה מדד רפואי.</p></article>').join("");
const age=$("childAge").value||"לא צוין",contexts=Array.from(document.querySelectorAll("input[name=context]:checked")).map(x=>x.value),contextText=contexts.length?contexts.join(", "):"לא צוינו";
const note=(l,v)=>v?'<p><strong>'+l+':</strong><br>'+escapeHtml(v).replace(/\n/g,"<br>")+'</p>':"";
const detail='<article class="report-card wide"><span class="report-pill">הקשר התצפית</span><h3>פרטי רקע כלליים</h3><p>טווח גיל: '+escapeHtml(age)+'. מסגרות: '+escapeHtml(contextText)+'.</p>'+note("דוגמה מהבית",state.notes.home)+note("דוגמה ממסגרת נוספת",state.notes.school)+note("מה עוזר לילד/ה",state.notes.support)+'<p><strong>משך:</strong> '+escapeHtml(state.notes.duration||"לא צוין")+' · <strong>השפעה:</strong> '+escapeHtml(state.notes.impact||"לא צוינה")+'</p></article>';
const c=state.childSummary;
const childCard=c?'<article class="report-card wide"><span class="report-pill">משימות מובנות לילד/ה</span><h3>מדדי ביצוע ותצפית</h3><p>קשב מתמשך: זוהו '+c.attention.hits+' מטרות; לא זוהו '+c.attention.omissions+' מטרות; נמנו '+c.attention.correctRejects+' הימנעויות נכונות מתגובה; נרשמו '+c.attention.commissions+' תגובות לגירוי שאינו מטרה; זמן תגובה ממוצע '+c.attention.meanRt+' מ״ש ושונות '+c.attention.variability+' מ״ש.</p><p>תגובה ועצירה: זוהו '+c.inhibition.hits+' מטרות; לא זוהו '+c.inhibition.omissions+' מטרות; נמנו '+c.inhibition.correctRejects+' הימנעויות נכונות; נרשמו '+c.inhibition.commissions+' תגובות לגירוי שיש להתעלם ממנו.</p><p>החלפת כלל: '+c.switching.correct+' מתוך '+c.switching.total+' תגובות תואמות לכלל; זיכרון רצף: '+c.memory.correct+' מתוך '+c.memory.total+ ' רצפים.</p><p>תצפית במהלך המפגש: בקשות לחזרה על הוראה '+c.observation.repeat+'; הפסקות '+c.observation.breaks+'; תזכורות '+c.observation.prompts+'; הפרעות סביבתיות '+c.observation.interruptions+'.</p><p>משך מפגש: '+c.duration+' שניות. המדדים מתארים את המפגש המסוים בלבד, ואינם ציונים קליניים.</p></article>':"";
$("reportContent").innerHTML='<div class="report-grid">'+cards+detail+childCard+'<article class="report-card wide"><h3>המשך</h3><p>אפשר להביא את התיעוד לשיחה עם איש מקצוע מוסמך. הכלי אינו קובע אם יש ADHD ואינו מחליף הערכה מקצועית.</p></article></div>';
state.parentReportReady=true;
state.reportText="מפת הקשב — דוח תצפית הורי\nטווח גיל: "+age+"\nמסגרות: "+contextText+"\nמשך: "+(state.notes.duration||"לא צוין")+"\nהשפעה: "+(state.notes.impact||"לא צוינה")+"\n\n"+summaries.map(d=>d.name+": לעיתים קרובות "+d.often+"/"+d.total+", לפעמים "+d.sometimes+", לעיתים רחוקות/כמעט אף פעם "+d.rare).join("\n")+"\n\nדוגמה מהבית: "+(state.notes.home||"לא נמסרה")+"\nדוגמה ממסגרת: "+(state.notes.school||"לא נמסרה")+"\nמה עוזר: "+(state.notes.support||"לא נמסר")+"\n\nהבהרה: שאלון תצפית בלבד, לא כלי אבחוני.";
if(c)state.reportText+="\n\nמשימות הילד/ה — קשב מתמשך: מטרות שזוהו "+c.attention.hits+", מטרות שלא זוהו "+c.attention.omissions+", הימנעויות נכונות "+c.attention.correctRejects+", תגובות עודפות "+c.attention.commissions+", זמן תגובה ממוצע "+c.attention.meanRt+" מ״ש, שונות זמן תגובה "+c.attention.variability+" מ״ש; תגובה ועצירה: מטרות שזוהו "+c.inhibition.hits+", מטרות שלא זוהו "+c.inhibition.omissions+", הימנעויות נכונות "+c.inhibition.correctRejects+", תגובות עודפות "+c.inhibition.commissions+"; החלפת כלל "+c.switching.correct+"/"+c.switching.total+"; זיכרון רצף "+c.memory.correct+"/"+c.memory.total+"; בקשות חזרה "+c.observation.repeat+", הפסקות "+c.observation.breaks+", תזכורות "+c.observation.prompts+", הפרעות "+c.observation.interruptions+". תיאור בלבד, ללא נורמות או משמעות אבחונית.";
}
$("printReport").addEventListener("click",()=>window.print());
$("saveParentReport").addEventListener("click",()=>window.KeshevVault?.saveReport({type:"תצפית הורה",title:"מפגש תצפית",text:state.reportText}));
$("copyReport").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(state.reportText);toast("הסיכום הועתק.");}catch(e){toast("אפשר להשתמש בהדפסה ושמירה כ־PDF.");}});
$("startChildFromReport").addEventListener("click",()=>{childReset();show("childTest");});

/* Structured, neutral tasks. These are original observation exercises, not a clinical instrument. */
const child={age:"",phase:0,index:0,trial:null,results:{attention:[],inhibition:[],switching:[],memory:[]},observation:{repeat:0,breaks:0,prompts:0,interruptions:0},started:0,taskStarted:0,sequence:[],memoryRound:0};
let taskTimer=null,trialTimer=null;
const cancelTimers=()=>{clearTimeout(taskTimer);clearTimeout(trialTimer);taskTimer=trialTimer=null;};
function childReset(){
cancelTimers();Object.assign(child,{age:"",phase:0,index:0,trial:null,results:{attention:[],inhibition:[],switching:[],memory:[]},observation:{repeat:0,breaks:0,prompts:0,interruptions:0},started:0,taskStarted:0,sequence:[],memoryRound:0});
if($("childAgeSelect"))$("childAgeSelect").value="";if($("adultPermission"))$("adultPermission").checked=false;if($("childWilling"))$("childWilling").checked=false;if($("childStart"))$("childStart").disabled=true;renderChildWelcome();
}
function childHeader(title,description){$("childTitle").textContent=title;$("childIntro").textContent=description;}
function renderChildWelcome(){
childHeader("מפגש משימות מובנה","ארבע משימות קצרות בתנאים אחידים ככל האפשר. אין ניקוד, אנימציות, צלילים או פרסים. המבוגר מלווה ומתעד את תנאי המפגש.");
$("childContent").innerHTML='<div class="task-card"><h2>הכנה למפגש</h2><p>יש לבחור מקום שקט, להניח את המכשיר על משטח יציב ולוודא שהילד/ה מבין/ה את ההוראות. מומלץ לא לבצע מיד לאחר פעילות מעייפת. אין צורך למהר, ואין משמעות רפואית לתוצאה.</p><label for="childAgeSelect">טווח גיל</label><select id="childAgeSelect" class="observation-select"><option value="">בחירת טווח גיל</option><option value="4–6">4–6</option><option value="7–9">7–9</option><option value="10–12">10–12</option><option value="13–17">13–17</option></select><label class="consent-check"><input id="adultPermission" type="checkbox"><span>מבוגר אחראי אישר את המפגש ונמצא בסביבה.</span></label><label class="consent-check"><input id="childWilling" type="checkbox"><span>אני רוצה להשתתף. אפשר לעצור בכל עת.</span></label><p class="task-instructions">המשימות אינן מבחן MOXO, אינן מתוקפות קלינית ואינן מאבחנות או שוללות ADHD. זמני תגובה בדפדפן מושפעים מהמכשיר ומהחיבור.</p><div class="button-row"><button class="button button-primary" id="childStart" type="button" disabled>התחלת המפגש</button><button class="button button-quiet" id="childBack" type="button">חזרה</button></div></div>';
$("childAgeSelect").addEventListener("change",updateChildStart);$("adultPermission").addEventListener("change",updateChildStart);$("childWilling").addEventListener("change",updateChildStart);$("childStart").addEventListener("click",startChild);$("childBack").addEventListener("click",()=>show("welcome"));
}
function updateChildStart(){$("childStart").disabled=!($("childAgeSelect").value&&$("adultPermission").checked&&$("childWilling").checked);}
function startChild(){child.age=$("childAgeSelect").value;child.started=performance.now();child.phase=1;renderTaskIntro(1);}
function renderTaskIntro(n){
const tasks=[
["משימה 1 מתוך 4 — הבחנה במטרה","בכל פעם יופיע סימן אחד. לחצו על הכפתור רק כאשר מופיע עיגול מלא. כאשר מופיע סימן אחר, לא לוחצים. נסו לעבוד לפי הכלל לאורך כל הרצף."],
["משימה 2 מתוך 4 — תגובה ועצירה","לחצו רק כאשר מופיע ריבוע. כאשר מופיע משולש, יש להמתין ולא ללחוץ. המשימה בודקת את היכולת לפעול לפי כלל פשוט גם כאשר הגירויים מתחלפים."],
["משימה 3 מתוך 4 — החלפת כלל","בכל מקטע יופיע כלל אחר. קראו את הכלל בראש המסך ובחרו את הצורה המתאימה. הכלל מתחלף בין המקטעים."],
["משימה 4 מתוך 4 — זכירת רצף","יוצגו רצפי צורות קצרים. לאחר שהרצף ייעלם, בחרו את הצורות באותו סדר. אפשר לבקש הפסקה לפני המשך."]
];
const [title,desc]=tasks[n-1];childHeader(title,desc);
$("childContent").innerHTML='<div class="task-card structured-intro"><p class="task-instructions">לפני כל משימה יוצג תרגול קצר. התרגול אינו נכלל בתיעוד. אם ההוראה אינה ברורה, המבוגר יכול להסביר שוב לפני תחילת המדידה.</p><div class="task-meta"><span>משימה '+n+' מתוך 4</span><span>אין ציון או דירוג</span></div><div class="button-row"><button class="button button-primary" id="taskPractice" type="button">התחלת תרגול</button><button class="button button-quiet" id="stopChild" type="button">עצירה</button></div></div>';
$("taskPractice").addEventListener("click",()=>{if(n===1||n===2)runSignalTask(n,true);else if(n===3)runSwitchTask(true);else runMemoryTask(true);});$("stopChild").addEventListener("click",stopChild);
}
function taskStimulus(symbol,label,sub=""){
$("childContent").innerHTML='<div class="task-card structured-task"><div class="task-meta"><span>משימה '+child.phase+' מתוך 4</span><span>פריט '+(child.index+1)+'</span></div><p class="task-instructions">'+label+'</p><div class="stimulus-stage" aria-live="polite"><div class="stimulus-symbol">'+symbol+'</div><small>'+sub+'</small></div><div class="response-area"><button class="button button-primary" id="respondBtn" type="button">הסימן המבוקש הופיע</button><p class="task-instructions">אם לא הופיע הסימן המבוקש, אין ללחוץ.</p></div><div class="button-row"><button class="button button-quiet" id="pauseChild" type="button">הפסקה</button><button class="button button-quiet" id="stopChild" type="button">עצירה וסיום</button></div></div>';
$("respondBtn").addEventListener("click",()=>recordResponse());$("pauseChild").addEventListener("click",pauseChild);$("stopChild").addEventListener("click",stopChild);
}
function runSignalTask(n,practice=false){
cancelTimers();child.phase=n;child.index=0;child.taskStarted=performance.now();
const total=practice?4:(n===1?32:24);
const target=n===1?"●":"■",nonTarget=n===1?["▲","■","◆"]:["▲","●","◆"];
const targetCount=Math.round(total*0.25);
const targetFlags=practice?Array.from({length:total},(_,i)=>i%2===0):Array.from({length:total},(_,i)=>i<targetCount);
if(!practice){for(let i=targetFlags.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[targetFlags[i],targetFlags[j]]=[targetFlags[j],targetFlags[i]];}}
const trials=Array.from({length:total},(_,i)=>({target:targetFlags[i],symbol:""}));
trials.forEach(t=>t.symbol=t.target?target:nonTarget[(Math.random()*nonTarget.length)|0]);
child.trial={n,practice,trials,index:0,current:null,responded:false,shownAt:0,deadline:null};
showSignalTrial();
}
function showSignalTrial(){
const t=child.trial;if(t.index>=t.trials.length){finishSignal();return;}
const item=t.trials[t.index];t.current=item;t.responded=false;t.shownAt=performance.now();
taskStimulus(item.symbol,t.n===1?"לחצו רק כאשר מופיע עיגול מלא.": "לחצו רק כאשר מופיע ריבוע.");
const btn=$("respondBtn");btn.disabled=false;
trialTimer=setTimeout(()=>{if(!t.responded){t.responded=true;const responseButton=$("respondBtn");if(responseButton)responseButton.disabled=true;if(!t.practice)t.trials[t.index].outcome=item.target?"omission":"correct_reject";nextSignal();}},child.age==="4–6"?1400:child.age==="7–9"?1150:900);
}
function recordResponse(){
const t=child.trial;if(!t||t.responded)return;t.responded=true;clearTimeout(trialTimer);
const rt=Math.round(performance.now()-t.shownAt);if(!t.practice)t.current.outcome=t.current.target?"hit":"commission",t.current.rt=rt;
nextSignal();
}
function nextSignal(){const t=child.trial;t.index++;taskTimer=setTimeout(showSignalTrial,child.age==="4–6"?700:child.age==="7–9"?550:450);}
function finishSignal(){
const t=child.trial;
if(t.practice){renderTaskIntro(t.n===1?1:2);childHeader("תרגול הסתיים","כעת מתחילה המשימה עצמה. שימו לב לכלל והגיבו רק כאשר מופיע הסימן המבוקש.");$("childContent").innerHTML='<div class="task-card"><p>התרגול הסתיים. האם ההוראה ברורה?</p><div class="button-row"><button class="button button-primary" id="beginMeasured" type="button">התחלת המשימה</button><button class="button button-secondary" id="repeatInstruction" type="button">חזרה על ההוראה</button><button class="button button-quiet" id="stopChild" type="button">עצירה</button></div></div>';$("beginMeasured").addEventListener("click",()=>runSignalTask(t.n,false));$("repeatInstruction").addEventListener("click",()=>renderTaskIntro(t.n));$("stopChild").addEventListener("click",stopChild);return;}
const arr=t.trials,targets=arr.filter(x=>x.target),non=arr.filter(x=>!x.target);
const res={correct:arr.filter(x=>x.outcome==="hit"||x.outcome==="correct_reject").length,omissions:arr.filter(x=>x.outcome==="omission").length,commissions:arr.filter(x=>x.outcome==="commission").length,rts:arr.filter(x=>x.outcome==="hit").map(x=>x.rt)};
res.hits=arr.filter(x=>x.outcome==="hit").length;res.correctRejects=arr.filter(x=>x.outcome==="correct_reject").length;res.meanRt=res.rts.length?Math.round(res.rts.reduce((a,b)=>a+b,0)/res.rts.length):0;res.variability=res.rts.length>1?Math.round(Math.sqrt(res.rts.reduce((s,x)=>s+x*x,0)/res.rts.length-Math.pow(res.rts.reduce((s,x)=>s+x,0)/res.rts.length,2))):0;
child.results[t.n===1?"attention":"inhibition"]=res;
if(t.n===1)renderTaskIntro(2);else renderTaskIntro(3);
}
function runSwitchTask(practice=false){
cancelTimers();child.phase=3;child.index=0;const total=practice?4:16;
const shapes=["●","■","▲"];const trials=Array.from({length:total},(_,i)=>{const rule=Math.floor(i/4)%2===0?"בחרו עיגול":"בחרו ריבוע";const options=shapes.slice();const target=rule==="בחרו עיגול"?"●":"■";const shown=options[(Math.random()*options.length)|0];return {rule,shown,target,options,correct:shown===target};});
child.trial={practice,trials,index:0,correct:0};showSwitchTrial();
}
function showSwitchTrial(){
const t=child.trial;if(t.index>=t.trials.length){if(t.practice){childHeader("תרגול הסתיים","כעת מתחילה המשימה. קראו את הכלל מחדש בכל מקטע.");$("childContent").innerHTML='<div class="task-card"><p>האם הכלל ברור?</p><button class="button button-primary" id="beginMeasured">התחלת המשימה</button><button class="button button-secondary" id="repeatInstruction">חזרה על ההוראה</button><button class="button button-quiet" id="stopChild">עצירה</button></div>';$("beginMeasured").addEventListener("click",()=>runSwitchTask(false));$("repeatInstruction").addEventListener("click",()=>renderTaskIntro(3));$("stopChild").addEventListener("click",stopChild);}else{child.results.switching={correct:child.trial.correct,total:child.trial.trials.length};renderTaskIntro(4);}return;}
const x=t.trials[t.index];childHeader("משימה 3 מתוך 4 — החלפת כלל","קראו את הכלל שמופיע בראש המסך ובחרו עיגול או ריבוע בהתאם להוראה. ההוראה מתחלפת בין המקטעים.");
$("childContent").innerHTML='<div class="task-card structured-task"><div class="task-meta"><span>פריט '+(t.index+1)+' מתוך '+t.trials.length+'</span><span>החלפת כלל</span></div><h2 class="rule-banner">הכלל: '+x.rule+'</h2><div class="rule-options">'+x.options.map(s=>'<button class="rule-option" data-choice="'+s+'">'+s+'</button>').join("")+'</div><button class="button button-quiet" id="stopChild">עצירה</button></div>';
$("childContent").querySelectorAll("[data-choice]").forEach(b=>b.addEventListener("click",()=>{if(!t.practice&&b.dataset.choice===x.target)t.correct++;t.index++;taskTimer=setTimeout(showSwitchTrial,300);}));
$("stopChild").addEventListener("click",stopChild);
}
function runMemoryTask(practice=false){
cancelTimers();child.phase=4;child.index=0;child.trial={practice,correct:0,total:practice?1:4};showMemoryTrial();
}
function showMemoryTrial(){
const t=child.trial;if(t.index>=t.total){if(t.practice){childHeader("תרגול הסתיים","כעת מתחילה משימת הזיכרון.");$("childContent").innerHTML='<div class="task-card"><p>מוכנים?</p><button class="button button-primary" id="beginMeasured">התחלת המשימה</button><button class="button button-secondary" id="repeatInstruction">חזרה על ההוראה</button><button class="button button-quiet" id="stopChild">עצירה</button></div>';$("beginMeasured").addEventListener("click",()=>runMemoryTask(false));$("repeatInstruction").addEventListener("click",()=>renderTaskIntro(4));$("stopChild").addEventListener("click",stopChild);}else{child.results.memory={correct:t.correct,total:t.total};renderObserverForm();}return;}
const len=child.age==="4–6"?2:child.age==="7–9"?3:4;const seq=Array.from({length:len},()=>["●","■","▲","◆"][(Math.random()*4)|0]);t.sequence=seq;
childHeader("משימה 4 מתוך 4 — זכירת רצף","התבוננו ברצף. לאחר שיוסתר, בחרו את הסימנים באותו הסדר.");
$("childContent").innerHTML='<div class="task-card structured-task"><div class="task-meta"><span>רצף '+(t.index+1)+' מתוך '+t.total+'</span><span>זכירת סדר</span></div><div id="memoryShow" class="sequence-display">'+seq.join("　")+'</div><p id="memoryPrompt" class="task-instructions">הרצף יוצג לזמן קצר.</p><button class="button button-quiet" id="stopChild">עצירה</button></div>';
$("stopChild").addEventListener("click",stopChild);
taskTimer=setTimeout(()=>{if(! $("memoryShow"))return;$("memoryShow").textContent="הרצף הוסתר";$("memoryPrompt").textContent="בחרו את הסימנים לפי הסדר.";let picked=[];const options=["●","■","▲","◆"];$("childContent").insertAdjacentHTML("beforeend",'<div class="sequence-choices">'+options.map(s=>'<button class="sequence-choice" data-mem="'+s+'">'+s+'</button>').join("")+'</div>');
$("childContent").querySelectorAll("[data-mem]").forEach(b=>b.addEventListener("click",()=>{picked.push(b.dataset.mem);if(picked.length===seq.length){$("childContent").querySelectorAll("[data-mem]").forEach(x=>x.disabled=true);if(picked.every((s,i)=>s===seq[i]))t.correct++;t.index++;taskTimer=setTimeout(showMemoryTrial,450);}}));},2600);
}
function renderObserverForm(){
childHeader("תיעוד תנאי המפגש","המבוגר המלווה מתעד כעת מה התרחש במהלך המשימות. יש לספור אירועים שנצפו בפועל בלבד.");
const fields=[["repeat","בקשות לחזרה על הוראה"],["breaks","הפסקות במהלך המפגש"],["prompts","תזכורות או הכוונה מצד המבוגר"],["interruptions","הפרעות חיצוניות (רעש, כניסה לחדר וכדומה)"]];
$("childContent").innerHTML='<div class="task-card"><h2>תצפית המבוגר</h2><p class="task-instructions">אין לפרש את האירועים. יש לתעד רק את מספר הפעמים שבהן התרחשו. אם לא נצפה אירוע, השאירו 0.</p>'+fields.map(([k,l])=>'<label class="observer-field">'+l+'<input class="observation-input" type="number" min="0" max="99" id="obs_'+k+'" value="'+child.observation[k]+'"></label>').join("")+'<label>הערת הקשר (למשל רעש או עייפות; ללא פרטים מזהים)<textarea id="obsContext" class="observation-input" rows="3"></textarea></label><div class="button-row"><button class="button button-primary" id="finishChild" type="button">הפקת סיכום המפגש</button><button class="button button-quiet" id="stopChild" type="button">עצירה</button></div></div>';
$("finishChild").addEventListener("click",()=>{fields.forEach(([k])=>child.observation[k]=Math.max(0,Math.min(99,Number($("obs_"+k).value)||0)));child.observation.context=$("obsContext").value;renderChildResults();});$("stopChild").addEventListener("click",stopChild);
}
function childSummaryText(c){return "מפת הקשב — סיכום משימות מובנות\\nקשב: "+c.attention.hits+" מטרות שזוהו, "+c.attention.omissions+" שלא זוהו, "+c.attention.commissions+" תגובות לגירוי שאינו מטרה.\\nתגובה ועצירה: "+c.inhibition.hits+" מטרות שזוהו, "+c.inhibition.commissions+" תגובות עודפות.\\nהחלפת כלל: "+c.switching.correct+"/"+c.switching.total+"; זיכרון רצף: "+c.memory.correct+"/"+c.memory.total+".\\nתיאור המפגש בלבד; לא כלי אבחוני.";}
function renderChildResults(){
cancelTimers();const r=child.results;const duration=Math.round((performance.now()-child.started)/1000);
state.childSummary={age:child.age,attention:r.attention||{correct:0,hits:0,correctRejects:0,omissions:0,commissions:0,meanRt:0,variability:0},inhibition:r.inhibition||{correct:0,hits:0,correctRejects:0,omissions:0,commissions:0},switching:r.switching||{correct:0,total:0},memory:r.memory||{correct:0,total:0},observation:child.observation,duration};
if(state.parentReportReady)buildReport();
childHeader("סיכום המפגש","הנתונים מתארים רק את הביצוע במשימות המסוימות ובמכשיר שבו נעשה שימוש.");
$("childContent").innerHTML='<div class="task-card child-results"><h2>דוח תיאורי</h2><p><strong>קשב מתמשך:</strong> תגובות נכונות '+state.childSummary.attention.correct+'; אי־תגובות למטרה '+state.childSummary.attention.omissions+'; תגובות לגירוי שאינו מטרה '+state.childSummary.attention.commissions+'; שונות זמני תגובה '+state.childSummary.attention.variability+' מ״ש.</p><p><strong>תגובה ועצירה:</strong> תגובות נכונות '+state.childSummary.inhibition.correct+'; אי־תגובות למטרה '+state.childSummary.inhibition.omissions+'; תגובות לגירוי שיש להתעלם ממנו '+state.childSummary.inhibition.commissions+'.</p><p><strong>הערת הקשר:</strong> '+escapeHtml(child.observation.context||"לא נמסרה")+'</p><p><strong>החלפת כלל:</strong> '+state.childSummary.switching.correct+' מתוך '+state.childSummary.switching.total+' תגובות תואמות לכלל.</p><p><strong>זכירת רצף:</strong> '+state.childSummary.memory.correct+' מתוך '+state.childSummary.memory.total+' רצפים שוחזרו במדויק.</p><p><strong>תיעוד המבוגר:</strong> בקשות חזרה '+child.observation.repeat+'; הפסקות '+child.observation.breaks+'; תזכורות '+child.observation.prompts+'; הפרעות חיצוניות '+child.observation.interruptions+'.</p><p class="task-instructions">אין ספי הצלחה, ציונים תקניים או השוואה לבני גיל. זמני תגובה מושפעים מסוג המכשיר, קצב הרענון, מגע במסך, דפדפן, עייפות, הבנת הוראות, ראייה, שפה, מוטיבציה וסביבה. אין להסיק מהנתונים אבחנה או היעדרה.</p><div class="button-row"><button class="button button-primary" id="childPrint">הדפסת הסיכום</button><button class="button button-secondary" id="saveChildReport">שמירת המפגש בתיק</button><button class="button button-secondary" id="childAgain">מפגש חדש</button><button class="button button-quiet" id="childExit">חזרה לדף הראשי</button>'+(state.parentReportReady?'<button class="button button-secondary" id="childReturnReport">חזרה לדוח ההורה</button>':"")+'</div></div>';
$("childPrint").addEventListener("click",()=>window.print());$("saveChildReport").addEventListener("click",()=>window.KeshevVault?.saveReport({type:"משימות מובנות",title:"מפגש משימות",text:childSummaryText(state.childSummary)}));$("childAgain").addEventListener("click",()=>{childReset();});$("childExit").addEventListener("click",()=>{childReset();show("welcome");});if(state.parentReportReady)$("childReturnReport").addEventListener("click",()=>show("report"));
}
function pauseChild(){cancelTimers();childHeader("הפסקה","קחו את הזמן. אפשר להמשיך או לסיים את המפגש.");$("childContent").innerHTML='<div class="task-card"><p>המפגש מושהה.</p><button class="button button-primary" id="resumeChild">חזרה למשימה</button><button class="button button-quiet" id="stopChild">סיום</button></div>';$("resumeChild").addEventListener("click",()=>{if(child.phase===1||child.phase===2)showSignalTrial();else if(child.phase===3)showSwitchTrial();else showMemoryTrial();});$("stopChild").addEventListener("click",stopChild);}
function stopChild(){cancelTimers();childHeader("המפגש הופסק","המפגש הופסק לבקשתכם. לא נרשם ציון ולא צריך להשלים אותו.");$("childContent").innerHTML='<div class="task-card"><p>אפשר לחזור לדף הראשי. נתונים חלקיים לא ייכללו בדוח.</p><button class="button button-primary" id="exitStopped">חזרה לדף הראשי</button></div>';$("exitStopped").addEventListener("click",()=>{childReset();show("welcome");});}
function reset(){pendingParentResume=null;state.stage=0;state.answers={};state.notes={home:"",school:"",duration:"",impact:"",support:""};state.reportText="";state.childSummary=null;state.parentReportReady=false;$("childAge").value="";document.querySelectorAll("input[name=context]").forEach(x=>x.checked=false);$("consentCheck").checked=false;$("consentContinue").disabled=true;childReset();show("welcome");}
let installPrompt=null;const installButton=$("installApp");
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;installButton.classList.remove("hidden");});
installButton.addEventListener("click",async()=>{if(!installPrompt){toast("אפשר להתקין דרך תפריט הדפדפן: הוספה למסך הבית.");return;}installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;installButton.classList.add("hidden");});
window.addEventListener("appinstalled",()=>{installButton.classList.add("hidden");toast("האפליקציה הותקנה במכשיר.");});
if("serviceWorker"in navigator&&/^https?:$/.test(location.protocol))window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
renderChildWelcome();
})();