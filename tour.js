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
  ['^.door','Start here. Earn to get paid jobs, Find for food, work or a fundi, Join for a chama, Other for your people.','Anza hapa. Earn kupata kazi za malipo, Find kwa chakula, kazi au fundi, Join kwa chama, Other kwa watu wako.'],
  ['#tx','Or type one sentence. K3 turns it into a contract, and remembers you.','Au andika sentensi moja. K3 inaigeuza kuwa mkataba, na inakukumbuka.'],
  ['#ms','Your K3 helper sits here. Ask it anything when you are stuck.','Msaada wa K3 uko hapa. Uliza chochote ukikwama.'],
  ['.nv','Chat, Groups and the Store, one tap away.','Chat, Vikundi na Duka, kwa kugusa mara moja.'],
  ['#rs','Start over any time with this button.','Anza upya wakati wowote kwa kitufe hiki.']]};
const page=location.pathname.replace(/\/index\.html$|\.html$|\/$/g,'').split('/').pop()||'home';
const steps=(T[page]||[]); if(!steps.length)return;
const K='k3tour.'+page; let S; try{S=JSON.parse(localStorage.getItem(K))}catch(e){} S=S||{i:0,sw:false,mute:false};
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
const css=document.createElement('style');css.textContent=`
#k3tb{position:fixed;right:12px;bottom:150px;z-index:30;border:0;border-radius:999px;padding:10px 14px;font:600 14px "IBM Plex Sans",system-ui,sans-serif;color:#fff;background:linear-gradient(135deg,#f26207,#ff9a3c);box-shadow:0 6px 18px rgba(242,98,7,.4);cursor:pointer}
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
let ring,card;
function say(t){if(S.mute||!('speechSynthesis' in window))return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);
 const want=S.sw?'sw':'en',vs=speechSynthesis.getVoices();u.lang=S.sw?'sw-KE':'en-KE';
 const v=vs.find(x=>x.lang.toLowerCase().startsWith(want+'-ke'))||vs.find(x=>x.lang.toLowerCase().startsWith(want));if(v)u.voice=v;u.rate=.95;speechSynthesis.speak(u)}
function stop(){if('speechSynthesis' in window)speechSynthesis.cancel();ring&&ring.remove();card&&card.remove();ring=card=null;btn.hidden=false}
function show(i){S.i=Math.max(0,Math.min(i,steps.length-1));save();btn.hidden=true;
 const [sel,en,sw]=steps[S.i],el=sel[0]==='^'?(document.querySelector(sel.slice(1))||{}).parentElement:document.querySelector(sel);
 if(!ring){ring=document.createElement('div');ring.id='k3ring';document.body.appendChild(ring)}
 if(el){el.scrollIntoView({block:'center',behavior:'instant'});const r=el.getBoundingClientRect();Object.assign(ring.style,{left:r.left-6+'px',top:r.top-6+'px',width:r.width+12+'px',height:r.height+12+'px',display:'block'})}else ring.style.display='none';
 if(!card){card=document.createElement('div');card.id='k3tc';document.body.appendChild(card)}
 const t=S.sw?sw:en,last=S.i===steps.length-1;
 card.innerHTML=`<div><div class="tp"><b>K3 · ${S.i+1} of ${steps.length}</b><button data-a="lang">${S.sw?'English':'Kiswahili'}</button><button data-a="mute" aria-label="Sound">${S.mute?'🔇':'🔊'}</button><button data-a="x" aria-label="Close">✕</button></div>${t}<div class="row">${S.i?'<button data-a="b">‹ Back</button>':''}<button class="nx" data-a="n">${last?(S.sw?'Maliza':'Done'):(S.sw?'Endelea ›':'Next ›')}</button></div></div>`;
 card.onclick=e=>{const a=e.target.closest('[data-a]');if(!a)return;const k=a.dataset.a;
  if(k==='n'){if(last){S.i=0;save();stop()}else show(S.i+1)}
  else if(k==='b')show(S.i-1);else if(k==='x')stop();
  else if(k==='mute'){S.mute=!S.mute;save();if(S.mute)speechSynthesis.cancel();show(S.i)}
  else if(k==='lang'){S.sw=!S.sw;save();show(S.i)}};
 say(t)}
btn.onclick=()=>show(S.i);
addEventListener('resize',()=>{if(card)show(S.i)});
if('speechSynthesis' in window)speechSynthesis.onvoiceschanged=()=>{};
})();
