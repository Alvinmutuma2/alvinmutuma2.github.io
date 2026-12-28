// Speak a log: "five by six by seven", "tano kwa sita kwa saba". HC hears it, shows it big, says the board feet back, and records only after a yes.
(function(){'use strict';
const EN={zero:0,one:1,won:1,two:2,to:2,too:2,three:3,tree:3,four:4,for:4,fore:4,five:5,six:6,sex:6,sicks:6,seven:7,eight:8,ate:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90},SW={sifuri:0,moja:1,mbili:2,mbil:2,tatu:3,nne:4,ine:4,tano:5,sita:6,saba:7,nane:8,tisa:9,kumi:10,ishirini:20,thelathini:30,arobaini:40,arubaini:40,hamsini:50,sitini:60,sabini:70,themanini:80,tisini:90};
const SEP=/^(by|buy|bye|bi|x|×|\*|times|kwa|mara|into|\/|and|na)$/;
// one spoken size: "twelve", "ten and a half", "kumi na mbili", "mbili na nusu", "eight point five", "2.5"
function one(w){let v=null,frac=null;for(let i=0;i<w.length;i++){const t=w[i];if(/^\d+(\.\d+)?$/.test(t)){if(v!==null&&frac===null&&!(v%10===0&&v>=20&&+t<10))return null;v=(v||0)+ +t;continue}
  if(t==='half'||t==='nusu'){v=(v||0)+.5;continue}if(t==='quarter'||t==='robo'){v=(v||0)+.25;continue}if(['a','and','na','feet','foot','ft','inch','inches','inchi','futi','length','width','height','urefu','upana','kimo'].includes(t))continue;
  if(t==='point'||t==='nukta'||t==='dot'){let d='';while(i+1<w.length){const n=w[i+1],x=/^\d+$/.test(n)?n:n in EN?String(EN[n]):n in SW?String(SW[n]):null;if(x===null)break;d+=x;i++}if(!d)return null;v=(v||0)+ +('0.'+d);frac=1;continue}
  const x=t in EN?EN[t]:t in SW?SW[t]:null;if(x===null)return null;if(v!==null&&!(v%10===0&&v>=10&&x<10))return null;v=(v||0)+x}return v}
function parse(s){let t=String(s||'').toLowerCase().replace(/½/g,' and a half ').replace(/¼/g,' and a quarter ').replace(/(\d)\s*[x×*]\s*(?=\d)/g,'$1 by ').replace(/(\d)\s*[\/]\s*(?=\d)/g,'$1 by ').replace(/[^a-z0-9.×*\s-]/g,' ').replace(/-/g,' ').replace(/\.(?!\d)/g,' ');let w=t.split(/\s+/).filter(Boolean);
 while(w.length&&!(w[0] in EN||w[0] in SW||/^\d/.test(w[0])))w.shift();
 const strong=/^(by|buy|bye|bi|x|×|\*|times|kwa|mara|into)$/;let P=[[]];w.forEach(x=>strong.test(x)?P.push([]):P[P.length-1].push(x));P=P.filter(p=>p.length);
 if(P.length===3){const L=P[2];while(L.length&&one(L)===null)L.pop();const v=P.map(one);if(v.every(x=>x>0&&x<=200))return{l:v[0],w:v[1],h:v[2]}}
 if(P.length===1){const q=P[0].filter(x=>!SEP.test(x));if(q.length===3){const v=q.map(x=>one([x]));if(v.every(x=>x>0&&x<=200))return{l:v[0],w:v[1],h:v[2]}}if(q.length===1&&/^[1-9]{3}$/.test(q[0]))return{l:+q[0][0],w:+q[0][1],h:+q[0][2],guess:true}}return null}
const YES=/\b(yes|yeah|yep|okay|ok|sawa|ndio|ndiyo|correct|record|sawasawa|iko sawa|poa)\b/,NO=/\b(no|nope|wrong|hapana|la|si hivyo|rudia|again|repeat|cancel)\b/;
const answer=s=>{const t=String(s).toLowerCase();return NO.test(t)?'no':YES.test(t)?'yes':null};
const R=window.SpeechRecognition||window.webkitSpeechRecognition;let rec=null,on=false,cb=null,lang='en-KE',mutedUntil=0;
function start(l,f){stop();if(!R)return f({err:'This browser can\'t listen. Open HC in Chrome.'});lang=l;cb=f;on=true;loop()}
function loop(){if(!on)return;rec=new R();rec.lang=lang;rec.interimResults=true;rec.maxAlternatives=5;rec.continuous=false;let err=null;
 rec.onresult=e=>{const r=e.results[e.results.length-1];if(Date.now()<mutedUntil||!cb)return;if(!r.isFinal)return cb({live:r[0].transcript});let hit=null,ans=null;for(let i=0;i<r.length;i++){const t=r[i].transcript;hit=hit||parse(t);ans=ans||answer(t)}cb({said:r[0].transcript,all:Array.from(r,x=>x.transcript).join(' | '),hit,ans:hit?null:ans})};
 rec.onerror=e=>{err=e.error};rec.onend=()=>{if(!on)return;if(err==='not-allowed'||err==='service-not-allowed'){on=false;return cb({err:'Allow the microphone for k3nya.com in your browser\'s settings.'})}if(err==='network'){on=false;return cb({err:'Listening needs internet. Type the numbers for now.'})}if(err==='language-not-supported'){on=false;return cb({err:'Your phone can\'t listen in that language. Try the other one.'})}setTimeout(loop,err&&err!=='no-speech'?900:150)};try{rec.start()}catch(e){setTimeout(loop,600)}}
function stop(){on=false;cb=null;try{rec&&rec.abort()}catch(e){}rec=null;try{speechSynthesis.cancel()}catch(e){}}
function say(t,l){try{const u=new SpeechSynthesisUtterance(t);u.lang=l||lang;mutedUntil=Date.now()+Math.min(4000,700+t.length*65);u.onend=()=>{mutedUntil=Date.now()+150};speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
window.HCVoice={parse,answer,start,stop,say,can:!!R,isOn:()=>on};
})();
