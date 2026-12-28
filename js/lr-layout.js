(function(){
var LS='lr_layout',H=document.documentElement,D=document;
function get(){try{return localStorage.getItem(LS)}catch(e){return null}}
function put(v){try{localStorage.setItem(LS,v)}catch(e){}}
var mode=get()==='cards'?'cards':'bar';
var OFF=(function(){try{var a=JSON.parse(localStorage.getItem('lr_gal_off')||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}})();
function isOff(k){return OFF.indexOf(k)>-1}
function saveOff(){try{localStorage.setItem('lr_gal_off',JSON.stringify(OFF))}catch(e){}}
function apply(m){mode=m;H.classList.toggle('lr-cards',m==='cards');H.classList.toggle('lr-bar',m!=='cards');if(m==='cards'){build();adopt();poll()}else release()}
var pt=0;function poll(){var n=0;clearInterval(pt);pt=setInterval(function(){n++;adopt();if(n>50||mode!=='cards')clearInterval(pt)},400)}
var ORDER=['exams','reading','dictionary','grammar','games','ai','movies','club','mentors','wordforge','library','cards','profile'];
var MOTIF={dictionary:'a',exams:'d',grammar:'a',mentors:'b',ai:'c',games:'b',wordforge:'b',library:'b',movies:'b',club:'c',profile:'d',reading:'a',cards:'b'};
function tiles(){var T=[];try{T=HB_TILES.slice()}catch(e){}
 var by={};T.forEach(function(t){by[t.id]=t});var out=[];ORDER.forEach(function(id){if(by[id]){out.push(by[id]);delete by[id]}});Object.keys(by).forEach(function(k){out.push(by[k])});return out.filter(function(t){return !isOff(t.id)})}

/* live widgets from the Hub move into the gallery, so they work right there */
var LIVE=[
 ['coach',function(v){return v.querySelector('#lc-card')}],
 ['lookup',function(v){return kids(v).filter(function(e){return e.classList.contains('lc-solo')})[0]}],
 ['wod',function(v){var g=wg(v);return g&&g[0]}],
 ['week',function(v){var g=wg(v);return g&&g[1]}],
 ['exam',function(v){var g=wg(v);return g&&g[2]}],
 ['timer',function(v){return v.querySelector('#st-card')}],
 ['music',function(v){return v.querySelector('#mu-hub')}],
 ['tip',function(v){return kids(v).filter(function(e){return e.classList.contains('hb-card')&&/Study tip/.test(e.textContent)})[0]}]
];
var WG=null,WK=null;function wg(v){if(WG&&WG.isConnected)return WK;var g=kids(v).filter(function(e){return !e.classList.contains('lc-solo')&&e.classList.contains('grid')&&/Word of the day/.test(e.textContent)})[0];if(g){WG=g;WK=Array.prototype.slice.call(g.children)}return WK}
function kids(v){return Array.prototype.slice.call(v.children)}
function order(el){return +el.getAttribute('data-o')}
function place(tr,el){var o=order(el),cs=tr.children,i;for(i=0;i<cs.length;i++){if(order(cs[i])>o){tr.insertBefore(el,cs[i]);return}}tr.appendChild(el)}
function musicHero(){var h=D.createElement('div');h.className='lyt-mh';h.innerHTML='<div class="lyt-mv"></div><div class="lyt-eq"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="lyt-mc"><button type="button">Lo-fi</button><button type="button">Focus</button><button type="button">Chill</button><button type="button">Pop</button></div><button type="button" class="lyt-mp">Play now</button>';h.addEventListener('click',function(e){if(e.target.closest('button')){try{(D.defaultView||window).muOpen()}catch(x){}}});return h}
function adopt(){
 var v=D.getElementById('view-dashboard'),tr=D.querySelector('#lyt-hub .lyt-track');if(!v||!tr||mode!=='cards')return;
 LIVE.forEach(function(L,i){if(tr.querySelector('[data-k="'+L[0]+'"]'))return;var n=L[1](v);if(!n||n.closest('#lyt-hub'))return;if(isOff(L[0])){n.classList.add('lyt-hide');return}
  var ph=D.createComment('lyt:'+L[0]);n.parentNode.insertBefore(ph,n);
  var s=D.createElement('div');s.className='lyt-card lyt-live';s.setAttribute('data-k',L[0]);s.setAttribute('data-o',String(i));s.setAttribute('role','group');
  s.__ph=ph;s.__n=n;s.appendChild(n);if(L[0]==='music')s.appendChild(musicHero());place(tr,s)});
 var bt=D.getElementById('hb-bento');if(bt){var x=bt;while(x&&x.parentElement&&x.parentElement!==v)x=x.parentElement;if(x&&x.parentElement===v)x.classList.add('lyt-hide')}
 tr.dispatchEvent(new Event('scroll'));
}
function release(){try{window.__lytUnmountAll&&window.__lytUnmountAll()}catch(e){}
 var tr=D.querySelector('#lyt-hub .lyt-track');if(tr){Array.prototype.slice.call(tr.querySelectorAll('.lyt-live')).forEach(function(s){try{if(s.__ph&&s.__ph.parentNode)s.__ph.parentNode.replaceChild(s.__n,s.__ph);else if(s.__n.parentNode===s)s.remove()}catch(e){}s.remove()})}
 D.querySelectorAll('.lyt-hide').forEach(function(e){e.classList.remove('lyt-hide')});
}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var QA={
 dictionary:{ph:'Type an English word…',k:'dict'},
 ai:{ph:'Ask Luna anything…',k:'ai',p:function(x){return x}},
 grammar:{ph:'Type a sentence to fix…',k:'ai',p:function(x){return 'Correct this English sentence. Reply with the corrected sentence first, then one short reason. Sentence: '+x}},
 reading:{ph:'Pick a topic, e.g. space…',k:'ai',p:function(x){return 'Write a short reading text (about 80 words, B1-B2 level) about: '+x+'. Then list 3 key words with a short meaning.'}},
 exams:{ph:'Ask about IELTS or CEFR…',k:'ai',p:function(x){return 'Answer briefly (max 120 words) as an IELTS and CEFR exam coach: '+x}}
};

function cardOld(t){var m=MOTIF[t.id]||'a',live='';try{if(typeof t.live==='function')live=t.live()}catch(e){}
 var body='<s></s><s></s><s></s><s></s>';if(m==='b')body='<s></s><s></s><s></s><s></s><s></s><s></s>';if(m==='c')body='<s></s><s></s><s></s>';if(m==='d')body='<s></s><s></s><s></s><s></s><s></s>';
 var qa='';
 return '<div class="lyt-card'+(t.custom&&!inSheet?' lyt-on lyt-cust':'')+'" data-id="'+t.id+'" data-o="'+(100+(card.i=(card.i||0)+1))+'" style="--c:'+(t.c||'rgba(129,140,248,.3)')+'" role="group" aria-label="'+esc(t.title)+'">'+
 '<span class="lyt-art" onclick="'+t.go+'" style="--g:'+t.g+'">'+(t.isNew?'<span class="lyt-new">NEW</span>':'')+'<span class="lyt-ic"><i class="fa-solid '+t.icon+'" aria-hidden="true"></i></span><span class="lyt-win"><b><i></i><i></i><i></i></b><span class="lyt-body lyt-m-'+m+'">'+body+'</span></span></span>'+
 '<span class="lyt-meta" onclick="'+t.go+'"><b>'+t.title+'</b><span>'+t.desc+'</span>'+(live?'<em>'+esc(live)+'</em>':'')+'</span>'+face(t)+'</div>'}
function viewId(t){var m=/navigateTo\('([\w-]+)'\)/.exec(t.go||''),id=m&&m[1];return(id&&id!=='dashboard'&&!/^(chess|grammar|games|club|mentors)$/.test(id)&&D.getElementById('view-'+id))?id:null}
function card(t){if(inSheet)return cardOld(t);var vid=viewId(t);
 return '<div class="lyt-card lyt-on" data-o="'+(100+(card.i=(card.i||0)+1))+'" data-id="'+t.id+'"'+(vid?' data-view="'+vid+'"':'')+' style="--c:'+(t.c||'rgba(129,140,248,.3)')+'" role="group" aria-label="'+esc(t.title)+'">'+face(t,vid)+'</div>'}
var inSheet=0;
var FEAT={exams:['Listening','Reading','Writing','Speaking'],reading:['Passages','Book Maker','Moon Library'],dictionary:['Translator','Pronunciation','Save words'],grammar:['Lessons','Practice','Tests'],games:['Balloon Party','Chess','Word games'],ai:['Fix my sentence','IELTS Speaking','Homework photo'],movies:['Films & series','Subtitles','Learn words'],club:['Find a partner','Voice calls','Chats'],mentors:['Top mentors','Live lessons','Chat'],wordforge:['Paste words','AI teacher','Say it on camera'],library:['60+ books','Read aloud','14 languages'],cards:['Saved words','Quick review','Daily goal'],profile:['XP and levels','Streaks','Settings']};
function poster(t,vid){var f=(FEAT[t.id]||[]).map(function(x){return '<span>'+x+'</span>'}).join('');
 return '<div class="lyt-poster" style="--g:'+t.g+'"><div class="lyt-pa" aria-hidden="true"><i class="lyt-o1"></i><i class="lyt-o2"></i><i class="lyt-o3"></i><span class="lyt-oi"><i class="fa-solid '+t.icon+'"></i></span></div><h3>'+t.title+'</h3><p>'+t.desc+'</p><div class="lyt-pf">'+f+'</div>'+(vid?'<div class="lyt-ph"><i class="fa-solid fa-hand-pointer" aria-hidden="true"></i><span>Getting ready</span></div>':'<button type="button" class="lyt-go2" onclick="'+t.go+'">Open '+t.title+'</button>')+'</div>'}
function face(t,vid){return '<div class="lyt-face"><div class="lyt-bar"><span class="lyt-bi" style="--g:'+t.g+'"><i class="fa-solid '+t.icon+'" aria-hidden="true"></i></span><b>'+t.title+'</b>'+(vid?'<button type="button" class="lyt-fs" onclick="'+t.go+'"><i class="fa-solid fa-up-right-and-down-left-from-center" aria-hidden="true"></i><span>Full screen</span></button>':'')+'</div><div class="lyt-stage">'+poster(t,vid)+'</div></div>'}

function trRun(f){var ta=f.querySelector('textarea'),w=(ta.value||'').trim(),box=f.querySelector('.lyt-trr');if(!w){ta.focus();return}
 box.innerHTML='<p class="lyt-qw">Translating…</p>';var e=function(x){return esc(x)};
 Promise.all([translateToUz(w).catch(function(){return null}),translateToRu(w).catch(function(){return null})]).then(function(r){
  if(!r[0]&&!r[1]){box.innerHTML='<p class="lyt-qe">Could not translate. Check your internet.</p>';return}
  box.innerHTML=(r[0]?'<div class="lyt-trx"><span>🇺🇿 Uzbek</span><p>'+e(r[0].main)+'</p><button type="button" class="lyt-trs" data-a="cp" data-t="'+e(r[0].main)+'">Copy</button></div>':'')+(r[1]?'<div class="lyt-trx"><span>🇷🇺 Russian</span><p>'+e(r[1].main)+'</p><button type="button" class="lyt-trs" data-a="cp" data-t="'+e(r[1].main)+'">Copy</button></div>':'')}).catch(function(){box.innerHTML='<p class="lyt-qe">Something went wrong. Try again.</p>'})}
function qaRun(f){var id=f.getAttribute('data-q'),q=QA[id],inp=f.querySelector('input'),box=f.parentNode.querySelector('.lyt-qr'),w=(inp.value||'').trim();if(!q||!w){inp.focus();return}
 var btn=f.querySelector('button');if(f.__b)return;f.__b=1;btn.disabled=true;
 function done(h){box.innerHTML=h;f.__b=0;btn.disabled=false}
 function err(m){return '<p class="lyt-qe">'+esc(m)+'</p>'}
 box.innerHTML='<p class="lyt-qw">Working…</p>';
 if(q.k==='dict'){
  try{logLookup(w)}catch(e){}
  Promise.all([translateToUz(w).catch(function(){return null}),translateToRu(w).catch(function(){return null}),getLevel(w.toLowerCase()).catch(function(){return null})]).then(function(r){var uz=r[0],ru=r[1],lv=r[2];
   if(!uz&&!ru){done(err('Could not translate “'+w+'”. Check your internet.'));return}
   var e=function(x){return escHtml(x)};
   done('<div class="lyt-qh"><b class="lyt-qw1">'+e(w)+'</b>'+(function(){try{return levelBadge(lv)}catch(x){return ''}})()+'</div>'+(uz?'<p>🇺🇿 <b>'+e(uz.main)+'</b></p>':'')+(ru?'<p>🇷🇺 <b>'+e(ru.main)+'</b></p>':'')+
   '<div class="lyt-qb"><button type="button" data-a="say" data-w="'+e(w)+'">Listen</button><button type="button" data-a="save" data-w="'+e(w)+'">Save</button><button type="button" data-a="more" data-w="'+e(w)+'">Details</button></div>')}).catch(function(){done(err('Something went wrong. Try again.'))});
  return}
 try{if(!aiReady()){done(err('AI is not connected yet. Open the full page to set it up.'));return}}catch(e){done(err('AI is not available.'));return}
 aiCall('tutor',[{role:'user',content:q.p(w)}]).then(function(t){done(aiMdHtml(t||''))}).catch(function(e){var m='Try again in a moment.';try{m=aiErrText(e)}catch(x){}done(err(m))})}
function track(){card.i=0;return '<div class="lyt-track" tabindex="0" role="region" aria-label="Features. Swipe sideways or use the arrow keys.">'+tiles().filter(function(t){return !(inSheet&&t.custom)}).map(card).join('')+'</div><div class="lyt-prog"><i></i></div>'}
function wire(root){var tr=root.querySelector('.lyt-track'),bar=root.querySelector('.lyt-prog i');if(!tr)return;
 var spPrev,TL=!!(window.CSS&&CSS.supports&&CSS.supports('animation-timeline','view()')),scT=0,raf=0,flat=root.id==='lyt-hub',lastN=-1,lastSL=-1,rsz=1,barW='';function upd(force){raf=0;if(!scT)spPrev=window.__spPause;window.__spPause=true;clearTimeout(scT);scT=setTimeout(function(){scT=0;window.__spPause=spPrev},900);if(flat&&TL&&force!==true&&!rsz)return;var sl0=tr.scrollLeft;if(force!==true&&!rsz&&sl0===lastSL)return;lastSL=sl0;rsz=0;var cs=tr.children,r=null,cx=0;if(!flat){r=tr.getBoundingClientRect();cx=r.left+r.width/2}
  if(flat){var mc=tr.scrollLeft+tr.clientWidth/2,bi=0,bd=1e9;for(var k=0;k<cs.length;k++){var dd=Math.abs(cs[k].offsetLeft+cs[k].offsetWidth/2-mc);if(dd<bd){bd=dd;bi=k}}lastN=bi;
   if(!TL){for(var k3=Math.max(0,bi-3);k3<=Math.min(cs.length-1,bi+3);k3++){var c3=cs[k3],w3=c3.offsetWidth+12,d3=(c3.offsetLeft+c3.offsetWidth/2-mc)/w3,a3=Math.min(1.8,Math.abs(d3)),g3=d3<0?-1:1,s3=c3.style;
    if(a3<.015){s3.transform='';s3.opacity=''}
    else{var m3=Math.min(1,a3);s3.transform='perspective(1200px) translate3d('+(-g3*m3*11).toFixed(1)+'%,10px,'+(-m3*170).toFixed(0)+'px) rotateY('+(-g3*m3*26).toFixed(1)+'deg) scale('+(1-.1*m3).toFixed(3)+')';s3.opacity=(1-.28*m3).toFixed(2)}}}
   if(lastN!==bi||true){}
  }
  for(var i=0;i<cs.length&&!flat;i++){var b=cs[i].getBoundingClientRect(),dx=(b.left+b.width/2-cx)/(b.width*.8),d=Math.min(1.5,Math.abs(dx)),sg=dx<0?-1:1,st=cs[i].style;
   st.setProperty('--s',(1-.14*d).toFixed(3));st.setProperty('--o',(1-.12*Math.min(1,d)).toFixed(3));st.setProperty('--r',(-sg*Math.min(1,d)*16).toFixed(1)+'deg');st.setProperty('--y',(Math.min(1,d)*26).toFixed(1)+'px');st.setProperty('--z',String(100-Math.round(d*10)))}
  var max=tr.scrollWidth-tr.clientWidth,p=max>0?tr.scrollLeft/max:0,w=Math.max(.12,tr.clientWidth/tr.scrollWidth);if(bar){var ws=(w*100).toFixed(2)+'%';if(ws!==barW){barW=ws;bar.style.width=ws;bar.style.setProperty('--pw',w.toFixed(4))}if(!(flat&&TL))bar.style.transform='translate3d('+(p*(1/w-1)*100).toFixed(2)+'%,0,0)'}}
 function sched(){if(!raf)raf=requestAnimationFrame(upd)}
 tr.addEventListener('scroll',sched,{passive:true});addEventListener('resize',function(){rsz=1;sched()});setTimeout(function(){upd(true)},30);setTimeout(function(){upd(true)},400);
 function mid(){var r=tr.getBoundingClientRect(),cx=r.left+r.width/2,cs=tr.children,bi=0,bd=1e9;for(var i=0;i<cs.length;i++){var b=cs[i].getBoundingClientRect(),d=Math.abs(b.left+b.width/2-cx);if(d<bd){bd=d;bi=i}}return bi}
 function step(dir){var cs=tr.children,t=Math.max(0,Math.min(cs.length-1,mid()+dir));cs[t].scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'})}
 root.__step=step;
 tr.addEventListener('keydown',function(e){if(e.target&&e.target.closest&&e.target.closest('input,textarea,select,[contenteditable],.lyt-stage'))return;if(e.key==='ArrowRight'){e.preventDefault();step(1)}else if(e.key==='ArrowLeft'){e.preventDefault();step(-1)}});
 /* mouse drag (touch already swipes natively) */
 var down=false,sx=0,sl=0,moved=0;
 tr.addEventListener('pointerdown',function(e){if(e.pointerType!=='mouse'||e.button)return;if(e.target.closest&&e.target.closest('.lyt-live input,.lyt-live textarea,.lyt-live select,.lyt-live button,.lyt-live a,.lyt-live [contenteditable],.lyt-qa,.lyt-face'))return;down=true;moved=0;sx=e.clientX;sl=tr.scrollLeft});
 addEventListener('pointermove',function(e){if(!down)return;var dx=e.clientX-sx;if(Math.abs(dx)>5){moved=Math.abs(dx);tr.classList.add('drag')}if(moved)tr.scrollLeft=sl-dx});
 addEventListener('pointerup',function(){if(!down)return;down=false;if(moved){tr.classList.remove('drag')}});
 tr.addEventListener('click',function(e){if(moved){e.preventDefault();e.stopPropagation();moved=0;return}var c=e.target.closest&&e.target.closest('.lyt-card');if(!c)return;var r=tr.getBoundingClientRect(),b=c.getBoundingClientRect();if(Math.abs(b.left+b.width/2-(r.left+r.width/2))>b.width*.22){e.preventDefault();e.stopPropagation();c.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'})}},true);
}
function hubHtml(){return '<div class="lyt-h"><div><h2>Explore LunaRise</h2><p>Swipe sideways. Everything works right here.</p></div><div class="lyt-ctl"><button type="button" class="lyt-lay" aria-label="Change layout"><i class="fa-solid fa-sliders" aria-hidden="true"></i><span>Layout</span></button><button type="button" class="lyt-a" data-d="-1" aria-label="Previous"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i></button><button type="button" class="lyt-a" data-d="1" aria-label="Next"><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button></div></div><div class="lyt-chips" role="tablist" aria-label="Jump to a feature"></div>'+track()}
function build(){
 var v=D.getElementById('view-dashboard');
 if(v){var s=D.getElementById('lyt-hub');if(!s){s=D.createElement('section');s.id='lyt-hub';s.className='lc';s.setAttribute('aria-label','Features');var hero=v.querySelector(':scope > .hb-hero');if(hero)v.insertBefore(s,hero.nextSibling);else v.insertBefore(s,v.firstChild)}
  if(!s.__n||s.__n!==tiles().length){try{window.__lytUnmountAll&&window.__lytUnmountAll()}catch(e){}s.innerHTML=hubHtml();s.__n=tiles().length;wire(s);
   s.querySelectorAll('.lyt-a').forEach(function(b){b.onclick=function(){s.__step(+b.dataset.d)}});s.querySelector('.lyt-lay').onclick=function(){openPick(false)}}}
}
var sheet=null;
function openSheet(){if(!sheet){inSheet=1;try{sheet=D.createElement('div');sheet.id='lyt-sheet';sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','true');sheet.setAttribute('aria-label','All features');
  sheet.innerHTML='<div class="lyt-p"><div class="lyt-h"><div><h2>All features</h2><p>Swipe, then tap to open</p></div><div class="lyt-ctl"><button type="button" class="lyt-lay"><i class="fa-solid fa-sliders" aria-hidden="true"></i><span>Layout</span></button><button type="button" class="lyt-a" data-d="-1" aria-label="Previous"><i class="fa-solid fa-chevron-left" aria-hidden="true"></i></button><button type="button" class="lyt-a" data-d="1" aria-label="Next"><i class="fa-solid fa-chevron-right" aria-hidden="true"></i></button><button type="button" class="lyt-a lyt-x" aria-label="Close"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button></div></div>'+track()+'</div>';
  }finally{inSheet=0}D.body.appendChild(sheet);var p=sheet.querySelector('.lyt-p');wire(p);
  p.querySelectorAll('.lyt-a[data-d]').forEach(function(b){b.onclick=function(){p.__step(+b.dataset.d)}});
  p.querySelector('.lyt-x').onclick=closeSheet;p.querySelector('.lyt-lay').onclick=function(){closeSheet();openPick(false)};
  sheet.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.lyt-qa'))return;if(e.target===sheet||e.target.closest('.lyt-card'))setTimeout(closeSheet,0)});
  D.addEventListener('keydown',function(e){if(e.key==='Escape'&&sheet.classList.contains('on'))closeSheet()})}
 requestAnimationFrame(function(){sheet.classList.add('on')});setTimeout(function(){var c=sheet.querySelector('.lyt-card');if(c)c.focus({preventScroll:true})},60)}
function closeSheet(){if(sheet)sheet.classList.remove('on')}
/* the chooser */
var pick=null,before=null;
function openPick(first){
 if(!pick){pick=D.createElement('div');pick.id='lyt-pick';pick.setAttribute('role','dialog');pick.setAttribute('aria-modal','true');pick.setAttribute('aria-labelledby','lyt-pt');
  pick.innerHTML='<div class="lyt-d"><h2 id="lyt-pt">Choose how your Hub looks</h2><p>The top buttons stay in both styles. It changes right away, and you can switch any time with the Layout button.</p>'+
  '<div class="lyt-ops" role="radiogroup" aria-label="Menu style">'+
  '<button type="button" class="lyt-op" role="radio" data-m="cards"><span class="ck"><i class="fa-solid fa-check" aria-hidden="true"></i></span><span class="lyt-pv pv-c1"><s class="tb"></s><i></i><i></i><i></i></span><b>Swipe gallery</b><span>Top buttons plus a gallery of picture cards. Swipe sideways to browse every feature.</span></button>'+
  '<button type="button" class="lyt-op" role="radio" data-m="bar"><span class="ck"><i class="fa-solid fa-check" aria-hidden="true"></i></span><span class="lyt-pv pv-b1"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span><b>Classic</b><span>Top buttons with the feature grid on the Hub, as it is now.</span></button></div>'+
  '<button type="button" class="lyt-go">Use this style</button><div class="lyt-note">You can change this later from the Layout button.</div></div>';
  D.body.appendChild(pick);
  pick.querySelectorAll('.lyt-op').forEach(function(b){b.onclick=function(){apply(b.dataset.m);mark()}});
  pick.querySelector('.lyt-go').onclick=function(){put(mode);closePick()};
  pick.addEventListener('click',function(e){if(e.target===pick){put(mode);closePick()}});
  D.addEventListener('keydown',function(e){if(e.key==='Escape'&&pick.classList.contains('on')){put(mode);closePick()}})}
 mark();requestAnimationFrame(function(){pick.classList.add('on')});setTimeout(function(){var c=pick.querySelector('.lyt-op[aria-checked=true]');if(c)c.focus({preventScroll:true})},80)}
function mark(){if(!pick)return;pick.querySelectorAll('.lyt-op').forEach(function(b){b.setAttribute('aria-checked',String(b.dataset.m===mode))})}
function closePick(){if(pick)pick.classList.remove('on')}
window.lrLayout={open:function(){openPick(false)},set:function(m){apply(m);put(m)},mode:function(){return mode}};
/* first time: after sign-up and the level test, once the Hub is in front of the learner */
function busy(){try{if(H.classList.contains('lr-open-on')||H.classList.contains('o3-open'))return true;
 var m=D.querySelectorAll('[id^="modal-"]');for(var i=0;i<m.length;i++){if(!m[i].classList.contains('hidden')&&m[i].offsetParent!==null)return true}
 var dl=D.querySelectorAll('[role="dialog"][aria-modal="true"]');for(var j=0;j<dl.length;j++){var e=dl[j];if(e.id==='lyt-pick'||e.id==='lyt-sheet')continue;var cs=getComputedStyle(e),r=e.getBoundingClientRect();if(cs.display!=='none'&&cs.visibility!=='hidden'&&+cs.opacity>.5&&r.width>0&&r.height>0)return true}
 var ids=['lc-pn','lu3-intro','lr-ibs','lr-news','lr-gift','lr-recover','adm'];for(var k=0;k<ids.length;k++){var o=D.getElementById(ids[k]);if(o&&vis(o))return true}}catch(e){}return false}
function vis(e){var cs=getComputedStyle(e),r=e.getBoundingClientRect();return cs.display!=='none'&&cs.visibility!=='hidden'&&+cs.opacity>.05&&r.width>4&&r.height>4&&!e.classList.contains('hidden')}
function registered(){try{return !!(state&&state.user&&state.user.registered)}catch(e){return false}}
function hubVisible(){var v=D.getElementById('view-dashboard');return !!v&&!v.classList.contains('hidden')}
function asked(){try{return !!localStorage.getItem('lr_layout_asked')}catch(e){return false}}
function firstShow(){var v=D.getElementById('view-dashboard');if(!v||D.getElementById('lyt-first'))return;
 var f=D.createElement('section');f.id='lyt-first';f.setAttribute('aria-label','Choose your Hub style');
 f.innerHTML='<h2>How should your Hub look?</h2><p>Pick one now. You can change it any time in Profile → Settings → Home screen.</p><div class="lyt-ops">'+
  '<button type="button" class="lyt-op" data-m="cards"><span class="lyt-pv pv-c1"><s class="tb"></s><i></i><i></i><i></i></span><b>Swipe gallery</b><span>Every feature is a card you can use right there. Swipe sideways to browse.</span></button>'+
  '<button type="button" class="lyt-op" data-m="bar"><span class="lyt-pv pv-b1"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span><b>Classic</b><span>The feature grid, as it is now.</span></button></div>';
 var hero=v.querySelector(':scope > .hb-hero');if(hero)v.insertBefore(f,hero.nextSibling);else v.insertBefore(f,v.firstChild);
 f.querySelectorAll('.lyt-op').forEach(function(b){b.onclick=function(){var m=b.getAttribute('data-m');try{localStorage.setItem('lr_layout_asked','1')}catch(e){}put(m);if(m!==mode)apply(m);f.classList.add('out');setTimeout(function(){f.remove()},260)}})}
function wait(){if(get()||asked())return;var n=0,t=setInterval(function(){n++;if(get()||asked()||n>800){clearInterval(t);var f=D.getElementById('lyt-first');if(f&&(get()||asked()))f.remove();return}
 if(registered()&&hubVisible()&&!H.classList.contains('lr-open-on')){clearInterval(t);firstShow()}},900)}
function init(){apply(mode);wait();
 /* the hub can be redrawn: keep the cards in place */
 var v=D.getElementById('view-dashboard');if(v&&window.MutationObserver){new MutationObserver(function(){if(mode==='cards'&&!D.getElementById('lyt-hub'))build()}).observe(v,{childList:true})}}
if(D.getElementById('view-dashboard')||D.readyState!=='loading')init();else D.addEventListener('DOMContentLoaded',init);

D.addEventListener('submit',function(e){var f=e.target;if(f&&f.classList&&f.classList.contains('lyt-qf')){e.preventDefault();qaRun(f)}});
D.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.lyt-qb button');if(!b)return;var a=b.getAttribute('data-a'),w=b.getAttribute('data-w');try{if(a==='say')speakText(w);else if(a==='save')saveWord(w);else if(a==='more')openSavedWord(w)}catch(x){}});

/* ===== v121: every card is the real feature, ready before you get there ===== */
var origNav=null,mnt={},warmed={},act=null,hT=0,lastSc=0,warmT=0;
function trk(){return D.querySelector('#lyt-hub .lyt-track')}
function dashOn(){var v=D.getElementById('view-dashboard');return !!v&&!v.classList.contains('hidden')}
function ctr(){var tr=trk();if(!tr)return null;var r=tr.getBoundingClientRect(),cx=r.left+r.width/2,bi=null,bd=1e9;Array.prototype.forEach.call(tr.children,function(c){var b=c.getBoundingClientRect(),d=Math.abs(b.left+b.width/2-cx);if(d<bd){bd=d;bi=c}});return bi}
function navMark(){D.querySelectorAll('.nav-btn').forEach(function(b){var on=b.dataset.target==='dashboard';['bg-slate-800','text-white','border','border-slate-700'].forEach(function(k){b.classList.toggle(k,on)})})}
var lastUser=0,lastWinSc=0,selfSc=0;['touchstart','touchmove','wheel','pointerdown','keydown'].forEach(function(ev){addEventListener(ev,function(){lastUser=performance.now()},{passive:true,capture:true})});
/* a fling keeps the page moving after the finger lifts: that momentum counts as the learner's own scroll, so nothing may pull the page back while it runs */
addEventListener('scroll',function(){var t=performance.now();if(t<selfSc)return;if(t-lastUser>200&&t-lastWinSc>160)return;lastWinSc=t;lastUser=t},{passive:true});
function flinging(){return performance.now()-lastWinSc<160}
function keepPos(fn){var t0=performance.now(),tr=trk(),sl=tr?tr.scrollLeft:0,y=window.pageYOffset,sb=tr?tr.style.scrollBehavior:'';if(tr)tr.style.scrollBehavior='auto';selfSc=t0+1e6;try{fn()}finally{if(tr){tr.scrollLeft=sl;tr.style.scrollBehavior=sb}if(Math.abs(window.pageYOffset-y)>1){try{window.scrollTo({top:y,behavior:'instant'})}catch(e){window.scrollTo(0,y)}}selfSc=performance.now()+80}
 /* a feature that grabs the keyboard or scrolls the page by itself must not move the learner */
 [40,160,420,900].forEach(function(d){setTimeout(function(){if(lastUser>t0)return;var a=D.activeElement;if(a&&a!==D.body&&a.closest&&a.closest('.lyt-stage')){try{a.blur()}catch(e){}}
  if(Math.abs(window.pageYOffset-y)>2){selfSc=performance.now()+80;try{window.scrollTo({top:y,behavior:'instant'})}catch(e){window.scrollTo(0,y)}}},d)})}
function mount(c,id){var v=D.getElementById('view-'+id),st=c.querySelector('.lyt-stage');if(!v||!st)return;if(mnt[id]&&mnt[id].view===v&&v.parentNode===st)return;
 var ph=D.createComment('lyt-view:'+id);if(v.parentNode)v.parentNode.insertBefore(ph,v);st.appendChild(v);mnt[id]={card:c,view:v,ph:ph};c.classList.add('lyt-ready')}
function unmount(id){var m=mnt[id];if(!m)return;delete mnt[id];try{m.view.classList.add('hidden');if(m.ph.parentNode)m.ph.parentNode.replaceChild(m.view,m.ph)}catch(e){}m.card.classList.remove('lyt-ready')}
function unhideAll(){Object.keys(mnt).forEach(function(k){mnt[k].view.classList.remove('hidden')})}
function after(id){var d=D.getElementById('view-dashboard');if(d)d.classList.remove('hidden');unhideAll();navMark();try{window.lrNavPaint&&window.lrNavPaint('dashboard')}catch(e){}if(id!=='games'){try{lbSetView('dashboard')}catch(e){D.body.dataset.view='dashboard'}}}
var actRO=null;function watchAct(c,tr){try{if(!window.ResizeObserver)return;if(actRO)actRO.disconnect();if(!c)return;actRO=new ResizeObserver(function(){var h=Math.round(c.getBoundingClientRect().height);if(h>200)tr.style.setProperty('--ah',h+'px')});actRO.observe(c)}catch(e){}}
function setAct(c){var tr=trk();if(!tr)return;Array.prototype.forEach.call(tr.querySelectorAll('.lyt-act'),function(x){if(x!==c)x.classList.remove('lyt-act')});if(c){c.classList.add('lyt-act');c.classList.remove('lyt-far');watchAct(c,tr)}}

function qNav(id){window.__lrNavQuiet=1;try{origNav(id)}finally{window.__lrNavQuiet=0}}
function enter(c,id){if(!origNav)return;keepPos(function(){Object.keys(mnt).forEach(function(k){if(k!==id)unmount(k)});try{qNav(id)}catch(e){console.error(e)}mount(c,id);warmed[id]=1;after(id)});act=id;setAct(c)}
function leaveAll(){if(!origNav)return;keepPos(function(){try{qNav('dashboard')}catch(e){console.error(e)}after('dashboard')});act=null}
function warm(c,id){if(mnt[id]||!origNav)return;keepPos(function(){try{qNav(id);mount(c,id);warmed[id]=1;qNav('dashboard')}catch(e){console.error(e)}after('dashboard')})}
function settle(){if(mode!=='cards')return;var c=ctr();if(!c||!dashOn())return;var id=c.getAttribute('data-view');
 if(id){if(act===id&&c.classList.contains('lyt-act'))return;enter(c,id)}else{Object.keys(mnt).forEach(unmount);if(act)leaveAll();setAct(c)}}
function unmountAll(){Object.keys(mnt).forEach(unmount);act=null;var tr=trk();if(tr)Array.prototype.forEach.call(tr.querySelectorAll('.lyt-act'),function(x){x.classList.remove('lyt-act')})}
function remountAll(){unhideAll();return;var tr=trk();if(!tr)return;Array.prototype.forEach.call(tr.querySelectorAll('.lyt-card[data-view]'),function(c){var id=c.getAttribute('data-view');if(warmed[id]&&!mnt[id])mount(c,id)});unhideAll()}
function warmNext(){return;clearTimeout(warmT);if(mode!=='cards')return;
 var tr=trk();if(!tr||D.hidden||H.classList.contains('lr-open-on')||!dashOn()||performance.now()-lastSc<500||busy()){warmT=setTimeout(warmNext,1500);return}
 var cs=Array.prototype.slice.call(tr.children),m=cs.indexOf(ctr()),best=null,bd=1e9;
 cs.forEach(function(c,i){var id=c.getAttribute('data-view');if(!id||mnt[id]||id==='club')return;var d=Math.abs(i-m);if(d<bd){bd=d;best=c}});
 if(!best){warmT=setTimeout(warmNext,4000);return}
 var run=function(){try{warm(best,best.getAttribute('data-view'))}catch(e){console.error(e)}warmT=setTimeout(warmNext,500)};
 if(window.requestIdleCallback)requestIdleCallback(run,{timeout:2500});else run()}
function chipsRefresh(){var tr=trk(),box=D.querySelector('#lyt-hub .lyt-chips');if(!tr||!box)return;
 var NM={coach:'Today',lookup:'Quick lookup',wod:'Word of the day',week:'This week',exam:'Exam countdown',timer:'Study timer',music:'Music',tip:'Study tip'},cs=Array.prototype.slice.call(tr.children),sig=cs.map(function(c){return c.getAttribute('data-k')||c.getAttribute('data-id')||''}).join();
 if(box.__sig===sig)return;box.__sig=sig;box.innerHTML='';
 cs.forEach(function(c){var k=c.getAttribute('data-k'),nm=k?NM[k]:(c.getAttribute('aria-label')||'');if(!nm)return;var b=D.createElement('button');b.type='button';b.className='lyt-chip';b.setAttribute('role','tab');b.textContent=nm;b.__c=c;box.appendChild(b)})}
function chipsOn(){var box=D.querySelector('#lyt-hub .lyt-chips');if(!box)return;var c=ctr(),on=null;Array.prototype.forEach.call(box.children,function(b){var a=b.__c===c;b.classList.toggle('on',a);b.setAttribute('aria-selected',String(a));if(a)on=b});
 if(on){var l=on.offsetLeft-(box.clientWidth-on.offsetWidth)/2;box.scrollTo?box.scrollTo({left:l,behavior:'smooth'}):box.scrollLeft=l}}
function hookTrack(){var tr=trk();if(!tr||tr.__h)return;tr.__h=1;
 var hubEl=D.getElementById('lyt-hub')||tr.parentNode,scOn=false,touching=false,idleH=0;
 function calm(on){scOn=on}try{(hubEl||tr).classList.remove('lyt-sc')}catch(e){}var lastX=tr.scrollLeft;
 function later(){if(idleH){try{(window.cancelIdleCallback||clearTimeout)(idleH)}catch(e){}idleH=0}
  var run=function(){idleH=0;if(touching||performance.now()-lastSc<90||flinging()){hT=setTimeout(later,90);return}calm(false);settle();chipsOn()};
  idleH=setTimeout(run,0)}
 var SE='onscrollend' in window;function quick(){clearTimeout(hT);requestAnimationFrame(function(){if(touching)return;calm(false);try{var c=ctr();if(c&&!c.getAttribute('data-view'))setAct(c)}catch(e){}chipsOn();requestAnimationFrame(function(){setTimeout(later,0)})})}
 tr.addEventListener('touchstart',function(){touching=true;clearTimeout(hT);if(idleH){try{(window.cancelIdleCallback||clearTimeout)(idleH)}catch(e){}idleH=0}},{passive:true});
 ['touchend','touchcancel'].forEach(function(n){tr.addEventListener(n,function(){touching=false;clearTimeout(hT);hT=setTimeout(later,SE?700:200)},{passive:true})});tr.addEventListener('scrollend',function(){if(touching)return;quick()},{passive:true});
 tr.addEventListener('scroll',function(){var x=tr.scrollLeft;if(x===lastX)return;lastX=x;lastSc=performance.now();calm(true);if(touching)return;clearTimeout(hT);hT=setTimeout(function(){calm(false);later()},SE?700:180)},{passive:true});chipsRefresh();setTimeout(chipsOn,300);clearTimeout(warmT);warmT=setTimeout(warmNext,3500)}
function installNav(){if(origNav||typeof window.navigateTo!=='function')return;origNav=window.navigateTo;
 window.navigateTo=function(id){if(id!=='dashboard'&&mnt[id])unmount(id);if(id!=='dashboard'){act=null;setAct(null)}
  var r=origNav.apply(this,arguments);if(id==='dashboard'&&mode==='cards'){remountAll();clearTimeout(hT);hT=setTimeout(function w(){if(flinging()){hT=setTimeout(w,90);return}settle();chipsOn()},200)}return r}}
window.__lytUnmountAll=unmountAll;
/* settings: choose how the Hub looks */
function setHtml(){var T=tiles0(),L=[['coach','Today','fa-wand-magic-sparkles','linear-gradient(135deg,#8b5cf6,#6366f1)'],['lookup','Quick lookup','fa-bolt','linear-gradient(135deg,#f59e0b,#ef4444)'],['wod','Word of the day','fa-sun','linear-gradient(135deg,#fbbf24,#f97316)'],['week','This week','fa-calendar-week','linear-gradient(135deg,#38bdf8,#6366f1)'],['timer','Study timer','fa-stopwatch','linear-gradient(135deg,#34d399,#0ea5e9)'],['music','Music','fa-music','linear-gradient(135deg,#ec4899,#8b5cf6)'],['tip','Study tip','fa-lightbulb','linear-gradient(135deg,#facc15,#f59e0b)']],items=L.slice();
 T.forEach(function(t){items.push([t.id,t.title,t.icon,t.g])});
 var tile=function(x){return '<button type="button" class="lyt-ft" data-f="'+x[0]+'" aria-pressed="true"><span class="lyt-fi" style="--g:'+x[3]+'"><i class="fa-solid '+x[2]+'" aria-hidden="true"></i></span><b>'+esc(x[1])+'</b><span class="lyt-sw" aria-hidden="true"></span></button>'};
 return '<div class="lyt-sh"><div class="lyt-st">Home screen</div><p>Choose how your Hub looks and which features you see.</p></div>'+
 '<div class="lyt-sl">Style</div><div class="lyt-sops" role="radiogroup" aria-label="Hub style">'+
 '<button type="button" class="lyt-sop" role="radio" data-lm="cards"><span class="ck"><i class="fa-solid fa-check" aria-hidden="true"></i></span><span class="lyt-sp lyt-sp-g"><span class="lyt-spc"><i></i><i></i><i></i><i></i></span><span class="lyt-spk l"><u></u><u></u></span><span class="lyt-spk m"><u></u><u></u><u></u></span><span class="lyt-spk r"><u></u><u></u></span></span><b>Swipe gallery</b><small>Every feature is a big card you use right there. Swipe sideways.</small></button>'+
 '<button type="button" class="lyt-sop" role="radio" data-lm="bar"><span class="ck"><i class="fa-solid fa-check" aria-hidden="true"></i></span><span class="lyt-sp lyt-sp-c"><span class="lyt-spb"></span><span class="lyt-spg"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span></span><b>Classic</b><small>A clean grid of features. Tap one to open it.</small></button></div>'+
 '<div class="lyt-sl">Features in the gallery <button type="button" class="lyt-rs" data-reset="1">Show all</button></div><div class="lyt-sfg" id="lyt-tg">'+items.map(tile).join('')+'</div>'}
function tiles0(){var T=[];try{T=HB_TILES.slice()}catch(e){}return T}
function setSync(c){c.querySelectorAll('[data-lm]').forEach(function(b){var on=b.getAttribute('data-lm')===mode;b.setAttribute('aria-checked',String(on));b.classList.toggle('on',on)});c.querySelectorAll('[data-f]').forEach(function(b){var on=!isOff(b.getAttribute('data-f'));b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))});var g=c.querySelector('.lyt-sfg');if(g)g.classList.toggle('dim',mode!=='cards')}
function refresh(){unmountAll();release();var s=D.getElementById('lyt-hub');if(s)s.__n=0;if(mode==='cards'){build();adopt();poll();warmed={};clearTimeout(warmT);warmT=setTimeout(warmNext,2500)}}
function injectSet(){var p=D.querySelector('.pf-panel[data-panel="settings"]');if(!p)return;var c=D.getElementById('lyt-set');
 if(!c){c=D.createElement('div');c.className='pf-card';c.id='lyt-set';c.innerHTML=setHtml();p.insertBefore(c,p.firstChild);
  c.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button');if(!b)return;var lm=b.getAttribute('data-lm'),f=b.getAttribute('data-f');if(b.getAttribute('data-reset')){OFF.length=0;saveOff();if(mode==='cards')refresh();setSync(c);return}
   if(lm){if(lm!==mode){apply(lm);put(lm);try{localStorage.setItem('lr_layout_asked','1')}catch(x){}}}
   else if(f){var i=OFF.indexOf(f);if(i>-1)OFF.splice(i,1);else OFF.push(f);saveOff();if(mode==='cards')refresh()}
   setSync(c)})}
 var sg=mode+'|'+OFF.join(',');if(c.__sg!==sg){c.__sg=sg;setSync(c)}}
window.__lytRefresh=refresh;
setInterval(function(){injectSet();if(mode!=='cards')return;installNav();hookTrack();chipsRefresh()},700);
D.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.lyt-chip');if(!b||!b.__c)return;e.preventDefault();b.__c.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'})});

D.addEventListener('submit',function(e){var f=e.target;if(f&&f.classList&&f.classList.contains('lyt-tr')){e.preventDefault();trRun(f)}});
D.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.lyt-tr button[data-a]');if(!b)return;var f=b.closest('form'),ta=f.querySelector('textarea'),a=b.getAttribute('data-a');
 try{if(a==='say')speakText(ta.value);else if(a==='clear'){ta.value='';f.querySelector('.lyt-trr').innerHTML='';ta.focus()}else if(a==='cp'){var t=b.getAttribute('data-t');if(navigator.clipboard)navigator.clipboard.writeText(t);b.textContent='Copied';setTimeout(function(){b.textContent='Copy'},1200)}}catch(x){}});
})();
;(function(){function g(){var e=document.getElementById('hb-greet');if(!e)return;var h=new Date().getHours(),t=h<5?'Good night':h<12?'Good morning':h<18?'Good afternoon':'Good evening';if(e.textContent!==t)e.textContent=t}g();setInterval(g,30000);document.addEventListener('visibilitychange',g)})();
;try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
