/* rent/layout.js: turns the way people really describe a building into rooms. Works on the phone, sends nothing.
   RentLayout.read(text) -> {units:[{label,floor,n,kind,rent,tenant,phone,owes,owner,ownerPhone}], left:[words it did not understand]}
   "Ground: shops M1-M6 25k. Floor 1 tag P, 10 rooms 1br 18k. Floor 2: 2 rooms 2br 35k. L6 20k, L4 18k" */
(function(root){
 var ORD={ground:0,first:1,second:2,third:3,fourth:4,fifth:5,sixth:6,seventh:7,eighth:8,ninth:9,tenth:10,eleventh:11,twelfth:12,basement:-1,rooftop:90,penthouse:91,mezzanine:0.5};
 var WORD={one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,twenty:20};
 var KIND=[[/\b(bed\s?-?\s?sitters?|bedsits?|bs)\b/i,'Bedsitter'],[/\bstudios?\b/i,'Studio'],[/\b(single\s*rooms?|singles?)\b/i,'Single room'],[/\b(double\s*rooms?|doubles?)\b/i,'Double room'],[/\b(\d)\s*-?\s*(?:br|bd|bed\s*rooms?|beds?|bdrms?)\b/i,0],[/\b(?:shops?|dukas?)\b/i,'Shop'],[/\boffices?\b/i,'Office'],[/\b(?:stores?|godowns?)\b/i,'Store'],[/\bmaisonn?ettes?\b/i,'Maisonette'],[/\bbungalows?\b/i,'Bungalow'],[/\b(?:sq|dsq|servants?'?\s*quarters?)\b/i,'SQ']];
 function cap(s){return s.replace(/(^|\s)[a-z]/g,function(c){return c.toUpperCase()})}
 function fname(n,raw){return n===0?'Ground floor':n===-1?'Basement':n===0.5?'Mezzanine':n===90?'Rooftop':n===91?'Penthouse':n===null?cap(raw):'Floor '+n}
 // the letter a floor uses when nobody said one: ground G, then A, B, C…
 function letter(n){return n===0?'G':n===-1?'U':n===90?'R':n===91?'PH':n===0.5?'M':String.fromCharCode(64+Math.min(26,Math.max(1,n)))}
 function run(a,b){ // "A1-A10", "1-12", "Shop 1-4", "A1-C20"
  var x=a.match(/^(.*?)(\d+)([a-z]?)$/i),y=b.match(/^(.*?)(\d+)([a-z]?)$/i),o=[],i,j;if(!x||!y)return null;var p=x[1],q=y[1]||p,f=+x[2],t=+y[2],pad=x[2].length>1&&x[2][0]==='0'?x[2].length:0,z=function(v){v=String(v);while(v.length<pad)v='0'+v;return v};
  if(x[3]&&y[3]&&f===t&&p.toLowerCase()===q.toLowerCase()){for(i=x[3].toLowerCase().charCodeAt(0);i<=y[3].toLowerCase().charCodeAt(0);i++)o.push(p+x[2]+(x[3]<'a'?String.fromCharCode(i).toUpperCase():String.fromCharCode(i)));return o}
  if(p.toLowerCase()===q.toLowerCase()){if(t<f||t-f>300)return null;for(i=f;i<=t;i++)o.push(p+z(i));return o}
  var c=p.trim(),d=q.trim();if(/^[a-z]$/i.test(c)&&/^[a-z]$/i.test(d)&&c.toLowerCase()<d.toLowerCase()&&t>=f){for(j=c.toUpperCase().charCodeAt(0);j<=d.toUpperCase().charCodeAt(0);j++)for(i=f;i<=t;i++)o.push(String.fromCharCode(j)+z(i));return o.length<=300?o:null}
  return null}
 function money(s){var m=s.match(/(?:ksh?s?\.?|@|at|rent(?:\s*(?:is|ya|of))?|for|price)\s*:?\s*(\d+(?:\.\d+)?)\s*(k\b)?/i)||s.match(/\b(\d+(?:\.\d+)?)\s*(k)\b/i)||s.match(/\b(\d{4,6})\b(?:\s*(?:\/[=-]|bob|sh))?/i);if(!m)return null;var v=Math.round(+m[1]*(m[2]?1000:1));return v>=500&&v<=1500000?{v:v,m:m[0]}:null}
 function floorOf(s){var m=s.match(/^\s*(?:on\s+|in\s+)?(?:the\s+)?(ground|first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth|basement|rooftop|penthouse|mezzanine)\b(?:\s*(?:floor|flr|fl))?\s*(?:has|have|is|with|=|:|-|–)?\s*/i);if(m)return{n:ORD[m[1].toLowerCase()],len:m[0].length};
  m=s.match(/^\s*(?:on\s+|in\s+)?(?:the\s+)?(\d{1,2})\s*(?:st|nd|rd|th)?\s*(?:floor|flr|fl)\b\s*(?:has|have|is|with|=|:|-|–)?\s*/i)||s.match(/^\s*(?:on\s+)?(?:floor|flr|fl)\s*(?:no\.?\s*)?(\d{1,2})\b\s*(?:has|have|is|with|=|:|-|–)?\s*/i);if(m)return{n:+m[1],len:m[0].length};
  m=s.match(/^\s*(?:floor|flr|fl)\s+([a-z])\b\s*(?:has|have|is|with|=|:|-|–)?\s*/i);if(m)return{n:m[1].toUpperCase()==='G'?0:m[1].toUpperCase().charCodeAt(0)-64,tag:m[1].toUpperCase(),len:m[0].length};
  m=s.match(/^\s*((?:block|wing|court|phase)\s+[a-z0-9]+)\b\s*(?:has|have|is|with|=|:|-|–)?\s*/i);return m?{n:null,raw:m[1],len:m[0].length}:null}
 var LAB="(?:(?:shops?|rooms?|houses?|hse|doors?|units?|apt|offices?|stores?|stalls?)\\s*(?:no\\.?\\s*)?)?[a-z]{0,3}[ .\\/-]?\\d{1,4}[a-z]?";
 function clean(l){return l.replace(/^(rooms?|houses?|hse|doors?|units?|apt)\s*(no\.?\s*)?/i,'').replace(/\s+/g,' ').trim().replace(/^[a-z]{1,3}(?=[ .\/-]?\d)/i,function(x){return x.toUpperCase()}).replace(/^([A-Z]{1,3}) (\d)/,'$1$2').replace(/^(shop|office|store|stall)s?\s*/i,function(x){return cap(x.trim().toLowerCase().replace(/s$/,''))+' '}).slice(0,20)}
 function read(text){
  var T=String(text||'').replace(/[’`]/g,"'").replace(/[–—]/g,'-').replace(/(\d),(\d{3})(?!\d)/g,'$1$2').replace(/(\d)\s*_\s*([a-z]?\d)/gi,'$1-$2').replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty)\b(?=\s*(?:-?\s*bed|br\b|bd\b|floors?|rooms?|shops?|units?|houses?|studios?|doors?|storeys?))/gi,function(w){return WORD[w.toLowerCase()]});
  var U=[],left=[],by={},order=0,all={rent:0,kind:''},owner=null,F=null,used={},m;
  function put(l,a){l=clean(l);var k=l.toLowerCase().replace(/[^a-z0-9]/g,'');if(!k||by[k]!==undefined){if(k&&by[k]!==undefined){var e=U[by[k]];['rent','kind','tenant','phone','owes','owner','ownerPhone','empty'].forEach(function(x){if(a[x])e[x]=a[x]})}return}by[k]=U.length;U.push({label:l,floor:F?F.name:'',n:F?F.n:null,kind:a.kind||'',rent:a.rent||0,tenant:a.tenant||'',phone:a.phone||'',owes:a.owes||0,owner:a.owner||(owner?owner.name:''),ownerPhone:a.ownerPhone||(owner?owner.phone:'')})}
  function count(n,a,what){var shop=/shop|office|store|stall/i.test(what||a.kind||''),p=shop?cap((what||a.kind).replace(/s$/,'').toLowerCase())+' ':(F&&F.tag)||(F?F.n===null?(F.raw.match(/([a-z0-9]+)$/i)[1].toUpperCase()+(/\d$/.test(F.raw)?'-':'')):letter(F.n):''),i=used[p]||0,g=0;while(g<n){i++;var k=clean(p+i).toLowerCase().replace(/[^a-z0-9]/g,'');if(by[k]===undefined){put(p+i,a);g++}}used[p]=i}
  function setF(f){F={n:f.n,raw:f.raw,tag:f.tag||'',name:fname(f.n,f.raw),c:false,rent:0,kind:''}}
  // "40 rooms on 5 floors", "5 floors, 8 rooms each"
  var B=T,w=B.match(/(\d{1,3})\s*(?:rooms?|houses?|units?|doors?|apartments?|nyumba)[^\d\n]{0,25}?(\d{1,2})\s*(?:floors?|storeys?|flrs?)\b/i),e=B.match(/\b(\d{1,2})\s*(?:floors?|storeys?|flrs?)\b[^\n.;]{0,30}?\b(?:each\s*(?:with|has|have|of|floor\s*(?:has|with))?|with|of|has|have|x)\s*(\d{1,3})\b(?!\s*(?:floors?|k\b|\d))/i),fl=0,per=0,tot=0,whole=null;if(!e)e=B.match(/\b(\d{1,2})\s*(?:floors?|storeys?|flrs?)\b[\s,]{0,3}(\d{1,3})\s*(?:rooms?|houses?|units?|doors?)\s*(?:each|per floor|on each|kila)/i);
  if(w){tot=+w[1];fl=+w[2];whole=w[0]}if(e&&+e[2]<=60){fl=+e[1];per=+e[2];whole=w?null:e[0];if(w)whole=B.slice(Math.min(w.index,e.index),Math.max(w.index+w[0].length,e.index+e[0].length))}
  if(whole&&fl&&(per||tot)&&!(!per&&tot<fl)){B=B.replace(whole,' ').replace(/^\s*(?:we|i|it|the building)?\s*(?:have|has|got)\b/i,' ').replace(/\b(?:each(?:\s*floor)?|per floor|rooms?|with|we have|i have|there are)\b/gi,' ');all.floors=fl;all.per=per||0;all.tot=tot}
  B.split(/\n|;|\.(?=\s|$)/).forEach(function(line){if(!line.trim())return;var L=line.trim();
   if(m=L.match(/^owner\s*[:\-]?\s*([a-z' ]{2,40}?)\s*(\+?254\d{9}|0[17]\d{8})?\s*$/i)){owner={name:cap(m[1].trim()),phone:m[2]||''};return}
   if(m=L.match(/^(?:all|every(?:one)?|each|rent)\b[^\d]{0,30}/i)){var a0=money(L),k0=kind(L).k;if(a0&&!/[a-z]\d/i.test(L.replace(a0.m,''))){all.rent=a0.v;if(k0)all.kind=k0;return}}
   var segs=L.split(/,|\s+and\s+(?=\d|[a-z]{1,2}\d|shops?|floor|ground)|\s*\+\s*/i).map(function(x){return x.trim()}).filter(Boolean),wait=[];
   var nums=segs.map(function(x){var f=floorOf(x);return(f?x.slice(f.len):x).trim()}),seq=nums.length>=3&&nums.every(function(x){return/^\d+$/.test(x)})&&nums.every(function(x,i){return!i||+x===+nums[i-1]+1});
   function flush(a){wait.forEach(function(l){put(l,a||{})});wait=[]}
   segs.forEach(function(s){var f=floorOf(s);if(f){flush(F||{});setF(f);s=s.slice(f.len).trim();if(!s)return}
    if(F&&(m=s.match(/\b(?:tag(?:ged|s)?|letter|named|called|marked|starts? with)\s*(?:as\s*)?:?\s*"?([a-z]{1,3})\b"?/i))){F.tag=m[1].toUpperCase();s=(s.slice(0,m.index)+' '+s.slice(m.index+m[0].length)).replace(/^[\s:=\-]+/,'').trim();if(!s)return}
    var a={},r=s;if(/^(?:all|each|every one)\b/i.test(r)){var al=money(r);if(al){all.rent=al.v;return}}if(m=r.match(/(\+?254[17]\d{8}|\b0[17]\d{8})\b/)){a.phone=m[1];r=r.replace(m[0],' ')}
    if(m=r.match(/\b(?:owes?|arrears|balance|deni)\s*:?\s*(?:ksh?\s*)?(\d+(?:\.\d+)?)\s*(k\b)?/i)){a.owes=Math.round(+m[1]*(m[2]?1000:1));r=r.replace(m[0],' ')}
    if(m=r.match(/\(?\bowner\s*[:\-]?\s*([a-z']+(?:\s+[a-z']+)?)\)?/i)){a.owner=cap(m[1].trim());if(a.phone){a.ownerPhone=a.phone;a.phone=''}r=r.replace(m[0],' ')}
    if(/\b(?:empty|vacant|free|wazi)\b/i.test(r)){a.empty=1;r=r.replace(/\b(?:empty|vacant|free|wazi)\b/i,' ')}
    var ls=[],R=new RegExp('^\\s*('+LAB+')\\s*(?:-|to|mpaka|hadi)\\s*('+LAB+')(?![\\d])','i'),ct;
    var kk=kind(r),lab0=r.match(new RegExp('^\\s*'+LAB+'(?=\\s|$)','i'));
    if(m=r.match(R)){var g=run(m[1].trim(),m[2].trim());if(g){ls=g;r=r.slice(m[0].length)}}
    if(!ls.length&&(m=r.match(/^\s*(shops?|offices?|stores?|stalls?)\s+(?=[a-z]{1,2}\d)/i))){a.kind=cap(m[1].toLowerCase().replace(/s$/,''));r=r.slice(m[0].length);if(m=r.match(R)){g=run(m[1].trim(),m[2].trim());if(g){ls=g;r=r.slice(m[0].length)}}}
    if(!ls.length&&(m=r.match(/^\s*(shops?|offices?|stores?|stalls?)\s+(\d+)\s*(?:-|to)\s*(\d+)/i))){ls=run(cap(m[1].toLowerCase().replace(/s$/,''))+' '+m[2],cap(m[1].toLowerCase().replace(/s$/,''))+' '+m[3])||[];a.kind=cap(m[1].toLowerCase().replace(/s$/,''));r=r.slice(m[0].length)}
    // a count: "10 rooms", "8 bedsitters", "has 10", "6 x 1br"
    if(!ls.length&&(ct=r.match(/^\s*(?:has|have|with|we have|there are|total)?\s*(\d{1,3})\s*(?:x\s*)?(rooms?|houses?|units?|doors?|apartments?|shops?|offices?|stores?|stalls?|bed\s?sitters?|studios?|singles?|doubles?|nyumba|(?=\d\s*-?\s*(?:br|bd|bed)))/i))){r=r.slice(ct[0].length);if(/^(bed\s?sitter|studio|single|double)/i.test(ct[2]))a.kind=kind(ct[2]).k}
    else if(!ls.length&&!seq&&F&&(ct=r.match(/^\s*(?:has|have|with)?\s*(\d{1,2})\s*$/)))r='';
    else ct=null;
    if(!ls.length&&!ct&&(m=r.match(new RegExp('^\\s*('+LAB+')(?=\\s|$|:|@)','i')))&&!/^\s*\d\s*-?\s*(?:br|bd|bed)/i.test(r)&&!money(m[1])&&!/^\s*\d+\s*k\b/i.test(r)){ls=[m[1]];r=r.slice(m[0].length)}
    kk=kind(r);if(kk.k){a.kind=kk.k;r=r.replace(kk.m,' ')}var mo=money(r);if(mo){a.rent=mo.v;r=r.replace(mo.m,' ')}
    r=r.replace(/\b(?:each|every|per month|a month|monthly|pm|rent|rooms?|houses?|units?|at|is|are|the|of|with|has|have|both|kila|per|we|from|to|on|for|also|then|only|bob|ksh?s?)\b|[\/=:@()"*#\-]+/gi,' ').replace(/\s+/g,' ').trim();
    if(ls.length===1&&/^[a-z][a-z'. ]{1,40}$/i.test(r)){a.tenant=cap(r);r=''}
    if(r&&r.length>1)left.push(r);
    if(!a.rent&&F&&F.rent)a.rent=F.rent;if(!a.kind&&F&&F.kind)a.kind=F.kind;
    if(ct){flush(a);var bare=!ct[2];if((bare||F&&F.bare)&&F.c&&F.n!==null)setF({n:F.n+1});if(F){F.c=true;F.bare=bare}count(Math.min(200,+ct[1]),a,/shop|office|store|stall/i.test(ct[2]||'')?ct[2]:'');if(F&&!F.rent&&segs.length>1&&a.rent)F.last=a.rent}
    else if(ls.length){if(a.rent||a.kind||a.tenant||a.empty||a.phone){flush(a);ls.forEach(function(l){put(l,a)})}else wait=wait.concat(ls)}
    else if(a.rent||a.kind){if(wait.length)flush(a);else if(F&&U.some(function(u){return u.floor===F.name})){U.forEach(function(u){if(u.floor===F.name){if(!u.rent&&a.rent)u.rent=a.rent;if(!u.kind&&a.kind)u.kind=a.kind}})}else if(F){F.rent=a.rent||F.rent;F.kind=a.kind||F.kind}else{all.rent=a.rent||all.rent;all.kind=a.kind||all.kind}}
    else if(/\d/.test(s)&&!(r&&r.length>1)&&!all.floors)left.push(s); // never drop a number without saying so
   });flush({})});
  if(all.floors&&!U.some(function(u){return u.floor})){var had=U.length;for(var i=1,rem=all.tot;i<=all.floors;i++){var q=all.per||Math.ceil(rem/(all.floors-i+1));rem-=q;setF({n:i});if(q>0)count(q,{})}F=null;void had}
  U.forEach(function(u){if(!u.rent)u.rent=all.rent;if(!u.kind)u.kind=all.kind||(/^(shop|office|store|stall)\b/i.test(u.label)?u.label.split(' ')[0]:'')});
  return{units:U.slice(0,400),left:left.filter(function(x,i,A){return A.indexOf(x)===i}).slice(0,6)}}
 function kind(s){for(var i=0;i<KIND.length;i++){var m=s.match(KIND[i][0]);if(m)return{k:KIND[i][1]||m[1]+' bedroom',m:m[0]}}return{k:'',m:''}}
 // rooms saved long ago have no floor: group them by their letters so the building still draws well
 function group(units){var G={},O=[];units.forEach(function(u){var f=u.floor||(String(u.label||u.room).match(/^[a-z]+/i)||[''])[0].toUpperCase()||'Rooms';if(!G[f]){G[f]={name:f,n:u.floor_n??u.n??null,u:[]};O.push(G[f])}G[f].u.push(u)});return O.sort(function(a,b){return a.n===null&&b.n===null?0:a.n===null?1:b.n===null?-1:a.n-b.n})}
 root.RentLayout={read:read,letter:letter,fname:fname,group:group,floorOf:floorOf,KINDS:['Bedsitter','Studio','Single room','1 bedroom','2 bedroom','3 bedroom','Shop']};if(typeof module!=='undefined')module.exports=root.RentLayout;
})(typeof window!=='undefined'?window:globalThis);
