// Integration layer for the exported Shezi Three.js scene.
(()=>{
 const body=document.body;
 const origin=location.protocol==='file:'?'*':location.origin;
 let view='', previous='', current=null, sceneState='', poseKey='', pending=null;
 const emit=action=>parent.postMessage({source:'shezi-view',action,mode:view},origin);
 const compact=matchMedia('(max-width:850px)');
 const narrow=()=>compact.matches;
 const panel=open=>{
  body.classList.toggle('closed',!open);
  $('drawer').textContent=open?'收合面板':'視角與圖層';
  $('drawer').setAttribute('aria-expanded',String(open));
 };
 window.sceneOffset=()=>view!=='guide'&&!narrow()&&!body.classList.contains('closed')?-120:0;
 window.sceneLift=()=>view==='guide'?Math.min(60,innerHeight*.065):0;
 $('drawer').onclick=()=>{panel(body.classList.contains('closed'));draw()};
 compact.addEventListener('change',()=>{if(view!=='guide'){panel(!narrow());draw()}});
 // Keep the hydraulic section and its live values above the list of viewpoints.
 const results=document.createElement('section');
 results.id='sectionData';
 const field=$('gauges');
 const label=field.previousElementSibling, legend=field.nextElementSibling;
 results.append(label,field,legend,$('plot'),$('stats'));
 $('panel').insertBefore(results,$('crossing'));
 $('ebb').textContent='關渡順流峰值';
 const readout=document.createElement('div');
 readout.id='liveFlow';$('timeline').prepend(readout);
 function showFlow(){
  const idx=step*rows+reachIndex(gauge),q=qseries[idx];
  const name=gauges.find(row=>row[0]===gauge)?.[1]||'XS '+gauge;
  const direction=q<0?'逆流':q>0?'順流':'無流量';
  readout.innerHTML='<strong>'+name+'</strong><span class="'+(q<0?'rev':'fwd')+'">'+direction+
   '　'+speed[idx].toFixed(2)+' m/s</span><span>水位 '+wse[idx].toFixed(2)+' m</span><span>流量 '+q.toFixed(1)+' m³/s</span>';
 }
 new MutationObserver(showFlow).observe(field,{childList:true});showFlow();
 const multiTouch=new Map();
 let initialPinch=0,baseDistance=0;
 cv.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch')return;
  multiTouch.set(e.pointerId,[e.clientX,e.clientY]);
  if(multiTouch.size===2){
   const [a,b]=multiTouch.values();drag=null;
   initialPinch=Math.hypot(a[0]-b[0],a[1]-b[1]);baseDistance=dist;
  }
 });
 cv.addEventListener('pointermove',e=>{
  if(!multiTouch.has(e.pointerId))return;
  multiTouch.set(e.pointerId,[e.clientX,e.clientY]);
  if(multiTouch.size!==2)return;
  const [a,b]=multiTouch.values();
  dist=Math.max(20,Math.min(16500,baseDistance*initialPinch/Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))));draw();
 });
 for(const event of ['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(event,e=>{multiTouch.delete(e.pointerId);drag=null});
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const guandu=bridgeInfo.find(b=>b.id==='guandu').trace;
 const bridgePoint=guandu[Math.round((guandu.length-1)*.5)];
 // All camera targets are in the renderer's local metre coordinates (east, up, south).
 const island=[-240,0,-505,3360,-2.43,.69];
 const bedView=[-185,0,-520,4650,-2.53,1.34];
 const bridgeView=[bridgePoint[0],24,-bridgePoint[2],690,-2.80,.208];
 const channel=[-1795,0,1790,2020,-.50,.62];
 const point=[-475,0,-745,1280,-2.05,.54];
 const paths=[
  [[-330,0,-520,4850,-2.63,.77],island,5.6],
  [island,bedView,2.6],
  [bedView,bridgeView,2.6],
  [bridgeView,channel,4.2],
  [channel,point,3.3]
 ];
 function guideCamera(msg){
  const {station:i,local:t,turn,paused}=msg;
  const dry=i===1&&t>=turn,sections=dry&&t>5.4&&t<14;
  const reverse=i===2&&t>=turn, crest=i===4&&t>=turn&&t<turn+6;
  const state=[i,dry,sections,reverse,crest].join('/');
  const [from,to,seconds]=paths[i];
  const u=reduced.matches?1:Math.min(1,Math.max(0,t/seconds));
  const f=u*u*(3-2*u);
  const key=[i,f,innerWidth,innerHeight].join('/');
  $('motion').checked=!paused;
  if(key===poseKey&&state===sceneState)return;
  const pose=from.map((start,j)=>start+(to[j]-start)*f);
  if(i>=3){
   const lift=Math.sin(Math.PI*f);
   pose[3]+=lift*(i===3?2550:1500);
   pose[5]+=lift*(i===3?.57:.35);
  }
  target.set(...pose.slice(0,3));[dist,az,el]=pose.slice(3);
  const fit=(i===2?.86+.26*f:i===3?1.12-.26*f:.86);
  dist*=Math.max(1,Math.min(2.5,fit*innerHeight/innerWidth));
  poseKey=key;
  if(state!==sceneState){
   resetParticles=true;
   const next=reverse?73:410;
   if(step!==next)setStage(next);
   $('water').checked=!dry;$('sections').checked=sections;
   $('scale').value=dry?7:1;$('mode').selectedIndex=dry?3:0;
   $('names').checked=i===0;$('crest').checked=crest;
   $('rate').value=i===3?'60':'20';
   $('direction').checked=true;$('through').checked=false;
   focusBank=crest?'SZ':'';
   for(const r of routes)r.group.visible=!focusBank||r.focus===focusBank;
   sceneState=state;update();
  }else draw();
 }
 function setView(next){
  previous=view;view=next;body.dataset.view=view;drag=null;
  window.tourIdle=!view;pending=null;
  if(playing)$('play').click();
  if(!view){$('motion').checked=false;current=null;return}
  if(view==='guide'){
   panel(false);focusCrossing('');picked=-1;sceneState='';poseKey='';
   for(const el of document.querySelectorAll('#layers input'))el.checked=true;
   $('motion').checked=false;
   document.querySelectorAll('#views button').forEach(b=>b.classList.remove('on'));
  }else{
   panel(!narrow());$('panel').scrollTop=0;
   $('motion').checked=true;
   if(previous==='guide'||!previous){
    $('names').checked=true;$('sections').checked=false;
    $('read').textContent='點選地形查詢水深';
    if(view==='hydro'){
     $('views').children[1].click();focusCrossing('');
     gauge=744;$('rate').value=20;jump(current?.station===2&&current.local>=current.turn?73:410);updateStats();
    }else if(!previous){$('views').children[0].click();jump(410)}
    else update();
   }else draw();
  }
  emit('visible');
 }
 window.addEventListener('message',e=>{
  if(e.source!==parent||e.data?.source!=='shezi-tour')return;
  if(e.origin!==location.origin&&!(location.protocol==='file:'&&['null','file://'].includes(e.origin)))return;
  const msg=e.data;
  if(msg.action==='mode'&&['','guide','explore','hydro'].includes(msg.mode))setView(msg.mode);
  if(msg.action==='time'&&view==='guide'&&Number.isInteger(msg.station)&&paths[msg.station]){
   current=msg;
   if(!pending)requestAnimationFrame(()=>{
    if(pending&&view==='guide')guideCamera(pending);
    pending=null;
   });
   pending=msg;
  }
 });
 window.addEventListener('resize',()=>{if(view==='guide'&&current)guideCamera(current)});
 cv.addEventListener('webglcontextlost',()=>emit('failed'));
 if(window===parent)setView('hydro');
 else{window.tourIdle=true;emit('ready')}
})();
