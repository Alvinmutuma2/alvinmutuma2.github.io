/* kitenzi/live.js — Kitenzi on k3nya.com. Replaces the preview's pretend jobs with the real ones that the client, the earner
   and K3 share (server: k3work). Loaded only on k3nya.com, after the page's own script. */
if(LIVE)(()=>{
const post=(p,b)=>K3.call('k3work',p,b),get=p=>K3.call('k3work',p);
let mineJ=null,jobsJ=null,meE,at=0,loading=false,jErr='';
PROS.length=0; // no example people on the live site
// bookings made before this were practice: nobody was charged. Say so.
for(const t of S.threads)if(t.outcome&&t.outcome.kind==='booked'&&!t.outcome.code){t.outcome.kind='practice';t.title='Practice · '+t.title.replace(/^Practice · /,'')}
for(const t of S.threads)for(const m of t.msgs||[]){delete m.flow;delete m.more;delete m.plan}
const need=()=>{S.popped=1;S.cs=S.cs||{}};need();save();
async function pull(force){if(!TOK()||loading||(!force&&Date.now()-at<4000))return;loading=true;
 const [a,b]=await Promise.all([get('/mine'),S.view==='earn'||!jobsJ?get('/jobs'):Promise.resolve(null)]);loading=false;at=Date.now();
 const was=JSON.stringify([mineJ,jobsJ,meE,jErr]);if(a&&a.jobs){mineJ=a.jobs;jErr=''}else jErr=(a&&a.error)||'No connection.';if(b&&b.jobs){jobsJ=b.jobs;meE=b.me}
 const typing=/INPUT|TEXTAREA/.test(document.activeElement?.tagName||'')&&document.activeElement.id!=='tx';
 if(was!==JSON.stringify([mineJ,jobsJ,meE,jErr])&&!typing&&(!S.view&&!S.cur||S.view==='earn'))R()}
setInterval(()=>{if(!document.hidden&&(!S.view&&!S.cur||S.view==='earn'))pull()},6000);
const DOTS=9,turn={client:'the client',earner:'the earner',earners:'earners',k3:'K3',none:''};
// one line per job: whose move, and how far along
function track(j){const at=Math.max(0,j.step),my=!!j.move.act;return `<a class="card" href="/job/?j=${esc(j.code)}" style="display:block;text-decoration:none;color:inherit${my?';border-color:#f26207':''}"><div style="display:flex;justify-content:space-between;gap:10px"><b>${esc(j.title)}</b><b style="white-space:nowrap;flex:none">${ksh(j.role==='client'?j.price:j.worker_gets)}</b></div>
 <div style="display:flex;gap:3px;margin:9px 0 7px" aria-hidden="true">${Array.from({length:DOTS},(_,i)=>`<i style="flex:1;height:4px;border-radius:2px;background:${i<at?'#3ccf7a':i===at?'#f26207':'#333'}"></i>`).join('')}</div>
 <div style="color:${my?'#ffa56b':'#9a9a9a'};font-size:14px">${my?'<b>Your move.</b> ':j.move.who!=='none'?`Waiting for ${turn[j.move.who]||'K3'}. `:''}${esc(j.move.say)}</div></a>`}
const mineCard=(roles,title)=>{const L=(mineJ||[]).filter(j=>roles.includes(j.role)&&j.live);return L.length?`<div class="lbl">${title}</div>`+L.map(track).join(''):''};
const SK={gig:['Cleaning','Laundry','Plumbing','Electrical','Moving','Car wash','Nduthi','Cooking','Hair & beauty','Childcare','Carpentry','Gardening'],pro:['Data & Excel','Software','Design','Writing','Accounting','Marketing','Tutoring','Photography','Video','Law','Research','Translation']};
function profile(){const P=S.ep,L=P.lane,box='width:100%;font:inherit;font-size:16px;padding:12px;border-radius:12px;background:transparent;color:inherit;border:1px solid #444;margin-top:4px';
 const sk=[...(L!=='pro'?SK.gig:[]),...(L!=='gig'?SK.pro:[]),...P.skills.filter(x=>!SK.gig.includes(x)&&!SK.pro.includes(x))];
 return `<div class="card"><b style="font-size:18px">What work do you do?</b><div class="mut" style="margin:4px 0 10px">Jobs are matched on this. You can change it any time.</div>
 <div class="mut">Kind of work</div><div class="doors"><button class="door" data-lv="lane" data-lx="gig" style="${L==='gig'?'border-color:#f26207':''}"><b>🧰 Hands-on</b><span>Cleaning, repairs, moving, rides</span></button><button class="door" data-lv="lane" data-lx="pro" style="${L==='pro'?'border-color:#f26207':''}"><b>💼 Professional</b><span>Data, design, teaching, accounts</span></button></div><div class="chips"><button class="chip" data-lv="lane" data-lx="both" style="${L==='both'?'border-color:#f26207':''}">I do both</button></div>
 ${L?`<div class="mut" style="margin-top:14px">Your name, as clients see it</div><input data-lp="name" value="${esc(P.name)}" maxlength="60" style="${box}">
 <div class="mut" style="margin-top:14px">What you do. Pick all that fit</div><div class="chips" style="margin-top:6px">${sk.map(x=>`<button class="chip" data-lv="skill" data-lx="${esc(x)}" style="${P.skills.includes(x)?'border-color:#f26207;color:#ffa56b;font-weight:600':''}">${esc(x)}</button>`).join('')}<button class="chip" data-lv="oskill">Other</button></div>
 ${L!=='pro'?`<div class="mut" style="margin-top:14px">Area you work in</div><input data-lp="area" value="${esc(P.area)}" placeholder="Ruiru" maxlength="60" style="${box}">`:''}
 ${L!=='gig'?`<div class="mut" style="margin-top:14px">Link to your work: site, Drive, LinkedIn, GitHub</div><input data-lp="link" value="${esc(P.link)}" inputmode="url" maxlength="200" style="${box}"><div class="mut" style="margin-top:14px">No link? Two lines on what you've done</div><textarea data-lp="about" rows="3" maxlength="400" style="${box}">${esc(P.about)}</textarea>`:''}
 ${L!=='pro'?'<div class="mut" style="margin-top:12px">Hands-on jobs are in people\'s homes, so K3 meets you once in person. You can raise your hand before that; clients can pick you after it. No ID photos here.</div>':''}
 <div class="btns"><button class="btn" data-lv="savep">Save</button><button class="btn g" data-lv="closep">Back</button></div>`:''}<div id="lerr" style="color:#ff8f86;margin-top:8px"></div></div>`}
function job(j){const h=j.hand;return `<div class="card"><div style="display:flex;justify-content:space-between;gap:10px"><div><b>${esc(j.title)}</b><div class="mut">${esc(cap(j.area))}${j.due?' · '+esc(j.due):''}</div></div><div style="text-align:right;white-space:nowrap;flex:none"><div class="mut">You get</div><b style="font-size:18px">${ksh(j.worker_gets)}</b></div></div>
 ${j.done_means.length?`<div class="mut" style="margin-top:6px">Done means: ${j.done_means.map(esc).join(' · ')}</div>`:''}${j.fit&&j.fit.why.length?`<div style="margin-top:6px;font-size:14px;color:#8fe3b4">You: ${j.fit.why.map(esc).join(' · ')}</div>`:''}
 <div class="btns"><a class="btn" style="text-decoration:none" href="/job/?j=${esc(j.code)}">${h==='up'?'✋ Hand up · follow it':j.lane==='pro'?'Read it and pitch':'See it and say Nataka'}</a></div></div>`}
vEarn=()=>{setTimeout(()=>pull(),0);if(S.ep)return profile();
 if(!jobsJ)return `<div class="mut">${jErr?esc(jErr)+' <button class="chip" data-lv="again">Try again</button>':'Loading paid jobs…'}</div>`;
 const lane=S.lane||(meE&&meE.lane==='pro'?'pro':'gig'),L=jobsJ.filter(j=>j.lane===lane),n=k=>jobsJ.filter(j=>j.lane===k).length,left=meE?Math.max(0,90-Math.floor((Date.now()-new Date(meE.since))/864e5)):90;
 return `${mineCard(['earner','hand'],'My work')}
 ${meE?`<div class="card"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><b>${esc(meE.name)}</b><button class="chip" data-lv="editp">Change</button></div><div class="mut">${esc(meE.skills.join(', '))}${meE.area?' · '+esc(meE.area):''}</div><div class="mut">${meE.jobs} K3 job${meE.jobs===1?'':'s'} done${meE.stars?' · '+meE.stars+'★':''}</div>${meE.lane!=='pro'?`<div style="margin-top:6px"><span class="tag ${meE.certified?'ok':'warn'}">${meE.certified?'✓ Met K3 in person':'Next step: meet K3 in person'}</span></div>${meE.certified?'':`<div class="btns"><a class="btn g" style="text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/254759610468?text=${encodeURIComponent("Hi K3, I'm "+meE.name+'. I want to meet to get certified for '+meE.skills.join(', ')+'.')}">Set up the meeting</a></div>`}`:''}</div>`
 :`<div class="card" style="border-color:#f26207"><b>Start here</b><div class="mut" style="margin:4px 0 8px">Tell K3 what you do, so the right jobs reach you.</div><button class="btn" data-lv="editp">Set up my work</button></div>`}
 <div class="lbl">Jobs already paid for</div><div class="doors"><button class="door" data-lv="tab" data-lx="gig" style="${lane==='gig'?'border-color:#f26207':''}"><b>🧰 Hands-on · ${n('gig')}</b><span>Near you, done in person</span></button><button class="door" data-lv="tab" data-lx="pro" style="${lane==='pro'?'border-color:#f26207':''}"><b>💼 Professional · ${n('pro')}</b><span>Matched on skill and proof</span></button></div>
 ${L.map(job).join('')||`<div class="card"><b>No ${lane==='pro'?'professional':'hands-on'} jobs open right now</b><div class="mut" style="margin-top:4px">Every job here has real money held for it, so the list is empty until a client pays. New ones appear here by themselves.</div></div>`}
 <details style="margin-top:14px"><summary class="mut" style="min-height:44px;display:flex;align-items:center;cursor:pointer">Your plan · ${S.eplan&&EP[S.eplan]?esc(EP[S.eplan][0]):left?`free for ${left} more days`:'free months are over'}</summary><div class="chips">${['earner','premium','later'].map(k=>`<button class="chip" data-eplan="${k}"><b>${EP[k][0]}</b>&nbsp;· ${EP[k][1]}</button>`).join('')}<a class="chip" style="text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/254759610468?text=${encodeURIComponent('My K3 earner plan: ')}">Other</a></div></details>`};
// ---- Join: pick a chama, say why, take the seat. All here. ----
const CH=[['mama-fua','🧺','Mama fua chama','Cleaning and laundry near you'],['nduthi','🏍️','Nduthi stage','Rides and deliveries'],['car-wash','🚗','Car wash crew','Washes at homes and offices'],['caregivers','🩺','Home caregivers','Home visits and care'],['meal-prep','🥗','Meal prep & diets','A week of meals'],['devs','💻','Software devs','Apps, sites and data'],['ai-builders','🤖','AI builders','Agents and automations'],['shops','🏪','Shop owners','Clean books, shared suppliers'],['timber','🪵','Timber buyers','Timber by the foot'],['five-a-side','⚽','Five-a-side team','Pitch money and cups'],['campus-circle','🎓','Campus circle','Learning together'],['events','🎟️','Events crew','Tickets as a group'],['group-buying','🛒','Group buying','Bulk price, split delivery'],['jogging','🏃','Jogging investors','Run and save together'],['golf-club','⛳','Golf club','Tee times and a coach'],['gym','🏋️','Gym package','Gym, trainer, group session'],['home-plan','🏠','K3 Home Plan','Cleaning, meals and gym'],['ballers','🏀','Ballers club','A fixed weekly court'],['singles-30','💬','Singles 30+','Dinners, hikes, events'],['bachelors','🍽️',"Bachelors' table",'Cooking and eating together'],['club-table','🥂','Club table','Split a table'],['affiliates','🔗','Affiliate sellers','Sell with your own link'],['hackathon','🧠','Hackathon crew','Weekend sprints']];
function vJoin(){const c=CH.find(x=>x[0]===S.jc);
 if(c&&S.cs[c[0]])return `<div style="font-size:38px">${c[1]}</div><b style="font-size:20px">You have a seat in ${esc(c[2])}</b><div class="card"><div class="mut">Your KSh 2,000 is a pledge. You pay it only when this chama earns its green tick. K3 will write to your inbox.</div></div><b>What next?</b><div class="btns"><button class="btn" data-door="earn">Get jobs</button><button class="btn g" data-door="find">Book someone</button></div><div class="btns"><a class="btn g" style="text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`I just took a seat in ${c[2]} on K3. Join me: https://k3nya.com/join`)}">Bring someone</a><button class="btn g" data-lv="alljoin">More chamas</button></div>`;
 if(c)return `<div style="font-size:38px">${c[1]}</div><b style="font-size:20px">${esc(c[2])}</b><div class="mut">${esc(c[3])}</div><div class="card"><div class="r"><span>To take a seat now</span><b>KSh 0</b></div><div class="r"><span>Joining fee, once</span><span>KSh 2,000</span></div><div class="mut" style="margin-top:4px">It is a pledge. You pay it only when this chama earns its green tick, and never before.</div></div><div class="btns"><button class="btn" data-lv="seat">Take my seat</button><button class="btn g" data-lv="alljoin">Not this one</button></div><div id="lerr" style="color:#ff8f86;margin-top:8px"></div>`;
 return `<b style="font-size:20px">Which chama do you want to join?</b><div style="margin-top:8px">${CH.map(x=>`<div class="row" role="button" tabindex="0" data-lv="chama" data-lx="${x[0]}"><div><div>${x[1]} ${esc(x[2])}</div><div class="mut">${esc(x[3])}</div></div><span class="tag ${S.cs[x[0]]?'ok':''}">${S.cs[x[0]]?'Joined':'Open'}</span></div>`).join('')}</div><div class="btns"><a class="btn g" style="text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/254759610468?text=${encodeURIComponent('I want K3 to start a chama for: ')}">Other: ask K3 to start one</a></div>`}
// ---- Home: my jobs first ----
const home0=vHome;vHome=()=>{setTimeout(()=>pull(),0);const t=mineCard(['client','earner','hand'],'Your jobs');return t+home0().replace(/<span class="tag ">Declined<\/span>/g,'<span class="tag">Closed</span>')};
// ---- Agree & pay: write the real job, then its own page takes over ----
async function real(o){const r=await post('/post',o);if(!r.code){await NOTE(r.error||'Not saved. Try again.');return false}location.href='/job/?j='+r.code;return true}
decide=async(i,choice)=>{const th=T(),m=th.msgs[i],c=m.card;if(m.done)return;
 if(choice==='pay'){if(!c.area){const a=await ASK('Where is it? An area is enough.');if(!a)return;c.area=a.toLowerCase()}let p=c.price;if(!p){p=parseInt((await ASK('K3 has no set price for this yet. What will you pay, in KSh?')||'').replace(/\D/g,''));if(!p)return}
  m.done='pay';th.outcome={kind:'open',what:c.job,amt:p,who:c.group,area:c.area};S.ctx.uses[c.group]=(S.ctx.uses[c.group]||0)+1;save();
  if(!await real({title:c.job,skill:c.job.split(' · ')[0]+' '+c.group,area:cap(c.area),due:c.tm,price:p})){m.done=null;th.outcome=null;save();R()}return}
 if(choice==='no'){th.outcome={kind:'declined',what:c.job};th.msgs.push({r:'k',t:'No problem. Nothing was charged.'});m.done='no'}
 else{const q=await ASK('What would you change? (time, price, who does it)');if(!q)return;S.cur=null;fstart(c.job.split(' · ')[0]+' '+q);return}
 save();R()};
// the photo is taken on the job page with the live camera, so Find doesn't ask for one from the gallery
const fs0=fstep;fstep=f=>{const s=fs0(f);if(s==='photo'){f.photo='skip';return fs0(f)}return s};
const find0=vFind;vFind=()=>find0().replace(/<div class="m k">Show me the job\. One photo\.<\/div>/,'').replace(/<div class="m u">No photo<\/div>/,'').replace(/<div class="r"><button class="chip" data-mkchama="1">.*?<\/button><\/div>/,'');
vApply=()=>{S.view='earn';S.ep=S.ep||draft();return vEarn()};
const draft=()=>({lane:meE?.lane||null,name:meE?.name||'',skills:[...(meE?.skills||[])],area:meE?.area||cap(S.ctx.area)||'',link:meE?.link||'',about:meE?.about||''});
const ask0=ask;ask=t=>{if(read(t).door==='join'){S.view='join';S.jc=(CH.find(c=>t.toLowerCase().includes(c[2].toLowerCase().split(' ')[0]))||[null])[0];S.cur=null;save();R();scrollTo(0,0);return}ask0(t)};
const R0=R;R=()=>{need();if(S.view==='join'&&TOK()){document.body.classList.remove('find');$('m').innerHTML=vJoin();$('bk').disabled=false;$('tt').textContent='Join a chama';hAuto();return}R0()};
document.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.lp;if(k&&S.ep){S.ep[k]=e.target.value;save()}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset&&e.target.dataset.lv==='chama')e.target.click()});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-lv]');if(!b)return;const k=b.dataset.lv,x=b.dataset.lx,re=()=>{save();R()};
 if(k==='tab'){S.lane=x;re()}else if(k==='again'){jErr='';re();pull(true)}
 else if(k==='editp'){S.ep=draft();re();scrollTo(0,0)}else if(k==='closep'){S.ep=null;re()}
 else if(k==='lane'){S.ep.lane=x;re()}else if(k==='skill'){const s=S.ep.skills;s.includes(x)?s.splice(s.indexOf(x),1):s.push(x);re()}
 else if(k==='oskill'){const v=await ASK('What do you do? One thing.');if(v){S.ep.skills.push(v.slice(0,40));re()}}
 else if(k==='savep'){b.disabled=true;const r=await post('/earner',S.ep);if(r.error){b.disabled=false;$('lerr').textContent=r.error;return}S.lane=S.ep.lane==='pro'?'pro':'gig';S.ep=null;await pull(true);re();scrollTo(0,0)}
 else if(k==='chama'){S.jc=x;re();scrollTo(0,0)}else if(k==='alljoin'){S.jc=null;re();scrollTo(0,0)}
 else if(k==='seat'){b.disabled=true;const r=await K3.call('k3pay','/chama-join',{chama:S.jc});if(r.error){b.disabled=false;$('lerr').textContent=r.error;return}S.cs[S.jc]=1;re();scrollTo(0,0)}});
const bk0=$('bk').onclick;$('bk').onclick=()=>{if(S.view==='join'&&S.jc){S.jc=null;save();R();return}if(S.view==='earn'&&S.ep){S.ep=null;save();R();return}bk0()};
if(new URLSearchParams(location.search).get('earn')){history.replaceState(null,'',location.pathname);S.view='earn';S.cur=null;save()}
if(S.view==='apply'){S.view='earn';save()}
R();
})();
