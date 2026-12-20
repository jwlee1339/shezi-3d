'use strict';
const river=$('river');
let mode='', ready=false, active=false, deadline, lastSent=-1, wantPlay=false;
const targetOrigin=location.protocol==='file:'?'*':location.origin;
audio.src='shezi-tour.mp3';
all('[data-img]').forEach(img=>img.src='assets/'+img.dataset.img+'.jpg');
function send(message){
 if(ready)river.contentWindow.postMessage({source:'shezi-tour',...message},targetOrigin);
}
function notifyCamera(force=false){
 if(!deck||!active||!ready)return;
 const t=audio.currentTime;
 if(!force&&Math.abs(lastSent-t)<.06)return;
 lastSent=t;
 const stop=guide.stops[ix];
 send({action:'time',station:ix,local:t-stop.start,turn:stop.turn,paused:audio.paused});
}
function refresh(force=false){
 if(!deck)return;
 const t=audio.currentTime;
 let i=0;
 while(i<4&&guide.stops[i+1].start<=t)i++;
 if(ix!==i){
  ix=i;force=true;
  all('#toc button').forEach((b,k)=>{
   b.classList.toggle('active',k===i);
   if(i===k)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
  });
  $('sect').textContent=number(i)+' / 05';$('place').textContent=titles[i];
  setTitle($('next'),i===4?'小測驗':'下一站');
 }
 const st=guide.stops[i],local=t-st.start;
 if(i===0)label('左側基隆河・右側淡水河<small>面向上游　粒子 20 倍速</small>');
 if(i===1)label(local<st.turn?'觀察河床<small>即將隱藏水面</small>':'水下地形<small>藍色越深，河床越低　垂直 7 倍</small>');
 if(i===2)label(local>=st.turn?'<strong class="rev">逆流　往上游</strong><small>10 月 14 日 12:10　20 倍速</small>':'<strong>順流　往下游</strong><small>10 月 16 日 20:20　20 倍速</small>');
 if(i===3)label('<strong>二重疏洪道</strong><small>永安大橋往成蘆橋　60 倍速</small>');
 if(i===4)label(local>=st.turn&&local<st.turn+6?'黃色線是社子島堤頂':'岸邊的綠色林帶是紅樹林');
 const sub=st.cues.find(c=>c.a<=local&&c.b>local);
 $('line').textContent=sub?.text||'';$('line').hidden=!sub;
 $('bar').style.width=100*t/duration+'%';$('rail').style.setProperty('--done',100*t/duration+'%');
 $('seek').value=t;$('clock').textContent=time(duration-t<.12?Math.round(duration):t)+' / '+time(Math.round(duration));
 $('seek').setAttribute('aria-valuetext',time(t)+'，'+names[i]);prevTime=t;
 notifyCamera(force);
}
function listen(){
 if(!deck||!active)return;
 if(finished||audio.ended){finished=false;audio.currentTime=0}
 audio.play().catch(e=>{
  if(e.name==='AbortError'||!deck)return;
  syncButtons();$('line').textContent='請按播放鍵開始導覽。';$('line').hidden=false;
 });
 refresh(true);
}
function frame(){
 if(deck&&active&&Math.abs(audio.currentTime-prevTime)>.024)refresh();
 requestAnimationFrame(frame);
}
function failed(){
 clearTimeout(deadline);active=false;audio.pause();$('wait').hidden=false;
 $('status').textContent='無法載入 3D 場景，請確認瀏覽器支援 WebGL 2';
 $('wait').classList.add('failed');
}
function activate(){
 send({action:'mode',mode});
 if(deck)refresh(true);
}
window.addEventListener('message',e=>{
 if(e.source!==river.contentWindow||e.data?.source!=='shezi-view')return;
 if(e.origin!==location.origin&&!(location.protocol==='file:'&&['null','file://'].includes(e.origin)))return;
 if(e.data.action==='ready'){
  ready=true;clearTimeout(deadline);activate();
 }else if(e.data.action==='visible'&&e.data.mode===mode){
  clearTimeout(deadline);active=true;$('wait').hidden=true;
  if(deck){
   refresh(true);
   if(wantPlay&&!modal.open)listen();
   wantPlay=false;
  }
 }else if(e.data.action==='failed')failed();
});
function setMode(next,play=true){
 active=false;mode=next;deck=mode==='guide';wantPlay=deck&&play;
 audio.pause();home.hidden=true;player.hidden=false;window.scrollTo(0,0);
 player.dataset.mode=mode;
 all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
 if(deck)refresh(true);
 if(!ready){
  $('wait').hidden=false;
  if(!river.getAttribute('src')||$('wait').classList.contains('failed')){
   $('wait').classList.remove('failed');$('status').textContent='正在載入 3D 場景';
   river.src='viewer.html';deadline=setTimeout(failed,90000);
  }
 }else activate();
}
function enter(i){
 finished=false;audio.currentTime=guide.stops[i].start+.003;
 if(deck&&active){refresh(true);listen()}else setMode('guide');
 $('play').focus({preventScroll:true});
}
function returnHome(){
 dismiss(false);audio.pause();active=false;deck=false;mode='';wantPlay=false;
 send({action:'mode',mode:''});
 player.hidden=true;home.hidden=false;pinLayout();$('go').focus({preventScroll:true});
}
function toggle(){if(audio.paused)listen();else audio.pause()}
all('[data-mode]').forEach(b=>b.onclick=()=>{
 const next=b.dataset.mode;
 if(mode===next)return;
 if(next==='guide'&&(!mode||finished)){enter(0);return}
 setMode(next);
});
$('go').onclick=()=>enter(0);$('homeBtn').onclick=returnHome;
$('play').onclick=toggle;
$('prev').onclick=()=>enter(Math.max(0,ix-1));
$('next').onclick=()=>{if(ix<4)enter(ix+1);else{audio.pause();finish()}};
$('seek').oninput=e=>{finished=false;audio.currentTime=+e.target.value;refresh(true)};
$('cc').onclick=()=>{subtitles=!subtitles;$('cc').setAttribute('aria-pressed',String(subtitles));$('sub').style.visibility=subtitles?'visible':'hidden'};
$('mute').onclick=()=>{audio.muted=!audio.muted;$('mute').innerHTML=icon(audio.muted?'mute':'sound');setTitle($('mute'),audio.muted?'開啟聲音':'靜音')};
$('rate').onclick=()=>{const rates=[1,1.25,1.5,.8];audio.playbackRate=rates[(rates.indexOf(audio.playbackRate)+1)%rates.length];$('rate').textContent=audio.playbackRate+'×';refresh(true)};
audio.onpause=audio.onplay=syncButtons;
audio.onended=()=>{if(deck)finish()};
audio.onseeked=()=>refresh(true);
document.addEventListener('keydown',e=>{
 if(!mode||modal.open||e.target.tagName==='INPUT')return;
 if(e.key==='Escape'&&!document.fullscreenElement){returnHome();return}
 if(!deck||!active)return;
 if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();toggle()}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();finished=false;audio.currentTime=Math.min(duration-.05,Math.max(0,audio.currentTime+(e.key==='ArrowRight'?5:-5)));refresh(true);
 }
});
requestAnimationFrame(frame);
