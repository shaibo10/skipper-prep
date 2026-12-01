(function(){
const D=window.DATA,AVG=D.avg||{},DIFF=D.diff||{},N=window.NOTES||{},V=window.VIDEOS||{};
const TOPICS={
 sea:{name:"ימאות",icon:"⛵",desc:"כללי דרך, אורות, בטיחות ושיט מעשי"},
 mech:{name:"מכונאות",icon:"⚙️",desc:"מנוע, דלק, קירור, חשמל והנעה"},
 nav:{name:"ניווט (מכשירים)",icon:"🧭",desc:"מצפן, GPS, מכ\"ם, קשר, זמן ומפות"}};
const SUBICON={
 sea:{L:"💡",R:"🚦",S:"📢",B:"🔴",C:"🚩",F:"🛟",M:"⚓",W:"🌦️",G:"📜",V:"🧮",Z:"📌"},
 mech:{E:"⚙️",F:"⛽",L:"🛢️",C:"❄️",P:"💧",T:"🔩",X:"🔋",H:"🛠️"},
 nav:{A:"🗺️",O:"🧭",S:"🎛️",D:"📏",G:"🛰️",V:"🧮",R:"📡",M:"📻",T:"📶",Z:"📌"}};
const ORDER={
 sea:["G","R","L","S","B","C","M","V","W","F","Z"],
 mech:["E","C","F","L","T","P","X","H"],
 nav:["A","O","D","V","R","S","T","M","G","Z"]};
const subKeys=t=>{const all=Object.keys(D.subs[t]).filter(s=>pool(t,s).length);const o=(ORDER[t]||[]).filter(s=>all.includes(s));return o.concat(all.filter(s=>!o.includes(s)))};
const sico=(t,s)=>(SUBICON[t]&&SUBICON[t][s])||"📌";
const PASS_ERR=8,LETTERS="אבגד";
const $=s=>document.querySelector(s),app=$("#app");
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const LS="skipper-prep-v1";
let st;try{st=JSON.parse(localStorage.getItem(LS))||{}}catch(e){st={}}
st.q=st.q||{};st.exams=st.exams||[];
function save(){try{localStorage.setItem(LS,JSON.stringify(st))}catch(e){}}
const Q=D.q;
const pool=(t,s)=>Q.filter(q=>!q.held&&(!t||q.t===t)&&(!s||q.s===s));
const rec=id=>st.q[id]||{r:0,w:0,s:0};
const isMistake=q=>{const x=st.q[q.id];return x&&x.w>0&&x.s<2};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function stats(list){let seen=0,mast=0,wrong=0;list.forEach(q=>{const x=st.q[q.id];if(x&&(x.r+x.w)>0){seen++;if(x.s>=2)mast++;if(isMistake(q))wrong++}});return{n:list.length,seen,mast,wrong}}
const tp=t=>`data-tip="${esc(t)}" aria-label="${esc(t)}" tabindex="0"`;
const pct=(a,b)=>b?Math.round(100*a/b):0;
function bar(p){return`<div class="bar" role="progressbar" aria-valuenow="${Math.round(p*100)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.round(p*100)}%"></i></div>`}
const LBL=["","קל","קל-בינוני","בינוני","קשה","קשה מאוד"];
function myAcc(t,s){let r=0,w=0;pool(t,s).forEach(q=>{const x=st.q[q.id];if(x){r+=x.r;w+=x.w}});return r+w>=6?Math.round(100*r/(r+w)):null}
function dots(n){const c=n>=4?"r":n<=2?"g":"n";return`<span class="dots ${c}" aria-hidden="true">${[1,2,3,4,5].map(i=>`<i class="${i<=n?"on":""}"></i>`).join("")}</span>`}
function chips(t,s,full){
  const l=pool(t,s),x=stats(l),d=(DIFF[t]||{})[s],av=(AVG[t]||{})[s],acc=myAcc(t,s),nv=((V[t]&&V[t][s])||[]).length;
  let h=`<div class="chips">`;
  h+=`<span class="chip" ${tp("מספר שאלות בתרגול")}>📝 ${x.n}</span>`;
  if(av)h+=`<span class="chip b" ${tp("ממוצע שאלות מהנושא בכל מבחן")}>🎯 ${av}</span>`;
  if(d)h+=`<span class="chip" ${tp("קושי: "+LBL[d.score]+(d.why.length?" · "+d.why.join(", "):""))}>${dots(d.score)}</span>`;
  if(acc!=null)h+=`<span class="chip ${acc>=80?"g":acc<60?"r":"w"}" ${tp("אחוז ההצלחה שלך")}>👤 ${acc}%</span>`;
  if(nv&&!full)h+=`<span class="chip" ${tp("סרטוני לימוד")}>🎥 ${nv}</span>`;
  if(x.wrong&&!full)h+=`<span class="chip r" ${tp("שאלות לחזרה")}>❗ ${x.wrong}</span>`;
  return h+`</div>`}

// ---------- home ----------
function home(){
  const all=pool(),s=stats(all),last=st.exams[st.exams.length-1];
  const cards=Object.keys(TOPICS).map(t=>{const x=stats(pool(t));
    return`<a class="card" href="#/t/${t}"><div class="hero"><div class="ico">${TOPICS[t].icon}</div><div><h3 style="margin:0">${TOPICS[t].name}</h3><div class="mut">${TOPICS[t].desc}</div></div></div>${bar(x.n?x.mast/x.n:0)}<div class="mut" ${tp("נשלטו מתוך סך השאלות")}>✅ ${x.mast}/${x.n}${x.wrong?` · <span style="color:var(--bad)">❗ ${x.wrong}</span>`:""}</div></a>`}).join("");
  app.innerHTML=`<h1>שלום 👋 מה לומדים היום?</h1>
  <div class="tiles"><div class="tile" ${tp("שאלות שנשלטו")}><b>${pct(s.mast,s.n)}%</b><span>✅ ${s.mast}/${s.n}</span></div><div class="tile" ${tp("שאלות לחזרה")}><b style="color:${s.wrong?"var(--bad)":"inherit"}">${s.wrong}</b><span>❗</span></div><div class="tile" ${tp("מבחן מדמה אחרון")}><b>${last?last.score+"/"+last.total:"–"}</b><span>📝</span></div></div>
  <div class="row"><a class="btn big" href="#/practice/${s.wrong?"mistakes":"new"}">${s.wrong?`❗ טעויות (${s.wrong})`:"▶ תרגול"}</a>${s.wrong?`<a class="btn sec big" href="#/practice/new" ${tp("שאלות חדשות")}>🆕</a>`:""}</div>
  <h2>📚 נושאי הלימוד</h2><div class="grid">${cards}</div>
  <p class="mut" style="margin-top:20px;text-align:center" ${tp("בכל נושא: קרא, צפה, תרגל ובסוף מבחן מדמה")}>📖 ← 🎥 ← ▶ ← 📝</p>`}

// ---------- topic ----------
function topicVideos(t){const subs=D.subs[t];const seen=new Set();const items=subKeys(t).map(s=>{const l=((V[t]&&V[t][s])||[]).filter(v=>!seen.has(v.u)&&seen.add(v.u));return l.length?`<h3>${sico(t,s)} ${esc(subs[s])}</h3><ul>${l.map(v=>`<li><a href="${v.u}" target="_blank" rel="noopener">${esc(v.t)}</a></li>`).join("")}</ul>`:""}).join("");return items?`<h2>🎥 סרטוני לימוד</h2><div class="card vid">${items}</div>`:""}
function topic(t){
  const subs=D.subs[t];
  const rows=subKeys(t).map((s,k)=>{const l=pool(t,s);if(!l.length)return"";const x=stats(l);
    return`<a class="card" href="#/t/${t}/s/${s}"><div class="hero" style="margin:0"><span class="ord" title="מקום בסדר הלימוד">${k+1}</span><div class="ico sm">${sico(t,s)}</div><h3 style="margin:0">${esc(subs[s])}</h3></div>${chips(t,s)}${bar(x.n?x.mast/x.n:0)}<div class="mut" ${tp("נשלטו מתוך סך השאלות")}>✅ ${x.mast}/${x.n}</div></a>`}).join("");
  const ex=Q.filter(q=>q.held&&q.t===t).length;
  app.innerHTML=`<div class="crumb"><a href="#/">ראשי</a> ‹ ${TOPICS[t].name}</div>
  <div class="hero"><div class="ico">${TOPICS[t].icon}</div><div><h1 style="margin:0">${TOPICS[t].name}</h1><div class="mut">${TOPICS[t].desc}</div></div></div>
  <div class="row"><a class="btn" href="#/practice/topic/${t}" ${tp("תרגול מעורב בכל הנושא")}>▶ תרגול</a><a class="btn sec" href="#/practice/mistakes/${t}" ${tp("הטעויות שלי בנושא")}>❗</a></div>
  <h2 ${tp("מסודר לפי סדר הלימוד המומלץ, מבוסס על קורסים מקוונים. התחל מ-1")}>📚 ‹ 1 ← ${subKeys(t).length}</h2>
  <div class="grid">${rows}</div>${topicVideos(t)}
  <h2>📝 מבחן</h2><div class="card"><div class="chips"><span class="chip" ${tp("שאלות שלא הופיעו בתרגול")}>📝 ${ex}</span><span class="chip" ${tp("מותר עד "+PASS_ERR+" טעויות")}>❌ ≤${PASS_ERR}</span><span class="chip w" ${tp("טעות בשאלת פסילה פוסלת")}>⚠️</span><span class="chip" ${tp("בלי רמזים ובלי תשובות עד הסוף")}>🙈</span></div><a class="btn" href="#/exam/${t}">▶ התחל</a></div>`}

// ---------- sub-topic ----------
function corrList(q){
  if(q.none)return`<div class="corr"><b>אף אחת מהאפשרויות האחרות אינה נכונה:</b> זו התשובה הנכונה.</div>`;
  if(!q.ca)return"";
  const extra=/^כמו [א-ד]/.test(q.a[q.c])?`<li>${esc(q.a[q.c].replace(/^כמו [א-ד]['׳]?\s*/,""))}</li>`:"";
  return`<div class="corr"><b>התשובות הנכונות הן:</b><ul>${q.ca.map(i=>`<li>${esc(q.a[i])}</li>`).join("")}${extra}</ul></div>`}
function autoNotes(t,s){const l=pool(t,s).slice().sort((a,b)=>b.freq-a.freq);
  return`<details><summary>${l.length} ✅</summary>${l.map(q=>`<div class="fact"><b>${esc(q.q)}</b>${(q.ca||q.none)?corrList(q):esc(q.a[q.c])}</div>`).join("")}</details>`}
function vids(t,s){const l=(V[t]&&V[t][s])||[];if(!l.length)return`<p class="mut">🎥 –</p>`;return`<ul class="vid" style="margin:0;padding-inline-start:22px">${l.map(v=>`<li style="margin:.4em 0"><a href="${v.u}" target="_blank" rel="noopener">▶ ${esc(v.t)}</a></li>`).join("")}</ul>`}
function vidsInline(t,s){const l=(V[t]&&V[t][s])||[];if(!l.length)return"";const f=l.slice(0,2).map(v=>`<a href="${v.u}" target="_blank" rel="noopener">▶ ${esc(v.t)}</a>`).join(" · ");return`<div class="vidline" ${tp("סרטוני לימוד בנושא")}>🎥 ${f}${l.length>2?` · <a href="#/t/${t}/s/${s}">+${l.length-2}</a>`:""}</div>`}
function sub(t,s){
  const keys=subKeys(t),pos=keys.indexOf(s),prev=keys[pos-1],next=keys[pos+1];
  const pager=`<div class="pager">${prev?`<a href="#/t/${t}/s/${prev}"><small>→</small>${sico(t,prev)} ${esc(D.subs[t][prev])}</a>`:"<span></span>"}${next?`<a class="nx" href="#/t/${t}/s/${next}"><small>←</small>${sico(t,next)} ${esc(D.subs[t][next])}</a>`:""}</div>`;
  const l=pool(t,s),x=stats(l),html=(N[t]&&N[t][s])||"",d=(DIFF[t]||{})[s],acc=myAcc(t,s),a=(AVG[t]||{})[s];
  app.innerHTML=`<div class="crumb"><a href="#/">ראשי</a> ‹ <a href="#/t/${t}">${TOPICS[t].name}</a> ‹ ${esc(D.subs[t][s])}</div>
  <div class="hero"><div class="ico">${sico(t,s)}</div><div><h1 style="margin:0">${esc(D.subs[t][s])}</h1><div class="mut" ${tp("מקום בסדר הלימוד המומלץ")}>🔢 ${pos+1}/${keys.length}</div></div></div>
  <div class="tiles">
   <div class="tile" ${tp("ממוצע שאלות מהנושא בכל מבחן")}><b>${a||"–"}</b><span>🎯</span></div>
   <div class="tile" ${tp(d?"קושי: "+LBL[d.score]:"קושי")}><b>${d?dots(d.score):"–"}</b><span>💪</span></div>
   <div class="tile" ${tp(acc!=null?"אחוז ההצלחה שלך":"עדיין אין מספיק נתונים")}><b>${acc!=null?acc+"%":"–"}</b><span>👤</span></div></div>
  ${d&&d.why.length?`<p class="mut" ${tp("מה מקשה בנושא")}>💪 ${esc(d.why.join(" · "))}</p>`:""}
  <div class="steps"><a href="#" data-go="read" ${tp("לקרוא את הסיכום")}><b>1</b>📖</a><a href="#" data-go="watch" ${tp("לצפות בסרטונים")}><b>2</b>🎥</a><a href="#" data-go="facts" ${tp("עובדות מפתח מהמאגר")}><b>3</b>✅</a><a href="#/practice/sub/${t}/${s}" ${tp("לתרגל")}><b>4</b>▶</a></div>
  <div class="row"><a class="btn big" href="#/practice/sub/${t}/${s}">▶ תרגל · ${l.length}</a>${x.wrong?`<span class="chip r" ${tp("שאלות לחזרה")}>❗ ${x.wrong}</span>`:""}</div>
  <div class="sec-h" id="read"><span class="ico" ${tp("לקרוא")}>📖</span></div>${html?`<div class="card notes">${html}</div>`:`<div class="card mut">📖 –</div>`}
  <div class="sec-h" id="watch"><span class="ico" ${tp("לצפות")}>🎥</span></div><div class="card">${vids(t,s)}</div>
  <div class="sec-h" id="facts"><span class="ico" ${tp("עובדות מפתח מהמאגר")}>✅</span></div><div class="card">${autoNotes(t,s)}</div>
  <div class="row" style="margin-top:22px"><a class="btn big" href="#/practice/sub/${t}/${s}">▶ תרגל · ${l.length}</a></div>${pager}`;
  app.querySelectorAll("[data-go]").forEach(a=>a.onclick=e=>{e.preventDefault();const el=document.getElementById(a.dataset.go);el&&el.scrollIntoView({behavior:"smooth"})})}

// ---------- practice ----------
let S=null;
function noShuffle(q){return q.a.some(a=>/(כל התשובות|תשובות? [א-ד]|[א-ד]['׳] ?ו-?[א-ד]|ב ו-ג|א ו-ב|א ו-ג|ב"? ו-ג|אף תשובה|כמו א)/.test(a))}
function head(back,title,i,n){return`<div class="pbar"><a class="back" href="${back}" ${tp("יציאה: "+title)}>✕</a><div class="track"><i style="width:${Math.round(100*i/n)}%"></i></div><div class="cnt">${i+1} / ${n}</div></div>`}
function optsHtml(q,order,sel){return order.map((i,p)=>`<button class="opt ${sel===i?"sel":""}" data-i="${i}"><span class="let">${LETTERS[p]||p+1}</span><span class="tx">${esc(q.a[i])}</span></button>`).join("")}
function startPractice(list,title,back){
  if(!list.length){app.innerHTML=`<div class="card"><h2>🎉 אין שאלות להצגה כאן</h2><p>${esc(title)}: אין עדיין שאלות מתאימות.</p><a class="btn" href="${back}">חזרה</a></div>`;return}
  S={mode:"practice",list:shuffle(list),i:0,ok:0,title,back,answered:false};renderQ()}
function renderQ(){
  const q=S.list[S.i];if(!q)return finish();
  const order=noShuffle(q)?q.a.map((_,i)=>i):shuffle(q.a.map((_,i)=>i));S.order=order;S.answered=false;
  const rc=rec(q.id);
  app.innerHTML=`${head(S.back,S.title,S.i,S.list.length)}
  <div class="card"><div>${q.must?`<span class="tag must" ${tp("שאלת פסילה: טעות בה פוסלת")}>⚠️</span>`:""}<span class="tag" ${tp(D.subs[q.t][q.s])}>${sico(q.t,q.s)}</span>${q.freq>1?`<span class="tag" ${tp("השאלה חזרה ב-"+q.freq+" מבחנים")}>🔁 ${q.freq}</span>`:""}${rc.w?`<span class="tag must" ${tp("טעית בשאלה זו "+rc.w+" פעמים")}>❌ ${rc.w}</span>`:""}</div>
  <div class="q">${esc(q.q)}</div>${q.img?`<img class="qimg" src="${q.img}" alt="תמונה לשאלה">`:""}
  ${vidsInline(q.t,q.s)}<div id="opts">${optsHtml(q,order)}</div><div id="fb"></div></div>
  <div class="kbd" style="margin-top:8px" ${tp("קיצורי מקלדת: 1–4 לבחירת תשובה, Enter להמשך")}>⌨️ 1–4 · ⏎</div>`;
  document.querySelectorAll(".opt").forEach(b=>b.onclick=()=>answer(+b.dataset.i))}
function expBlock(q,i){
  const good=i===q.c;const why=good?q.e:q.wx[i];
  return`<div class="exp ${good?"good":"bad"}"><b ${tp(good?"התשובה הנכונה":"תשובה שגויה")}>${good?"✔":"✘"} ${esc(q.a[i])}</b>${good?corrList(q):""}${why?esc(why):"ההסבר לשאלה זו עדיין בהכנה."}</div>`}
function answer(i){
  if(S.answered)return;S.answered=true;const q=S.list[S.i];const ok=i===q.c;
  const r=st.q[q.id]=st.q[q.id]||{r:0,w:0,s:0};
  if(ok){r.r++;r.s++;S.ok++}else{r.w++;r.s=0}r.last=ok?"r":"w";r.ts=Date.now();save();
  document.querySelectorAll(".opt").forEach(b=>{b.disabled=true;const k=+b.dataset.i;if(k===q.c)b.classList.add("right");else if(k===i)b.classList.add("wrong")});
  let h=`<div class="verdict ${ok?"ok":"no"}" role="status"><span aria-hidden="true">${ok?"✅":"❌"}</span>${ok?"נכון!":"לא נכון"}</div>`;
  h+=ok?expBlock(q,q.c):expBlock(q,i)+expBlock(q,q.c);
  const others=q.a.map((_,k)=>k).filter(k=>k!==q.c&&k!==i);
  if(others.length&&others.some(k=>q.wx[k]))h+=`<details><summary ${tp("למה שאר התשובות לא נכונות")}>🔍</summary>${others.map(k=>expBlock(q,k)).join("")}</details>`;
  if(q.img||/תמונה|מפה סינופטית|איור/.test(q.q+q.a.join(" ")))h+=`<p class="mut" ${tp("שאלה זו מסתמכת על תמונה או מפה. ההסבר מבוסס על התשובה שבמאגר ועל הכלל הרלוונטי, וייתכן שאינו מתאר כל פרט בתמונה")}>ℹ️ 🖼️</p>`;
  h+=`<div class="nextbar"><button class="btn big" id="nx">${S.i+1<S.list.length?"השאלה הבאה ←":"סיום"}</button></div>`;
  $("#fb").innerHTML=h;$("#nx").onclick=nextQ;$("#nx").focus({preventScroll:true});const f=$("#fb");f.scrollIntoView&&f.scrollIntoView({behavior:"smooth",block:"nearest"})}
function nextQ(){S.i++;renderQ();scrollTo(0,0)}
function finish(){
  const n=S.list.length;
  app.innerHTML=`<div class="card"><h2 style="margin-top:0">${S.ok===n?"🎉 מצוין! ללא טעויות":"סיום הסבב"}</h2><div class="stat">${S.ok} / ${n}</div>${bar(S.ok/n)}<p>${S.ok===n?"אפשר להמשיך לנושא הבא.":"השאלות שטעית בהן נשמרו ויחזרו אליך ב\"הטעויות שלי\"."}</p><div class="row"><a class="btn" href="${S.back}">חזרה</a><a class="btn sec" href="#/practice/mistakes">❗ הטעויות שלי</a></div></div>`}

// ---------- exam ----------
function startExam(t){
  const list=Q.filter(q=>q.held&&q.t===t);
  S={mode:"exam",t,list,i:0,ans:{},title:"מבחן "+TOPICS[t].name,back:"#/t/"+t,orders:{}};renderExam()}
function renderExam(){
  const q=S.list[S.i];S.order=S.orders[q.id]||(S.orders[q.id]=noShuffle(q)?q.a.map((_,i)=>i):shuffle(q.a.map((_,i)=>i)));
  const sel=S.ans[q.id];const answered=Object.keys(S.ans).length;
  app.innerHTML=`${head(S.back,S.title,S.i,S.list.length)}
  <div class="navgrid" aria-label="ניווט בין שאלות">${S.list.map((x,k)=>`<button data-k="${k}" class="${k===S.i?"cur":S.ans[x.id]!=null?"done":""}" aria-label="שאלה ${k+1}">${k+1}</button>`).join("")}</div>
  <div class="card"><div>${q.must?`<span class="tag must" ${tp("שאלת פסילה: טעות בה פוסלת")}>⚠️</span>`:""}</div><div class="q">${esc(q.q)}</div>${q.img?`<img class="qimg" src="${q.img}" alt="תמונה לשאלה">`:""}
  ${optsHtml(q,S.order,sel)}
  <div class="nextbar"><button class="btn sec" id="pv" ${S.i?"":"disabled"}>→</button><button class="btn big" id="nx">${S.i+1<S.list.length?"הבאה ←":"סיים מבחן"}</button><span class="mut" ${tp("שאלות שנענו")}>✅ ${answered}/${S.list.length}</span></div></div>`;
  document.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{S.ans[q.id]=+b.dataset.i;renderExam()});
  document.querySelectorAll(".navgrid button").forEach(b=>b.onclick=()=>{S.i=+b.dataset.k;renderExam()});
  $("#pv").onclick=()=>{S.i--;renderExam()};
  $("#nx").onclick=()=>{if(S.i+1<S.list.length){S.i++;renderExam();scrollTo(0,0)}else endExam()}}
function endExam(){
  const un=S.list.filter(q=>S.ans[q.id]==null).length;
  if(un&&!confirm(`נותרו ${un} שאלות ללא תשובה (ייחשבו שגויות). לסיים?`))return;
  let wrong=[],mustWrong=0;S.list.forEach(q=>{const a=S.ans[q.id];const ok=a===q.c;const r=st.q[q.id]=st.q[q.id]||{r:0,w:0,s:0};
    if(ok){r.r++;r.s++}else{r.w++;r.s=0;wrong.push(q);if(q.must)mustWrong++}r.last=ok?"r":"w";r.ts=Date.now()});
  const total=S.list.length,score=total-wrong.length;const pass=wrong.length<=PASS_ERR&&!mustWrong;
  st.exams.push({t:S.t,score,total,errors:wrong.length,mustWrong,pass,ts:Date.now()});save();
  app.innerHTML=`<div class="card"><h2 style="margin-top:0">${pass?"🎉 עברת את המבחן המדמה":"לא עברת הפעם"}</h2><div class="stat">${score} / ${total}</div>${bar(score/total)}<div class="chips"><span class="chip ${wrong.length>PASS_ERR?"r":"g"}" ${tp("טעויות (מותר עד "+PASS_ERR+")")}>❌ ${wrong.length}/${PASS_ERR}</span><span class="chip ${mustWrong?"r":"g"}" ${tp("טעויות בשאלות פסילה")}>⚠️ ${mustWrong}</span></div>
  <div class="row"><a class="btn" href="${S.back}">חזרה לנושא</a></div></div><h2>🔍 סקירת הטעויות</h2>
  ${wrong.map(q=>{const a=S.ans[q.id];return`<div class="card"><div>${q.must?'<span class="tag must">⚠️ שאלת פסילה</span>':""}</div><div class="q">${esc(q.q)}</div>${q.img?`<img class="qimg" src="${q.img}" alt="תמונה לשאלה">`:""}${a!=null?expBlock(q,a):`<div class="exp bad">לא נענתה.</div>`}${expBlock(q,q.c)}</div>`}).join("")||"<p>ללא טעויות 👏</p>"}`}

// ---------- other pages ----------
function stat(){
  const rows=Object.keys(TOPICS).map(t=>{const s=stats(pool(t));return`<tr><td>${TOPICS[t].icon} ${TOPICS[t].name}</td><td>${s.seen}/${s.n}</td><td>${s.mast}</td><td>${s.wrong}</td></tr>`}).join("");
  const ex=st.exams.slice().reverse().map(e=>`<tr><td>${new Date(e.ts).toLocaleDateString("he-IL")}</td><td>${TOPICS[e.t].name}</td><td>${e.score}/${e.total}</td><td>${e.pass?'<span class="pill g">עבר</span>':'<span class="pill r">נכשל</span>'}</td></tr>`).join("");
  app.innerHTML=`<h1>📊 התקדמות</h1><div class="card"><table><tr><th>נושא</th><th>נראו</th><th>נשלטו</th><th>לחזרה</th></tr>${rows}</table></div>
  <h2>📝 מבחנים מדמים</h2><div class="card">${ex?`<table><tr><th>תאריך</th><th>נושא</th><th>ציון</th><th></th></tr>${ex}</table>`:"עדיין לא נעשו מבחנים."}</div>
  <h2>💾 גיבוי</h2><div class="row"><button class="btn sec" id="ex">ייצוא התקדמות</button><button class="btn sec" id="im">ייבוא</button><button class="btn sec" id="rs">איפוס</button></div>`;
  $("#ex").onclick=()=>{const b=new Blob([JSON.stringify(st)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="skipper-progress.json";a.click()};
  $("#im").onclick=()=>{const i=document.createElement("input");i.type="file";i.onchange=()=>{const f=i.files[0];const r=new FileReader();r.onload=()=>{try{st=JSON.parse(r.result);save();location.reload()}catch(e){alert("קובץ לא תקין")}};r.readAsText(f)};i.click()};
  $("#rs").onclick=()=>{if(confirm("למחוק את כל ההתקדמות?")){localStorage.removeItem(LS);location.reload()}}}
function mistakes(){
  const l=Q.filter(q=>!q.held&&isMistake(q));
  app.innerHTML=`<h1>❗ הטעויות שלי</h1><p class="mut" ${tp("שאלה יוצאת מהרשימה אחרי שעונים עליה נכון פעמיים ברצף")}>✔✔</p><div class="row">${l.length?`<a class="btn big" href="#/practice/mistakes">▶ תרגל · ${l.length}</a>`:""}</div>
  <div class="card">${l.length?`<table>${l.sort((a,b)=>rec(b.id).w-rec(a.id).w).map(q=>`<tr><td>${esc(q.q)}</td><td class="mut">${sico(q.t,q.s)} ${esc(D.subs[q.t][q.s])}</td><td><span class="pill r">${rec(q.id).w}×</span></td></tr>`).join("")}</table>`:"אין טעויות פתוחות. 🎉"}</div>`}
function sources(){
  app.innerHTML=`<h1>ℹ️ מקורות ושיטת העבודה</h1><div class="card notes"><ul>
  <li><b>פוסידון (posidon.co.il)</b>: 16 מבחני תרגול לסקיפר משיט 30 (ימאות 8, מכונאות 4, ניווט 4), כ-730 שאלות עם תשובה נכונה וסימון שאלות פסילה.</li>
  <li><b>QuizMe (quizme.co.il)</b>: שאלוני "מכונה" ו"ניווט מכשירים" (372 שאלות). שימשו לאימות ההתאמה: ברוב המכריע של השאלות החופפות התשובות זהות.</li>
  <li><b>Skipper24</b>: נבדק, אך התשובות אינן זמינות בלי הרשמה והשאלות שם לרישיון עוצמה ב'. לא נעשה בו שימוש.</li>
  <li><b>המאגר הממשלתי</b> (gov.il, בחינות למשיטים) חסום לגישה אוטומטית ועדיין לא שולב.</li>
  <li>שאלות כפולות אוחדו. "חזרה ב-N מבחנים" מציין כמה פעמים השאלה הופיעה.</li>
  <li>שלושה מבחנים מלאים (אחד לכל נושא) הוצאו מהתרגול ונשמרו למבחן המסכם.</li>
  <li><b>סדר הלימוד</b> נגזר מסדר השיעורים בקורסים מקוונים: סילבוס קורס הימאות של MillyLearn (מבנה ומינוח, חוקי דרך ואורות, תמרון, עוגנים וחבלים, מזג אוויר, מפרשנות), שיעורי הימאות של עמית הרי (1 מבנה, 3 אורות, 4 חבלים ועגינה, 5 מטאורולוגיה), שיעורי המכונה של דור וגמן (1 עקרונות מנוע, 2 מכלולי עזר וגל מדחף, 3 משאבות וחשמל), ושיעורי ניווט המכשירים (1 רשת, זמן ומפות; 2 מצפן, מד עומק ומהירות; 3 מכ"ם והגה אוטומטי; 4 GMDSS; 5 GPS). מיקום "דגלים ואותות מצוקה" ו"בטיחות והצלה" בימאות הוא הערכה, כי לא נמצא סדר מפורש להם.</li>
  <li>"קושי" ו"שאלות במבחן" הם אומדנים לפי השאלות שנאספו, לא נתונים רשמיים.</li>
  <li>ההסברים נכתבו בסיוע בינה מלאכותית על בסיס התשובות במאגר וידע ימאי כללי. אין בהם תחליף לחוברת הרשמית של רשות הספנות.</li></ul></div>`}

// ---------- routing ----------
function setNav(h){const k=!h[0]||h[0]==="t"||h[0]==="practice"||h[0]==="exam"?"home":h[0];document.querySelectorAll("[data-nav]").forEach(a=>a.classList.toggle("on",a.dataset.nav===k))}
function route(){
  const h=location.hash.replace(/^#\/?/,"").split("/");scrollTo(0,0);S=S&&h[0]!=="practice"&&h[0]!=="exam"?null:S;setNav(h);
  try{
  if(!h[0])return home();
  if(h[0]==="t"&&h[2]==="s")return sub(h[1],h[3]);
  if(h[0]==="t")return topic(h[1]);
  if(h[0]==="practice"){
    if(h[1]==="sub")return startPractice(pool(h[2],h[3]),D.subs[h[2]][h[3]],`#/t/${h[2]}/s/${h[3]}`);
    if(h[1]==="topic")return startPractice(pool(h[2]),TOPICS[h[2]].name,`#/t/${h[2]}`);
    if(h[1]==="mistakes")return startPractice(Q.filter(q=>!q.held&&isMistake(q)&&(!h[2]||q.t===h[2])),"הטעויות שלי","#/mistakes");
    if(h[1]==="new")return startPractice(shuffle(Q.filter(q=>!q.held&&!st.q[q.id])).slice(0,30),"שאלות חדשות","#/");
  }
  if(h[0]==="exam")return startExam(h[1]);
  if(h[0]==="mistakes")return mistakes();
  if(h[0]==="stats")return stat();
  if(h[0]==="sources")return sources();
  home()}catch(e){app.innerHTML=`<div class="card">שגיאה: ${esc(e.message)}</div>`}}
// keyboard: 1-4 choose, Enter next
addEventListener("keydown",e=>{
  if(!S||/INPUT|TEXTAREA/.test((e.target||{}).tagName||""))return;
  if(S.mode==="practice"&&!S.answered&&/^[1-4]$/.test(e.key)){const b=document.querySelectorAll(".opt")[+e.key-1];if(b)b.click()}
  else if(S.mode==="practice"&&S.answered&&e.key==="Enter"){const b=$("#nx");if(b&&document.activeElement!==b){e.preventDefault();b.click()}}
  else if(S.mode==="exam"&&/^[1-4]$/.test(e.key)){const b=document.querySelectorAll(".opt")[+e.key-1];if(b)b.click()}});
function effTheme(){const t=document.documentElement.getAttribute("data-theme");return t||(typeof matchMedia==="function"&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")}
function paintTheme(){const e=effTheme();document.querySelectorAll("[data-theme-btn]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.themeBtn===e)))}
document.querySelectorAll("[data-theme-btn]").forEach(b=>b.onclick=()=>{document.documentElement.setAttribute("data-theme",b.dataset.themeBtn);try{localStorage.setItem("skipper-theme",b.dataset.themeBtn)}catch(e){}paintTheme()});
paintTheme();
addEventListener("hashchange",route);route();
})();
