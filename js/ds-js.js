/* LunaRise design system motion: Hub entrance, count-up numbers, pointer spotlight, crisp chip icons.
   Works on top of the existing DOM; every part is optional and fails silently. */
(function(){
'use strict';
var D=document,H=D.documentElement;
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function lite(){return H.classList.contains('lite')||D.body.classList.contains('lite')}
function $(id){return D.getElementById(id)}

/* ---------- chips: swap the leading emoji for a vector icon (CSS draws it) ---------- */
var EMO=/^(?:[\u2190-\u21FF\u2300-\u23FF\u24C2\u25A0-\u27BF\u2900-\u297F\u2B00-\u2BFF\u3030\u303D\u3297\u3299\uFE0F\u200D]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|\uD83E[\uDD00-\uDFFF])+\s*/;
var CHIPS={'hb-lvl':1,'hb-streak':1,'hb-target':1,'hb-est':1,'hb-dl':1};
function fixChip(el){
 if(!el||!CHIPS[el.id])return;
 var t=el.textContent,n=t.replace(EMO,'');
 if(n!==t)el.textContent=n;
 el.classList.toggle('ds-empty',!n.trim());
 if(!el.classList.contains('ds-ic'))el.classList.add('ds-ic');
}
function fixChips(){for(var k in CHIPS)fixChip($(k))}
var chipObs=null;
function watchChips(){
 var row=$('hb-lvl');row=row&&row.parentNode;if(!row||chipObs)return;
 fixChips();
 chipObs=new MutationObserver(function(){chipObs.disconnect();fixChips();chipObs.observe(row,{childList:true,subtree:true,characterData:true})});
 chipObs.observe(row,{childList:true,subtree:true,characterData:true});
}

/* ---------- count-up: animate the visible number to the value the app has set ---------- */
var NUM=/\d[\d,]*/;
function countUp(el,ms){
 if(!el||RM)return;
 var txt=el.textContent,m=txt.match(NUM);if(!m)return;
 var end=parseInt(m[0].replace(/,/g,''),10);if(!(end>0))return;
 var comma=m[0].indexOf(',')>=0||end>=10000,pre=txt.slice(0,m.index),post=txt.slice(m.index+m[0].length);
 var t0=performance.now(),stop=false;
 var obs=new MutationObserver(function(){stop=true;obs.disconnect()});
 function fmt(v){return comma?v.toLocaleString('en-US'):String(v)}
 function put(v){obs.disconnect();el.textContent=pre+fmt(v)+post;if(!stop)obs.observe(el,{childList:true,characterData:true,subtree:true})}
 obs.observe(el,{childList:true,characterData:true,subtree:true});
 (function step(now){
  if(stop)return;
  var p=Math.max(0,Math.min(1,(now-t0)/ms)),e=1-Math.pow(1-p,3);
  put(Math.round(end*e));
  if(p<1)requestAnimationFrame(step);else obs.disconnect();
 })(t0);
}

/* ---------- staggered entrance ---------- */
var entered=0;
function enter(){
 var v=$('view-dashboard');if(!v||v.classList.contains('hidden')||RM)return;
 /* the staggered entrance plays once, when the app opens; coming back to the Hub only the section glide plays */
 if(entered++)return;
 var list=[],hero=v.querySelector('.hb-hero');
 if(hero){
  var inn=hero.querySelector('.hb-hero-in');
  if(inn&&inn.firstElementChild)[].forEach.call(inn.firstElementChild.children,function(c){list.push(c)});
  var ring=hero.querySelector('.hb-ring');if(ring)list.push(ring);
  [].forEach.call(hero.children,function(c){if(c!==inn&&!c.classList.contains('hb-aur'))list.push(c)});
 }
 var n=0;
 [].forEach.call(v.children,function(c){
  if(c===hero||c.offsetParent===null||n>6)return;
  var r=c.getBoundingClientRect();if(r.top>innerHeight*1.1)return;
  list.push(c);n++;
 });
 /* one style pass for all: removing, reading layout once, then adding (a read per element forced a layout each time) */
 list.forEach(function(el,i){el.style.setProperty('--i',i);el.classList.remove('ds-st')});
 void v.offsetWidth;
 list.forEach(function(el){el.classList.add('ds-st')});
 /* drop the class afterwards so no lingering transform fights other effects */
 setTimeout(function(){list.forEach(function(el){el.classList.remove('ds-st');el.style.removeProperty('--i')})},(list.length*65)+900);
 countUp($('hb-goal-n'),900);
 countUp($('hb-xp'),1100);
}

/* ---------- pointer spotlight on hero and Hub cards (mouse / pen only, not on lite) ---------- */
function spotlight(){
 if(RM||!(window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches))return;
 var raf=0,tgt=null,ev=null;
 D.addEventListener('pointermove',function(e){
  if(lite())return;
  var el=e.target&&e.target.closest&&e.target.closest('#view-dashboard .hb-hero,#view-dashboard .hb-card');
  if(!el)return;tgt=el;ev=e;
  if(!raf)raf=requestAnimationFrame(function(){raf=0;var r=tgt.getBoundingClientRect();
   tgt.style.setProperty('--mx',(ev.clientX-r.left)+'px');tgt.style.setProperty('--my',(ev.clientY-r.top)+'px')});
 },{passive:true});
}


/* ---------- navigation: direction of the section change, hide-on-scroll tab bar ---------- */
var ORDER={dashboard:0,certificates:2,'ai-chat':3,profile:4};
function viewNow(){var b=D.body&&D.body.dataset.view;if(b)return b;var v=D.querySelector('.view-panel:not(.hidden)');return v?v.id.replace('view-',''):'dashboard'}
function rank(v){return v in ORDER?ORDER[v]:1}
function navDir(){
 D.addEventListener('click',function(e){
  var b=e.target&&e.target.closest&&e.target.closest('nav [data-target],header [data-target]');
  if(!b)return;
  var to=b.getAttribute('data-target'),from=viewNow();
  if(to===from)return;
  var d=rank(to)>rank(from)?'r':rank(to)<rank(from)?'l':'u';
  if(H.getAttribute('data-ds-dir')!==d)H.setAttribute('data-ds-dir',d);
  navShow();
 },true);
 /* any other way of changing section (cards, menu, back buttons) rises from below */
 var nt=window.navigateTo;
 if(typeof nt==='function'&&!nt._ds){
  var w=function(){var t=arguments[0];if(!clicking&&t!==viewNow()&&H.getAttribute('data-ds-dir')!=='u')H.setAttribute('data-ds-dir','u');clicking=false;navShow();var r=nt.apply(this,arguments);revealSoon();return r};
  w._ds=1;window.navigateTo=w;
 }
}
var clicking=false;
D.addEventListener('pointerdown',function(e){clicking=!!(e.target&&e.target.closest&&e.target.closest('nav [data-target],header [data-target]'))},true);
/* the bar and header carry their own scroll classes: a class on <html> would restyle the whole page on every toggle */
var navEl=null,hdrEl=null;
function bar(){if(!navEl||!navEl.isConnected)navEl=D.querySelector('body>nav.n2-bot');return navEl}
function hdr(){if(!hdrEl||!hdrEl.isConnected)hdrEl=D.querySelector('header.sticky');return hdrEl}
function navShow(){var n=bar();if(n)n.classList.remove('ds-hide')}
function scrollBar(){
 /* cheap per frame: no layout reads (page height is refreshed only when it can change) and no DOM search unless the bar is about to hide */
 var last=scrollY,raf=0,scr=false,hid=false,maxY=0,maxT=0;
 function maxNow(t){if(t-maxT>700){maxT=t;maxY=D.documentElement.scrollHeight-innerHeight}return maxY}
 addEventListener('resize',function(){maxT=0},{passive:true});
 function set(c,on){var e;if(c==='s'){if(scr!==on){scr=on;e=hdr();if(e)e.classList.toggle('ds-scr',on)}}else if(hid!==on){hid=on;e=bar();if(e)e.classList.toggle('ds-hide',on)}}
 addEventListener('scroll',function(){
  if(raf)return;
  raf=requestAnimationFrame(function(t){raf=0;
   var y=scrollY,dy=y-last;var nb=bar();hid=!!(nb&&nb.classList.contains('ds-hide'));
   set('s',y>8);
   if(y<90){set('h',false);last=y;return}
   if(Math.abs(dy)<8)return;
   if(dy>0){if(y>maxNow(t)-60||D.querySelector('.n2-sheet.open,[aria-expanded="true"][data-learn]')){set('h',false);last=y;return}set('h',true)}else set('h',false);
   last=y;
  });
 },{passive:true});
}

/* ---------- inner sections: cards below the fold rise in as they scroll into view ---------- */
var REV='#lr-jr .jr-card,.ce-hero,.ce-exam,.grammar-smart-card,.grammar-toolbar,.grammar-topic-card,#view-dictionary .dn-card,.rs-door,.rl-card,.rl-ai,.rl-langcard,#view-profile .pf-stat,#view-profile .pf-mini>div,#p3-skills,#view-profile .pf-card,#view-mentors a.glass-card,#view-games .gm-card,#view-movies .mv-row,#view-listening .lrb-card';
var io=null;
function reveal(){
 if(RM||!('IntersectionObserver' in window))return;
 var v=D.querySelector('.view-panel:not(.hidden)');if(!v||v.id==='view-dashboard')return;
 if(!io)io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var el=e.target;io.unobserve(el);
  el.classList.add('ds-rv-in');setTimeout(function(){el.classList.remove('ds-rv','ds-rv-in')},900)})},{rootMargin:'0px 0px -8% 0px',threshold:.08});
 var lim=innerHeight*.98;
 [].forEach.call(v.querySelectorAll(REV),function(el){
  if(el.classList.contains('ds-rv'))return;
  var r=el.getBoundingClientRect();if(!r.height||r.top<lim)return;
  el.classList.add('ds-rv');io.observe(el);
 });
}
/* numbers on a section's stat cards count up from zero when the section opens */
var CNT={grammar:['grammar-progress-count','grammar-favorites-count','grammar-best-score','grammar-completion-percent'],dictionary:['saved-words-count']};
function countView(){var L=CNT[viewNow()];if(L)L.forEach(function(id){countUp($(id),800)})}
function revealSoon(){setTimeout(function(){reveal();countView()},80);setTimeout(reveal,700)}
/* ---------- wiring: run on first paint of the Hub and each time it is shown again ---------- */
var shown=false,opened=false;
function check(){
 var v=$('view-dashboard');if(!v)return;
 var vis=!v.classList.contains('hidden');
 if(vis&&!shown&&H.classList.contains('lr-open-on')){opened=true;setTimeout(check,250);return}
 /* after the opening the Hub is already on screen (the opening fades away over it): playing the entrance then would hide the cards
    and bring them back, a flicker, so the entrance plays only when the app opens without the opening */
 if(vis&&!shown){watchChips();fixChips();if(opened)entered++;else requestAnimationFrame(enter)}
 shown=vis;
}
function init(){
 var v=$('view-dashboard');if(!v)return;
 new MutationObserver(check).observe(v,{attributes:true,attributeFilter:['class']});
 /* the app fills names and numbers shortly after load: wait for that before the first entrance */
 setTimeout(check,350);
 spotlight();
 navDir();scrollBar();revealSoon();
}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',init);else init();
})();
