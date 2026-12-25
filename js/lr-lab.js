/* ================= LunaRise Lab: new ways to learn ================= */
(function(){'use strict';
var D=document,LS=window.localStorage;
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function $(s,r){return (r||D).querySelector(s)}
function jg(k,d){try{var v=JSON.parse(LS.getItem(k));return v==null?d:v}catch(e){return d}}
function js(k,v){try{LS.setItem(k,JSON.stringify(v))}catch(e){}}
function U(){try{return state.user||{}}catch(e){return{}}}
function toast(m){try{showToast(m)}catch(e){}}
function buzz(n){try{navigator.vibrate&&navigator.vibrate(n||12)}catch(e){}}
function say(t,code){try{if(typeof speakText==='function')speakText(t,code)}catch(e){}}
function today(){try{return dayKey()}catch(e){return new Date().toISOString().slice(0,10)}}
function langs(){var a=(window.LRW&&LRW.langs&&LRW.langs.length)?LRW.langs.slice():[{c:'uz',n:'Uzbek',nat:'Oʻzbekcha',f:'🇺🇿',sp:'uz-UZ'},{c:'ru',n:'Russian',nat:'Русский',f:'🇷🇺',sp:'ru-RU'}];return a.sort(function(x,y){return x.n.localeCompare(y.n)})}
function lobj(c){var a=langs();for(var i=0;i<a.length;i++)if(a[i].c===c)return a[i];return null}
function lang(){var u=U(),c=u.xLang||jg('lr_lab_lang',null)||u.ntLang||(u.prefs&&u.prefs.lang)||'uz';return lobj(c)?c:'uz'}
function sp(c){var o=lobj(c);return o&&o.sp||'en-US'}
var LN=new Proxy({},{get:function(_,c){var o=lobj(c);return o?o.n:'Uzbek'}});
var LB_APPS={scan:1,path:1,reels:1},CUR=null;
function langBtn(){var o=lobj(lang());var b=D.createElement('button');b.type='button';b.className='lab-lg';b.setAttribute('aria-label','My language: '+o.n);b.innerHTML='<i>'+o.f+'</i><span>'+esc(o.n)+'</span>';b.onclick=langSheet;var s=$('.lab-lg,.lab-ex',OV);if(s)s.replaceWith(b)}
function langSheet(){var cur=lang();LRLP.reg('lab',{title:'My language',sub:'Explanations and translations use this language.',pick:function(c){js('lr_lab_lang',c);buzz(8);var id=LAB.curTab||CUR;if(c!==cur&&id&&LAB.apps[id])setTimeout(function(){LAB.apps[id]()},120)}});LRLP.open('lab')}
function level(){try{var t=String(U().level||U().cefr||U().target||'B1');var m=t.match(/\b([ABC][12])\b/);return m?m[1]:'B1'}catch(e){return'B1'}}
/* ---- one place to talk to the AI ---- */
async function ai(sys,user,o){o=o||{};var key;try{key=aiKey()}catch(e){}if(!key)throw new Error('noai');
 var c=new AbortController(),to=setTimeout(function(){c.abort()},o.ms||30000);
 try{var msgs=[{role:'system',content:sys}].concat(Array.isArray(user)?user:[{role:'user',content:user}]);
  var body={model:LR_AI_MODEL,temperature:o.t==null?.4:o.t,max_tokens:o.max||900,messages:msgs};if(o.json!==false)body.response_format={type:'json_object'};
  var r=await lrAIFetch('https://api.openai.com/v1/chat/completions',{method:'POST',signal:c.signal,headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},body:JSON.stringify(body)});
  if(!r.ok){var e=new Error(r.status===429?'limit':'ai');throw e}
  var j=await r.json(),t=j&&j.choices&&j.choices[0]&&j.choices[0].message&&j.choices[0].message.content||'';
  return o.json===false?t:JSON.parse(t)}finally{clearTimeout(to)}}
function aiErr(e){var m=e&&e.message;return m==='noai'?'AI is not connected yet. Open AI Tutor once to connect it.':m==='limit'?'You used today’s free AI messages. Try again tomorrow or upgrade.':'The AI did not answer. Check your internet and try again.'}
/* ---- Error Bank: every mistake becomes a small, fixable card ---- */
var EK='lr_errbank',ERR={
 all:function(){return jg(EK,[])},
 active:function(){return ERR.all().filter(function(e){return !e.done})},
 add:function(o){if(!o||!o.t)return false;var a=ERR.all(),k=(o.k||'phrase')+'|'+String(o.t).toLowerCase().trim(),f=a.filter(function(e){return e.key===k})[0];
  if(f){f.n=(f.n||1)+1;f.ts=Date.now();if(o.fix)f.fix=o.fix;if(o.why)f.why=o.why;f.done=false;f.ok=0;f.st=0;f.due=0}else a.unshift({id:Date.now()+Math.random(),key:k,k:o.k||'phrase',t:String(o.t).trim(),fix:o.fix||'',why:o.why||'',src:o.src||'',n:1,ok:0,done:false,ts:Date.now()});
  js(EK,a.slice(0,300));try{refreshTiles()}catch(e){}return true},
 pass:function(id){var a=ERR.all();a.forEach(function(e){if(e.id===id){e.ok=(e.ok||0)+1;e.last=Date.now();if(ERR.isDue(e))ERR.adv(e)}});js(EK,a)},
 dueAt:function(e){return e.due||((e.ts||0)+864e5)},
 isDue:function(e){return !e.done&&Date.now()>=ERR.dueAt(e)},
 due:function(){return ERR.all().filter(ERR.isDue)},
 adv:function(e){e.st=(e.st||0)+1;e.ok=(e.ok||0);if(e.st>=3){e.done=true;e.due=0}else e.due=Date.now()+[1,3,7][e.st]*864e5},
 review:function(id,ok){var a=ERR.all();a.forEach(function(e){if(e.id===id){e.last=Date.now();if(ok){e.ok=(e.ok||0)+1;ERR.adv(e)}else{e.st=0;e.ok=0;e.n=(e.n||1)+1;e.due=Date.now()+864e5}}});js(EK,a)},
 fail:function(id){var a=ERR.all();a.forEach(function(e){if(e.id===id){e.ok=0;e.st=0;e.n=(e.n||1)+1;e.due=Date.now()+864e5}});js(EK,a)},
 clear:function(id){js(EK,ERR.all().filter(function(e){return e.id!==id}))}};
/* ---- full screen shell ---- */
var OV=null,cleanup=null;
function open(id,title,sub,build){if(LAB._inhub&&LAB._hubRender){LAB._inhub=0;return LAB._hubRender(id,title,sub,build)}close(true);CUR=id;OV=D.createElement('div');OV.id='lab-ov';OV.className='lab lab-'+id;OV.setAttribute('role','dialog');OV.setAttribute('aria-label',title);
 OV.innerHTML='<div class="lab-bg"></div><header class="lab-hd"><button type="button" class="lab-bk" aria-label="Back"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><div class="lab-ti"><b>'+esc(title)+'</b><small>'+esc(sub||'')+'</small></div><span class="lab-ex"></span></header><main class="lab-bd"></main>';
 D.body.appendChild(OV);D.documentElement.classList.add('lab-on');if(LB_APPS[id])langBtn();
 $('.lab-bk',OV).onclick=function(){if(OV&&OV.__back&&OV.__back())return;close()};
 try{history.pushState({lab:1},'')}catch(e){}
 OV.__pop=function(){if(!(history.state&&history.state.lab)){close(true)}};window.addEventListener('popstate',OV.__pop);
 OV.__esc=function(e){if(e.key==='Escape'){if(OV&&OV.__back&&OV.__back())return;close()}};D.addEventListener('keydown',OV.__esc);
 requestAnimationFrame(function(){OV&&OV.classList.add('in')});
 cleanup=build($('.lab-bd',OV),OV)||null;return OV}
function close(silent){if(!OV)return;var o=OV;OV=null;try{cleanup&&cleanup()}catch(e){}cleanup=null;window.removeEventListener('popstate',o.__pop);D.removeEventListener('keydown',o.__esc);o.classList.remove('in');setTimeout(function(){o.remove()},220);D.documentElement.classList.remove('lab-on');if(!silent&&history.state&&history.state.lab){try{history.go(history.state.labTab?-2:-1)}catch(e){}}}
function spin(){return '<div class="lab-spin"><i></i><i></i><i></i></div>'}
function mic(onText,langCode,btn){var SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){toast('Voice typing is not supported in this browser');return}
 if(btn.__rec){try{btn.__rec.stop()}catch(e){}return}var r=new SR();r.lang=langCode;r.interimResults=true;r.continuous=false;btn.__rec=r;btn.classList.add('rec');
 r.onresult=function(e){var t='';for(var i=0;i<e.results.length;i++)t+=e.results[i][0].transcript;onText(t,e.results[e.results.length-1].isFinal)};
 r.onend=function(){btn.__rec=null;btn.classList.remove('rec')};r.onerror=function(){btn.__rec=null;btn.classList.remove('rec')};try{r.start()}catch(e){}}
var IC={mic:'<svg viewBox="0 0 24 24"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V22h2v-3.1A7 7 0 0 0 19 12z"/></svg>',say:'<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zm11.5 3a4 4 0 0 0-2-3.5v7a4 4 0 0 0 2-3.5zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>',check:'<svg viewBox="0 0 24 24"><path d="m9 16.2-3.5-3.5L4 14.1l5 5 11-11-1.5-1.4z"/></svg>',send:'<svg viewBox="0 0 24 24"><path d="M3 20.5 21 12 3 3.5l.01 6.6L15 12 3.01 13.9z"/></svg>'};
var LAB=window.LAB={langs:langs,sp:sp,lobj:lobj,open:open,close:close,ai:ai,aiErr:aiErr,esc:esc,$:$,jg:jg,js:js,U:U,toast:toast,say:say,buzz:buzz,lang:lang,LN:LN,level:level,err:ERR,spin:spin,mic:mic,IC:IC,today:today,apps:{},tabs:{},langSheet:langSheet,langBtn:langBtn,go:function(id,o){LAB.apps[id](o)}};
/* ============ Think in English: write in your language, see how a native says it ============ */
var EXS={uz:['Men bugun juda charchadim.','Menga bu fikr yoqmadi.','Ertaga uchrashamiz, xo‘pmi?'],ru:['Я сегодня очень устал.','Мне не нравится эта идея.','Увидимся завтра, хорошо?'],tr:['Bugün çok yorgunum.','Bu fikri beğenmedim.','Yarın görüşürüz, tamam mı?'],kk:['Мен бүгін өте шаршадым.','Маған бұл идея ұнамады.','Ертең кездесеміз, келістік пе?'],ky:['Мен бүгүн абдан чарчадым.','Мага бул идея жакпады.','Эртең жолугабыз, макулбу?'],tg:['Ман имрӯз хеле хаста шудам.','Ин ғоя ба ман маъқул нашуд.','Фардо вомехӯрем, хуб?'],ar:['أنا متعب جدًا اليوم.','لم تعجبني هذه الفكرة.','أراك غدًا، حسنًا؟'],zh:['我今天很累。','我不喜欢这个主意。','明天见，好吗？'],ja:['今日はとても疲れました。','そのアイデアは好きではありません。','また明日ね、いい？'],ko:['오늘 너무 피곤해요.','이 아이디어가 마음에 안 들어요.','내일 봐요, 괜찮죠?'],hi:['मैं आज बहुत थका हुआ हूँ।','मुझे यह विचार पसंद नहीं आया।','कल मिलते हैं, ठीक है?'],fr:['Je suis très fatigué aujourd’hui.','Cette idée ne me plaît pas.','On se voit demain, d’accord ?'],de:['Ich bin heute sehr müde.','Die Idee gefällt mir nicht.','Wir sehen uns morgen, okay?'],es:['Hoy estoy muy cansado.','No me gusta esta idea.','Nos vemos mañana, ¿vale?']};
var PBK='lr_phrasebook',THK='lr_think_hist';
function copyTxt(t){try{navigator.clipboard.writeText(t).then(function(){toast('Copied')},function(){toast('Could not copy')})}catch(e){toast('Could not copy')}}
LAB.tabs.think=function(){open('think','Think in English','Write in your language. See how natives say it.',function(b){
 var L1=lang(),mode=jg('lr_think_mode','out'),busy=false,pre=LAB.pre&&LAB.pre.think;LAB.pre=null;
 function paint(){L1=lang();var o=lobj(L1),ex=EXS[L1]||EXS.uz;
  b.innerHTML='<section class="lbt-bar"><button type="button" class="lbt-lang" id="lbt-l" aria-label="Choose your language"><i>'+o.f+'</i><span><small>I write in</small><b>'+esc(o.n)+'</b></span><svg viewBox="0 0 24 24"><path d="m7 10 5 5 5-5"/></svg></button><span class="lbt-arr">'+(mode==='out'?'→':'←')+'</span><div class="lbt-en"><i>🇬🇧</i><span><small>I learn</small><b>English</b></span></div></section>'+
  '<div class="lab-seg lbt-md"><button type="button" class="lab-chip'+(mode==='out'?' on':'')+'" data-m="out">Say it in English</button><button type="button" class="lab-chip'+(mode==='in'?' on':'')+'" data-m="in">Understand English</button></div>'+
  '<section class="lab-card lbt-in"><div class="lbt-box"><textarea id="lbt-t" dir="auto" rows="3" maxlength="500" placeholder="'+(mode==='out'?'Write anything in '+esc(o.n)+'…':'Paste an English sentence…')+'" lang="'+(mode==='out'?L1:'en')+'"></textarea><div class="lbt-bt"><button type="button" class="lab-ic sm" id="lbt-m" aria-label="Speak">'+IC.mic+'</button><button type="button" class="lab-ic sm" id="lbt-c" aria-label="Clear">×</button></div></div>'+
  (mode==='out'?'<div class="lbt-ex">'+ex.map(function(x){return '<button type="button" class="lab-chip" dir="auto">'+esc(x)+'</button>'}).join('')+'</div>':'<div class="lbt-ex">'+['I\'m running late.','It\'s not a big deal.','Let\'s call it a day.'].map(function(x){return '<button type="button" class="lab-chip">'+esc(x)+'</button>'}).join('')+'</div>')+
  '<button type="button" class="lab-go lbt-go" id="lbt-go">'+(mode==='out'?'Show me the English':'Explain it to me')+'</button></section><div id="lbt-out"></div><div id="lbt-pb"></div>';
  var t=$('#lbt-t',b);b.querySelectorAll('.lbt-ex .lab-chip').forEach(function(c){c.onclick=function(){t.value=c.textContent;t.focus();buzz(5)}});
  b.querySelectorAll('.lbt-md .lab-chip').forEach(function(c){c.onclick=function(){mode=c.dataset.m;js('lr_think_mode',mode);paint()}});
  $('#lbt-l',b).onclick=function(){LAB.langSheet()};$('#lbt-c',b).onclick=function(){t.value='';t.focus()};
  $('#lbt-m',b).onclick=function(){mic(function(x){t.value=x},mode==='out'?sp(L1):'en-US',this)};
  $('#lbt-go',b).onclick=function(){run(t.value.trim())};t.onkeydown=function(e){if(e.key==='Enter'&&(e.ctrlKey||e.metaKey))run(t.value.trim())};
  book();if(pre){t.value=pre;pre=null;run(t.value.trim())}}
 function book(){var a=jg(PBK,[]),el=$('#lbt-pb',b);if(!el)return;if(!a.length){el.innerHTML='';return}
  el.innerHTML='<h4 class="lab-h">Phrasebook · '+a.length+'</h4>'+a.slice(0,12).map(function(x,i){return '<div class="lbt-pr"><div class="lbt-pm"><b>'+esc(x.en)+'</b><small dir="auto">'+esc(x.src||'')+'</small></div><button type="button" class="lab-ic sm" data-s="'+i+'" aria-label="Listen">'+IC.say+'</button><button type="button" class="lab-ic sm x" data-x="'+i+'" aria-label="Remove">×</button></div>'}).join('');
  el.querySelectorAll('[data-s]').forEach(function(x){x.onclick=function(){say(a[+x.dataset.s].en,'en-US')}});el.querySelectorAll('[data-x]').forEach(function(x){x.onclick=function(){a.splice(+x.dataset.x,1);js(PBK,a);book()}})}
 function sheet(r,src,old){var out=$('#lbt-out',b),nat=r.natural||{},lit=r.literal||{},tone='neutral',L1n=LN[L1];
  var tones=[['neutral','Natural',nat.en],['casual','Casual',nat.casual],['formal','Formal',nat.formal]].filter(function(x){return x[2]});
  function show(){var cur=(tones.filter(function(x){return x[0]===tone})[0]||tones[0]);$('#lbt-nat',out).textContent=cur[2];out.__cur=cur[2];out.querySelectorAll('.lbt-tn').forEach(function(x){x.classList.toggle('on',x.dataset.k===cur[0])})}
  var same=lit.en&&nat.en&&lit.en.trim().toLowerCase()===nat.en.trim().toLowerCase();
  out.innerHTML='<section class="lbt-hero"><small>Say it like this</small><p id="lbt-nat" class="lbt-natx" lang="en"></p><div class="lbt-tns">'+tones.map(function(x){return '<button type="button" class="lbt-tn" data-k="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div><div class="lbt-act"><button type="button" class="lab-go sm" id="lbt-s">'+IC.say+' Listen</button><button type="button" class="lab-go sm ghost" id="lbt-sl">Slow</button><button type="button" class="lab-go sm ghost" id="lbt-cp">Copy</button><button type="button" class="lab-go sm ghost" id="lbt-sv">Save</button></div></section>'+
  (same?'':'<section class="lab-card lbt-cmp"><div class="lbt-row bad"><b>✗ Word for word</b><p lang="en">'+esc(lit.en||'')+'</p><small>'+esc(lit.issue||'')+'</small></div><div class="lbt-row good"><b>✓ What natives say</b><p lang="en">'+esc(nat.en||'')+'</p></div></section>')+
  '<section class="lab-card lbt-gap"><small>How '+esc(L1n)+' and English think differently</small><p dir="auto">'+esc(r.gap||'')+'</p>'+(r.pattern?'<div class="lbth-pat lbt-pat">'+esc(r.pattern)+'</div>':'')+
  ((r.more||[]).length?'<div class="lbt-more"><small>More with the same pattern</small>'+(r.more||[]).slice(0,3).map(function(m){return '<div class="lbt-mr"><b lang="en">'+esc(m.en)+'</b><span dir="auto">'+esc(m.l1||'')+'</span><button type="button" class="lab-ic sm" data-m="'+esc(m.en)+'" aria-label="Listen">'+IC.say+'</button></div>'}).join('')+'</div>':'')+'</section>'+
  '<section class="lab-card lbt-try"><small>Now you say it</small><div class="lbt-box"><input id="lbt-y" type="text" placeholder="Type the English sentence from memory" autocomplete="off" autocapitalize="off" spellcheck="false"><button type="button" class="lab-ic sm" id="lbt-ym" aria-label="Speak English">'+IC.mic+'</button></div><button type="button" class="lab-go ghost sm" id="lbt-ck">Check my sentence</button><div id="lbt-fb"></div></section>'+
  '<div class="lbt-nx"><button type="button" class="lab-go ghost sm" id="lbt-er">Practise my mistakes</button><button type="button" class="lab-go sm" id="lbt-new">New sentence</button></div>';
  out.querySelectorAll('.lbt-tn').forEach(function(x){x.onclick=function(){tone=x.dataset.k;show();buzz(5)}});show();
  $('#lbt-s',out).onclick=function(){say(out.__cur,'en-US')};$('#lbt-sl',out).onclick=function(){try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(out.__cur);u.lang='en-US';u.rate=.6;speechSynthesis.speak(u)}catch(e){say(out.__cur,'en-US')}};
  $('#lbt-cp',out).onclick=function(){copyTxt(out.__cur)};
  $('#lbt-sv',out).onclick=function(){var a=jg(PBK,[]);if(!a.some(function(x){return x.en===out.__cur}))a.unshift({en:out.__cur,src:src,ts:Date.now()});js(PBK,a.slice(0,80));toast('Saved to your phrasebook ✓');buzz(8);book()};
  out.querySelectorAll('[data-m]').forEach(function(x){x.onclick=function(){say(x.dataset.m,'en-US')}});
  $('#lbt-ym',out).onclick=function(){mic(function(x){$('#lbt-y',out).value=x},'en-US',this)};
  $('#lbt-ck',out).onclick=async function(){var y=$('#lbt-y',out).value.trim();if(!y)return;var fb=$('#lbt-fb',out);fb.innerHTML=spin();
   try{var j=await ai('You are a kind English coach for a '+L1n+' speaker at level '+level()+'. Reply JSON only: {"ok":boolean (true if natural and correct enough),"feedback":"one or two short sentences in English","better":"improved sentence or empty"}.','Meaning to express: '+src+'\nNative version: '+out.__cur+'\nLearner wrote: '+y,{max:220,t:.2});
    fb.innerHTML='<p class="lbth-fb '+(j.ok?'ok':'no')+'">'+(j.ok?'✓ ':'')+esc(j.feedback||'')+(j.better?'<br><b>'+esc(j.better)+'</b>':'')+'</p>';if(j.ok){buzz([10,40,10]);try{triggerConfetti()}catch(e){}}else ERR.add({k:'phrase',t:y,fix:j.better||out.__cur,why:j.feedback||'',src:'Think in English'})}catch(e){fb.innerHTML='<p class="lbth-fb no">'+esc(aiErr(e))+'</p>'}};
  $('#lbt-er',out).onclick=function(){LAB.go('errors')};$('#lbt-new',out).onclick=function(){var t=$('#lbt-t',b);t.value='';out.innerHTML='';b.parentNode.scrollTo?b.parentNode.scrollTo({top:0,behavior:'smooth'}):0;t.focus()};
  out.classList.remove('in');void out.offsetWidth;out.classList.add('in')}
 function insight(r,src){var out=$('#lbt-out',b);
  out.innerHTML='<section class="lbt-hero in2"><small>In '+esc(LN[L1])+'</small><p class="lbt-natx" dir="auto">'+esc(r.tr||'')+'</p><div class="lbt-act"><button type="button" class="lab-go sm" id="lbt-s">'+IC.say+' Listen to the English</button></div></section>'+
  '<section class="lab-card lbt-gap"><small>Meaning and use</small><p dir="auto">'+esc(r.meaning||'')+'</p>'+(r.tone?'<div class="lbth-pat lbt-pat">'+esc(r.tone)+'</div>':'')+((r.examples||[]).length?'<div class="lbt-more"><small>Examples</small>'+r.examples.slice(0,3).map(function(m){return '<div class="lbt-mr"><b lang="en">'+esc(m.en)+'</b><span dir="auto">'+esc(m.l1||'')+'</span><button type="button" class="lab-ic sm" data-m="'+esc(m.en)+'" aria-label="Listen">'+IC.say+'</button></div>'}).join('')+'</div>':'')+'</section>';
  $('#lbt-s',out).onclick=function(){say(src,'en-US')};out.querySelectorAll('[data-m]').forEach(function(x){x.onclick=function(){say(x.dataset.m,'en-US')}});out.classList.remove('in');void out.offsetWidth;out.classList.add('in')}
 async function run(src){if(!src||busy)return;busy=true;var out=$('#lbt-out',b),btn=$('#lbt-go',b);out.innerHTML=spin();btn.disabled=true;var L1n=LN[L1];
  try{if(mode==='out'){var r=await ai('You are a world-class English teacher who cures "word-for-word translation disease" in '+L1n+' speakers (level '+level()+'). The learner writes something in '+L1n+' (or any language). Reply JSON ONLY:\n{"literal":{"en":"the English a learner would produce by translating word for word","issue":"one short English sentence on why that sounds wrong or odd to natives"},"natural":{"en":"the most natural neutral English a native would say here","casual":"a casual alternative or empty","formal":"a formal alternative or empty"},"gap":"2-3 short sentences written in '+L1n+' explaining how the two languages think differently here (what is added, dropped or changed)","pattern":"a reusable English pattern like: I feel + adjective","more":[{"en":"another sentence with the same pattern","l1":"its meaning in '+L1n+'"},{"en":"","l1":""}]}\nIf the word-for-word version is actually fine, say so in "issue" and keep literal equal to natural. Never use markdown.',src,{max:900,t:.3});
    var h=jg(THK,[]);h.unshift({src:src,ts:Date.now()});js(THK,h.slice(0,20));
    if(r.literal&&r.natural&&r.literal.en&&r.natural.en&&r.literal.en.trim().toLowerCase()!==r.natural.en.trim().toLowerCase())ERR.add({k:'phrase',t:r.literal.en,fix:r.natural.en,why:r.literal.issue||'',src:'Think in English'});
    sheet(r,src,false);try{LAB.mark('think')}catch(e){}}
   else{var r2=await ai('You explain English to a '+L1n+' speaker (level '+level()+'). Reply JSON ONLY: {"tr":"natural translation into '+L1n+'","meaning":"1-2 short sentences in '+L1n+' explaining the meaning and when natives use it","tone":"short English label like: casual, polite, idiom, slang","examples":[{"en":"example sentence","l1":"its translation in '+L1n+'"},{"en":"","l1":""}]}. Never use markdown.',src,{max:600,t:.3});insight(r2,src)}
  }catch(e){out.innerHTML='<section class="lab-card"><p class="lbth-fb no">'+esc(aiErr(e))+'</p></section>'}finally{busy=false;btn.disabled=false}}
 paint();return function(){}})};
/* ============ Error Bank + Boss Fight ============ */
LAB.tabs.errors=function(){open('errors','Error Bank','Your own mistakes, turned into practice.',function(b){
 var WP_C=[['___ a decision',['make','do','take','give'],0],['___ a mistake',['make','do','have','get'],0],['___ homework',['do','make','write','take'],0],['___ progress',['make','do','get','give'],0],['___ an effort',['make','do','take','get'],0],['___ attention to',['pay','give','take','make'],0],['___ a break',['take','make','do','put'],0],['___ a risk',['take','do','make','have'],0],['___ part in',['take','make','do','join'],0],['___ an exam',['take','do','make','give'],0],['heavy ___',['traffic','rain fall','shower','speed'],0],['strong ___',['evidence','wind speed','number','amount'],0],['a ___ range of',['wide','large','tall','long'],0],['reach a ___',['conclusion','answer','think','idea'],0],['raise ___',['awareness','knowledge','mind','think'],0],['___ a conclusion',['draw','make','do','take'],0],['play a ___ role',['key','big','hard','large'],0],['commit a ___',['crime','mistake','danger','wrong'],0],['meet a ___',['deadline','day','time','hour'],0],['pose a ___',['threat','danger','fear','problem'],0]];
 var WP_P=[['The number of students has increased dramatically.',['The number of students has risen sharply.','The number of students has stayed stable.','Students have a lot of numbers.','The students have decreased.'],0],['Many people believe that technology makes life easier.',['It is widely thought that technology simplifies life.','Few people use technology.','Technology is always difficult.','People hate technology.'],0],['There are several reasons for this problem.',['This issue has a number of causes.','This problem has no reason.','Reasons solve this problem.','Several problems have one reason.'],0],['Pollution is a serious problem in big cities.',['Air and water contamination is a major issue in large cities.','Big cities have no problems.','Pollution is small in cities.','Cities are serious people.'],0],['Children spend too much time on their phones.',['Young people use their mobile devices excessively.','Children never use phones.','Phones spend time on children.','Children make phones.'],0],['It is important to protect the environment.',['Safeguarding nature is essential.','The environment is not important.','Protecting is the environment.','Nature protects important people.'],0],['The government should build more roads.',['Authorities ought to construct additional roads.','The government must destroy roads.','Roads should build the government.','More governments need roads.'],0],['Some people prefer to live in the countryside.',['A number of individuals would rather live in rural areas.','Everyone lives in the countryside.','Countryside prefers some people.','Nobody likes villages.'],0],['Education is the key to success.',['Success largely depends on education.','Education is a door.','Success has no relation to schools.','Keys are made of education.'],0],['The price of oil fell last year.',['Oil became cheaper over the past twelve months.','Oil prices went up last year.','Oil fell from a tree.','Last year had no oil.'],0],['People are living longer than before.',['Life expectancy has risen.','People die younger now.','Before people lived longer.','Life is long for people.'],0],['Online shopping is becoming more popular.',['More and more people are buying goods on the internet.','Shops are closing every day because of people.','Internet shopping is disappearing.','Popular people shop online.'],0]];
 function shuf(a){return a.slice().sort(function(){return Math.random()-.5})}
 function dueCard(act){var d=ERR.due();if(d.length)return '<section class="lab-card lber-due"><div class="lber-tx"><h3>'+d.length+' to review today</h3><p>Each mistake comes back after 1, 3 and 7 days. Get it right three times and it is fixed for good.</p></div><div class="lber-b"><button type="button" class="lab-go" id="lber-rv">Start review</button></div></section>'+wpCard();
  var nx=ERR.all().filter(function(e){return !e.done}).map(ERR.dueAt).sort(function(x,y){return x-y})[0],t='';if(nx){var h=Math.max(1,Math.round((nx-Date.now())/36e5));t=h<24?'in '+h+' h':'in '+Math.round(h/24)+' d'}
  return (act.length&&t?'<div class="lber-weak"><b>Review is up to date.</b> The next one is due '+t+'.</div>':'')+wpCard()}
 function wpCard(){return '<section class="lab-card lber-wp"><h3>Word power</h3><p>Short drills for the IELTS phrases most learners get wrong. Mistakes go to your bank.</p><div class="lber-b"><button type="button" class="lab-go" data-wp="c">Collocations</button><button type="button" class="lab-go" data-wp="p">Paraphrasing</button></div></section>'}
 function norm(x){return String(x||'').toLowerCase().replace(/[’‘`]/g,"'").replace(/[.,!?;:"]/g,'').replace(/\s+/g,' ').trim()}
 function review(){var items=ERR.due().sort(function(x,y){return (y.n||1)-(x.n||1)}).slice(0,10),i=0,right=0;if(!items.length){paint();return}
  (function ask(){if(i>=items.length)return fin();var e=items[i];
   b.innerHTML='<section class="lab-card bs"><div class="lbbs-hd"><span>Review</span><b>'+(i+1)+' / '+items.length+'</b></div><p class="lbbs-q">'+(e.fix?'Write the correct version of:':'Do you remember this one?')+'</p><p class="lber-q"><s>'+esc(e.t)+'</s></p>'+(e.why?'<p class="lab-mut">Hint: '+esc(e.why)+'</p>':'')+(e.fix?'<input id="lber-ans" class="lber-in" placeholder="Type it correctly" autocomplete="off" autocapitalize="off" spellcheck="false"><button type="button" class="lab-go" id="lber-ck">Check</button>':'<div class="lber-b"><button type="button" class="lab-go" id="lber-y">I remember it</button><button type="button" class="lab-go warn" id="lber-n">Not yet</button></div>')+'<div class="lbbs-fb" id="lber-fb"></div></section>';
   function grade(ok){ERR.review(e.id,ok);if(ok)right++;i++;ask()}
   var ck=$('#lber-ck',b);if(ck){var inp=$('#lber-ans',b);setTimeout(function(){try{inp.focus()}catch(x){}},120);
    var go=function(){if(ck.__d)return;var ok=norm(inp.value)===norm(e.fix);ck.__d=1;inp.disabled=true;ck.remove();
     $('#lber-fb',b).innerHTML='<p class="lbth-fb '+(ok?'ok':'no')+'">'+(ok?'✓ Correct.':'Not quite. The correct version:')+' <b>'+esc(e.fix)+'</b></p><div class="lber-b">'+(ok?'':'<button type="button" class="lab-go warn" id="lber-ow">My answer was also correct</button>')+'<button type="button" class="lab-go" id="lber-nx">'+(i+1>=items.length?'See result':'Next')+'</button></div>';
     var ow=$('#lber-ow',b),done=0;if(ow)ow.onclick=function(){ok=true;ow.remove();$('.lbth-fb',b).className='lbth-fb ok';$('.lbth-fb',b).innerHTML='✓ Counted as correct. <b>'+esc(e.fix)+'</b>'};
     $('#lber-nx',b).onclick=function(){if(done)return;done=1;grade(ok)}};ck.onclick=go;inp.onkeydown=function(ev){if(ev.key==='Enter')go()}}
   var y=$('#lber-y',b),n=$('#lber-n',b);if(y)y.onclick=function(){grade(true)};if(n)n.onclick=function(){grade(false)}})();
  function fin(){js('lr_rv_last',Date.now());var all=right===items.length;if(all){try{triggerConfetti()}catch(x){}}try{pfFeed('lab','Mistake review: '+right+'/'+items.length)}catch(x){}
   b.innerHTML='<section class="lab-card" style="text-align:center"><div class="lber-ring big" style="--p:'+(right/items.length).toFixed(3)+'"><b>'+Math.round(right/items.length*100)+'%</b></div><h3>'+(all?'Perfect review':'Review done')+'</h3><p>'+right+' of '+items.length+' correct. Right answers come back later (3 days, then 7 days). Wrong ones come back tomorrow.</p><button type="button" class="lab-go" id="lber-bk">Back to my mistakes</button></section>';$('#lber-bk',b).onclick=paint}}
 function drill(kind){var bank=shuf(kind==='c'?WP_C:WP_P).slice(0,6),i=0,score=0,miss=[];
  (function ask(){if(i>=bank.length)return end();var q=bank[i],opts=shuf(q[1].map(function(t,k){return{t:t,ok:k===q[2]}}));
   b.innerHTML='<section class="lab-card bs"><div class="lbbs-hd"><span>'+(kind==='c'?'Collocations':'Paraphrasing')+'</span><b>'+(i+1)+' / '+bank.length+'</b></div><p class="lbbs-q">'+(kind==='c'?'Which word completes the phrase?':'Choose the best paraphrase.')+'</p><p class="lber-q"><b>'+esc(q[0])+'</b></p><div class="lbbs-o">'+opts.map(function(o,k){return '<button type="button" class="lab-opt" data-k="'+k+'">'+esc(o.t)+'</button>'}).join('')+'</div><div class="lbbs-fb"></div></section>';
   b.querySelectorAll('.lab-opt').forEach(function(btn){btn.onclick=function(){if(b.__lock)return;b.__lock=1;var o=opts[+btn.dataset.k],good=opts.filter(function(x){return x.ok})[0];b.querySelectorAll('.lab-opt').forEach(function(x,k){if(opts[k].ok)x.classList.add('ok')});if(o.ok)score++;else{btn.classList.add('no');miss.push([q,good.t,o.t])}
    $('.lbbs-fb',b).innerHTML='<p class="lbth-fb '+(o.ok?'ok':'no')+'">'+(o.ok?'✓ Correct. ':'The best answer: ')+'<b>'+esc(kind==='c'?q[0].replace('___',good.t):good.t)+'</b></p><button type="button" class="lab-go" id="lbbs-n">'+(i+1>=bank.length?'See result':'Next')+'</button>';$('#lbbs-n',b).onclick=function(){b.__lock=0;i++;ask()}}})})();
  function end(){miss.forEach(function(m){var q=m[0];ERR.add(kind==='c'?{k:'phrase',t:q[0].replace('___',m[2]),fix:q[0].replace('___',m[1]),why:'Collocation: these words go together.',src:'Word power'}:{k:'phrase',t:q[0],fix:m[1],why:'Paraphrase: keep the meaning, change the words.',src:'Word power'})});
   b.innerHTML='<section class="lab-card" style="text-align:center"><div class="lber-ring big" style="--p:'+(score/bank.length).toFixed(3)+'"><b>'+Math.round(score/bank.length*100)+'%</b></div><h3>'+score+' of '+bank.length+' correct</h3><p>'+(miss.length?'Your '+miss.length+' mistake'+(miss.length>1?'s are':' is')+' saved in the bank and will come back for review.':'Nothing to add to your bank.')+'</p><button type="button" class="lab-go" id="lber-bk">Back to my mistakes</button></section>';$('#lber-bk',b).onclick=paint}}
 function paint(){var a=ERR.all(),act=a.filter(function(e){return !e.done}),fin=a.filter(function(e){return e.done});
  var last=jg('lr_boss_last',0),days=last?Math.floor((Date.now()-last)/864e5):99;
  b.innerHTML=dueCard(act)+(function(){var by={},rp=0;act.forEach(function(e){var k=e.src||'Other';by[k]=(by[k]||0)+1;if((e.n||1)>=2)rp++});var ks=Object.keys(by).sort(function(x,y){return by[y]-by[x]}).slice(0,3);return ks.length?'<div class="lber-weak"><b>Weak spots.</b> '+ks.map(function(k){return esc(k)+' ('+by[k]+')'}).join(' · ')+(rp?'. <b>'+rp+'</b> repeated: fix these first.':'.')+'</div>':''})()+'<section class="lab-card lber-top"><div class="lber-ring" style="--p:'+(a.length?(fin.length/a.length):0).toFixed(3)+'"><b>'+act.length+'</b><small>to fix</small></div><div class="lber-tx"><h3>'+(act.length>=4?'Boss Fight is ready':'Collect a few more mistakes')+'</h3><p>'+(act.length>=4?'A short exam made only from your own mistakes. Beat it for extra practice.':'Mistakes are saved automatically from flashcards, Think in English, Story Mode and Micro Lessons. You can also add your own.')+'</p><div class="lber-b"><button type="button" class="lab-go" id="lber-boss"'+(act.length<2?' disabled':'')+'>Start Boss Fight</button>'+(days<7&&last?'<small>Last fight '+days+' day'+(days===1?'':'s')+' ago</small>':'')+'</div></div></section>'+
  '<section class="lab-card"><label for="lber-t">Add a mistake</label><div class="lber-add"><input id="lber-t" placeholder="What I said or wrote"><input id="lber-f" placeholder="The correct way"><button type="button" class="lab-ic" id="lber-a" aria-label="Add">'+IC.check+'</button></div></section>'+
  (act.length?'<h4 class="lab-h">To fix · '+act.length+'</h4>'+act.map(row).join(''):'<p class="lab-empty">Nothing to fix. Keep learning and your mistakes will appear here.</p>')+(fin.length?'<h4 class="lab-h">Fixed · '+fin.length+'</h4>'+fin.slice(0,12).map(row).join(''):'');
  b.querySelectorAll('[data-x]').forEach(function(x){x.onclick=function(){ERR.clear(+x.dataset.x);paint()}});
  b.querySelectorAll('[data-s]').forEach(function(x){x.onclick=function(){say(x.dataset.s,'en-US')}});
  $('#lber-a',b).onclick=function(){var t=$('#lber-t',b).value.trim(),f=$('#lber-f',b).value.trim();if(!t)return;ERR.add({k:'phrase',t:t,fix:f,src:'Added by me'});paint()};
  $('#lber-boss',b).onclick=function(){boss()};var rv=$('#lber-rv',b);if(rv)rv.onclick=function(){review()};b.querySelectorAll('[data-wp]').forEach(function(x){x.onclick=function(){drill(x.dataset.wp)}})}
 function row(e){return '<div class="lber-r'+(e.done?' done':'')+'"><div class="lber-m"><s>'+esc(e.t)+'</s>'+(e.fix?'<b>'+esc(e.fix)+'</b>':'')+(e.why?'<small>'+esc(e.why)+'</small>':'')+'<em>'+esc(e.src||'')+(e.n>1?' · '+e.n+'×':'')+(e.st&&!e.done?' · review '+e.st+'/3':'')+'</em></div>'+(e.fix?'<button type="button" class="lab-ic sm" data-s="'+esc(e.fix)+'" aria-label="Listen">'+IC.say+'</button>':'')+'<button type="button" class="lab-ic sm x" data-x="'+e.id+'" aria-label="Delete">×</button></div>'}
 async function boss(){var items=ERR.active().sort(function(a,b){return (b.n||1)-(a.n||1)}).slice(0,8);b.innerHTML='<section class="lab-card" style="text-align:center"><h3>Loading your Boss Fight…</h3>'+spin()+'</section>';var qs=[];
  try{var j=await ai('Make a short exam from a learner\'s own English mistakes. For EACH item create one multiple-choice question that tests the correct form (fill the blank in a NEW sentence, or choose the natural phrase). Reply JSON: {"q":[{"i":item_index,"q":"question text with ___ if a blank","o":["A","B","C","D"],"a":correct_option_index,"e":"one short explanation"}]}. If correct="?" the item is just a vocabulary word the learner missed: ask a question about its meaning or use. Keep each question easy to read for level '+level()+'.',items.map(function(e,i){return i+': mistake="'+e.t+'" correct="'+(e.fix||'?')+'" note="'+(e.why||'')+'"'}).join('\n'),{max:1500,t:.3});qs=(j.q||[]).filter(function(q){return q&&q.o&&q.o.length>1&&items[q.i]})}catch(e){}
  if(!qs.length)qs=items.filter(function(e){return e.fix}).map(function(e,i){var o=[e.fix,e.t].sort(function(){return Math.random()-.5});return{i:items.indexOf(e),q:'Which one is correct?',o:o,a:o.indexOf(e.fix),e:e.why||''}});
  if(!qs.length){b.innerHTML='<section class="lab-card"><h3>Add the correct version first</h3><p>Boss Fight needs the right answer for each mistake.</p></section>';setTimeout(paint,1800);return}
  var n=0,score=0,hp=100;
  (function ask(){if(n>=qs.length)return end();var q=qs[n];b.innerHTML='<section class="lab-card bs"><div class="lbbs-hd"><span>Boss Fight</span><b>'+(n+1)+' / '+qs.length+'</b></div><div class="lbbs-hp"><i style="width:'+hp+'%"></i></div><p class="lbbs-q">'+esc(q.q)+'</p><div class="lbbs-o">'+q.o.map(function(o,k){return '<button type="button" class="lab-opt" data-k="'+k+'">'+esc(o)+'</button>'}).join('')+'</div><div class="lbbs-fb"></div></section>';
   b.querySelectorAll('.lab-opt').forEach(function(btn){btn.onclick=function(){if(b.__lock)return;b.__lock=1;var k=+btn.dataset.k,ok=k===q.a;b.querySelectorAll('.lab-opt')[q.a].classList.add('ok');if(!ok)btn.classList.add('no');var it=items[q.i];if(ok){score++;hp=Math.max(0,hp-Math.round(100/qs.length));buzz(10);ERR.pass(it.id)}else{buzz([30,40,30]);ERR.fail(it.id)}
    $('.lbbs-fb',b).innerHTML='<p class="lbth-fb '+(ok?'ok':'no')+'">'+(ok?'✓ Correct. ':'')+esc(q.e||'')+'</p><button type="button" class="lab-go" id="lbbs-n">'+(n+1>=qs.length?'See result':'Next')+'</button>';$('#lbbs-n',b).onclick=function(){b.__lock=0;n++;ask()}}})})();
  function end(){js('lr_boss_last',Date.now());var win=score/qs.length>=.7;if(win){try{triggerConfetti()}catch(e){}buzz([20,60,20,60,40])}try{pfFeed('lab','Boss Fight: '+score+'/'+qs.length)}catch(e){}try{if(win)LAB.mark('boss')}catch(e){}
   b.innerHTML='<section class="lab-card" style="text-align:center"><div class="lber-ring big" style="--p:'+(score/qs.length).toFixed(3)+'"><b>'+Math.round(score/qs.length*100)+'%</b></div><h3>'+(win?'Boss defeated!':'The boss survives… this time')+'</h3><p>'+score+' of '+qs.length+' correct. '+(win?'Right answers are scheduled for review after 1, 3 and 7 days.':'Mistakes you got wrong stay in your bank. Review them and try again.')+'</p><button type="button" class="lab-go" id="lbbs-d">Back to my mistakes</button></section>';$('#lbbs-d',b).onclick=paint}}
 paint()})};
var tileRefresh=null;function refreshTiles(){try{if(typeof renderHub==='function')renderHub()}catch(e){}}
})();

/* ============ Detective Story: learn by solving a case ============ */
(function(){'use strict';
var L=window.LAB,$=L.$,esc=L.esc,ai=L.ai,IC=L.IC,jg=L.jg,js=L.js;
var SK='lr_story';
L.tabs.story=function(){L.open('story','Detective Story','Interview suspects in English. Solve the case.',function(b){
 var S=jg(SK,null),busy=false;
 function start(){
  b.innerHTML='<section class="lab-card"><h3>New case</h3><p class="lab-mut">An AI game master writes a fresh mystery. You question people in English. Your mistakes are gently corrected and saved to your Error Bank.</p><label>Genre</label><div class="lab-seg" id="lbst-g">'+['Classic mystery','Sci-fi station','Fantasy castle','Office thriller'].map(function(x,i){return '<button type="button" class="lab-chip'+(i?'':' on')+'">'+x+'</button>'}).join('')+'</div><button type="button" class="lab-go" id="lbst-go">Open the case</button></section>'+(S&&!S.over?'<button type="button" class="lab-row" id="lbst-res"><span>Continue</span><b>'+esc(S.title)+'</b></button>':'');
  var g='Classic mystery';b.querySelectorAll('#lbst-g .lab-chip').forEach(function(c){c.onclick=function(){b.querySelectorAll('#lbst-g .lab-chip').forEach(function(x){x.classList.remove('on')});c.classList.add('on');g=c.textContent}});
  var r=$('#lbst-res',b);if(r)r.onclick=play;
  $('#lbst-go',b).onclick=async function(){this.disabled=true;b.insertAdjacentHTML('beforeend',L.spin());
   try{var j=await ai('You are a game master writing a short detective case for an English learner at level '+L.level()+'. Genre: '+g+'. Use simple, vivid English. Reply JSON ONLY: {"title":"","intro":"3 short sentences setting the scene","victim":"what happened, 1 sentence","suspects":[{"name":"","role":"","look":"one short phrase","secret":"what they hide (1 sentence, hidden from the player)","truth":"what they really did that night (hidden)"}],"culprit":index,"motive":"1 sentence","solution":"2 sentences revealing how it happened"}. Exactly 4 suspects, each with a distinct personality. One is guilty; the others have honest secrets.',' ',{max:1400,t:.9,ms:40000});
    if(!j.suspects||j.suspects.length<3||typeof j.culprit!=='number')throw new Error('bad');
    S={title:j.title,intro:j.intro,victim:j.victim,suspects:j.suspects,culprit:j.culprit,motive:j.motive,solution:j.solution,clues:[],log:[],q:0,over:false,cur:0};js(SK,S);play()}catch(e){this.disabled=false;var sp=$('.lab-spin',b);sp&&sp.remove();L.toast(L.aiErr(e))}}}
 function play(){
  b.innerHTML='<section class="lab-card lbst-top"><h3>'+esc(S.title)+'</h3><p>'+esc(S.intro)+' '+esc(S.victim)+'</p></section>'+
  '<section class="lbst-sus" id="lbst-sus">'+S.suspects.map(function(s,i){return '<button type="button" class="lbst-s'+(i===S.cur?' on':'')+'" data-i="'+i+'"><b>'+esc(s.name)+'</b><small>'+esc(s.role)+'</small></button>'}).join('')+'</section>'+
  '<section class="lab-card lbst-chat"><div class="lbst-log" id="lbst-log"></div><div class="lbst-in"><input id="lbst-q" placeholder="Ask a question in English…" autocomplete="off"><button type="button" class="lab-ic" id="lbst-m" aria-label="Speak">'+IC.mic+'</button><button type="button" class="lab-ic pri" id="lbst-s" aria-label="Send">'+IC.send+'</button></div><div class="lbst-hint" id="lbst-h"></div></section>'+
  '<section class="lab-card"><h4>Clue board</h4><div id="lbst-cl" class="lbst-cl"></div></section>'+
  '<section class="lab-card"><button type="button" class="lab-go warn" id="lbst-ac">Make an accusation</button></section>';
  var log=$('#lbst-log',b);
  function paintLog(){log.innerHTML=S.log.filter(function(m){return m.who===S.cur||m.who==null}).map(function(m){return m.me?'<div class="lbst-m me">'+esc(m.t)+(m.fix?'<small>✎ '+esc(m.fix)+'</small>':'')+'</div>':'<div class="lbst-m"><b>'+esc(S.suspects[m.who]?S.suspects[m.who].name:'')+'</b>'+esc(m.t)+'</div>'}).join('')||'<p class="lab-mut">Question '+esc(S.suspects[S.cur].name)+'. Try: “Where were you last night?”</p>';log.scrollTop=log.scrollHeight}
  function paintCl(){$('#lbst-cl',b).innerHTML=S.clues.length?S.clues.map(function(c){return '<span class="lbst-c">'+esc(c)+'</span>'}).join(''):'<p class="lab-mut">Clues you find will appear here.</p>'}
  paintLog();paintCl();
  b.querySelectorAll('.lbst-s').forEach(function(x){x.onclick=function(){S.cur=+x.dataset.i;js(SK,S);b.querySelectorAll('.lbst-s').forEach(function(y){y.classList.remove('on')});x.classList.add('on');paintLog()}});
  $('#lbst-m',b).onclick=function(){L.mic(function(t){$('#lbst-q',b).value=t},'en-US',this)};
  async function send(){var q=$('#lbst-q',b),t=q.value.trim();if(!t||busy)return;busy=true;q.value='';var sp=S.suspects[S.cur],mine={me:1,t:t,who:S.cur};S.log.push(mine);paintLog();log.insertAdjacentHTML('beforeend','<div class="lbst-m"><b>'+esc(sp.name)+'</b>'+L.spin()+'</div>');log.scrollTop=log.scrollHeight;
   var hist=S.log.filter(function(m){return m.who===S.cur}).slice(-8).map(function(m){return {role:m.me?'user':'assistant',content:m.t}});
   try{var j=await ai('You roleplay '+sp.name+' ('+sp.role+') in a detective game for an English learner (level '+L.level()+'). Case: '+S.victim+' Your secret: '+sp.secret+' What you really did: '+sp.truth+(S.suspects.indexOf(sp)===S.culprit?' YOU ARE THE CULPRIT: lie smoothly, but leave one small contradiction.':' You are innocent of the crime but protect your own secret.')+' Answer in 1-3 short simple English sentences, in character. Reveal a concrete clue only when the player asks a good, specific question. Reply JSON: {"reply":"","clue":"short clue text or empty","fix":"if the player\'s English had a mistake, a corrected version of their sentence, else empty","why":"very short reason if fix"}.',hist,{max:380,t:.8});
    mine.fix=j.fix||'';if(j.fix&&j.fix.trim().toLowerCase().replace(/[.?!]/g,'')!==t.toLowerCase().replace(/[.?!]/g,''))L.err.add({k:'phrase',t:t,fix:j.fix,why:j.why||'',src:'Detective Story'});else mine.fix='';
    S.log.push({who:S.cur,t:j.reply||'…'});if(j.clue&&S.clues.indexOf(j.clue)<0){S.clues.push(j.clue);L.buzz([15,30,15])}S.q++;js(SK,S);try{L.mark('speak')}catch(e){}paintLog();paintCl();L.say(j.reply,'en-US')}catch(e){S.log.pop();js(SK,S);paintLog();L.toast(L.aiErr(e))}finally{busy=false}}
  $('#lbst-s',b).onclick=send;$('#lbst-q',b).onkeydown=function(e){if(e.key==='Enter')send()};
  $('#lbst-ac',b).onclick=function(){b.innerHTML='<section class="lab-card"><h3>Who did it?</h3><p class="lab-mut">You asked '+S.q+' question'+(S.q===1?'':'s')+' and found '+S.clues.length+' clue'+(S.clues.length===1?'':'s')+'.</p><div class="lbst-pick">'+S.suspects.map(function(s,i){return '<button type="button" class="lab-opt" data-i="'+i+'"><b>'+esc(s.name)+'</b> · '+esc(s.role)+'</button>'}).join('')+'</div><button type="button" class="lab-go ghost" id="lbst-bk">Keep investigating</button></section>';
   $('#lbst-bk',b).onclick=play;b.querySelectorAll('.lbst-pick .lab-opt').forEach(function(o){o.onclick=function(){var ok=+o.dataset.i===S.culprit;S.over=true;js(SK,S);if(ok){try{triggerConfetti()}catch(e){}L.buzz([20,60,20,60,40])}else L.buzz([40,40,40]);
    b.innerHTML='<section class="lab-card" style="text-align:center"><h3>'+(ok?'Case solved!':'Wrong suspect')+'</h3><p>'+(ok?'Great detective work.':'The culprit was '+esc(S.suspects[S.culprit].name)+'.')+'</p><p class="lab-mut">'+esc(S.motive||'')+' '+esc(S.solution||'')+'</p><button type="button" class="lab-go" id="lbst-nw">New case</button></section>';$('#lbst-nw',b).onclick=function(){S=null;start()}}})}}
 if(S&&!S.over)play();else start()})};
/* ============ Micro Lessons: a vertical feed of 30-second lessons ============ */
var ML=[
['Say it better','Instead of “I have 20 years.”','Say: “I am 20 years old.”','In English we use “be” for age, not “have”.'],
['Confusing pair','make vs do','make = create something new (make a cake, make a mistake). do = tasks and activities (do homework, do the dishes).','Q|Which is correct?|I need to ___ my homework.|do,make|0'],
['Phrasal verb','give up','= stop trying.','“Don’t give up. You are close.”'],
['Say it better','Instead of “I am agree.”','Say: “I agree.”','“Agree” is already a verb. No “am” needed.'],
['Confusing pair','say vs tell','say + words: “She said hello.” tell + person: “She told me a secret.”','Q|Choose the correct sentence.|He ___ me the truth.|told,said|0'],
['Pronunciation','Silent letters','knife, know, write, listen, island','Do not say the first or middle letter: “nife”, “now”, “rite”, “lisen”.'],
['Say it better','Instead of “I have a headache in my head.”','Say: “I have a headache.”','Native speakers do not repeat the body part.'],
['Phrasal verb','look forward to','= wait happily for something.','“I look forward to seeing you.” After “to” use -ing.'],
['Confusing pair','few vs a few','a few = some, enough (positive). few = almost none (negative).','Q|“I have ___ friends here, so we can go out.”|a few,few|0'],
['Say it better','Instead of “I am boring.”','Say: “I am bored.”','-ed = how you feel. -ing = what causes the feeling. “The movie is boring.”'],
['Phrasal verb','run out of','= have no more.','“We ran out of milk.”'],
['Confusing pair','its vs it’s','it’s = it is. its = belongs to it.','Q|The dog wagged ___ tail.|its,it’s|0'],
['Say it better','Instead of “How do you think about it?”','Say: “What do you think about it?”','“How” asks about method. “What” asks for an opinion.'],
['Pronunciation','-ed endings','worked /t/, played /d/, wanted /ɪd/','Three sounds, one spelling. Say them out loud.'],
['Phrasal verb','turn down','= refuse (an offer) or lower (volume).','“She turned down the job.” “Please turn down the music.”'],
['Say it better','Instead of “I want to know about…”','Say: “I’d like to know about…”','“Would like” is softer and more polite than “want”.'],
['Confusing pair','affect vs effect','affect = verb (change something). effect = noun (the result).','Q|Sleep has a big ___ on mood.|effect,affect|0'],
['Phrasal verb','get along with','= have a good relationship.','“I get along with my coworkers.”'],
['Say it better','Instead of “I didn’t slept well.”','Say: “I didn’t sleep well.”','After did/didn’t use the base verb. The past is already in “did”.'],
['Confusing pair','since vs for','since + a point in time (since 2020). for + a length of time (for 3 years).','Q|I have lived here ___ five years.|for,since|0'],
['Say it better','Instead of “Open the light.”','Say: “Turn on the light.”','We open doors and boxes. We turn on lights and TVs.'],
['Phrasal verb','figure out','= find the answer, understand.','“I can’t figure out this problem.”'],
['Say it better','Instead of “I am studying since morning.”','Say: “I have been studying since morning.”','Use present perfect continuous for an action that started in the past and continues now.'],
['Pronunciation','Word stress','PHOtograph, phoTOGraphy, photoGRAPHic','Stress moves when the word changes. Clap on the loud syllable.'],
['Confusing pair','lose vs loose','lose /luːz/ = not win, misplace. loose /luːs/ = not tight.','Q|My keys are lost. I always ___ them.|lose,loose|0']];
function mlCard(m,i){var q=m[3]&&m[3].indexOf('Q|')===0?m[3].split('|'):null,ex=q?null:m[3];
 /* a quick question is "Q|title|sentence|a,b|right"; a short one has no title ("Q|sentence|a,b|right") */
 if(q&&q.length===4)q.splice(1,0,'Choose the right word.');
 var h='<article class="lbml-c" data-i="'+i+'"><div class="lbml-k">'+esc(m[0])+'</div><h2>'+esc(m[1])+'</h2><p class="lbml-b">'+esc(m[2])+'</p>';
 if(ex)h+='<p class="lbml-x">'+esc(ex)+'</p><button type="button" class="lab-ic" data-s="'+esc(m[1]+'. '+m[2]+' '+ex)+'" aria-label="Listen">'+IC.say+'</button>';
 if(q){var o=q[3].split(','),ok=+q[4],ord=[0,1];if(i%2)ord=[1,0];h+='<div class="lbml-q"><b>'+esc(q[1])+'</b><p>'+esc(q[2])+'</p>'+ord.map(function(k){return '<button type="button" class="lab-opt" data-ok="'+(k===ok?1:0)+'">'+esc(o[k])+'</button>'}).join('')+'</div>'}
 return h+'</article>'}
L.tabs.reels=function(){L.open('reels','Micro Lessons','30-second lessons. Swipe up for the next one.',function(b){
 var seen=jg('lr_ml_seen',0),order=ML.map(function(_,i){return i}),k=+seen%ML.length,items=order.slice(k).concat(order.slice(0,k)).map(function(i){return ML[i]}),viewed={},gen=false;
 b.innerHTML='<div class="lbml-feed" id="lbml-f"></div><div class="lbml-pg" id="lbml-p"></div>';var f=$('#lbml-f',b);
 function add(arr){var s=f.children.length;f.insertAdjacentHTML('beforeend',arr.map(function(m,i){return mlCard(m,s+i)}).join(''));bind()}
 function bind(){f.querySelectorAll('[data-s]:not([data-b])').forEach(function(x){x.dataset.b=1;x.onclick=function(){L.say(x.dataset.s,'en-US');L.buzz(8)}});
  f.querySelectorAll('.lbml-q:not([data-b])').forEach(function(q){q.dataset.b=1;q.querySelectorAll('.lab-opt').forEach(function(o){o.onclick=function(){if(q.dataset.done)return;q.dataset.done=1;var ok=o.dataset.ok==='1';o.classList.add(ok?'ok':'no');if(!ok){q.querySelector('[data-ok="1"]').classList.add('ok');var c=q.closest('.lbml-c'),m=items[+c.dataset.i];if(m){var p=m[3].split('|');L.err.add({k:'phrase',t:p[2].replace('___','('+q.querySelectorAll('.lab-opt')[0].textContent+'/'+q.querySelectorAll('.lab-opt')[1].textContent+')'),fix:p[2].replace('___',p[3].split(',')[+p[4]]),why:m[1]+': '+m[2],src:'Micro Lessons'})}}L.buzz(ok?10:[30,40,30])}})})}
 add(items);
 function prog(){$('#lbml-p',b).textContent=Object.keys(viewed).length+' viewed today'}
 var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&e.intersectionRatio>.6){var i=e.target.dataset.i;if(!viewed[i]){viewed[i]=1;js('lr_ml_seen',(+jg('lr_ml_seen',0))+1);prog();if(Object.keys(viewed).length===4)try{L.mark('micro');L.toast('Daily micro-lessons done ✓')}catch(x){};L.buzz(6)}
  if(+i>=f.children.length-2&&!gen)more()}})},{root:f,threshold:[.6]});
 function watch(){f.querySelectorAll('.lbml-c:not([data-w])').forEach(function(c){c.dataset.w=1;io.observe(c)})}watch();
 async function more(){gen=true;try{var j=await ai('Write 5 new micro English lessons for a '+L.LN[L.lang()]+' speaker at level '+L.level()+'. Each: a common mistake or a useful phrase. Reply JSON {"l":[{"k":"Say it better|Phrasal verb|Confusing pair","t":"title","b":"explanation, max 22 words","x":"one example sentence"}]}',' ',{max:800,t:.9});(j.l||[]).forEach(function(l){items.push([l.k||'Lesson',l.t||'',l.b||'',l.x||''])});f.insertAdjacentHTML('beforeend',(j.l||[]).map(function(l,i){return mlCard(items[items.length-j.l.length+i],items.length-j.l.length+i)}).join(''));bind();watch();gen=false}catch(e){gen=false;if(!more.t){more.t=1;f.insertAdjacentHTML('beforeend','<article class="lbml-c"><div class="lbml-k">That’s all for now</div><h2>You finished the set</h2><p class="lbml-b">Come back tomorrow for more, or connect AI for endless lessons.</p></article>')}}}
 prog();return function(){io.disconnect()}})};
/* ============ Reality Scanner: point the camera, learn the words ============ */
L.tabs.scan=function(){L.open('scan','Reality Scanner','Take a photo. Learn the English for everything in it.',function(b){
 b.innerHTML='<section class="lab-card lbsc-top"><div class="lbsc-pre" id="lbsc-pre"><svg viewBox="0 0 24 24"><path d="M9 3 7.2 5H4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3.2L15 3zm3 14a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z"/></svg><b>Photograph a room, a street, a menu, your desk</b><small>Or choose a picture from your gallery</small></div><div class="lbsc-bt"><label class="lab-go">Take a photo<input type="file" accept="image/*" capture="environment" id="lbsc-c" hidden></label><label class="lab-go ghost">Choose picture<input type="file" accept="image/*" id="lbsc-g" hidden></label></div></section><div id="lbsc-out"></div>';
 var out=$('#lbsc-out',b);
 function prep(file){return new Promise(function(ok,no){var im=new Image(),u=URL.createObjectURL(file);im.onload=function(){var m=1024,s=Math.min(1,m/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.8))};im.onerror=no;im.src=u})}
 async function run(file){if(!file)return;var url;try{url=await prep(file)}catch(e){L.toast('Could not open that picture');return}
  $('#lbsc-pre',b).outerHTML='<img class="lbsc-img" src="'+url+'" alt="Your photo">';out.innerHTML=L.spin();
  try{var j=await ai('You are an English teacher. Look at the photo. Pick the 8 most useful everyday objects or things a learner at level '+L.level()+' should know. Reply JSON ONLY: {"scene":"one short sentence describing the scene in English","items":[{"en":"word or short noun phrase","ipa":"/IPA/","tr":"translation into '+L.LN[L.lang()]+'","collo":"a common collocation","ex":"a simple example sentence about this photo"}]}',[{role:'user',content:[{type:'text',text:'Teach me the English words in this photo.'},{type:'image_url',image_url:{url:url,detail:'low'}}]}],{max:1400,t:.3,ms:45000});
   var it=(j.items||[]).filter(function(x){return x&&x.en});if(!it.length)throw new Error('none');
   var sv=(L.U().savedWords||[]);
   out.innerHTML='<p class="lbsc-sc">'+esc(j.scene||'')+'</p>'+it.map(function(x,i){var s=sv.indexOf(String(x.en).toLowerCase())>=0;return '<div class="lbsc-w"><div class="lbsc-m"><b>'+esc(x.en)+'</b><i>'+esc(x.ipa||'')+'</i><span>'+esc(x.tr||x.uz||x.ru||'')+'</span><small>'+esc(x.collo||'')+'</small><em>'+esc(x.ex||'')+'</em></div><button type="button" class="lab-ic sm" data-s="'+i+'" aria-label="Listen">'+IC.say+'</button><button type="button" class="lab-ic sm'+(s?' on':'')+'" data-v="'+i+'" aria-label="Save word">'+(s?IC.check:'+')+'</button></div>'}).join('');
   out.querySelectorAll('[data-s]').forEach(function(x){x.onclick=function(){L.say(it[+x.dataset.s].en+'. '+(it[+x.dataset.s].ex||''),'en-US')}});
   out.querySelectorAll('[data-v]').forEach(function(x){x.onclick=function(){var w=String(it[+x.dataset.v].en).toLowerCase();try{saveWord(w)}catch(e){}x.classList.add('on');x.innerHTML=IC.check;L.buzz(10);L.mark('scan')}});L.mark('scan')}catch(e){out.innerHTML='<section class="lab-card"><p class="lbth-fb no">'+esc(e&&e.message==='none'?'I could not find clear objects. Try a brighter photo.':L.aiErr(e))+'</p></section>'}}
 $('#lbsc-c',b).onchange=function(){run(this.files[0])};$('#lbsc-g',b).onchange=function(){run(this.files[0])}})};
})();

/* ============ 90-Day Path ============ */
(function(){'use strict';
var L=window.LAB,$=L.$,esc=L.esc,jg=L.jg,js=L.js,DK='lr_path_done',SKY='lr_path_start';
function dnum(){var d=new Date();return Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5)}
function start(){var s=jg(SKY,null);return s}
function day(){var s=start();return s==null?0:Math.max(1,Math.min(90,dnum()-s+1))}
function tasksFor(d){var t=['words','review','think',d%3===0?'speak':'micro'];if(d%7===0)t.push('boss');return t}
var TI={words:['Learn 3 new words','Tap each word to hear it and save it.'],review:['Review your flashcards','Open flashcards and go through the due words.'],think:['Say one thing in English','Use Think in English for any sentence from your day.'],micro:['Watch 4 micro lessons','Swipe through four 30-second lessons.'],speak:['Interview a suspect','Ask questions in Detective Story.'],boss:['Beat the weekly Boss Fight','Clear mistakes from your Error Bank.'],scan:['Bonus: scan your room','Learn 8 words from one photo.']};
function done(){return jg(DK,{})}
L.mark=function(k){var s=start();if(s==null)return;var d=day(),m=done();m[d]=m[d]||{};if(m[d][k])return;m[d][k]=1;js(DK,m);try{L.U();}catch(e){}};
L.pathDay=function(){var d=day();return d?{day:d,phase:d<=30?'Foundation':d<=60?'Fluency':'Mastery',left:tasksFor(d).filter(function(k){return !(done()[d]||{})[k]})}:null};
function words(d){var lv=d<=30?['A2','B1']:d<=60?['B1','B2']:['B2','C1'],pool=[];try{pool=Object.keys(miniLvl).filter(function(k){return lv.indexOf(miniLvl[k])>=0&&/^[a-z]+$/.test(k)}).sort()}catch(e){}
 if(pool.length<20)try{pool=Object.keys(miniUz).filter(function(k){return /^[a-z]+$/.test(k)}).sort()}catch(e){}
 var n=pool.length,out=[];for(var j=0;j<3&&n;j++)out.push(pool[((d-1)*3+j)*37%n]);return out}
function streak(){var m=done(),d=day(),s=0;for(var i=d;i>=1;i--){var t=tasksFor(i).filter(function(k){return k!=='boss'&&k!=='speak'||true});var c=Object.keys(m[i]||{}).length;if(c>=3)s++;else if(i!==d)break}return s}
L.tabs.path=function(){L.open('path','90-Day Path','One clear plan. Four small tasks a day.',function(b){
 function paint(){var s=start();
  if(s==null){b.innerHTML='<section class="lab-card lbpa-hero"><h3>Fluent in 90 days</h3><p>Three phases. Every day gives you four short tasks: words, review, speaking and a micro lesson. About 20 minutes a day.</p><div class="lbpa-ph"><div><b>Days 1–30</b><span>Foundation</span><small>Daily words, core grammar, first sentences</small></div><div><b>Days 31–60</b><span>Fluency</span><small>Longer answers, stories, listening</small></div><div><b>Days 61–90</b><span>Mastery</span><small>Exam style tasks and real conversation</small></div></div><button type="button" class="lab-go" id="lbpa-s">Start today</button></section>';$('#lbpa-s',b).onclick=function(){js(SKY,dnum());paint()};return}
  var d=day(),m=done(),tk=tasksFor(d),dn=(m[d]||{}),cnt=tk.filter(function(k){return dn[k]}).length,ph=d<=30?'Foundation':d<=60?'Fluency':'Mastery';
  var cal='';for(var i=1;i<=90;i++){var c=Object.keys(m[i]||{}).length,t=tasksFor(i).length,cl=i>d?'f':c>=t?'a':c>0?'p':(i<d?'m':'');cal+='<i class="'+cl+(i===d?' t':'')+'" title="Day '+i+'">'+i+'</i>'}
  b.innerHTML='<section class="lab-card lbpa-top"><div class="lber-ring" style="--p:'+(d/90).toFixed(3)+'"><b>'+d+'</b><small>of 90</small></div><div class="lber-tx"><h3>Day '+d+' · '+ph+'</h3><p>'+cnt+' of '+tk.length+' tasks done today · '+streak()+' day streak</p><div class="lbpa-bar"><i style="width:'+Math.round(cnt/tk.length*100)+'%"></i></div></div></section>'+
  '<section id="lbpa-t">'+tk.map(function(k){var ok=dn[k];return '<div class="lbpa-t'+(ok?' ok':'')+'" data-k="'+k+'"><span class="lbpa-ck">'+(ok?L.IC.check:'')+'</span><div class="lbpa-m"><b>'+esc(TI[k][0])+'</b><small>'+esc(TI[k][1])+'</small></div><button type="button" class="lab-go sm" data-o="'+k+'">'+(ok?'Again':'Open')+'</button></div>'}).join('')+'</section><div id="lbpa-w"></div>'+
  '<section class="lab-card"><h4>Your 90 days</h4><div class="lbpa-cal">'+cal+'</div><button type="button" class="lab-go ghost sm" id="lbpa-r">Restart plan</button></section>';
  b.querySelectorAll('[data-o]').forEach(function(x){x.onclick=function(){var k=x.dataset.o;if(k==='words'){showWords(d);return}if(k==='review'){L.mark('review');try{L.close();setTimeout(function(){window.fcOpen()},260)}catch(e){}return}
   var a={think:'think',micro:'reels',speak:'story',boss:'errors',scan:'scan'}[k];try{L.go(a)}catch(e){}}});
  $('#lbpa-r',b).onclick=function(){if(this.dataset.c){js(SKY,null);js(DK,{});paint()}else{this.dataset.c=1;this.textContent='Tap again to erase progress'}}}
 function showWords(d){var w=words(d),el=$('#lbpa-w',b);el.innerHTML='<section class="lab-card"><h4>Today’s words</h4>'+w.map(function(x,i){return '<div class="lbsc-w"><div class="lbsc-m"><b>'+esc(x)+'</b><span id="pw'+i+'">…</span></div><button type="button" class="lab-ic sm" data-s="'+esc(x)+'" aria-label="Listen">'+L.IC.say+'</button><button type="button" class="lab-ic sm" data-v="'+esc(x)+'" aria-label="Save">+</button></div>'}).join('')+'<button type="button" class="lab-go" id="pw-d">I learned them</button></section>';
  w.forEach(function(x,i){var t='',lg=L.lang();try{if(lg==='uz')t=miniUz[x]||''}catch(e){}var el2=$('#pw'+i,b);if(t)el2.textContent=t;else try{if(lg==='uz')translateToUz(x).then(function(r){el2.textContent=r&&r.main||''});else LRW.tr(x,lg).then(function(r){el2.textContent=r&&r.m||''})}catch(e){}});
  el.querySelectorAll('[data-s]').forEach(function(x){x.onclick=function(){L.say(x.dataset.s,'en-US')}});el.querySelectorAll('[data-v]').forEach(function(x){x.onclick=function(){try{saveWord(x.dataset.v)}catch(e){}x.innerHTML=L.IC.check;x.classList.add('on')}});
  $('#pw-d',b).onclick=function(){L.mark('words');L.buzz([10,30,10]);paint()};el.scrollIntoView({behavior:'smooth',block:'start'})}
 paint()})};
})();

/* ============ English Lab: one place, seven tabs ============ */
(function(){'use strict';
var L=window.LAB,D=document,$=L.$,esc=L.esc,jg=L.jg;
var HUB=null;
var TABS=[['home','Home','<path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'],
 ['think','Think','<path d="M12 3a6 6 0 0 0-4 10.5V16h8v-2.5A6 6 0 0 0 12 3zm-3 15h6v1.5a1.5 1.5 0 0 1-1.5 1.5h-3A1.5 1.5 0 0 1 9 19.5z"/>'],
 ['reels','Lessons','<path d="M13 2 4 14h6l-1 8 9-12h-6z"/>'],
 ['errors','Mistakes','<path d="M12 2 4 5v6c0 5 3.4 9.3 8 11 4.6-1.7 8-6 8-11V5zm-1 6h2v6h-2zm0 8h2v2h-2z"/>'],
 ['story','Story','<path d="M10 2a8 8 0 1 0 4.9 14.3l5.4 5.4 1.4-1.4-5.4-5.4A8 8 0 0 0 10 2zm0 2a6 6 0 1 1 0 12 6 6 0 0 1 0-12z"/>'],
 ['scan','Scan','<path d="M9 3 7.2 5H4a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3.2L15 3zm3 14a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z"/>'],
 ['path','Path','<path d="M5 3a3 3 0 0 0-1 5.8V15a4 4 0 0 0 4 4h2.2a3 3 0 1 0 0-2H8a2 2 0 0 1-2-2V8.8A3 3 0 0 0 5 3zm14 12a3 3 0 1 0 .2 6A3 3 0 0 0 19 15z"/>']];
function hubRender(id,title,sub,build){var ov=HUB.ov,b=HUB.b;try{HUB.cleanup&&HUB.cleanup()}catch(e){}HUB.cleanup=null;
 ov.className='lab lab-hub in lab-'+id;$('.lab-ti b',ov).textContent=title;$('.lab-ti small',ov).textContent=sub||'';ov.setAttribute('aria-label',title);
 var s=$('.lab-lg,.lab-ex',ov),e=D.createElement('span');e.className='lab-ex';s.replaceWith(e);
 b.innerHTML='';b.scrollTop=0;
 HUB.nav.querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x.dataset.t===id);x.setAttribute('aria-current',x.dataset.t===id?'page':'false')});
 L.curTab=id;if(({scan:1,path:1,reels:1})[id])L.langBtn();
 HUB.cleanup=build(b,ov)||null;return ov}
L._hubRender=hubRender;
function openHub(tab,o){
 if(HUB&&HUB.ov&&D.body.contains(HUB.ov)){go(tab,o);return}
 L._inhub=0;
 L.open('hub','English Lab','',function(b,ov){var nav=D.createElement('nav');nav.className='lab-nav';nav.setAttribute('aria-label','English Lab sections');
  nav.innerHTML=TABS.map(function(t){return '<button type="button" data-t="'+t[0]+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+t[2]+'</svg><span>'+t[1]+'</span></button>'}).join('');
  ov.appendChild(nav);HUB={ov:ov,b:b,nav:nav,cleanup:null};
  nav.querySelectorAll('button').forEach(function(x){x.onclick=function(){L.buzz(6);go(x.dataset.t)}});
  /* a section opened from English Lab home is one step: Back (the arrow, the phone's Back, Escape) returns to English Lab home */
  ov.__back=function(){if(L.curTab&&L.curTab!=='home'&&history.state&&history.state.labTab){try{history.back()}catch(e){}return true}return false};
  var pop=function(){if(!HUB)return;var st=history.state||{};if(st.lab&&!st.labTab&&L.curTab&&L.curTab!=='home'){L._noPush=1;go('home')}};window.addEventListener('popstate',pop);
  go(tab);return function(){window.removeEventListener('popstate',pop);try{HUB&&HUB.cleanup&&HUB.cleanup()}catch(e){}HUB=null;L.curTab=null}})}
function go(tab,o){if(!HUB)return openHub(tab,o);if(o&&o.think)L.pre={think:o.think};
 var np=L._noPush;L._noPush=0;
 if(!np){try{var st=history.state||{};if(st.lab){if(tab!=='home'){if(st.labTab)history.replaceState({lab:1,labTab:tab},'');else history.pushState({lab:1,labTab:tab},'')}else if(st.labTab){history.back();return}}}catch(e){}}L._inhub=1;try{L.tabs[tab]()}catch(e){L._inhub=0;throw e}}
['home','think','errors','story','path','reels','scan'].forEach(function(k){L.apps[k]=function(o){openHub(k,o)}});
L.apps.hub=function(o){openHub('home',o)};
/* ---------- Home: where everything connects ---------- */
function pathInfo(){try{var p=L.pathDay();return p}catch(e){return null}}
L.tabs.home=function(){L.open('home','English Lab','Everything you need to think in English.',function(b){
 var errN=0,p=pathInfo(),ph=null,u=L.U(),nm=String(u.name||'').split(' ')[0],o=L.lobj(L.lang()),dl=null;
 try{errN=L.err.active().length}catch(e){}try{dl=window.DL?DL.state():null}catch(e){}
 var hh=new Date().getHours(),gr=hh<5?'Good night':hh<12?'Good morning':hh<18?'Good afternoon':'Good evening';
 b.innerHTML='<section class="lbh-hero"><div><p class="lbh-k">English Lab</p><h2>'+esc(gr)+(nm?', '+esc(nm):'')+'</h2><p>Write in your language. Learn how English really sounds.</p></div></section>'+
 '<section class="lab-card lbh-q"><label for="lbh-t">Think in English</label><div class="lbt-box"><textarea id="lbh-t" dir="auto" rows="2" placeholder="Write anything in '+esc(o.n)+'…"></textarea><button type="button" class="lab-go lbh-go" id="lbh-go">Show me</button></div><button type="button" class="lbh-lg" id="lbh-lg"><i>'+o.f+'</i> '+esc(o.n)+' · change language</button></section>'+
 '<div class="lbh-row">'+
 '<button type="button" class="lbh-c lbh-a" data-g="path"><small>90-Day Path</small><b>'+(p?'Day '+p.day+' · '+p.phase:'Start your plan')+'</b><span>'+(p?(p.left.length?p.left.length+' task'+(p.left.length===1?'':'s')+' left today':'All tasks done today ✓'):'Four small tasks every day')+'</span></button>'+
 '<button type="button" class="lbh-c lbh-b" data-g="errors"><small>Mistakes</small><b>'+errN+' to fix</b><span>'+(errN>=4?'Boss Fight is ready':'Collected from every activity')+'</span></button>'+
 '<button type="button" class="lbh-c lbh-d" data-g="daily"><small>Daily Luna</small><b>'+(dl&&dl.last===L.today()?'Done today ✓':'Today\'s session')+'</b><span>'+(window.DL?'Adaptive practice for all 6 skills':'')+'</span></button></div>'+
 '<h4 class="lab-h">Tools</h4><div class="lbh-grid">'+
 [['think','Think in English','Natural English from your own words','💭'],['reels','Micro Lessons','30-second swipe lessons','⚡'],['errors','Error Bank & Boss Fight','Turn mistakes into XP','🛡'],['story','Detective Story','Solve cases in English','🕵'],['scan','Reality Scanner','Photo to vocabulary','📷'],['path','90-Day Path','A clear daily plan','🧭']].map(function(t){return '<button type="button" class="lbh-t" data-g="'+t[0]+'"><i>'+t[3]+'</i><span><b>'+t[1]+'</b><small>'+t[2]+'</small></span></button>'}).join('')+'</div>';
 b.querySelectorAll('[data-g]').forEach(function(x){x.onclick=function(){var g=x.dataset.g;L.buzz(6);if(g==='daily'){L.close();setTimeout(function(){try{DL.start()}catch(e){}},300)}else L.go(g)}});
 $('#lbh-go',b).onclick=function(){var v=$('#lbh-t',b).value.trim();if(v)L.go('think',{think:v});else $('#lbh-t',b).focus()};
 $('#lbh-lg',b).onclick=function(){L.langSheet()};
 return function(){}})};
})();

