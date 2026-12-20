/* ================= Daily Luna: an adaptive daily English trainer ================= */
(function(){'use strict';
var D=document,L=window.LAB,esc=L.esc,$=function(s,r){return (r||D).querySelector(s)};
/* ---------- content banks (work offline; AI adds personal content on top) ---------- */
/* tier 0 = A2, 1 = B1, 2 = B2+ */
var SENT=[
[0,"I usually get up at seven o'clock."],[0,"She is going to visit her grandmother tomorrow."],[0,"We have lived in this city for five years."],[0,"Could you tell me where the station is?"],[0,"He doesn't like coffee, but he loves tea."],[0,"My brother is taller than me."],[0,"They were watching a film when the phone rang."],[0,"I'd like to book a table for two, please."],[0,"What time does the train to London leave?"],[0,"If it rains tomorrow, we will stay at home."],[0,"She has never been to another country."],[0,"There are many people in the park today."],
[1,"If I had more time, I would learn another language."],[1,"The book that I borrowed from the library was fascinating."],[1,"He suggested going to the beach instead of staying inside."],[1,"I have been studying English for about two years now."],[1,"By the time we arrived, the film had already started."],[1,"She told me that she was looking for a new job."],[1,"You should have called me before you made that decision."],[1,"The meeting was postponed because the manager was ill."],[1,"Despite the heavy traffic, we arrived on time."],[1,"I'm not used to waking up so early in the morning."],[1,"He asked me whether I could help him with his homework."],[1,"It's important to eat healthy food and exercise regularly."],
[2,"Had I known about the problem earlier, I would have fixed it immediately."],[2,"The number of students who study abroad has risen dramatically over the last decade."],[2,"Not only did she finish the project on time, but she also exceeded every expectation."],[2,"Whatever you decide, I will support you completely."],[2,"The new policy is likely to have a significant impact on small businesses."],[2,"He is said to be one of the most influential architects of his generation."],[2,"Rather than complaining, we should look for a practical solution."],[2,"Having finished the report, she left the office earlier than usual."],[2,"It was not until midnight that the storm finally calmed down."],[2,"Scientists are still trying to figure out what caused the sudden change."],[2,"The more you practise speaking, the more confident you will become."],[2,"Unless we act now, the damage to the environment may become irreversible."]];
var WRONG=[
[0,"He doesn't like football.","He don't like football.","He doesn't likes football.","With he, she or it use doesn't + the base verb."],
[0,"There are three books on the table.","There is three books on the table.","There are three book on the table.","Plural nouns need “are” and a plural form."],
[0,"I went to the cinema yesterday.","I go to the cinema yesterday.","I goed to the cinema yesterday.","“Go” is irregular. The past is “went”."],
[0,"She is better than me at maths.","She is more good than me at maths.","She is gooder than me at maths.","Good becomes better. We do not add -er or more."],
[0,"How much water do you drink every day?","How many water do you drink every day?","How much waters do you drink every day?","Water is uncountable, so we say “how much”."],
[0,"We are waiting for the bus.","We are waiting the bus.","We are wait for the bus.","We wait FOR something. Present continuous: am/is/are + -ing."],
[1,"I have lived here since 2019.","I live here since 2019.","I am living here since 2019.","Use the present perfect with “since”."],
[1,"If it rains, we will cancel the picnic.","If it will rain, we will cancel the picnic.","If it rains, we would cancel the picnic.","First conditional: if + present simple, will + base verb."],
[1,"She asked me where I was going.","She asked me where was I going.","She asked me where I am going.","Reported questions use statement word order and shift the tense back."],
[1,"I'm interested in learning Spanish.","I'm interested to learn Spanish.","I'm interesting in learning Spanish.","Say “interested in” + -ing. “Interesting” describes the thing, not you."],
[1,"The film was so boring that I fell asleep.","The film was so boring than I fell asleep.","The film was such boring that I fell asleep.","Use so + adjective + that."],
[1,"He suggested that we take a taxi.","He suggested us to take a taxi.","He suggested to take us a taxi.","After suggest use a that-clause or an -ing form."],
[2,"Hardly had we sat down when the lights went out.","Hardly we had sat down when the lights went out.","Hardly had we sat down than the lights went out.","Hardly had + subject + past participle … when."],
[2,"She denied taking the money.","She denied to take the money.","She denied that she to take the money.","After deny use an -ing form."],
[2,"I wish I had studied harder.","I wish I studied harder last year.","I wish I would study harder last year.","Use wish + past perfect for regrets about the past."],
[2,"By next year, he will have finished his degree.","By next year, he will finish his degree already.","By next year, he finishes his degree.","Future perfect shows something completed before a future time."],
[2,"The report, which was written by an expert, was convincing.","The report, that was written by an expert, was convincing.","The report, what was written by an expert, was convincing.","After a comma use “which”, never “that” or “what”."],
[2,"Neither of the answers is correct.","Neither of the answers are correct.","Neither of the answers aren't correct.","Neither takes a singular verb. Never add a second negative."]];
var GAP=[
[0,"She ___ to school by bus every day.","goes",["go","going"],"Third person singular needs -s."],
[0,"We ___ dinner when you called.","were having",["are having","have"],"Past continuous for an action in progress."],
[0,"I haven't seen him ___ Monday.","since",["for","from"],"Since + a point in time."],
[0,"There isn't ___ milk in the fridge.","any",["some","a"],"Use any in negatives."],
[0,"He is the ___ student in our class.","tallest",["taller","most tall"],"Short adjectives take -est."],
[0,"Can you pass me ___ salt, please?","the",["a","an"],"We mean one specific thing, so we use “the”."],
[1,"I wish I ___ more free time.","had",["have","would have"],"Wish + past simple for present wishes."],
[1,"She suggested ___ a break.","taking",["to take","take"],"Suggest + -ing."],
[1,"The man ___ lives next door is a doctor.","who",["which","whose"],"Use “who” for people."],
[1,"We ___ the project by Friday.","will have finished",["will finish","finished"],"Future perfect: done before a future time."],
[1,"You ___ smoke here. It's forbidden.","mustn't",["don't have to","needn't"],"Mustn't = it is not allowed."],
[1,"He asked me if I ___ coffee.","wanted",["want","will want"],"Reported speech shifts the tense back."],
[2,"___ the weather been better, we would have gone hiking.","Had",["If","Should"],"Inverted third conditional."],
[2,"The results were ___ than we expected.","far better",["the best","more better"],"Far + comparative adds emphasis."],
[2,"She insisted ___ paying for dinner.","on",["to","for"],"Insist on + -ing."],
[2,"It is high time we ___ the problem.","solved",["solve","will solve"],"It's high time + past simple."],
[2,"He behaves as if he ___ everything.","knew",["knows","has known"],"As if + past simple for an unreal situation."],
[2,"The proposal, ___ was rejected, had many flaws.","which",["that","what"],"Non-defining clause: comma + which."]];
var READ=[
[0,"Tom's morning","Tom wakes up at six every morning. He drinks a glass of water and goes for a short run in the park. After that he has breakfast with his sister. They usually eat eggs and toast. At eight o'clock Tom takes the bus to work. He works in a small bookshop near the station.",[["What does Tom do first after waking up?",["Runs in the park","Drinks water","Eats eggs"],1],["How does Tom go to work?",["By bus","On foot","By car"],0],["Where does Tom work?",["In a bank","In a bookshop","In a school"],1]]],
[1,"The silent library","Last month, the town opened a library where nobody is allowed to speak. At first, many residents thought the idea was strange, but it quickly became popular among students. Visitors communicate using small notes, and even the librarians write instead of talk. The mayor says the project helps people concentrate, although some critics argue that it makes the library less friendly.",[["Why does the mayor support the project?",["It helps people concentrate","It saves money","It teaches sign language"],0],["Which group likes it most?",["Librarians","Students","Critics"],1],["What do critics say?",["It is too expensive","It is less friendly","It is too crowded"],1]]],
[2,"Remote work","Remote work, once considered a perk, has become a permanent feature of many industries. Supporters point to higher productivity and a better work-life balance, whereas opponents warn that isolation can erode team spirit and make it harder for newcomers to learn from colleagues. Interestingly, several firms that rushed to abandon their offices are now introducing hybrid models, which attempt to combine flexibility with face-to-face collaboration.",[["What do hybrid models try to do?",["Combine flexibility and collaboration","Reduce salaries","Replace managers"],0],["Which risk do opponents mention?",["Lower salaries","Weaker team spirit","Longer commutes"],1],["What have some firms done?",["Closed completely","Reconsidered abandoning offices","Banned remote work for ever"],1]]]];
var PROMPTS=[["Write one sentence about your weekend plans using the word “probably”.","probably"],["Write one sentence about a person you admire using “because”.","because"],["Describe your city in one sentence using “although”.","although"],["Write a sentence about your goal using “in order to”.","in order to"],["Write one sentence about yesterday using “while”.","while"],["Give someone advice using “should”.","should"]];
/* ---------- helpers ---------- */
function hash(s){s=String(s);var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rngf(seed){var a=seed>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function shuffle(a,r){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(r()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function pick(a,r){return a[Math.floor(r()*a.length)]}
function norm(s){return String(s||'').toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9' ]+/g,' ').replace(/\s+/g,' ').trim()}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function sim(a,b){var x=norm(a).split(' ').filter(Boolean),y=norm(b).split(' ').filter(Boolean);if(!y.length)return 0;
 var n=x.length,m=y.length,d=[],i,j;for(i=0;i<=n;i++){d[i]=[i]}for(j=1;j<=m;j++)d[0][j]=j;
 for(i=1;i<=n;i++)for(j=1;j<=m;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(x[i-1]===y[j-1]?0:1));
 return clamp(1-d[n][m]/Math.max(n,m),0,1)}
function speak(t,rate){try{if(window.speechSynthesis){speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=rate||.95;speechSynthesis.speak(u);return}}catch(e){}L.say(t,'en-US')}
var SR=window.SpeechRecognition||window.webkitSpeechRecognition;
/* ---------- skills & CEFR ---------- */
var SKILLS=['listening','speaking','pronunciation','reading','writing','vocab','grammar'];
var SKN={listening:'Listening',speaking:'Speaking',pronunciation:'Pronunciation',reading:'Reading',writing:'Writing',vocab:'Vocabulary',grammar:'Grammar'};
var SKC={listening:'#22d3ee',speaking:'#fb7185',pronunciation:'#f472b6',reading:'#a78bfa',writing:'#fbbf24',vocab:'#34d399',grammar:'#60a5fa'};
function cefr(v){return v<18?'A1':v<36?'A2':v<54?'B1':v<72?'B2':v<88?'C1':'C2'}
function tier(v){return v<38?0:v<62?1:2}
function n100(v){v=+v;if(!v&&v!==0)return null;return v<=9?v/9*100:clamp(v,0,100)}
function U(){return L.U()}
function save(){try{pfSave()}catch(e){}}
function S(){var u=U();var d=u.dl=u.dl||{};
 if(!d.sk){var p=u.placement||{},base={A1:12,A2:28,B1:45,B2:64,C1:80,C2:92}[p.cefr]||38,g=n100(p.g),r=n100(p.r),s=n100(p.s);
  d.sk={listening:base,speaking:s!=null?clamp(s*.9,5,95):base-3,reading:r!=null?clamp(r*.9,5,95):base,writing:base-2,vocab:base,grammar:g!=null?clamp(g*.9,5,95):base};
  d.placed=!!p.cefr}
 SKILLS.forEach(function(k){if(typeof d.sk[k]!=='number')d.sk[k]=k==='pronunciation'?(typeof d.sk.speaking==='number'?d.sk.speaking:40):40});
 if(!d.base){d.base={};SKILLS.forEach(function(k){d.base[k]=d.sk[k]});d.baseAt=L.today()}
 if(!d.since)d.since=L.today();
 {var bk=Object.keys(d.bonus||{}).sort();while(bk.length>30)delete d.bonus[bk.shift()]}
 d.xp=d.xp||0;d.streak=d.streak||0;d.last=d.last||'';d.hist=d.hist||{};d.acc=d.acc||{};d.bonus=d.bonus||{};d.tot=d.tot||0;return d}
function overall(d){d=d||S();var s=0;SKILLS.forEach(function(k){s+=d.sk[k]});return s/SKILLS.length}
function yday(){var t=new Date();t.setDate(t.getDate()-1);try{var o=t.getTimezoneOffset()*6e4;return new Date(t.getTime()-o).toISOString().slice(0,10)}catch(e){return''}}
/* ---------- exercise types ---------- */
var T={
 match:{sk:['vocab'],lbl:'Match the words',ord:1},
 listen:{sk:['listening'],lbl:'Listen and choose',ord:2},
 gap:{sk:['grammar','vocab'],lbl:'Fill the gap',ord:3},
 correct:{sk:['grammar'],lbl:'Find the correct sentence',ord:3},
 join:{sk:['grammar','reading'],lbl:'Join the halves',ord:4},
 wordorder:{sk:['grammar','writing'],lbl:'Build the sentence',ord:4},
 read:{sk:['reading'],lbl:'Read and answer',ord:5},
 dictate:{sk:['listening','writing'],lbl:'Dictation',ord:5},
 say:{sk:['speaking','pronunciation'],lbl:'Say it aloud',ord:6},
 camsay:{sk:['speaking','pronunciation'],lbl:'Talk to the camera',ord:6},
 camshow:{sk:['speaking','vocab'],lbl:'Show and tell',ord:6},
 write:{sk:['writing','vocab'],lbl:'Use it in a sentence',ord:7,ai:1},
 think:{sk:['writing','speaking'],lbl:'Think in English',ord:7,ai:1}};
var STYLE={games:{match:1.5,join:1.5,wordorder:1.5,listen:1.2,correct:1.2},speak:{say:1.8,think:1.5,dictate:1.2,write:1.2},study:{read:1.7,listen:1.4,gap:1.3,dictate:1.3},mixed:{}};
function aiOn(){try{return !!aiKey()}catch(e){return false}}
/* ---------- the AI pack: personal content for today ---------- */
var PACK=null;
function facts(d){var u=U(),sv=(u.savedWords||[]).slice(-12),er=[];try{er=L.err.active().slice(0,6).map(function(e){return {said:e.t,right:e.fix}})}catch(e){}
 var film=[];try{film=JSON.parse(localStorage.getItem('lr_cinema_cards')||'[]').slice(0,8).map(function(c){return c.w})}catch(e){}
 var due=[];try{due=(window.SRS?SRS.list().slice(0,8):[])}catch(e){}
 return {first_name:String(u.name||'').split(' ')[0],goal:u.target||'',levels:SKILLS.reduce(function(o,k){o[k]=cefr(d.sk[k])+' ('+Math.round(d.sk[k])+'/100)';return o},{}),mother_tongue:L.LN[L.lang()],recent_saved_words:sv,film_words:film,due_words:due,common_mistakes:er,weakest:SKILLS.slice().sort(function(a,b){return d.sk[a]-d.sk[b]}).slice(0,2),interests:interests(d)}}
async function buildPack(d){
 if(PACK&&PACK.day===L.today())return PACK;var pk=d.pack;if(pk&&pk.day===L.today()){PACK=pk;return pk}
 if(!aiOn())return null;
 var lg=L.LN[L.lang()],lv=tier(overall(d));
 try{var j=await L.ai('You are Luna, an expert English coach. Create TODAY\'s personal practice pack for ONE learner. Use their facts: reuse their saved words; if interests are given, quietly build the topics of the sentences around them (never mention that you know their interests); film words and mistakes inside the sentences when natural. Keep sentences natural, 6-14 words, level-appropriate (A2/B1/B2 per the skill levels, a mix centred on the learner). Reply JSON ONLY:\n{"focus":"today\'s theme, max 5 words","hello":"2 short warm spoken sentences; use the first name once if given","sentences":[{"en":"","t":0|1|2}],"wrong":[{"ok":"correct sentence","bad":["wrong version 1 (one grammar error)","wrong version 2 (a different error)"],"note":"max 14 words explaining the rule"}],"gap":[{"s":"sentence with ___","a":"answer","d":["wrong 1","wrong 2"],"note":""}],"match":[{"en":"word","tr":"translation into '+lg+'"}],"read":{"title":"","text":"60-90 word passage","qs":[{"q":"","o":["","",""],"a":0}]},"write":[{"p":"one sentence-writing task using a target word","w":"target word"}],"think":[{"src":"a short everyday sentence in '+lg+'","en":"the most natural English"}]}\nCounts: sentences 10, wrong 3, gap 3, match 5, read 1 (3 questions), write 2, think 2. Never use markdown.',JSON.stringify(facts(d)),{max:2200,t:.7,ms:45000});
  if(j&&j.sentences){j.day=L.today();d.pack=j;PACK=j;save();return j}}catch(e){}
 return null}
/* ---------- exercise generators ---------- */
function usedSet(ses,k){ses.used=ses.used||{};ses.used[k]=ses.used[k]||[];return ses.used[k]}
function fresh(arr,ses,k,r,t){var u=usedSet(ses,k),ok=arr.map(function(x,i){return i}).filter(function(i){return u.indexOf(i)<0&&(t==null||arr[i][0]===t)});if(!ok.length)ok=arr.map(function(x,i){return i}).filter(function(i){return t==null||arr[i][0]===t});if(!ok.length)ok=arr.map(function(x,i){return i});var i=pick(ok,r);u.push(i);return arr[i]}
function sentFor(ses,r,t,key){var pk=PACK&&PACK.sentences;if(pk&&pk.length&&r()<.65){var c=pk.filter(function(x){return x&&x.en&&x.en.split(' ').length>=4&&(x.t==null||Math.abs(x.t-t)<=1)});if(c.length){var u=usedSet(ses,'ps'),ci=c.map(function(_,i){return i}).filter(function(i){return u.indexOf(c[i].en)<0});if(ci.length){var x=c[pick(ci,r)];u.push(x.en);return x.en}}}
 return fresh(SENT,ses,key||'s',r,t)[1]}
var GEN={
 wordorder:function(ses,r,t){var s=sentFor(ses,r,t,'wo'),w=s.replace(/[.?!]$/,'').split(' '),end=s.slice(-1);if(!/[.?!]/.test(end))end='';var sh,n=0;do{sh=shuffle(w,r)}while(sh.join(' ')===w.join(' ')&&n++<5);return{words:sh,answer:s,punct:end}},
 correct:function(ses,r,t){var x=fresh(WRONG,ses,'wr',r,t),pk=PACK&&PACK.wrong;if(pk&&pk.length&&r()<.6){var q=pk[Math.floor(r()*pk.length)];if(q&&q.ok&&q.bad&&q.bad.length>=2)x=[t,q.ok,q.bad[0],q.bad[1],q.note||'']}
  var o=shuffle([x[1],x[2],x[3]],r);return{opts:o,ans:o.indexOf(x[1]),note:x[4]}},
 gap:function(ses,r,t){var x=fresh(GAP,ses,'gp',r,t),pk=PACK&&PACK.gap;if(pk&&pk.length&&r()<.6){var q=pk[Math.floor(r()*pk.length)];if(q&&q.s&&q.s.indexOf('___')>=0&&q.a&&q.d&&q.d.length>=2)x=[t,q.s,q.a,q.d,q.note||'']}
  var o=shuffle([x[2]].concat(x[3].slice(0,2)),r);return{s:x[1],opts:o,ans:o.indexOf(x[2]),note:x[4]}},
 join:function(ses,r,t){var out=[],g=0;while(out.length<3&&g++<12){var s=sentFor(ses,r,t,'jn'),w=s.split(' ');if(w.length<6)continue;var k=Math.max(2,Math.floor(w.length/2));var a=w.slice(0,k).join(' '),b=w.slice(k).join(' ');if(out.some(function(p){return p[0]===a}))continue;out.push([a,b])}return{pairs:out}},
 listen:function(ses,r,t){var s=sentFor(ses,r,t,'ls'),others=[],g=0;while(others.length<2&&g++<14){var o=sentFor(ses,r,t,'lo');if(o!==s&&others.indexOf(o)<0)others.push(o)}var o=shuffle([s].concat(others),r);return{text:s,opts:o,ans:o.indexOf(s)}},
 dictate:function(ses,r,t){return{text:sentFor(ses,r,Math.min(t,1),'dc')}},
 say:function(ses,r,t){return{text:sentFor(ses,r,t,'sy')}},
 read:function(ses,r,t){var pk=PACK&&PACK.read;if(pk&&pk.text&&pk.qs&&pk.qs.length&&!ses.usedRead){ses.usedRead=1;return{title:pk.title||'Today\'s reading',text:pk.text,qs:pk.qs.slice(0,3).map(function(q){var c=q.o[q.a],o=shuffle(q.o,r);return[q.q,o,o.indexOf(c)]})}}
  var x=fresh(READ,ses,'rd',r,t);return{title:x[1],text:x[2],qs:x[3].map(function(q){var c=q[1][q[2]],o=shuffle(q[1],r);return[q[0],o,o.indexOf(c)]})}},
 write:function(ses,r,t){var pk=PACK&&PACK.write;if(pk&&pk.length&&r()<.8){var q=pk[Math.floor(r()*pk.length)];if(q&&q.p)return{p:q.p,w:q.w||''}}var x=pick(PROMPTS,r);return{p:x[0],w:x[1]}},
 think:function(ses,r,t){var pk=PACK&&PACK.think;if(!pk||!pk.length)return null;var q=pk[Math.floor(r()*pk.length)];if(!q||!q.src||!q.en)return null;return{src:q.src,en:q.en}}};
/* matching needs words + translations in the learner's language (may be async) */
async function genMatch(ses,r,t){var lg=L.lang(),pk=PACK&&PACK.match;
 if(pk&&pk.length>=4&&!ses.usedMatch){ses.usedMatch=1;return{pairs:pk.slice(0,5).map(function(x){return[x.en,x.tr]}),aud:1}}
 var lv=['A2','B1','B2','C1'][Math.min(3,t+(r()<.4?1:0))],words=[];try{words=Object.keys(miniLvl).filter(function(k){return miniLvl[k]===lv&&/^[a-z]{3,}$/.test(k)})}catch(e){}
 if(words.length<8)try{words=Object.keys(miniUz).filter(function(k){return /^[a-z]{3,}$/.test(k)})}catch(e){}
 var u=usedSet(ses,'mw');words=shuffle(words.filter(function(w){return u.indexOf(w)<0}),r).slice(0,5);if(words.length<4)return null;words.forEach(function(w){u.push(w)});
 var res=await Promise.all(words.map(async function(w){var m='';try{if(lg==='uz')m=(miniUz[w]||'').split(',')[0].trim();else if(window.LRW){var x=await Promise.race([LRW.tr(w,lg),new Promise(function(_,no){setTimeout(no,6000)})]);m=x&&x.m||''}}catch(e){}return[w,m]}));
 res=res.filter(function(p){return p[1]});if(res.length<4)return null;return{pairs:res,aud:1}}
async function make(type,ses,d,st){var r=rngf(hash(L.today()+type+(ses.n||0)+Math.random())),sk=T[type].sk[0],t=tier(d.sk[sk]),forced=st&&st.ft!=null;
 if(!forced&&d.acc[type]&&d.acc[type].n>=4&&d.acc[type].s/d.acc[type].n<.45)t=Math.max(0,t-1);if(forced)t=st.ft;
 ses.n=(ses.n||0)+1;var x=null;try{x=type==='match'?await genMatch(ses,r,t):await GEN[type](ses,r,t,st)}catch(e){x=null}
 if(x){x.type=type;x.tier=t}return x}
/* ---------- session planning ---------- */
function minutes(d){return (d.pref&&d.pref.min)||15}
function stepsFor(d){return minutes(d)<=10?6:minutes(d)>=30?10:8}
function planSteps(d){var r=rngf(hash(L.today()+(U().name||'')+d.tot)),n=stepsFor(d),sty=STYLE[(d.pref&&d.pref.style)||'mixed']||{},ai=aiOn(),can=SR||false,w={},types=Object.keys(T).filter(function(k){return (!T[k].ai||ai||k==='write')&&k.indexOf('cam')!==0});
 var last=(d.lastTypes||[]);
 types.forEach(function(k){var need=0;T[k].sk.forEach(function(s){need+=(100-d.sk[s])/100});need/=T[k].sk.length;var x=.35+need;x*=(sty[k]||1);if(last.indexOf(k)>=0)x*=.6;if(k==='say'&&!can)x*=.5;if(k==='think'&&!ai)x=0;w[k]=x});
 var out=[],cnt={};
 function add(k){out.push(k);cnt[k]=(cnt[k]||0)+1}
 add(r()<.5?'match':'listen');
 if(can)add('say');else if(ai)add('think');
 ['grammar','listening','writing'].forEach(function(s){});
 var guard=0;while(out.length<n&&guard++<80){var tot=0,ks=types.filter(function(k){return (cnt[k]||0)<2&&w[k]>0});if(!ks.length)break;ks.forEach(function(k){tot+=w[k]*((cnt[k]||0)?.5:1)});var p=r()*tot,c=ks[ks.length-1];for(var i=0;i<ks.length;i++){var a=w[ks[i]]*((cnt[ks[i]]||0)?.5:1);if(p<a){c=ks[i];break}p-=a}add(c)}
 if(!out.some(function(k){return T[k].sk.indexOf('reading')>=0})&&n>=8)out[out.length-1]='read';
 out.sort(function(a,b){return T[a].ord-T[b].ord||0});
 out=camMix(d,out,r);return out.map(function(k,i){return{id:'s'+i,type:k,done:0}})}
/* ---------- bonus quests: the rest of the site, connected ---------- */
function weakGrammar(){try{var sc=JSON.parse(localStorage.getItem('lunarise_grammar_scores')||'{}'),m=(Array.isArray(grammarModules)?grammarModules:[]).filter(function(x){return sc[x.id]!=null&&sc[x.id]<70});if(m.length)return m[0].id;var all=Array.isArray(grammarModules)?grammarModules:[];return all.length?all[Math.floor(hash(L.today())%Math.min(all.length,30))].id:null}catch(e){return null}}
var BON={
 words:{t:'Daily words with Luna',s:'Learn, play, then say new words to Luna',run:function(){try{LRDW.open()}catch(e){}}},
 cards:{t:'Review your flashcards',s:'Words that are due, spaced for memory',run:function(){try{fcOpen()}catch(e){}},ev:function(k){return k==='cards'}},
 errors:{t:'Beat your Error Bank',s:'A boss fight made from your own mistakes',run:function(){L.apps.errors()}},
 grammar:{t:'Take a grammar quiz',s:'One topic that needs work',run:function(){var id=weakGrammar();try{navigateTo('grammar');if(id!=null)setTimeout(function(){try{openGrammarLesson(id);setTimeout(function(){try{setGrammarTab('quiz')}catch(e){}},160)}catch(e){}},140)}catch(e){}}},
 reading:{t:'Read in Reading Lab',s:'One passage with exam questions',run:function(){try{navigateTo('reading')}catch(e){}},ev:function(k,x){return k==='exam'&&/^Reading Lab/.test(x)}},
 shadow:{t:'Shadowing practice',s:'Repeat after the speaker, match the rhythm',run:function(){try{pfPractice('ielts','shadowing')}catch(e){try{navigateTo('certificates')}catch(x){}}},ev:function(k,x){return k==='exam'&&/^Shadowing/.test(x)}},
 mock:{t:'Mini mock test',s:'IELTS & CEFR practice for your weakest skill',run:function(){try{navigateTo('certificates')}catch(e){}},ev:function(k,x){return k==='exam'}},
 tutor:{t:'Talk to the AI Tutor',s:'Ask one real question, get a real answer',run:function(){try{navigateTo('ai-chat')}catch(e){}},ev:function(k){return k==='ai'}},
 game:{t:'Play a game',s:'Galaxy Rush, Chess Arena and more',run:function(){try{navigateTo('games')}catch(e){}},ev:function(k){return k==='game'}},
 music:{t:'Listen to music',s:'Let English sink in. Sing along to one song.',run:function(){try{navigateTo('dashboard');setTimeout(function(){var m=D.getElementById('lr-music')||D.querySelector('[data-k="music"]');m&&m.scrollIntoView({behavior:'smooth',block:'center'})},200)}catch(e){}}},
 story:{t:'Solve a Detective Story',s:'Interview suspects in English',run:function(){L.apps.story()}},
 reels:{t:'Swipe Micro Lessons',s:'Four 30-second lessons',run:function(){L.apps.reels()}},
 think:{t:'Think in English',s:'Say it the way natives do',run:function(){L.apps.think()}},
 scan:{t:'Scan your room',s:'Learn 8 words from one photo',run:function(){L.apps.scan()}},
 path:{t:'Open your 90-Day Path',s:'Today\'s plan from the roadmap',run:function(){L.apps.path()}},
 cam:{t:'Talk to the camera',s:'30 seconds of speaking, face to face',run:function(){start('speaking')}},
 movies:{t:'Watch with smart subtitles',s:'Tap words in a film and save them',run:function(){try{navigateTo('movies')}catch(e){}}}};


/* ---------- exercise renderers: each returns {check()} and calls api.ready(bool) ---------- */
var IC=L.IC,COL=['#7c8cff','#22d3ee','#fbbf24','#fb7185','#34d399'];
function mcq(host,opts,api,extra){var sel=-1;host.innerHTML=(extra||'')+'<div class="dl-opts">'+opts.map(function(o,i){return '<button type="button" class="lab-opt dl-o" data-i="'+i+'">'+esc(o)+'</button>'}).join('')+'</div>';
 host.querySelectorAll('.dl-o').forEach(function(b){b.onclick=function(){sel=+b.dataset.i;host.querySelectorAll('.dl-o').forEach(function(x){x.classList.remove('sel')});b.classList.add('sel');L.buzz(6);api.ready(true)}});
 return {get:function(){return sel},mark:function(a){var bs=host.querySelectorAll('.dl-o');bs.forEach(function(x,i){x.disabled=true;if(i===a)x.classList.add('ok');else if(i===sel)x.classList.add('no')})}}}
var R={
 wordorder:function(host,d,api){var pool=d.words.map(function(w,i){return{w:w,i:i}}),ch=[];
  host.innerHTML='<div class="dl-ans" id="dl-a"></div><div class="dl-pool" id="dl-p"></div>';var A=$('#dl-a',host),P=$('#dl-p',host);
  function paint(){A.innerHTML=ch.length?ch.map(function(c,k){return '<button type="button" class="dl-chip on" data-k="'+k+'">'+esc(c.w)+'</button>'}).join(''):'<span class="dl-ph">Tap the words in the right order</span>';P.innerHTML=pool.map(function(c,k){return '<button type="button" class="dl-chip" data-k="'+k+'">'+esc(c.w)+'</button>'}).join('');
   A.querySelectorAll('.dl-chip').forEach(function(b){b.onclick=function(){pool.push(ch.splice(+b.dataset.k,1)[0]);L.buzz(5);paint()}});P.querySelectorAll('.dl-chip').forEach(function(b){b.onclick=function(){ch.push(pool.splice(+b.dataset.k,1)[0]);L.buzz(5);paint()}});api.ready(!pool.length)}
  paint();return{check:function(){var u=ch.map(function(c){return c.w}).join(' ')+(d.punct||'');var ok=norm(u)===norm(d.answer),s=ok?1:(sim(u,d.answer)>=.85?.5:0);return{ok:ok,score:s,shown:d.answer,say:d.answer,wrong:ok?null:{t:u,fix:d.answer,why:'Word order'}}}}},
 correct:function(host,d,api){var m=mcq(host,d.opts,api);return{check:function(){var ok=m.get()===d.ans;m.mark(d.ans);return{ok:ok,score:ok?1:0,shown:d.opts[d.ans],say:d.opts[d.ans],note:d.note,wrong:ok?null:{t:d.opts[m.get()],fix:d.opts[d.ans],why:d.note}}}}},
 gap:function(host,d,api){var m=mcq(host,d.opts,api,'<p class="dl-sent">'+esc(d.s).replace('___','<span class="dl-blank">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span>')+'</p>');return{check:function(){var ok=m.get()===d.ans;m.mark(d.ans);var full=d.s.replace('___',d.opts[d.ans]);return{ok:ok,score:ok?1:0,shown:full,say:full,note:d.note,wrong:ok?null:{t:d.s.replace('___',d.opts[m.get()]),fix:full,why:d.note}}}}},
 listen:function(host,d,api){var m=mcq(host,d.opts,api,'<div class="dl-play"><button type="button" class="dl-big" id="dl-pl" aria-label="Play">'+IC.say+'</button><button type="button" class="lab-chip" id="dl-sl">Slow</button></div>');
  $('#dl-pl',host).onclick=function(){speak(d.text,.95)};$('#dl-sl',host).onclick=function(){speak(d.text,.6)};setTimeout(function(){speak(d.text,.95)},350);
  return{check:function(){var ok=m.get()===d.ans;m.mark(d.ans);return{ok:ok,score:ok?1:0,shown:d.text,say:d.text,wrong:ok?null:{t:d.opts[m.get()],fix:d.text,why:'Listening'}}}}},
 dictate:function(host,d,api){host.innerHTML='<div class="dl-play"><button type="button" class="dl-big" id="dl-pl" aria-label="Play">'+IC.say+'</button><button type="button" class="lab-chip" id="dl-sl">Slow</button></div><textarea id="dl-t" rows="3" placeholder="Type what you hear…" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea>';
  $('#dl-pl',host).onclick=function(){speak(d.text,.9)};$('#dl-sl',host).onclick=function(){speak(d.text,.6)};setTimeout(function(){speak(d.text,.9)},350);var t=$('#dl-t',host);t.oninput=function(){api.ready(t.value.trim().length>2)};
  return{check:function(){var s=sim(t.value,d.text),ok=s>=.9;return{ok:ok,score:s>=.9?1:s>=.7?.6:s>=.5?.3:0,shown:d.text,say:d.text,note:ok?'':'You matched '+Math.round(s*100)+'% of the words.',wrong:ok?null:{t:t.value.trim(),fix:d.text,why:'Dictation'}}}}},
 say:function(host,d,api){var best=-1,heard='';host.innerHTML='<p class="dl-sent">'+esc(d.text)+'</p><div class="dl-play"><button type="button" class="lab-chip" id="dl-pl">'+IC.say+' Listen</button>'+(SR?'<button type="button" class="dl-big rec" id="dl-mc" aria-label="Record">'+IC.mic+'</button>':'')+'</div><p class="dl-heard" id="dl-h"></p>'+(SR?'':'<div class="dl-self"><button type="button" class="lab-opt" data-v=".75">I said it clearly</button><button type="button" class="lab-opt" data-v=".4">I need more practice</button></div>');
  $('#dl-pl',host).onclick=function(){speak(d.text,.9)};
  if(SR){var mc=$('#dl-mc',host);mc.onclick=function(){if(mc.__r){try{mc.__r.stop()}catch(e){}return}var r=new SR();r.lang='en-US';r.interimResults=false;r.maxAlternatives=3;mc.__r=r;mc.classList.add('live');
   r.onresult=function(e){var alts=[];for(var i=0;i<e.results[0].length;i++)alts.push(e.results[0][i].transcript);var sc=0,bt='';alts.forEach(function(a){var s=sim(a,d.text);if(s>sc){sc=s;bt=a}});heard=bt||alts[0]||'';best=Math.max(best,sc);$('#dl-h',host).innerHTML='I heard: <b>'+esc(heard)+'</b> · '+Math.round(sc*100)+'% match'+(sc<.8?'. Tap the mic to try again.':'');api.ready(true)};
   r.onend=function(){mc.__r=null;mc.classList.remove('live');if(best<0)$('#dl-h',host).textContent='I did not hear you. Check the microphone and try again.'};r.onerror=function(){mc.__r=null;mc.classList.remove('live')};try{r.start()}catch(e){mc.__r=null}}}
  else host.querySelectorAll('.dl-self .lab-opt').forEach(function(b){b.onclick=function(){best=+b.dataset.v;host.querySelectorAll('.dl-self .lab-opt').forEach(function(x){x.classList.remove('sel')});b.classList.add('sel');api.ready(true)}});
  return{check:function(){var ok=best>=.8;return{ok:ok,score:best>=.9?1:best>=.8?.85:best>=.6?.55:.25,shown:d.text,say:d.text,note:SR?'You matched '+Math.round(best*100)+'% of the sentence.':'',wrong:ok?null:{t:heard||'(spoken)',fix:d.text,why:'Speaking'}}}}},
 read:function(host,d,api){var ans=[];host.innerHTML='<div class="dl-pass"><b>'+esc(d.title)+'</b><p>'+esc(d.text)+'</p><button type="button" class="lab-chip" id="dl-pl">'+IC.say+' Listen</button></div>'+d.qs.map(function(q,i){return '<div class="dl-q2" data-q="'+i+'"><p>'+esc(q[0])+'</p>'+q[1].map(function(o,k){return '<button type="button" class="lab-opt dl-o" data-k="'+k+'">'+esc(o)+'</button>'}).join('')+'</div>'}).join('');
  $('#dl-pl',host).onclick=function(){speak(d.text,.9)};
  host.querySelectorAll('.dl-q2').forEach(function(q){q.querySelectorAll('.dl-o').forEach(function(b){b.onclick=function(){ans[+q.dataset.q]=+b.dataset.k;q.querySelectorAll('.dl-o').forEach(function(x){x.classList.remove('sel')});b.classList.add('sel');L.buzz(6);api.ready(d.qs.every(function(_,i){return ans[i]!=null}))}})});
  return{check:function(){var c=0,w=[];d.qs.forEach(function(q,i){var qe=host.querySelectorAll('.dl-q2')[i];qe.querySelectorAll('.dl-o').forEach(function(x,k){x.disabled=true;if(k===q[2])x.classList.add('ok');else if(k===ans[i])x.classList.add('no')});if(ans[i]===q[2])c++;else w.push(q[0])});var s=c/d.qs.length;return{ok:s>=.67,score:s,shown:c+' of '+d.qs.length+' correct',noscroll:1}}}},
 write:function(host,d,api){host.innerHTML='<p class="dl-sent">'+esc(d.p)+'</p>'+(d.w?'<p class="dl-hint">Use: <b>'+esc(d.w)+'</b></p>':'')+'<textarea id="dl-t" rows="3" placeholder="Write your sentence…" autocomplete="off"></textarea>';var t=$('#dl-t',host);t.oninput=function(){api.ready(t.value.trim().split(/\s+/).length>=3)};
  return{check:async function(){var txt=t.value.trim();
   try{var j=await L.ai('You are a kind English teacher for a learner at level '+cefr(S().sk.writing)+'. Judge the learner\'s sentence for the task. Reply JSON ONLY: {"score":0-1 (1 = natural and correct and uses the target word),"feedback":"one short sentence in English","better":"a corrected or more natural version, or empty if already perfect","why":"the rule in max 10 words or empty"}.','Task: '+d.p+'\nTarget word: '+(d.w||'none')+'\nSentence: '+txt,{max:260,t:.2});
    var s=clamp(+j.score||0,0,1),ok=s>=.75;return{ok:ok,score:s,shown:j.better||txt,say:j.better||txt,note:j.feedback||'',wrong:ok?null:{t:txt,fix:j.better||'',why:j.why||j.feedback||''}}}
   catch(e){var has=!d.w||norm(txt).indexOf(norm(d.w))>=0,n=txt.split(/\s+/).length,s=(has&&n>=5)?.7:.4;return{ok:s>=.7,score:s,shown:txt,note:has?'Saved. Connect AI to get detailed feedback.':'Try to use “'+d.w+'” in your sentence.'}}}}},
 think:function(host,d,api){host.innerHTML='<p class="dl-sent">'+esc(d.src)+'</p><p class="dl-hint">Say it in natural English.</p><textarea id="dl-t" rows="2" placeholder="Type it in English…" autocomplete="off"></textarea>';var t=$('#dl-t',host);t.oninput=function(){api.ready(t.value.trim().length>2)};
  return{check:async function(){var txt=t.value.trim();
   try{var j=await L.ai('You are a kind English coach. The learner translated a sentence from '+L.LN[L.lang()]+' into English. Judge if it is natural and correct (not just understandable). Reply JSON ONLY: {"score":0-1,"feedback":"one short sentence","why":"the rule or the unnatural part in max 12 words, or empty"}.','Original: '+d.src+'\nNative version: '+d.en+'\nLearner: '+txt,{max:200,t:.2});var s=clamp(+j.score||0,0,1),ok=s>=.75;return{ok:ok,score:s,shown:d.en,say:d.en,note:j.feedback||'',wrong:ok?null:{t:txt,fix:d.en,why:j.why||j.feedback||''}}}
   catch(e){var s=sim(txt,d.en),ok=s>=.7;return{ok:ok,score:s>=.7?.85:s>=.5?.5:.25,shown:d.en,say:d.en,wrong:ok?null:{t:txt,fix:d.en,why:'Think in English'}}}}}},
 match:function(host,d,api){return pairing(host,d.pairs,api,true,d.aud)},
 join:function(host,d,api){return pairing(host,d.pairs,api,false,0)}};
function pairing(host,pairs,api,short,aud){var rs=shuffle(pairs.map(function(p,i){return{t:p[1],i:i}}),rngf(hash(pairs.join('|')+Math.random()))),sel=null,map={};
 host.innerHTML='<p class="dl-hint">Tap one on the left, then its partner on the right.</p><div class="dl-pr'+(short?' sh':'')+'"><div id="dl-l"></div><div id="dl-r"></div></div>';var Lc=$('#dl-l',host),Rc=$('#dl-r',host);
 function paint(){Lc.innerHTML=pairs.map(function(p,i){var m=map[i]!=null,c=m?COL[Object.keys(map).indexOf(String(i))%5]:'';return '<button type="button" class="dl-pi'+(sel===i?' sel':'')+(m?' pd':'')+'" data-i="'+i+'" style="'+(m?'--c:'+c:'')+'">'+esc(p[0])+'</button>'}).join('');
  Rc.innerHTML=rs.map(function(r,k){var pi=-1;Object.keys(map).forEach(function(a){if(map[a]===k)pi=+a});var c=pi>=0?COL[Object.keys(map).indexOf(String(pi))%5]:'';return '<button type="button" class="dl-pi'+(pi>=0?' pd':'')+'" data-k="'+k+'" style="'+(pi>=0?'--c:'+c:'')+'">'+esc(r.t)+'</button>'}).join('');
  Lc.querySelectorAll('.dl-pi').forEach(function(b){b.onclick=function(){var i=+b.dataset.i;if(aud)speak(pairs[i][0],.9);if(map[i]!=null){delete map[i];sel=i}else sel=i;L.buzz(5);paint()}});
  Rc.querySelectorAll('.dl-pi').forEach(function(b){b.onclick=function(){var k=+b.dataset.k;if(sel==null)return;Object.keys(map).forEach(function(a){if(map[a]===k)delete map[a]});map[sel]=k;sel=null;L.buzz(8);paint()}});
  api.ready(Object.keys(map).length===pairs.length)}
 paint();return{check:function(){var c=0,w=[];pairs.forEach(function(p,i){if(rs[map[i]]&&rs[map[i]].i===i)c++;else w.push(p)});
  Lc.querySelectorAll('.dl-pi').forEach(function(b){var i=+b.dataset.i;b.disabled=true;b.classList.add(rs[map[i]]&&rs[map[i]].i===i?'okp':'nop')});Rc.querySelectorAll('.dl-pi').forEach(function(b){b.disabled=true});
  var s=c/pairs.length;return{ok:s>=.8,score:s,shown:pairs.map(function(p){return p[0]+' = '+p[1]}).join('  ·  '),note:c+' of '+pairs.length+' matched',wrongs:w.map(function(p){return short?{t:p[0],fix:p[1],why:'Vocabulary'}:{t:p[0]+' …',fix:p[0]+' '+p[1],why:'Sentence structure'}}),wrongkind:short?'word':'phrase'}}}}

/* ---------- the session ---------- */
var CUR=null,TOK=0;
function delay(ms){return new Promise(function(r){setTimeout(r,ms)})}
function snap(d){var o={};SKILLS.forEach(function(k){o[k]=d.sk[k]});return o}
function quickSteps(sk){var d=S(),ai=aiOn(),r=rngf(hash(Date.now())),ks=Object.keys(T).filter(function(k){return !T[k].np&&T[k].sk.indexOf(sk)>=0&&(!T[k].ai||ai||k==='write')&&!(k==='think'&&!ai)&&(k.indexOf('cam')!==0||camOn())});if(sk==='speaking'&&!ai&&!SR)ks=['say'];if(!ks.length)ks=['gap'];var out=[],c={};for(var i=0;i<4;i++){var k=pick(ks,r),g=0;while((c[k]||0)>=2&&g++<8)k=pick(ks,r);c[k]=(c[k]||0)+1;out.push({id:'q'+i,type:k,done:0})}return out}
function todayDone(d){var h=d.hist[L.today()];return !!(h&&h.done)}
function fb(st,res,b){var ft=$('#dl-ft',b),ok=res.ok,last=CUR.ses.i>=CUR.ses.steps.length-1,s=Math.round((res.score||0)*100);
 var title=ok?pick(['Correct!','Great!','Well done!','Perfect!'],Math.random):((res.score||0)>=.5?'Almost there':'Not quite');
 ft.className='dl-foot fb '+(ok?'ok':(res.score>=.5?'mid':'no'));
 ft.innerHTML='<div class="dl-fbx"><b>'+title+' <i>+'+st.xp+' XP</i></b>'+(res.shown&&!res.noscroll?'<p class="dl-ans2">'+esc(res.shown)+'</p>':res.shown?'<p class="dl-ans2">'+esc(res.shown)+'</p>':'')+(res.note?'<p class="dl-note">'+esc(res.note)+'</p>':'')+'</div>'+(res.say?'<button type="button" class="lab-ic sm" id="dl-hear" aria-label="Listen">'+IC.say+'</button>':'')+'<button type="button" class="lab-go" id="dl-nx">'+(last?'Finish':'Continue')+'</button>';
 var hr=$('#dl-hear',b);if(hr)hr.onclick=function(){speak(res.say,.9)};try{fbTr(ft,res,st)}catch(e){}
 $('#dl-nx',b).onclick=function(){CUR.ses.i++;if(!CUR.ses.quick)save();run()};
 try{ft.scrollIntoView({block:'end',behavior:'smooth'})}catch(e){}}
/* ---------- results ---------- */
/* ---------- bonus quests ---------- */
function bonusList(d){return{list:[],done:{}}}

function tick(k,auto){var d=S(),B=bonusList(d);if(B.done[k])return;B.done[k]=1;d.xp+=15;try{U().gamePts=(U().gamePts||0)+15}catch(e){}save();L.toast('Bonus quest done · +15 XP ✓');try{refresh()}catch(e){}}
function bindBonus(root){root.querySelectorAll('[data-b]').forEach(function(x){x.onclick=function(){var k=x.dataset.b;try{var dd=S();dd.clicks=dd.clicks||{};dd.clicks[k]=(dd.clicks[k]||0)+1;save()}catch(e){}L.close();setTimeout(function(){try{BON[k].run()}catch(e){}},300)}});
 root.querySelectorAll('[data-bt]').forEach(function(x){x.onclick=function(){tick(x.dataset.bt);x.parentNode.classList.add('ok');x.innerHTML=IC.check}})}
function feed(k,x){try{var d=S(),B=bonusList(d);var ad=actDay(d);ad.ev[k]=(ad.ev[k]||0)+1;B.list.forEach(function(id){var q=BON[id];if(q&&q.ev&&!B.done[id]&&q.ev(k,String(x||'')))tick(id,1)})}catch(e){}}
/* ---------- preferences ---------- */
function prefs(cb){L.open('daily-set','Your daily plan','Two quick questions so Luna fits you.',function(b){var d=S(),pf=d.pref||{min:20,style:'mixed'},m=pf.min,s=pf.style;
 function paint(){b.innerHTML='<section class="lab-card"><h3>How much time do you have each day?</h3><div class="dl-ch" id="pm">'+[[10,'10 min','6 exercises'],[20,'20 min','8 exercises'],[30,'30 min','10 exercises']].map(function(x){return '<button type="button" class="dl-cc'+(m===x[0]?' on':'')+'" data-v="'+x[0]+'"><b>'+x[1]+'</b><small>'+x[2]+'</small></button>'}).join('')+'</div></section><section class="lab-card"><h3>What suits you best?</h3><div class="dl-ch col" id="ps">'+[['mixed','Balanced','A bit of everything. Luna balances your skills.'],['games','Games & puzzles','More matching, sentence building and listening.'],['speak','Speaking first','More speaking, dictation and translation.'],['study','Reading & listening','More texts, grammar and listening.']].map(function(x){return '<button type="button" class="dl-cc'+(s===x[0]?' on':'')+'" data-v="'+x[0]+'"><b>'+x[1]+'</b><small>'+x[2]+'</small></button>'}).join('')+'</div></section><button type="button" class="lab-go" id="dl-sv" style="width:100%">'+(d.pref?'Save':'Save and start')+'</button>';
  b.querySelectorAll('#pm .dl-cc').forEach(function(x){x.onclick=function(){m=+x.dataset.v;paint()}});b.querySelectorAll('#ps .dl-cc').forEach(function(x){x.onclick=function(){s=x.dataset.v;paint()}});
  $('#dl-sv',b).onclick=function(){var had=!!d.pref;d.pref={min:m,style:s};save();L.close();try{refresh()}catch(e){}if(cb)setTimeout(cb,320)}}
 paint()})}
/* ---------- my skills ---------- */
function spark(vals){if(vals.length<2)return '';var mn=Math.min.apply(null,vals)-1,mx=Math.max.apply(null,vals)+1,w=240,h=54,pts=vals.map(function(v,i){return (i/(vals.length-1)*w).toFixed(1)+','+(h-(v-mn)/(mx-mn)*h).toFixed(1)}).join(' ');return '<svg viewBox="0 0 '+w+' '+h+'" class="dl-sp"><polyline points="'+pts+'" fill="none" stroke="#22d3ee" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'}
/* ===================== v140: Lunar redesign + new functions ===================== */
function dayAdd(k,n){var p=String(k).split('-');return new Date(Date.UTC(+p[0],+p[1]-1,+p[2]+n)).toISOString().slice(0,10)}
function moon(p,sz){p=Math.max(0,Math.min(1,p||0));var r=20,k=Math.cos(p*2*Math.PI),rx=Math.abs(k)*r,dd='';
 if(p>.004&&p<.996){if(p<.5)dd='M20 0A20 20 0 0 1 20 40A'+rx.toFixed(2)+' 20 0 0 '+(k>0?0:1)+' 20 0Z';else dd='M20 0A20 20 0 0 0 20 40A'+rx.toFixed(2)+' 20 0 0 '+(k>0?1:0)+' 20 0Z'}
 return '<svg class="dl3-mo" viewBox="0 0 40 40" width="'+sz+'" height="'+sz+'" aria-hidden="true"><circle cx="20" cy="20" r="19.5" class="mo-d"/>'+(dd?'<path d="'+dd+'" class="mo-l"/>':'')+(sz>=48?'<g class="mo-c"><circle cx="14" cy="13" r="3.2"/><circle cx="25" cy="23" r="4.4"/><circle cx="13" cy="27" r="2.3"/><circle cx="27" cy="11" r="1.8"/></g>':'')+'<circle cx="20" cy="20" r="19.5" class="mo-r"/></svg>'}
STYLE.listen={listen:2,dictate:1.6,gap:1.1,read:1.2};
var MODES={sprint:{lbl:'Sprint',ic:'⚡',n:4,sub:'4 exercises · about 5 min'},std:{lbl:'Standard',ic:'🌙',sub:''},deep:{lbl:'Deep focus',ic:'🔭',n:12,sub:'12 exercises · about 25 min'},speak:{lbl:'Speaking',ic:'🎙',sub:'Talk and write more'},listen:{lbl:'Listening',ic:'🎧',sub:'Hear more, type more'}};
function modeOf(d){return d.mode&&d.mode.day===L.today()&&MODES[d.mode.k]?d.mode.k:'std'}


function liveStreak(d){var t=L.today();if(!d.streak)return 0;if(d.last===t||d.last===yday())return d.streak;if(d.last===dayAdd(t,-2)&&(d.shield||0)>0)return d.streak;return 0}
function atRisk(d){var t=L.today();return d.streak>0&&d.last!==t&&d.last===yday()}
function streakNext(d,t){if(d.last===yday())return d.streak+1;if(d.last===t)return d.streak;
 if(d.last&&d.last===dayAdd(t,-2)&&(d.shield||0)>0&&d.streak>0){d.shield--;d.saved=d.saved||{};d.saved[yday()]=1;d.shieldUsed=t;return d.streak+1}return 1}
function earnShield(d,ses){if(d.streak>0&&d.streak%7===0&&d.shieldAt!==d.streak){d.shield=Math.min(2,(d.shield||0)+1);d.shieldAt=d.streak;ses.shieldGot=1}}

function minOf(d,k){return Math.floor((((d.time||{})[k])||0)/60)}
/* --- badges --- */
var BADGES=[
 ['first','First light','Finish your first session',function(d){return d.tot>=1}],
 ['s3','Three nights','3-day streak',function(d){return d.streak>=3}],
 ['s7','Week of moons','7-day streak',function(d){return d.streak>=7}],
 ['s30','Full cycle','30-day streak',function(d){return d.streak>=30}],
 ['perfect','Flawless','Score 100% in a session',function(d,x){return x&&x.pct>=100}],
 ['xp500','Moonbeam','Earn 500 XP',function(d){return d.xp>=500}],
 ['xp2500','Starlight','Earn 2,500 XP',function(d){return d.xp>=2500}],
 ['words50','Word keeper','Lock in 50 words',function(d){return Object.keys(d.srs||{}).length>=50}],
 ['owl','Night owl','Finish a session after 9 pm',function(d,x){return x&&new Date().getHours()>=21}],
 ['lark','Early bird','Finish a session before 8 am',function(d,x){return x&&new Date().getHours()<8}],
 ['b1','Reached B1','Overall level B1',function(d){return overall(d)>=36}],
 ['b2','Reached B2','Overall level B2',function(d){return overall(d)>=54}],
 ['c1','Reached C1','Overall level C1',function(d){return overall(d)>=72}]];
function awardBadges(d,x){d.badges=d.badges||{};var got=[];BADGES.forEach(function(b){if(!d.badges[b[0]]){var ok=false;try{ok=b[3](d,x)}catch(e){}if(ok){d.badges[b[0]]=L.today();got.push(b)}}});return got}
function badgeHTML(d){var h=d.badges||{},n=Object.keys(h).length;
 return '<section class="lab-card dl3-bd"><h4>Badges <small>'+n+' of '+BADGES.length+'</small></h4><div class="dl3-bg">'+BADGES.map(function(b){var on=!!h[b[0]];return '<div class="dl3-b'+(on?' on':'')+'" title="'+esc(b[2])+'"><i>'+moon(on?.5:.08,34)+'</i><b>'+esc(b[1])+'</b><small>'+esc(on?'Earned':b[2])+'</small></div>'}).join('')+'</div></section>'}
/* --- calendar + weekly report --- */
function calHTML(d){var ks=dayKeys(35),first=new Date(ks[0]+'T00:00:00Z').getUTCDay(),off=(first+6)%7,cells='';for(var i=0;i<off;i++)cells+='<span class="e"></span>';
 ks.forEach(function(k){var h=d.hist[k],dn=h&&h.done,sv=d.saved&&d.saved[k],ph=dn?Math.max(.2,Math.min(.5,(h.avg||60)/100*.5)):sv?.18:0,cl=(dn?'on':sv?'sv':'')+(k===L.today()?' td':'');
  cells+='<span class="'+cl+'" title="'+k+(dn?' · '+h.avg+'%':sv?' · saved by shield':'')+'">'+(ph?moon(ph,22):'<i></i>')+'</span>'});
 var done=ks.filter(function(k){return d.hist[k]&&d.hist[k].done}).length;
 return '<section class="lab-card dl3-cal"><h4>Last 5 weeks <small>'+done+' sessions</small></h4><div class="dl3-wd"><span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span></div><div class="dl3-cg">'+cells+'</div></section>'}
function weekStats(d){var ks=dayKeys(7),s=0,xp=0,av=0,sec=0;ks.forEach(function(k){var h=d.hist[k];if(h&&h.done){s++;xp+=h.xp||0;av+=h.avg||0}sec+=((d.time||{})[k])||0});return{s:s,xp:xp,avg:s?Math.round(av/s):0,sec:sec,mins:Math.round(sec/60)}}
function reportText(d){var w=weekStats(d);return 'My LunaRise week\n• Sessions: '+w.s+' of 7\n• Time learning: '+w.mins+' min\n• XP earned: '+w.xp+'\n• Average score: '+(w.s?w.avg+'%':'–')+'\n• Streak: '+liveStreak(d)+' days\n• Level: '+cefr(overall(d))+'\nlunarise-app.github.io'}
function reportHTML(d){var w=weekStats(d);return '<section class="lab-card dl3-rp"><h4>This week</h4><div class="dl3-rg"><div><b>'+w.s+'<em>/7</em></b><small>sessions</small></div><div><b>'+w.mins+'<em>min</em></b><small>learning</small></div><div><b>'+w.xp+'</b><small>XP</small></div><div><b>'+(w.s?w.avg+'<em>%</em>':'–')+'</b><small>avg score</small></div></div><button type="button" class="lab-go ghost sm" id="dl3-cp">Copy my weekly report</button></section>'}
function bindReport(b,d){var x=$('#dl3-cp',b);if(!x)return;x.onclick=function(){var t=reportText(d);function ok(){x.textContent='Copied';setTimeout(function(){x.textContent='Copy my weekly report'},1800)}
 try{if(navigator.share&&/Android|iPhone|iPad/i.test(navigator.userAgent)){navigator.share({text:t}).catch(function(){});return}}catch(e){}
 try{navigator.clipboard.writeText(t).then(ok,function(){fall()})}catch(e){fall()}
 function fall(){try{var a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();document.execCommand('copy');a.remove();ok()}catch(e){}}}}
/* --- result extras: level-up, badges, vs yesterday, shield --- */
function finishExtras(b,C,ses,d,pct,avg){var host=$('.dl-res',b);if(!host)return;var h='',lv0=0,n0=0;SKILLS.forEach(function(k){if(ses.before&&ses.before[k]!=null){lv0+=ses.before[k];n0++}});lv0=n0?lv0/n0:overall(d);
 var c0=cefr(lv0),c1=cefr(overall(d));
 if(!ses.quick){var got=awardBadges(d,{pct:pct});
  if(ses.shieldGot)h+='<div class="dl3-ev sh"><b>Moon shield earned</b><small>A 7-day streak gives you a shield. It saves your streak if you miss one day.</small></div>';
  if(ses.saved)h+='<div class="dl3-ev sh"><b>Your shield saved the streak</b><small>You missed a day, so the shield was used.</small></div>';
  var y=d.hist[yday()];if(y&&y.done){var dx=(ses.xp||0)-(y.xp||0),da=pct-(y.avg||0);h+='<div class="dl3-ev cmp"><b>Compared with yesterday</b><small>'+(da>0?'Score up '+da+' points':da<0?'Score down '+Math.abs(da)+' points':'Same score')+' · '+(dx>=0?'+':'−')+Math.abs(dx)+' XP</small></div>'}
  got.forEach(function(g){h+='<div class="dl3-ev bd"><i>'+moon(.5,30)+'</i><div><b>New badge: '+esc(g[1])+'</b><small>'+esc(g[2])+'</small></div></div>'});
  if(got.length||ses.shieldGot)save()}
 if(c0!==c1&&cefr(overall(d))>c0){h='<div class="dl3-up"><span>Level up</span><b>'+c0+' → '+c1+'</b><small>Your overall English level just moved up.</small></div>'+h;try{triggerConfetti()}catch(e){}}
 var hd=host.querySelector('h2');var mo=document.createElement('div');mo.className='dl3-resmoon';mo.innerHTML=moon(Math.max(.06,avg*.5),76);host.insertBefore(mo,host.firstChild);
 if(h&&hd)hd.insertAdjacentHTML('afterend','<div class="dl3-evs">'+h+'</div>');}


/* ===================== v142: Luna leads. Fixed path, 14 languages, spaced review ===================== */
function short(m){return String(m||'').split(/[,;，、(（]/)[0].trim()}
function lgO(){return L.lobj(L.lang())||{c:'uz',n:'Uzbek',f:'🇺🇿',nat:''}}
function ed(a,b){a=String(a);b=String(b);var m=a.length,n=b.length,p=[],i,j;for(j=0;j<=n;j++)p[j]=j;for(i=1;i<=m;i++){var c=[i];for(j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a.charAt(i-1)===b.charAt(j-1)?0:1));p=c}return p[n]}
function hl(s,w){var e=esc(s);try{return e.replace(new RegExp('\\b('+w+')\\b','i'),'<mark>$1</mark>')}catch(x){return e}}
function cloze(s,w){try{return String(s).replace(new RegExp('\\b'+w+'\\b','i'),'_____')}catch(e){return s}}
function pat(w){return w.charAt(0)+' '+new Array(w.length).join('_ ').trim()}
function dayDiff(a,b){return Math.round((Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/864e5)}
/* ---------- translation in the learner's language (cached) ---------- */
var TRC={};
function trKey(text,lg){return (lg||L.lang())+'|'+String(text||'').trim().toLowerCase()}
function trNow(text,lg){return TRC[trKey(text,lg)]||''}
function trT(text,ms,lg){lg=lg||L.lang();text=String(text||'').trim();if(!text)return Promise.resolve('');var k=trKey(text,lg);if(TRC[k])return Promise.resolve(TRC[k]);
 try{if(window.LRW&&LRW.hit){var h=LRW.hit(text,lg);if(h&&h.m){TRC[k]=String(h.m).trim();return Promise.resolve(TRC[k])}}}catch(e){}
 if(!window.LRW||!LRW.tr)return Promise.resolve('');
 var p;try{p=LRW.tr(text,lg)}catch(e){return Promise.resolve('')}
 return Promise.race([Promise.resolve(p).then(function(x){var m=x&&x.m?String(x.m).trim():'';if(m)TRC[k]=m;return m},function(){return ''}),delay(ms||5000).then(function(){return ''})])}
function prepTr(ses){if(!ses||!ses.tg)return Promise.resolve();var a=[];ses.tg.words.forEach(function(w){a.push(trT(w,6500))});ses.tg.sents.forEach(function(s){a.push(trT(s,6500))});return Promise.all(a)}
/* ---------- the language picker (14 languages) ---------- */
function setLangUI(){var o=lgO();D.querySelectorAll('.dl4-lg').forEach(function(x){x.innerHTML='<i>'+o.f+'</i>'});D.querySelectorAll('.dl4-lgn').forEach(function(x){x.textContent=o.n})}
function langPick(){var cur=L.lang();LRLP.reg('dl',{title:'Translation language',sub:'English stays the main language. Meanings and hints appear in the language you choose.',pick:function(c){L.buzz(8);setLangUI();try{refresh()}catch(e){}if(c!==cur){L.toast('Translations: '+lgO().n);if(CUR&&CUR.relang)try{CUR.relang()}catch(e){}}}});LRLP.open('dl')}
/* ---------- spaced review (Leitner boxes) ---------- */
var INT=[1,2,4,8,16,32];
function srsAll(d){d.srs=d.srs||{};return d.srs}
function srsDue(d){var t=L.today(),s=srsAll(d);return Object.keys(s).filter(function(w){return s[w].due<=t}).sort(function(a,b){return s[a].due<s[b].due?-1:s[a].due>s[b].due?1:0})}
function srsMark(d,w,ok){var e=srsAll(d)[w];if(!e)return;e.b=ok?Math.min(5,(e.b||0)+1):0;e.due=dayAdd(L.today(),INT[e.b]);e.n=(e.n||0)+1;if(ok)e.ok=(e.ok||0)+1}
function srsAdd(d,ses){var tg=ses.tg;if(!tg)return;var s=srsAll(d),t=L.today(),lg=L.lang();
 tg.words.forEach(function(w,i){var miss=ses.miss&&ses.miss[w],lock=ses.lock&&ses.lock[w],e=s[w];
  if(!e){var b=(miss||lock===0)?0:1;e=s[w]={b:b,due:dayAdd(t,INT[b]),ex:tg.sents[i],m:{},n:1,ok:b?1:0,add:t}}
  else if(miss||lock===0){e.b=0;e.due=dayAdd(t,1)}
  var m=short(trNow(w,lg));if(m){e.m=e.m||{};e.m[lg]=m}});
 var ks=Object.keys(s);if(ks.length>400){ks.filter(function(k){return s[k].b>=5}).sort(function(a,b){return s[a].due<s[b].due?-1:1}).slice(0,ks.length-400).forEach(function(k){delete s[k]})}
 d.seenS=(d.seenS||[]).concat(tg.sents).slice(-160);
 d.lastWords={day:t,words:tg.words.map(function(w,i){return{w:w,s:tg.sents[i],m:short(trNow(w,lg)),miss:!!(ses.miss&&ses.miss[w])}})}}
/* ---------- today's targets: 4 sentences, one key word in each ---------- */
var STOP={};'that this with from have been were what when where which would could should about their there them they then than will your into more some such very only also just each even most much many must both does after before because while until since other another every these those whose whom being having doing never always often usually really still already again though through between during without within against around something someone anything everyone together'.split(' ').forEach(function(w){STOP[w]=1});
function keyWord(s,taken){var ws=String(s).split(/\s+/).map(function(w){return w.replace(/[^A-Za-z]/g,'')}).filter(function(w){return w.length>=4&&w.length<=11&&w===w.toLowerCase()&&!STOP[w]&&taken.indexOf(w)<0});ws.sort(function(a,b){return b.length-a.length});return ws[0]||''}
function buildTargets(d){var r=rngf(hash(L.today()+(U().name||'')+(d.tot||0)+'tg')),t=tier(overall(d)),seen=d.seenS||[],cand=[],pk=(d.pack&&d.pack.day===L.today()?d.pack:PACK)||{};
 (pk.sentences||[]).forEach(function(x){if(x&&x.en){var n=x.en.split(/\s+/).length;if(n>=5&&n<=15&&seen.indexOf(x.en)<0)cand.push(x.en)}});
 function pool(ok){return SENT.filter(function(x){var n=x[1].split(/\s+/).length;return n>=5&&n<=14&&ok(x)&&(seen.indexOf(x[1])<0)}).map(function(x){return x[1]})}
 cand=cand.slice(0,3).concat(shuffle(pool(function(x){return x[0]===t}),r),shuffle(pool(function(x){return Math.abs(x[0]-t)===1}),r));
 if(cand.length<8)cand=cand.concat(shuffle(SENT.filter(function(x){return x[1].split(/\s+/).length>=5&&Math.abs(x[0]-t)<=1}).map(function(x){return x[1]}),r));
 var out=[],words=[],used={};cand.forEach(function(s){if(out.length>=4||used[s])return;var w=keyWord(s,words);if(!w)return;if(!new RegExp('\\b'+w+'\\b','i').test(s))return;used[s]=1;out.push({s:s,w:w,n:s.split(/\s+/).length});words.push(w)});
 if(out.length<4)return null;out.sort(function(a,b){return a.n-b.n});
 var o=[out[1],out[2],out[0],out[3]];return{sents:o.map(function(x){return x.s}),words:o.map(function(x){return x.w})}}
/* which sentence each exercise uses (idx into tg), so one sentence is met, heard, built and spoken */
var TGM={listen:[0,3],dictate:[0,2],gap:[1,3],say:[1,2],wordorder:[2,3],join:[3,1,0],pick:[3,1],write:[2,3]};
function tgIdx(ses,k){ses.tgc=ses.tgc||{};var a=TGM[k]||[0],n=ses.tgc[k]||0;ses.tgc[k]=n+1;return a[n%a.length]}
var _sf=sentFor;sentFor=function(ses,r,t,key){var tg=ses.tg,map={wo:'wordorder',ls:'listen',dc:'dictate',sy:'say',jn:'join'}[key];
 if(tg&&map){ses.tgc=ses.tgc||{};var a=TGM[map],n=ses.tgc[map]||0;if(map!=='join'||n<3){ses.tgc[map]=n+1;var i=a[n%a.length];ses.lastTw=tg.words[i];return tg.sents[i]}}
 return _sf(ses,r,t,key)};
/* ---------- new step types ---------- */
T.meet={sk:['vocab','listening'],lbl:'Meet today\'s words',ord:0,np:1};
T.recall={sk:['vocab','writing'],lbl:'Recall from memory',ord:8,np:1};
T.fixit={sk:['grammar','writing'],lbl:'Fix an old mistake',ord:0,np:1};
T.pick={sk:['reading','vocab'],lbl:'Which sentence means this?',ord:8,np:1};
T.mission={sk:['speaking'],lbl:'Real-life mission',ord:9,np:1};
var NI={meet:'Tap each card to hear it and see what it means.',recall:'Type the word. The first letter and the length are your clue.',fixit:'You made this mistake before. Build the correct sentence.',pick:'Read it in your language. Choose the English sentence that means the same.',mission:'A tiny real-life task. Do it now, then tap the button.'};
var _instr=instr;instr=function(t){return NI[t]||_instr(t)};
GEN.meet=function(ses){var tg=ses.tg;if(!tg)return null;return{items:tg.words.map(function(w,i){return{w:w,s:tg.sents[i]}})}};
R.meet=function(host,d,api){host.innerHTML='<div class="dl4-meet">'+d.items.map(function(it,i){return '<button type="button" class="dl4-mc" data-i="'+i+'"><span class="n">'+(i+1)+'</span><span class="w">'+esc(it.w)+'</span><span class="m" data-m="'+i+'"></span><span class="s">'+hl(it.s,it.w)+'</span><span class="t" data-t="'+i+'" dir="auto"></span><span class="sp" aria-hidden="true">'+IC.say+'</span></button>'}).join('')+'</div><p class="dl4-cnt" id="dl4-cnt">Tap each card to hear it · 0 of '+d.items.length+'</p>';
 var seen={},n=0;
 function fill(){d.items.forEach(function(it,i){trT(it.w,6000).then(function(m){var e=host.querySelector('[data-m="'+i+'"]');if(e&&m){e.textContent=short(m);e.classList.add('on')}});trT(it.s,6000).then(function(m){var e=host.querySelector('[data-t="'+i+'"]');if(e&&m){e.textContent=m;e.classList.add('on')}})})}
 fill();if(CUR)CUR.relang=fill;
 host.querySelectorAll('.dl4-mc').forEach(function(b){b.onclick=function(){var i=+b.dataset.i;speak(d.items[i].s,.9);if(!seen[i]){seen[i]=1;n++;b.classList.add('seen');L.buzz(6);var c=$('#dl4-cnt',host);if(c)c.textContent=n>=d.items.length?'All heard. Ready when you are.':'Tap each card to hear it · '+n+' of '+d.items.length;if(n>=d.items.length)api.ready(true)}}});
 return{label:'I know these words',check:function(){return{ok:true,score:1,teach:3}}}};
/* recall: type a word from its meaning (warm-up review and lock-in) */
GEN.recall=async function(ses,r,t,st){var d=S(),mode=(st&&st.mode)||'review',items=[],lg=L.lang();
 if(mode==='lock'){if(!ses.tg)return null;items=ses.tg.words.map(function(w,i){return{w:w,ex:ses.tg.sents[i]}})}
 else{srsDue(d).slice(0,(st&&st.cap)||3).forEach(function(w){var e=d.srs[w];items.push({w:w,ex:e.ex||''})})}
 if(!items.length)return null;
 await Promise.all(items.map(async function(it){var e=d.srs&&d.srs[it.w],m=e&&e.m&&e.m[lg]||trNow(it.w,lg);if(!m){m=await trT(it.w,3500)}m=short(m);if(m&&e){e.m=e.m||{};e.m[lg]=m}it.m=m}));
 items=items.filter(function(it){return it.m||it.ex});if(!items.length)return null;
 if(mode==='lock')items=shuffle(items,r);return{mode:mode,items:items}};
R.recall=function(host,d,api){host.innerHTML='<p class="dl4-rh">'+(d.mode==='review'?'These words are coming back from earlier days. Type each one.':'You met these words today. Type each one from memory.')+'</p><div class="dl4-rl">'+d.items.map(function(it,i){return '<div class="dl4-rc" data-i="'+i+'">'+(it.m?'<b class="m" dir="auto">'+esc(it.m)+'</b>':'')+(it.ex?'<p class="x">'+esc(cloze(it.ex,it.w))+'</p>':'')+'<input type="text" class="dl4-in" data-i="'+i+'" placeholder="'+esc(pat(it.w))+'" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Type the missing word"><span class="fx"></span></div>'}).join('')+'</div>';
 var ins=host.querySelectorAll('.dl4-in');function rd(){var ok=true;ins.forEach(function(x){if(!x.value.trim())ok=false});api.ready(ok)}
 ins.forEach(function(x,i){x.oninput=rd;x.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();if(ins[i+1])ins[i+1].focus();else{var c=$('#dl-ck');if(c&&!c.disabled)c.click()}}}});
 setTimeout(function(){if(ins[0]&&host.isConnected){try{ins[0].focus({preventScroll:true})}catch(e){}}},250);
 return{check:function(){var d0=S(),sum=0,wr=[],typo=[];
  d.items.forEach(function(it,i){var v=norm(ins[i].value).replace(/ /g,''),w=it.w,ex=v===w,ty=!ex&&w.length>=5&&ed(v,w)<=1,box=ins[i].parentNode,fx=box.querySelector('.fx');ins[i].disabled=true;
   if(ex){sum+=1;box.classList.add('ok')}else if(ty){sum+=.7;box.classList.add('ok');typo.push(w);fx.textContent='Spelling: '+w}else{box.classList.add('no');fx.textContent=w;wr.push({t:w,fix:it.m||it.ex||'',why:'Vocabulary'})}
   if(!it.u){it.u=1;var good=ex||ty;if(d.mode==='review')srsMark(d0,w,good);else{var C=CUR;if(C){C.ses.lock=C.ses.lock||{};C.ses.lock[w]=good?1:0}}}});
  var s=sum/d.items.length;return{ok:s>=.7,score:s,shown:d.items.map(function(x){return x.w}).join(' · '),note:typo.length?'Careful with the spelling: '+typo.join(', ')+'.':(wr.length?'Luna will bring '+(wr.length>1?'these words':'this word')+' back soon.':''),wrongs:wr,wrongkind:'word'}}}};
/* fixit: rebuild a sentence you got wrong before */
function errOk(e){return e&&e.k!=='word'&&e.t&&e.fix&&e.t.trim().split(/\s+/).length>=3&&e.fix.trim().split(/\s+/).length>=3&&e.fix.length<140&&norm(e.t)!==norm(e.fix)}
GEN.fixit=function(ses,r){var a=[];try{a=L.err.active().filter(errOk)}catch(e){}if(!a.length)return null;a.sort(function(x,y){return (y.n||1)-(x.n||1)});var e=a[Math.floor(r()*Math.min(3,a.length))],fix=e.fix.trim(),end=(fix.match(/[.?!]$/)||[''])[0],w=fix.replace(/[.?!]$/,'').split(/\s+/),sh,n=0;
 do{sh=shuffle(w,r)}while(sh.join(' ')===w.join(' ')&&n++<5);return{words:sh,answer:fix,punct:'',bad:e.t,id:e.id,why:e.why||'',fixEnd:end}};
R.fixit=function(host,d,api){var r=R.wordorder(host,d,api);host.insertAdjacentHTML('afterbegin','<div class="dl4-was"><small>You wrote before</small><s>'+esc(d.bad)+'</s></div>');
 return{check:function(){var x=r.check();try{if(x.ok)L.err.pass(d.id);else L.err.fail(d.id)}catch(e){}x.note=d.why||x.note;x.wrong=null;return x}}};
GEN.pick=async function(ses,r){var tg=ses.tg;if(!tg)return null;var idx=tgIdx(ses,'pick'),s=tg.sents[idx],q=await trT(s,4500);if(!q)return null;
 var o=shuffle([s].concat(shuffle(tg.sents.filter(function(x,i){return i!==idx}),r).slice(0,2)),r);return{q:q,opts:o,ans:o.indexOf(s),tw:tg.words[idx]}};
R.pick=function(host,d,api){var m=mcq(host,d.opts,api,'<p class="dl-sent dl4-q" dir="auto"><i>'+esc(lgO().f)+'</i>'+esc(d.q)+'</p>');
 return{check:function(){var ok=m.get()===d.ans;m.mark(d.ans);return{ok:ok,score:ok?1:0,shown:d.opts[d.ans],say:d.opts[d.ans],note:ok?'':'Read it again slowly. Luna will bring it back.'}}}};
/* mission: one real-life task. Luna assigns it, you tick it. */
var MIS=[
 function(tg){return{title:'Say it out loud',body:'Stand up if you can. Say each sentence out loud, slowly, like you mean it.',items:tg.sents.slice(0,3)}},
 function(tg){return{title:'Use it for real',body:'Write one short message to a friend, or a note on your phone, using “'+tg.words[0]+'” and “'+tg.words[2]+'”. English only. One sentence is enough.',items:[]}},
 function(tg){return{title:'Describe what you see',body:'Look around you. Say three true sentences about what you see. Use “'+tg.words[1]+'” in one of them.',items:[]}},
 function(tg){return{title:'Be the teacher',body:'Explain “'+tg.words[0]+'”, “'+tg.words[1]+'” and “'+tg.words[3]+'” to someone, or to yourself in the mirror. Say what each one means and give one example.',items:[]}},
 function(tg){return{title:'Tell your day',body:'Say two sentences about your day so far. Try to use “'+tg.words[3]+'” or “'+tg.words[2]+'”.',items:[]}}];
GEN.mission=function(ses){var tg=ses.tg;if(!tg)return null;var d=S();return MIS[hash(L.today()+(d.tot||0))%MIS.length](tg)};
R.mission=function(host,d,api){host.innerHTML='<div class="dl4-ms"><div class="mo">'+moon(.5,64)+'</div><h3>'+esc(d.title)+'</h3><p>'+esc(d.body)+'</p>'+(d.items.length?'<ul>'+d.items.map(function(s,i){return '<li><button type="button" class="lab-ic sm" data-sp="'+i+'" aria-label="Listen">'+IC.say+'</button><span>'+esc(s)+'</span></li>'}).join('')+'</ul>':'')+'<p class="tip">It takes about a minute. Do it now, then tap the button.</p></div>';
 host.querySelectorAll('[data-sp]').forEach(function(b){b.onclick=function(){speak(d.items[+b.dataset.sp],.9)}});
 api.ready(false);setTimeout(function(){if(host.isConnected)api.ready(true)},7000);
 return{label:'I did it',check:function(){try{var x=S();x.mis=x.mis||{};x.mis[L.today()]=1}catch(e){}return{ok:true,score:1,teach:5}}}};
/* ---------- existing steps, now tied to today's sentences ---------- */
var _gap=GEN.gap;GEN.gap=function(ses,r,t){var tg=ses.tg;if(!tg)return _gap(ses,r,t);var idx=tgIdx(ses,'gap'),w=tg.words[idx],s=tg.sents[idx],re=new RegExp('\\b'+w+'\\b','i');if(!re.test(s))return _gap(ses,r,t);
 var o=shuffle([w].concat(shuffle(tg.words.filter(function(x,i){return i!==idx}),r).slice(0,2)),r),m=short(trNow(w));
 return{s:s.replace(re,'___'),opts:o,ans:o.indexOf(w),note:'“'+w+'”'+(m?' means “'+m+'”.':'.'),full:s,tw:w}};
var _wr=GEN.write;GEN.write=function(ses,r,t){var tg=ses.tg;if(!tg)return _wr(ses,r,t);var i=tgIdx(ses,'write'),w=tg.words[i];return{p:'Write your own sentence about your life, using the word “'+w+'”.',w:w,tw:w}};
['wordorder','listen','dictate','say','join'].forEach(function(k){var o=GEN[k];GEN[k]=function(ses,r,t,st){if(!ses.tg)return o(ses,r,t,st);ses.lastTw='';var x=o(ses,r,t,st);if(x&&ses.lastTw&&!x.tw&&k!=='join')x.tw=ses.lastTw;return x}});
[['wordorder','answer'],['gap','full'],['say','text']].forEach(function(p){var o=GEN[p[0]];GEN[p[0]]=async function(ses,r,t,st){var x=await o(ses,r,t,st);if(x&&ses.tg&&x[p[1]]){var c=await trT(x[p[1]],3500);if(c)x.clue=c}return x}});
['wordorder','gap','say'].forEach(function(k){var o=R[k];R[k]=function(host,d,api){var r=o(host,d,api);if(d.clue){var h='<p class="dl4-clue" dir="auto"><i>'+esc(lgO().f)+'</i>'+esc(d.clue)+'</p>',s=host.querySelector('.dl-sent');if(s)s.insertAdjacentHTML('afterend',h);else host.insertAdjacentHTML('afterbegin',h)}return r}});
var _gm=genMatch;genMatch=async function(ses,r,t){var tg=ses.tg;if(!tg||ses.usedMatch)return _gm(ses,r,t);ses.usedMatch=1;var ms=await Promise.all(tg.words.map(function(w){return trT(w,4500)})),pairs=[],seenM={};
 tg.words.forEach(function(w,i){var m=short(ms[i]),k=norm(m);if(m&&k!==norm(w)&&!seenM[k]){seenM[k]=1;pairs.push([w,m])}});if(pairs.length>=3)return{pairs:pairs,aud:1};ses.usedMatch=0;return _gm(ses,r,t)};
var TRT={listen:1,dictate:1,correct:1,fixit:1};
function fbTr(ft,res,st){var s=res&&res.say;if(!s||!TRT[st.type]||String(s).split(/\s+/).length<3)return;
 function put(m){if(!m||!ft.isConnected)return;var box=ft.querySelector('.dl-fbx');if(!box||box.querySelector('.dl4-tr'))return;box.insertAdjacentHTML('beforeend','<p class="dl4-tr" dir="auto"><i>'+esc(lgO().f)+'</i>'+esc(m)+'</p>')}
 var c=trNow(s);if(c)return put(c);trT(s,4000).then(put)}
/* ---------- the fixed plan: Luna decides ---------- */
function phOf(type,mode){if(type==='meet'||type==='match')return 'Learn';if(type==='mission')return 'Mission';if(type==='fixit')return 'Warm-up';if(type==='recall')return mode==='lock'?'Lock in':'Warm-up';if(type==='pick')return 'Lock in';if(['listen','gap','wordorder','join','correct'].indexOf(type)>=0)return 'Practise';return 'Use it'}
function planTypes(d){var m=minutes(d),lv=m<=10?0:m>=30?2:1,ai=aiOn(),out=[],due=srsDue(d).length,er=0;try{er=L.err.active().filter(errOk).length}catch(e){}
 if(due)out.push({type:'recall',mode:'review',cap:lv===0?3:lv===1?4:5});
 if(er&&(!due||lv>=1))out.push({type:'fixit'});
 out.push({type:'meet'},{type:'match'},{type:'listen'},{type:'gap'},{type:'wordorder'});
 if(lv>=2)out.push({type:'join'},{type:'correct'});
 if(lv>=1)out.push({type:'dictate'});
 out.push({type:(lv>=1&&camOn()&&(d.tot||0)%2===1)?'camsay':'say'});
 if(lv>=1&&ai)out.push({type:'write'});
 if(lv>=2||(lv>=1&&d.sk.reading<50))out.push({type:'read'});
 if(lv>=1)out.push({type:'pick'});
 out.push({type:'recall',mode:'lock'},{type:'mission'});
 return out}
stepsFor=function(d){return planTypes(d).length};
planSteps=function(d){return planTypes(d).map(function(x,i){return{id:'s'+i,type:x.type,mode:x.mode,cap:x.cap,ph:phOf(x.type,x.mode),done:0}})};
var _ns=newSes;newSes=function(d,quick){var s=_ns(d,quick);if(!quick&&s&&s.kind!=='check'){var tg=null;try{tg=buildTargets(d)}catch(e){tg=null}if(tg)s.tg=tg}return s};
var _st=status;status=function(d){var t=L.today();if(todayDone(d)){var n=(d.hist[t]&&d.hist[t].n)||stepsFor(d);return{k:'done',done:n,n:n}}return _st(d)};
modeOf=function(){return 'std'};
prefs=function(cb){L.open('daily-set','Your daily plan','One quick question so Luna fits you.',function(b){var d=S(),pf=d.pref||{min:20,style:'mixed'},m=pf.min;
 function paint(){b.innerHTML='<section class="lab-card"><h3>How much time do you have each day?</h3><p class="lab-mut">Luna plans every session for you: new words, practice, speaking and review. You just follow the path.</p><div class="dl-ch" id="pm">'+[[10,'10 min','about 9 steps'],[20,'20 min','about 12 steps'],[30,'30 min','about 16 steps']].map(function(x){return '<button type="button" class="dl-cc'+(m===x[0]?' on':'')+'" data-v="'+x[0]+'"><b>'+x[1]+'</b><small>'+x[2]+'</small></button>'}).join('')+'</div></section><section class="lab-card"><h3>Translations in</h3><p class="lab-mut">English is always the main language. Meanings and hints use '+esc(lgO().n)+'.</p><button type="button" class="lab-go ghost sm" data-dl="lang"><span style="margin-right:8px">'+lgO().f+'</span>'+esc(lgO().n)+' · change</button></section><button type="button" class="lab-go" id="dl-sv" style="width:100%">'+(d.pref?'Save':'Save and start')+'</button>';
  b.querySelectorAll('#pm .dl-cc').forEach(function(x){x.onclick=function(){m=+x.dataset.v;paint()}});
  $('#dl-sv',b).onclick=function(){d.pref={min:m,style:'mixed'};save();L.close();try{refresh()}catch(e){}if(cb)setTimeout(cb,320)}}
 paint()})};
/* ---------- results: today's words and when they come back ---------- */
function whenTxt(n){return n<=1?'tomorrow':'in '+n+' days'}
function finishWords(b,ses,d){if(ses.quick||!ses.tg)return;var host=$('.dl-res',b);if(!host)return;var t=L.today(),lg=L.lang();
 var rows=ses.tg.words.map(function(w){var e=(d.srs||{})[w],m=short(trNow(w,lg)),miss=ses.miss&&ses.miss[w],dd=e?dayDiff(t,e.due):1;return '<div class="dl4-fw'+(miss?' wk':'')+'"><b>'+esc(w)+'</b><span dir="auto">'+esc(m)+'</span><em>'+(miss?'Needs more practice · back tomorrow':'Comes back '+whenTxt(dd))+'</em></div>'}).join('');
 var hd=host.querySelector('.dl-stats');var el=D.createElement('section');el.className='dl4-fwb';el.innerHTML='<h4 class="lab-h">Today\'s words</h4>'+rows+'<p class="lab-mut">Luna brings each word back at the right moment, so it moves into long-term memory.</p>';if(hd)hd.insertAdjacentElement('afterend',el);else host.appendChild(el)}
var _fe=finishExtras;finishExtras=function(b,C,ses,d,pct,avg){_fe(b,C,ses,d,pct,avg);try{finishWords(b,ses,d)}catch(e){}};

/* ---------- the home card ---------- */
function greetTime(){var h=new Date().getHours();return h<5?'Good night':h<12?'Good morning':h<18?'Good afternoon':'Good evening'}
function status(d){var t=L.today(),n=stepsFor(d);if(todayDone(d))return{k:'done',done:n,n:n};var s=d.ses&&d.ses.day===t?d.ses:null;if(s)return{k:'prog',done:s.i,n:s.steps.length};return{k:'new',done:0,n:n}}
function refresh(){var el=D.getElementById('lc-card');if(el&&el.querySelector('.dl')||el&&!el.querySelector('.lc-in'))el.innerHTML=card()}

D.addEventListener('click',function(e){var x=e.target.closest&&e.target.closest('[data-dl]');if(!x)return;var k=x.dataset.dl;
 if(k==='start')start();else if(k==='skills')skills();else if(k==='bonus'||k==='dcall'){try{LRDAILY.open()}catch(e){}}else if(k==='dc'){if(moreOK())try{LRDAILY.open(x.dataset.id)}catch(e){}}else if(k==='prefs')prefs(function(){});else if(k==='lang'){langPick()}else if(k==='extra'){var d1=S(),wk1=SKILLS.slice().sort(function(a,b){return d1.sk[a]-d1.sk[b]})[0];start(wk1)}else if(k==='film'){try{BON.movies.run()}catch(e){}}
 else if(k==='hello'){var d=S(),pk=d.pack&&d.pack.day===L.today()?d.pack:null,t=pk&&pk.hello?pk.hello:'Hello! Ready to grow your English today? Let\'s start.';try{if(window.LC&&LC.say)LC.say(t);else L.say(t,'en-US')}catch(e){L.say(t,'en-US')}}});
window.DL={addXP:addXP,coreDone:function(){return status(S()).k==='done'},on:function(){return true},card:card,start:function(q){start(q)},open:function(){start()},skills:skills,refresh:refresh,feed:feed,state:function(){return S()},levels:function(){var d=S();return SKILLS.reduce(function(o,k){o[k]=cefr(d.sk[k]);return o},{})}};
function wrapFeed(){var _pf=window.pfFeed;if(typeof _pf==='function'&&!_pf.__dl){var w=function(k,x){try{feed(k,x)}catch(e){}return _pf.apply(this,arguments)};w.__dl=1;window.pfFeed=w}}
function boot(){wrapFeed();try{if(!document.__dlvis){document.__dlvis=1;document.addEventListener('visibilitychange',function(){if(document.hidden)stopCam()})}}catch(e){}try{if(window.LC){LC.next=function(){start()};LC.open=function(){start()};LC.nag=function(){}}}catch(e){}try{refresh()}catch(e){}}
setTimeout(boot,900);setTimeout(boot,3500);

/* ================= v136: level check, camera talk, breaks, study timer, activity checks, progress ================= */
var CAMOK=!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);
function camOn(){try{return CAMOK&&!S().nocam}catch(e){return false}}
function ielts(v){return Math.round(clamp(1+v/100*8.2,1,9)*2)/2}
function fmtT(s){s=Math.max(0,s|0);var m=Math.floor(s/60),x=s%60;return (m<10?'0':'')+m+':'+(x<10?'0':'')+x}
function fmtM(s){var m=Math.round((s||0)/60);if(s>0&&m<1)return '<1 min';return m<60?m+' min':Math.floor(m/60)+' h '+(m%60)+' min'}
function dayKeys(n){var out=[],now=new Date();for(var i=n-1;i>=0;i--){var x=new Date(now);x.setDate(now.getDate()-i);try{out.push(new Date(x.getTime()-x.getTimezoneOffset()*6e4).toISOString().slice(0,10))}catch(e){}}return out}
function newSes(d,quick){if(!quick&&needCheck(d,quick))return checkSes(d);return{day:L.today(),steps:quick?quickSteps(quick):planSteps(d),i:0,n:0,used:{},xp:0,sc:0,cnt:0,quick:quick||'',before:snap(d),startedAt:Date.now(),sec:0,bsec:0,brk:{}}}
function instr(t){return {wordorder:'Put the words in the correct order.',correct:'Only one sentence is correct.',gap:'Choose the word that fits.',join:'Join each beginning with its ending.',match:'Match each English word with its meaning.',listen:'Listen, then choose what you heard.',dictate:'Listen and type exactly what you hear.',say:'Listen, then say the sentence aloud.',read:'Read the text and answer the questions.',write:'Write one clear sentence.',think:'Translate it the way a native would say it.',camsay:'Look at the camera and speak for 30 seconds.',camshow:'Hold an object up to the camera and describe it.'}[t]||''}

/* ---------- study timer (counts only while a session is open and the page is visible) ---------- */
var TICK=null,BRK=0;
function startTimer(){stopTimer(false);TICK=setInterval(function(){var C=CUR;if(!C||document.hidden||BRK)return;var d=C.d,t=L.today();d.time=d.time||{};d.time[t]=(d.time[t]||0)+1;C.ses.sec=(C.ses.sec||0)+1;C.ses.bsec=(C.ses.bsec||0)+1;var el=$('#dl-tm');if(el)el.textContent=fmtT(C.ses.sec);if(d.time[t]%20===0)save()},1000)}
function stopTimer(sv){if(TICK){clearInterval(TICK);TICK=null}if(sv!==false)try{save()}catch(e){}}
function weekSecs(d){var t=0;dayKeys(7).forEach(function(k){t+=(d.time&&d.time[k])||0});return t}
function sinceDays(d){try{var a=new Date(d.since+'T00:00:00'),b=new Date(L.today()+'T00:00:00');return Math.max(1,Math.round((b-a)/864e5)+1)}catch(e){return 1}}

/* ---------- break screen: soft chime, light vibration, a different message every time ---------- */
var BREAKS=[['Take a breath','Breathe in for 4, hold for 4, breathe out for 6. Do it three times.'],['Look far away','Look at something far from you for 20 seconds. Your eyes will thank you.'],['Drink some water','A glass of water helps your brain stay sharp.'],['Stretch your neck','Slowly turn your head left, then right. Roll your shoulders back.'],['Stand up','Stand up and walk for one minute. Movement helps memory.'],['Smile for ten seconds','It really does lift your mood. Try it now.'],['Say it out loud','Say one thing you learned today to the room. Out loud!'],['Close your eyes','Close your eyes for 15 seconds and listen to the sounds around you.'],['Shake it out','Shake your hands and arms for 10 seconds. Loosen up.'],['Sit tall','Straighten your back and drop your shoulders. Better posture, better focus.'],['Rest makes memory','Your brain keeps learning while you rest. Breaks make memory stronger.'],['Rest your hands','Open and close your fists ten times, then relax your fingers.'],['You are doing great','Most people stop early. You are still here. That is how levels go up.'],['Remember your why','Why are you learning English? Hold that thought for a moment.'],['Fresh air','If you can, open a window and take three deep breaths.'],['Blink slowly','Blink slowly ten times to refresh your eyes.'],['Mini recall','Without looking: what was the last new word you learned?'],['Quiet minute','Sit quietly for 20 seconds. No phone, no sound.'],['One good thing','Think of one good thing that happened today.'],['Relax your jaw','Unclench your teeth and let your shoulders fall.'],['Roll your wrists','Make slow circles with both wrists. Typing and tapping tire them.'],['Think in English','Describe what you see around you in your head, in English.'],['Rest your eyes','Cover your eyes with your palms for 15 seconds. Darkness rests them.'],['Be kind to yourself','Mistakes are the way in. Every error you fix is a level gained.']];
function muted(){try{return localStorage.getItem('lr_dl_mute')==='1'}catch(e){return false}}
var AC=null;
function chime(){if(muted())return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();var t0=AC.currentTime;[523.25,659.25,783.99].forEach(function(f,i){var o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=f;o.connect(g);g.connect(AC.destination);var s=t0+i*.22;g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(.12,s+.05);g.gain.exponentialRampToValueAtTime(.0001,s+1.2);o.start(s);o.stop(s+1.3)})}catch(e){}}
function nextBreak(d){if(!d.brkDeck||!d.brkDeck.length){var r=rngf(hash(Date.now()+'brk'));d.brkDeck=shuffle(BREAKS.map(function(_,i){return i}),r)}return BREAKS[d.brkDeck.shift()]}
function shouldBreak(ses){if(ses.quick&&ses.steps.length<6)return false;if(ses.i<=0||ses.i>=ses.steps.length-1)return false;ses.brk=ses.brk||{};if(ses.brk[ses.i])return false;
 if(ses.kind==='check')return ses.i===6;return ses.i%3===0||(ses.bsec||0)>=420}
function hideBreak(){var e=D.getElementById('dl-brk');if(e)e.remove();BRK=0}
function breakScreen(C,cb){var d=C.d,ses=C.ses,m=nextBreak(d),t=L.today(),tm=(d.time||{})[t]||0,left=12,iv;BRK=1;stopCam();
 var el=D.createElement('div');el.id='dl-brk';el.className='dl2-brk';el.setAttribute('role','dialog');el.setAttribute('aria-label','Break time');
 el.innerHTML='<div class="dl2-bin"><div class="dl2-br" aria-hidden="true"><i></i><i></i><i></i></div><p class="dl2-bk">Break time</p><h2>'+esc(m[0])+'</h2><p class="dl2-bx">'+esc(m[1])+'</p>'+
  '<div class="dl2-bst"><div><b>'+fmtT(ses.sec||0)+'</b><small>this session</small></div><div><b>'+fmtM(tm)+'</b><small>today</small></div><div><b>'+sinceDays(d)+'</b><small>day'+(sinceDays(d)===1?'':'s')+' with Luna</small></div></div>'+
  '<div class="dl2-ba"><button type="button" class="lab-ic sm" id="dl-mu" aria-label="Sound on or off">'+(muted()?'🔇':'🔔')+'</button><button type="button" class="lab-go" id="dl-bg" disabled>Rest '+left+'s</button></div></div>';
 (D.getElementById('lab-ov')||D.body).appendChild(el);chime();L.buzz([15,70,15]);save();
 function go(){clearInterval(iv);hideBreak();cb()}
 iv=setInterval(function(){left--;var b=$('#dl-bg',el);if(!b){clearInterval(iv);return}if(left<=0){b.disabled=false;b.textContent='I am ready';clearInterval(iv)}else b.textContent='Rest '+left+'s'},1000);
 $('#dl-bg',el).onclick=go;
 $('#dl-mu',el).onclick=function(){try{localStorage.setItem('lr_dl_mute',muted()?'0':'1')}catch(e){}this.textContent=muted()?'🔇':'🔔';if(!muted())chime()}}

/* ---------- activity: what the learner really did on the site today ---------- */
function actDay(d){d.act=d.act||{};var t=L.today();var a=d.act[t]=d.act[t]||{film:0,aud:0,items:{},ev:{}};a.items=a.items||{};a.ev=a.ev||{};var ks=Object.keys(d.act).sort();while(ks.length>21)delete d.act[ks.shift()];return a}
var ML=new WeakMap(),LASTSAVE=0;
function mTitle(el){var t=el.getAttribute('data-title')||el.getAttribute('aria-label')||el.title||'';if(!t){var c=el.closest&&el.closest('[data-title],[data-name]');if(c)t=c.getAttribute('data-title')||c.getAttribute('data-name')||''}
 if(!t){try{t=decodeURIComponent((el.currentSrc||el.src||'').split('?')[0].split('/').pop()).replace(/\.[a-z0-9]+$/i,'').replace(/[-_.]+/g,' ')}catch(e){}}
 return String(t||(el.tagName==='VIDEO'?'Film':'Music')).slice(0,60)}
function realMedia(el){if(el.loop||el.muted||el.volume===0)return 0;var du=el.duration;if(el.tagName==='VIDEO')return isFinite(du)&&du>240?'film':0;return (!isFinite(du)||du>45)?'aud':0}
D.addEventListener('timeupdate',function(e){var el=e.target;if(!el||(el.tagName!=='VIDEO'&&el.tagName!=='AUDIO'))return;
 try{var now=el.currentTime,m=ML.get(el);if(!m){m={last:now};ML.set(el,m);return}var dt=now-m.last;m.last=now;if(!(dt>0&&dt<2.5)||el.paused||document.visibilityState!=='visible')return;
  var kind=realMedia(el);if(!kind)return;var d=S(),a=actDay(d),key=mTitle(el),it=a.items[key]=a.items[key]||{k:kind,s:0,p:0};it.s+=dt;a[kind]+=dt;
  if(isFinite(el.duration)&&el.duration>0)it.p=Math.max(it.p,now/el.duration);
  if(kind==='film'&&it.s>=120)d.open=it.p<.9?{t:key,p:Math.round(it.p*100),day:L.today()}:null;
  actCheck(d,a);if(Date.now()-LASTSAVE>20000){LASTSAVE=Date.now();save()}}catch(x){}},true);
D.addEventListener('ended',function(e){var el=e.target;if(!el||(el.tagName!=='VIDEO'&&el.tagName!=='AUDIO'))return;try{var kind=realMedia(el);if(!kind)return;var d=S(),a=actDay(d),key=mTitle(el);if(a.items[key]){a.items[key].p=1}if(kind==='film')d.open=null;save()}catch(x){}},true);
function actCheck(d,a){try{var B=bonusList(d);if(a.film>=600&&B.list.indexOf('movies')>=0&&!B.done.movies)tick('movies',1);if(a.aud>=180&&B.list.indexOf('music')>=0&&!B.done.music)tick('music',1)}catch(e){}}
function actRows(d){var a=actDay(d),ev=a.ev,rows=[],film=Object.keys(a.items).filter(function(k){return a.items[k].k==='film'}).sort(function(x,y){return a.items[y].s-a.items[x].s})[0];
 var fl=film?a.items[film]:null;
 rows.push({k:'movies',t:'Film',ok:a.film>=300,x:fl?(fl.p>=.9?'Finished “'+film+'”':fmtM(a.film)+' watched · “'+film+'” '+Math.round(fl.p*100)+'%'):(d.open?'You stopped “'+d.open.t+'” at '+d.open.p+'%':'Not yet today'),btn:fl&&fl.p>=.9?'':'Watch'});
 rows.push({k:'music',t:'Music and audio',ok:a.aud>=120,x:a.aud?fmtM(a.aud)+' listened':'Not yet today',btn:'Listen'});
 rows.push({k:'reading',t:'Reading and exams',ok:(ev.exam||0)>0||(ev.read||0)>0,x:((ev.exam||0)+(ev.read||0))?((ev.exam||0)+(ev.read||0))+' done':'Not yet today',btn:'Read'});
 rows.push({k:'game',t:'Games',ok:(ev.game||0)+(ev.chess||0)>0,x:((ev.game||0)+(ev.chess||0))?((ev.game||0)+(ev.chess||0))+' played':'Not yet today',btn:'Play'});
 rows.push({k:'cards',t:'Flashcards',ok:(ev.cards||0)>0,x:ev.cards?'Reviewed':'Not yet today',btn:'Review'});
 rows.push({k:'tutor',t:'AI Tutor',ok:(ev.ai||0)>0,x:ev.ai?ev.ai+' message'+(ev.ai===1?'':'s'):'Not yet today',btn:'Talk'});
 rows.push({k:'scan',t:'New words saved',ok:(ev.save||0)>0,x:ev.save?ev.save+' saved':'Not yet today',btn:''});
 return rows}
function actHTML(d){return '<div class="dl2-act">'+actRows(d).map(function(r){return '<div class="dl2-ar'+(r.ok?' ok':'')+'"><span class="dl2-ad" aria-hidden="true">'+(r.ok?IC.check:'')+'</span><div class="dl2-am"><b>'+esc(r.t)+'</b><small>'+esc(r.x)+'</small></div>'+(!r.ok&&r.btn?'<button type="button" class="lab-go sm ghost" data-ao="'+r.k+'">'+r.btn+'</button>':'<em>'+(r.ok?'Done':'')+'</em>')+'</div>'}).join('')+'</div>'}
function bindAct(root){root.querySelectorAll('[data-ao]').forEach(function(x){x.onclick=function(){var k=x.dataset.ao;L.close();setTimeout(function(){try{(BON[k]||BON.movies).run()}catch(e){}},300)}})}
function openLine(d){var o=d.open;if(!o||o.day===undefined)return '';var a=actDay(d);var it=a.items[o.t];if(it&&it.p>=.9)return '';return '<p class="dl2-open">You stopped “'+esc(o.t)+'” at '+o.p+'%. <button type="button" data-dl="film">Continue watching</button></p>'}

/* ---------- interests, worked out quietly from what the learner does ---------- */
var KW={music:/song|music|sing|band|guitar|concert|lyric|album|dance|melody|piano/g,movies:/film|movie|actor|series|cinema|scene|director|episode/g,games:/game|play|level|chess|player|team|score/g,sport:/football|sport|gym|run|fitness|training|match|swim|tennis/g,tech:/computer|phone|app|internet|software|code|robot|laptop|online/g,travel:/travel|trip|airport|hotel|visit|country|flight|tourist|journey/g,food:/food|cook|restaurant|dinner|recipe|coffee|kitchen|lunch|bread/g,science:/science|space|planet|research|doctor|health|medicine|tooth|teeth|hospital|nature/g,study:/exam|university|lesson|teacher|student|college|homework/g};
function interests(d){try{var sc={},txt=((U().savedWords||[]).slice(-80).join(' ')+' ');Object.keys(d.act||{}).forEach(function(k){txt+=Object.keys((d.act[k].items)||{}).join(' ')+' '});txt=txt.toLowerCase();
 Object.keys(KW).forEach(function(k){var m=txt.match(KW[k]);if(m)sc[k]=(sc[k]||0)+m.length});
 var c=d.clicks||{};function add(k,w){if(w)sc[k]=(sc[k]||0)+w}add('movies',(c.movies||0)*2);add('music',(c.music||0)*2);add('games',(c.game||0)*2);add('science',(c.scan||0));add('tech',(c.tutor||0));
 var fs=0,as=0;Object.keys(d.act||{}).forEach(function(k){fs+=d.act[k].film||0;as+=d.act[k].aud||0});add('movies',Math.floor(fs/600));add('music',Math.floor(as/300));
 return Object.keys(sc).filter(function(k){return sc[k]>=2}).sort(function(a,b){return sc[b]-sc[a]}).slice(0,3)}catch(e){return []}}


function camMix(d,out,r){if(!camOn())return out;if(r()>(minutes(d)<=10?.5:.85))return out;var k=((d.tot||0)%2===0)?'camsay':'camshow';out=out.slice();var i=out.indexOf('say');if(i>=0)out[i]=k;else out.push(k);out.sort(function(a,b){return T[a].ord-T[b].ord||0});return out}

/* ---------- level check: twelve short questions for people who skipped the first test ---------- */
function needCheck(d,quick){return !quick&&!d.placed&&d.lcSkip!==L.today()}
var CHK=[['gap',0],['gap',1],['gap',2],['correct',1],['correct',2],['match',1],['listen',0],['listen',2],['read',1],['say',0],['say',2],['write',1]];
function checkSes(d){PACK=null;return{day:L.today(),kind:'check',steps:CHK.map(function(x,i){return{id:'c'+i,type:x[0],ft:x[1],done:0}}),i:0,n:0,used:{},xp:0,sc:0,cnt:0,quick:'',before:snap(d),startedAt:Date.now(),sec:0,bsec:0,brk:{}}}
function checkCalc(ses){var by={};SKILLS.forEach(function(k){by[k]=[[],[],[]]});
 ses.steps.forEach(function(st){if(!st.done)return;T[st.type].sk.forEach(function(k){by[k][st.ft].push(st.score||0)})});
 var out={};SKILLS.forEach(function(k){var a=by[k].map(function(x){return x.length?x.reduce(function(p,c){return p+c},0)/x.length:null}),m=a.slice();
  if(m[0]==null)m[0]=m[1]!=null?m[1]:(m[2]!=null?m[2]:null);if(m[0]==null){out[k]=null;return}
  if(m[1]==null)m[1]=m[2]!=null?Math.max(m[2],m[0]*.8):m[0]*.8;if(m[2]==null)m[2]=m[1]*.6;
  m[1]=Math.min(m[1],m[0]+.3);m[2]=Math.min(m[2],m[1]+.3);out[k]=clamp(6+26*m[0]+26*m[1]+40*m[2],4,96)});
 if(out.pronunciation==null&&out.speaking!=null)out.pronunciation=out.speaking;if(out.speaking==null&&out.pronunciation!=null)out.speaking=out.pronunciation;
 return out}
function checkIntro(b,d,tok){b.innerHTML='<div class="dl-load dl2-int"><div class="dl-orb"></div><h3>Let\'s find your level</h3><p>Twelve short questions: grammar, words, listening, reading, speaking and writing. About 6 minutes. Answer honestly. If you do not know, make your best guess. Luna uses the result to build every day for you.</p><div class="dl-ra"><button type="button" class="lab-go" id="dl-cs">Start level check</button></div></div>';
 var tt=$('.lab-ti small');if(tt)tt.textContent='Level check';
 $('#dl-cs',b).onclick=function(){if(tok!==TOK)return;var ses=checkSes(d);d.ses=ses;save();CUR={ses:ses,quick:'',host:b,d:d,tok:tok};startTimer();run()};
}
function checkFinish(C){var ses=C.ses,d=C.d,b=C.host,u=U();stopTimer();ses.fin=1;var est=checkCalc(ses);SKILLS.forEach(function(k){if(est[k]!=null)d.sk[k]=est[k]});
 d.placed=true;d.lcAt=L.today();d.base={};SKILLS.forEach(function(k){d.base[k]=d.sk[k]});d.baseAt=L.today();d.ses=null;d.lcRes={at:L.today(),sk:snapNow(d)};
 var o=overall(d);if(!u.placement||!u.placement.cefr){u.placement={band:ielts(o),cefr:cefr(o),g:ielts(d.sk.grammar),r:ielts(d.sk.reading),s:ielts(d.sk.speaking),ai:0,at:Date.now(),check:1,imp:[],str:[],plan:'',sp:{f:0,v:0,g:0,p:0}};try{document.dispatchEvent(new CustomEvent('lr-placement'))}catch(e){}}
 save();try{triggerConfetti()}catch(e){}L.buzz([20,60,20,60,40]);var tt=$('.lab-ti small');if(tt)tt.textContent='Your level';
 var srt=SKILLS.slice().sort(function(a,c){return d.sk[c]-d.sk[a]}),best=srt[0],weak=srt[srt.length-1];
 b.innerHTML='<div class="dl-res"><div class="lber-ring big" style="--p:'+(o/100).toFixed(3)+'"><b>'+cefr(o)+'</b></div><h2>Your level: '+cefr(o)+'</h2><p class="lab-mut">About IELTS '+ielts(o).toFixed(1)+'. Strongest: '+SKN[best]+'. Needs most care: '+SKN[weak]+'. Luna will start there.</p>'+
  '<div class="dl-sk">'+SKILLS.map(function(k){var v=d.sk[k];return '<div class="dl-skr"><span>'+SKN[k]+'</span><div class="dl-bar2"><i style="width:'+v.toFixed(1)+'%;background:'+SKC[k]+'"></i></div><em>'+cefr(v)+'</em></div>'}).join('')+'</div>'+
  '<p class="lab-mut">This is a quick estimate. It sharpens with every exercise you do.</p><div class="dl-ra"><button type="button" class="lab-go ghost" id="dl-dn">Later</button><button type="button" class="lab-go" id="dl-go">Start today\'s session</button></div></div>';
 $('#dl-dn',b).onclick=function(){L.close()};$('#dl-go',b).onclick=function(){L.close();setTimeout(function(){start()},320)}}
function snapNow(d){var o={};SKILLS.forEach(function(k){o[k]=Math.round(d.sk[k]*10)/10});return o}

/* ---------- starting a session ---------- */
async function start(quick){var d=S();if(!d.pref&&!quick)return prefs(function(){start()});
 var tok=++TOK;
 L.open('daily','Daily Luna',quick?'Quick practice · '+SKN[quick]:'Your session for today',function(b){
  b.innerHTML='<div class="dl-load"><div class="dl-orb"></div><h3>Luna is preparing your session…</h3><p>Planning your path and getting your translations.</p>'+L.spin()+'</div>';
  (async function(){
   var resume=(!quick&&d.ses&&d.ses.day===L.today()&&!d.ses.fin)?d.ses:null;
   if(!resume&&needCheck(d,quick)){if(tok!==TOK||!$('#lab-ov'))return;return checkIntro(b,d,tok)}
   try{if(!(resume&&resume.kind==='check'))await Promise.race([buildPack(d),delay(quick?2500:7000)])}catch(e){}
   if(tok!==TOK||!$('#lab-ov'))return;
   var ses=resume;if(!ses){ses=newSes(d,quick);if(!quick){d.ses=ses;save()}}
   try{await Promise.race([prepTr(ses),delay(8500)])}catch(e){}
   if(tok!==TOK||!$('#lab-ov'))return;
   CUR={ses:ses,quick:quick,host:b,d:d,tok:tok};startTimer();run()})();
  return function(){CUR=null;TOK++;stopCam();stopTimer();hideBreak();try{refresh()}catch(e){}}})}

/* ---------- camera speaking: talk to the camera, an examiner AI listens ---------- */
var CS=null;
function stopCam(){if(CS){try{CS.getTracks().forEach(function(t){t.stop()})}catch(e){}CS=null}}
var PTALK=[['','Tell me about your day so far.'],['','Describe the place where you live.'],['','Talk about a person you admire and why.'],['music','Talk about the music you like. Who do you listen to, and when?'],['movies','Describe a film or series you enjoyed. What was it about?'],['games','Explain a game you like. How do you play it?'],['sport','Talk about a sport you play or watch.'],['tech','How do you use your phone every day? Is it good or bad for you?'],['travel','Describe a place you would like to visit and why.'],['food','Describe a meal you love. How is it made?'],['science','Explain something interesting you learned recently.'],['study','Talk about your studies. What is easy and what is hard?'],['','What did you do last weekend? Give details.'],['','Talk about your best friend. What are they like?'],['','What are your plans for next year?'],['','Describe your morning routine step by step.'],['','Talk about a problem you solved. What did you do?'],['','What would you change in your city? Give reasons.'],['','Describe a happy memory from your childhood.'],['','Give advice to a person who wants to learn English fast.'],['','Talk about your dream job. Why is it right for you?'],['travel','Tell me about a trip you remember well.'],['movies','Would you rather watch a film at home or at the cinema? Why?'],['music','Can music help you learn English? Explain your opinion.'],['tech','Will robots and AI take people\'s jobs? What do you think?'],['','Describe your favourite room at home.'],['','What makes a good teacher? Give examples.'],['food','Tell me how you would cook something for a guest.'],['sport','Why is exercise important? How do you stay active?'],['','Talk about something you want to get better at, and how.']];
var PSHOW=['Find something blue near you.','Find something you use every day.','Find an object on your desk.','Find something round.','Find something made of metal or plastic.','Show something you use to study.','Find something you charge.','Find your favourite object in the room.','Find something small enough to hold in one hand.','Find something that is older than you.'];
GEN.camsay=function(ses,r,t){var d=S(),it=interests(d),rec=d.pu||[],pool=PTALK.filter(function(x){return rec.indexOf(x[1])<0});if(!pool.length){pool=PTALK;d.pu=[]}
 var wt=[];pool.forEach(function(x){var w=x[0]&&it.indexOf(x[0])>=0?3:1;for(var i=0;i<w;i++)wt.push(x)});var x=pick(wt,r);d.pu=(d.pu||[]).concat([x[1]]).slice(-24);
 return{p:x[1],h:'Look at the camera. Speak for about 30 seconds. Use full sentences.',secs:30,kind:'talk'}};
GEN.camshow=function(ses,r,t){var p=pick(PSHOW,r);return{p:p+' Hold it up to the camera.',h:'Say what it is, its colour and shape, and what you use it for. Three sentences or more.',secs:30,kind:'show'}};
function targetBand(){var tg=String(U().target||''),m=tg.match(/IELTS\s*([0-9.]+)/i);if(m)return +m[1];var c=tg.match(/\b(A1|A2|B1|B2|C1|C2)\b/);return c?({A1:3,A2:4,B1:5.5,B2:6.5,C1:7.5,C2:8.5}[c[1]]):7}
async function speakEval(txt,d0,snapUrl,n,conf){var d=S(),lv=cefr(d.sk.speaking),out;
 if(n<4)return{ok:false,score:.15,shown:'I could hardly hear you.',note:'Check the microphone and speak a little longer next time.'};
 if(aiOn()){try{var sys='You are a strict, kind IELTS speaking examiner. The learner (level '+lv+', target band '+targetBand().toFixed(1)+') spoke to a camera. You get an automatic transcript without punctuation; recognition errors are possible, so judge ideas, grammar patterns and vocabulary, not spelling. Reply JSON ONLY: {"band":number 1-9 in steps of 0.5,"fluency":1-9,"vocabulary":1-9,"grammar":1-9,"feedback":"one short sentence in English","tip":"the single most useful thing to do to reach the next half band, max 16 words","better":"one sentence the learner said, rewritten at a higher level","fixes":[{"said":"short wrong phrase from the transcript","fix":"correct phrase","why":"max 8 words"}]'+(d0.kind==='show'?',"match":true or false (does the description fit the object in the photo),"seen":"what you see in the photo, max 6 words"':'')+'}. Max 2 fixes.';
   var usr=[{role:'user',content:[{type:'text',text:'Task: '+d0.p+'\nTranscript ('+n+' words): '+txt}].concat(d0.kind==='show'&&snapUrl?[{type:'image_url',image_url:{url:snapUrl,detail:'low'}}]:[])}];
   var j=await L.ai(sys,usr,{max:600,t:.2,ms:40000});var bd=clamp(+j.band||5,1,9);
   out={band:bd,fl:j.fluency,vo:j.vocabulary,gr:j.grammar,fb:j.feedback||'',tip:j.tip||'',better:j.better||'',fixes:(j.fixes||[]).slice(0,2),seen:j.seen,match:j.match,ai:1}}catch(e){out=null}}
 if(!out){var w=txt.toLowerCase().split(/\s+/).filter(Boolean),u=new Set(w).size/w.length,al=w.join('').length/w.length;var bd=Math.round(clamp(2.5+Math.min(n,70)/70*2+u*1.6+(al-3.6)*.5,2,7)*2)/2;out={band:bd,fb:'This is a rough estimate from length and word variety.',tip:'Connect AI in the AI Tutor to get exact feedback and corrections.',fixes:[],ai:0}}
 var fl=(String(txt).toLowerCase().match(/\b(um+|uh+|er+|erm|ah+|hmm+|you know|i mean)\b/g)||[]).length;d.spk=d.spk||[];d.spk.push({day:L.today(),b:out.band,n:n,ai:out.ai?1:0,f:fl});d.spk=d.spk.slice(-40);
 var s=clamp(out.band/9+.05,0,1),tgt=targetBand();
 var shown='Speaking band (practice estimate) '+(out.ai?'':'≈ ')+out.band.toFixed(1)+(out.fl?' · Fluency '+out.fl+' · Vocabulary '+out.vo+' · Grammar '+out.gr:'')+' · Fillers (um, uh, er): '+fl;
 var note=(out.fb||'')+(out.match===false?' The AI did not see that object in your photo.':'')+(out.tip?' To go higher: '+out.tip:'')+(out.band<tgt?' Target '+tgt.toFixed(1)+', you are '+(tgt-out.band).toFixed(1)+' away.':' You are at your target. Keep it steady.');
 var rs={ok:out.band>=5&&out.match!==false,score:out.match===false?Math.min(s,.5):s,shown:shown,note:note,say:out.better||''};
 if(out.fixes.length)rs.wrongs=out.fixes.filter(function(f){return f&&f.said&&f.fix}).map(function(f){return{t:f.said,fix:f.fix,why:f.why||'Speaking'}});
 return rs}
R.camsay=function(host,d,api){var txt='',conf=[],on=false,left=d.secs,tm=null,rec=null,snapUrl='',self=null,v;
 host.innerHTML='<div class="dl2-cam"><video id="dl2-cv" autoplay playsinline muted></video><div class="dl2-co" id="dl2-co" hidden>Camera is off. You can still speak.</div><div class="dl2-tmr" id="dl2-tmr">'+d.secs+'s</div></div><p class="dl-sent">'+esc(d.p)+'</p><p class="dl-hint">'+esc(d.h)+'</p>'+
  (SR?'<div class="dl-play"><button type="button" class="dl-big rec" id="dl2-mc" aria-label="Start speaking">'+IC.mic+'</button></div>':'<div class="dl-self"><button type="button" class="lab-chip" id="dl2-st">Start 30-second timer</button><p class="dl-hint">Speech recognition is not available here, so rate yourself after you speak.</p><div id="dl2-rt" hidden><button type="button" class="lab-opt" data-v="0.85">I spoke well</button><button type="button" class="lab-opt" data-v="0.55">I spoke a little</button><button type="button" class="lab-opt" data-v="0.25">I could not</button></div></div>')+
  '<p class="dl-heard" id="dl2-h">'+(SR?'Tap the microphone and talk to the camera.':'')+'</p><p class="dl2-priv">Your camera stays on this device and is never recorded.'+(d.kind==='show'&&aiOn()?' One small photo is sent to the AI to check your answer.':'')+'</p>';
 v=$('#dl2-cv',host);var tmr=$('#dl2-tmr',host),hh=$('#dl2-h',host);
 if(CAMOK){navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640}},audio:false}).then(function(s){if(!CUR){s.getTracks().forEach(function(t){t.stop()});return}CS=s;v.srcObject=s;var p=v.play&&v.play();if(p&&p.catch)p.catch(function(){})}).catch(function(){$('#dl2-co',host).hidden=false})}else $('#dl2-co',host).hidden=false;
 function shot(){if(d.kind!=='show'||!v||!v.videoWidth)return;try{var c=D.createElement('canvas'),w=480,h=Math.round(w*v.videoHeight/v.videoWidth);c.width=w;c.height=h;c.getContext('2d').drawImage(v,0,0,w,h);snapUrl=c.toDataURL('image/jpeg',.6)}catch(e){}}
 function stopRec(){on=false;clearInterval(tm);var mc=$('#dl2-mc',host);if(mc)mc.classList.remove('live');shot();try{rec&&rec.stop()}catch(e){}rec=null;setTimeout(function(){var n=txt.trim()?txt.trim().split(/\s+/).length:0;hh.innerHTML=n?'I heard <b>'+n+' words</b>: '+esc(txt.trim().slice(0,160))+(txt.length>160?'…':'')+(n<8?'<br>A bit short. Tap the microphone to try again.':''):'I did not hear you. Check the microphone and try again.';api.ready(n>=4)},500)}
 function startRec(){if(on)return;txt='';conf=[];left=d.secs;tmr.textContent=left+'s';on=true;var mc=$('#dl2-mc',host);mc.classList.add('live');hh.textContent='Listening… keep talking.';
  var r=new SR();r.lang='en-US';r.continuous=true;r.interimResults=true;rec=r;
  r.onresult=function(e){var fin='',tmp='';for(var i=e.resultIndex;i<e.results.length;i++){var rs=e.results[i];if(rs.isFinal){fin+=rs[0].transcript+' ';conf.push(rs[0].confidence||0)}else tmp+=rs[0].transcript}txt+=fin;hh.textContent=(txt+tmp).slice(-140)};
  r.onend=function(){if(on&&left>0){try{r.start()}catch(x){}}};r.onerror=function(ev){if(ev.error==='not-allowed'||ev.error==='service-not-allowed'){on=false;clearInterval(tm);mc.classList.remove('live');hh.textContent='The microphone is blocked. Allow it in your browser settings.'}};
  try{r.start()}catch(x){}tm=setInterval(function(){left--;tmr.textContent=Math.max(0,left)+'s';if(left<=0)stopRec()},1000)}
 if(SR){$('#dl2-mc',host).onclick=function(){if(on)stopRec();else startRec()}}
 else{var rt=$('#dl2-rt',host);$('#dl2-st',host).onclick=function(){var b=this;b.disabled=true;left=d.secs;tm=setInterval(function(){left--;tmr.textContent=Math.max(0,left)+'s';if(left<=0){clearInterval(tm);shot();rt.hidden=false}},1000)};
  rt.querySelectorAll('.lab-opt').forEach(function(b){b.onclick=function(){self=+b.dataset.v;rt.querySelectorAll('.lab-opt').forEach(function(x){x.classList.remove('sel')});b.classList.add('sel');api.ready(true)}})}
 return{check:async function(){stopCam();if(on){on=false;clearInterval(tm);try{rec&&rec.stop()}catch(e){}}
  if(!SR){var d2=S();d2.spk=d2.spk||[];return{ok:self>=.55,score:self,shown:'You rated yourself.',note:'Use Chrome on Android for real speaking feedback from the AI.'}}
  var n=txt.trim()?txt.trim().split(/\s+/).length:0;return await speakEval(txt.trim(),d,snapUrl,n,conf)}}};
R.camshow=R.camsay;

/* ---------- Progress: then and now, honest reasons, speaking band ---------- */
var SH={listening:'Listen',speaking:'Speak',pronunciation:'Pron.',reading:'Read',writing:'Write',vocab:'Vocab',grammar:'Gram.'};
function radar(then,now){var n=SKILLS.length,cx=140,cy=135,Rr=88;function pt(i,v){var a=-Math.PI/2+i*2*Math.PI/n,r=Rr*v/100;return[cx+Math.cos(a)*r,cy+Math.sin(a)*r]}function poly(f){return SKILLS.map(function(k,i){return pt(i,f(k)).map(function(x){return x.toFixed(1)}).join(',')}).join(' ')}
 var grid=[25,50,75,100].map(function(g){return '<polygon points="'+poly(function(){return g})+'" class="dl2-rg"/>'}).join('');
 var ax=SKILLS.map(function(k,i){var p=pt(i,100),q=pt(i,122);return '<line x1="'+cx+'" y1="'+cy+'" x2="'+p[0].toFixed(1)+'" y2="'+p[1].toFixed(1)+'" class="dl2-rg"/><text x="'+q[0].toFixed(1)+'" y="'+q[1].toFixed(1)+'" text-anchor="middle" dominant-baseline="middle" class="dl2-rl">'+SH[k]+'</text>'}).join('');
 return '<svg viewBox="0 0 280 270" class="dl2-rad" role="img" aria-label="Skill chart: your skills at the start (dashed) and now (filled)">'+grid+ax+'<polygon points="'+poly(function(k){return then[k]})+'" class="dl2-rt"/><polygon points="'+poly(function(k){return now[k]})+'" class="dl2-rn"/>'+SKILLS.map(function(k,i){var p=pt(i,now[k]);return '<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="3.4" fill="'+SKC[k]+'"/>'}).join('')+'</svg>'}
function lineChart(vals,labs,color,unit){if(vals.length<2)return '<p class="lab-mut">Finish two sessions to see this chart.</p>';var w=300,h=110,pl=26,pb=18,mn=Math.min.apply(null,vals),mx=Math.max.apply(null,vals);if(mx-mn<4){mx+=2;mn-=2}var X=function(i){return pl+i/(vals.length-1)*(w-pl-6)},Y=function(v){return 6+(1-(v-mn)/(mx-mn))*(h-6-pb)};
 var pts=vals.map(function(v,i){return X(i).toFixed(1)+','+Y(v).toFixed(1)}),area='M'+X(0).toFixed(1)+','+(h-pb)+' L'+pts.join(' L')+' L'+X(vals.length-1).toFixed(1)+','+(h-pb)+' Z';
 return '<svg viewBox="0 0 '+w+' '+h+'" class="dl2-ch" role="img" aria-label="Chart of your level over time, from '+vals[0].toFixed(0)+' to '+vals[vals.length-1].toFixed(0)+'"><path d="'+area+'" fill="'+color+'" opacity=".16"/><polyline points="'+pts.join(' ')+'" fill="none" stroke="'+color+'" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>'+vals.map(function(v,i){return '<circle cx="'+X(i).toFixed(1)+'" cy="'+Y(v).toFixed(1)+'" r="3" fill="'+color+'"/>'}).join('')+'<text x="'+pl+'" y="'+(h-3)+'" class="dl2-rl" text-anchor="start">'+esc(labs[0])+'</text><text x="'+(w-6)+'" y="'+(h-3)+'" class="dl2-rl" text-anchor="end">'+esc(labs[labs.length-1])+'</text><text x="2" y="'+(Y(mx)+3).toFixed(1)+'" class="dl2-rl">'+Math.round(mx)+'</text><text x="2" y="'+(Y(mn)+3).toFixed(1)+'" class="dl2-rl">'+Math.round(mn)+'</text></svg>'}
function barsChart(d){var ks=dayKeys(14),vals=ks.map(function(k){return Math.round(((d.time&&d.time[k])||0)/60)}),mx=Math.max(10,Math.max.apply(null,vals)),w=300,h=100,bw=(w-30)/ks.length;
 return '<svg viewBox="0 0 '+w+' '+(h+16)+'" class="dl2-ch" role="img" aria-label="Minutes studied each day, last 14 days">'+vals.map(function(v,i){var bh=v/mx*(h-12),x=26+i*bw;return '<rect x="'+x.toFixed(1)+'" y="'+(h-bh).toFixed(1)+'" width="'+(bw-4).toFixed(1)+'" height="'+Math.max(bh,v?2:0).toFixed(1)+'" rx="3" fill="'+(ks[i]===L.today()?'#22d3ee':'#7c8cff')+'"/>'+(v?'<text x="'+(x+(bw-4)/2).toFixed(1)+'" y="'+(h-bh-3).toFixed(1)+'" text-anchor="middle" class="dl2-rl">'+v+'</text>':'')}).join('')+'<text x="26" y="'+(h+12)+'" class="dl2-rl">'+ks[0].slice(5)+'</text><text x="'+(w-4)+'" y="'+(h+12)+'" text-anchor="end" class="dl2-rl">today</text><text x="2" y="'+(h+1)+'" class="dl2-rl">min</text></svg>'}
function verdict(d){var b=d.base||{},now=overall(d),then=0;SKILLS.forEach(function(k){then+=b[k]!=null?b[k]:d.sk[k]});then/=SKILLS.length;var diff=now-then,ks=dayKeys(14),act=ks.filter(function(k){return ((d.time||{})[k]||0)>=120||(d.hist[k]&&d.hist[k].done)}).length,mins=ks.reduce(function(s,k){return s+((d.time||{})[k]||0)},0)/60;
 var ups=SKILLS.map(function(k){return{k:k,dv:d.sk[k]-(b[k]!=null?b[k]:d.sk[k])}}).filter(function(x){return x.dv>=1}).sort(function(a,c){return c.dv-a.dv}),lvUp=cefr(now)!==cefr(then),state=(diff>=1.5||lvUp)?'up':diff<=-1.5?'down':'flat';
 var h='<section class="lab-card dl2-vd '+state+'"><p class="dl2-vk">'+(b&&d.baseAt?'Since '+d.baseAt:'')+'</p>';
 if(d.tot<3&&state!=='up'){h+='<h3>Too early to tell</h3><p>Finish three sessions and Luna will show how far you have come.</p>'}
 else if(state==='up'){var top=Object.keys(d.acc).filter(function(k){return T[k]}).sort(function(a,c){return d.acc[c].n-d.acc[a].n}).slice(0,2).map(function(k){return T[k].lbl.toLowerCase()});
  h+='<h3>'+(lvUp?'Level up! '+cefr(then)+' → '+cefr(now):'You are moving up')+'</h3><p>Overall +'+diff.toFixed(1)+' points.</p><ul>'+ups.slice(0,4).map(function(x){return '<li><b>'+SKN[x.k]+'</b> +'+x.dv.toFixed(1)+' ('+cefr(b[x.k])+' → '+cefr(d.sk[x.k])+')</li>'}).join('')+'</ul><p class="lab-mut">What helped: you practised on '+act+' of the last 14 days'+(top.length?', mostly '+top.join(' and '):'')+'.</p>'}
 else{var why=[],lastGap=d.last?Math.round((new Date(L.today()+'T00:00:00')-new Date(d.last+'T00:00:00'))/864e5):99;
  if(act<6)why.push('You practised on only '+act+' of the last 14 days. Levels grow from regular days, not from long ones.');
  if(mins<90)why.push('Total practice in the last 14 days: '+Math.round(mins)+' minutes. Aim for about 15 minutes a day.');
  if(lastGap>=3)why.push('Your last full session was '+(lastGap>=99?'never':lastGap+' days ago')+'. A short session today restarts the habit.');
  var sk=d.skp||{n:0,of:0};if(sk.n+sk.of>=10&&sk.n/(sk.n+sk.of)>.25)why.push('You skip about '+Math.round(sk.n/(sk.n+sk.of)*100)+'% of exercises. Skipped exercises teach nothing.');
  var worst=Object.keys(d.acc).filter(function(k){return T[k]&&d.acc[k].n>=4}).sort(function(a,c){return d.acc[a].s/d.acc[a].n-d.acc[c].s/d.acc[c].n})[0];if(worst&&d.acc[worst].s/d.acc[worst].n<.6)why.push('Hardest for you: '+T[worst].lbl.toLowerCase()+' ('+Math.round(d.acc[worst].s/d.acc[worst].n*100)+'% correct). Luna will give you more of it, slowly.');
  var wk=0;dayKeys(7).forEach(function(k){var a=d.act&&d.act[k];if(a)wk+=(a.film||0)+(a.aud||0)});if(wk<600)why.push('You watched or listened to almost nothing in English this week. Listening grows from real films and music.');
  if(!why.length)why.push('You are working steadily. Skills move slowly at higher levels, so keep going.');
  h+='<h3>'+(state==='down'?'Your level slipped a little':'Your level has not moved yet')+'</h3><p>Then '+cefr(then)+' · now '+cefr(now)+' ('+(diff>=0?'+':'')+diff.toFixed(1)+' points).</p><p class="dl2-wk">Why:</p><ul>'+why.slice(0,4).map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul><p class="lab-mut">Next step: do today\'s session, then watch ten minutes of a film.</p>'}
 return h+'</section>'}
function spkHTML(d){var s=d.spk||[];if(!s.length)return '<section class="lab-card"><h4>Speaking band</h4><p class="lab-mut">Do a “Talk to the camera” exercise. An AI examiner will estimate your IELTS speaking band.</p></section>';
 var last=s[s.length-1].b,avg=s.slice(-3).reduce(function(a,c){return a+c.b},0)/Math.min(3,s.length),tg=targetBand();
 return '<section class="lab-card"><h4>Speaking band</h4><div class="dl2-sb"><b>'+last.toFixed(1)+'</b><small>latest'+(s[s.length-1].ai?'':' (rough estimate)')+'</small></div><p>Last '+Math.min(3,s.length)+' average <b>'+avg.toFixed(1)+'</b> · target <b>'+tg.toFixed(1)+'</b> · '+(avg>=tg?'you are there':(tg-avg).toFixed(1)+' to go')+'</p>'+lineChart(s.map(function(x){return x.b}),[s[0].day.slice(5),s[s.length-1].day.slice(5)],'#fb7185')+'</section>'}
function skills(){L.open('daily-skills','Progress','Where you started, where you are now.',function(b){var d=S(),o=overall(d),base=d.base||{},days=Object.keys(d.hist).sort().slice(-30),lv=days.map(function(k){return d.hist[k].lvl}).filter(function(v){return v!=null}),lvl=days.filter(function(k){return d.hist[k].lvl!=null}).map(function(k){return k.slice(5)}),er=[];try{er=L.err.active().slice(0,3)}catch(e){}
 var then={};SKILLS.forEach(function(k){then[k]=base[k]!=null?base[k]:d.sk[k]});
 b.innerHTML=verdict(d)+
 '<section class="lab-card dl-sh"><div class="dl-big2"><b>'+cefr(o)+'</b><small>Overall level</small></div><div class="dl-sd"><p><b>'+Math.round(o)+'</b> / 100 · IELTS about <b>'+ielts(o).toFixed(1)+'</b></p><p class="lab-mut">'+d.tot+' session'+(d.tot===1?'':'s')+' · '+d.streak+' day streak · '+sinceDays(d)+' day'+(sinceDays(d)===1?'':'s')+' with Luna</p></div></section>'+
 '<section class="lab-card"><h4>Start and now</h4>'+radar(then,d.sk)+'<div class="dl2-lg"><span><i class="t"></i>At the start</span><span><i class="n"></i>Now</span></div><div class="dl-sk">'+SKILLS.map(function(k){var dv=d.sk[k]-then[k];return '<div class="dl-skr"><span>'+SKN[k]+'</span><div class="dl-bar2"><i style="width:'+d.sk[k].toFixed(1)+'%;background:'+SKC[k]+'"></i><u style="left:'+then[k].toFixed(1)+'%"></u></div><em class="'+(dv>.9?'up':dv<-.9?'dn':'')+'">'+cefr(then[k])+' → '+cefr(d.sk[k])+'</em></div>'}).join('')+'</div></section>'+
 '<section class="lab-card"><h4>Your level over time</h4>'+lineChart(lv,lvl.length?lvl:['',''],'#22d3ee')+'</section>'+
 reportHTML(d)+calHTML(d)+badgeHTML(d)+'<section class="lab-card"><h4>Time with Luna</h4><div class="dl2-ts"><div><b>'+fmtM((d.time||{})[L.today()]||0)+'</b><small>today</small></div><div><b>'+fmtM(weekSecs(d))+'</b><small>this week</small></div><div><b>'+sinceDays(d)+'</b><small>days since you started</small></div></div>'+barsChart(d)+'</section>'+
 spkHTML(d)+
 '<section class="lab-card"><h4>Your activity today</h4>'+actHTML(d)+'</section>'+
 '<section class="lab-card"><h4>How you do by exercise</h4><div class="dl-sk">'+Object.keys(T).filter(function(k){return !T[k].np}).map(function(k){var a=d.acc[k];return '<div class="dl-skr"><span>'+esc(T[k].lbl)+'</span><div class="dl-bar2"><i style="width:'+(a?Math.round(a.s/a.n*100):0)+'%;background:#7c8cff"></i></div><em>'+(a?Math.round(a.s/a.n*100)+'%':'new')+'</em></div>'}).join('')+'</div></section>'+
 (er.length?'<section class="lab-card"><h4>Your top mistakes</h4>'+er.map(function(e){return '<div class="lber-r"><div class="lber-m"><s>'+esc(e.t)+'</s>'+(e.fix?'<b>'+esc(e.fix)+'</b>':'')+'</div></div>'}).join('')+'<button type="button" class="lab-go ghost sm" id="dl-eb">Open Error Bank</button></section>':'')+
 '<section class="lab-card"><h4>Your plan</h4><p>'+minutes(d)+' minutes a day · Luna builds every session for you</p><div class="dl2-pl"><button type="button" class="lab-go ghost sm" data-dl="lang">Translations: '+esc(lgO().n)+'</button><button type="button" class="lab-go ghost sm" id="dl-pf">Change my plan</button><button type="button" class="lab-go ghost sm" id="dl-cm">Camera exercises: '+(d.nocam?'Off':'On')+'</button><button type="button" class="lab-go ghost sm" id="dl-sn">Break sound: '+(muted()?'Off':'On')+'</button><button type="button" class="lab-go ghost sm" id="dl-rc">Retake level check</button></div></section>';
 var eb=$('#dl-eb',b);if(eb)eb.onclick=function(){L.close();setTimeout(function(){L.apps.errors()},300)};
 $('#dl-pf',b).onclick=function(){L.close();setTimeout(function(){prefs(function(){setTimeout(skills,60)})},300)};
 $('#dl-cm',b).onclick=function(){d.nocam=d.nocam?0:1;save();this.textContent='Camera exercises: '+(d.nocam?'Off':'On')};
 $('#dl-sn',b).onclick=function(){try{localStorage.setItem('lr_dl_mute',muted()?'0':'1')}catch(e){}this.textContent='Break sound: '+(muted()?'Off':'On');if(!muted())chime()};
 $('#dl-rc',b).onclick=function(){d.placed=false;d.lcSkip='';d.ses=null;save();L.close();setTimeout(function(){start()},320)};
 var sp=$('#dl-sp',b);if(sp)sp.onclick=function(){L.close();setTimeout(function(){start('speaking')},320)};bindAct(b);bindReport(b,d)})}

async function run(){var C=CUR;if(!C)return;stopCam();var ses=C.ses,d=C.d,b=C.host;if(ses.i>=ses.steps.length)return finish();
 if(shouldBreak(ses)){ses.brk=ses.brk||{};ses.brk[ses.i]=1;ses.bsec=0;if(!ses.quick)save();return breakScreen(C,function(){if(CUR===C)run()})}
 var st=ses.steps[ses.i],tt=$('.lab-ti small');if(tt)tt.textContent=(ses.kind==='check'?'Level check':ses.quick?'Quick practice':'Daily Luna')+' · '+(st.ph?st.ph+' · ':'')+(ses.i+1)+' of '+ses.steps.length;
 var pct=Math.round(ses.i/ses.steps.length*100);
 b.innerHTML='<div class="dl-top"><span class="dl3-mn">'+moon(Math.max(.04,ses.i/ses.steps.length*.5),30)+'</span><div class="dl-prog dl3-seg">'+ses.steps.map(function(x,j){return '<i class="'+(j<ses.i?'d':j===ses.i?'c':'')+'"></i>'}).join('')+'</div><span class="dl-tm" id="dl-tm" title="Time in this session">'+fmtT(ses.sec||0)+'</span>'+(ses.kind==='check'?'':'<span class="dl-xp">+'+ses.xp+' XP</span><button type="button" class="dl4-lg" data-dl="lang" aria-label="Translation language">'+'<i>'+lgO().f+'</i></button>')+'</div><div class="dl-body"><div class="dl-k" style="--c:'+SKC[T[st.type].sk[0]]+'">'+esc(T[st.type].lbl)+' <small>'+esc(T[st.type].sk.map(function(k){return SKN[k]}).join(' · '))+'</small></div><div class="dl-host">'+L.spin()+'</div></div><div class="dl-foot" id="dl-ft"></div>';
 var data=st.data;if(!data){data=await make(st.type,ses,d,st);if(!data){var alt=['correct','gap','wordorder'];for(var i=0;i<alt.length&&!data;i++){if(alt[i]!==st.type){data=await make(alt[i],ses,d,st);if(data)st.type=alt[i]}}}if(!data){ses.i++;return run()}st.data=data}
 if(!CUR||CUR!==C)return;st.tier=data.tier||0;
 var host=$('.dl-host',b),ft=$('#dl-ft',b),ready=false,busy=false,r;
 $('.dl-k',b).insertAdjacentHTML('afterend','<p class="dl-ins">'+instr(st.type)+'</p>');
 host.innerHTML='';
 ft.innerHTML='<button type="button" class="lab-go" id="dl-ck" disabled>Check</button>';
 var ck=$('#dl-ck',b);
 r=R[st.type](host,data,{ready:function(v){ready=!!v;ck.disabled=!v||busy}});
 if(r&&r.label)ck.textContent=r.label;
 ck.onclick=async function(){if(busy||!ready)return;busy=true;ck.disabled=true;ck.textContent='Checking…';var res;try{res=await r.check()}catch(e){res={ok:false,score:0,shown:'',note:'Something went wrong.'}}
  grade(st,res,d);if(res.teach){ses.i++;if(!ses.quick)save();return run()}fb(st,res,b)}}
function grade(st,res,d){var C=CUR,ses=C.ses,s=clamp(res.score||0,0,1);st.done=1;st.score=s;st.ok=!!res.ok;d.skp=d.skp||{n:0,of:0};d.skp.of++;
 if(ses.kind==='check'){st.xp=0;try{(res.wrongs||(res.wrong?[res.wrong]:[])).forEach(function(w){if(w&&w.t)L.err.add({k:res.wrongkind||'phrase',t:w.t,fix:w.fix||'',why:w.why||'',src:'Level check'})})}catch(e){}ses.cnt++;d.ses=ses;save();L.buzz(s>=.8?[10,40,10]:[20,40,20]);return}
 if(res.teach){st.xp=res.teach;ses.xp+=res.teach;if(!ses.quick)d.ses=ses;save();L.buzz(8);return}
 if(!res.ok&&st.data&&st.data.tw){ses.miss=ses.miss||{};ses.miss[st.data.tw]=1}
 T[st.type].sk.forEach(function(k,j){var w=j===0?1:.5,cur=d.sk[k],ct=tier(cur),tt=st.tier||0,delta=(s-.62)*5*w;if(tt>ct&&s>=.8)delta+=w;if(tt<ct&&s<.5)delta-=.5*w;d.sk[k]=clamp(cur+delta,2,98)});
 var a=d.acc[st.type]=d.acc[st.type]||{n:0,s:0};a.n++;a.s+=s;if(a.n>30){a.n=15;a.s=a.s/2}
 var xp=Math.round(6+s*8);if(ses.quick)xp=Math.round(xp*.6);ses.xp+=xp;ses.sc+=s;ses.cnt++;st.xp=xp;
 try{(res.wrongs||(res.wrong?[res.wrong]:[])).forEach(function(w){if(w&&w.t)L.err.add({k:res.wrongkind||'phrase',t:w.t,fix:w.fix||'',why:w.why||'',src:'Daily Luna'})})}catch(e){}
 if(!ses.quick)d.ses=ses;save();if(s>=.8){L.buzz([10,40,10])}else L.buzz([28,40,28])}
function finish(){var C=CUR;if(!C)return;if(C.ses.kind==='check')return checkFinish(C);stopTimer();var ses=C.ses,d=C.d,b=C.host,n=ses.cnt||0,avg=n?ses.sc/n:0,pct=Math.round(avg*100),u=U(),first=false;
 if(!ses.quick){ses.fin=1;var t=L.today();if(!d.hist[t]||!d.hist[t].done){first=true;d.xp+=ses.xp+50;ses.xp+=50;d.streak=streakNext(d,t);if(d.shieldUsed===t)ses.saved=1;earnShield(d,ses);d.last=t;d.tot++;try{srsAdd(d,ses)}catch(e){}
   try{u.gamePts=(u.gamePts||0)+ses.xp}catch(e){}try{pfFeed('mission','Daily Luna · '+pct+'% · '+n+' exercises')}catch(e){}}
  d.hist[t]={done:1,xp:ses.xp,avg:pct,lvl:Math.round(overall(d)*10)/10,n:n};Object.keys(d.hist).sort().slice(0,-40).forEach(function(k){delete d.hist[k]});
  var seen={};d.lastTypes=ses.steps.map(function(s){return s.type}).filter(function(k){return !seen[k]&&(seen[k]=1)});d.ses=null}
 else{d.xp+=ses.xp;try{u.gamePts=(u.gamePts||0)+ses.xp}catch(e){}}
 save();var tok=C.tok;
 if(pct>=70){try{triggerConfetti()}catch(e){}L.buzz([20,60,20,60,40])}
 var tt=$('.lab-ti small');if(tt)tt.textContent='Session complete';
 var line=pct>=85?'That was excellent. Your brain is building real habits.':pct>=65?'Solid work. Every correct answer makes the next one easier.':'Good effort. The mistakes are saved, we will fix them together tomorrow.';
 b.innerHTML='<div class="dl-res"><div class="lber-ring big" style="--p:'+(avg).toFixed(3)+'"><b>'+pct+'%</b></div><h2>'+(ses.quick?'Quick practice done':'Today\'s session is done')+'</h2><p class="lab-mut">'+esc(line)+'</p><div class="dl-stats"><div><b>+'+ses.xp+'</b><small>XP earned</small></div><div><b>'+(ses.quick?d.streak:d.streak)+'</b><small>day streak</small></div><div><b>'+n+'</b><small>exercises</small></div><div><b>'+fmtM(ses.sec||0)+'</b><small>time</small></div></div>'+
  '<h4 class="lab-h">Skill changes</h4><div class="dl-sk">'+SKILLS.map(function(k){var a=ses.before[k]==null?d.sk[k]:ses.before[k],z=d.sk[k],df=z-a;return '<div class="dl-skr"><span>'+SKN[k]+'</span><div class="dl-bar2"><i style="width:'+z.toFixed(1)+'%;background:'+SKC[k]+'"></i></div><em class="'+(df>.05?'up':df<-.05?'dn':'')+'">'+cefr(z)+' '+(df>.05?'▲ +':df<-.05?'▼ ':'· ')+df.toFixed(1)+'</em></div>'}).join('')+'</div>'+
  (ses.quick?'':'<h4 class="lab-h">Your activity today</h4>'+actHTML(d))+'<div class="dl-ra"><button type="button" class="lab-go ghost" id="dl-sks">My skills</button><button type="button" class="lab-go" id="dl-dn">Done</button></div></div>';
 $('#dl-dn',b).onclick=function(){L.close()};$('#dl-sks',b).onclick=function(){setTimeout(skills,50)};bindBonus(b);bindAct(b);try{finishExtras(b,C,ses,d,pct,avg)}catch(e){}}
var PHD={'Warm-up':'Bring back what you learned before','Learn':'Meet 4 new words inside real sentences','Practise':'Listen, fill the gaps, build sentences','Use it':'Type what you hear, then say and write it','Lock in':'Recall the words from memory','Mission':'One small real-life task'};
function phDesc(g,d){if(g.ph==='Warm-up')return g.types.indexOf('recall')>=0?'Bring back words from earlier days':'Fix a mistake from your Error Bank';return PHD[g.ph]||''}

function dcInfo(){var r={n:0,done:0,list:[]};try{var q=window.LRDAILY;if(q&&q.list){r.list=q.list();r.n=r.list.length;r.done=r.list.filter(function(x){return x.done}).length}}catch(e){}return r}
function moreOK(){if(status(S()).k==='done')return true;L.toast('Finish today\'s path first. Then more tasks unlock.');return false}
function moreHTML(d,st){return '';var I=dcInfo();if(!I.n)return '';
 if(st.k!=='done')return '<div class="dl5-more lock"><i class="dl5-ic">🔒</i><div><b>More tasks</b><small>Unlock after today\'s path · '+I.n+' optional tasks</small></div></div>';
 var nx=I.list.filter(function(x){return !x.done}).slice(0,3);
 if(!nx.length)return '<div class="dl5-more all"><i class="dl5-ic">🏆</i><div><b>Every task is done</b><small>You finished all '+I.n+' extra tasks today</small></div></div>';
 return '<div class="dl5-more"><div class="dl5-mh"><b>More tasks</b><small>'+I.done+'/'+I.n+' done · optional</small></div>'+nx.map(function(x){return '<button type="button" class="dl5-t" data-dl="dc" data-id="'+x.id+'"><span class="dl5-ic">'+x.ic+'</span><span class="dl5-tx"><b>'+esc(x.en)+'</b><small>'+esc(x.sk)+'</small></span><em>+'+x.p+' XP</em></button>'}).join('')+'<button type="button" class="dl-lk dl5-all" data-dl="dcall">See all '+I.n+' tasks</button></div>'}
function addXP(n){try{var d=S();d.xp=(d.xp||0)+n;save();refresh()}catch(e){}}
function card(){var d=S(),st=status(d),u=U(),nm=String(u.name||'').split(' ')[0],t=L.today(),ls=liveStreak(d),lo=lgO(),mn=minOf(d,t),goal=minutes(d),gp=Math.min(1,mn/goal),weak=SKILLS.slice().sort(function(a,b){return d.sk[a]-d.sk[b]})[0],due=srsDue(d).length;
 var ses=d.ses&&d.ses.day===t&&d.ses.steps&&!d.ses.quick&&d.ses.kind!=='check'?d.ses:null,first=(!d.placed&&st.k==='new');
 var steps=st.k==='done'?[]:(ses?ses.steps:planSteps(d)),groups=[];
 steps.forEach(function(x){var ph=x.ph||phOf(x.type,x.mode),g=groups[groups.length-1];if(!g||g.ph!==ph){g={ph:ph,n:0,done:0,types:[],steps:[]};groups.push(g)}g.n++;if(x.done)g.done++;g.types.push(x.type);g.steps.push(x)});
 var cur=-1;groups.forEach(function(g,i){if(cur<0&&g.done<g.n)cur=i});
 var pct=st.n?st.done/st.n:0,ph=st.k==='done'?.5:Math.max(.12,pct*.5);
 var hello=first?'Let\'s find your level first. About 6 minutes, and it shapes every day after.':st.k==='done'?'Today\'s path is complete. Luna brings your new words back at the right time, so all you need to do is return tomorrow.':st.k==='prog'?'You are on step '+(st.done+1)+' of '+st.n+'. Pick up where you stopped.':atRisk(d)?'Your streak is on the line. Today\'s path is ready, and it keeps it alive.':greetTime()+(nm?', '+nm:'')+'. Luna planned your path for today'+(due?'. '+due+' word'+(due>1?'s are':' is')+' ready to come back.':'.');
 var btn=st.k==='prog'?'Continue · step '+(st.done+1)+' of '+st.n:'Start today\'s path';if(first)btn='Find my level';
 var path='';if(!first&&groups.length)path='<ol class="dl4-path" aria-label="Today\'s path">'+groups.map(function(g,i){var dn=g.done>=g.n,on=i===cur;return '<li class="'+(dn?'dn':on?'on':'')+'"><i class="nd">'+(dn?IC.check:'')+'</i><div class="tx"><b>'+esc(g.ph)+'</b><small>'+esc(phDesc(g,d))+'</small></div><span class="sd" aria-hidden="true">'+g.steps.map(function(x){return '<u class="'+(x.done?'d':'')+'"></u>'}).join('')+'</span>'+(on?'<button type="button" class="dl6-pgo" data-dl="start" aria-label="Go to '+esc(g.ph)+'">Go<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>':'')+'</li>'}).join('')+'</ol>';
 var words='';var lw=st.k==='done'&&d.lastWords&&d.lastWords.day===t?d.lastWords.words:(ses&&ses.tg?ses.tg.words.map(function(w){return{w:w,m:short(trNow(w))}}):null);
 if(lw)words='<div class="dl4-wd"><small>'+(st.k==='done'?'Locked in today':'Today\'s words')+'</small>'+lw.map(function(x){return '<span class="'+(x.miss?'wk':'')+'"><b>'+esc(x.w)+'</b>'+(x.m?'<em dir="auto">'+esc(x.m)+'</em>':'')+'</span>'}).join('')+'</div>';
 var wk=dayKeys(7).map(function(k){var h=d.hist[k],dn=h&&h.done,sv=d.saved&&d.saved[k],p=dn?.5:sv?.2:(k===t?Math.min(.45,gp*.45):0),nmD=['S','M','T','W','T','F','S'][new Date(k+'T00:00:00Z').getUTCDay()];
  return '<div class="dl3-d'+(k===t?' td':'')+(dn?' on':'')+(sv?' sv':'')+'" title="'+k+'">'+moon(p,30)+'<small>'+nmD+'</small></div>'}).join('');
 var done=0,bt=0;try{var B=bonusList(d);bt=B.list.length;B.list.forEach(function(k){if(B.done[k])done++})}catch(e){}
 var main=st.k==='done'?'<button type="button" class="lab-go dl-start dl4-extra" data-dl="extra">Extra round with Luna<small>She picked '+esc(SKN[weak].toLowerCase())+', your weakest skill</small></button>':'<button type="button" class="lab-go dl-start" data-dl="start">'+btn+(st.k==='new'&&!first?'<small>About '+Math.max(5,Math.round(st.n*1.5))+' min · '+st.n+' steps</small>':first?'<small>About 6 min</small>':'')+'</button>';
 return '<div class="dl dl3 dl4"><div class="dl3-sky" aria-hidden="true"></div>'+
 '<div class="dl-hd dl3-hd"><div class="dl3-moon">'+moon(ph,92)+'</div><div class="dl-hx"><p class="dl-kick">Daily Luna</p><h2>'+esc(st.k==='done'?'All done for today':first?'Your first step':'Luna\'s path for today')+'</h2></div><button type="button" class="lab-ic sm" data-dl="hello" aria-label="Hear Luna">'+IC.say+'</button></div>'+
 '<p class="dl-hello">'+esc(hello)+'</p>'+openLine(d)+
 '<button type="button" class="dl4-lang" data-dl="lang" aria-label="Change translation language"><i class="dl4-lgi">'+lo.f+'</i><span>Translations in <b class="dl4-lgn">'+esc(lo.n)+'</b></span><u>Change</u></button>'+
 '<div class="dl3-kpi"><div class="k1"><b>'+ls+'</b><small>day streak'+((d.shield||0)>0?' · <u title="Moon shield: saves your streak if you miss a day">🛡 '+d.shield+'</u>':'')+'</small></div><div><b>'+cefr(overall(d))+'</b><small>level</small></div><div><b>'+d.xp+'</b><small>XP</small></div>'+
 '<div class="g"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15.9" class="g0"/><circle cx="18" cy="18" r="15.9" class="g1" stroke-dasharray="'+(gp*100).toFixed(1)+' 100" transform="rotate(-90 18 18)"/></svg><b>'+mn+'<em>/'+goal+'</em></b><small>min today</small></div></div>'+
 path+words+main+(window.DLM&&DLM.luna?DLM.luna():"")+moreHTML(d,st)+
 '<div class="dl3-wk" aria-label="This week">'+wk+'</div>'+
 '<div class="dl-ft"><button type="button" class="dl-lk" data-dl="skills">Progress</button><button type="button" class="dl-lk" data-dl="dcall">Daily Task '+dcInfo().done+'/'+(dcInfo().n||500)+'</button><button type="button" class="dl-lk" data-dl="prefs">Plan</button></div></div>'}

})();
