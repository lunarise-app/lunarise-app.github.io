/* ===== LunaRise Boost: shared helpers (v143) ===== */
(function(){'use strict';
var D=document,W=window;
var B=W.LRB=W.LRB||{};
B.$=function(s,r){return (r||D).querySelector(s)};
B.$$=function(s,r){return Array.prototype.slice.call((r||D).querySelectorAll(s))};
B.esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
B.jget=function(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}};
B.jset=function(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
B.toast=function(m){try{showToast(m)}catch(e){}};
B.aiOn=function(){try{return !!aiKey()}catch(e){return false}};
B.user=function(){try{return state.user||{}}catch(e){return{}}};
B.save=function(){try{pfSave()}catch(e){}};
B.level=function(){try{return (W.LAB&&LAB.level&&LAB.level())||'B1'}catch(e){return 'B1'}};
B.langCode=function(){try{return (W.LRW&&LRW.lang&&LRW.lang())||'uz'}catch(e){return 'uz'}};
B.langName=function(c){try{var l=trL(c||B.langCode());return{n:l.n||c,f:l.f||'',rtl:!!l.rtl}}catch(e){return{n:c||'Uzbek',f:'',rtl:false}}};
/* one place to ask the AI for JSON: retries once, repairs loose JSON */
B.ai=async function(sys,user,o){
  o=o||{};
  if(!B.aiOn())throw new Error('noai');
  var last=null;
  for(var i=0;i<2;i++){
    try{
      var r=await LAB.ai(sys,user,{t:o.t==null?.6:o.t,max:o.max||1600,ms:o.ms||45000,json:o.json!==false});
      if(o.check&&!o.check(r))throw new Error('shape');
      return r
    }catch(e){last=e;if(e&&(e.message==='limit'||e.message==='noai'))break}
  }
  throw last||new Error('ai')
};
B.aiErr=function(e){try{return LAB.aiErr(e)}catch(x){return 'The AI did not answer. Check your internet and try again.'}};
/* words: normalise for comparison */
B.norm=function(s){return String(s||'').toLowerCase().replace(/[’‘`]/g,"'").replace(/[^a-z0-9' ]+/g,' ').replace(/\s+/g,' ').trim()};
B.shuffle=function(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a};
B.pick=function(a){return a[Math.floor(Math.random()*a.length)]};
/* speech synthesis with sentence callbacks */
var VO=[];function loadV(){try{VO=speechSynthesis.getVoices()||[]}catch(e){}}
try{loadV();speechSynthesis.addEventListener('voiceschanged',loadV)}catch(e){}
B.voices=function(acc){var re=acc==='UK'?/^en[-_]GB/i:acc==='AU'?/^en[-_]AU/i:/^en[-_]US/i;var v=VO.filter(function(x){return re.test(x.lang)});if(!v.length)v=VO.filter(function(x){return /^en/i.test(x.lang)});return v};
B.speak=function(text,o,done){
  o=o||{};
  if(!('speechSynthesis' in W)){done&&done(false);return null}
  try{speechSynthesis.cancel()}catch(e){}
  var u=new SpeechSynthesisUtterance(text),vs=B.voices(o.acc||'US'),vi=o.voice||0;
  u.lang=(o.acc==='UK'?'en-GB':'en-US');
  if(vs.length)u.voice=vs[Math.min(vi,vs.length-1)];
  u.rate=o.rate||1;u.pitch=o.pitch||1;
  var fin=false,f=function(ok){if(fin)return;fin=true;clearTimeout(wd);done&&done(ok)};
  /* some Android voices never fire onend: a watchdog frees the player */
  var wd=setTimeout(function(){f(true)},Math.max(4000,text.length*(o.rate&&o.rate<.9?140:95)+2500));
  u.onend=function(){f(true)};u.onerror=function(e){f(false)};
  setTimeout(function(){try{speechSynthesis.speak(u)}catch(e){f(false)}},60);
  return u
};
B.stopSpeak=function(){try{speechSynthesis.cancel()}catch(e){}};
/* speech recognition wrapper: one phrase, with interim text */
B.listen=function(o,cb){
  var SR=W.SpeechRecognition||W.webkitSpeechRecognition;
  if(!SR){cb({err:'unsupported'});return null}
  var r;try{r=new SR()}catch(e){cb({err:'unsupported'});return null}
  r.lang=o.lang||'en-US';r.interimResults=true;r.continuous=false;r.maxAlternatives=3;
  var fin=false,txt='',conf=0,dn=function(x){if(fin)return;fin=true;cb(x)};
  r.onresult=function(e){var s='';for(var i=e.resultIndex;i<e.results.length;i++){var a=e.results[i][0];s+=a.transcript+' ';conf=a.confidence||conf;if(e.results[i].isFinal)txt=(txt+' '+a.transcript).trim()}if(!txt)cb({interim:s.trim()},true);};
  r.onerror=function(e){dn({err:e&&e.error||'error',text:txt})};
  r.onend=function(){dn({text:txt,conf:conf})};
  try{r.start()}catch(e){dn({err:'start'})}
  return r
};
/* compare what was said with the target sentence: per-word hits + score 0-100 */
B.compare=function(target,said){
  var T=B.norm(target).split(' ').filter(Boolean),S=B.norm(said).split(' ').filter(Boolean);
  var n=T.length,m=S.length,dp=[],i,j;
  for(i=0;i<=n;i++){dp[i]=[];for(j=0;j<=m;j++)dp[i][j]=0}
  var same=function(a,b){if(a===b)return true;if(a.length>3&&b.length>3&&Math.abs(a.length-b.length)<=1){var d=0,k;for(k=0;k<Math.min(a.length,b.length);k++)if(a[k]!==b[k])d++;return d<=1&&a.length>4}return false};
  for(i=1;i<=n;i++)for(j=1;j<=m;j++)dp[i][j]=same(T[i-1],S[j-1])?dp[i-1][j-1]+1:Math.max(dp[i-1][j],dp[i][j-1]);
  var hit=new Array(n).fill(false);i=n;j=m;
  while(i>0&&j>0){if(same(T[i-1],S[j-1])){hit[i-1]=true;i--;j--}else if(dp[i-1][j]>=dp[i][j-1])i--;else j--}
  var ok=hit.filter(Boolean).length,extra=Math.max(0,m-ok);
  var score=n?Math.max(0,Math.round(ok/n*100-Math.min(15,extra*3))):0;
  return{words:T,hit:hit,score:score,said:S.join(' ')}
};
/* the dictionary's Uzbek (or learner-language) meaning for a word, sync from cache */
B.hit=function(w,code){try{var h=LRW.hit(w,code||'uz');return h&&h.m?String(h.m):''}catch(e){return ''}};
B.tr=function(w,code){try{return LRW.tr(w,code||'uz').then(function(r){return r&&r.m?String(r.m):''},function(){return ''})}catch(e){return Promise.resolve('')}};
B.savedWords=function(){var u=B.user();return (u.savedWords||[]).filter(function(w){return typeof w==='string'&&w.trim()})};
B.saveWord=function(w){var u=B.user();u.savedWords=u.savedWords||[];if(u.savedWords.some(function(x){return String(x).toLowerCase()===String(w).toLowerCase()}))return false;u.savedWords.push(w);B.save();try{updateHeaderUI()}catch(e){}return true};
B.hasWord=function(w){return B.savedWords().some(function(x){return x.toLowerCase()===String(w).toLowerCase()})};
/* lightweight JSON extraction from a text reply */
B.parse=function(t){try{return JSON.parse(t)}catch(e){var a=t.indexOf('{'),b=t.lastIndexOf('}');if(a>=0&&b>a){try{return JSON.parse(t.slice(a,b+1))}catch(x){}}}return null};
/* an English-only icon set (no emoji dependence on the device font) */
B.IC={play:'<svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>',pause:'<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>',mic:'<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',vol:'<svg viewBox="0 0 24 24"><path d="M4 9.5v5h4l5 4v-13l-5 4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',redo:'<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v5h-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',prev:'<svg viewBox="0 0 24 24"><path d="M7 5v14M19 5.5v13L9 12z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',next:'<svg viewBox="0 0 24 24"><path d="M17 5v14M5 5.5v13L15 12z" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>',check:'<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',x:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',spark:'<svg viewBox="0 0 24 24"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM18.5 16l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" fill="currentColor"/></svg>',star:'<svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z" fill="currentColor"/></svg>',book:'<svg viewBox="0 0 24 24"><path d="M5 4.5h10a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h10" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',pen:'<svg viewBox="0 0 24 24"><path d="M4 20l1-4L16.5 4.5a2 2 0 0 1 3 3L8 19z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',back:'<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'};
/* views: run a mount function the first time a view opens (and again if it is wiped) */
var mounts={};
B.onView=function(id,fn){mounts[id]=fn;try{if(D.body.getAttribute('data-view')===id)setTimeout(function(){fn(true)},0)}catch(e){}};
function chk(){var v=D.body.getAttribute('data-view');if(v&&mounts[v]){try{mounts[v](false)}catch(e){console.error('LRB mount '+v,e)}}}
try{new MutationObserver(chk).observe(D.body,{attributes:true,attributeFilter:['data-view']})}catch(e){}
})();

/* ===== Audio Engine: AI scenario generator, sentence player, speaking check ===== */
(function(){'use strict';
var B=LRB,$=B.$,$$=B.$$,esc=B.esc,IC=B.IC;
var HK='lrb_scn',PK='lrb_au_pref';
var TOPICS=['Booking a hotel room','A job interview','A doctor’s appointment','Lecture: climate change','Podcast: how sleep works','Airport check-in','Renting a flat','A museum tour','Ordering at a restaurant','Calling customer service','Planning a trip abroad','Talk: how black holes form','University open day','Buying a phone','A study group meeting','Volunteering abroad'];
var KINDS={conversation:'Conversation',monologue:'Monologue',lecture:'Lecture'};
var LVS=['A2','B1','B2','C1'];
var A={scn:null,i:-1,play:false,tok:0,sel:{},graded:false,sc:{},showT:false,busy:false,gen:{topic:'',lv:'',kind:'conversation',len:'std'}};
var P=Object.assign({acc:'US',rate:1},B.jget(PK,{}));
function savePref(){B.jset(PK,P)}
function hist(){return B.jget(HK,[])}
function pushHist(s){var h=hist().filter(function(x){return x.id!==s.id});h.unshift(s);B.jset(HK,h.slice(0,12))}
function splitLines(t){return String(t||'').replace(/\s+/g,' ').replace(/([.?!])\s+(?=[A-Z“"'‘(])/g,'$1\u0001').split('\u0001').map(function(x){return x.trim()}).filter(Boolean)}
function builtins(){try{return listeningScenarios.map(function(s,i){return{id:'b'+i,builtin:1,title:s.title,desc:s.desc,level:['B1','B2','B2','C1'][i]||'B2',kind:i===0?'conversation':i===3?'lecture':'monologue',speakers:['Speaker'],lines:splitLines(s.text).map(function(t){return{s:0,t:t}}),qs:s.questions.map(function(q){return{q:q.q,o:q.opts.slice(),a:q.ans,why:''}}),vocab:[]}})}catch(e){return[]}}
function valid(r){if(!r||!Array.isArray(r.lines)||r.lines.length<4||!Array.isArray(r.questions)||r.questions.length<3)return false;return r.questions.every(function(q){return q&&q.q&&Array.isArray(q.o)&&q.o.length>=3&&typeof q.a==='number'&&q.a>=0&&q.a<q.o.length})&&r.lines.every(function(l){return l&&String(l.t||'').trim()})}
function norm(r,g){var sp=(Array.isArray(r.speakers)&&r.speakers.length?r.speakers:['Speaker']).map(String).slice(0,3);
  return{id:'g'+Date.now(),ts:Date.now(),title:String(r.title||g.topic||'Listening').slice(0,80),desc:String(r.desc||'').slice(0,200),level:g.lv,kind:g.kind,topic:g.topic,speakers:sp,
   lines:r.lines.slice(0,26).map(function(l){var s=Number(l.s);return{s:isFinite(s)&&s>=0&&s<sp.length?s:0,t:String(l.t).trim()}}),
   qs:r.questions.slice(0,8).map(function(q){return{q:String(q.q),o:q.o.slice(0,4).map(String),a:q.a,why:String(q.why||'')}}),
   vocab:(r.vocab||[]).slice(0,8).filter(function(v){return v&&v.w}).map(function(v){return{w:String(v.w),m:String(v.m||'')}})}}
function root(){return $('#lrb-au-root')}
/* ---------- shell ---------- */
function shell(){
  var r=root();if(!r)return;
  var lv=B.level();if(LVS.indexOf(lv)<0)lv=/^C/.test(lv)?'C1':/^A/.test(lv)?'A2':'B1';
  if(!A.gen.lv)A.gen.lv=lv;
  r.innerHTML='<div class="lrb lrb-au">'+
  '<header class="lrb-hd"><div><h2>Audio Engine</h2><p>Unlimited listening practice. Choose any topic and Luna writes the script, reads it aloud, asks questions and checks how you speak.</p></div>'+
  '<div class="lrb-set"><label>Accent<select id="lrb-acc"><option value="US">US</option><option value="UK">UK</option></select></label><label>Speed<select id="lrb-rate"><option value=".75">0.75×</option><option value=".9">0.9×</option><option value="1">1×</option><option value="1.15">1.15×</option><option value="1.3">1.3×</option></select></label></div></header>'+
  '<section class="lrb-card lrb-gen" aria-label="Create a scenario"><div class="lrb-ct">'+IC.spark+'<b>Create your own scenario</b></div>'+
  '<label class="lrb-in"><span>Topic</span><input id="lrb-topic" type="text" maxlength="80" placeholder="Anything: ordering food, a job interview, black holes…" autocomplete="off"></label>'+
  '<div class="lrb-chips" id="lrb-tchips"></div>'+
  '<div class="lrb-row"><div class="lrb-sg" role="group" aria-label="Level" id="lrb-lv"></div><div class="lrb-sg" role="group" aria-label="Format" id="lrb-kd"></div></div>'+
  '<div class="lrb-row"><div class="lrb-sg" role="group" aria-label="Length" id="lrb-ln"><button type="button" data-v="short">Short · 1 min</button><button type="button" data-v="std">Standard · 2 min</button></div></div>'+
  '<button type="button" class="lrb-go" id="lrb-gen">'+IC.spark+' Generate scenario</button><p class="lrb-msg" id="lrb-gmsg" role="status"></p></section>'+
  '<section class="lrb-card" aria-label="Ready-made scenarios"><div class="lrb-ct"><b>Ready-made and recent</b></div><div class="lrb-sc" id="lrb-sc"></div></section>'+
  '<div id="lrb-au-play"></div></div>';
  $('#lrb-acc').value=P.acc;$('#lrb-rate').value=String(P.rate);
  $('#lrb-acc').onchange=function(){P.acc=this.value;savePref();if(A.play)restart()};
  $('#lrb-rate').onchange=function(){P.rate=parseFloat(this.value)||1;savePref();if(A.play)restart()};
  var tc=$('#lrb-tchips');tc.innerHTML=B.shuffle(TOPICS).slice(0,6).map(function(t){return '<button type="button" data-t="'+esc(t)+'">'+esc(t)+'</button>'}).join('')+'<button type="button" class="alt" data-t="*">Surprise me</button>';
  tc.onclick=function(e){var b=e.target.closest('button');if(!b)return;var t=b.dataset.t;if(t==='*')t=B.pick(TOPICS);$('#lrb-topic').value=t;A.gen.topic=t};
  $('#lrb-topic').oninput=function(){A.gen.topic=this.value};
  function seg(id,items,key){var el=$(id);el.innerHTML=items.map(function(x){return '<button type="button" data-v="'+x[0]+'" class="'+(A.gen[key]===x[0]?'on':'')+'">'+x[1]+'</button>'}).join('');el.onclick=function(e){var b=e.target.closest('button');if(!b)return;A.gen[key]=b.dataset.v;$$('button',el).forEach(function(x){x.classList.toggle('on',x===b)})}}
  seg('#lrb-lv',LVS.map(function(x){return[x,x]}),'lv');
  seg('#lrb-kd',Object.keys(KINDS).map(function(k){return[k,KINDS[k]]}),'kind');
  var ln=$('#lrb-ln');$$('button',ln).forEach(function(b){b.classList.toggle('on',b.dataset.v===A.gen.len)});ln.onclick=function(e){var b=e.target.closest('button');if(!b)return;A.gen.len=b.dataset.v;$$('button',ln).forEach(function(x){x.classList.toggle('on',x===b)})};
  $('#lrb-gen').onclick=generate;
  paintList();
  if(A.scn)paintPlayer();
}
function paintList(){
  var el=$('#lrb-sc');if(!el)return;var all=builtins().concat([]),h=hist();
  var cards=h.concat(all).map(function(s){return '<button type="button" class="lrb-scc'+(A.scn&&A.scn.id===s.id?' on':'')+'" data-id="'+esc(s.id)+'"><span class="lrb-tag">'+esc(s.level||'')+'</span><b>'+esc(s.title)+'</b><small>'+esc(KINDS[s.kind]||'Listening')+' · '+s.lines.length+' sentences'+(s.builtin?'':' · yours')+'</small></button>'}).join('');
  el.innerHTML=cards||'<p class="lrb-mut">Nothing here yet.</p>';
  el.onclick=function(e){var b=e.target.closest('.lrb-scc');if(!b)return;var s=hist().concat(builtins()).filter(function(x){return x.id===b.dataset.id})[0];if(s){load(s,true)}}
}
/* ---------- generate ---------- */
async function generate(){
  if(A.busy)return;
  var g=A.gen,topic=String(g.topic||'').trim();if(!topic){topic=B.pick(TOPICS);$('#lrb-topic').value=topic;g.topic=topic}
  var msg=$('#lrb-gmsg'),btn=$('#lrb-gen');
  if(!B.aiOn()){msg.className='lrb-msg err';msg.textContent='AI is not connected yet. Open AI Tutor once to connect it, or pick a ready-made scenario below.';return}
  A.busy=true;btn.disabled=true;msg.className='lrb-msg';var steps=['Writing the script…','Adding questions…','Choosing key words…'],si=0;msg.textContent=steps[0];var iv=setInterval(function(){si=(si+1)%steps.length;msg.textContent=steps[si]},3500);
  var n=g.len==='short'?8:14,two=g.kind==='conversation';
  var sys='You write English listening-practice scripts for learners. Reply with JSON only, no other text:\n{"title":"short title","desc":"one sentence: who is speaking and where","speakers":["Name1"'+(two?',"Name2"':'')+'],"lines":[{"s":0,"t":"one sentence spoken"}],"questions":[{"q":"question","o":["A","B","C"],"a":0,"why":"why this is right, max 14 words"}],"vocab":[{"w":"useful word or phrase from the script","m":"simple English meaning, max 8 words"}]}\nRules: level '+g.lv+' (CEFR). Format: '+g.kind+(two?' between two speakers with natural turns, first names, realistic details':g.kind==='lecture'?' by one academic speaker with a clear structure':' by one speaker')+'. Exactly '+n+' lines; every line is ONE sentence of at most 22 words; "s" is the speaker index. Include concrete details (numbers, names, times, prices) so questions can test them. 5 questions: mix detail, number, gist and inference; exactly 3 options each; vary where the right answer sits ("a" is its index); wrong options must be plausible; never use "all of the above". 5 vocab items that appear in the script.';
  try{
    var r=await B.ai(sys,'Topic: '+topic.replace(/[\r\n]+/g,' '),{t:.8,max:2400,ms:55000,check:valid});
    var s=norm(r,g);pushHist(s);load(s,true);paintList();msg.textContent='';
  }catch(e){msg.className='lrb-msg err';msg.textContent=B.aiErr(e)}
  clearInterval(iv);A.busy=false;btn.disabled=false
}
/* ---------- player ---------- */
function load(s,scroll){
  stop();A.scn=s;A.i=-1;A.sel={};A.graded=false;A.sc={};A.showT=false;paintList();paintPlayer();
  if(scroll){var p=$('#lrb-au-play');if(p)p.scrollIntoView({behavior:'smooth',block:'start'})}
}
function paintPlayer(){
  var el=$('#lrb-au-play');if(!el||!A.scn)return;var s=A.scn;
  var tags='<span class="lrb-tag">'+esc(s.level||'')+'</span><span class="lrb-tag">'+esc(KINDS[s.kind]||'Listening')+'</span>'+(s.speakers.length>1?'<span class="lrb-tag">'+s.speakers.length+' speakers</span>':'');
  el.innerHTML='<article class="lrb-card lrb-pl" aria-label="Player"><div class="lrb-tags">'+tags+'</div><h3>'+esc(s.title)+'</h3><p class="lrb-mut">'+esc(s.desc)+'</p>'+
  '<div class="lrb-eq" id="lrb-eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><p class="lrb-now" id="lrb-now" aria-live="polite">Press play and listen. Questions are below.</p>'+
  '<div class="lrb-ctl"><button type="button" class="lrb-ib" data-a="prev" aria-label="Previous sentence">'+IC.prev+'</button><button type="button" class="lrb-bt" data-a="play" id="lrb-play" aria-label="Play">'+IC.play+'</button><button type="button" class="lrb-ib" data-a="next" aria-label="Next sentence">'+IC.next+'</button><button type="button" class="lrb-ib" data-a="again" aria-label="Repeat sentence">'+IC.redo+'</button></div>'+
  '<div class="lrb-prog" id="lrb-prog" role="progressbar" aria-valuemin="0" aria-valuemax="'+s.lines.length+'"><i id="lrb-pbar"></i></div><div class="lrb-pc"><span id="lrb-pc">0 / '+s.lines.length+'</span><button type="button" class="lrb-lk" data-a="tr" id="lrb-trb">Show transcript and speaking practice</button></div></article>'+
  '<section class="lrb-card lrb-q" aria-label="Questions"><div class="lrb-ct"><b>Questions</b><small id="lrb-qsc"></small></div><div id="lrb-qs"></div><button type="button" class="lrb-go" id="lrb-chk">Check answers</button></section>'+
  '<section class="lrb-card lrb-trc" id="lrb-trc" hidden aria-label="Transcript"><div class="lrb-ct"><b>Transcript</b><small>Tap '+'the speaker to hear a sentence. Tap the microphone, say it, and Luna scores you.</small></div><div id="lrb-tr"></div></section>'+
  (s.vocab&&s.vocab.length?'<section class="lrb-card" aria-label="Key words"><div class="lrb-ct"><b>Key words</b><small>Tap + to save a word to My Words</small></div><div class="lrb-voc" id="lrb-voc"></div></section>':'');
  var ctl=$('.lrb-ctl',el);ctl.onclick=function(e){var b=e.target.closest('button');if(!b)return;var a=b.dataset.a;if(a==='play')toggle();else if(a==='prev')go(A.i<=0?0:A.i-1);else if(a==='next')go(Math.min(s.lines.length-1,A.i+1));else if(a==='again')go(Math.max(0,A.i))};
  $('#lrb-trb').onclick=function(){setT(!A.showT)};
  paintQs();paintTr();paintVoc();$('#lrb-chk').onclick=grade;setT(A.showT,true)
}
function setT(on,quiet){A.showT=!!on;var c=$('#lrb-trc'),b=$('#lrb-trb');if(c)c.hidden=!on;if(b)b.textContent=on?'Hide transcript':'Show transcript and speaking practice';if(on&&!quiet){var n=$('#lrb-trc');if(n)n.scrollIntoView({behavior:'smooth',block:'nearest'})}}
function paintQs(){
  var s=A.scn,el=$('#lrb-qs');if(!el)return;
  el.innerHTML=s.qs.map(function(q,qi){return '<div class="lrb-qc" data-q="'+qi+'"><p><b>'+(qi+1)+'.</b> '+esc(q.q)+'</p><div class="lrb-ops">'+q.o.map(function(o,oi){return '<button type="button" class="lrb-op" data-q="'+qi+'" data-o="'+oi+'"><i>'+String.fromCharCode(65+oi)+'</i><span>'+esc(o)+'</span></button>'}).join('')+'</div><p class="lrb-why" hidden></p></div>'}).join('');
  el.onclick=function(e){var b=e.target.closest('.lrb-op');if(!b||A.graded)return;var q=+b.dataset.q;A.sel[q]=+b.dataset.o;$$('.lrb-op[data-q="'+q+'"]',el).forEach(function(x){x.classList.toggle('on',x===b)})}
}
function grade(){
  var s=A.scn;if(A.graded){retry();return}
  var n=s.qs.length,answered=Object.keys(A.sel).length;if(answered<n){B.toast('Answer all '+n+' questions first');return}
  var ok=0;s.qs.forEach(function(q,qi){var row=$('.lrb-qc[data-q="'+qi+'"]'),good=A.sel[qi]===q.a;if(good)ok++;$$('.lrb-op',row).forEach(function(b,oi){b.classList.remove('on');if(oi===q.a)b.classList.add('ok');else if(oi===A.sel[qi])b.classList.add('bad')});var w=$('.lrb-why',row);if(q.why||!good){w.hidden=false;w.textContent=(good?'Correct. ':'The answer is '+String.fromCharCode(65+q.a)+'. ')+(q.why||'')}});
  A.graded=true;var pct=Math.round(ok/n*100);$('#lrb-qsc').textContent=ok+' / '+n+' · '+pct+'%';var c=$('#lrb-chk');c.textContent='Try again';
  setT(true);toast2(ok,n);
  try{var u=B.user();u.auStats=u.auStats||{n:0,best:0,ok:0,all:0};u.auStats.n++;u.auStats.ok+=ok;u.auStats.all+=n;u.auStats.best=Math.max(u.auStats.best,pct);B.save()}catch(e){}
  try{pfFeed('listening','Finished the listening “'+s.title+'” ('+ok+'/'+n+')')}catch(e){}
  if(pct>=80){try{triggerConfetti()}catch(e){}}
}
function toast2(ok,n){B.toast(ok===n?'Perfect score!':ok/n>=.6?'Good listening: '+ok+' of '+n:'Listen again and try once more')}
function retry(){A.sel={};A.graded=false;paintQs();var c=$('#lrb-chk');if(c)c.textContent='Check answers';var q=$('#lrb-qsc');if(q)q.textContent=''}
/* ---------- transcript + speaking check ---------- */
function paintTr(){
  var s=A.scn,el=$('#lrb-tr');if(!el)return;
  el.innerHTML=s.lines.map(function(l,i){var sp=s.speakers.length>1?'<em class="sp'+(l.s%3)+'">'+esc(s.speakers[l.s]||'')+'</em>':'';
   return '<div class="lrb-ln" data-i="'+i+'"><div class="lrb-lh"><button type="button" class="lrb-ib sm" data-a="say" aria-label="Hear sentence '+(i+1)+'">'+IC.vol+'</button><p>'+sp+'<span class="lrb-tx">'+esc(l.t)+'</span></p><button type="button" class="lrb-ib sm mic" data-a="mic" aria-label="Say sentence '+(i+1)+' aloud">'+IC.mic+'</button></div><div class="lrb-res" hidden></div></div>'}).join('');
  el.onclick=function(e){var b=e.target.closest('button');if(!b){var ln=e.target.closest('.lrb-ln');return}var ln=b.closest('.lrb-ln'),i=+ln.dataset.i;var a=b.dataset.a;
    if(a==='say'){go(i,true)}else if(a==='mic'){shadow(i)}else if(a==='slow'){B.stopSpeak();A.play=false;ui();B.speak(s.lines[i].t,{acc:P.acc,rate:.6,voice:s.lines[i].s,pitch:pitchFor(s,s.lines[i].s)},null)}else if(a==='retry'){shadow(i)}else if(a==='coach'){coach(i,b)}}
}
var rec=null;
function shadow(i){
  var s=A.scn,ln=$('.lrb-ln[data-i="'+i+'"]'),res=$('.lrb-res',ln),mic=$('.mic',ln);
  stop();if(rec){try{rec.abort&&rec.abort()}catch(e){}rec=null}
  $$('.lrb-ln.rec').forEach(function(x){x.classList.remove('rec')});
  ln.classList.add('rec');res.hidden=false;res.innerHTML='<p class="lrb-hear">Listening… say the sentence now.</p>';
  rec=B.listen({lang:P.acc==='UK'?'en-GB':'en-US'},function(x,interim){
    if(interim){var h=$('.lrb-hear',res);if(h)h.textContent=x.interim||'Listening…';return}
    ln.classList.remove('rec');rec=null;
    if(x.err){res.innerHTML='<p class="lrb-bad">'+(x.err==='unsupported'?'This browser cannot check speech. Use Chrome on Android or desktop.':x.err==='not-allowed'||x.err==='service-not-allowed'?'Microphone is blocked. Allow it for this site and try again.':x.err==='no-speech'?'I did not hear anything. Tap the microphone and try again.':'Could not listen. Try again.')+'</p><div class="lrb-ra"><button type="button" data-a="retry">Try again</button></div>';return}
    var c=B.compare(s.lines[i].t,x.text||'');
    var words=s.lines[i].t.split(/\s+/);
    /* show the original words (with punctuation) coloured by whether they were heard */
    var T=c.words,k=0,html=words.map(function(w){var nw=B.norm(w).split(' ').filter(Boolean);if(!nw.length)return esc(w);var ok=true;nw.forEach(function(){if(!c.hit[k++])ok=false});return '<span class="'+(ok?'ok':'miss')+'">'+esc(w)+'</span>'}).join(' ');
    var best=Math.max(A.sc[i]||0,c.score);A.sc[i]=best;
    var tier=c.score>=90?['great','Excellent']:c.score>=70?['good','Good']:c.score>=40?['mid','Nearly there']:['low','Try again'];
    res.innerHTML='<div class="lrb-sco '+tier[0]+'"><b>'+c.score+'</b><span>'+tier[1]+'</span></div><p class="lrb-wd">'+html+'</p>'+(x.text?'<p class="lrb-said">You said: “'+esc(x.text)+'”</p>':'')+
     '<div class="lrb-ra"><button type="button" data-a="retry">Try again</button><button type="button" data-a="slow">Hear it slowly</button>'+(c.score<90&&B.aiOn()?'<button type="button" data-a="coach">Coach me</button>':'')+'</div><div class="lrb-coach" hidden></div>';
    res.dataset.said=x.text||'';
    if(c.score>=90){mic.classList.add('done')}
  });
  if(!rec){/* listen() already reported the error */}
}
async function coach(i,btn){
  var s=A.scn,ln=$('.lrb-ln[data-i="'+i+'"]'),res=$('.lrb-res',ln),box=$('.lrb-coach',res),said=res.dataset.said||'';
  var c=B.compare(s.lines[i].t,said),miss=c.words.filter(function(w,k){return !c.hit[k]});
  box.hidden=false;box.innerHTML='<p class="lrb-mut">Luna is listening to the difference…</p>';btn.disabled=true;
  var lg=B.langName(),extra=B.langCode()==='en'?'':' Also add "tr": the same advice in '+lg.n+' (max 25 words).';
  try{var r=await B.ai('You are a kind pronunciation coach for a learner whose first language is '+lg.n+'. Reply JSON only: {"tips":["tip 1","tip 2"],"tr":""}. Give at most 2 short tips (max 18 words each) about the specific sounds or stress the learner likely got wrong. Be concrete: name the sound, the mouth position or the stressed syllable.'+extra,
    'Target sentence: '+s.lines[i].t+'\nThe speech recogniser heard: '+(said||'(nothing)')+'\nWords that were missed or different: '+(miss.join(', ')||'none'),{t:.3,max:400,ms:25000});
    var tips=(r.tips||[]).slice(0,2);box.innerHTML='<ul>'+tips.map(function(t){return '<li>'+esc(t)+'</li>'}).join('')+'</ul>'+(r.tr?'<p class="lrb-mut" dir="auto">'+esc(r.tr)+'</p>':'')}
  catch(e){box.innerHTML='<p class="lrb-bad">'+esc(B.aiErr(e))+'</p>'}
  btn.disabled=false
}
function paintVoc(){
  var s=A.scn,el=$('#lrb-voc');if(!el)return;
  el.innerHTML=s.vocab.map(function(v){var sv=B.hasWord(v.w);return '<div class="lrb-vw"><div><b>'+esc(v.w)+'</b><small>'+esc(v.m)+'</small></div><button type="button" class="lrb-ib sm'+(sv?' on':'')+'" data-w="'+esc(v.w)+'" aria-label="'+(sv?'Saved':'Save word')+'">'+(sv?IC.check:'+')+'</button></div>'}).join('');
  el.onclick=function(e){var b=e.target.closest('button');if(!b)return;var w=b.dataset.w;if(B.hasWord(w)){B.toast('Already in My Words');return}B.saveWord(w);b.classList.add('on');b.innerHTML=IC.check;B.toast('Saved “'+w+'”')}
}
/* ---------- playback ---------- */
function pitchFor(s,sp){var vs=B.voices(P.acc);if(s.speakers.length<2)return 1;if(vs.length>=2)return 1;return sp===0?1.12:.82}
function ui(){
  var b=$('#lrb-play');if(b){b.innerHTML=A.play?IC.pause:IC.play;b.setAttribute('aria-label',A.play?'Pause':'Play');b.classList.toggle('on',A.play)}
  var eq=$('#lrb-eq');if(eq)eq.classList.toggle('on',A.play);
  var s=A.scn;if(!s)return;var n=s.lines.length,i=Math.max(0,A.i+1);
  var bar=$('#lrb-pbar');if(bar)bar.style.width=(A.i<0?0:(A.i+1)/n*100)+'%';var pc=$('#lrb-pc');if(pc)pc.textContent=Math.max(0,A.i+1)+' / '+n;
  var now=$('#lrb-now');if(now){if(A.i<0)now.textContent='Press play and listen. Questions are below.';else if(A.showT)now.textContent=s.lines[A.i].t;else now.textContent='Sentence '+(A.i+1)+' of '+n+(s.speakers.length>1?' · '+(s.speakers[s.lines[A.i].s]||''):'')}
  $$('.lrb-ln').forEach(function(x){x.classList.toggle('now',+x.dataset.i===A.i&&A.play)});
  if(A.showT&&A.play){var cur=$('.lrb-ln.now');if(cur){var r=cur.getBoundingClientRect();if(r.top<80||r.bottom>innerHeight-80)cur.scrollIntoView({block:'center',behavior:'smooth'})}}
}
function go(i,single){
  var s=A.scn;if(!s)return;if(!('speechSynthesis' in window)){B.toast('This browser cannot read text aloud');return}
  var my=++A.tok;A.i=i;A.play=true;ui();var l=s.lines[i];
  B.speak(l.t,{acc:P.acc,rate:P.rate,voice:l.s,pitch:pitchFor(s,l.s)},function(){
    if(my!==A.tok)return;
    if(single){A.play=false;ui();return}
    if(i+1>=s.lines.length){A.play=false;A.i=s.lines.length-1;ui();var now=$('#lrb-now');if(now)now.textContent='Finished. Answer the questions, or play it again.';return}
    setTimeout(function(){if(my===A.tok)go(i+1)},s.speakers.length>1?420:240)
  })
}
function toggle(){if(A.play){stop();return}var s=A.scn;if(!s)return;go(A.i>=s.lines.length-1||A.i<0?0:A.i)}
function stop(){A.tok++;A.play=false;B.stopSpeak();ui()}
function restart(){var i=Math.max(0,A.i);stop();setTimeout(function(){go(i)},120)}
/* ---------- mount ---------- */
function mount(){
  var r=root();if(!r)return;
  if(!r.firstChild){shell()}
}
B.onView('listening',mount);
/* leaving the page stops the voice and the microphone */
try{new MutationObserver(function(){var v=document.body.getAttribute('data-view');if(v!=='listening'&&(A.play||rec)){stop();if(rec){try{rec.abort&&rec.abort()}catch(e){}rec=null}}}).observe(document.body,{attributes:true,attributeFilter:['data-view']})}catch(e){}
B.au={state:A,load:load,stop:stop,generate:generate,builtins:builtins,grade:grade,shell:shell};
})();

/* ===== Grammar Pro: AI Sentence Builder (a "Write" tab inside every lesson) ===== */
(function(){'use strict';
var B=LRB,$=B.$,$$=B.$$,esc=B.esc,IC=B.IC;
var drafts={},results={};
var PROMPTS=['About you or your daily life','About a friend, a family member or someone you know','About a plan, a place or something you saw'];
function keysOf(m){return String(m.keys||'').split(',').map(function(x){return x.trim()}).filter(Boolean).slice(0,6)}
function gl(){try{return gLang()}catch(e){return 'uz'}}
function stars(n){var h='';for(var i=0;i<3;i++)h+='<i class="'+(i<n?'on':'')+'">'+IC.star+'</i>';return '<span class="lrb-stars" aria-label="'+n+' of 3">'+h+'</span>'}
B.gramBuild=function(c,m){
  if(!c||!m)return;
  var d=drafts[m.id]=drafts[m.id]||['','',''],res=results[m.id]||null,ex=(m.examples||[]).slice(0,3).map(function(e){return e[0]});
  var best=((B.user().gb||{})[m.id]||{}).best||0;
  var keys=keysOf(m);
  c.innerHTML='<div class="lrb lrb-gb"><div class="lrb-gbh"><div class="lrb-tags"><span class="lrb-tag">Sentence Builder</span>'+(best?'<span class="lrb-tag ok">Best '+best+'/3</span>':'')+'</div><h3>Write 3 sentences with “'+esc(m.title)+'”</h3><p class="lrb-mut">Use this grammar in your own life. Luna checks every sentence, fixes it and explains the mistake.</p></div>'+
  '<div class="lrb-fm"><small>Pattern</small><code>'+esc(m.formula)+'</code>'+(keys.length?'<div class="lrb-kw"><small>Helpful words</small>'+keys.map(function(k){return '<button type="button" data-k="'+esc(k)+'">'+esc(k)+'</button>'}).join('')+'</div>':'')+'</div>'+
  '<ol class="lrb-gbl">'+[0,1,2].map(function(i){return '<li data-i="'+i+'"><label for="lrb-gs'+i+'"><b>'+(i+1)+'</b><span>'+esc(PROMPTS[i])+'</span></label><textarea id="lrb-gs'+i+'" rows="2" maxlength="220" placeholder="'+(ex[i]?'For example: '+esc(ex[i]):'Write one sentence')+'" spellcheck="false" autocapitalize="sentences">'+esc(d[i])+'</textarea><div class="lrb-gbr" hidden></div></li>'}).join('')+'</ol>'+
  '<button type="button" class="lrb-go" id="lrb-gck">'+IC.spark+' Check with Luna</button><p class="lrb-msg" id="lrb-gmsg2" role="status"></p><div id="lrb-gsum"></div></div>';
  $$('textarea',c).forEach(function(t,i){t.oninput=function(){d[i]=t.value}});
  $('.lrb-kw',c)&&($('.lrb-kw',c).onclick=function(e){var b=e.target.closest('button');if(!b)return;var t=$$('textarea',c).filter(function(x){return !x.value.trim()})[0]||document.activeElement;if(t&&t.tagName==='TEXTAREA'){t.value=(t.value?t.value+' ':'')+b.dataset.k;t.dispatchEvent(new Event('input'));t.focus()}});
  $('#lrb-gck').onclick=function(){check(c,m)};
  if(res)show(c,m,res)
};
async function check(c,m){
  var d=drafts[m.id],items=[];d.forEach(function(t,i){t=String(t||'').trim();if(t)items.push({i:i,t:t})});
  var msg=$('#lrb-gmsg2',c),btn=$('#lrb-gck',c);
  if(!items.length){msg.className='lrb-msg err';msg.textContent='Write at least one sentence first.';return}
  if(!B.aiOn()){msg.className='lrb-msg err';msg.textContent='AI is not connected yet. Open AI Tutor once to connect it, then come back.';return}
  btn.disabled=true;msg.className='lrb-msg';msg.textContent='Luna is reading your sentences…';
  var lg=B.langName(gl()),extra=gl()==='en'?'':' Also give "tr": the same explanation in '+lg.n+' (max 28 words), and "tip_tr" in '+lg.n+'.';
  try{
    var r=await B.ai('You are a precise but kind English grammar teacher. The learner studies the topic "'+m.title+'" (pattern: '+m.formula+'). For EACH sentence decide: "ok" (grammatically correct and natural), "uses" (it really uses the topic grammar), "fixed" (the corrected sentence; identical to the original if ok), "why" (max 24 words, simple English; name the exact error and the rule, or say what is good), "better" (a more natural version, or empty). Reply JSON only: {"items":[{"i":0,"ok":true,"uses":true,"fixed":"","why":"","tr":"","better":""}],"tip":"one practical tip for this topic, max 20 words","tip_tr":""}.'+extra+' Keep the same order and the same "i" values as given.',
      items.map(function(x){return x.i+': '+x.t}).join('\n'),{t:.2,max:1200,ms:40000,check:function(r){return r&&Array.isArray(r.items)&&r.items.length>=1}});
    var byI={};r.items.forEach(function(x,k){var ix=(x&&typeof x.i==='number'&&items.some(function(y){return y.i===x.i}))?x.i:items[k]&&items[k].i;if(ix!=null)byI[ix]=x});
    var out={items:items.map(function(x){var a=byI[x.i]||{};return{i:x.i,t:x.t,ok:!!a.ok,uses:a.uses!==false,fixed:String(a.fixed||x.t),why:String(a.why||''),tr:String(a.tr||''),better:String(a.better||'')}}),tip:String(r.tip||''),tip_tr:String(r.tip_tr||''),n:items.length};
    results[m.id]=out;show(c,m,out);record(m,out);msg.textContent=''
  }catch(e){msg.className='lrb-msg err';msg.textContent=B.aiErr(e)}
  btn.disabled=false
}
function record(m,out){
  var good=out.items.filter(function(x){return x.ok&&x.uses}).length;
  try{var u=B.user();u.gb=u.gb||{};var o=u.gb[m.id]||{best:0,n:0};o.n=(o.n||0)+1;if(out.n>=3)o.best=Math.max(o.best||0,good);o.ts=Date.now();u.gb[m.id]=o;B.save()}catch(e){}
  out.items.forEach(function(x){if(!x.ok){try{LAB.err.add({k:'grammar',t:x.t,fix:x.fixed,why:x.why,src:'Sentence Builder · '+m.title})}catch(e){}}});
  try{pfFeed('grammar','Wrote sentences with “'+m.title+'” ('+good+'/'+out.n+' correct)')}catch(e){}
  if(good===3&&out.n>=3){try{triggerConfetti()}catch(e){}}
}
function show(c,m,out){
  var lg=B.langName(gl()),rtl=lg.rtl?' dir="rtl"':'';
  out.items.forEach(function(x){
    var li=$('li[data-i="'+x.i+'"]',c);if(!li)return;var box=$('.lrb-gbr',li);box.hidden=false;
    var st=x.ok&&x.uses?['ok','Correct']:x.ok&&!x.uses?['mid','Correct English, but not this grammar']:['bad','Needs a fix'];
    box.className='lrb-gbr '+st[0];
    box.innerHTML='<div class="lrb-gbs"><span class="lrb-pill '+st[0]+'">'+(st[0]==='ok'?IC.check:st[0]==='bad'?IC.x:'!')+' '+st[1]+'</span></div>'+
      (x.ok?'':'<p class="lrb-fix"><small>Better</small><span>'+esc(x.fixed)+'</span></p>')+
      (x.why?'<p class="lrb-why2">'+esc(x.why)+'</p>':'')+
      (x.tr?'<p class="lrb-why2 tr"'+rtl+'><i>'+esc(lg.f)+'</i> '+esc(x.tr)+'</p>':'')+
      (x.better&&x.better!==x.fixed&&x.better!==x.t?'<p class="lrb-fix alt"><small>More natural</small><span>'+esc(x.better)+'</span></p>':'')+
      '<div class="lrb-ra"><button type="button" data-a="say" data-t="'+esc(x.fixed)+'">Hear it</button>'+(x.ok?'':'<button type="button" data-a="use" data-t="'+esc(x.fixed)+'" data-i="'+x.i+'">Use the fix</button>')+'</div>';
  });
  var good=out.items.filter(function(x){return x.ok&&x.uses}).length,sum=$('#lrb-gsum',c);
  sum.innerHTML='<div class="lrb-sumc"><div>'+stars(good)+'<b>'+good+' of '+out.n+' correct</b></div>'+(out.tip?'<p>'+esc(out.tip)+'</p>':'')+(out.tip_tr?'<p class="tr"'+rtl+'><i>'+esc(lg.f)+'</i> '+esc(out.tip_tr)+'</p>':'')+(out.n<3?'<p class="lrb-mut">Write all 3 sentences to earn the full star score.</p>':'')+'</div>';
  c.onclick=function(e){var b=e.target.closest('button[data-a]');if(!b)return;if(b.dataset.a==='say'){try{speakText(b.dataset.t)}catch(x){B.speak(b.dataset.t,{},null)}}else if(b.dataset.a==='use'){var ta=$('#lrb-gs'+b.dataset.i,c);if(ta){ta.value=b.dataset.t;drafts[m.id][+b.dataset.i]=b.dataset.t;ta.focus()}}};
  var last=$('#lrb-gck',c);if(last)last.innerHTML=IC.spark+' Check again'
}
})();

/* ===== Game Zone: "Only my words" ===== */
(function(){'use strict';
var B=LRB,$=B.$,$$=B.$$,esc=B.esc;
var K='lrb_my_on',EM=['⭐','💡','🎯','📘','🧠','✨','🔥','🚀','🌟','🧩','🎒','🔑'];
function words(){return B.savedWords().filter(function(w){return /^[A-Za-z][A-Za-z' -]{1,24}$/.test(w.trim())}).map(function(w){return w.trim()})}
function enough(){return words().length>=4}
var MY=B.my={
  min:4,
  on:function(){return !!B.jget(K,false)&&enough()},
  flag:function(){return !!B.jget(K,false)},
  set:function(v){B.jset(K,!!v);if(v)MY.prep();paint()},
  words:words,
  uz:function(w){return B.hit(w,'uz')},
  prep:function(){var ws=words().filter(function(w){return !B.hit(w,'uz')}).slice(0,40),i=0;(function nx(){if(i>=ws.length)return;var w=ws[i++];B.tr(w,'uz').then(function(){setTimeout(nx,60)})})()},
  /* Word Dash needs emoji + english + uzbek, single plain words */
  dash:function(){return words().filter(function(w){return /^[a-z]{3,9}$/i.test(w)}).map(function(w,i){return{em:EM[(w.charCodeAt(0)+w.length)%EM.length],en:w.toLowerCase(),uz:MY.uz(w)}})},
  /* Neon Typer: one drone word. Same rules as the normal bank: different first letters on screen */
  neon:function(S,kind){
    var all=words().map(function(w){return{w:w.toLowerCase(),uz:MY.uz(w)}});if(all.length<MY.min)return null;
    var tr=S.modeK==='tr';if(tr)all=all.filter(function(x){return x.uz});if(all.length<3)return null;
    var onScreen=S.drones.map(function(d){return d.ans}),firsts={};S.drones.forEach(function(d){firsts[d.ans[0]]=1});
    var want=kind==='carrier'?function(x){return x.w.length>=5}:function(x){return x.w.length<=9};
    var pool=all.filter(want);if(!pool.length)pool=all;
    var order=B.shuffle(pool),seen=S.usedW||{};
    for(var pass=0;pass<2;pass++)for(var i=0;i<order.length;i++){var x=order[i];if(onScreen.indexOf(x.w)>=0||firsts[x.w[0]])continue;if(pass===0&&seen[x.w])continue;seen[x.w]=1;return{ans:x.w,uz:tr?x.uz:(x.uz||'')}}
    return null
  },
  boss:function(S){var all=words().map(function(w){return{ans:w.toLowerCase(),uz:MY.uz(w)}});if(S.modeK==='tr')all=all.filter(function(x){return x.uz});if(all.length<3)return null;return B.shuffle(all).slice(0,3)},
  /* Real or Wrong: the AI writes cards that all use the learner's words */
  rwMsgs:function(){
    var ws=B.shuffle(words()).slice(0,12);
    return[{role:'system',content:'You write quiz cards for English learners (B1–C1) that train SPECIFIC vocabulary. Return ONLY JSON: {"cards":[{"deck":"vocab","s":"one sentence that contains the target word","ok":true|false,"fix":"the corrected sentence if ok is false, changing as few words as possible","why":"short reason, max 14 words"}]}. Every sentence must contain one of the target words (use each at least once, twice if you can). About half the sentences must be wrong. A wrong sentence uses the target word incorrectly (wrong meaning, wrong collocation, wrong preposition or wrong form) so that fixing it teaches how the word is really used. Do not make a sentence wrong by misspelling.'},{role:'user',content:'Target words: '+ws.join(', ')+'. Make 24 cards.'}]
  }
};
/* ---------- the switch on the Games page ---------- */
function paint(){
  var r=$('#lrb-my-root');if(!r)return;
  var ws=words(),ok=ws.length>=MY.min,on=MY.flag()&&ok;
  r.innerHTML='<div class="lrb lrb-my'+(on?' on':'')+(ok?'':' off')+'"><div class="lrb-myh"><div><b>Only my words</b><small>'+(ok?'Word Dash, Neon Typer and Real or Wrong use the '+ws.length+' words you saved.':'Save at least '+MY.min+' words in the Dictionary to unlock this. You have '+ws.length+'.')+'</small></div>'+
   '<button type="button" class="lrb-sw'+(on?' on':'')+'" role="switch" aria-checked="'+on+'" aria-label="Only my words"'+(ok?'':' disabled')+'><i></i></button></div>'+
   (on?'<div class="lrb-myc">'+ws.slice(-10).reverse().map(function(w){return '<span>'+esc(w)+'</span>'}).join('')+(ws.length>10?'<span class="more">+'+(ws.length-10)+' more</span>':'')+'</div><p class="lrb-mut">Real or Wrong needs AI: Luna writes sentences that test how your words are used.</p>':'')+'</div>';
  var sw=$('.lrb-sw',r);if(sw)sw.onclick=function(){MY.set(!MY.flag());B.toast(MY.flag()?'Games now use only your saved words':'Games use all words again')}
}
window.LRMY=MY;
B.onView('games',function(){paint();MY.prep()});
})();

/* ===== Music: Lyrics Gap-Fill ===== */
(function(){'use strict';
var B=LRB,$=B.$,$$=B.$$,esc=B.esc;
var STOP='the and you your with that this have for are was were but not what when where which who whom from they them their there then than will would could should about into over just like been being does did done can cant dont don\'t i\'m it\'s that\'s you\'re we\'re they\'re i\'ll i\'ve ain\'t gonna wanna gotta cause yeah baby oh ooh hey uh na la'.split(' ');
var FILL=['love','time','heart','night','light','dream','fire','mind','life','home','day','eyes','soul','rain','sky','run'];
var G={on:false,key:'',res:{},total:0,hit:0,miss:0,hint:B.jget('lrb_gap_hint',true),lines:{},done:false};
function M(){return window.LRMU||null}
function seed(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return function(){h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);h^=h>>>16;return(h>>>0)/4294967296}}
function tokens(t){var out=[],re=/([A-Za-z][A-Za-z']*)|([^A-Za-z]+)/g,m;while((m=re.exec(t)))out.push(m[1]?{w:m[1]}:{p:m[2]});return out}
function pickBlanks(t,i,key){
  var tk=tokens(t),cand=[];tk.forEach(function(x,k){if(x.w&&x.w.replace(/'/g,'').length>=4&&STOP.indexOf(x.w.toLowerCase())<0)cand.push(k)});
  var words=tk.filter(function(x){return x.w}).length;if(words<4||!cand.length)return{tk:tk,b:[]};
  var rnd=seed(key+'|'+i),n=words>=9&&cand.length>=3?2:1,b=[];
  cand=cand.slice();while(b.length<n&&cand.length){var j=Math.floor(rnd()*cand.length);var k=cand.splice(j,1)[0];if(b.every(function(x){return Math.abs(x-k)>1}))b.push(k)}
  return{tk:tk,b:b.sort(function(a,c){return a-c})}
}
function pool(){var m=M();if(!m||!m.LY.lines&&!G.allWords)return G.allWords||[];return G.allWords}
function collect(box){var set={};$$('p[data-i]',box).forEach(function(p){tokens(p.dataset.t||p.textContent).forEach(function(x){if(x.w&&x.w.replace(/'/g,'').length>=4&&STOP.indexOf(x.w.toLowerCase())<0)set[x.w.toLowerCase()]=1})});return Object.keys(set)}
function opts(ans,all,rnd){
  var a=ans.toLowerCase(),near=all.filter(function(w){return w!==a&&Math.abs(w.length-a.length)<=2&&w[0]!==a[0]}),far=all.filter(function(w){return w!==a});
  var d=B.shuffle(near.length>=2?near:far).slice(0,2);if(d.length<2)d=d.concat(B.shuffle(FILL.filter(function(w){return w!==a&&d.indexOf(w)<0})).slice(0,2-d.length));
  return B.shuffle([a].concat(d))
}
/* called by the music code every time the lyrics are drawn */
B.gapRender=function(){
  var m=M();if(!m)return;var box=$('#mu-lyr');if(!box)return;
  if(m.LY.key!==G.key){G.key=m.LY.key;G.res={};G.hit=0;G.miss=0;G.total=0;G.done=false;G.lines={}}
  document.body.classList.toggle('lrb-gap-on',G.on);
  if(!G.on)return;
  var ps=$$('p[data-i]',box);if(!ps.length)return;
  G.allWords=collect(box);G.total=0;
  ps.forEach(function(p){
    var i=+p.dataset.i;if(p.classList.contains('mu-int'))return;var txt=p.dataset.t||p.textContent;p.dataset.t=txt;
    var pb=G.lines[i]||(G.lines[i]=pickBlanks(txt,i,G.key));if(!pb.b.length)return;
    p.classList.add('lrb-gl');
    p.innerHTML=pb.tk.map(function(x,k){
      if(x.p)return esc(x.p);var bi=pb.b.indexOf(k);if(bi<0)return esc(x.w);
      var id=i+'.'+k,r=G.res[id];G.total++;
      if(r)return '<span class="lrb-gw '+r+'">'+esc(x.w)+'</span>';
      return '<button type="button" class="lrb-gp" data-i="'+i+'" data-k="'+k+'" aria-label="Missing word, '+x.w.length+' letters">'+(G.hint?esc(x.w[0]):'')+'<u>'+'&nbsp;'.repeat(Math.max(2,x.w.length-(G.hint?1:0)))+'</u></button>'
    }).join('')
  });
  chip(box)
};
function chip(box){
  var c=$('.lrb-gchip',box);if(!c){c=document.createElement('div');c.className='lrb-gchip';box.insertBefore(c,box.firstChild)}
  var left=G.total-G.hit-G.miss;
  c.innerHTML='<b>Gap-fill</b><span>'+G.hit+' / '+G.total+'</span>'+(G.miss?'<em>'+G.miss+' missed</em>':'')+'<button type="button" data-a="hint" aria-pressed="'+G.hint+'">First letter '+(G.hint?'on':'off')+'</button>'+(G.done||left===0&&G.total?'<button type="button" data-a="sum">Results</button>':'');
}
function resolve(id,ok){if(G.res[id])return;G.res[id]=ok?'ok':'miss';if(ok)G.hit++;else G.miss++}
/* tapping a blank opens the three choices */
function sheet(i,k,btn){
  var pb=G.lines[i],ans=pb.tk[k].w,o=opts(ans,G.allWords||[]);
  var sh=$('#lrb-gsheet');if(sh)sh.remove();
  sh=document.createElement('div');sh.id='lrb-gsheet';sh.className='lrb-gsheet';sh.setAttribute('role','dialog');sh.setAttribute('aria-label','Choose the missing word');
  var line=pb.tk.map(function(x,j){return x.p?esc(x.p):(j===k?'<i>_____</i>':esc(x.w))}).join('');
  sh.innerHTML='<div class="lrb-gsc"><p class="lrb-gq">'+line+'</p><div class="lrb-gos">'+o.map(function(w){return '<button type="button" data-w="'+esc(w)+'">'+esc(w)+'</button>'}).join('')+'</div><button type="button" class="lrb-gx" data-a="close">Close</button></div>';
  document.body.appendChild(sh);requestAnimationFrame(function(){sh.classList.add('in')});
  sh.onclick=function(e){var b=e.target.closest('button');if(!b){if(e.target===sh)close();return}
    if(b.dataset.a==='close'){close();return}
    var w=b.dataset.w,ok=w===ans.toLowerCase(),id=i+'.'+k;
    b.classList.add(ok?'ok':'bad');$$('.lrb-gos button',sh).forEach(function(x){x.disabled=true;if(x.dataset.w===ans.toLowerCase())x.classList.add('ok')});
    resolve(id,ok);try{navigator.vibrate&&navigator.vibrate(ok?12:[30,40,30])}catch(x){}
    setTimeout(function(){close();B.gapRender()},ok?380:900)};
  function close(){sh.classList.remove('in');setTimeout(function(){sh.remove()},200)}
}
/* lines that have already passed reveal themselves */
function sweep(){
  var m=M();if(!G.on||!m||!m.LY.on)return;var ci=m.LY.ci,changed=false;
  if(ci>=1){Object.keys(G.lines).forEach(function(i){if(+i<ci-1)G.lines[i].b.forEach(function(k){var id=i+'.'+k;if(!G.res[id]){G.res[id]='miss';G.miss++;changed=true}})})}
  var last=m.LY.lines?m.LY.lines.length-1:(m.LY.est||0)-1;
  if(!G.done&&G.total&&(m.au.ended||(last>0&&ci>=last&&m.au.duration&&m.au.currentTime>m.au.duration-3))){G.done=true;changed=true;finish()}
  if(changed&&!$('#lrb-gsheet'))B.gapRender()
}
function finish(){
  var left=0;Object.keys(G.lines).forEach(function(i){G.lines[i].b.forEach(function(k){if(!G.res[i+'.'+k]){G.res[i+'.'+k]='miss';G.miss++}})});
  var pct=G.total?Math.round(G.hit/G.total*100):0;B.toast('Gap-fill: '+G.hit+' of '+G.total+' ('+pct+'%)');
  try{var u=B.user();u.gap=u.gap||{n:0,best:0};u.gap.n++;u.gap.best=Math.max(u.gap.best,pct);B.save()}catch(e){}
  try{pfFeed('music','Finished a lyrics gap-fill ('+G.hit+'/'+G.total+')')}catch(e){}
}
function summary(){
  var miss=[];Object.keys(G.lines).forEach(function(i){G.lines[i].b.forEach(function(k){if(G.res[i+'.'+k]==='miss')miss.push(G.lines[i].tk[k].w.toLowerCase())})});
  miss=miss.filter(function(w,i){return miss.indexOf(w)===i});
  var sh=document.createElement('div');sh.id='lrb-gsheet';sh.className='lrb-gsheet';var pct=G.total?Math.round(G.hit/G.total*100):0;
  sh.innerHTML='<div class="lrb-gsc"><h3>'+G.hit+' of '+G.total+' · '+pct+'%</h3><p class="lrb-mut">'+(miss.length?'Words you missed. Save them to practise in games and flashcards.':'You found every word. Excellent listening!')+'</p>'+(miss.length?'<div class="lrb-gms">'+miss.map(function(w){var sv=B.hasWord(w);return '<button type="button" data-w="'+esc(w)+'" class="'+(sv?'on':'')+'">'+esc(w)+' <span>'+(sv?'Saved':'+ Save')+'</span></button>'}).join('')+'</div>':'')+'<button type="button" class="lrb-gx" data-a="close">Close</button></div>';
  var old=$('#lrb-gsheet');if(old)old.remove();document.body.appendChild(sh);requestAnimationFrame(function(){sh.classList.add('in')});
  sh.onclick=function(e){var b=e.target.closest('button');if(!b){if(e.target===sh){sh.remove()}return}if(b.dataset.a==='close'){sh.classList.remove('in');setTimeout(function(){sh.remove()},200);return}var w=b.dataset.w;if(!B.hasWord(w)){B.saveWord(w);b.classList.add('on');b.querySelector('span').textContent='Saved';B.toast('Saved “'+w+'”')}}
}
B.gapToggle=function(){
  var m=M();if(!m){return}
  if(!m.cur()){B.toast('Play a song first, then turn on Gap-fill');return}
  G.on=!G.on;var b=$('#mu-gbtn');if(b)b.classList.toggle('on',G.on);
  if(G.on){if(!m.LY.on)m.lyToggle(true);else B.gapRender();B.toast('Tap the blanks and choose the missing word')}
  else{document.body.classList.remove('lrb-gap-on');var box=$('#mu-lyr');if(box){$$('p.lrb-gl',box).forEach(function(p){p.classList.remove('lrb-gl');p.textContent=p.dataset.t});var c=$('.lrb-gchip',box);if(c)c.remove();G.lines={}}}
};
document.addEventListener('click',function(e){
  var gp=e.target.closest&&e.target.closest('.lrb-gp');
  if(gp){e.stopPropagation();e.preventDefault();sheet(+gp.dataset.i,+gp.dataset.k,gp);return}
  var gw=e.target.closest&&e.target.closest('.lrb-gw');if(gw){e.stopPropagation();return}
  var ch=e.target.closest&&e.target.closest('.lrb-gchip button');
  if(ch){e.stopPropagation();var a=ch.dataset.a;if(a==='hint'){G.hint=!G.hint;B.jset('lrb_gap_hint',G.hint);B.gapRender()}else if(a==='sum')summary()}
},true);
setInterval(sweep,400);
B.gap=G;
})();

/* ===== My Words: AI Story Builder ===== */
(function(){'use strict';
var B=LRB,$=B.$,$$=B.$$,esc=B.esc,IC=B.IC;
var GEN=['Funny','Mystery','Everyday life','Sci-fi','Inspiring','Adventure'];
var S={sel:[],lv:'',genre:'Funny',len:'short',st:null,busy:false,tok:0,play:false,ans:{}};
function lvl(){var l=B.level();return['A2','B1','B2','C1'].indexOf(l)>=0?l:/^C/.test(l)?'C1':/^A/.test(l)?'A2':'B1'}
function recent(){return B.savedWords().filter(function(w){return w.length<=24}).slice(-40).reverse()}
function root(){var r=$('#lrb-st');if(!r){r=document.createElement('div');r.id='lrb-st';r.className='lrb-st';r.setAttribute('role','dialog');r.setAttribute('aria-modal','true');r.setAttribute('aria-label','AI Story Builder');document.body.appendChild(r)}return r}
function close(){B.stopSpeak();S.play=false;var r=$('#lrb-st');if(r){r.classList.remove('in');setTimeout(function(){r.remove()},180)}document.body.classList.remove('lrb-st-lock')}
B.storyOpen=function(){
  var ws=recent();if(ws.length<4){B.toast('Save at least 4 words first');return}
  if(!S.lv)S.lv=lvl();S.sel=S.sel.filter(function(w){return ws.indexOf(w)>=0});if(!S.sel.length)S.sel=ws.slice(0,10);
  S.st=null;S.ans={};S.busy=false;document.body.classList.add('lrb-st-lock');
  var r=root();requestAnimationFrame(function(){r.classList.add('in')});setup()
};
function setup(){
  var ws=recent(),r=root();
  r.innerHTML='<div class="lrb-stc"><div class="lrb-sth"><button type="button" class="lrb-sx" data-a="close" aria-label="Close">'+IC.x+'</button><div><h2>AI Story Builder</h2><p>Luna writes a short story that uses your own saved words, so you meet them in context.</p></div></div>'+
  '<div class="lrb-ctl"><b>Your words</b><small>'+S.sel.length+' selected · pick 4 to 12</small></div>'+
  '<div class="lrb-chips" id="lrb-stw">'+ws.map(function(w){return '<button type="button" class="'+(S.sel.indexOf(w)>=0?'on':'')+'" data-w="'+esc(w)+'" aria-pressed="'+(S.sel.indexOf(w)>=0)+'">'+esc(w)+'</button>'}).join('')+'</div>'+
  '<div class="lrb-ctl"><b>Genre</b></div><div class="lrb-seg" id="lrb-stg">'+GEN.map(function(g){return '<button type="button" class="'+(S.genre===g?'on':'')+'" data-g="'+g+'">'+g+'</button>'}).join('')+'</div>'+
  '<div class="lrb-row2"><div><div class="lrb-ctl"><b>Level</b></div><div class="lrb-seg" id="lrb-stl">'+['A2','B1','B2','C1'].map(function(g){return '<button type="button" class="'+(S.lv===g?'on':'')+'" data-l="'+g+'">'+g+'</button>'}).join('')+'</div></div>'+
  '<div><div class="lrb-ctl"><b>Length</b></div><div class="lrb-seg" id="lrb-stn"><button type="button" class="'+(S.len==='short'?'on':'')+'" data-n="short">Short</button><button type="button" class="'+(S.len==='long'?'on':'')+'" data-n="long">Longer</button></div></div></div>'+
  '<button type="button" class="lrb-go" data-a="go"'+(S.sel.length<4?' disabled':'')+'>'+IC.spark+' Write my story</button></div>';
  bind(r)
}
function bind(r){
  r.onclick=function(e){var b=e.target.closest('button');if(!b)return;
    if(b.dataset.a==='close')return close();
    if(b.dataset.a==='tw')return tapWord(b);
    if(b.dataset.w&&!b.dataset.a){var w=b.dataset.w,i=S.sel.indexOf(w);if(i>=0)S.sel.splice(i,1);else if(S.sel.length<12)S.sel.push(w);else B.toast('Up to 12 words');return setup()}
    if(b.dataset.g){S.genre=b.dataset.g;return setup()}
    if(b.dataset.l){S.lv=b.dataset.l;return setup()}
    if(b.dataset.n){S.len=b.dataset.n;return setup()}
    var a=b.dataset.a;
    if(a==='go'||a==='again')return gen();
    if(a==='edit'){B.stopSpeak();S.play=false;return setup()}
    if(a==='listen')return listen();
    if(a==='save'){var w2=b.dataset.w2;if(w2&&!B.hasWord(w2)){B.saveWord(w2);b.classList.add('on');B.toast('Saved “'+w2+'”')}return}
    if(a==='tw'){return tapWord(b)}
    if(a==='opt'){return answer(+b.dataset.q,+b.dataset.o)}
    if(a==='sq'){S.quiz=true;return paint()}
  }
}
function validStory(r){return r&&Array.isArray(r.paragraphs)&&r.paragraphs.length>=1&&r.paragraphs.every(function(p){return typeof p==='string'&&p.length>20})}
async function gen(){
  if(S.busy)return;S.busy=true;S.ans={};S.quiz=false;S.tr={};
  var r=root();r.innerHTML='<div class="lrb-stc lrb-ld"><div class="lrb-spin"></div><b>Luna is writing your story…</b><p>Using '+S.sel.length+' of your words</p></div>';
  var ws=S.sel.slice(),n=S.len==='long'?'4 short paragraphs of about 55 words each':'2 short paragraphs of about 55 words each';
  var sys='You are Luna, a gifted English teacher who writes short, vivid stories for learners. Reply with ONE valid JSON object only.';
  var user='Write an original '+S.genre.toLowerCase()+' story for a CEFR '+S.lv+' learner. Length: '+n+'. You MUST use every one of these words exactly as written (you may add endings only when the grammar needs it): '+ws.join(', ')+'. Make the story coherent, with a real beginning, a small problem and a satisfying end. Use simple, natural vocabulary for the level apart from the target words. '+
  'JSON shape: {"title":"short title","paragraphs":["..."],"used":["each target word you used"],"questions":[{"q":"comprehension question about the story","o":["A","B","C"],"a":0,"why":"one short reason"}]} with exactly 2 questions, 3 options each, a is the index of the correct option.';
  try{
    var j=await B.ai(sys,user,{t:.85,max:1800,check:validStory});
    S.st={title:String(j.title||'Your story').slice(0,70),ps:j.paragraphs.slice(0,5).map(String),qs:(j.questions||[]).filter(function(q){return q&&q.q&&Array.isArray(q.o)&&q.o.length>=2&&Number.isInteger(q.a)&&q.a>=0&&q.a<q.o.length}).slice(0,3).map(function(q){return{q:String(q.q),o:q.o.slice(0,4).map(String),a:q.a,why:String(q.why||'')}}),words:ws};
    S.busy=false;try{var u=B.user();u.stories=(u.stories||0)+1;B.save();pfFeed('words','Read an AI story with my saved words')}catch(e){}
    paint()
  }catch(e){S.busy=false;var m=e&&e.message==='noai'?'Add your AI key in AI Tutor to use this.':e&&e.message==='limit'?'Daily AI limit reached. Try again tomorrow.':B.aiErr(e);
    r.innerHTML='<div class="lrb-stc lrb-ld"><b>Could not write the story</b><p>'+esc(m)+'</p><button type="button" class="lrb-go" data-a="go">Try again</button><button type="button" class="lrb-gx" data-a="edit">Change words</button></div>'}
}
function hl(t){
  var ws=S.st.words,out=esc(t);
  ws.slice().sort(function(a,b){return b.length-a.length}).forEach(function(w){
    var re=new RegExp('\\b('+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'[a-z]{0,3})\\b','gi');
    out=out.replace(re,function(m){return '<button type="button" class="lrb-tw" data-a="tw" data-w="'+m.toLowerCase()+'">'+m+'</button>'})
  });return out
}
function paint(){
  var r=root(),st=S.st;if(!st)return;
  var q=S.quiz&&st.qs.length;
  r.innerHTML='<div class="lrb-stc"><div class="lrb-sth"><button type="button" class="lrb-sx" data-a="close" aria-label="Close">'+IC.x+'</button><div><h2>'+esc(st.title)+'</h2><p>'+esc(S.genre)+' · '+esc(S.lv)+' · tap a highlighted word</p></div></div>'+
  '<article class="lrb-story">'+st.ps.map(function(p,i){return '<p data-p="'+i+'">'+hl(p)+'</p>'}).join('')+'</article>'+
  '<div class="lrb-tip" id="lrb-sttip" aria-live="polite">Tap any highlighted word to see its meaning.</div>'+
  '<div class="lrb-bar"><button type="button" class="lrb-go" data-a="listen">'+(S.play?IC.pause+' Stop':IC.play+' Listen')+'</button><button type="button" class="lrb-gh" data-a="again">New story</button><button type="button" class="lrb-gh" data-a="edit">Change words</button></div>'+
  (st.qs.length?(q?quiz():'<button type="button" class="lrb-gh wide" data-a="sq">Check my understanding</button>'):'')+'</div>';
  S.ans&&Object.keys(S.ans).length&&0
}
function quiz(){
  var st=S.st,done=Object.keys(S.ans).length===st.qs.length,sc=st.qs.filter(function(q,i){return S.ans[i]===q.a}).length;
  return '<div class="lrb-qz"><h3>Quick check</h3>'+st.qs.map(function(q,i){var a=S.ans[i],has=a!=null;
    return '<div class="lrb-qq"><p>'+esc(q.q)+'</p><div class="lrb-qo">'+q.o.map(function(o,k){var c=has?(k===q.a?'ok':k===a?'bad':''):'';return '<button type="button" data-a="opt" data-q="'+i+'" data-o="'+k+'" class="'+c+'"'+(has?' disabled':'')+'>'+esc(o)+'</button>'}).join('')+'</div>'+(has&&q.why?'<small>'+esc(q.why)+'</small>':'')+'</div>'}).join('')+
  (done?'<p class="lrb-sc">'+sc+' / '+st.qs.length+(sc===st.qs.length?' · Perfect reading!':' · Read it once more and try again.')+'</p>':'')+'</div>'
}
function answer(i,k){if(S.ans[i]!=null)return;S.ans[i]=k;var y=$('#lrb-st'),sy=y?y.scrollTop:0;paint();var y2=$('#lrb-st');if(y2)y2.scrollTop=sy}
async function tapWord(b){
  var w=b.dataset.w,tip=$('#lrb-sttip');if(!tip)return;
  var base=S.st.words.filter(function(x){return w.indexOf(x.toLowerCase())===0}).sort(function(a,c){return c.length-a.length})[0]||w;
  var m=B.hit(base)||'';tip.innerHTML='<b>'+esc(base)+'</b> <span>'+(m?esc(m):'…')+'</span> <button type="button" class="lrb-mini" data-a="save" data-w2="'+esc(base)+'">'+(B.hasWord(base)?'Saved':'+ Save')+'</button>';
  B.speak(base,{acc:'US',rate:.9});
  if(!m){var t=await B.tr(base);if(t&&tip.isConnected){tip.querySelector('span').textContent=t}else if(tip.isConnected){tip.querySelector('span').textContent='Tap the speaker to hear it.'}}
}
function listen(){
  if(S.play){B.stopSpeak();S.play=false;S.tok++;return paint()}
  S.play=true;var my=++S.tok;paint();var ps=S.st.ps.slice(),i=0;
  (function next(){if(my!==S.tok||!S.play)return;if(i>=ps.length){S.play=false;paint();return}
    $$('.lrb-story p').forEach(function(p,k){p.classList.toggle('now',k===i)});
    B.speak(ps[i],{acc:'US',rate:.92},function(){i++;next()})})()
}
})();
/* add the button under the My words list */
(function(){var B=LRB,IC=B.IC;
  function inject(){var bot=document.getElementById('mw-bot');if(!bot)return;
    if(B.savedWords().length<4){var o=bot.querySelector('.lrb-stbtn');if(o)o.remove();return}
    if(bot.querySelector('.lrb-stbtn'))return;
    var b=document.createElement('button');b.type='button';b.className='dx-btn wide lrb-stbtn';b.innerHTML=IC.spark+' AI Story from my words';b.onclick=function(){B.storyOpen()};bot.appendChild(b)}
  function watch(){var bot=document.getElementById('mw-bot');if(!bot){setTimeout(watch,1500);return}
    new MutationObserver(function(){inject()}).observe(bot,{childList:true});inject()}
  document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('[onclick*="showSavedWords"]'))setTimeout(watch,200)},true);
  setTimeout(watch,3000)
})();

/* ===== Chess Arena: English commentary, strategy phrases, glossary ===== */
(function(){'use strict';
var B=LRB,$=B.$,$$=B.$$,esc=B.esc,IC=B.IC,PK='lrb_ch_pref';
var N={1:'pawn',2:'knight',3:'bishop',4:'rook',5:'queen',6:'king'},V={1:1,2:3,3:3,4:5,5:9,6:0};
var CAP={N:'Knight',B:'Bishop',R:'Rook',Q:'Queen',K:'King'};
var P=Object.assign({voice:false,tab:'live'},B.jget(PK,{}));
var F=[],tok=0,ai=false,lastSans=[];
function sq(x){return 'abcdefgh'[x&7]+((x>>4)+1)}
function pick(a,k){return a[(k||0)%a.length]}
var CENTER={d4:1,e4:1,d5:1,e5:1};
/* build one commentary entry from a move */
function describe(o){
  var s=o.san.replace(/[+#!?]/g,''),to=sq(o.to),me=o.mover===o.me,who=me?'You':'Your opponent',k=o.ply,mate=/#/.test(o.san),chk=/\+/.test(o.san);
  var pc=/^O-O/.test(s)?'K':(CAP[s[0]]?s[0]:'P'),pt={P:1,N:2,B:3,R:4,Q:5,K:6}[pc],cap=o.cap,line,idea,phrase;
  if(/^O-O/.test(s)){var long=/^O-O-O/.test(s);line=(long?'Castles queenside':'Castles kingside');idea='The king moves to safety and the rook joins the game.';phrase={en:'castle',d:'to move the king to safety and bring the rook out'}}
  else if(cap||o.ep){var cn=o.ep?'pawn':N[cap],pn=pc==='P'?'Pawn':CAP[pc];line=pn+' takes '+cn+' on '+to;
    var gain=(o.ep?1:V[cap])-V[pt];
    if(mate){idea='A capture that ends the game.';}
    else if(gain>=2){idea='Winning material: a '+cn+' is worth more than a '+N[pt]+'.';phrase={en:'win material',d:'to capture more value than you lose'}}
    else if(gain<=-2){idea='A sacrifice. The '+N[pt]+' is worth more, so there must be a plan behind it.';phrase={en:'sacrifice',d:'to give up material for an attack or position'}}
    else{idea='An even exchange. Trades help the side that is ahead.';phrase={en:'exchange',d:'to trade pieces of similar value'}}}
  else{
    var base=pc==='P'?'Pawn to '+to:CAP[pc]+' to '+to;line=base;
    if(pc==='P'&&CENTER[to]){idea='A pawn in the centre takes space and opens lines for the pieces.';phrase={en:'control the centre',d:'to hold the middle squares d4, e4, d5, e5'}}
    else if((pc==='N'||pc==='B')&&k<=12){idea='Developing a minor piece. Bring every piece into the game early.';phrase={en:'develop a piece',d:'to move a piece from its starting square to an active square'}}
    else if(pc==='Q'&&k<=8){idea='An early queen move can be risky. It may be chased by minor pieces.';phrase={en:'lose time',d:'to waste moves while the opponent improves'}}
    else if(pc==='R'){idea='The rook looks for an open file or the seventh rank.';phrase={en:'open file',d:'a column with no pawns where rooks are strong'}}
    else if(pc==='K'){idea='A king step. In the endgame the king becomes an active piece.';phrase={en:'activate the king',d:'to bring the king into the fight in the endgame'}}
    else if(pc==='P'){idea=pick(['Pawns cannot go back, so every pawn move changes the structure.','A quiet pawn move that restricts the opponent.','This pawn move prepares to open the position.'],k);phrase={en:'pawn structure',d:'the pattern formed by all the pawns'}}
    else{idea=pick(['A flexible move that improves the piece.','The piece goes to a more active square.','Quietly improving the position.'],k);phrase={en:'improve the piece',d:'to move a piece to a better square'}}
    if(/=/.test(o.san)){}}
  var pr=s.match(/=([NBRQ])/);if(pr){line+=', promotes to a '+N[{N:2,B:3,R:4,Q:5}[pr[1]]];idea='The pawn reaches the last rank and becomes a stronger piece.';phrase={en:'promote',d:'to turn a pawn into a queen, rook, bishop or knight'}}
  if(mate){line+=' — checkmate!';idea='The king is attacked and has no escape. The game is over.';phrase={en:'checkmate',d:'a king in check with no legal way out'}}
  else if(chk){line+=' — check!';idea=(me?'Your opponent':'You')+' must answer the check at once. '+idea;phrase=phrase||{en:'check',d:'a direct attack on the king'}}
  return{n:Math.ceil(k/2)+(o.mover===0?'.':'…'),san:o.san,who:who,line:line,idea:idea,phrase:phrase,me:me,say:line.replace(/ — /,', ')+'. '+idea}
}
B.chMove=function(o){
  if(!o.ply&&F.length)F=[];lastSans=(o.sans||[]).concat([o.san]);o.ply=o.ply+1;var e=describe(o);e.id=++tok;F.unshift(e);F=F.slice(0,60);paint();
  if(P.voice){try{if(o.sayOn)return;setTimeout(function(){B.speak(e.say,{acc:'US',rate:.95})},350)}catch(x){}}
};
B.chReset=function(){F=[];tok=0;paint()};
B.chUndo=function(n){n=Math.max(0,n|0);F.splice(0,n);lastSans=lastSans.slice(0,Math.max(0,lastSans.length-n));var b=$('#lrb-cai');if(b)b.innerHTML='';paint()};
var GL=[
['Opening','The first phase: develop pieces, control the centre, castle.'],['Middlegame','The phase after development, full of plans and tactics.'],['Endgame','Few pieces remain. Kings become active and pawns promote.'],
['Check','A direct attack on the king. You must respond.'],['Checkmate','The king is in check and cannot escape. The game ends.'],['Stalemate','No legal move and not in check. The game is a draw.'],
['Castling','A special move: the king goes two squares and the rook jumps over it.'],['En passant','A special pawn capture: you take a pawn that has just moved two squares.'],['Promotion','A pawn reaching the last rank becomes a queen, rook, bishop or knight.'],
['Fork','One piece attacks two or more enemy pieces at the same time.'],['Pin','A piece cannot move without exposing a more valuable piece behind it.'],['Skewer','Like a pin, but the more valuable piece is in front and must move.'],
['Discovered attack','Moving one piece reveals an attack from the piece behind it.'],['Sacrifice','Giving up material on purpose for a stronger position or attack.'],['Exchange','Trading pieces of similar value.'],
['Tempo','A unit of time, one move. Gaining a tempo means making progress with threats.'],['Zugzwang','Any move you make makes your position worse, but you must move.'],['Gambit','An opening where a pawn is offered for faster development.'],
['Blunder','A very bad mistake that loses material or the game.'],['Open file','A column with no pawns. Rooks love open files.'],['Outpost','A strong square, often for a knight, that enemy pawns cannot attack.'],
['Weak square','A square your pawns can no longer protect.'],['Passed pawn','A pawn with no enemy pawns in front of it or on neighbouring files.'],['Pawn structure','The shape formed by all the pawns on the board.'],
['Initiative','Having the power to make threats so the opponent must react.'],['Fianchetto','Developing a bishop to b2 or g2 (b7 or g7) on a long diagonal.'],['Back-rank mate','A checkmate on the first rank, often because the king is trapped by its own pawns.'],
['Opposition','Kings face each other with one square between them. A key endgame idea.'],['Material','The total value of the pieces: pawn 1, knight 3, bishop 3, rook 5, queen 9.'],['Resign','To give up the game because you are losing.']];
var STRAT=['Control the centre.','Develop your knights and bishops before you attack.','Castle early to protect your king.','Do not move the same piece twice in the opening without a reason.','Look for forks, pins and skewers before every move.','Before you move, ask: what does my opponent threaten?','Trade pieces when you are ahead, avoid trades when you are behind.','Rooks belong on open files.','In the endgame, activate your king.','A passed pawn must be pushed.'];
function root(){return $('#lrb-chc')}
function paint(){
  var r=root();if(!r)return;
  var tabs='<div class="lrb-ctabs" role="tablist">'+[['live','Live'],['glo','Glossary'],['tips','Strategy']].map(function(t){return '<button type="button" role="tab" aria-selected="'+(P.tab===t[0])+'" data-t="'+t[0]+'" class="'+(P.tab===t[0]?'on':'')+'">'+t[1]+'</button>'}).join('')+'</div>';
  var body='';
  if(P.tab==='live'){
    var c=F[0];
    body=(c?'<div class="lrb-cnow"><div class="lrb-cm">'+esc(c.who)+' · '+esc(c.n)+' '+esc(c.san)+'</div><div class="lrb-cl">'+esc(c.line)+'</div><p>'+esc(c.idea)+'</p>'+(c.phrase?'<div class="lrb-cp"><b>'+esc(c.phrase.en)+'</b><span>'+esc(c.phrase.d)+'</span><button type="button" data-a="say" data-w="'+esc(c.phrase.en)+'" aria-label="Hear it">'+IC.vol+'</button><button type="button" data-a="sv" data-w="'+esc(c.phrase.en)+'" class="'+(B.hasWord(c.phrase.en)?'on':'')+'">'+(B.hasWord(c.phrase.en)?'Saved':'+ Save')+'</button></div>':'')+'</div>':'<div class="lrb-cnow lrb-cmt"><p>Make a move. Luna will explain every move in English, so you learn chess words while you play.</p></div>')+
     '<div class="lrb-crow"><button type="button" class="lrb-cg" data-a="ask"'+(F.length?'':' disabled')+'>'+IC.spark+' Ask Luna about this move</button><button type="button" class="lrb-cg'+(P.voice?' on':'')+'" data-a="voice" aria-pressed="'+P.voice+'">'+IC.vol+' Voice '+(P.voice?'on':'off')+'</button></div><div id="lrb-cai" class="lrb-cai" aria-live="polite"></div>'+
     (F.length>1?'<div class="lrb-chist">'+F.slice(1,24).map(function(x){return '<div><i>'+esc(x.n)+' '+esc(x.san)+'</i><span>'+esc(x.line)+'</span></div>'}).join('')+'</div>':'')}
  else if(P.tab==='glo'){body='<div class="lrb-gl">'+GL.map(function(g){return '<div class="lrb-gi"><div><b>'+esc(g[0])+'</b><span>'+esc(g[1])+'</span></div><button type="button" data-a="say" data-w="'+esc(g[0])+'" aria-label="Hear '+esc(g[0])+'">'+IC.vol+'</button></div>'}).join('')+'</div>'}
  else{body='<ol class="lrb-tp">'+STRAT.map(function(t){return '<li>'+esc(t)+'</li>'}).join('')+'</ol>'}
  var keep=r.querySelector('.lrb-cai'),txt=keep?keep.innerHTML:'';
  r.innerHTML='<div class="lrb-chcard"><div class="lrb-chh">'+IC.book+'<b>Commentary</b><small>English</small></div>'+tabs+body+'</div>';
  var k2=r.querySelector('.lrb-cai');if(k2&&txt&&ai!==false)k2.innerHTML=txt
}
async function ask(){
  var box=$('#lrb-cai');if(!box||!F.length)return;box.innerHTML='<span class="lrb-sp"></span> Luna is thinking…';
  try{var sans=lastSans.slice(-14).join(' ');
    var j=await B.ai('You are Luna, a friendly chess coach who teaches English too. Reply with ONE valid JSON object only.','CEFR '+B.level()+' learner. Recent moves (SAN): '+sans+'. The last move was '+F[0].san+'. In 2 short sentences, explain the idea behind the last move and what to watch next. Use simple English. Do not invent facts about the board beyond the move list; say "probably" if unsure. JSON: {"explain":"...","word":"one chess word from your answer","meaning":"its meaning in simple English"}',{t:.4,max:350,check:function(r){return r&&r.explain}});
    box.innerHTML='<p>'+esc(j.explain)+'</p>'+(j.word?'<div class="lrb-cp"><b>'+esc(j.word)+'</b><span>'+esc(j.meaning||'')+'</span><button type="button" data-a="sv" data-w="'+esc(j.word)+'">+ Save</button></div>':'');ai=true
  }catch(e){box.textContent=e&&e.message==='noai'?'Add your AI key in AI Tutor to use this.':B.aiErr(e)}
}
document.addEventListener('click',function(e){var r=root();if(!r||!r.contains(e.target))return;var b=e.target.closest('button');if(!b)return;
  if(b.dataset.t){P.tab=b.dataset.t;B.jset(PK,P);return paint()}
  var a=b.dataset.a;if(a==='voice'){P.voice=!P.voice;B.jset(PK,P);return paint()}
  if(a==='ask')return ask();
  if(a==='say'){B.speak(b.dataset.w,{acc:'US',rate:.9});return}
  if(a==='sv'){var w=b.dataset.w;if(w&&!B.hasWord(w)){B.saveWord(w);b.classList.add('on');b.textContent='Saved';B.toast('Saved “'+w+'”')}}
});
B.chPaint=paint;setTimeout(paint,1500);setInterval(function(){var r=root();if(r&&!r.firstChild)paint()},2000)
})();

/* ===== Word Studio: picture, best example and all 14 translations for every saved word ===== */
(function(){'use strict';
var B=LRB,$=B.$,$$=B.$$,esc=B.esc,KEY='lrb_wd';
var mem=null,busy={};
function M(){if(!mem)mem=B.jget(KEY,{});return mem}
function save(){try{var k=Object.keys(mem);if(k.length>420)k.slice(0,90).forEach(function(x){delete mem[x]});B.jset(KEY,mem)}catch(e){}}
function K(w){return String(w).toLowerCase().trim()}
function enc(s){return encodeURIComponent(s)}
function ft(u,ms){var c=new AbortController(),t=setTimeout(function(){c.abort()},ms||9000);return fetch(u,{signal:c.signal}).then(function(r){clearTimeout(t);return r.ok?r.json():null},function(){clearTimeout(t);return null})}
/* ---------- pictures: Wikipedia first, then Wikimedia Commons ---------- */
function thumbPick(j){var p=j&&j.query&&j.query.pages;if(!p)return null;var a=Object.keys(p).map(function(k){return p[k]}).filter(function(x){return x.thumbnail&&x.thumbnail.source&&x.thumbnail.width>=200}).sort(function(a,b){return(a.index||9)-(b.index||9)})[0];
  return a?{src:a.thumbnail.source,href:'https://en.wikipedia.org/wiki/'+enc(String(a.title).replace(/ /g,'_')),cr:'Wikipedia'}:null}
function wikiTitle(t){return ft('https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages&piprop=thumbnail&pithumbsize=560&titles='+enc(t)).then(thumbPick)}
function wikiSearch(q){return ft('https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=4&gsrsearch='+enc(q)+'&prop=pageimages&piprop=thumbnail&pithumbsize=560').then(thumbPick)}
function commons(q){return ft('https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=10&gsrsearch='+enc(q+' filetype:bitmap')+'&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=560').then(function(j){
  var p=j&&j.query&&j.query.pages;if(!p)return null;var a=Object.keys(p).map(function(k){return p[k]}).filter(function(x){var i=x.imageinfo&&x.imageinfo[0];return i&&/jpeg|png/.test(i.mime||'')&&i.thumburl&&i.width>=400&&i.width/i.height>.7&&i.width/i.height<2.2}).sort(function(a,b){return(a.index||9)-(b.index||9)})[0];
  if(!a)return null;var i=a.imageinfo[0];return{src:i.thumburl,href:i.descriptionurl||'https://commons.wikimedia.org',cr:'Wikimedia Commons'}})}
async function findImage(w,q,wiki){
  var r=null;
  try{if(wiki)r=await wikiTitle(wiki);if(!r&&q)r=await commons(q);if(!r)r=await wikiSearch(wiki||w);if(!r&&!q)r=await commons(w)}catch(e){}
  return r}
/* ---------- meaning and the best example ---------- */
async function dictApi(w){var j=await ft('https://api.dictionaryapi.dev/v2/entries/en/'+enc(w),6000);if(!j||!j[0])return null;var m=(j[0].meanings||[])[0];if(!m)return null;var d=(m.definitions||[])[0]||{};var ex=[];(j[0].meanings||[]).forEach(function(x){(x.definitions||[]).forEach(function(y){if(y.example&&ex.length<2)ex.push(String(y.example))})});return{pos:m.partOfSpeech||'',def:d.definition||'',ex:ex}}
function aiOk(r){return r&&r.def&&Array.isArray(r.examples)&&r.examples.length}
async function aiInfo(w){
  var sys='You are an expert English lexicographer and teacher. Reply with ONE valid JSON object only.';
  var u='Word: "'+w+'". Learner level: '+B.level()+'.\nReturn JSON: {"pos":"part of speech","def":"clear simple English definition, max 16 words","examples":["two natural, vivid example sentences of 10 to 18 words in different situations; each one must make the meaning obvious from context"],"wiki":"the exact English Wikipedia article title ONLY if the word names a concrete thing, animal, place, object or well-known concept, otherwise an empty string","img":"2 to 4 words describing a concrete photo that shows the meaning, for example collapsed building rubble"}';
  return B.ai(sys,u,{t:.5,max:520,check:aiOk})}
B.wd={
  peek:function(w){return M()[K(w)]||null},
  get:function(w,full){
    var k=K(w),e=M()[k];
    if(e&&(e.ai||!full||!B.aiOn()))return Promise.resolve(e);
    var id=k+(full?'|f':'');if(busy[id])return busy[id];
    busy[id]=(async function(){
      var o=e||{pos:'',def:'',ex:[],img:undefined},ai=null;
      if(full&&B.aiOn()){try{ai=await aiInfo(w)}catch(x){ai=null}}
      if(ai){o.pos=String(ai.pos||o.pos||'');o.def=String(ai.def||'');o.ex=ai.examples.slice(0,2).map(String);o.ai=1;o.q=String(ai.img||'');o.wiki=String(ai.wiki||'')}
      else if(!o.def){var d=await dictApi(w);if(d){o.pos=d.pos;o.def=d.def;o.ex=d.ex}}
      if(o.img===undefined||(ai&&!o.imgAi)){var im=await findImage(w,o.q||'',o.wiki||'');if(im){o.img=im;o.imgAi=ai?1:0}else if(o.img===undefined)o.img=0}
      M()[k]=o;save();delete busy[id];return o})();
    return busy[id]},
  /* translations in all 14 languages, three at a time */
  tr14:function(w,cb){var L=(window.LRW&&LRW.langs)||[],i=0,run=0;(function pump(){while(run<3&&i<L.length){(function(l){run++;var h=null;try{h=LRW.hit(w,l.c)}catch(x){}
    (h?Promise.resolve(h):LRW.tr(w,l.c)).then(function(t){cb(l,t)},function(){cb(l,null)}).then(function(){run--;pump()})})(L[i++])}})()}
};
/* ---------- shared pieces ---------- */
function figure(e,cls){return e&&e.img?'<figure class="'+cls+'"><img alt="" decoding="async" src="'+esc(e.img.src)+'" onerror="this.closest(\'figure\').remove()"><a class="lrb-cr" href="'+esc(e.img.href)+'" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">'+esc(e.img.cr)+'</a></figure>':''}
function exHTML(e){if(!e||!e.ex||!e.ex.length)return'';return '<div class="lrb-ex"><small>Example</small>'+e.ex.slice(0,2).map(function(x,i){return '<p class="'+(i?'sub':'')+'">“'+esc(x)+'”</p>'}).join('')+'</div>'}
function gridHTML(){var L=(window.LRW&&LRW.langs)||[];return '<div class="lrb-g14" role="list">'+L.map(function(l){return '<div class="lrb-gc" role="listitem" data-c="'+esc(l.c)+'"><span class="fl">'+l.f+'</span><span class="ln">'+esc(l.n)+'</span><b class="tx" '+(l.rtl?'dir="rtl"':'')+'>…</b></div>'}).join('')+'</div>'}
function fillGrid(root,w){var g=root.querySelector('.lrb-g14');if(!g||g.dataset.w===w)return;g.dataset.w=w;
  B.wd.tr14(w,function(l,t){if(g.dataset.w!==w||!g.isConnected)return;var c=g.querySelector('[data-c="'+l.c+'"] .tx');if(c)c.textContent=t&&t.m?t.m:'—'})}
/* ---------- flashcards ---------- */
B.fcEnrich=function(w,front,back){
  front.dataset.w=w;back.dataset.w=w;
  function put(e){
    if(front.dataset.w!==w||!front.isConnected)return;
    $$('.lrb-fci',front).forEach(function(x){x.remove()});$$('.lrb-fxb',back).forEach(function(x){x.remove()});
    var f=figure(e,'lrb-fci');if(f){front.insertAdjacentHTML('afterbegin',f);front.classList.add('lrb-hasimg')}else front.classList.remove('lrb-hasimg');
    var hasDef=e&&(e.def||e.ex&&e.ex.length);
    back.insertAdjacentHTML('beforeend','<div class="lrb-fxb">'+(e&&e.def?'<p class="lrb-def">'+(e.pos?'<i>'+esc(e.pos)+'</i> ':'')+esc(e.def)+'</p>':'')+exHTML(e)+(hasDef||!e?'':'')+'<div class="lrb-gh2">All 14 languages</div>'+gridHTML()+'</div>');
    back.classList.add('lrb-fxon');fillGrid(back,w)}
  put(B.wd.peek(w));
  var e0=B.wd.peek(w);
  if(!e0||(!e0.ai&&B.aiOn())||e0.img===undefined)B.wd.get(w,true).then(put)
};
B.fcNext=function(w){if(w)B.wd.get(w,true)};
/* ---------- My words list ---------- */
var io=null,q=[],run=0;
function pump(){while(run<2&&q.length){var job=q.shift();run++;job().then(function(){run--;pump()},function(){run--;pump()})}}
function rowWord(r){var b=r.querySelector('.mw-w');return b&&b.dataset.w}
function paintRow(r,e){
  var t=r.querySelector('.lrb-mwi');if(t&&e&&e.img&&!t.dataset.on){t.dataset.on=1;t.style.backgroundImage='url("'+e.img.src+'")';t.classList.add('on')}
  var line=r.querySelector('.lrb-mwe');if(line&&e&&e.ex&&e.ex[0])line.textContent='“'+e.ex[0]+'”'}
function openPanel(r){
  var w=rowWord(r),p=r.querySelector('.lrb-mwp');
  if(p){p.remove();r.classList.remove('lrb-open');return}
  r.classList.add('lrb-open');p=document.createElement('div');p.className='lrb-mwp';p.innerHTML='<div class="lrb-mwl"><span class="lrb-sp"></span> Loading…</div>';r.appendChild(p);
  function show(e){if(!p.isConnected)return;p.innerHTML=figure(e,'lrb-mwf')+(e&&e.def?'<p class="lrb-def">'+(e.pos?'<i>'+esc(e.pos)+'</i> ':'')+esc(e.def)+'</p>':'')+exHTML(e)+'<div class="lrb-gh2">All 14 languages</div>'+gridHTML();fillGrid(p,w)}
  var e0=B.wd.peek(w);if(e0)show(e0);B.wd.get(w,true).then(show)}
B.mwEnrich=function(){
  var rows=$$('#mw-list .mw-row');if(!rows.length)return;
  if(!io&&'IntersectionObserver' in window)io=new IntersectionObserver(function(es){es.forEach(function(en){if(!en.isIntersecting)return;io.unobserve(en.target);var r=en.target,w=rowWord(r);if(!w)return;
    var c=B.wd.peek(w);if(c){paintRow(r,c);if(c.img!==undefined)return}
    q.push(function(){return B.wd.get(w,false).then(function(e){if(r.isConnected)paintRow(r,e)})});pump()})},{root:$('#mw-list'),rootMargin:'160px'});
  rows.forEach(function(r){if(r.dataset.lrb)return;r.dataset.lrb=1;var w=rowWord(r);if(!w)return;
    var t=document.createElement('button');t.type='button';t.className='lrb-mwi';t.setAttribute('aria-label','Show picture, example and translations for '+w);t.textContent=w[0].toUpperCase();t.onclick=function(){openPanel(r)};r.insertBefore(t,r.firstChild);
    var b=r.querySelector('.mw-w');if(b){var p=document.createElement('small');p.className='lrb-mwe';b.appendChild(p)}
    var x=document.createElement('button');x.type='button';x.className='mw-ib sm lrb-mwx';x.setAttribute('aria-label','Show 14 languages');x.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 9l6 6 6-6"/></svg>';x.onclick=function(){openPanel(r)};
    var rm=r.querySelector('.rm');r.insertBefore(x,rm||null);
    var c=B.wd.peek(w);if(c)paintRow(r,c);if(io)io.observe(r)})
};
})();

