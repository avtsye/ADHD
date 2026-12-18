(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const screens = ["welcome","consent","assessment","report"];
  const state = {stage:0,answers:{},focus:null,memory:null,reportText:""};
  const scale = ["כמעט אף פעם","לעיתים רחוקות","לפעמים","לעיתים קרובות"];
  const questions = [
    ["כשאני מתחיל/ה משימה, קל לי להישאר איתה עד סופה.","מיקוד"],
    ["רעשים, תנועה או שיחות בסביבה מסיטים את תשומת הלב שלי.","מיקוד"],
    ["אני מוצא/ת את עצמי עובר/ת בין כמה דברים בלי להשלים אותם.","מיקוד"],
    ["גם כשמשהו מעניין אותי, קשה לי לפעמים לשמור על רצף לאורך זמן.","מיקוד"],
    ["אני שם/ה לב שפספסתי פרטים בהוראות או בטקסט שקראתי.","מיקוד"],
    ["אני דוחה התחלה של משימה גם כשברור לי מה צריך לעשות.","התחלה"],
    ["קשה לי להעריך כמה זמן תדרוש ממני משימה.","התארגנות"],
    ["אני מצליח/ה לפרק משימה גדולה לשלבים קטנים וברורים.","התארגנות",true],
    ["אני זוכר/ת מה תכננתי לעשות בלי להזדקק לתזכורת.","זיכרון",true],
    ["אני שוכח/ת פרטים או הוראות שנאמרו לי לפני זמן קצר.","זיכרון"],
    ["כשיש כמה הוראות ברצף, קשה לי לזכור את כולן.","זיכרון"],
    ["אני מצליח/ה לחזור למשימה אחרי הפרעה קצרה.","התמדה",true],
    ["משימות ארוכות גורמות לי לאבד עניין או להתעייף מהר.","התמדה"],
    ["אני בודק/ת את העבודה שלי ומבחין/ה בטעויות לפני סיום.","בקרה",true],
    ["אני מאבד/ת חפצים או מתקשה לזכור היכן הנחתי אותם.","התארגנות"],
    ["אני מרגיש/ה שהביצוע שלי משתנה מאוד לפי המקום או השעה.","הקשר"]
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
    const titles=["שאלון אישי","משימת מיקוד","משימת זיכרון"];
    const desc=["בחר/י את התשובה שמתארת בצורה הטובה ביותר את החוויה שלך בתקופה האחרונה.","במשימה הבאה סמן/י את כל האותיות ש׳ מופיעות ברשת. אין מגבלת זמן; עבוד/י בקצב נוח.","נצפה ברצף קצר של ספרות. לאחר שייעלם, הקלד/י את הרצף כפי שזכרת."];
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
    const chosenCount=focusSelected.size;
    $("stageContent").innerHTML='<div class="task-card"><span class="report-pill">משימה 1 · הבחנה חזותית</span><h3>סמן/י את כל האותיות ש׳</h3><p class="task-instructions">לחיצה על אות מסמנת אותה. אפשר לבטל סימון בלחיצה נוספת. בסיום לחץ/י על ״בדיקת המשימה״.</p><div class="task-meta"><span>נבחרו: <b id="selectedCount">'+chosenCount+'</b></span><span>מספר פריטים: 50</span></div><div class="letter-grid">'+focusItems.map(x=>'<button type="button" class="letter-cell '+(x.ch==="ש"?"target":"")+' '+(focusSelected.has(x.id)?"chosen":"")+'" data-id="'+x.id+'" aria-pressed="'+focusSelected.has(x.id)+'">'+x.ch+'</button>').join("")+'</div><button type="button" class="button button-secondary" id="checkFocus">בדיקת המשימה</button><div id="focusFeedback" aria-live="polite"></div></div>';
    $("stageContent").querySelectorAll(".letter-cell").forEach(b=>b.addEventListener("click",()=>{const id=Number(b.dataset.id);focusSelected.has(id)?focusSelected.delete(id):focusSelected.add(id);b.classList.toggle("chosen",focusSelected.has(id));b.setAttribute("aria-pressed",String(focusSelected.has(id)));$("selectedCount").textContent=focusSelected.size;state.focus=null;}));
    $("checkFocus").addEventListener("click",()=>{const targets=focusItems.filter(x=>x.target);const hits=targets.filter(x=>focusSelected.has(x.id)).length;const falseAlarms=focusItems.filter(x=>!x.target&&focusSelected.has(x.id)).length;state.focus={hits,total:targets.length,falseAlarms,selected:focusSelected.size};$("focusFeedback").innerHTML='<div class="task-feedback">המשימה נשמרה. סימנת '+hits+' מתוך '+targets.length+' פריטי מטרה, וסימנת '+falseAlarms+' פריטים שאינם מטרה. הנתון מתאר את הביצוע במשימה הזאת בלבד.</div>';});
  }
  function renderMemory(){
    const seq="58317";
    state.memory={sequence:seq,shown:false,answer:""};
    $("stageContent").innerHTML='<div class="task-card"><span class="report-pill">משימה 2 · זיכרון קצר</span><h3>התבונן/י ברצף הספרות</h3><p class="task-instructions">קח/י כמה רגעים להתבונן ברצף. כשתהיה/י מוכן/ה, לחץ/י על הכפתור כדי להסתיר אותו ולהקליד את מה שזכרת.</p><div class="memory-sequence" id="memorySequence" aria-label="רצף ספרות">'+seq+'</div><button type="button" class="button button-secondary" id="hideMemory">הסתרת הרצף</button><div id="memoryEntry" class="hidden"><label for="memoryAnswer">הקלד/י את הרצף שזכרת</label><input id="memoryAnswer" class="memory-input" inputmode="numeric" maxlength="5" autocomplete="off" placeholder="•••••"><p class="task-instructions">אין צורך לנחש. אפשר להשאיר ריק אם אינך זוכר/ת.</p></div><div id="memoryFeedback"></div></div>';
    $("hideMemory").addEventListener("click",()=>{state.memory.shown=true;$("memorySequence").textContent="•••••";$("hideMemory").disabled=true;$("memoryEntry").classList.remove("hidden");$("memoryAnswer").focus();});
    $("memoryAnswer")?.addEventListener("input",e=>state.memory.answer=e.target.value.replace(/\D/g,"").slice(0,5));
  }
  $("stageBack").addEventListener("click",()=>{if(state.stage>0){state.stage--;renderStage();}});
  $("stageNext").addEventListener("click",()=>{
    if(state.stage===0){const answered=Object.keys(state.answers).length;if(answered<questions.length){toast("נותרו "+(questions.length-answered)+" שאלות ללא מענה. אפשר להמשיך רק לאחר מענה על כולן.");return;}}
    if(state.stage===1&&!state.focus){toast("יש להשלים את משימת המיקוד באמצעות כפתור בדיקת המשימה.");return;}
    if(state.stage===2){if(!state.memory?.shown){toast("תחילה יש להסתיר את רצף הספרות.");return;}state.memory.answer=$("memoryAnswer").value.replace(/\D/g,"").slice(0,5);state.memory.correct=state.memory.answer===state.memory.sequence;buildReport();show("report");return;}
    state.stage++;renderStage();
  });
  function domainSummary(){
    const domains={};
    questions.forEach((q,i)=>{const d=q[1];if(!domains[d])domains[d]=[];let v=state.answers[i];if(q[2])v=3-v;domains[d].push(v);});
    return Object.entries(domains).map(([name,vals])=>({name,mean:vals.reduce((a,b)=>a+b,0)/vals.length,count:vals.length}));
  }
  function buildReport(){
    const summaries=domainSummary();
    const labels=["מעט ביטוי בתשובות","ביטוי מתון בתשובות","ביטוי בולט יחסית בתשובות"];
    const cards=summaries.map(d=>{const level=d.mean<1?"נמוך יחסית":d.mean<2?"בינוני":"בולט יחסית";return '<article class="report-card"><span class="report-pill">'+d.name+'</span><h3>'+level+'</h3><p>על פי התשובות בתחום זה, נרשם ממוצע תיאורי של '+d.mean.toFixed(1)+' מתוך 3. אין לפרש נתון זה כציון רפואי או כהשוואה לאוכלוסייה.</p></article>';}).join("");
    const focus=state.focus||{hits:0,total:7,falseAlarms:0};
    const mem=state.memory||{correct:false,answer:""};
    const focusText='במשימת המיקוד סומנו '+focus.hits+' מתוך '+focus.total+' אותיות מטרה, לצד '+focus.falseAlarms+' סימונים נוספים.';
    const memoryText=mem.correct?'הוקלד רצף הספרות במדויק.':'הרצף שהוקלד לא תאם במלואו לרצף שהוצג.'; 
    const strengths=summaries.filter(d=>d.mean<1.5).map(d=>d.name);
    const attention=summaries.filter(d=>d.mean>=2).map(d=>d.name);
    const strengthsText=strengths.length?'בתשובות שלך הופיעו פחות קשיים מדווחים בתחומים: '+strengths.join(", ")+'.':'לא בלט תחום אחד עם מעט קשיים מדווחים; כדאי לעיין בתשובות ובהקשר שלהן.';
    const attentionText=attention.length?'תחומים שכדאי לבדוק לעומק בשיחה: '+attention.join(", ")+'.':'לא הופיע תחום עם ריבוי גבוה במיוחד של קשיים מדווחים בשאלון זה.';
    $("reportContent").innerHTML='<div class="report-grid">'+cards+'<article class="report-card wide"><span class="report-pill">ביצוע במשימות</span><h3>תוצאות נקודתיות</h3><p>'+focusText+' '+memoryText+' המשימות קצרות ולא מתוקננות; תוצאה בודדת יכולה להשתנות לפי עייפות, היכרות, תנאי הסביבה וגורמים נוספים.</p></article><article class="report-card"><span class="report-pill">נקודות שכדאי לשמר</span><h3>מה עשוי לסייע לך</h3><p>'+strengthsText+'</p></article><article class="report-card"><span class="report-pill">נושאים להתבוננות</span><h3>מה כדאי לברר</h3><p>'+attentionText+'</p></article><article class="report-card wide"><span class="report-pill">הצעות מעשיות לניסיון</span><h3>צעדים קטנים שאפשר לבדוק</h3><p>• לחלק משימה גדולה לצעד ראשון של 10 דקות.<br>• לכתוב הוראות ורעיונות במקום להסתמך על הזיכרון בלבד.<br>• לצמצם הסחות בסביבת העבודה ולתכנן הפסקות קצרות.<br>• לבדוק באילו שעות ובאילו תנאים קל לך יותר להתרכז.</p></article></div>';
    state.reportText="מפת הקשב — סיכום אישי\n\n"+summaries.map(d=>d.name+": ממוצע תיאורי "+d.mean.toFixed(1)+"/3").join("\n")+"\n\n"+focusText+"\n"+memoryText+"\n\n"+strengthsText+"\n"+attentionText+"\n\nהבהרה: זהו כלי להתבוננות עצמית בלבד. הוא אינו אבחון רפואי, אינו תקן קליני ואינו מחליף הערכה מקצועית.";
  }
  $("printReport").addEventListener("click",()=>window.print());
  $("copyReport").addEventListener("click",async()=>{try{await navigator.clipboard.writeText(state.reportText);toast("הסיכום הועתק.");}catch(e){toast("ההעתקה אינה זמינה בדפדפן זה. אפשר להשתמש בהדפסה ושמירה כ־PDF.");}});
  function reset(){state.stage=0;state.answers={};state.focus=null;state.memory=null;state.reportText="";focusSelected=new Set();$("consentCheck").checked=false;$("consentContinue").disabled=true;show("welcome");}
})();