/* tour.js — K3's voice tour of a K3 page. One line on any page: <script src="/tour.js" defer></script>
   Tap "🔊 Tour": K3 lights up each part of the page and says what it does, in English or Kiswahili.
   Back, Next, mute, language and close on every step. Remembers where you stopped. Uses the phone's own voice. */
(()=>{
const T={
 chat:[
  ['#th','This is your chat with K3. It asks one question at a time.','Hapa ni mazungumzo yako na K3. Inakuuliza swali moja kwa wakati.'],
  ['.chips','Tap an answer, or Other to type your own.','Gusa jibu, au Other kuandika lako.'],
  ['#tx','Or just type here and press the orange arrow.','Au andika hapa kisha bonyeza mshale wa machungwa.'],
  ['.nv','These three buttons take you anywhere: Chat, Groups and the Store.','Vitufe hivi vitatu vinakupeleka kokote: Chat, Vikundi na Duka.'],
  ['#bk','Made a mistake? Back takes you one step back.','Umekosea? Back inakurudisha hatua moja.']],
 apps:[
  ['.tabs','Switch between Apps and Groups here.','Badilisha kati ya Apps na Vikundi hapa.'],
  ['.card','Each card is a K3 app. Tap Open to use it. The shining ones are the top three.','Kila kadi ni app ya K3. Gusa Open kuitumia. Zinazong\'aa ni tatu bora.'],
  ['nav','Chat, Groups and Store are always at the bottom.','Chat, Vikundi na Duka viko chini kila wakati.']],
 kitenzi:[
  ['^.door','Start here. Find gets work done, Earn gets you paid jobs, Join takes you to a chama. Other is for your people.','Anza hapa. Earn kupata kazi za malipo, Find kwa chakula, kazi au fundi, Join kwa chama, Other kwa watu wako.'],
  ['.wrap','This part is only yours: what to finish, what you spent and what you earned.','Sehemu hii ni yako tu: cha kumaliza, ulichotumia na ulichopata.'],
  ['#tx','Or type one sentence. K3 turns it into a contract, and remembers you.','Au andika sentensi moja. K3 inaigeuza kuwa mkataba, na inakukumbuka.'],
  ['#ms','Your K3 helper sits here. Ask it anything when you are stuck.','Msaada wa K3 uko hapa. Uliza chochote ukikwama.'],
  ['.nv','Chat, Groups and the Store, one tap away.','Chat, Vikundi na Duka, kwa kugusa mara moja.'],
  ['#rs','Start over any time with this button.','Anza upya wakati wowote kwa kitufe hiki.']]};
const page=location.pathname.replace(/\/index\.html$|\.html$|\/$/g,'').split('/').pop()||'home';
const steps=(T[page]||[]); if(!steps.length)return;
const K='k3tour.'+page; let S; try{S=JSON.parse(localStorage.getItem(K))}catch(e){} S=S||{i:0,sw:false,mute:false};S.lang=S.lang||'sw';
// Kiswahili carries the green tick and comes first. v = the phone voice to look for; mic = phones can listen in it.
const LANGS=[['sw','Kiswahili ✅','sw-KE',1],['en','English','en-KE',1],['so','Soomaali','so-SO',1],['ki','Gĩkũyũ (Kikuyu)','',0],['mer','Kĩmĩĩrũ (Kimeru)','',0],['luo','Dholuo','',0],['kln','Kalenjin','',0],['kam','Kĩkamba','',0],['luy','Luhya','',0],['mas','Maa (Maasai)','',0],['guz','Ekegusii','',0],['lg','Luganda','lg-UG',0],['rw','Kinyarwanda','rw-RW',0],['am','አማርኛ Amharic','am-ET',1],['om','Afaan Oromoo','om-ET',0],['ti','ትግርኛ Tigrinya','ti-ER',0],['ha','Hausa','ha-NG',0],['yo','Yorùbá','yo-NG',0],['ig','Igbo','ig-NG',0],['zu','isiZulu','zu-ZA',1],['xh','isiXhosa','xh-ZA',0],['af','Afrikaans','af-ZA',1],['sn','chiShona','sn-ZW',0],['ln','Lingala','ln-CD',0],['wo','Wolof','wo-SN',0],['ar','العربية Arabic','ar-EG',1]];
const L=()=>LANGS.find(x=>x[0]===S.lang)||LANGS[0], LN=()=>L()[1].replace(' ✅','');
function pickLang(back){card.innerHTML=`<div><div class="tp"><b>Language · Lugha</b><button data-l="x">‹ Back</button></div><div style="max-height:46vh;overflow:auto;display:flex;flex-direction:column;gap:6px">${LANGS.map(x=>`<button data-l="${x[0]}" style="text-align:left;${x[0]===S.lang?'border-color:#f26207':''}">${x[1]}</button>`).join('')}<button data-l="other" style="text-align:left">Other · Nyingine</button></div></div>`;
 card.onclick=e=>{const a=e.target.closest('[data-l]');if(!a)return;const c=a.dataset.l;
  if(c==='other'){const n=prompt('Which language?');if(n){LANGS.push([n.toLowerCase(),n,'',0]);S.lang=n.toLowerCase()}}else if(c!=='x')S.lang=c;
  S.sw=S.lang==='sw';save();back()}}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
const css=document.createElement('style');css.textContent=`
#k3tb{position:fixed;right:12px;bottom:150px;z-index:6;border:0;border-radius:999px;padding:10px 14px;font:600 14px "IBM Plex Sans",system-ui,sans-serif;color:#fff;background:linear-gradient(135deg,#f26207,#ff9a3c);box-shadow:0 6px 18px rgba(242,98,7,.4);cursor:pointer}
#k3ring{position:fixed;z-index:40;border-radius:14px;box-shadow:0 0 0 3px #ff9a3c,0 0 0 9999px rgba(0,0,0,.6);pointer-events:none;transition:all .25s}
#k3tc{position:fixed;left:0;right:0;bottom:0;z-index:41;display:flex;justify-content:center}
#k3tc>div{background:#141414;color:#f2f2f2;width:100%;max-width:480px;border-radius:18px 18px 0 0;padding:16px 16px calc(14px + env(safe-area-inset-bottom));font:15px/1.5 "IBM Plex Sans",system-ui,sans-serif;border-top:1px solid #2a2a2a}
#k3tc .tp{display:flex;align-items:center;gap:8px;margin-bottom:6px;color:#9a9a9a;font-size:13px}
#k3tc .tp b{color:#ff9a3c;flex:1}
#k3tc button{font:inherit;border-radius:12px;border:1px solid #2e2e2e;background:#1d1d1d;color:#f2f2f2;min-height:44px;padding:8px 12px;cursor:pointer}
#k3tc .row{display:flex;gap:8px;margin-top:12px}#k3tc .row button{flex:1}
#k3tc .nx{background:#f26207;border-color:#f26207;color:#fff;font-weight:600}
@media (prefers-reduced-motion:reduce){#k3ring{transition:none}}`;document.head.appendChild(css);
const btn=document.createElement('button');btn.id='k3tb';btn.textContent='🔊 Tour';btn.setAttribute('aria-label','Voice tour of this page');document.body.appendChild(btn);
// once you start reading, shrink so it never covers a price or a button
addEventListener('scroll',()=>{const s=scrollY>60;btn.textContent=s?'🔊':'🔊 Tour';btn.style.cssText=s?'padding:0;width:44px;height:44px;opacity:.85;right:8px':''},{passive:true});
let ring,card;
function say(t){if(S.mute||!('speechSynthesis' in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);
 const want=S.lang,vs=speechSynthesis.getVoices();u.lang=L()[2]||S.lang;
 const v=vs.find(x=>x.lang.toLowerCase()===(L()[2]||'').toLowerCase())||vs.find(x=>x.lang.toLowerCase().startsWith(want));if(v)u.voice=v;else if(!['sw','en'].includes(want))return;u.rate=.95;speechSynthesis.speak(u)}
function stop(){if('speechSynthesis' in window)speechSynthesis.cancel();ring&&ring.remove();card&&card.remove();ring=card=null;btn.hidden=false}
function show(i){S.i=Math.max(0,Math.min(i,steps.length-1));save();btn.hidden=true;
 const [sel,en,sw]=steps[S.i],el=sel[0]==='^'?(document.querySelector(sel.slice(1))||{}).parentElement:document.querySelector(sel);
 if(!ring){ring=document.createElement('div');ring.id='k3ring';document.body.appendChild(ring)}
 if(el){el.scrollIntoView({block:'center',behavior:'instant'});const r=el.getBoundingClientRect();Object.assign(ring.style,{left:r.left-6+'px',top:r.top-6+'px',width:r.width+12+'px',height:r.height+12+'px',display:'block'})}else ring.style.display='none';
 if(!card){card=document.createElement('div');card.id='k3tc';document.body.appendChild(card)}
 const t=S.sw?sw:en,last=S.i===steps.length-1;
 card.innerHTML=`<div><div class="tp"><b>K3 · ${S.i+1} of ${steps.length}</b><button data-a="lang">🌍 ${LN()}</button><button data-a="mute" aria-label="Sound">${S.mute?'🔇':'🔊'}</button><button data-a="talk" aria-label="Talk to K3">🎙</button><button data-a="x" aria-label="Close">✕</button></div>${t}<div class="row">${S.i?'<button data-a="b">‹ Back</button>':''}<button class="nx" data-a="n">${last?(S.sw?'Maliza':'Done'):(S.sw?'Endelea ›':'Next ›')}</button></div></div>`;
 card.onclick=e=>{const a=e.target.closest('[data-a]');if(!a)return;const k=a.dataset.a;
  if(k==='n'){if(last){S.i=0;save();stop()}else show(S.i+1)}
  else if(k==='b')show(S.i-1);else if(k==='x')stop();
  else if(k==='mute'){S.mute=!S.mute;save();if(S.mute)speechSynthesis.cancel();show(S.i)}
  else if(k==='lang'){pickLang(()=>show(S.i))}
  else if(k==='talk')talk()};
 say(t)}

// ---- Talk: K3 listens, answers out loud, suggests on the spot, until you both agree. Then your feedback.
function needK3(){return window.K3?Promise.resolve():new Promise(r=>{const x=document.createElement('script');x.src='/k3.js';x.onload=r;x.onerror=r;document.head.appendChild(x)})}
const CK='k3talk.'+page;let C;try{C=JSON.parse(localStorage.getItem(CK))}catch(e){}C=C||{msgs:[],agreed:''};C.busy=false;
const keep=()=>{try{localStorage.setItem(CK,JSON.stringify({msgs:C.msgs.slice(-20),agreed:C.agreed,rate:C.rate,deal:C.deal}))}catch(e){}};let rec=null,on=false;
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const where=document.title;
const FACTS='K3 facts: joining K3 is KSh 1, once. k3nya.com/kitenzi has four doors: Earn (paid jobs; earners apply step by step; 3 months free, then KSh 3,500 a month, Premium KSh 5,000, or KSh 200 a month upfront with the rest as a loan), Find (food, work, a fundi near you, nearest first), Join (a chama seat: KSh 2,000 once, K3 members pledge it and pay after the chama earns its green tick), Other (your people: private 1-to-1 chats, encrypted). Polaris is a free shop deni book; Polaris Pro is KSh 1,500 a month. k3nya.com/apps is the K3 Store: the apps K3 makes (Kitenzi for finding and earning, Polaris free shop deni book, Polaris Pro sales recorder, Viwanda makers and brands, Compass for shops, Boma Wallet money book, RentPay for rent by M-Pesa, Safi for cleaning, Chamas, Build your page), plus verified brands. When something the person is doing fits one of these, suggest it in one line with its link, the way a good guide suggests the right tool mid-job; never more than one suggestion at a time, and never a brand that is not listed there. Payments are M-Pesa through K3 Pay. Money counts only when M-Pesa confirms it.';
const CTX=()=>`You are K3, the voice guide and sales host inside k3nya.com, on the page "${where}" (${location.pathname}). You talk like a warm Nairobi call-centre host who knows the business: short (one to three spoken sentences), friendly, never pushy. Match the person's language exactly: Sheng, Kiswahili, Somali or English, mixed the way they mix it. They chose ${LN()}: answer in ${LN()}${['sw','en'].includes(S.lang)?' (Sheng is fine if they use it)':''}. If you are unsure of a word in that language, keep it simple rather than guess. ${S.name?`Their name is ${S.name}; use it naturally, not every line.`:`You don't know their name yet. Early on, ask what to call them. When they tell you, start that reply with NAME:<their name>| and then carry on.`} Your job: find out what they came for, explain the one feature that fits in plain words, suggest a concrete next step (join a chama, apply to earn, find a fundi, write a contract, open a K3 app), and adjust until they're happy. Offer to remember where they stopped so they can come back to review. Talk like a good Gikomba trader: warm banter, quick back-and-forth, name a fair price, take their counter-offer seriously, meet them somewhere fair, and say clearly when it is your last price (bei ya mwisho). Never push a worker's pay below a fair floor for the area. One question at a time; never send them to a form. Gather what the deal needs as you talk: who, what, how much, by when (for a job role also how long; for raising money also what backers get, which must be thanks or repayment, never shares or profits). When they agree, start your reply with "AGREED:" and the deal in one line, then on a new line write DEAL: and one line of JSON {"type":"work|role|raise","a":"buyer, employer or business","b":"worker, person hired or owner","what":"...","price_kes":number,"when":"...","extra":"how long, or what backers get"}. Leave out any field you don't know. Never invent prices or features beyond these facts. Never ask for M-Pesa PINs, K3 keys or ID numbers. ${FACTS}`;
function talk(){
 if(!S.ok){return consent()}
 if(!C.msgs.length&&!C.greeted&&!['sw','en','so'].includes(S.lang)){C.greeted=1;C.msgs.push({role:'user',content:'Greet me warmly in my language, introduce yourself as K3 in one line, and ask what I came for.',h:1});C.busy=true;needK3().then(async()=>{const j=window.K3?await K3.ask(clean(C.msgs),CTX()):{};C.busy=false;const r=j.reply||j.error||'…';C.msgs.push({role:'assistant',content:r});talk();say(r)})}
 if(!C.msgs.length&&!C.greeted){C.greeted=1;const g=S.lang==='so'?`Iska warran ${S.name||''}! Aniga waa K3. Wax walba halkan waan kugu hagi doonaa. Maxaad maanta rabtaa: inaad ku biirto chama, shaqo, fundi, mise qandaraas?`:S.sw?`Niaje ${S.name||'boss'}! Mimi ni K3. Nitakuguide kwa kila kitu hapa. Unataka nini leo: kujoin chama, kupata kazi, kupata fundi, au kuandika contract?`:`Hey ${S.name||'there'}! I'm K3. I'll walk you through everything here. What brings you today: joining a chama, getting work, finding a fundi, or writing a contract?`;C.msgs.push({role:'assistant',content:g});setTimeout(()=>say(g),50)}
 keep();
 ring&&(ring.style.display='none');btn.hidden=true;
 if(!card){card=document.createElement('div');card.id='k3tc';document.body.appendChild(card)}
 const Lm=C.msgs.filter(m=>!m.h).slice(-4).map(m=>`<div style="margin:4px 0;${m.role==='user'?'text-align:right;color:#ffb98a':''}">${esc(m.content.replace(/^AGREED:\s*/,'✓ '))}</div>`).join('')||`<div style="color:#9a9a9a">${S.sw?'Gusa 🎙 kisha ongea. Niambie unachotaka.':'Tap 🎙 and speak. Tell me what you want.'}</div>`;
 card.innerHTML=`<div><div class="tp"><b>K3 · talking</b><button data-c="forget" aria-label="Forget this talk">🗑</button><button data-c="lang">🌍 ${LN()}</button><button data-c="mute">${S.mute?'🔇':'🔊'}</button><button data-c="x" aria-label="Close">✕</button></div>
  <div style="max-height:34vh;overflow:auto">${Lm}${C.busy?'<div style="color:#9a9a9a">…</div>':''}</div>
  ${C.agreed?`<div style="margin-top:10px;padding:10px;border-radius:12px;background:#10261a;color:#bbf7d0">✓ ${esc(C.agreed)}</div>
   <div class="row"><button data-c="more">‹ ${S.sw?'Endelea kuongea':'Keep talking'}</button></div><div class="row"><button class="nx" data-c="contract">📄 ${S.sw?'Iandike kama contract':'Make it a contract'}</button></div><div class="row"><button data-c="up">👍 Good</button><button data-c="down">👎 Not right</button></div>
   <div class="row"><input id="k3fb" placeholder="${S.sw?'Maoni yako (si lazima)':'Your feedback (optional)'}" style="flex:1;font:inherit;padding:10px;border-radius:12px;border:1px solid #2e2e2e;background:#0d0d0d;color:#f2f2f2"><button class="nx" data-c="send">${S.sw?'Tuma':'Send'}</button></div>`
  :`<div class="row"><input id="k3ti" placeholder="${S.sw?'Au andika hapa':'Or type here'}" style="flex:2;font:inherit;padding:10px;border-radius:12px;border:1px solid #2e2e2e;background:#0d0d0d;color:#f2f2f2"><button class="nx" data-c="mic" ${SR&&L()[3]?'':'disabled title="Type for now: phones cannot listen in this language yet."'}>${on?'⏹':'🎙'}</button></div>
   <div class="row"><button data-c="back">‹ ${S.sw?'Rudi kwa ziara':'Back to tour'}</button><button data-c="ok">✓ ${S.sw?'Tumekubaliana':'That\'s it'}</button></div>`}</div>`;
 const ti=document.getElementById('k3ti');if(ti)ti.onkeydown=e=>{if(e.key==='Enter'&&ti.value.trim()){send(ti.value.trim())}};
 card.onclick=e=>{const a=e.target.closest('[data-c]');if(!a)return;const k=a.dataset.c;
  if(k==='x'){stopMic();stop()}else if(k==='back'){stopMic();show(S.i)}
  else if(k==='lang'){pickLang(talk)}else if(k==='mute'){S.mute=!S.mute;save();if(S.mute)speechSynthesis.cancel();talk()}
  else if(k==='mic'){on?stopMic():listen()}
  else if(k==='ok'){const last=[...C.msgs].reverse().find(m=>m.role==='assistant');C.agreed=last?last.content.replace(/^AGREED:\s*/,''):(S.sw?'Tumekubaliana':'Agreed');talk()}
  else if(k==='more'){C.agreed='';C.deal=null;talk()}
  else if(k==='forget'){C.msgs=[];C.agreed='';C.rate='';C.deal=null;C.greeted=0;delete S.name;save();keep();talk()}
  else if(k==='contract'){C.deal&&C.deal.type?contract(C.deal.type,C.deal):contract()}
  else if(k==='up'||k==='down'){C.rate=k;a.style.borderColor='#f26207'}
  else if(k==='send'){feedback()}};
 if(ti)ti.focus&&0}

const USD_KES=130.20, CAP=Math.round(300000000*USD_KES); // a K3 contract can be worth up to US$300,000,000 (KSh 39,060,000,000 at CBK's 130.20)
function contract(type,deal){const inp='font:inherit;padding:10px;border-radius:12px;border:1px solid #2e2e2e;background:#0d0d0d;color:#f2f2f2;width:100%;margin-top:6px';
 if(!type){card.innerHTML=`<div><div class="tp"><b>📄 What kind of contract?</b><button data-y="back">‹ Back</button></div>
  <div style="display:flex;flex-direction:column;gap:6px">
  <button data-y="work" style="text-align:left">🛠 A job done<br><small style="color:#9a9a9a">One piece of work, one price</small></button>
  <button data-y="role" style="text-align:left">🎓 A job role<br><small style="color:#9a9a9a">An employer hires someone: a university, shop, firm</small></button>
  <button data-y="raise" style="text-align:left">💰 Raise money for a business<br><small style="color:#9a9a9a">People pledge toward your business</small></button>
  <button data-y="other" style="text-align:left">✍️ Other<br><small style="color:#9a9a9a">Tell K3 in your words</small></button></div></div>`;
  card.onclick=e=>{const a=e.target.closest('[data-y]');if(!a)return;const y=a.dataset.y;if(y==='back')return talk();if(y==='other'){C.agreed='';keep();return talk()}contract(y)};return}
 const F={work:[['cA','Me (name)',S.name||''],['cB','Who does the work',''],['cW','What is agreed',C.agreed],['cP','Price in KSh (up to US$300,000,000)',''],['cD','Done by (date)','']],
  role:[['cA','Employer (e.g. a university, shop, company)',''],['cB','Person hired',S.name||''],['cW','Job role and duties',C.agreed],['cP','Pay per month in KSh',''],['cD','Start date',''],['cL','How long (e.g. 6 months)','']],
  raise:[['cA','Business',''],['cB','Owner (name)',S.name||''],['cW','What the money is for',C.agreed],['cP','Amount to raise in KSh (up to US$300,000,000)',''],['cD','Raise by (date)',''],['cG','What backers get: thanks only, or repaid by a date','thanks only']]}[type];
 if(deal){const m={cA:deal.a,cB:deal.b,cW:deal.what||C.agreed,cP:deal.price_kes?String(deal.price_kes):'',cD:deal.when,cL:deal.extra,cG:deal.extra};F.forEach(f=>{if(m[f[0]])f[2]=m[f[0]]})}
 card.innerHTML=`<div><div class="tp"><b>📄 ${type==='role'?'Job role':type==='raise'?'Raise money':'A job done'}</b><button data-t="back">‹ Back</button></div>${F.map(f=>`<input id="${f[0]}" style="${inp}" placeholder="${esc(f[1])}" value="${esc(f[2])}" ${f[0]==='cP'?'inputmode="numeric"':''}>`).join('')}
  ${type==='raise'?'<div style="color:#9a9a9a;font-size:12px;margin-top:6px">Selling shares or promising profits to the public needs CMA approval. This form is for pledges and simple repayments between people who know you.</div>':''}
  <div id="cE" style="color:#f87171;font-size:13px;margin-top:6px"></div><div class="row"><button class="nx" data-t="make">Make the contract</button></div></div>`;
 card.onclick=e=>{const a=e.target.closest('[data-t]');if(!a)return;if(a.dataset.t==='back')return contract();
  const v=id=>(document.getElementById(id)||{value:''}).value.trim(),P=Number(v('cP').replace(/[^\d]/g,'')),tot=type==='role'?P*(parseInt(v('cL'))||1):P;
  const miss=F.find(f=>!v(f[0]));const err=miss?'Fill in: '+miss[1].replace(/ \(.*/,'')+'.':!(P>0)?'Add the amount.':tot>CAP?'A K3 contract can be at most US$300,000,000 (KSh '+CAP.toLocaleString('en-KE')+').':/share|profit|dividend|equity|hisa/i.test(v('cG'))?'Shares or profits for backers need CMA approval first. Use "thanks only" or "repaid by a date".':'';
  if(err){document.getElementById('cE').textContent=err;return}
  const K=n=>`KSh ${n.toLocaleString('en-KE')} (about US$${Math.round(n/USD_KES).toLocaleString('en-US')})`, d=new Date().toLocaleDateString('en-KE');
  const t=type==='role'?`K3 JOB CONTRACT\n${v('cA')} hires ${v('cB')}.\n1. Role: ${v('cW')}.\n2. Pay: ${K(P)} a month, paid by M-Pesa through K3.\n3. Starts: ${v('cD')}. Runs for: ${v('cL')}.\n4. Either side can end it with 30 days' notice in writing.\n5. If there is a problem, both sides talk to K3 before any pay is held back.\nMade on k3nya.com · ${d}`
   :type==='raise'?`K3 FUNDRAISE\n${v('cB')} raises money for ${v('cA')}.\n1. For: ${v('cW')}.\n2. Goal: ${K(P)} by ${v('cD')}.\n3. Backers get: ${v('cG')}.\n4. A pledge is a promise, not money. It counts only once M-Pesa confirms it.\n5. Every shilling raised and spent is shown to backers on K3.\nMade on k3nya.com · ${d}`
   :`K3 CONTRACT\n${v('cA')} and ${v('cB')} agree:\n1. ${v('cB')} delivers: ${v('cW')}.\n2. Price: ${K(P)}, paid by M-Pesa through K3.\n3. The money is released when ${v('cA')} approves the work.\n4. Done by: ${v('cD')}.\n5. If there is a problem, both sides talk to K3 before any money is released.\nMade on k3nya.com · ${d}`;
  C.contract=t;keep();
  card.innerHTML=`<div><div class="tp"><b>📄 Your contract</b><button data-t2="back">‹ Back</button></div><pre style="white-space:pre-wrap;font:14px/1.5 inherit;background:#0d0d0d;border:1px solid #2e2e2e;border-radius:12px;padding:12px;margin:0;max-height:44vh;overflow:auto">${esc(t)}</pre>${tot>=1000000?'<div style="color:#fbbf24;font-size:13px;margin-top:8px">Big amount: have a lawyer read it before anyone pays.</div>':''}<div class="row"><button data-t2="copy">Copy</button><button class="nx" data-t2="wa">Send on WhatsApp</button></div></div>`;
  card.onclick=e=>{const b=e.target.closest('[data-t2]');if(!b)return;const k=b.dataset.t2;
   if(k==='back')contract(type);else if(k==='copy'){navigator.clipboard&&navigator.clipboard.writeText(t);b.textContent='Copied ✓'}
   else open('https://wa.me/?text='+encodeURIComponent(t),'_blank')}};
 if(deal&&F.every(f=>f[2]))card.querySelector('[data-t=make]').click()}
function consent(){if(!card){card=document.createElement('div');card.id='k3tc';document.body.appendChild(card)}btn.hidden=true;
 card.innerHTML=`<div><div class="tp"><b>K3 · before we talk</b></div>${S.sw?'Ukiongea, simu yako inageuza sauti kuwa maandishi, na maandishi yanatumwa kwa K3 ili ikujibu. K3 inakumbuka jina lako na mazungumzo haya kwenye simu hii tu, ili ukirudi tuendelee. 🗑 inafuta.':'When you speak, your phone turns your voice into text, and the text goes to K3 so it can answer. K3 remembers your name and this talk on this phone only, so you can come back and carry on. 🗑 forgets it.'}<div class="row"><button data-k="no">${S.sw?'Hapana':'No thanks'}</button><button class="nx" data-k="yes">${S.sw?'Sawa, tuongee':'OK, let\'s talk'}</button></div></div>`;
 card.onclick=e=>{const a=e.target.closest('[data-k]');if(!a)return;if(a.dataset.k==='yes'){S.ok=true;save();talk()}else stop()}}
function esc(x){return String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function listen(){if(!SR)return;if('speechSynthesis' in window)speechSynthesis.cancel();rec=new SR();rec.lang=L()[2]||'sw-KE';rec.interimResults=false;
 rec.onresult=e=>{const t=e.results[0][0].transcript.trim();if(t)send(t)};rec.onend=()=>{on=false;talk()};rec.onerror=()=>{on=false;talk()};on=true;rec.start();talk()}
function stopMic(){try{rec&&rec.stop()}catch(e){}on=false}
function clean(ms){let m=ms.slice(-12).map(x=>({role:x.role,content:x.content}));while(m.length&&m[0].role!=='user')m.shift();return m}
async function send(t){C.msgs.push({role:'user',content:t});C.busy=true;talk();await needK3();
 let j=window.K3?await K3.ask(clean(C.msgs),CTX()):{error:'K3 is not reachable.'};
 C.busy=false;let r=j.reply||j.error||'…';
 const nm=r.match(/^\s*NAME:\s*([^|\n]{1,40})\|\s*/i);if(nm){S.name=nm[1].trim();save();r=r.slice(nm[0].length)}
 const dm=r.match(/\n?\s*DEAL:\s*(\{[\s\S]*\})\s*$/i);if(dm){try{C.deal=JSON.parse(dm[1])}catch(e){}r=r.slice(0,dm.index).trim()}
 C.msgs.push({role:'assistant',content:r});
 if(/^AGREED:/i.test(r))C.agreed=r.replace(/^AGREED:\s*/i,'');
 talk();say(r.replace(/^AGREED:\s*/i,''))}
async function feedback(){const f=(document.getElementById('k3fb')||{}).value||'';await needK3();
 const body=`Tour feedback (${location.pathname}): ${C.rate==='down'?'👎':'👍'} Agreed: ${C.agreed}${f?' · '+f:''}`;
 let sent=false;try{if(window.K3&&K3.me&&K3.me().signedIn){const j=await K3.call('k3pay','/send',{body});sent=!!(j&&j.ok)}}catch(e){}
 if(!sent)open('https://wa.me/254759610468?text='+encodeURIComponent(body),'_blank');
 C.msgs=[];C.agreed='';C.rate='';keep();card.innerHTML=`<div><div class="tp"><b>K3</b><button onclick="this.closest('#k3tc').remove();document.getElementById('k3tb').hidden=false">✕</button></div>${S.sw?'Asante. Maoni yako yamefika kwa K3nyan.':'Thank you. Your feedback reached the K3nyan.'}</div>`;card=document.getElementById('k3tc')}
btn.onclick=()=>show(S.i);
addEventListener('resize',()=>{if(card)show(S.i)});
if('speechSynthesis' in window)speechSynthesis.onvoiceschanged=()=>{};
})();
