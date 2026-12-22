/* k3cam.js — K3's camera. The photo is taken here, now, not chosen from the gallery.
     K3Cam.shoot('Show the whole room from the door') -> {data, src:'live'|'file'} | null
   If the phone refuses the camera, the person can still send a picture, marked src:'file', and a person at K3 looks at it. */
(function(){
 function shrink(src,w,h){var s=Math.min(1,960/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*s);c.height=Math.round(h*s);c.getContext('2d').drawImage(src,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.72)}
 window.K3Cam={shoot:function(tip){return new Promise(function(done){
  var d=document.createElement('div'),st=null,shot=null;d.setAttribute('role','dialog');d.setAttribute('aria-label','Camera');
  d.style.cssText='position:fixed;inset:0;z-index:60;background:#000;color:#fff;display:flex;flex-direction:column;font:16px/1.45 "IBM Plex Sans",system-ui,sans-serif';
  var B='border:0;border-radius:14px;min-height:52px;padding:12px 18px;font:inherit;font-weight:600;cursor:pointer;';
  function end(v){if(st)st.getTracks().forEach(function(t){t.stop()});d.remove();done(v)}
  function bar(h){d.querySelector('#kb').innerHTML=h}
  d.innerHTML='<div style="display:flex;align-items:center;gap:8px;padding:10px 12px"><button id="kx" aria-label="Close camera" style="'+B+'background:#222;color:#fff;min-width:48px;padding:8px">‹</button><span id="kt" style="flex:1"></span></div><div id="kv" style="flex:1;min-height:0;display:grid;place-items:center;overflow:hidden"></div><div id="kb" style="display:flex;gap:10px;padding:14px 14px calc(18px + env(safe-area-inset-bottom));justify-content:center"></div>';
  document.body.appendChild(d);d.querySelector('#kt').textContent=tip||'Show the job';d.querySelector('#kx').onclick=function(){end(null)};
  var V=d.querySelector('#kv');
  function keep(data,src){shot={data:data,src:src};V.innerHTML='<img alt="Your photo" style="max-width:100%;max-height:100%;object-fit:contain">';V.firstChild.src=data;
   bar('<button id="kr" style="'+B+'background:#222;color:#fff;flex:1">Take again</button><button id="ku" style="'+B+'background:#f26207;color:#fff;flex:1">Use this photo</button>');
   d.querySelector('#kr').onclick=live;d.querySelector('#ku').onclick=function(){end(shot)}}
  function nocam(){V.innerHTML='<div style="padding:24px;text-align:center;max-width:360px">The camera is blocked for this page.<br><br>Allow it in your browser, or send a picture and a person at K3 will look at it.</div>';
   bar('<button id="kl" style="'+B+'background:#222;color:#fff;flex:1">Try camera again</button><label style="'+B+'background:#f26207;color:#fff;flex:1;text-align:center">Send a picture<input id="kf" type="file" accept="image/*" capture="environment" style="position:absolute;opacity:0;width:1px;height:1px"></label>');
   d.querySelector('#kl').onclick=live;d.querySelector('#kf').onchange=function(e){var f=e.target.files[0];if(!f)return;var i=new Image();i.onload=function(){keep(shrink(i,i.width,i.height),'file');URL.revokeObjectURL(i.src)};i.onerror=nocam;i.src=URL.createObjectURL(f)}}
  function live(){bar('');V.innerHTML='<div>Opening camera…</div>';
   if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return nocam();
   if(st)st.getTracks().forEach(function(t){t.stop()});
   navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280}},audio:false}).then(function(s){if(!d.isConnected){s.getTracks().forEach(function(t){t.stop()});return}st=s;
    var v=document.createElement('video');v.playsInline=true;v.muted=true;v.autoplay=true;v.srcObject=s;v.style.cssText='width:100%;height:100%;object-fit:cover';V.innerHTML='';V.appendChild(v);v.play().catch(function(){});
    bar('<button id="ks" aria-label="Take photo" style="width:74px;height:74px;border-radius:50%;border:5px solid #fff;background:#f26207;cursor:pointer"></button>');
    d.querySelector('#ks').onclick=function(){if(!v.videoWidth)return;var x=shrink(v,v.videoWidth,v.videoHeight);s.getTracks().forEach(function(t){t.stop()});keep(x,'live')}}).catch(nocam)}
  live()})}};
})();
