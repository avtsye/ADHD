(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const screens = ["welcome","consent","assessment","report","childTest"];
  const state = {stage:0,answers:{},notes:{home:"",school:"",duration:"",impact:"",support:""},reportText:"",childSummary:null,parentReportReady:false};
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
  let toastTimer;
  function show(name){screens.forEach(s=>$(s).classList.toggle("hidden",s!==name));window.scrollTo({top:0,behavior:"smooth"});}
  function toast(message){const t=$("toast");t.textContent=message;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2400);}
  $("beginBtn").addEventListener("click",()=>show("consent"));
  $("childBeginBtn").addEventListener("click",()=>show("childTest"));
  $("childBack").addEventListener("click",()=>show("welcome"));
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
    $("progressFill").style.width=((state.stage+1)/3*100)+"%";
    $("progressText").textContent="שלב "+(state.stage+1)+" מתוך 3";
    $("stepList").querySelectorAll("li").forEach((li,i)=>{li.classList.toggle("active",i===state.stage);li.classList.toggle("done",i<state.stage);});
    $("stageBack").style.visibility=state.stage===0?"hidden":"visible";
    $("stageNext").textContent=state.stage===2?"הצגת הסיכום":"המשך";
    if(state.stage===0)renderQuestions();
    if(state.stage===1)renderExamples();
    if(state.stage===2)renderImpact();
  }
  function renderQuestions(){
    $("stageContent").innerHTML=questions.map((q,i)=>'<article class="question-card"><h3><span class="question-number">'+String(i+1).padStart(2,"0")+'</span>'+q[0]+'</h3><div class="answers" role="group" aria-label="תשובות לשאלה '+(i+1)+'">'+scale.map((s,j)=>'<button type="button" class="answer '+(state.answers[i]===j?"selected":"")+'" data-q="'+i+'" data-v="'+j+'">'+s+'</button>').join("")+'</div></article>').join("");
    $("stageContent").querySelectorAll(".answer").forEach(b=>b.addEventListener("click",()=>{state.answers[b.dataset.q]=Number(b.dataset.v);renderQuestions();}));
  }
  function renderExamples(){
    $("stageContent").innerHTML='<div class="task-card"><span class="report-pill">שלב 2 · דוגמאות מהיום־יום</span><h3>תעד/י דוגמאות שראית בפועל</h3><p class="task-instructions">תיאור קצר של מצבים ממשיים עוזר להבין את ההקשר. אין צורך לציין שמות או פרטים מזהים. אפשר להשאיר שדה ריק.</p><label for="homeExample">דוגמה מהבית או מהשגרה</label><textarea id="homeExample" class="observation-input" rows="4" placeholder="למשל: בזמן הכנת שיעורי בית..."></textarea><label for="schoolExample">דוגמה ממסגרת לימודית או חברתית (אם ידועה לך)</label><textarea id="schoolExample" class="observation-input" rows="4" placeholder="למשל: לפי דיווח הצוות החינוכי..."></textarea></div>';
    $("homeExample").value=state.notes.home;$("schoolExample").value=state.notes.school;
    $("homeExample").addEventListener("input",e=>state.notes.home=e.target.value);
    $("schoolExample").addEventListener("input",e=>state.notes.school=e.target.value);
  }
  function renderImpact(){
    $("stageContent").innerHTML='<div class="task-card"><span class="report-pill">שלב 3 · משך והשפעה</span><h3>כמה זמן אתם מבחינים בדפוס, ועד כמה הוא משפיע?</h3><p class="task-instructions">בחר/י את התיאור הקרוב ביותר. אין כאן תשובה נכונה או ציון; המידע נועד לסייע בשיחה מקצועית.</p><label for="durationSelect">משך הזמן שבו שמתם לב לקשיים</label><select id="durationSelect" class="observation-select"><option value="">לא בטוח/ה</option><option>פחות מחודש</option><option>חודש עד חצי שנה</option><option>יותר מחצי שנה</option><option>לאורך כמה שנים</option></select><label for="impactSelect">השפעה על חיי היום־יום</label><select id="impactSelect" class="observation-select"><option value="">לא בטוח/ה</option><option>כמעט שאינה מפריעה</option><option>מפריעה לעיתים</option><option>מפריעה באופן תדיר</option><option>מקשה באופן משמעותי בכמה תחומים</option></select><label for="supportNotes">מה עוזר לילד/ה, או באילו תנאים קל יותר?</label><textarea id="supportNotes" class="observation-input" rows="4"></textarea></div>';
    $("durationSelect").value=state.notes.duration;$("impactSelect").value=state.notes.impact;$("supportNotes").value=state.notes.support||"";
    $("durationSelect").addEventListener("change",e=>state.notes.duration=e.target.value);
    $("impactSelect").addEventListener("change",e=>state.notes.impact=e.target.value);
    $("supportNotes").addEventListener("input",e=>state.notes.support=e.target.value);
  }
  $("stageBack").addEventListener("click",()=>{if(state.stage>0){state.stage--;renderStage();}});
  $("stageNext").addEventListener("click",()=>{
    if(state.stage===0&&Object.keys(state.answers).length<questions.length){toast("נותרו "+(questions.length-Object.keys(state.answers).length)+" שאלות ללא מענה.");return;}
    if(state.stage===2){buildReport();show("report");return;}state.stage++;renderStage();
  });
  function domainSummary(){
    const domains={};questions.forEach((q,i)=>{const d=q[1];if(!domains[d])domains[d]=[];let v=state.answers[i];if(q[2])v=3-v;domains[d].push(v);});
    return Object.entries(domains).map(([name,vals])=>({name,total:vals.length,often:vals.filter(v=>v===3).length,sometimes:vals.filter(v=>v===2).length,rare:vals.filter(v=>v<=1).length}));
  }
  function escapeHtml(value){return String(value).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));}
  function buildReport(){
    const summaries=domainSummary();
    const cards=summaries.map(d=>'<article class="report-card"><span class="report-pill">'+d.name+'</span><h3>תיעוד התשובות</h3><p>סומנו בתדירות ״לעיתים קרובות״: '+d.often+' מתוך '+d.total+' פריטים; ״לפעמים״: '+d.sometimes+'; ״לעיתים רחוקות או כמעט אף פעם״: '+d.rare+'. זהו סיכום של דיווח ההורה בלבד, ללא סף אבחוני או השוואה לנורמה.</p></article>').join("");
    const age=$("childAge").value||"לא צוין",contexts=Array.from(document.querySelectorAll("input[name=context]:checked")).map(x=>x.value),contextText=contexts.length?contexts.join(", "):"לא צוינו";
    const note=(label,value)=>value?'<p><strong>'+label+':</strong><br>'+escapeHtml(value).replace(/\n/g,"<br>")+'</p>':"";
    const detail='<article class="report-card wide"><span class="report-pill">הקשר התצפית</span><h3>פרטי רקע כלליים</h3><p>טווח גיל: '+escapeHtml(age)+'. מסגרות: '+escapeHtml(contextText)+'.</p>'+note("דוגמה מהבית",state.notes.home)+note("דוגמה ממסגרת נוספת",state.notes.school)+note("מה עוזר לילד/ה",state.notes.support)+'<p><strong>משך:</strong> '+escapeHtml(state.notes.duration||"לא צוין")+' · <strong>השפעה:</strong> '+escapeHtml(state.notes.impact||"לא צוינה")+'</p></article>';
    const childCard=state.childSummary?'<article class="report-card wide"><span class="report-pill">פעילויות הילד/ה</span><h3>תיעוד הפעילויות</h3><p>טווח גיל: '+escapeHtml(state.childSummary.age)+'. איתור סימנים: '+state.childSummary.hits+' מתוך '+state.childSummary.targets+' כוכבים; סימונים נוספים: '+state.childSummary.falseMarks+'; משך: '+state.childSummary.searchSeconds+' שניות.</p><p>זכירת רצף: '+state.childSummary.seqGood+' מתוך 4 סבבים; בחירת צורה לפי כלל: '+state.childSummary.ruleGood+' מתוך 8.</p><p>זהו תיאור של ביצוע בפעילויות מקוריות בלבד, ללא נורמות גיל או משמעות אבחונית.</p></article>':"";
    $("reportContent").innerHTML='<div class="report-grid">'+cards+detail+childCard+'<article class="report-card wide"><h3>המשך מומלץ</h3><p>אפשר להביא את הסיכום לשיחה עם איש מקצוע מוסמך. השאלון אינו קובע אם יש ADHD.</p></article></div>';
    state.parentReportReady=true;
    state.reportText="מפת הקשב — דוח תצפית הורי\\nטווח גיל: "+age+"\\nמסגרות: "+contextText+"\\nמשך: "+(state.notes.duration||"לא צוין")+"\\nהשפעה: "+(state.notes.impact||"לא צוינה")+"\\n\\n"+summaries.map(d=>d.name+": לעיתים קרובות "+d.often+"/"+d.total+", לפעמים "+d.sometimes+", לעיתים רחוקות/כמעט אף פעם "+d.rare).join("\\n")+"\\n\\nדוגמה מהבית: "+(state.notes.home||"לא נמסרה")+"\\nדוגמה ממסגרת: "+(state.notes.school||"לא נמסרה")+"\\nמה עוזר: "+(state.notes.support||"לא נמסר")+"\\n\\nהבהרה: שאלון תצפית בלבד, לא כלי אבחוני.";
    if(state.childSummary)state.reportText+="\\n\\nפעילויות הילד/ה — טווח גיל "+state.childSummary.age+"; איתור "+state.childSummary.hits+"/"+state.childSummary.targets+"; סימונים נוספים "+state.childSummary.falseMarks+"; משך "+state.childSummary.searchSeconds+" שניות; רצפים מדויקים "+state.childSummary.seqGood+"/4; בחירת כלל "+state.childSummary.ruleGood+"/8. תיאור בלבד, ללא משמעות אבחונית.";
  }
  $("printReport").addEventListener("click",()=>window.print());
  $("copyReport").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(state.reportText);toast("הסיכום הועתק.");}catch(e){toast("אפשר להשתמש בהדפסה ושמירה כ־PDF.");}});
  $("startChildFromReport").addEventListener("click",()=>{childReset();show("childTest");});

  // Child activities: original, descriptive exercises only; no diagnostic scoring or norms.
  const child={age:"",phase:0,search:null,sequence:null,seqRound:0,seqGood:0,seqAttempt:0,ruleRound:0,ruleGood:0,searchStart:0,searchSeconds:0};
  const symbols=["●","◆","▲","■"];
  let sequenceTimer=null;
  function childReset(){
    if(sequenceTimer)clearTimeout(sequenceTimer);
    Object.assign(child,{age:"",phase:0,search:null,sequence:null,seqRound:0,seqGood:0,seqAttempt:0,ruleRound:0,ruleGood:0,searchStart:0,searchSeconds:0});
    $("childAgeSelect").value="";$("adultPermission").checked=false;$("childWilling").checked=false;$("childStart").disabled=true;
    renderChildWelcome();
  }
  function renderChildWelcome(){
    $("childTitle").textContent="מתחילים רק אם מתאים לך";
    $("childIntro").textContent="אלה פעילויות קצרות של התבוננות, זכירה ובחירת צורות. אין ציון, אין תחרות, ואפשר לעצור בכל רגע.";
    $("childContent").innerHTML='<div class="task-card"><h2>לפני שמתחילים</h2><p>הורה או מבוגר אחראי צריך לאשר את השימוש. חשוב גם שהילד/ה ירצה/תרצה להשתתף. אפשר לדלג על כל פעילות או לעצור בלי להסביר.</p><label for="childAgeSelect">טווח גיל</label><select id="childAgeSelect" class="observation-select"><option value="">בחירת טווח גיל</option><option value="4–6">4–6</option><option value="7–9">7–9</option><option value="10–12">10–12</option><option value="13–17">13–17</option></select><label class="consent-check"><input id="adultPermission" type="checkbox"><span>מבוגר אחראי אישר את הפעילות.</span></label><label class="consent-check"><input id="childWilling" type="checkbox"><span>אני רוצה לנסות את הפעילויות.</span></label><p class="task-instructions">הפעילויות אינן מבחן רפואי, אינן מאבחנות ADHD ואינן מתוקפות קלינית. אפשר לעצור בכל רגע.</p><div class="button-row"><button class="button button-primary" id="childStart" type="button" disabled>מתחילים</button><button class="button button-quiet" id="childBack" type="button">חזרה</button></div></div>';
    $("childAgeSelect").addEventListener("change",updateChildStart);
    $("adultPermission").addEventListener("change",updateChildStart);
    $("childWilling").addEventListener("change",updateChildStart);
    $("childStart").addEventListener("click",startChild);
    $("childBack").addEventListener("click",()=>show("welcome"));
  }
  function updateChildStart(){
    $("childStart").disabled=!($("childAgeSelect").value&&$("adultPermission").checked&&$("childWilling").checked);
  }
  function startChild(){
    child.age=$("childAgeSelect").value;
    child.phase=1;child.searchStart=performance.now();
    const pool=["○","◇","△","□","☆"];
    const cells=Array.from({length:40},(_,i)=>({id:i,symbol:pool[Math.floor(Math.random()*pool.length)]}));
    const targetIndices=new Set();
    while(targetIndices.size<7)targetIndices.add(Math.floor(Math.random()*cells.length));
    cells.forEach((c,i)=>{if(targetIndices.has(i))c.symbol="★";});
    child.search={cells,targets:targetIndices.size,selected:new Set()};
    renderSearch();
  }
  function childHeader(title,description){
    $("childTitle").textContent=title;$("childIntro").textContent=description;
  }
  function renderSearch(){
    childHeader("פעילות 1 מתוך 3 — איתור סימנים","בחר/י את כל הכוכבים שמופיעים בלוח. אפשר לקחת את הזמן. בסיום לוחצים על הכפתור.");
    $("childContent").innerHTML='<div class="task-card"><p><strong>המשימה:</strong> סמנו רק את הכוכבים ★. אין צורך לסמן צורות אחרות.</p><div class="symbol-grid">'+child.search.cells.map(c=>'<button type="button" class="symbol-cell '+(child.search.selected.has(c.id)?"chosen":"")+'" data-cell="'+c.id+'" aria-label="סימן בלוח">'+c.symbol+'</button>').join("")+'</div><p class="task-instructions">סומנו '+child.search.selected.size+' פריטים.</p><button class="button button-primary" id="finishSearch" type="button">סיימתי</button><button class="button button-quiet" id="stopChild" type="button">עצירה וחזרה</button></div>';
    $("childContent").querySelectorAll("[data-cell]").forEach(b=>b.addEventListener("click",()=>{const id=Number(b.dataset.cell);child.search.selected.has(id)?child.search.selected.delete(id):child.search.selected.add(id);renderSearch();}));
    $("finishSearch").addEventListener("click",()=>{child.searchSeconds=Math.round((performance.now()-child.searchStart)/1000);child.phase=2;child.seqRound=0;child.seqGood=0;child.seqAttempt=0;renderSequence();});
    $("stopChild").addEventListener("click",()=>{childReset();show("welcome");});
  }
  function makeSequence(){
    const len=child.age==="4–6"?2:(child.age==="7–9"?3:4);
    return Array.from({length:len},()=>symbols[Math.floor(Math.random()*symbols.length)]);
  }
  function renderSequence(){
    childHeader("פעילות 2 מתוך 3 — זכירת רצף","בכל סבב יוצגו כמה צורות. התבונן/י בהן, וכשהן ייעלמו בחר/י אותן באותו הסדר.");
    child.sequence=makeSequence();
    $("childContent").innerHTML='<div class="task-card"><p>סבב '+(child.seqRound+1)+' מתוך 4</p><div id="sequenceDisplay" class="sequence-display" aria-live="polite">'+child.sequence.join("　")+'</div><p id="sequencePrompt" class="task-instructions">התבוננו ברצף עד שהוא ייעלם.</p><div id="sequenceChoices" class="sequence-choices"></div><button class="button button-quiet" id="stopChild" type="button">עצירה וחזרה</button></div>';
    sequenceTimer=setTimeout(()=>{
      $("sequenceDisplay").textContent="הרצף הוסתר";
      $("sequencePrompt").textContent="בחר/י את הצורות לפי הסדר שבו הופיעו.";
      const choices=$("sequenceChoices");let picked=[];
      choices.innerHTML=symbols.map(s=>'<button type="button" class="sequence-choice" data-symbol="'+s+'">'+s+'</button>').join("");
      choices.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{
        picked.push(b.dataset.symbol);
        if(picked.length===child.sequence.length){
          choices.querySelectorAll("button").forEach(x=>x.disabled=true);
          child.seqAttempt++;
          if(picked.every((s,i)=>s===child.sequence[i]))child.seqGood++;
          child.seqRound++;
          if(child.seqRound<4){renderSequence();}else{child.phase=3;child.ruleRound=0;child.ruleGood=0;renderRules();}
        }
      }));
    },3500);
    $("stopChild").addEventListener("click",()=>{childReset();show("welcome");});
  }
  const ruleOptions=[{shape:"●",color:"כחול",value:"blue-circle"},{shape:"●",color:"כתום",value:"orange-circle"},{shape:"■",color:"כחול",value:"blue-square"},{shape:"■",color:"כתום",value:"orange-square"}];
  function renderRules(){
    childHeader("פעילות 3 מתוך 3 — בחירת צורה לפי כלל","בכל סבב קרא/י את הכלל ובחר/י את הצורה שמתאימה לו. הכלל עשוי להשתנות בין הסבבים.");
    const byColor=child.ruleRound%2===0,correct=byColor?ruleOptions[0]:ruleOptions[0];
    const target=byColor?"כחולה":"עגולה";
    $("childContent").innerHTML='<div class="task-card"><p>סבב '+(child.ruleRound+1)+' מתוך 8</p><h2>בחר/י צורה '+target+'</h2><div class="rule-options">'+ruleOptions.map(o=>'<button type="button" class="rule-option" data-value="'+o.value+'"><span>'+o.shape+'</span><small>'+o.color+'</small></button>').join("")+'</div><button class="button button-quiet" id="stopChild" type="button">עצירה וחזרה</button></div>';
    $("childContent").querySelectorAll(".rule-option").forEach(b=>b.addEventListener("click",()=>{
      const v=b.dataset.value,ok=byColor?v.startsWith("blue"):v.endsWith("circle");
      if(ok)child.ruleGood++;
      child.ruleRound++;
      if(child.ruleRound<8)renderRules();else renderChildResults();
    }));
    $("stopChild").addEventListener("click",()=>{childReset();show("welcome");});
  }
  function renderChildResults(){
    childHeader("סיימת את הפעילויות","תודה שהשתתפת. אין ציון ואין פירוש רפואי לתוצאות.");
    const hits=child.search.cells.filter(c=>c.symbol==="★"&&child.search.selected.has(c.id)).length;
    const falseMarks=child.search.cells.filter(c=>c.symbol!=="★"&&child.search.selected.has(c.id)).length;
    state.childSummary={age:child.age,hits,targets:child.search.targets,falseMarks,searchSeconds:child.searchSeconds,seqGood:child.seqGood,ruleGood:child.ruleGood};
    if(state.parentReportReady)buildReport();
    $("childContent").innerHTML='<div class="task-card child-results"><h2>סיכום הפעילויות</h2><p>איתור סימנים: סומנו '+hits+' מתוך '+child.search.targets+' כוכבים; סומנו בטעות '+falseMarks+' סימנים אחרים. משך הפעילות: '+child.searchSeconds+' שניות.</p><p>זכירת רצף: '+child.seqGood+' מתוך '+child.seqAttempt+' סבבים הושלמו בסדר מדויק.</p><p>בחירת צורה לפי כלל: '+child.ruleGood+' מתוך 8 בחירות תאמו לכלל שהוצג.</p><p class="task-instructions">המספרים מתארים רק את הביצוע בפעילויות האלה. הם אינם ציון קשב, אינם מושווים לבני אותו גיל ואינם יכולים לאבחן או לשלול ADHD. התוצאה עשויה להיות מושפעת מהבנת ההוראות, היכרות עם מחשב או טלפון, עייפות, שפה, ראייה, מוטיבציה והסביבה.</p><div class="button-row"><button class="button button-primary" id="childPrint" type="button">הדפסת הסיכום</button><button class="button button-secondary" id="childAgain" type="button">התחלה מחדש</button><button class="button button-quiet" id="childExit" type="button">חזרה לדף הראשי</button>'+(state.parentReportReady?'<button class="button button-secondary" id="childReturnReport" type="button">חזרה לסיכום ההורה</button>':"")+'</div></div>';
    $("childPrint").addEventListener("click",()=>window.print());
    $("childAgain").addEventListener("click",()=>{childReset();});
    $("childExit").addEventListener("click",()=>{childReset();show("welcome");});
    if(state.parentReportReady)$("childReturnReport").addEventListener("click",()=>{show("report");});
  }
  $("childStart").addEventListener("click",startChild);
  function reset(){
    state.stage=0;state.answers={};state.notes={home:"",school:"",duration:"",impact:"",support:""};state.reportText="";state.childSummary=null;state.parentReportReady=false;
    $("childAge").value="";document.querySelectorAll("input[name=context]").forEach(x=>x.checked=false);
    $("consentCheck").checked=false;$("consentContinue").disabled=true;childReset();show("welcome");
  }
  $("printReport").addEventListener("click",()=>window.print());
  $("copyReport").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(state.reportText);toast("הסיכום הועתק.");}catch(e){toast("אפשר להשתמש בהדפסה ושמירה כ־PDF.");}});
  let installPrompt=null;const installButton=$("installApp");
  window.addEventListener("beforeinstallprompt",event=>{event.preventDefault();installPrompt=event;installButton.classList.remove("hidden");});
  installButton.addEventListener("click",async()=>{if(!installPrompt){toast("אפשר להתקין דרך תפריט הדפדפן: הוספה למסך הבית.");return;}installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;installButton.classList.add("hidden");});
  window.addEventListener("appinstalled",()=>{installButton.classList.add("hidden");toast("האפליקציה הותקנה במכשיר.");});
  if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol))window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
  renderChildWelcome();
})();