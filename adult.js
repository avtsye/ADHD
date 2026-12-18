(() => {
"use strict";
const $=id=>document.getElementById(id);
const section=$("adultAssessment");
if(!section)return;
const host=$("adultContent");
const scale=["כמעט אף פעם","לעיתים רחוקות","לפעמים","לעיתים קרובות"];
const groups=[
{title:"קשב ורצף ביצוע",items:[
"אני מתקשה לשמור על ריכוז במשימה שאורכת זמן, גם כשהיא חשובה לי.",
"אני מוסח/ת בקלות מרעשים, התראות או מחשבות אחרות.",
"אני מתחיל/ה כמה משימות ומתקשה להשלים אותן.",
"אני מדלג/ת על פרטים או עושה טעויות של חוסר תשומת לב.",
"אני מתקשה להקשיב לאורך שיחה או לקרוא חומר ממושך.",
"אני מאבד/ת את חוט המחשבה במהלך משימה או שיחה."
]},
{title:"ארגון, זמן וויסות פעולה",items:[
"קשה לי לתכנן משימה גדולה ולחלק אותה לשלבים.",
"אני דוחה התחלה של משימות גם כשברור לי מה צריך לעשות.",
"אני מעריך/ה לא נכון כמה זמן תימשך משימה או מתעכב/ת במעבר בין משימות.",
"אני שוכח/ת פגישות, התחייבויות או דברים שהתכוונתי לבצע.",
"אני מתקשה לשמור על סדר בחפצים, במסמכים או במשימות פתוחות.",
"אני פועל/ת או משיב/ה במהירות לפני שבדקתי את כל הפרטים."
]},
{title:"השפעה והקשר בחיי היום־יום",items:[
"אני מרגיש/ה צורך לזוז או להתעסק במשהו בזמן שעליי לשבת לאורך זמן.",
"קשה לי להמתין לתורי או להימנע מהתפרצות לדברי אחרים.",
"קשיי קשב או התארגנות משפיעים על העבודה או הלימודים שלי.",
"קשיי קשב או התארגנות משפיעים על ניהול הבית, סידורים או התחייבויות.",
"קשיי קשב או התארגנות משפיעים על קשרים או על תקשורת עם אחרים.",
"אני חווה את הדפוסים האלה ביותר מסביבה אחת, ולא רק במצב מסוים."
]}
];
const state={stage:0,answers:{},notes:{duration:"",childhood:"",impact:"",contexts:[],examples:"",strengths:""}};
let pendingAdultResume=null;
const screens=["welcome","consent","assessment","report","childTest","adultAssessment"];
function show(id){screens.concat(["vaultScreen"]).forEach(x=>{const el=$(x);if(el)el.classList.toggle("hidden",x!==id);});window.scrollTo({top:0,behavior:"auto"});}
function persistDraft(){window.dispatchEvent(new CustomEvent("keshev:draft",{detail:{kind:"adult",draft:{stage:state.stage,answers:state.answers,notes:state.notes}}}));}
window.KeshevAdult={getDraft:()=>({stage:state.stage,answers:state.answers,notes:state.notes}),restoreDraft:d=>{if(!d||!d.answers||!d.notes)return false;pendingAdultResume=d;show("adultAssessment");begin();return true;}};
function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function begin(){
host.innerHTML='<div class="task-card adult-consent"><h2>לפני שמתחילים</h2><p>המסלול מיועד לבני 18 ומעלה. הוא מסייע לארגן תיאור אישי של דפוסי קשב ותפקוד. הוא אינו מאבחן ADHD ואינו מחליף הערכה של איש מקצוע.</p><label class="consent-check"><input id="adultAgeConfirm" type="checkbox"><span>אני בן/בת 18 ומעלה.</span></label><label class="consent-check"><input id="adultConsent" type="checkbox"><span>קראתי והבנתי שהשאלון אינו אבחון רפואי, ואני בוחר/ת להשתתף מרצוני.</span></label><p class="task-instructions">ללא פתיחת הכספת, התשובות נשארות בזיכרון הדף בלבד. כשהכספת פתוחה, טיוטה נשמרת בהצפנה מקומית. אין להזין שם מלא או פרטים מזהים. מומלץ לענות על פי התקופה האחרונה, בדרך כלל כששת החודשים האחרונים, ולא על פי יום חריג.</p><div class="button-row"><button class="button button-primary" id="adultContinue" disabled>התחלת השאלון</button><button class="button button-quiet" id="adultCancel">חזרה</button></div></div>';
const update=()=>{$("adultContinue").disabled=!($("adultAgeConfirm").checked&&$("adultConsent").checked);};
$("adultAgeConfirm").addEventListener("change",update);$("adultConsent").addEventListener("change",update);
$("adultContinue").addEventListener("click",()=>{if(pendingAdultResume){const d=pendingAdultResume;pendingAdultResume=null;state.stage=Math.max(0,Math.min(3,Number(d.stage)||0));state.answers=d.answers||{};state.notes=d.notes||state.notes;if(state.stage<3)render();else context();}else{state.stage=0;render();}});$("adultCancel").addEventListener("click",()=>{pendingAdultResume=null;show("welcome");});
}
function render(){
const g=groups[state.stage];
host.innerHTML='<div class="adult-progress"><span>שלב '+(state.stage+1)+' מתוך 3</span><div class="progress-track"><div style="width:'+((state.stage+1)/3*100)+'%"></div></div></div><div class="task-card"><span class="report-pill">מסלול מבוגרים · '+(state.stage+1)+'/3</span><h2>'+g.title+'</h2><p class="task-instructions">באיזו תדירות כל אחד מהמצבים מתאר אותך בתקופה האחרונה? בחר/י תשובה אחת לכל משפט. אין תשובות נכונות או לא נכונות.</p>'+g.items.map((q,i)=>{const n=state.stage*6+i;return '<article class="question-card adult-question"><h3><span class="question-number">'+(n+1)+'.</span>'+q+'</h3><div class="answers">'+scale.map((s,j)=>'<button type="button" class="answer '+(state.answers[n]===j?"selected":"")+'" data-q="'+n+'" data-v="'+j+'">'+s+'</button>').join("")+'</div></article>';}).join("")+'<div class="button-row"><button class="button button-primary" id="adultNext">'+(state.stage===2?"המשך לפרטי ההקשר":"המשך")+'</button><button class="button button-quiet" id="adultBack">'+(state.stage===0?"יציאה":"חזרה")+'</button></div></div>';
host.querySelectorAll("[data-q]").forEach(b=>b.addEventListener("click",()=>{state.answers[b.dataset.q]=Number(b.dataset.v);b.parentElement.querySelectorAll("button").forEach(x=>x.classList.toggle("selected",x===b));persistDraft();}));
$("adultNext").addEventListener("click",()=>{const start=state.stage*6;if(Array.from({length:6},(_,i)=>state.answers[start+i]).some(x=>x===undefined)){alert("יש להשיב על כל ששת המשפטים בעמוד זה לפני המעבר.");return;}if(state.stage<2){state.stage++;render();}else{state.stage=3;context();persistDraft();}});
$("adultBack").addEventListener("click",()=>{if(state.stage===0)show("welcome");else{state.stage--;render();}});persistDraft();
}
function context(){
host.innerHTML='<div class="task-card"><span class="report-pill">הקשר והשפעה</span><h2>נוסיף הקשר לתשובות</h2><p class="task-instructions">הפרטים הבאים אינם משמשים לחישוב ציון. הם עוזרים לתאר את התמונה הרחבה.</p><label for="adultDuration">ממתי בערך את/ה מזהה את הדפוסים האלה?</label><select id="adultDuration" class="observation-select"><option value="">לא בטוח/ה</option><option>בחודשים האחרונים</option><option>כמה שנים</option><option>מאז גיל ההתבגרות</option><option>כבר בילדות</option></select><label for="adultChildhood">האם זכורים לך קשיי קשב או התארגנות גם בילדות?</label><select id="adultChildhood" class="observation-select"><option value="">לא בטוח/ה / מעדיפ/ה לא לציין</option><option>כן, יש זיכרונות או מידע מתקופת הילדות</option><option>לא זכורים לי קשיים כאלה בילדות</option></select><label for="adultImpact">עד כמה הדפוסים משפיעים על התפקוד כיום?</label><select id="adultImpact" class="observation-select"><option value="">לא בטוח/ה</option><option>כמעט שאינם מפריעים</option><option>מפריעים לעיתים</option><option>מפריעים באופן תדיר</option><option>מקשים באופן משמעותי</option></select><span class="context-label">באילו תחומים את/ה מבחין/ה בהם? (אפשר לבחור כמה)</span><div class="context-options">'+["עבודה","לימודים","ניהול הבית","קשרים ותקשורת","ניהול זמן וסידורים","תחביבים ופנאי"].map((x,i)=>'<label><input type="checkbox" name="adultContext" value="'+x+'"> '+x+'</label>').join("")+'</div><label for="adultExamples">דוגמאות קצרות מהיום־יום (ללא פרטים מזהים)</label><textarea id="adultExamples" class="observation-input" rows="4" placeholder="תיאור מצבים שבהם הקושי מופיע, או תנאים שבהם קל יותר..."></textarea><label for="adultStrengths">מה עוזר לך להתמודד? מה עובד טוב?</label><textarea id="adultStrengths" class="observation-input" rows="3"></textarea><div class="button-row"><button class="button button-primary" id="adultReport">הפקת סיכום</button><button class="button button-quiet" id="adultBackQuestions">חזרה לשאלון</button></div></div>';
$("adultReport").addEventListener("click",()=>{state.notes.duration=$("adultDuration").value;state.notes.childhood=$("adultChildhood").value;state.notes.impact=$("adultImpact").value;state.notes.contexts=Array.from(document.querySelectorAll('input[name="adultContext"]:checked')).map(x=>x.value);state.notes.examples=$("adultExamples").value;state.notes.strengths=$("adultStrengths").value;persistDraft();report();});
$("adultBackQuestions").addEventListener("click",()=>{state.stage=2;render();});
$("adultDuration").value=state.notes.duration;$("adultChildhood").value=state.notes.childhood;$("adultImpact").value=state.notes.impact;$("adultExamples").value=state.notes.examples;$("adultStrengths").value=state.notes.strengths;document.querySelectorAll("input[name=adultContext]").forEach(x=>x.checked=state.notes.contexts.includes(x.value));host.querySelectorAll("select,input").forEach(x=>x.addEventListener("change",persistDraft));host.querySelectorAll("textarea").forEach(x=>x.addEventListener("input",persistDraft));
}
function report(){
const labels=["קשב ורצף ביצוע","ארגון, זמן וויסות פעולה","השפעה והקשר"];
const parts=groups.map((g,gi)=>{const vals=g.items.map((_,i)=>state.answers[gi*6+i]);const counts=scale.map((s,j)=>vals.filter(v=>v===j).length);return '<article class="report-card"><span class="report-pill">'+labels[gi]+'</span><h3>התפלגות התשובות</h3><ul>'+scale.map((s,j)=>'<li>'+s+': '+counts[j]+' מתוך 6</li>').join("")+'</ul><div class="distribution-bar" role="img" aria-label="התפלגות תשובות '+labels[gi]+'">'+counts.map((v,j)=>'<span style="width:'+(v/6*100)+'%" title="'+scale[j]+'"></span>').join("")+'</div><details class="item-response-details"><summary>הצגת התשובה לכל סעיף בתחום</summary><ol>'+g.items.map((q,i)=>'<li><span>'+esc(q)+'</span><strong>'+esc(scale[state.answers[gi*6+i]])+'</strong></li>').join("")+'</ol></details><p class="chart-legend">ההתפלגות מתארת את הדיווח בלבד, ללא סף או נורמה.</p></article>';}).join("");
const n=state.notes;
const details='<article class="report-card wide"><h3>הקשר אישי</h3><p><strong>משך:</strong> '+esc(n.duration||"לא צוין")+'</p><p><strong>דפוסים בילדות:</strong> '+esc(n.childhood||"לא צוין")+'</p><p><strong>השפעה:</strong> '+esc(n.impact||"לא צוינה")+'</p><p><strong>תחומים:</strong> '+esc(n.contexts.join(", ")||"לא צוינו")+'</p><p><strong>דוגמאות:</strong><br>'+esc(n.examples||"לא נמסרו").replace(/\n/g,"<br>")+'</p><p><strong>מה עוזר:</strong><br>'+esc(n.strengths||"לא נמסר").replace(/\n/g,"<br>")+'</p></article>';
const disclaimer='<article class="report-card wide"><h3>הבהרה חשובה</h3><p>זהו סיכום של דיווח עצמי בלבד. אין בשאלון ספי אבחון, נורמות, חישוב הסתברות או קביעה אם קיימת הפרעת קשב. תשובות עשויות להיות מושפעות מתקופות עומס, שינה, מצב רגשי, בריאות, סביבת עבודה וגורמים נוספים. אם הנושא משפיע על התפקוד, אפשר להביא את הסיכום לשיחה עם איש מקצוע מוסמך.</p></article>';
host.innerHTML='<div class="report-head"><span class="eyebrow">המסלול הושלם</span><h2>סיכום אישי — מבוגרים</h2><p>תיאור תשובותיך וההקשר שמסרת, ללא ציון אבחוני.</p></div><div class="clinical-warning report-warning" role="alert"><strong>אזהרה: זה אינו אבחון רפואי.</strong> השאלון אינו מתוקף ככלי אבחוני, אינו קובע אם קיימת הפרעת קשב ואינו שולל אותה. אין להשתמש בתוצאות לקבלת החלטות רפואיות או חינוכיות.</div><div class="report-grid">'+parts+details+disclaimer+'</div><div class="report-actions"><button class="button button-primary" id="adultPrint">הדפסה / שמירה כ־PDF</button><button class="button button-secondary" id="adultCopy">העתקת סיכום</button><button class="button button-secondary" id="adultSave">שמירת המפגש בתיק</button><button class="button button-quiet" id="adultReset">מחיקת התשובות וחזרה</button></div>';
const plain="מפת הקשב — סיכום עצמי למבוגרים\n"+groups.map((g,gi)=>g.title+"\n"+g.items.map((q,i)=>q+" — "+scale[state.answers[gi*6+i]]).join("\n")).join("\n\n")+"\n\nמשך: "+(n.duration||"לא צוין")+"\nדפוסים בילדות: "+(n.childhood||"לא צוין")+"\nהשפעה: "+(n.impact||"לא צוינה")+"\nתחומים: "+n.contexts.join(", ")+"\nדוגמאות: "+n.examples+"\nמה עוזר: "+n.strengths+"\n\nסיכום תיאורי בלבד. אינו כלי אבחוני.";
$("adultPrint").addEventListener("click",()=>window.print());
$("adultSave").addEventListener("click",()=>window.KeshevVault?.saveReport({type:"תיעוד עצמי למבוגרים",title:"מפגש תיעוד עצמי",text:plain}));
$("adultCopy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(plain);alert("הסיכום הועתק.");}catch(e){alert("אפשר להשתמש בהדפסה ולשמור כ־PDF.");}});
$("adultReset").addEventListener("click",()=>{state.stage=0;state.answers={};state.notes={duration:"",childhood:"",impact:"",contexts:[],examples:"",strengths:""};begin();});
show("adultAssessment");
}
$("adultBeginBtn").addEventListener("click",()=>{pendingAdultResume=null;state.stage=0;show("adultAssessment");begin();});
})();