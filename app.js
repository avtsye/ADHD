(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const screens = ["welcome","consent","assessment","report"];
  const state = {stage:0,answers:{},focus:null,memory:null,notes:{home:"",school:"",duration:"",impact:"",support:""},reportText:""};
  const scale = ["כמעט אף פעם","לעיתים רחוקות","לפעמים","לעיתים קרובות"];
  const questions = [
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
  const letters = "שכמנרתלספב";
  const targetPositions = new Set([5,12,19,26,33,40,47]);
  const distractors = "כמנרתלספב";
  const focusItems = Array.from({length:50},(_,i)=>({id:i,ch:targetPositions.has(i)?"ש":distractors[(i*7+3)%distractors.length],target:targetPositions.has(i)}));
  let focusSelected = new Set();
  let memoryVisible = true;
  let toastTimer;
  function show(name){screens.forEach(s=>$(s).classList.toggle("hidden",s!==name));window.scrollTo({top:0,behavior:"smooth"});}
  function toast(message){const t=$("toast");t.textContent=message;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2400);}
  $("beginBtn").addEventListener("click",()=>show("consent"));
  $("backWelcome").addEventListener("click",()=>show("welcome"));
  $("consentCheck").addEventListener("change",e=>$("consentContinue").disabled=!e.target.checked);
  $("consentContinue").addEventListener("click",()=>{state.stage=0;renderStage();show("assessment");});
  $("restartTop").addEventListener("click",reset);
  $("restartReport").addEventListener("click",reset);
  function renderStage(){
    const titles=["שאלון תצפית להורה","דוגמאות מהיום־יום","משך והשפעה"];
    const desc=["בחר/י את התשובה שמתארת בצורה הטובה ביותר את מה שראית אצל הילד/ה בתקופה האחרונה.","תעד/י דוגמאות ממשיות מהבית וממסגרות נוספות, ככל שידוע לך.","תעד/י את משך הזמן ואת ההשפעה על חיי היום־יום."];
    $("stageTitle").textContent=titles[state.stage];
    $("stageEyebrow").textContent="שלב "+(state.stage+1)+" מתוך 3";
    $("stageDescription").textContent=desc[state.stage];
    $("progressFill").style.width=((state.stage+1)/4*100)+"%";
    $("progressText").textContent="שלב "+(state.stage+1)+" מתוך 3";
    $("stepList").querySelectorAll("li").forEach((li,i)=>{li.classList.toggle("active",i===state.stage);li.classList.toggle("done",i<state.stage);});
    $("stageBack").style.visibility=state.stage===0?"hidden":"visible";
    $("stageNext").textContent=state.stage===2?"הצגת הסיכום":"המשך";
    if(state.stage===0)renderQuestions();
    if(state.stage===1)renderFocus();
    if(state.stage===2)renderMemory();
  }
  function renderQuestions(){
    $("stageContent").innerHTML=questions.map((q,i)=>'<article class="question-card"><h3><span class="question-number">'+String(i+1).padStart(2,"0")+'</span>'+q[0]+'</h3><div class="answers" role="group" aria-label="תשובות לשאלה '+(i+1)+'">'+scale.map((s,j)=>'<button type="button" class="answer '+(state.answers[i]===j?"selected":"")+'" data-q="'+i+'" data-v="'+j+'">'+s+'</button>').join("")+'</div></article>').join("");
    $("stageContent").querySelectorAll(".answer").forEach(b=>b.addEventListener("click",()=>{state.answers[b.dataset.q]=Number(b.dataset.v);renderQuestions();}));
  }
  function renderFocus(){
    $("stageContent").innerHTML='<div class="task-card"><span class="report-pill">שלב 2 · דוגמאות מהיום־יום</span><h3>תעד/י דוגמאות שראית בפועל</h3><p class="task-instructions">תיאור קצר של מצבים ממשיים עוזר להבין את ההקשר. אין צורך לציין שמות או פרטים מזהים. אפשר להשאיר שדה ריק.</p><label for="homeExample">דוגמה מהבית או מהשגרה</label><textarea id="homeExample" class="observation-input" rows="4" placeholder="למשל: בזמן הכנת שיעורי בית..."></textarea><label for="schoolExample">דוגמה ממסגרת לימודית או חברתית (אם ידועה לך)</label><textarea id="schoolExample" class="observation-input" rows="4" placeholder="למשל: לפי דיווח הצוות החינוכי..."></textarea><p class="task-instructions">כדאי לתאר מה קרה, באיזו תדירות, ומה עזר — בלי להסיק מסקנה או להצמיד תווית.</p></div>';
    $("homeExample").value=state.notes.home;
    $("schoolExample").value=state.notes.school;
    $("homeExample").addEventListener("input",e=>state.notes.home=e.target.value);
    $("schoolExample").addEventListener("input",e=>state.notes.school=e.target.value);
  }
  function renderMemory(){
    $("stageContent").innerHTML='<div class="task-card"><span class="report-pill">שלב 3 · משך והשפעה</span><h3>כמה זמן אתם מבחינים בדפוס, ועד כמה הוא משפיע?</h3><p class="task-instructions">בחר/י את התיאור הקרוב ביותר. אין כאן תשובה נכונה או ציון; המידע נועד לסייע בשיחה מקצועית.</p><label for="durationSelect">משך הזמן שבו שמתם לב לקשיים</label><select id="durationSelect" class="observation-select"><option value="">לא בטוח/ה</option><option>פחות מחודש</option><option>חודש עד חצי שנה</option><option>יותר מחצי שנה</option><option>לאורך כמה שנים</option></select><label for="impactSelect">השפעה על חיי היום־יום</label><select id="impactSelect" class="observation-select"><option value="">לא בטוח/ה</option><option>כמעט שאינה מפריעה</option><option>מפריעה לעיתים</option><option>מפריעה באופן תדיר</option><option>מקשה באופן משמעותי בכמה תחומים</option></select><label for="supportNotes">מה עוזר לילד/ה, או באילו תנאים קל יותר?</label><textarea id="supportNotes" class="observation-input" rows="4" placeholder="אפשר לתאר התאמות, שגרה, תמיכה או תנאים מועילים."></textarea></div>';
    $("durationSelect").value=state.notes.duration;
    $("impactSelect").value=state.notes.impact;
    $("supportNotes").value=state.notes.support||"";
    $("durationSelect").addEventListener("change",e=>state.notes.duration=e.target.value);
    $("impactSelect").addEventListener("change",e=>state.notes.impact=e.target.value);
    $("supportNotes").addEventListener("input",e=>state.notes.support=e.target.value);
  }
  $("stageBack").addEventListener("click",()=>{if(state.stage>0){state.stage--;renderStage();}});
  $("stageNext").addEventListener("click",()=>{
    if(state.stage===0){const answered=Object.keys(state.answers).length;if(answered<questions.length){toast("נותרו "+(questions.length-answered)+" שאלות ללא מענה. אפשר להמשיך רק לאחר מענה על כולן.");return;}}

    if(state.stage===2){buildReport();show("report");return;}
    state.stage++;renderStage();
  });
  function domainSummary(){
    const domains={};
    questions.forEach((q,i)=>{const d=q[1];if(!domains[d])domains[d]=[];let v=state.answers[i];if(q[2])v=3-v;domains[d].push(v);});
    return Object.entries(domains).map(([name,vals])=>({name,total:vals.length,often:vals.filter(v=>v===3).length,sometimes:vals.filter(v=>v===2).length,rare:vals.filter(v=>v<=1).length}));
  }
  function escapeHtml(value){return String(value).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));}
  function buildReport(){
    const summaries=domainSummary();
    const cards=summaries.map(d=>'<article class="report-card"><span class="report-pill">'+d.name+'</span><h3>תיעוד התשובות</h3><p>סומנו בתדירות ״לעיתים קרובות״: '+d.often+' מתוך '+d.total+' פריטים; ״לפעמים״: '+d.sometimes+'; ״לעיתים רחוקות או כמעט אף פעם״: '+d.rare+'. זהו סיכום של דיווח ההורה בלבד, ללא סף אבחוני או השוואה לנורמה.</p></article>').join("");
    const age=$("childAge").value||"לא צוין";
    const contexts=Array.from(document.querySelectorAll("input[name=context]:checked")).map(x=>x.value);
    const contextText=contexts.length?contexts.join(", "):"לא צוינו";
    const note=(label,value)=>value?'<p><strong>'+label+':</strong><br>'+escapeHtml(value).replace(/\n/g,"<br>")+'</p>':"";
    const detail='<article class="report-card wide"><span class="report-pill">הקשר התצפית</span><h3>פרטי רקע כלליים</h3><p>טווח גיל: '+escapeHtml(age)+'. מסגרות שבהן נצפו התנהגויות: '+escapeHtml(contextText)+'.</p>'+note("דוגמה מהבית",state.notes.home)+note("דוגמה ממסגרת נוספת",state.notes.school)+note("מה עוזר לילד/ה",state.notes.support)+'<p><strong>משך:</strong> '+escapeHtml(state.notes.duration||"לא צוין")+' · <strong>השפעה:</strong> '+escapeHtml(state.notes.impact||"לא צוינה")+'</p></article>';
    $("reportContent").innerHTML='<div class="report-grid">'+cards+detail+'<article class="report-card wide"><span class="report-pill">המשך מומלץ</span><h3>איך להשתמש בסיכום?</h3><p>אפשר להביא את הסיכום לשיחה עם רופא/ת ילדים או איש/אשת מקצוע מוסמך/ת בתחום. הערכה מקצועית עשויה לכלול מידע מההורים, מהמסגרת החינוכית ומהילד/ה, ולבחון גם גורמים אחרים שיכולים להשפיע על התפקוד. השאלון הזה אינו קובע אם יש ADHD.</p></article></div>';
    state.reportText="מפת הקשב — דוח תצפית הורי\nטווח גיל: "+age+"\nמסגרות: "+contextText+"\nמשך: "+(state.notes.duration||"לא צוין")+"\nהשפעה: "+(state.notes.impact||"לא צוינה")+"\n\n"+summaries.map(d=>d.name+": לעיתים קרובות "+d.often+"/"+d.total+", לפעמים "+d.sometimes+", לעיתים רחוקות/כמעט אף פעם "+d.rare).join("\n")+"\n\nדוגמה מהבית: "+(state.notes.home||"לא נמסרה")+"\nדוגמה ממסגרת: "+(state.notes.school||"לא נמסרה")+"\nמה עוזר: "+(state.notes.support||"לא נמסר")+"\n\nהבהרה: שאלון תצפית בלבד, לא כלי אבחוני ולא תחליף להערכה מקצועית.";
  }
  $("printReport").addEventListener("click",()=>window.print());
  $("copyReport").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(state.reportText);toast("הסיכום הועתק.");}catch(e){toast("ההעתקה אינה זמינה בדפדפן זה. אפשר להשתמש בהדפסה ושמירה כ־PDF.");}});
  function reset(){state.stage=0;state.answers={};state.focus=null;state.memory=null;state.notes={home:"",school:"",duration:"",impact:"",support:""};state.reportText="";focusSelected=new Set();$("childAge").value="";document.querySelectorAll("input[name=context]").forEach(x=>x.checked=false);$("consentCheck").checked=false;$("consentContinue").disabled=true;show("welcome");}

  let installPrompt = null;
  const installButton = $("installApp");
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;
    installButton.classList.remove("hidden");
  });
  installButton.addEventListener("click", async () => {
    if (!installPrompt) {
      toast("אפשר להתקין דרך תפריט הדפדפן: הוספה למסך הבית.");
      return;
    }
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
    installButton.classList.add("hidden");
  });
  window.addEventListener("appinstalled", () => {
    installButton.classList.add("hidden");
    toast("האפליקציה הותקנה במכשיר.");
  });
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    });
  }
})();