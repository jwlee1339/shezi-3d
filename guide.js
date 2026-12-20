'use strict';
const guide={"total": 96.75818594104308, "stops": [{"start": 0.0, "turn": 0, "text": "你有沒有想過，河水也會倒著流嗎？我們從關渡往上游看，左邊是基隆河，右邊是淡水河。兩條河中間，像船頭一樣尖尖的地方，就是社子島。", "cues": [{"a": 0.35, "b": 4.019, "text": "你有沒有想過，河水也會倒著流嗎？"}, {"a": 4.139, "b": 6.55, "text": "我們從關渡往上游看，"}, {"a": 6.55, "b": 10.688, "text": "左邊是基隆河，右邊是淡水河。"}, {"a": 10.808, "b": 12.534, "text": "兩條河中間，"}, {"a": 12.534, "b": 14.838, "text": "像船頭一樣尖尖的地方，"}, {"a": 14.838, "b": 16.673, "text": "就是社子島。"}]}, {"start": 17.972879818594105, "turn": 2.7134240362811792, "text": "先把水面藏起來。你看，河底也有山谷。工程師沿著河道，在不同的地方量出河底的高低。把這些橫切面連起來，就能看見深藍色的水下凹槽。", "cues": [{"a": 0.35, "b": 2.513, "text": "先把水面藏起來。"}, {"a": 2.633, "b": 5.359, "text": "你看，河底也有山谷。"}, {"a": 5.479, "b": 7.429, "text": "工程師沿著河道，"}, {"a": 7.429, "b": 10.842, "text": "在不同的地方量出河底的高低。"}, {"a": 10.962, "b": 13.504, "text": "把這些橫切面連起來，"}, {"a": 13.504, "b": 16.836, "text": "就能看見深藍色的水下凹槽。"}]}, {"start": 36.10884353741496, "turn": 7.120997732426304, "text": "回到關渡大橋，挑一根橋墩，看看藍色的光點往哪裡走。現在換個時間，橘色的光點往回跑了！淡水河連著大海，漲潮時，海水往河裡推，河水就可能短暫逆流。", "cues": [{"a": 0.35, "b": 3.547, "text": "回到關渡大橋，挑一根橋墩，"}, {"a": 3.547, "b": 6.481, "text": "看看藍色的光點往哪裡走。"}, {"a": 7.041, "b": 8.803, "text": "現在換個時間，"}, {"a": 8.803, "b": 11.047, "text": "橘色的光點往回跑了！"}, {"a": 11.167, "b": 14.539, "text": "淡水河連著大海，漲潮時，"}, {"a": 14.539, "b": 16.696, "text": "海水往河裡推，"}, {"a": 16.696, "b": 19.664, "text": "河水就可能短暫逆流。"}]}, {"start": 57.07265306122449, "turn": 0, "text": "這條寬闊的水道，叫做二重疏洪道。下大雨時，河水多了一條路可以走。畫面裡的光點加快了六十倍，讓我們看得清楚。你能找到水流轉彎的地方嗎？", "cues": [{"a": 0.35, "b": 4.411, "text": "這條寬闊的水道，叫做二重疏洪道。"}, {"a": 4.531, "b": 8.651, "text": "下大雨時，河水多了一條路可以走。"}, {"a": 8.771, "b": 11.936, "text": "畫面裡的光點加快了六十倍，"}, {"a": 11.936, "b": 13.898, "text": "讓我們看得清楚。"}, {"a": 14.018, "b": 17.115, "text": "你能找到水流轉彎的地方嗎？"}]}, {"start": 76.2875283446712, "turn": 6.914739229024944, "text": "最後，回到社子島尖。留意岸邊那一片綠色的紅樹林，還有沿著河岸延伸的堤防。下次經過河邊，試著找一座橋當作參考。你會怎麼判斷，水正往哪裡流呢？", "cues": [{"a": 0.35, "b": 3.515, "text": "最後，回到社子島尖。"}, {"a": 3.635, "b": 7.029, "text": "留意岸邊那一片綠色的紅樹林，"}, {"a": 7.029, "b": 10.333, "text": "還有沿著河岸延伸的堤防。"}, {"a": 10.453, "b": 12.494, "text": "下次經過河邊，"}, {"a": 12.494, "b": 15.426, "text": "試著找一座橋當作參考。"}, {"a": 15.546, "b": 19.171, "text": "你會怎麼判斷，水正往哪裡流呢？"}]}]};

const $=s=>document.getElementById(s), all=s=>Array.from(document.querySelectorAll(s));
const icon=k=>'<svg aria-hidden="true"><use href="#s-'+k+'"/></svg>';
const audio=$('speech'),home=$('home'),player=$('player'),modal=$('modal');
const names=['兩河交會','水下的山谷','河水倒著流','二重疏洪道','島尖紅樹林'];
const titles=['社子島尖的兩條河','河底也有山谷','關渡大橋下的逆流','二重疏洪道','島尖的紅樹林與堤防'];
const images=['island','after','bridge','channel','trees'];
const number=i=>String(i+1).padStart(2,'0');
const time=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0');
const duration=guide.total;
let ix=-1, wasPlaying=false,finished=false,deck=false,oldLabel='',prevTime=-1,subtitles=true;

const setTitle=(el,str)=>{el.title=str;el.setAttribute('aria-label',str)};
const pins=[['基隆河',.26,.576,'從這裡往上游看，左邊是基隆河。河水繞著社子島的北側，到了島尖就和淡水河相遇。'],['社子島',.463,.725,'這片三角形的陸地夾在兩條河之間。一端像船頭，另一端和臺北市區相連。你能找到島尖嗎？'],['淡水河',.71,.575,'右側較寬的是淡水河。這裡離出海口不遠，漲潮時，海水有機會推著河水往上游走。']];
function pinLayout(){
 if(home.hidden)return;
 const b=$('photo'),w=b.clientWidth,h=b.clientHeight,scale=Math.max(w/1530,h/1151),width=1530*scale,height=1151*scale;
 all('.pin').forEach((p,i)=>{
  const x=b.offsetLeft+(w-width)*.5+width*pins[i][1], y=(h-height)*(parseFloat(getComputedStyle(b.firstElementChild).objectPosition.split(' ')[1])/100)+height*pins[i][2];
  p.style.left=Math.max(43,Math.min(home.clientWidth-44,x))+'px';p.style.top=y+'px';
 });
}
function popup(title,content){
 wasPlaying=deck&&!audio.paused;
 if(wasPlaying)audio.pause();
 $('dialogTitle').textContent=title;$('detail').innerHTML=content;modal.showModal();modal.scrollTop=0;
}
function dismiss(resume){
 wasPlaying=resume&&wasPlaying;modal.close();
}
modal.onclose=()=>{if(wasPlaying&&deck)listen();wasPlaying=false};
$('close').onclick=()=>dismiss(true);
modal.onclick=e=>{if(e.target===modal){const b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dismiss(true)}};
function transcript(){
 const parts=guide.stops.map((st,i)=>'<section><h3><button data-start="'+i+'">'+icon('play')+number(i)+'　'+names[i]+'</button></h3><p>'+st.text+'</p></section>').join('');
 popup('導覽逐字稿',parts+'<section><h3>畫面裡的光點代表什麼？</h3><p>光點依據 2022 年尼莎事件的 HEC-RAS 一維水理模擬，顯示各個河道斷面的平均流速。藍色是順流，橘色是逆流。為了方便觀察，島尖與關渡大橋加快 20 倍，二重疏洪道加快 60 倍。</p><p class="source">順流取自 10 月 16 日 20:20，逆流取自 10 月 14 日 12:10。這是兩個模擬時刻的比較。河床高程依 36 條斷面重建，垂直放大 7 倍。堤防與橋梁為示意模型。</p><p class="source">首頁使用本專案社子島空拍照片。3D 場景取自社子島水系模型，正射影像 © 內政部國土測繪中心 PHOTO2，圖資 © OpenStreetMap contributors（ODbL）。語音由 BreezyVoice 合成。</p></section>');
}
function finish(){
 finished=true;syncButtons();
 popup('最後一題','<h2>站在同一座橋上，怎麼判斷河水逆流了？</h2><button class="answer" data-a="0">看水波是不是變得更大</button><button class="answer" data-a="1">看漂浮的樹葉是否往上游移動</button><button class="answer" data-a="2">看河水是不是變深了</button><p id="response" role="status"></p><div class="row"><button class="primary" data-start="2">再看橋下水流</button><button style="margin-top:20px" id="endHome">回首頁</button></div>');
 $('endHome').onclick=returnHome;
}
$('detail').onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.start!==undefined){dismiss(false);enter(+b.dataset.start)}
 if(b.dataset.a!==undefined){
  all('.answer').forEach(a=>a.setAttribute('aria-pressed',String(b===a)));
  $('response').textContent=['風也會把水波吹大。試著找一個固定的參照物，觀察漂浮物往哪裡走。','答對了！用橋墩當參照，觀察幾片樹葉。若它們持續往上游移動，就是水流反向的線索。','水深沒有告訴我們方向。想一想，哪一個選項可以看出水往哪裡走？'][+b.dataset.a];
 }
};
pins.forEach(([name,x,y,desc],i)=>{
 let b=document.createElement('button');b.className='pin'+(i===1?' main':'');b.innerHTML='<span>'+name+'</span><i></i>';home.appendChild(b);
 b.onclick=()=>popup(name,'<p>'+desc+'</p><button class="primary" data-start="0">'+icon('play')+'聽兩河交會</button>');
});
all('.tools').forEach(el=>{
 el.innerHTML='<button class="glass words">'+icon('text')+'逐字稿</button><button class="glass expand" title="全螢幕" aria-label="全螢幕">'+icon('full')+'</button>';
 el.firstChild.onclick=transcript;
 el.lastChild.hidden=!document.fullscreenEnabled;
 el.lastChild.onclick=async()=>{try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch{el.lastChild.hidden=true}};
});
document.onfullscreenchange=()=>all('.expand').forEach(b=>{const f=!!document.fullscreenElement;b.innerHTML=icon(f?'small':'full');setTitle(b,f?'離開全螢幕':'全螢幕')});
window.addEventListener('resize',pinLayout);pinLayout();
guide.stops.forEach((st,i)=>{
 const b=document.createElement('button');b.className='tile';b.innerHTML='<img alt="" data-img="'+images[i]+'"><small>'+number(i)+'</small><b>'+names[i]+'</b>'+icon('arr');
 b.onclick=()=>enter(i);$('chapters').appendChild(b);
 const ch=document.createElement('button');ch.innerHTML='<small>'+number(i)+'</small>'+names[i];ch.onclick=()=>enter(i);$('toc').appendChild(ch);
 if(i){const tick=document.createElement('i');tick.style.left=100*st.start/duration+'%';$('rail').appendChild(tick)}
});
$('seek').max=duration;$('len').textContent=time(Math.round(duration));
function syncButtons(){
 const pause=audio.paused;
 $('play').innerHTML=icon(pause?'play':'pause');setTitle($('play'),finished?'重新播放':pause?'播放':'暫停');
 notifyCamera(true);
}
function label(html){
 if(html!==oldLabel){oldLabel=html;$('mark').innerHTML=html;}
}
