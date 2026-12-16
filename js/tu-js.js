/* ===== LunaRise Luna Tutor: the AI Tutor as its own full-screen app inside LunaRise =====
   - nine modes: all-round tutor, homework, deep lessons, IELTS Speaking, IELTS Writing check, word coach,
     translator, quiz master (tappable quizzes with a score) and a friendly talk partner;
   - Smart (GPT-4o) or Fast brain, detailed or short answers, answers in any of 15 languages;
   - real photos from Wikipedia / Wikimedia Commons under answers; photos, camera and files (PDF, Word, PowerPoint, text, code);
   - under every answer: listen, copy, save, pictures, try again, and "more": simpler, deeper, other language, quiz me,
     save the new words to My words, share;
   - voice mode: talk to Luna and hear the answer, hands-free;
   - chats saved on the device by topic, pinned chats, search, saved answers, a daily challenge. */
(function () {
'use strict';
if (window.LT) return;
if (typeof aiChats !== 'function' || typeof lrAIFetch !== 'function') return;
const D = document, H = D.documentElement;
const $ = (s, r) => (r || D).querySelector(s), $$ = (s, r) => Array.from((r || D).querySelectorAll(s));
const E = (s) => escHtml(s == null ? '' : String(s));
const toast = (m) => { try { showToast(m); } catch (e) { } };
const U = () => state.user || {};
const save = () => { try { pfSave(); } catch (e) { } };
const MAX_IMG = 4, MAX_FILE = 3, FILE_CHARS = 40000, KEEP_CHARS = 8000;
const LIVE = new WeakMap();   // photos and full file text attached in this session (too big to keep on the device)
const CDN_PDF = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';

/* ---------- style ---------- */
const CSS = `
#lt{--a:#ff7a59;--a2:#ffb199;--b:#7cc4ff;--s:#ffd48a;--ok:#6ee7a8;--bad:#ff6b81;--bg:#0f0d0c;--p1:rgba(255,255,255,.04);--p2:rgba(255,255,255,.07);--ln:rgba(255,255,255,.08);--tx:#f3efec;--mu:#9a918c;--fs:15.5px;
 --rf:ui-rounded,'SF Pro Rounded','Nunito','Segoe UI Variable Display','Segoe UI',system-ui,sans-serif;
 position:relative;display:flex;flex-direction:column;min-height:72vh;color:var(--tx);font-family:var(--rf);border-radius:26px;overflow:hidden;
 background:radial-gradient(90% 55% at 100% 0%,rgba(255,122,89,.16),transparent 60%),radial-gradient(70% 45% at 0% 100%,rgba(124,196,255,.11),transparent 60%),linear-gradient(180deg,#14110f,#0b0a09)}
#lt.fs-s{--fs:14px}#lt.fs-l{--fs:17.5px}
html.lt-full,html.lt-full body{overflow:hidden!important;overscroll-behavior:none}
html.lt-full #srs-chip,html.lt-full #lr-resume,html.lt-full body>nav{display:none!important}
html.lt-full #lt{position:fixed;left:0;right:0;top:var(--lt-top,0px);height:var(--lt-h,100dvh);z-index:420;border-radius:0;min-height:0}
#lt *{box-sizing:border-box}
#lt button{font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
#lt input,#lt textarea{font:inherit;color:var(--tx);background:transparent!important;border:0!important;box-shadow:none!important;outline:0!important;padding:0;border-radius:0}
#lt .lt-ib{width:40px;height:40px;border-radius:50%;border:1px solid var(--ln);background:var(--p1);display:grid;place-items:center;flex:none;transition:transform .15s,background .2s}
#lt .lt-ib:hover{background:var(--p2)}#lt .lt-ib:active{transform:scale(.9)}
#lt .lt-top{display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top,0px)) 12px 10px;border-bottom:1px solid var(--ln);background:rgba(15,13,12,.6);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);flex:none;z-index:3}
#lt .lt-who{flex:1;min-width:0;display:flex;align-items:center;gap:10px;text-align:left;background:none;border:0;padding:0}
#lt .lt-who b{display:block;font-size:17px;font-weight:800;letter-spacing:.1px;white-space:nowrap}
#lt .lt-who>span:last-child{min-width:0;overflow:hidden}
@media (max-width:480px){#lt .lt-top{gap:6px;padding-left:8px;padding-right:8px}#lt .lt-top .lt-ib{width:36px;height:36px}#lt .lt-lang{padding:0 9px;height:36px}#lt .lt-lang .cd{display:none}#lt .lt-who .lt-orb{width:30px;height:30px}#lt .lt-who b{font-size:16px}}
@media (max-width:360px){#lt .lt-top [data-a="voice"]{display:none}}
#lt .lt-who small{display:block;font-size:12px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#lt .lt-orb{position:relative;width:38px;height:38px;border-radius:50%;flex:none;background:conic-gradient(from 210deg,var(--a),#ff4f8b,var(--b),var(--s),var(--a));animation:ltspin 8s linear infinite;box-shadow:0 0 22px rgba(255,122,89,.45)}
#lt .lt-orb::after{content:"";position:absolute;inset:3px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff7 0,#ffd9cc33 25%,#1a1412 70%)}
#lt .lt-orb.busy{animation-duration:1.6s;box-shadow:0 0 30px rgba(255,122,89,.8)}
#lt .lt-orb.sm{width:26px;height:26px}
#lt .lt-orb.xl{width:96px;height:96px;margin:0 auto;box-shadow:0 0 60px rgba(255,122,89,.45),0 0 120px rgba(124,196,255,.2)}
@keyframes ltspin{to{rotate:360deg}}
#lt .lt-lang{display:flex;align-items:center;gap:6px;height:40px;padding:0 12px;border-radius:99px;border:1px solid rgba(255,122,89,.35);background:rgba(255,122,89,.09);font-weight:700;font-size:13px;flex:none}
#lt .lt-body{flex:1;min-height:0;display:flex}
#lt .lt-side{display:none;flex:0 0 300px;border-right:1px solid var(--ln);flex-direction:column;min-height:0;background:rgba(0,0,0,.18)}
#lt .lt-main{flex:1;min-width:0;display:flex;flex-direction:column;min-height:0;position:relative}
#lt .lt-st{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:14px 14px 8px;scroll-behavior:smooth}
#lt .lt-wrap{max-width:820px;margin:0 auto}
@media (min-width:1000px){#lt .lt-side{display:flex}#lt .lt-menu{display:none}#lt.col .lt-side{display:none}#lt.col .lt-menu{display:grid}}
/* home */
#lt .lt-home{padding:18px 2px 10px;animation:ltin .45s ease both}
#lt .lt-hero{text-align:center;padding:10px 0 18px}
#lt .lt-hero h2{font-size:clamp(24px,6vw,34px);font-weight:800;margin:16px 0 6px;letter-spacing:-.3px}
#lt .lt-hero h2 span{background:linear-gradient(90deg,var(--a2),var(--a),var(--b));-webkit-background-clip:text;background-clip:text;color:transparent}
#lt .lt-hero p{color:var(--mu);font-size:14.5px;max-width:460px;margin:0 auto;line-height:1.5}
#lt .lt-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:4px 0 18px}
#lt .lt-stat{background:var(--p1);border:1px solid var(--ln);border-radius:18px;padding:10px 12px}
#lt .lt-stat b{display:block;font-size:20px;font-weight:800}
#lt .lt-stat small{color:var(--mu);font-size:11.5px}
#lt .lt-h{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--mu);margin:18px 2px 10px}
#lt .lt-modes{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding:2px 2px 6px;margin:0 -2px}
#lt .lt-modes::-webkit-scrollbar{display:none}
#lt .lt-mode{flex:none;display:flex;flex-direction:column;align-items:flex-start;gap:8px;width:128px;padding:12px;border-radius:20px;border:1px solid var(--ln);background:var(--p1);text-align:left;transition:transform .15s,border-color .2s,background .2s}
#lt .lt-mode i{width:34px;height:34px;border-radius:12px;display:grid;place-items:center;background:color-mix(in srgb,var(--c) 18%,transparent);color:var(--c);font-size:15px}
#lt .lt-mode span{display:flex;flex-direction:column;gap:2px;min-width:0}#lt .lt-mode b{font-size:13.5px;line-height:1.2}#lt .lt-mode small{font-size:11.5px;color:var(--mu);line-height:1.3}
#lt .lt-mode.on{border-color:color-mix(in srgb,var(--c) 70%,transparent);background:color-mix(in srgb,var(--c) 10%,transparent)}
#lt .lt-mode:active{transform:scale(.96)}
@media (min-width:700px){#lt .lt-modes{display:grid;grid-template-columns:repeat(3,1fr);overflow:visible}#lt .lt-mode{width:auto;flex-direction:row;align-items:center}#lt .lt-mode span{display:flex;flex-direction:column}}
#lt .lt-sugs{display:grid;gap:8px}
@media (min-width:700px){#lt .lt-sugs{grid-template-columns:1fr 1fr}}
#lt .lt-sug{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:18px;border:1px solid var(--ln);background:var(--p1);text-align:left;animation:ltin .4s both;animation-delay:var(--d,0s);transition:background .2s,transform .15s}
#lt .lt-sug:hover{background:var(--p2)}#lt .lt-sug:active{transform:scale(.98)}
#lt .lt-sug>i{color:var(--a);width:22px;text-align:center}
#lt .lt-sug span{flex:1;min-width:0}#lt .lt-sug b{display:block;font-size:14px}#lt .lt-sug small{display:block;color:var(--mu);font-size:12px;margin-top:1px}
#lt .lt-day{margin-top:10px;display:flex;gap:12px;align-items:center;padding:14px;border-radius:22px;border:1px solid rgba(255,212,138,.3);background:linear-gradient(135deg,rgba(255,212,138,.12),rgba(255,122,89,.08))}
#lt .lt-day>i{font-size:22px;color:var(--s)}#lt .lt-day div{flex:1;min-width:0}#lt .lt-day b{display:block;font-size:14px}#lt .lt-day small{display:block;color:#d9cfc6;font-size:13px;margin-top:2px;line-height:1.4}
#lt .lt-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:40px;padding:0 16px;border-radius:99px;border:1px solid var(--ln);background:var(--p2);font-weight:700;font-size:13.5px;flex:none;transition:transform .15s,filter .2s}
#lt .lt-btn.pri{border:0;background:linear-gradient(135deg,var(--a),#ff4f8b);color:#fff;box-shadow:0 10px 24px -10px rgba(255,79,139,.8)}
#lt .lt-btn:active{transform:scale(.95)}
#lt .lt-cont{display:flex;align-items:center;gap:10px;width:100%;margin-top:10px;padding:12px 14px;border-radius:18px;border:1px dashed rgba(124,196,255,.35);background:rgba(124,196,255,.06);text-align:left}
#lt .lt-cont i{color:var(--b)}#lt .lt-cont span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px}
@keyframes ltin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
/* messages */
#lt .lt-m{margin:16px 0;animation:ltin .35s ease both}
#lt .lt-m.u{display:flex;flex-direction:column;align-items:flex-end}
#lt .lt-ub{max-width:min(86%,620px);padding:11px 15px;border-radius:22px 22px 6px 22px;background:linear-gradient(135deg,#3a2620,#2b1f1b);border:1px solid rgba(255,122,89,.28);font-size:var(--fs);line-height:1.55;white-space:pre-wrap;word-wrap:break-word;overflow-wrap:anywhere}
#lt .lt-uacts{display:flex;gap:2px;margin-top:4px;opacity:.75}
#lt .lt-uacts button,#lt .lt-acts button{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 10px;border-radius:99px;border:0;background:none;color:var(--mu);font-size:12.5px}
#lt .lt-uacts button:hover,#lt .lt-acts button:hover{background:var(--p2);color:var(--tx)}
#lt .lt-acts button.on{color:var(--s)}
#lt .lt-ah{display:flex;align-items:center;gap:8px;margin-bottom:6px;font-size:13px;font-weight:800}
#lt .lt-ah small{font-weight:500;color:var(--mu);font-size:11.5px}
#lt .lt-ah .lt-mt{margin-left:auto;font-weight:700;font-size:11px;color:var(--mu);border:1px solid var(--ln);border-radius:99px;padding:2px 8px}
#lt .lt-ans{font-size:var(--fs);line-height:1.68;padding-left:14px;border-left:2px solid rgba(255,122,89,.35);word-wrap:break-word;overflow-wrap:anywhere}
#lt .lt-ans p{margin:0 0 .7em}#lt .lt-ans p:last-child{margin-bottom:0}
#lt .lt-ans b{color:#fff;font-weight:750}
#lt .lt-ans i{color:#f2dcd2}
#lt .lt-ans h4{font-size:1.06em;font-weight:800;margin:1.1em 0 .45em;color:var(--a2)}
#lt .lt-ans h4.big{font-size:1.18em;color:var(--a)}
#lt .lt-ans ul,#lt .lt-ans ol{margin:.3em 0 .8em;padding-left:1.35em}#lt .lt-ans ul{list-style:disc}#lt .lt-ans ol{list-style:decimal}
#lt .lt-ans li{margin:.25em 0}
#lt .lt-ans ul li::marker{color:var(--a)}#lt .lt-ans ol li::marker{color:var(--b);font-weight:800}
#lt .lt-ans code{background:rgba(255,255,255,.08);border-radius:6px;padding:1px 6px;font-size:.92em}
#lt .lt-ans a{color:var(--b);text-decoration:underline;text-underline-offset:3px}
#lt .lt-ans blockquote{margin:.6em 0;padding:8px 12px;border-radius:12px;background:rgba(124,196,255,.08);border-left:3px solid var(--b)}
#lt .lt-ans hr{border:0;border-top:1px solid var(--ln);margin:1em 0}
#lt .lt-tw{overflow-x:auto;margin:.6em 0 1em;border-radius:14px;border:1px solid var(--ln)}
#lt .lt-t{border-collapse:collapse;width:100%;font-size:.93em}
#lt .lt-t th{background:rgba(255,122,89,.13);text-align:left;font-weight:800;color:#ffe3d9}
#lt .lt-t th,#lt .lt-t td{padding:8px 11px;border-bottom:1px solid var(--ln);vertical-align:top;min-width:90px}
#lt .lt-t tr:nth-child(even) td{background:rgba(255,255,255,.025)}
#lt .lt-code{margin:.6em 0 1em;border-radius:14px;overflow:hidden;border:1px solid var(--ln);background:#0a0909}
#lt .lt-code>div{display:flex;justify-content:space-between;align-items:center;padding:6px 10px 6px 14px;font-size:12px;color:var(--mu);background:rgba(255,255,255,.04)}
#lt .lt-code>div button{border:0;background:none;color:var(--mu);font-size:12px}
#lt .lt-code pre{margin:0;padding:12px 14px;overflow-x:auto;font-size:13px;line-height:1.55}
#lt .lt-nx{display:flex;flex-direction:column;align-items:flex-start;gap:6px;margin-top:10px}
#lt .lt-nx button{display:flex;gap:8px;align-items:baseline;text-align:left;padding:8px 13px;border-radius:16px;border:1px solid rgba(124,196,255,.25);background:rgba(124,196,255,.06);font-size:13.5px;line-height:1.35}
#lt .lt-nx button i{color:var(--b);font-size:11px}
#lt .lt-err{padding:12px 14px;border-radius:16px;background:rgba(255,107,129,.1);border:1px solid rgba(255,107,129,.3);font-size:14px}
#lt .lt-err .lt-btn{margin-top:10px;height:34px}
#lt .lt-think{display:flex;align-items:center;gap:10px;color:var(--mu);font-size:13.5px;padding-left:14px}
#lt .lt-dots{display:flex;gap:4px}#lt .lt-dots i{width:7px;height:7px;border-radius:50%;background:var(--a);animation:ltdot 1s infinite}
#lt .lt-dots i:nth-child(2){animation-delay:.15s;background:#ff4f8b}#lt .lt-dots i:nth-child(3){animation-delay:.3s;background:var(--b)}
@keyframes ltdot{0%,100%{opacity:.3;transform:translateY(0)}50%{opacity:1;transform:translateY(-4px)}}
#lt .lt-sk{padding-left:14px;margin-top:10px}#lt .lt-sk i{display:block;height:11px;border-radius:6px;margin:8px 0;background:linear-gradient(90deg,var(--p1),var(--p2),var(--p1));background-size:200% 100%;animation:ltsh 1.2s infinite}
@keyframes ltsh{to{background-position:-200% 0}}
#lt .rv{opacity:0;animation:ltin .4s ease forwards;animation-delay:var(--rd,0ms)}
#lt .lt-m.flash .lt-ans{background:rgba(255,212,138,.08);border-radius:0 12px 12px 0;transition:background .3s}
/* uploads */
#lt .lt-ups{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;margin-bottom:6px}
#lt .lt-ups img{width:96px;height:96px;object-fit:cover;border-radius:16px;border:1px solid var(--ln)}
#lt .lt-fc{display:inline-flex;align-items:center;gap:8px;padding:7px 11px;border-radius:14px;background:var(--p2);font-size:12.5px;margin:0 0 6px 6px}
#lt .lt-fc i{color:var(--a)}#lt .lt-fc small{color:var(--mu)}
/* pictures */
#lt .lt-gal{margin-top:12px}
#lt .lt-gh{font-size:12px;color:var(--mu);margin-bottom:8px;display:flex;gap:6px;align-items:center}
#lt .lt-gg{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}
#lt .lt-gi{position:relative;aspect-ratio:4/3;border-radius:14px;overflow:hidden;border:0;padding:0;background:var(--p2)}
#lt .lt-gi img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .3s}
#lt .lt-gi:hover img{transform:scale(1.05)}
#lt .lt-gi span{position:absolute;left:0;right:0;bottom:0;padding:16px 8px 6px;font-size:11px;text-align:left;background:linear-gradient(transparent,rgba(0,0,0,.75));white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#lt .lt-gs{aspect-ratio:4/3;border-radius:14px;background:linear-gradient(90deg,var(--p1),var(--p2),var(--p1));background-size:200% 100%;animation:ltsh 1.2s infinite}
/* quiz */
#lt .lt-qz{margin:12px 0 4px;border-radius:22px;border:1px solid rgba(124,196,255,.3);background:linear-gradient(160deg,rgba(124,196,255,.09),rgba(255,122,89,.05));padding:14px}
#lt .lt-qh{display:flex;justify-content:space-between;align-items:center;font-weight:800;font-size:14px;margin-bottom:10px}
#lt .lt-qh small{color:var(--mu);font-weight:600}
#lt .lt-qbar{height:5px;border-radius:9px;background:var(--p2);overflow:hidden;margin-bottom:12px}#lt .lt-qbar i{display:block;height:100%;background:linear-gradient(90deg,var(--b),var(--a));transition:width .4s}
#lt .lt-qq{font-size:calc(var(--fs) + 1px);font-weight:700;margin-bottom:10px;line-height:1.45}
#lt .lt-qo{display:grid;gap:7px}
#lt .lt-qo button{display:flex;gap:10px;align-items:center;text-align:left;padding:11px 13px;border-radius:15px;border:1px solid var(--ln);background:var(--p1);font-size:14.5px;transition:background .2s,border-color .2s}
#lt .lt-qo button em{font-style:normal;width:24px;height:24px;border-radius:8px;display:grid;place-items:center;background:var(--p2);font-size:12px;font-weight:800;flex:none}
#lt .lt-qo button.ok{border-color:var(--ok);background:rgba(110,231,168,.12)}#lt .lt-qo button.ok em{background:var(--ok);color:#0b0a09}
#lt .lt-qo button.no{border-color:var(--bad);background:rgba(255,107,129,.12);animation:ltshake .35s}#lt .lt-qo button.no em{background:var(--bad);color:#fff}
#lt .lt-qo button:disabled{cursor:default}
@keyframes ltshake{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
#lt .lt-qw{margin-top:10px;font-size:13.5px;color:#e0d6cf;padding:10px 12px;border-radius:14px;background:rgba(0,0,0,.2)}
#lt .lt-qf{display:flex;gap:8px;justify-content:flex-end;margin-top:12px;flex-wrap:wrap}
#lt .lt-qend{text-align:center;padding:6px 0}#lt .lt-qend b{display:block;font-size:34px;font-weight:900;background:linear-gradient(90deg,var(--b),var(--a));-webkit-background-clip:text;background-clip:text;color:transparent}
/* composer */
#lt .lt-comp{flex:none;padding:8px 12px calc(10px + env(safe-area-inset-bottom,0px));background:linear-gradient(transparent,rgba(11,10,9,.9) 30%)}
#lt .lt-chips{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding:2px 0 8px}#lt .lt-chips::-webkit-scrollbar{display:none}
#lt .lt-chip{flex:none;display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 12px;border-radius:99px;border:1px solid var(--ln);background:var(--p1);font-size:12.5px;font-weight:650;color:#e4dbd5}
#lt .lt-chip i{color:var(--a);font-size:11px}
#lt .lt-box{display:flex;align-items:flex-end;gap:6px;padding:6px;border-radius:26px;border:1px solid rgba(255,255,255,.12);background:rgba(30,25,23,.92);box-shadow:0 18px 40px -20px rgba(0,0,0,.9);transition:border-color .2s}
#lt .lt-box:focus-within{border-color:rgba(255,122,89,.55)}
#lt .lt-box textarea{flex:1;min-width:0;resize:none;max-height:150px;min-height:24px;padding:9px 4px!important;font-size:16px;line-height:1.4}
#lt .lt-box textarea::placeholder{color:#7d746f}
#lt .lt-box .lt-ib{width:40px;height:40px;border:0;background:transparent;color:#d7cdc6}
#lt #ai-mic.rec{background:rgba(255,107,129,.2);color:var(--bad);animation:ltpulse 1.2s infinite}
#lt #ai-mic.wait{color:var(--s)}
@keyframes ltpulse{0%,100%{box-shadow:0 0 0 0 rgba(255,107,129,.5)}50%{box-shadow:0 0 0 8px rgba(255,107,129,0)}}
#lt .lt-send{width:40px;height:40px;border-radius:50%;border:0;display:grid;place-items:center;flex:none;background:linear-gradient(135deg,var(--a),#ff4f8b);color:#fff;transition:transform .15s,opacity .2s}
#lt .lt-send:active{transform:scale(.9)}#lt .lt-send.stop{background:#f3efec;color:#0f0d0c}
#lt .lt-prev{display:flex;gap:8px;overflow-x:auto;padding:4px 2px 8px}
#lt .lt-pv{position:relative;flex:none;display:flex;align-items:center;gap:8px;border-radius:14px;background:var(--p2);border:1px solid var(--ln)}
#lt .lt-pv img{width:58px;height:58px;object-fit:cover;border-radius:13px;display:block}
#lt .lt-pv.f{padding:8px 30px 8px 10px;font-size:12px;max-width:220px}#lt .lt-pv.f b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#lt .lt-pv.f small{color:var(--mu)}
#lt .lt-pv.f i{color:var(--a)}
#lt .lt-pv>button{position:absolute;top:-6px;right:-6px;width:22px;height:22px;border-radius:50%;border:0;background:#f3efec;color:#0f0d0c;font-size:11px;display:grid;place-items:center}
#lt .lt-plus{position:relative}
#lt .lt-pm{position:absolute;bottom:50px;left:0;min-width:230px;padding:6px;border-radius:20px;background:#1d1816;border:1px solid var(--ln);box-shadow:0 20px 50px rgba(0,0,0,.6);z-index:5}
#lt .lt-pm button{display:flex;align-items:center;gap:12px;width:100%;padding:10px 12px;border-radius:14px;border:0;background:none;text-align:left}
#lt .lt-pm button:hover{background:var(--p2)}#lt .lt-pm i{width:20px;color:var(--a)}#lt .lt-pm b{display:block;font-size:14px}#lt .lt-pm small{display:block;color:var(--mu);font-size:12px}
#lt .lt-down{position:absolute;right:16px;bottom:calc(100% + 8px);width:38px;height:38px;border-radius:50%;border:1px solid var(--ln);background:#1d1816;display:grid;place-items:center;opacity:0;pointer-events:none;transition:opacity .2s}
#lt .lt-down.on{opacity:1;pointer-events:auto}
#lt .lt-off{margin:0 auto 8px;max-width:820px;padding:8px 12px;border-radius:14px;background:rgba(255,212,138,.1);border:1px solid rgba(255,212,138,.3);font-size:12.5px;color:#f3dfb8}
#lt .lt-note{text-align:center;color:#6f6763;font-size:11px;margin-top:6px}
#lt.drag::after{content:"Drop photos or files";position:absolute;inset:10px;border-radius:24px;border:2px dashed var(--a);display:grid;place-items:center;background:rgba(15,13,12,.85);font-weight:800;z-index:9}
/* side list */
#lt .lt-sh{padding:12px;display:flex;flex-direction:column;gap:8px;flex:none}
#lt .lt-new{display:flex;align-items:center;justify-content:center;gap:8px;height:42px;border-radius:14px;border:0;background:linear-gradient(135deg,var(--a),#ff4f8b);color:#fff;font-weight:800;font-size:14px}
#lt .lt-q{display:flex;align-items:center;gap:8px;height:40px;padding:0 12px;border-radius:14px;background:var(--p1);border:1px solid var(--ln);color:var(--mu)}
#lt .lt-q input{flex:1;min-width:0;font-size:14px}
#lt .lt-list{flex:1;min-height:0;overflow-y:auto;padding:0 8px 8px}
#lt .lt-g{font-size:11px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#7d746f;margin:14px 8px 6px}
#lt .lt-ci{position:relative;display:flex;align-items:center;border-radius:14px}
#lt .lt-ci.on{background:rgba(255,122,89,.12)}
#lt .lt-ci>button:first-child{flex:1;min-width:0;display:flex;align-items:center;gap:10px;padding:9px 6px 9px 10px;border:0;background:none;text-align:left;border-radius:14px}
#lt .lt-ci:hover{background:var(--p1)}
#lt .lt-ci .ic{width:30px;height:30px;border-radius:10px;display:grid;place-items:center;background:var(--p2);font-size:15px;flex:none}
#lt .lt-ci span{min-width:0;flex:1}#lt .lt-ci b{display:block;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#lt .lt-ci small{display:block;font-size:11.5px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#lt .lt-ci .pin{color:var(--s);font-size:10px}
#lt .lt-ci .mo{width:32px;height:32px;border:0;background:none;border-radius:10px;color:var(--mu);flex:none}
#lt .lt-sf{border-top:1px solid var(--ln);padding:8px;display:flex;gap:6px;flex:none}
#lt .lt-sf button{flex:1;display:flex;align-items:center;justify-content:center;gap:7px;height:38px;border-radius:12px;border:0;background:var(--p1);font-size:12.5px;font-weight:700;color:#d7cdc6}
#lt .lt-empty{text-align:center;color:var(--mu);font-size:13px;padding:30px 16px}
/* drawer and sheets */
#lt .lt-dr{position:absolute;inset:0;z-index:20;display:flex;visibility:hidden}
#lt .lt-dr.on{visibility:visible}
#lt .lt-dr .bg{position:absolute;inset:0;background:rgba(0,0,0,.55);opacity:0;transition:opacity .25s}
#lt .lt-dr.on .bg{opacity:1}
#lt .lt-dr aside{position:relative;width:min(86vw,340px);height:100%;background:#15110f;border-right:1px solid var(--ln);display:flex;flex-direction:column;transform:translateX(-100%);transition:transform .28s cubic-bezier(.2,.8,.2,1);padding-top:env(safe-area-inset-top,0px)}
#lt .lt-dr.on aside{transform:none}
#lt .lt-sheet{position:absolute;inset:0;z-index:30;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.55);animation:ltfade .2s both}
@keyframes ltfade{from{opacity:0}}
#lt .lt-sb{width:100%;max-width:560px;max-height:86%;overflow-y:auto;background:#1a1513;border:1px solid var(--ln);border-radius:26px 26px 0 0;padding:8px 16px calc(18px + env(safe-area-inset-bottom,0px));animation:ltup .28s cubic-bezier(.2,.8,.2,1) both}
@media (min-width:700px){#lt .lt-sheet{align-items:center}#lt .lt-sb{border-radius:26px}}
@keyframes ltup{from{transform:translateY(40px);opacity:0}}
#lt .lt-grab{width:40px;height:4px;border-radius:9px;background:rgba(255,255,255,.18);margin:4px auto 12px}
#lt .lt-sbh{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}#lt .lt-sbh b{font-size:17px}
#lt .lt-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 0;border-bottom:1px solid var(--ln);font-size:14px}
#lt .lt-row small{display:block;color:var(--mu);font-size:12px}
#lt .lt-seg{display:flex;padding:3px;border-radius:99px;background:var(--p2);flex:none}
#lt .lt-seg button{border:0;background:none;padding:6px 12px;border-radius:99px;font-size:12.5px;font-weight:700;color:var(--mu)}
#lt .lt-seg button.on{background:#f3efec;color:#0f0d0c}
#lt .lt-li{display:flex;align-items:center;gap:12px;width:100%;padding:11px 10px;border-radius:14px;border:0;background:none;text-align:left;font-size:14.5px}
#lt .lt-li:hover,#lt .lt-li.on{background:var(--p2)}#lt .lt-li.on{box-shadow:inset 0 0 0 1px rgba(255,122,89,.5)}
#lt .lt-li i{width:20px;color:var(--a);text-align:center}#lt .lt-li small{color:var(--mu);margin-left:auto;font-size:12px}
#lt .lt-li.del,#lt .lt-li.del i{color:var(--bad)}
#lt .lt-langs{display:grid;grid-template-columns:1fr 1fr;gap:6px}
#lt .lt-langs button{display:flex;align-items:center;gap:8px;padding:10px;border-radius:14px;border:1px solid var(--ln);background:var(--p1);font-size:13.5px;text-align:left}
#lt .lt-langs button.on{border-color:var(--a);background:rgba(255,122,89,.12)}
#lt .lt-langs small{display:block;color:var(--mu);font-size:11.5px}
#lt .lt-wd{display:flex;align-items:center;gap:10px;padding:10px;border-radius:14px;border:1px solid var(--ln);background:var(--p1);margin-bottom:6px}
#lt .lt-wd input{width:18px!important;height:18px;accent-color:var(--a)}
#lt .lt-wd span{flex:1;min-width:0}#lt .lt-wd b{font-size:15px}#lt .lt-wd small{display:block;color:var(--mu);font-size:12.5px}
#lt .lt-wd em{font-style:normal;font-size:11px;font-weight:800;color:var(--b);border:1px solid rgba(124,196,255,.4);border-radius:8px;padding:1px 6px}
#lt .lt-sv{display:block;width:100%;text-align:left;padding:12px;border-radius:16px;border:1px solid var(--ln);background:var(--p1);margin-bottom:8px}
#lt .lt-sv small{display:block;color:var(--a2);font-size:12px;margin-bottom:4px}#lt .lt-sv span{font-size:13.5px;color:#ddd3cc;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
/* voice mode */
@keyframes ltbeat{50%{transform:scale(1.05)}}
#lt .lt-lb{position:absolute;inset:0;z-index:50;background:rgba(0,0,0,.92);display:flex;align-items:center;justify-content:center;flex-direction:column;padding:20px;animation:ltfade .2s both}
#lt .lt-lb img{max-width:100%;max-height:72%;border-radius:12px;object-fit:contain}
#lt .lt-lb p{margin-top:12px;font-size:13px;color:#ddd;text-align:center}#lt .lt-lb a{color:var(--b)}
#lt .lt-lb .x{position:absolute;top:calc(14px + env(safe-area-inset-top,0px));right:14px}
#lt .lt-lb .pv,#lt .lt-lb .nx{position:absolute;top:50%;translate:0 -50%}#lt .lt-lb .pv{left:10px}#lt .lt-lb .nx{right:10px}
@media (prefers-reduced-motion:reduce){#lt *{animation:none!important;transition:none!important}}
#lt .lt-caret{display:inline-block;width:.55em;height:1.05em;margin-left:2px;vertical-align:-.15em;border-radius:3px;background:linear-gradient(180deg,var(--a),#ff4f8b);animation:ltblink .9s steps(2) infinite}
@keyframes ltblink{50%{opacity:.15}}
#lt .lt-m.typing .lt-acts,#lt .lt-m.typing .lt-nx{visibility:hidden}
#lt .lt-code pre code{background:none;padding:0;border-radius:0;font-size:inherit}
@media (max-width:600px){#lt .lt-acts button>span{display:none}#lt .lt-acts{gap:0}#lt .lt-acts button{padding:0 9px}}
#lt .lt-acts{flex-wrap:wrap}
#lt .lt-ver{display:inline-flex;align-items:center;gap:0;margin:0 2px;color:var(--mu);font-size:12.5px}
#lt .lt-ver em{font-style:normal;font-variant-numeric:tabular-nums;padding:0 2px}
#lt .lt-ver button{width:28px;padding:0!important;justify-content:center}
#lt .lt-ver button:disabled{opacity:.3;cursor:default;background:none!important}
#lt .lt-m.u.editing{align-items:stretch}#lt .lt-m.u.editing .lt-uacts{display:none}
#lt .lt-ed{width:min(100%,640px);margin-left:auto;border-radius:20px;border:1px solid rgba(255,122,89,.5);background:#1d1714;padding:10px 12px;box-shadow:0 0 0 4px rgba(255,122,89,.1)}
#lt .lt-ed textarea{width:100%;resize:none;font-size:var(--fs);line-height:1.55;min-height:70px;display:block}
#lt .lt-ed>div{display:flex;align-items:center;gap:8px;margin-top:8px}
#lt .lt-ed small{flex:1;color:var(--mu);font-size:11.5px}
#lt .lt-ed .lt-btn{height:34px;padding:0 14px}
#lt .lt-docp{position:absolute;inset:0;z-index:26;display:flex;flex-direction:column;background:linear-gradient(180deg,#191513,#100e0d);animation:ltin .3s ease both}
#lt .lt-dh{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--ln);flex:none}
#lt .lt-dh b{display:block;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#lt .lt-dh small{color:var(--mu);font-size:11.5px}
#lt .lt-dh .lt-ib{width:36px;height:36px}
#lt .lt-dic{width:36px;height:36px;border-radius:12px;display:grid;place-items:center;background:linear-gradient(135deg,rgba(255,122,89,.25),rgba(124,196,255,.18));color:var(--a2);flex:none}
#lt .lt-db{flex:1;min-height:0;overflow-y:auto;padding:22px 18px 40px}
#lt .lt-doca{max-width:680px;margin:0 auto;border-left:0;padding:0;font-family:Charter,'Iowan Old Style',Georgia,serif;font-size:calc(var(--fs) + 1px);line-height:1.75}
#lt .lt-doca h4{font-family:var(--rf)}
@media (min-width:1000px){#lt .lt-docp{position:relative;inset:auto;flex:0 0 min(600px,46%);border-left:1px solid var(--ln);animation:ltslide .35s cubic-bezier(.2,.8,.2,1) both}#lt.doc .lt-side{display:none}}
@keyframes ltslide{from{transform:translateX(30px);opacity:0}}
#lt .lt-h2{margin:16px 0 8px;font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--a2)}
#lt .lt-hint{color:var(--mu);font-size:12.5px;margin:-4px 0 8px}
#lt .lt-stys{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:6px}
#lt .lt-stys button{text-align:left;padding:10px 12px;border-radius:14px;border:1px solid var(--ln);background:var(--p1)}
#lt .lt-stys button b{display:block;font-size:13.5px}#lt .lt-stys button small{color:var(--mu);font-size:11.5px}
#lt .lt-stys button.on{border-color:var(--a);background:rgba(255,122,89,.12)}
#lt .lt-tal{display:block;font-size:13px;font-weight:700;margin:8px 0}
#lt .lt-ta{display:block;width:100%;margin-top:6px;resize:vertical;min-height:58px;font-weight:400!important;font-size:13.5px!important;line-height:1.45;padding:9px 12px!important;border-radius:14px!important;border:1px solid var(--ln)!important;background:var(--p1)!important}
#lt .lt-ta:focus{border-color:rgba(255,122,89,.6)!important}
#lt .lt-keys>div{display:flex;justify-content:space-between;align-items:center;padding:9px 0;border-bottom:1px solid var(--ln);font-size:14px}
#lt kbd{font:600 12px ui-monospace,monospace;padding:3px 7px;border-radius:7px;background:var(--p2);border:1px solid var(--ln);border-bottom-width:2px}
#lt .lt-voice{position:absolute;inset:0;z-index:40;display:flex;flex-direction:column;align-items:center;padding:calc(14px + env(safe-area-inset-top,0px)) 18px calc(18px + env(safe-area-inset-bottom,0px));background:radial-gradient(80% 55% at 50% 38%,rgba(255,122,89,.22),transparent 70%),radial-gradient(60% 40% at 50% 100%,rgba(124,196,255,.12),transparent 70%),#0b0908;animation:ltfade .25s both;overflow:hidden}
#lt .lt-vtop{width:100%;max-width:720px;display:flex;align-items:center;gap:10px}
#lt .lt-vt{flex:1;min-width:0}#lt .lt-vt b{display:block;font-size:16px}#lt .lt-vt small{color:var(--mu);font-size:12.5px}
#lt .lt-vclock{font-variant-numeric:tabular-nums;color:var(--mu);font-size:13px;padding:5px 10px;border-radius:99px;background:var(--p1);border:1px solid var(--ln)}
#lt .lt-vparts{display:flex;gap:6px;margin-top:12px;padding:4px;border-radius:99px;background:var(--p1);border:1px solid var(--ln)}
#lt .lt-vparts button{border:0;background:none;padding:7px 14px;border-radius:99px;font-size:13px;font-weight:700;color:var(--mu)}
#lt .lt-vparts button.on{background:linear-gradient(135deg,var(--a),#ff4f8b);color:#fff}
#lt .lt-vmid{flex:1;min-height:0;width:100%;max-width:640px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;padding:10px 0}
#lt .lt-vorb{--lv:0;--g:conic-gradient(from 0deg,var(--a),#ff4f8b,var(--b),var(--s),var(--a));width:clamp(140px,38vw,190px);aspect-ratio:1;border-radius:50%;border:0;position:relative;flex:none;background:none;transform:scale(calc(1 + var(--lv) * .16));box-shadow:0 0 calc(50px + var(--lv) * 90px) rgba(255,122,89,calc(.35 + var(--lv) * .4));transition:filter .3s}
#lt .lt-vorb::before{content:"";position:absolute;inset:0;border-radius:50%;background:var(--g);animation:ltspin 12s linear infinite}
#lt .lt-voice.rec .lt-vorb::before{animation-duration:3s}#lt .lt-voice.talk .lt-vorb::before{animation-duration:4s}
#lt .lt-vorb::after{content:"";position:absolute;inset:6px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#3a2a24,#0b0908 70%)}
#lt .lt-vorb i{position:absolute;inset:0;display:grid;place-items:center;font-size:32px;z-index:1}
#lt .lt-vring{position:absolute;inset:-14px;border-radius:50%;border:2px solid rgba(255,122,89,.35);opacity:0}
#lt .lt-voice.rec .lt-vorb{--g:conic-gradient(from 0deg,#ff4f8b,var(--a),#ff4f8b,#ffb199,#ff4f8b)}
#lt .lt-voice.rec .lt-vring{animation:ltring 1.6s ease-out infinite}
@keyframes ltring{0%{transform:scale(.92);opacity:.9}100%{transform:scale(1.25);opacity:0}}
#lt .lt-voice.talk .lt-vorb{--g:conic-gradient(from 0deg,var(--b),#a78bfa,var(--a),var(--b))}
#lt .lt-voice.wait .lt-vorb,#lt .lt-voice.prep .lt-vorb{filter:saturate(.6) brightness(.85)}
#lt .lt-voice.off .lt-vorb{filter:grayscale(.9) brightness(.6)}
#lt .lt-voice.hascard .lt-vorb{width:clamp(96px,24vw,130px)}
#lt .lt-vcap{width:100%;text-align:center;min-height:70px;max-height:30vh;overflow-y:auto}
#lt .lt-vl{font-size:clamp(16px,4.4vw,19px);line-height:1.5;color:#fff}
#lt .lt-vy{margin-top:10px;font-size:15px;line-height:1.45;color:#ffcfbf}
#lt .lt-vy:not(:empty)::before{content:"You: ";color:var(--mu)}
#lt .lt-vy.live{opacity:.85}
#lt .lt-vcard{width:100%;padding:14px 16px;border-radius:18px;background:linear-gradient(135deg,rgba(255,212,138,.14),rgba(255,122,89,.08));border:1px solid rgba(255,212,138,.35);font-size:14.5px;line-height:1.5}
#lt .lt-vcard small{display:block;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--s);font-weight:800}
#lt .lt-vcard b{display:block;font-size:16.5px;margin:4px 0 6px}#lt .lt-vcard span{color:var(--mu)}
#lt .lt-vcard ul{margin:4px 0 6px;padding-left:1.2em;list-style:disc}
#lt .lt-vbot{width:100%;max-width:560px;display:flex;flex-direction:column;align-items:center;gap:12px}
#lt .lt-vst{font-size:14px;color:var(--mu);text-align:center;min-height:20px}
#lt .lt-vbtns{display:flex;gap:10px;justify-content:center;width:100%}
#lt .lt-vb{flex:1;max-width:170px;display:flex;flex-direction:column;align-items:center;gap:6px;padding:11px 6px;border-radius:18px;border:1px solid var(--ln);background:var(--p1);font-size:12px;font-weight:700}
#lt .lt-vb i{font-size:17px}#lt .lt-vb.off{color:var(--bad);border-color:rgba(255,107,129,.4)}
#lt .lt-vb.end{background:rgba(255,107,129,.14);border-color:rgba(255,107,129,.4);color:#ffb3c0}
#lt .lt-vb[hidden]{display:none}
`;

/* ---------- settings and modes ---------- */
const SET = () => Object.assign({ q: 'smart', len: 'long', pics: 'auto', pm: 'tutor', read: 0, fs: 'm', sty: 'normal', me: '', how: '', type: 1 }, U().axSet || {});
const STYLES = { normal: ['Normal', 'Balanced, clear answers', ''], simple: ['Simple', 'Easy words, short sentences', 'STYLE: use very simple English-learner friendly wording, short sentences and one easy example.'], explain: ['Explanatory', 'Teaches step by step', 'STYLE: teach like a patient teacher: explain the reasoning step by step, give examples and end with a one-line summary.'], formal: ['Formal', 'Academic, IELTS-style', 'STYLE: write in a formal, academic register suitable for IELTS and university work.'], friendly: ['Friendly', 'Warm and encouraging', 'STYLE: be warm, casual and encouraging, like a friendly older student; light emoji are fine.'] };
function setSet(k, v) { U().axSet = Object.assign(SET(), { [k]: v }); save(); }
const MODES = {
    tutor: { fa: 'fa-comments', ic: '💬', c: '#ff7a59', n: 'Tutor', d: 'Any question, any subject', p: '',
        sug: [['fa-spell-check', 'Fix my sentence', 'Grammar, words and style', 'Please correct my English and explain each change: '], ['fa-scale-balanced', 'Compare two tenses', 'In a clear table', '!Compare present perfect and past simple in a table: form, use, time words and two examples each.'], ['fa-lightbulb', 'Explain anything', 'Any subject, step by step', 'Explain simply: '], ['fa-camera', 'Photo of homework', 'I read it and help', '#photo']] },
    homework: { fa: 'fa-pen-ruler', ic: '📝', c: '#ffd48a', n: 'Homework', d: 'Step-by-step solutions', p: 'MODE — Homework helper: solve the task step by step and number the steps; explain WHY each step works; check the final answer; then give one similar practice task and put its answer at the very end under "Answer:".',
        sug: [['fa-camera', 'Photo of a task', 'Solved step by step', '#photo'], ['fa-square-root-variable', 'Maths problem', 'Every step explained', 'Solve step by step: '], ['fa-flask', 'Science question', 'Clear and correct', 'Help me with this science question: '], ['fa-file-lines', 'Summarise a text', 'Main points and new words', 'Summarise this text, list the main points and explain the difficult words:\n\n']] },
    teacher: { fa: 'fa-graduation-cap', ic: '🎓', c: '#7cc4ff', n: 'Lessons', d: 'Full lessons with examples', p: 'MODE — Deep explainer: teach the topic like the best teacher. Start with a one-sentence simple definition, then explain step by step under ### headings with real-life examples, one analogy, a small table when it helps, common mistakes, and finish with 3 quick check questions (answers at the very end).',
        sug: [['fa-layer-group', 'Conditionals', 'Zero to mixed, one table', '!Teach me all English conditionals (zero, first, second, third, mixed) with a summary table and examples.'], ['fa-shuffle', 'Passive voice', 'Every tense, with a table', '!Teach me the passive voice in every tense with a table of forms and real examples.'], ['fa-list-check', 'Articles a / an / the', 'Rules and mistakes', '!Teach me when to use a, an, the and no article, with a rules table and common mistakes.'], ['fa-book', 'Any topic', 'A full lesson', 'Give me a full lesson on: ']] },
    speaking: { fa: 'fa-microphone-lines', ic: '🎤', c: '#ff4f8b', n: 'IELTS Speaking', d: 'Examiner + band score', p: 'MODE — IELTS Speaking examiner: ask ONE question or cue card at a time. After each answer give "🎯 Estimated band" (Fluency, Lexical Resource, Grammar, Pronunciation hints), "✅ Corrections", "🚀 Band-8 version" of the answer, then ask the next question. The learner may answer by voice.',
        sug: [['fa-microphone-lines', 'Part 1 · live', 'Luna asks, you answer by voice', '#live:p1'], ['fa-id-card', 'Part 2 · cue card', '1 minute to prepare, 2 to talk', '#live:p2'], ['fa-comments', 'Part 3 · live', 'Deeper discussion', '#live:p3'], ['fa-keyboard', 'Practise by text', 'Typed answers, band score', "!Let's practise IELTS Speaking by text. Act as the examiner and ask me the first Part 1 question."]] },
    writing: { fa: 'fa-file-pen', ic: '✍️', c: '#b794f6', n: 'IELTS Writing', d: 'Band score + better version', p: 'MODE — IELTS / CEFR writing examiner: when the learner sends an essay or letter, give: a table of the four criteria (Task, Coherence, Lexical Resource, Grammar) with a band and a one-line comment each; the overall band; a table of mistakes (Mistake | Correction | Why); 3 concrete next steps; then a "Band 8 version" of the whole text. When there is no text yet, give a real exam task (Task 1 or Task 2) and wait.',
        sug: [['fa-file-pen', 'Check my essay', 'Bands, mistakes, better version', 'Check my IELTS essay:\n\n'], ['fa-clipboard-question', 'Give me a Task 2', 'A real-style essay question', '!Give me an IELTS Writing Task 2 question. I will write my essay in my next message.'], ['fa-chart-line', 'Task 1 language', 'Describe charts and trends', '!Teach me the key language for IELTS Writing Task 1 (trends, comparisons, approximations) in tables with examples.'], ['fa-envelope', 'Check my letter', 'Formal or informal', 'Check my letter and improve it:\n\n']] },
    vocab: { fa: 'fa-book-open', ic: '📚', c: '#6ee7a8', n: 'Word coach', d: 'Meaning, level, examples', p: 'MODE — Word coach: for any word, phrase or topic give the simple meaning, translation, CEFR level, pronunciation tip, 3 natural example sentences, collocations, synonyms and antonyms, and one common mistake.',
        sug: [['fa-magnifying-glass', 'Explain a word', 'Meaning, level, examples', 'Explain the word: '], ['fa-arrows-left-right', 'Synonyms', 'Which one to use, in a table', 'Give me synonyms of this word in a table with the difference and an example: '], ['fa-link', 'Collocations', 'Words that go together', 'Give me common collocations with: '], ['fa-star', 'Topic words', 'Useful IELTS vocabulary', 'Give me 15 useful IELTS words for the topic: ']] },
    translate: { fa: 'fa-language', ic: '🌐', c: '#5fd0e8', n: 'Translator', d: 'Natural, with notes', p: 'MODE — Translator: translate the user\'s text between English and the learner\'s language (detect the direction). Give the best natural translation first, then 1-2 alternatives with nuance notes, and explain tricky words.',
        sug: [['fa-language', 'Translate a text', 'Natural, with notes', 'Translate naturally: '], ['fa-comment-dots', 'How do I say…', 'In natural English', 'How do I say this in natural English: '], ['fa-envelope', 'Formal letter', 'Polite and correct', 'Translate this into a polite formal English letter: '], ['fa-table', 'Phrase table', 'Everyday phrases', '!Give me 12 everyday English phrases with translations in a table.']] },
    quiz: { fa: 'fa-circle-question', ic: '🧩', c: '#ffa94d', n: 'Quiz master', d: 'Tappable quizzes + score', p: 'MODE — Quiz master: every answer is a quiz. Write one short intro line, then the [[QUIZ: …]] line with 5 questions at the learner\'s level. After a quiz, offer the next one.',
        sug: [['fa-spell-check', 'Grammar quiz', 'Tenses, articles, prepositions', '!Give me a 5-question grammar quiz at my level.'], ['fa-book-open', 'Vocabulary quiz', 'IELTS words', '!Give me a 5-question IELTS vocabulary quiz.'], ['fa-puzzle-piece', 'Phrasal verbs', 'Common ones', '!Quiz me on 5 common phrasal verbs.'], ['fa-earth-asia', 'Any topic', 'You choose', 'Make me a quiz about: ']] },
    talk: { fa: 'fa-mug-hot', ic: '☕', c: '#f6ad55', n: 'Talk partner', d: 'Friendly chat + corrections', p: 'MODE — Talk partner: be a warm, curious English conversation partner. Keep replies short (2-5 sentences), ask one question back each time, and when the learner makes a mistake, add one line at the end: "💡 Better: …" with the corrected sentence.',
        sug: [['fa-headset', 'Talk by voice', 'Luna starts, you just speak', '#live:talk'], ['fa-hotel', 'Hotel check-in', 'Role-play by voice', '#live:talk:hotel'], ['fa-briefcase', 'Job interview', 'Role-play by voice', '#live:talk:job'], ['fa-keyboard', 'Chat by text', 'Typed conversation', "!Let's chat in English. Ask me about my day."]] }
};
const modeOf = (c) => MODES[c && c.pm] ? c.pm : (MODES[SET().pm] ? SET().pm : 'tutor');
const CHIPS = [['fa-spell-check', 'Fix grammar', 'Please correct my English and explain each change: '], ['fa-lightbulb', 'Explain', 'Explain simply: '], ['fa-language', 'Translate', 'Translate naturally: '], ['fa-circle-question', 'Quiz me', '!Give me a 5-question quiz at my level on what we are talking about.'], ['fa-book-open', 'Word', 'Explain the word: ']];
const DAILY = [
    'Use “although” and “despite” in two sentences about your city.', 'Describe your favourite place in 5 sentences. Luna will correct it.', 'Explain the difference between “make” and “do” with 6 examples.',
    'Write 3 sentences with the present perfect about this week.', 'What are 5 linking words for IELTS essays? Use each in a sentence.', 'Tell Luna about a book or film you like, in 4 sentences.',
    'Give 3 phrasal verbs with “get” and use them.', 'Answer: “Do you prefer studying alone or with others? Why?”', 'Rewrite “The weather was very good” in 5 more interesting ways.',
    'Ask Luna for a 5-question quiz on prepositions of time.', 'Describe a person who inspires you (IELTS Part 2 style).', 'What is the difference between “few” and “a few”? Make 4 examples.',
    'Write a short formal email asking for information about a course.', 'Explain one idea from science you find interesting, in simple English.', 'Use 4 words from your saved words in a short story.',
    'What is the difference between “affect” and “effect”?', 'Talk about your plans for next year using “going to” and “will”.', 'Summarise today\'s news in 3 English sentences.',
    'Give 5 collocations with “take” and use two of them.', 'Practise IELTS Part 1: “What do you do in your free time?”', 'Explain the second conditional and imagine 3 “If I…” sentences.'];

/* ---------- the brain ---------- */
function sysPrompt(chat, first) {
    const s = SET(), L = trL(aiLang()).n, p = MODES[modeOf(chat)];
    const d = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    return AI_PROMPTS.tutor + `
You are "Luna", the LunaRise tutor. Today is ${d}. If a fact may have changed recently, say so briefly.
QUALITY: think carefully before you answer; be accurate, complete and genuinely helpful. ${s.len === 'long'
        ? 'Explain clearly and in depth: the key idea first, then the details, steps, reasons and examples. Short questions still get a short answer.'
        : 'Keep answers short and clear (about 120 words) unless the user asks for more detail.'}
FORMAT (Markdown): ### headings for sections in longer answers, short paragraphs, bullet and numbered lists, **bold** key words, Markdown tables for comparisons, \`\`\` code blocks for code. Maths with plain symbols (×, ÷, ², √, ½, π, →, ≤, ≥), never LaTeX.
FILES: an attached file's text is between <<<FILE and FILE>>>. Read all of it and use it.
PICTURES: the app shows real photos from Wikipedia and Wikimedia Commons under your answer. ${s.pics === 'auto' ? 'When pictures would really help (animals, plants, places, buildings, people, objects, food, art, inventions, science phenomena, history) or' : 'Only'} when the user asks to see pictures, add a line [[IMG: search words | search words]] (1-3 short English searches). Never say you cannot show pictures.
QUIZ: when the user asks for a quiz, test or practice questions, write one short line, then ONE line [[QUIZ: {"t":"short title","q":[{"q":"question","o":["option","option","option","option"],"a":0,"why":"one short reason in ${L}"}]}]] with 5 questions (valid JSON on one line, "a" = index of the right option). Do not repeat the questions in the text.
${first ? `TITLE: this is the first message of a new chat. Add a line [[TITLE: one emoji + a 2-5 word title in ${L}]].\n` : ''}FOLLOW-UPS: add a line [[NEXT: question | question | question]] with 2-3 short follow-up questions the learner may want to ask next, in ${L}.
${p.p}${(STYLES[s.sty] || STYLES.normal)[2] ? '\n' + STYLES[s.sty][2] : ''}${s.me ? '\nABOUT THE LEARNER (written by them; use it when it helps): ' + String(s.me).slice(0, 600) : ''}${s.how ? '\nHOW THE LEARNER WANTS ANSWERS (follow it unless it breaks the rules above): ' + String(s.how).slice(0, 600) : ''}`;
}
function parse(t) {
    const o = { imgs: [], title: '', next: [], quiz: null };
    let s = String(t || '').replace(/\[\[\s*QUIZ\s*:\s*(\{[\s\S]*?\})\s*\]\]/i, (m, j) => {
        try { const q = JSON.parse(j); const qs = (q.q || []).filter((x) => x && x.q && Array.isArray(x.o) && x.o.length >= 2).slice(0, 10).map((x) => ({ q: String(x.q), o: x.o.slice(0, 5).map(String), a: Math.max(0, Math.min(x.o.length - 1, parseInt(x.a, 10) || 0)), why: String(x.why || '') })); if (qs.length) o.quiz = { t: String(q.t || 'Quiz').slice(0, 60), q: qs }; } catch (e) { }
        return '';
    });
    s = s.replace(/\[\[\s*(IMG|IMAGES?|TITLE|NEXT)\s*:\s*([\s\S]*?)\]\]/gi, (m, k, v) => {
        k = k.toUpperCase();
        if (k === 'TITLE') o.title = v.trim().replace(/^["“]|["”]$/g, '').slice(0, 60);
        else if (k === 'NEXT') o.next = v.split('|').map((x) => x.trim()).filter((x) => x.length > 2).slice(0, 3);
        else o.imgs = v.split('|').map((x) => x.trim().replace(/^["“]|["”]$/g, '')).filter(Boolean).slice(0, 3);
        return '';
    });
    s = s.replace(/\[\[\s*(IMG|IMAGES?|TITLE|NEXT|QUIZ)\s*:[^\n]*$/gim, '');
    o.text = s.replace(/\n{3,}/g, '\n\n').trim();
    return o;
}
const PIC_ASK = /(rasm|surat|tasvir|ko['ʻ’`‘]?rsat|foto|photo|picture|\bpics?\b|image|show me|покажи|фото|картин|изображ|تصویر|صورة|छवि|तस्वीर|图片|照片|imagen)/iu;
function msgText(m) { let t = String(m.t || ''); const ft = (LIVE.get(m) && LIVE.get(m).ft) || m.ft; if (ft) t = ft + '\n\n' + t; if (m.qz) t += '\n[A quiz was shown: ' + m.qz.q.map((x) => x.q).join(' / ').slice(0, 400) + ']'; return t; }
let AB = null, STOPPED = false, BUSY = false;
async function ask(chat, hint) {
    const s = SET(), ctx = aiCtx(), first = chat.msgs.filter((m) => m.r === 'u').length === 1;
    const last = chat.msgs[chat.msgs.length - 1], imgs = (LIVE.get(last) || {}).imgs || [];
    let msgs = chat.msgs.slice(-18).map((m) => ({ role: m.r === 'u' ? 'user' : 'assistant', content: msgText(m) }));
    const sys = sysPrompt(chat, first) + aiLangRule('tutor', ctx) + '\nLearner: ' + ctx.name + '; goal: ' + ctx.target + '.';
    const budget = 54000 - sys.length;
    while (msgs.length > 1 && JSON.stringify(msgs).length > budget) msgs.shift();
    if (JSON.stringify(msgs).length > budget) msgs[msgs.length - 1].content = String(msgs[msgs.length - 1].content).slice(0, budget - 2000);
    if (imgs.length) msgs[msgs.length - 1].content = [{ type: 'text', text: String(msgs[msgs.length - 1].content) }].concat(imgs.map((u) => ({ type: 'image_url', image_url: { url: u } })));
    msgs = aiTail('tutor', msgs, ctx);
    { const L = msgs[msgs.length - 1], note = (VOICE.on ? '\n' + voiceNote() : '') + (hint ? '\n[The learner did not like your previous answer to this: ' + hint + ' Write a better answer.]' : '') + '\n[Write any [[IMG: …]] search words in English. End your reply with ' + (first ? 'the [[TITLE: …]] line and ' : '') + 'the [[NEXT: … | … | …]] line.]'; if (L && typeof L.content === 'string') L.content += note; else if (L && Array.isArray(L.content)) L.content = L.content.concat([{ type: 'text', text: note.trim() }]); }
    const key = aiKey(); if (!key) throw { code: 'noai' };
    if (imgs.length && !aiOwnKey() && LR_AI_PROXY) {
        /* photos go through the server's tutor route (it takes big images); the extra rules ride along as a system message */
        const extra = (sysPrompt(chat, first).replace(AI_PROMPTS.tutor, '') + aiLangRule('tutor', ctx)).slice(0, 6800);
        const r = await fetch(LR_AI_PROXY, { method: 'POST', signal: AB && AB.signal, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ mode: 'tutor', messages: [{ role: 'system', content: extra }].concat(msgs.slice(-11)), ctx, device: promoDevice() }) });
        const j = await r.json(); if (!j.ok) throw { code: j.error || 'upstream' }; return j.text || '';
    }
    const body = { model: s.q === 'fast' ? 'gpt-4o-mini' : 'gpt-4o', temperature: .6, max_tokens: s.len === 'long' ? 3500 : 1200, messages: [{ role: 'system', content: sys }].concat(msgs) };
    const c = AB || new AbortController(), to = setTimeout(() => c.abort(), 90000); let r;
    try { r = await lrAIFetch('https://api.openai.com/v1/chat/completions', { method: 'POST', signal: c.signal, hi: true, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key }, body: JSON.stringify(body) }); } finally { clearTimeout(to); }
    if (!r.ok) { if (r.status === 404 && body.model === 'gpt-4o') { setSet('q', 'fast'); return ask(chat, hint); } throw { code: r.status === 401 ? 'key' : r.status === 429 ? 'quota' : 'upstream' }; }
    const j = await r.json(); return (j.choices && j.choices[0] && j.choices[0].message.content) || '';
}
async function mini(sys, user, max) {
    try {
        const r = await lrAIFetch('https://api.openai.com/v1/chat/completions', { method: 'POST', hi: true, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + aiKey() }, body: JSON.stringify({ model: 'gpt-4o-mini', temperature: .2, max_tokens: max || 300, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: sys }, { role: 'user', content: user }] }) });
        if (!r.ok) return null; const j = await r.json(); return JSON.parse(j.choices[0].message.content);
    } catch (e) { return null; }
}
async function askQueries(q, a) {
    const o = await mini('Give 1-3 short English image-search queries (2-4 words each) for real photos that illustrate this question and answer. JSON only: {"q":["..."]}. Empty list if photos would not help.', 'Question: ' + String(q).slice(0, 600) + '\nAnswer: ' + String(a).slice(0, 1500), 120);
    return ((o && o.q) || []).map((x) => String(x).slice(0, 60)).filter(Boolean).slice(0, 3);
}

/* ---------- pictures from the internet ---------- */
const strip = (h) => String(h || '').replace(/<[^>]*>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
const BAD = /\b(logo|flag|coat of arms|emblem|seal|icon|symbol|signature|scan|page \d|pdf|djvu|stamp|coin|banner|screenshot|ticket|certificate|font)\b/i;
async function getJ(u, ms) { const c = new AbortController(), t = setTimeout(() => c.abort(), ms || 9000); try { const r = await fetch(u, { signal: c.signal }); if (!r.ok) throw 0; return await r.json(); } finally { clearTimeout(t); } }
const big = (u) => /\/thumb\//.test(u) ? u.replace(/\/\d+px-/, '/1280px-') : u;
async function wikiPics(q) {
    const p = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', origin: '*', generator: 'search', gsrsearch: q, gsrlimit: '4', prop: 'pageimages', piprop: 'thumbnail', pithumbsize: '640', pilicense: 'free' });
    const j = await getJ('https://en.wikipedia.org/w/api.php?' + p);
    return ((j && j.query && j.query.pages) || []).slice().sort((a, b) => (a.index || 0) - (b.index || 0)).filter((pg) => pg.thumbnail && pg.thumbnail.width >= 220 && !BAD.test(pg.thumbnail.source))
        .map((pg) => ({ th: pg.thumbnail.source, t: pg.title, src: 'Wikipedia', href: 'https://en.wikipedia.org/wiki/' + encodeURIComponent(String(pg.title).replace(/ /g, '_')) }));
}
async function commonsPics(q) {
    const p = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', origin: '*', generator: 'search', gsrnamespace: '6', gsrlimit: '14', gsrsearch: q + ' filetype:bitmap', prop: 'imageinfo', iiprop: 'url|size|mime|extmetadata', iiurlwidth: '640', iiextmetadatafilter: 'Artist|LicenseShortName' });
    const j = await getJ('https://commons.wikimedia.org/w/api.php?' + p);
    const out = [], want = /map|diagram|chart/i.test(q);
    ((j && j.query && j.query.pages) || []).slice().sort((a, b) => (a.index || 0) - (b.index || 0)).forEach((pg) => {
        const ii = (pg.imageinfo || [])[0]; if (!ii || !/jpe?g|webp|png/i.test(ii.mime || '')) return;
        if ((ii.width || 0) < 400) return; const r = (ii.width || 1) / (ii.height || 1); if (r < .45 || r > 3) return;
        const title = String(pg.title || '').replace(/^File:/, '').replace(/\.[a-z0-9]+$/i, '').replace(/[_]+/g, ' ');
        if (BAD.test(title) || (!want && /\b(map|diagram|chart|graph|plan)\b/i.test(title))) return;
        const m = ii.extmetadata || {}, by = [strip(m.Artist && m.Artist.value).slice(0, 40), strip(m.LicenseShortName && m.LicenseShortName.value).slice(0, 20)].filter(Boolean).join(' · ');
        const u = ii.thumburl || ii.url; if (!u) return;
        out.push({ th: u, t: title.slice(0, 80), src: 'Wikimedia Commons', by, href: ii.descriptionurl || '' });
    });
    return out;
}
async function findPics(qs) {
    const all = [], seen = new Set();
    const per = await Promise.all(qs.map(async (q) => { let a = [], b = []; try { a = await wikiPics(q); } catch (e) { } try { b = await commonsPics(q); } catch (e) { } return { q, items: a.slice(0, 2).concat(b) }; }));
    const take = qs.length === 1 ? 6 : qs.length === 2 ? 4 : 3;
    per.forEach((o) => { let n = 0; o.items.forEach((x) => { if (n >= take || seen.has(x.th)) return; seen.add(x.th); all.push(Object.assign({ q: o.q }, x)); n++; }); });
    return all.slice(0, 8);
}
async function picsFor(chat, m, qs) {
    m.galq = qs; m.gal = null; repaint(chat, m);
    let r = []; try { r = await findPics(qs); } catch (e) { }
    /* nothing found: ask for plainer English searches once and try again */
    if (!r.length) { try { const i = chat.msgs.indexOf(m), q2 = await askQueries((chat.msgs[i - 1] || {}).t || '', String(m.t).slice(0, 1500)); if (q2.length) r = await findPics(q2); } catch (e) { } }
    m.gal = r; save(); repaint(chat, m);
}

/* ---------- Markdown ---------- */
function inline(h) {
    return h.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[\s(])\*([^*\n]+?)\*(?=[\s.,!?:;)]|$)/gm, '$1<i>$2</i>').replace(/`([^`]+)`/g, '<code>$1</code>')
        .replace(/\[([^\]\n]{1,80})\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
        .replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>');
}
function tableHtml(rows) {
    const cells = (r) => r.replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
    const sep = rows.length > 1 && /^\|?\s*:?-{2,}/.test(rows[1]);
    const head = sep ? cells(rows[0]) : null, body = rows.slice(sep ? 2 : 0).map(cells);
    return '<div class="lt-tw"><table class="lt-t">' + (head ? '<thead><tr>' + head.map((c) => '<th>' + inline(c) + '</th>').join('') + '</tr></thead>' : '') + '<tbody>' + body.map((r) => '<tr>' + r.map((c) => '<td>' + inline(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
}
function md(t) {
    const code = [];
    t = String(t).replace(/```([\w+#.-]*)\n?([\s\S]*?)```/g, (m, lang, c) => { code.push([lang, c.replace(/\n$/, '')]); return '\n\u0000' + (code.length - 1) + '\u0000\n'; });
    const lines = escHtml(t).split('\n'), out = []; let list = null, tbl = null;
    const close = () => { if (list) { out.push('</' + list + '>'); list = null; } if (tbl) { out.push(tableHtml(tbl)); tbl = null; } };
    for (let i = 0; i < lines.length; i++) {
        const l = lines[i], tl = l.trim(); let m;
        if (/^\|.*\|$/.test(tl)) { if (list) { out.push('</' + list + '>'); list = null; } (tbl = tbl || []).push(tl); continue; } else if (tbl) { out.push(tableHtml(tbl)); tbl = null; }
        if ((m = /^\u0000(\d+)\u0000$/.exec(tl))) { close(); const c = code[+m[1]]; out.push('<div class="lt-code"><div><span>' + escHtml(c[0] || 'code') + '</span><button type="button" data-a="ccode"><i class="fa-regular fa-copy"></i> Copy</button></div><pre><code>' + escHtml(c[1]) + '</code></pre></div>'); continue; }
        if ((m = /^(#{1,6})\s+(.+)$/.exec(tl))) { close(); out.push('<h4' + (m[1].length <= 2 ? ' class="big"' : '') + '>' + inline(m[2]) + '</h4>'); continue; }
        if (/^(-{3,}|\*{3,}|_{3,})$/.test(tl)) { close(); out.push('<hr>'); continue; }
        if ((m = /^&gt;\s?(.*)$/.exec(tl))) { close(); out.push('<blockquote>' + inline(m[1]) + '</blockquote>'); continue; }
        if ((m = /^\s*(\d+)[.)]\s+(.*)$/.exec(l))) { if (list !== 'ol') { close(); out.push('<ol start="' + (+m[1]) + '">'); list = 'ol'; } out.push('<li>' + inline(m[2]) + '</li>'); continue; }
        if ((m = /^\s*[-•*]\s+(.*)$/.exec(l))) { if (list !== 'ul') { close(); out.push('<ul>'); list = 'ul'; } out.push('<li>' + inline(m[1]) + '</li>'); continue; }
        if (!tl) { if (list) { const nx = (lines[i + 1] || '').trim(); if (!/^(\d+[.)]|[-•*])\s/.test(nx)) close(); } continue; }
        close(); out.push('<p>' + inline(l) + '</p>');
    }
    close();
    return out.join('');
}
window.aiMdHtml = md;

/* ---------- files ---------- */
const FICON = (n) => /\.pdf$/i.test(n) ? 'fa-file-pdf' : /\.docx?$/i.test(n) ? 'fa-file-word' : /\.pptx?$/i.test(n) ? 'fa-file-powerpoint' : /\.(csv|xlsx?)$/i.test(n) ? 'fa-file-csv' : /\.(js|py|java|c|cpp|cs|html?|css|json|ts|php|rb|go|rs|sql|kt|swift)$/i.test(n) ? 'fa-file-code' : 'fa-file-lines';
const TEXTY = /\.(txt|md|markdown|csv|tsv|json|xml|html?|css|js|mjs|ts|tsx|jsx|py|java|c|cc|cpp|h|hpp|cs|php|rb|go|rs|sql|kt|swift|sh|yml|yaml|ini|log|srt|vtt|tex)$/i;
const kb = (f) => f.size > 1048576 ? (f.size / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(f.size / 1024)) + ' KB';
async function readFile(f) {
    const n = f.name || '';
    if (TEXTY.test(n) || /^text\//.test(f.type) || f.type === 'application/json') { const t = await f.text(); return { text: t.slice(0, FILE_CHARS), info: kb(f) + (t.length > FILE_CHARS ? ' · first part' : '') }; }
    if (/\.pdf$/i.test(n) || f.type === 'application/pdf') return readPdf(f);
    if (/\.docx$/i.test(n)) { const x = await unzip(await f.arrayBuffer(), (p) => p === 'word/document.xml'); const t = xmlText(x[0] || '', 'w'); if (!t.trim()) throw { msg: 'This Word file has no text' }; return { text: t.slice(0, FILE_CHARS), info: kb(f) + ' · Word' }; }
    if (/\.pptx$/i.test(n)) { const x = await unzip(await f.arrayBuffer(), (p) => /^ppt\/slides\/slide\d+\.xml$/.test(p), true); const t = x.map((s, i) => '— Slide ' + (i + 1) + ' —\n' + xmlText(s, 'a')).join('\n\n'); return { text: t.slice(0, FILE_CHARS), info: x.length + ' slides' }; }
    if (/\.(doc|ppt|xls|xlsx)$/i.test(n)) throw { msg: 'Save it as PDF or .docx first: this old format cannot be read here' };
    throw { msg: 'This file type is not supported. Try PDF, Word (.docx), PowerPoint (.pptx) or a text file.' };
}
function xmlText(xml, ns) {
    const p = ns === 'w' ? xml.replace(/<w:tab\/>/g, '\t').replace(/<\/w:p>/g, '\n').replace(/<w:br\/>/g, '\n') : xml.replace(/<\/a:p>/g, '\n');
    return p.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&').replace(/\n{3,}/g, '\n\n').trim();
}
async function unzip(buf, want, many) {
    const dv = new DataView(buf), dec = new TextDecoder(); let e = buf.byteLength - 22;
    while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw { msg: 'This file looks damaged' };
    const n = dv.getUint16(e + 10, true); let p = dv.getUint32(e + 16, true); const hits = [];
    for (let i = 0; i < n; i++) {
        if (dv.getUint32(p, true) !== 0x02014b50) break;
        const method = dv.getUint16(p + 10, true), cs = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), el = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
        const name = dec.decode(new Uint8Array(buf, p + 46, nl)); p += 46 + nl + el + cl;
        if (!want(name)) continue;
        const ln = dv.getUint16(lo + 26, true), le = dv.getUint16(lo + 28, true), data = new Uint8Array(buf, lo + 30 + ln + le, cs);
        let out; if (method === 0) out = data; else if (method === 8 && typeof DecompressionStream === 'function') out = new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); else throw { msg: 'This file cannot be opened on this device' };
        hits.push([name, dec.decode(out)]); if (!many) break;
    }
    hits.sort((a, b) => (parseInt(a[0].replace(/\D+/g, ''), 10) || 0) - (parseInt(b[0].replace(/\D+/g, ''), 10) || 0));
    return hits.map((h) => h[1]);
}
let pdfP = null;
function pdfLib() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (!pdfP) pdfP = new Promise((res, rej) => { const s = D.createElement('script'); s.src = CDN_PDF + 'pdf.min.js'; s.onload = () => { try { pdfjsLib.GlobalWorkerOptions.workerSrc = CDN_PDF + 'pdf.worker.min.js'; res(pdfjsLib); } catch (e) { rej(e); } }; s.onerror = () => { pdfP = null; rej({ msg: 'Connect to the internet once to read PDF files' }); }; D.head.appendChild(s); });
    return pdfP;
}
async function readPdf(f) {
    const lib = await pdfLib(), doc = await lib.getDocument({ data: await f.arrayBuffer() }).promise, N = doc.numPages, parts = []; let len = 0;
    for (let i = 1; i <= Math.min(N, 60) && len < FILE_CHARS; i++) { const pg = await doc.getPage(i), tc = await pg.getTextContent(); const t = tc.items.map((x) => x.str + (x.hasEOL ? '\n' : ' ')).join('').replace(/[ \t]+\n/g, '\n').trim(); parts.push('— Page ' + i + ' —\n' + t); len += t.length; }
    const text = parts.join('\n\n');
    if (text.replace(/— Page \d+ —/g, '').trim().length > 40) return { text: text.slice(0, FILE_CHARS), info: N + ' page' + (N > 1 ? 's' : '') + (len >= FILE_CHARS || N > 60 ? ' · first part' : '') };
    const pics = [];   // a scanned PDF: the first pages go as pictures
    for (let i = 1; i <= Math.min(N, 3); i++) { const pg = await doc.getPage(i), vp0 = pg.getViewport({ scale: 1 }), k = Math.min(2, 1280 / Math.max(vp0.width, vp0.height)), vp = pg.getViewport({ scale: k }), cv = D.createElement('canvas'); cv.width = vp.width; cv.height = vp.height; await pg.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise; pics.push(cv.toDataURL('image/jpeg', .8)); }
    return { text: '', info: N + ' scanned page' + (N > 1 ? 's' : '') + ' (sent as pictures)', pics };
}
let ATT = [];
async function addImage(f) {
    if (ATT.filter((a) => a.k === 'img').length >= MAX_IMG) { toast('Up to ' + MAX_IMG + ' photos in one message'); return; }
    let url; try { url = await aiResize(f, 1280, 0.82); } catch (e) { toast('Could not read that image'); return; }
    ATT.push({ k: 'img', n: f.name || 'photo.jpg', url }); prevPaint();
}
async function addFile(f) {
    if (ATT.filter((a) => a.k === 'file').length >= MAX_FILE) { toast('Up to ' + MAX_FILE + ' files in one message'); return; }
    if (f.size > 25 * 1024 * 1024) { toast('That file is too big (max 25 MB)'); return; }
    const a = { k: 'file', n: f.name || 'file', busy: true }; ATT.push(a); prevPaint();
    try { const r = await readFile(f); a.ft = r.text; a.info = r.info; if (r.pics) for (const u of r.pics) if (ATT.filter((x) => x.k === 'img').length < MAX_IMG) ATT.push({ k: 'img', n: a.n + ' page', url: u }); }
    catch (e) { ATT.splice(ATT.indexOf(a), 1); toast(e && e.msg ? e.msg : 'Could not read “' + a.n + '”'); }
    a.busy = false; prevPaint();
}
function pick1(f) { if (!f) return; if (/^image\//.test(f.type)) return addImage(f); return addFile(f); }
function pickFiles(list) { Array.from(list || []).forEach(pick1); }
function prevPaint() {
    const pv = $('#lt-prev', root); if (!pv) return;
    pv.hidden = !ATT.length;
    pv.innerHTML = ATT.map((a, k) => a.k === 'img' ? '<div class="lt-pv"><img src="' + a.url + '" alt=""><button type="button" data-a="rmatt" data-k="' + k + '" aria-label="Remove">✕</button></div>'
        : '<div class="lt-pv f"><i class="fa-solid ' + (a.busy ? 'fa-circle-notch fa-spin' : FICON(a.n)) + '"></i><span><b>' + E(a.n) + '</b><small>' + E(a.busy ? 'Reading…' : a.info || '') + '</small></span><button type="button" data-a="rmatt" data-k="' + k + '" aria-label="Remove">✕</button></div>').join('');
}

/* ---------- state of the screen ---------- */
let root = null, st = null, DRAWER = false, QRY = '', menuFor = null;
const cur = () => aiChatObj();
const view = () => D.getElementById('view-ai-chat');
const visible = () => { const v = view(); return !!(v && !v.classList.contains('hidden')); };
const inCard = () => { const v = view(); return !!(v && v.closest('.lyt-card,.lyt-stage')); };
const tm = (ts) => { if (!ts) return ''; const d = new Date(ts); return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); };

function shell() {
    root = D.createElement('div'); root.id = 'lt';
    root.innerHTML =
        '<div class="lt-top"><button type="button" class="lt-ib" data-a="back" aria-label="Back"><i class="fa-solid fa-arrow-left"></i></button>' +
        '<button type="button" class="lt-ib lt-menu" data-a="drawer" aria-label="Chats"><i class="fa-solid fa-bars-staggered"></i></button>' +
        '<button type="button" class="lt-who" data-a="rename"><span class="lt-orb" id="lt-orb"></span><span style="min-width:0"><b>Luna Tutor</b><small id="lt-sub">Ask anything</small></span></button>' +
        '<button type="button" class="lt-lang" data-a="lang" aria-label="Answer language"><span id="lt-flag"></span><i class="fa-solid fa-chevron-down cd" style="font-size:10px;opacity:.7"></i></button>' +
        '<button type="button" class="lt-ib" data-a="voice" aria-label="Voice mode"><i class="fa-solid fa-headset"></i></button>' +
        '<button type="button" class="lt-ib" data-a="new" aria-label="New chat"><i class="fa-solid fa-pen-to-square"></i></button></div>' +
        '<div class="lt-body"><aside class="lt-side" id="lt-side"></aside><div class="lt-main">' +
        '<div class="lt-st" id="lt-st"><div class="lt-wrap" id="lt-wrap"></div></div>' +
        '<div class="lt-comp"><div class="lt-wrap" style="position:relative"><button type="button" class="lt-down" id="lt-down" data-a="down" aria-label="Scroll to the newest"><i class="fa-solid fa-arrow-down"></i></button>' +
        '<div class="lt-off" id="lt-off" hidden><i class="fa-solid fa-wifi"></i> You are offline. Your chats are here; Luna answers when you are back online.</div>' +
        '<div class="lt-chips" id="lt-chips">' + CHIPS.map((c, k) => '<button type="button" class="lt-chip" data-a="chip" data-k="' + k + '"><i class="fa-solid ' + c[0] + '"></i>' + c[1] + '</button>').join('') + '</div>' +
        '<div class="lt-prev" id="lt-prev" hidden></div>' +
        '<div class="lt-box"><div class="lt-plus"><button type="button" class="lt-ib" data-a="plus" aria-label="Add photo or file" aria-expanded="false"><i class="fa-solid fa-plus"></i></button>' +
        '<div class="lt-pm" id="lt-pm" hidden><button type="button" data-a="pick" data-w="cam"><i class="fa-solid fa-camera"></i><span><b>Take a photo</b><small>Use the camera</small></span></button>' +
        '<button type="button" data-a="pick" data-w="img"><i class="fa-solid fa-image"></i><span><b>Photos</b><small>Up to ' + MAX_IMG + ' pictures</small></span></button>' +
        '<button type="button" data-a="pick" data-w="doc"><i class="fa-solid fa-paperclip"></i><span><b>Files</b><small>PDF, Word, PowerPoint, text, code</small></span></button></div></div>' +
        '<textarea id="ai-chat-input" rows="1" placeholder="Ask Luna anything…" aria-label="Message"></textarea>' +
        '<button type="button" class="lt-ib" id="ai-mic" data-a="mic" aria-label="Speak"><i class="fa-solid fa-microphone"></i></button>' +
        '<button type="button" class="lt-send" id="ai-send" data-a="send" aria-label="Send"><i class="fa-solid fa-arrow-up"></i></button></div>' +
        '<div class="lt-note">Luna can make mistakes. Check important facts.</div></div></div></div></div>' +
        '<input id="lt-img" type="file" accept="image/*" multiple hidden><input id="lt-cam" type="file" accept="image/*" capture="environment" hidden>' +
        '<input id="lt-doc" type="file" accept=".pdf,.docx,.pptx,.txt,.md,.csv,.json,.html,.htm,.xml,.js,.ts,.py,.java,.c,.cpp,.cs,.php,.sql,.srt,application/pdf,text/*" multiple hidden>' +
        '<div class="lt-dr" id="lt-dr"><div class="bg" data-a="drclose"></div><aside id="lt-drp"></aside></div>';
    if (!D.getElementById('lt-css')) { const s = D.createElement('style'); s.id = 'lt-css'; s.textContent = CSS; D.head.appendChild(s); }
    st = $('#lt-st', root);
    return root;
}
function paintTop() {
    if (!root) return; const c = cur(), l = trL(aiLang());
    $('#lt-flag', root).textContent = l.f + ' ' + (l.c === 'en' ? 'EN' : l.c.slice(0, 2).toUpperCase());
    $('#lt-sub', root).textContent = c.msgs.length ? ((c.ic ? c.ic + ' ' : '') + (c.title || 'New chat')) : MODES[modeOf(c)].n + ' · ' + (SET().q === 'fast' ? 'Fast' : 'Smart') + (SET().sty !== 'normal' && STYLES[SET().sty] ? ' · ' + STYLES[SET().sty][0] : '');
    root.classList.toggle('fs-s', SET().fs === 's'); root.classList.toggle('fs-l', SET().fs === 'l');
    const i = $('#ai-chat-input', root); if (i) i.dir = l.rtl ? 'rtl' : 'auto';
    const off = $('#lt-off', root); if (off) off.hidden = navigator.onLine !== false;
}

/* ---------- home screen ---------- */
function stats() {
    const L = aiChats(); let streak = 0; try { streak = (pfStats() || {}).streak || 0; } catch (e) { }
    return { chats: L.length, saved: L.reduce((n, c) => n + c.msgs.filter((m) => m.bm).length, 0), streak };
}
function homeHtml() {
    const c = cur(), k = modeOf(c), s = stats(), h = new Date().getHours();
    const hi = h < 5 ? 'Good evening' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
    const nm = String(U().firstName || U().name || '').trim().split(/\s+/)[0];
    const day = DAILY[Math.floor(Date.now() / 864e5) % DAILY.length];
    const last = aiChats().slice().sort((a, b) => b.ts - a.ts).find((x) => x.msgs.length && x.id !== c.id);
    return '<div class="lt-home"><div class="lt-hero"><div class="lt-orb xl"></div><h2>' + E(hi) + (nm && nm !== 'Student' && nm !== 'Guest' ? ', <span>' + E(nm) + '</span>' : '') + '</h2><p>I am Luna, your tutor for English, IELTS, homework and any subject. Pick a mode, ask by text or voice, or send a photo.</p></div>' +
        '<div class="lt-stats"><div class="lt-stat"><b>' + s.chats + '</b><small>Chats</small></div><div class="lt-stat"><b>' + s.saved + '</b><small>Saved answers</small></div><div class="lt-stat"><b>' + s.streak + '🔥</b><small>Day streak</small></div></div>' +
        '<div class="lt-h"><i class="fa-solid fa-wand-magic-sparkles"></i> Modes</div><div class="lt-modes" role="tablist">' + Object.keys(MODES).map((x) => '<button type="button" role="tab" aria-selected="' + (x === k) + '" class="lt-mode' + (x === k ? ' on' : '') + '" style="--c:' + MODES[x].c + '" data-a="wmode" data-m="' + x + '"><i class="fa-solid ' + MODES[x].fa + '"></i><span><b>' + E(MODES[x].n) + '</b><small>' + E(MODES[x].d) + '</small></span></button>').join('') + '</div>' +
        '<div class="lt-h"><i class="fa-solid fa-bolt"></i> Try</div><div class="lt-sugs">' + MODES[k].sug.map((x, n) => '<button type="button" class="lt-sug" style="--d:' + (n * 50) + 'ms" data-a="sug" data-k="' + n + '"><i class="fa-solid ' + x[0] + '"></i><span><b>' + E(x[1]) + '</b><small>' + E(x[2]) + '</small></span><i class="fa-solid fa-arrow-right" style="color:#6f6763;font-size:12px"></i></button>').join('') + '</div>' +
        '<div class="lt-day"><i class="fa-solid fa-sun"></i><div><b>Today’s challenge</b><small>' + E(day) + '</small></div><button type="button" class="lt-btn pri" data-a="daily">Start</button></div>' +
        (last ? '<button type="button" class="lt-cont" data-a="open" data-id="' + E(last.id) + '"><i class="fa-solid fa-clock-rotate-left"></i><span>Continue: ' + E((last.ic ? last.ic + ' ' : '') + last.title) + '</span><i class="fa-solid fa-chevron-right" style="color:#6f6763"></i></button>' : '') +
        '</div>';
}

/* ---------- messages ---------- */
function quizHtml(m, i) {
    const q = m.qz, a = m.qa || (m.qa = []), n = q.q.length;
    if (m.qdone) {
        const ok = q.q.filter((x, j) => a[j] === x.a).length, pc = Math.round(ok / n * 100);
        return '<div class="lt-qz"><div class="lt-qh"><span><i class="fa-solid fa-trophy" style="color:var(--s)"></i> ' + E(q.t) + '</span><small>Done</small></div><div class="lt-qend"><b>' + ok + ' / ' + n + '</b><small style="color:var(--mu)">' + (pc >= 80 ? 'Excellent work!' : pc >= 50 ? 'Good, keep practising.' : 'Let’s review and try again.') + '</small></div>' +
            '<div class="lt-qf"><button type="button" class="lt-btn" data-a="qretry" data-i="' + i + '"><i class="fa-solid fa-rotate-right"></i> Retry</button>' + (ok < n ? '<button type="button" class="lt-btn" data-a="qreview" data-i="' + i + '"><i class="fa-solid fa-magnifying-glass"></i> Explain my mistakes</button>' : '') + '<button type="button" class="lt-btn pri" data-a="qmore" data-i="' + i + '"><i class="fa-solid fa-plus"></i> New quiz</button></div></div>';
    }
    const j = Math.min(m.qi || 0, n - 1), x = q.q[j], picked = a[j];
    const opts = x.o.map((o, z) => { const cls = picked == null ? '' : z === x.a ? 'ok' : z === picked ? 'no' : ''; return '<button type="button" class="' + cls + '" data-a="qpick" data-i="' + i + '" data-z="' + z + '"' + (picked != null ? ' disabled' : '') + '><em>' + 'ABCDE'[z] + '</em><span dir="auto">' + E(o) + '</span></button>'; }).join('');
    return '<div class="lt-qz"><div class="lt-qh"><span><i class="fa-solid fa-circle-question" style="color:var(--b)"></i> ' + E(q.t) + '</span><small>' + (j + 1) + ' / ' + n + '</small></div><div class="lt-qbar"><i style="width:' + Math.round(j / n * 100) + '%"></i></div>' +
        '<div class="lt-qq" dir="auto">' + E(x.q) + '</div><div class="lt-qo">' + opts + '</div>' +
        (picked != null ? (x.why ? '<div class="lt-qw" dir="auto">' + (picked === x.a ? '✅ ' : '❌ ') + E(x.why) + '</div>' : '') + '<div class="lt-qf"><button type="button" class="lt-btn pri" data-a="qnext" data-i="' + i + '">' + (j + 1 >= n ? 'See score' : 'Next') + ' <i class="fa-solid fa-arrow-right"></i></button></div>' : '') + '</div>';
}
function galHtml(m, i) {
    if (m.galq && !m.gal) return '<div class="lt-gal"><div class="lt-gh"><i class="fa-solid fa-circle-notch fa-spin"></i> Finding pictures…</div><div class="lt-gg">' + '<i class="lt-gs"></i>'.repeat(4) + '</div></div>';
    if (!m.gal) return '';
    if (!m.gal.length) return '<div class="lt-gal"><div class="lt-gh"><i class="fa-regular fa-image"></i> No free pictures found.</div></div>';
    return '<div class="lt-gal"><div class="lt-gh"><i class="fa-regular fa-images"></i> Pictures from Wikipedia and Wikimedia Commons</div><div class="lt-gg">' + m.gal.map((x, k) => '<button type="button" class="lt-gi" data-a="lb" data-i="' + i + '" data-k="' + k + '" aria-label="' + E(x.t) + '"><img src="' + E(x.th) + '" alt="' + E(x.t) + '" loading="lazy" decoding="async" onerror="this.parentNode.remove()"><span>' + E(x.t) + '</span></button>').join('') + '</div></div>';
}
function msgHtml(c, m, i) {
    if (m.r === 'u') {
        const live = LIVE.get(m) || {}, nImg = (m.att || []).filter((a) => a.k === 'img').length;
        const pics = (live.imgs || []).map((s) => '<img src="' + s + '" alt="photo">').join('') || (nImg ? '<span class="lt-fc"><i class="fa-solid fa-image"></i><b>' + nImg + ' photo' + (nImg > 1 ? 's' : '') + '</b></span>' : '');
        const files = (m.att || []).filter((a) => a.k !== 'img').map((a) => '<span class="lt-fc"><i class="fa-solid ' + FICON(a.n) + '"></i><b>' + E(a.n) + '</b>' + (a.info ? '<small>' + E(a.info) + '</small>' : '') + '</span>').join('');
        return (pics || files ? '<div class="lt-ups">' + pics + files + '</div>' : '') + '<div class="lt-ub" dir="auto">' + E(String(m.t || '').replace(/^📷\s*/, '')) + '</div>' +
            '<div class="lt-uacts"><button type="button" data-a="copy" data-i="' + i + '" aria-label="Copy"><i class="fa-regular fa-copy"></i></button><button type="button" data-a="edit" data-i="' + i + '" aria-label="Edit"><i class="fa-solid fa-pen"></i></button>' + (m.ts ? '<button type="button" tabindex="-1" style="cursor:default">' + tm(m.ts) + '</button>' : '') + '</div>';
    }
    const lastA = i === c.msgs.length - 1, p = MODES[modeOf(c)];
    return '<div class="lt-ah"><span class="lt-orb sm"></span>Luna' + (m.ts ? ' <small>' + tm(m.ts) + '</small>' : '') + (i === 1 ? '<span class="lt-mt"><i class="fa-solid ' + p.fa + '"></i> ' + E(p.n) + '</span>' : '') + '</div>' +
        '<div class="lt-ans" dir="auto">' + md(m.t) + (m.qz ? quizHtml(m, i) : '') + galHtml(m, i) + '</div>' +
        '<div class="lt-acts"><button type="button" data-a="say" data-i="' + i + '" aria-label="Listen"><i class="fa-solid fa-volume-high"></i><span>Listen</span></button><button type="button" data-a="copy" data-i="' + i + '" aria-label="Copy"><i class="fa-regular fa-copy"></i><span>Copy</span></button>' +
        '<button type="button" class="' + (m.bm ? 'on' : '') + '" data-a="bm" data-i="' + i + '" aria-label="Save answer"><i class="fa-' + (m.bm ? 'solid' : 'regular') + ' fa-bookmark"></i><span>' + (m.bm ? 'Saved' : 'Save') + '</span></button>' +
        (!m.gal && !m.galq ? '<button type="button" data-a="pics" data-i="' + i + '" aria-label="Pictures"><i class="fa-regular fa-image"></i><span>Pictures</span></button>' : '') +
        (String(m.t || '').length > 500 ? '<button type="button" data-a="doc" data-i="' + i + '" aria-label="Open as a document"><i class="fa-solid fa-up-right-and-down-left-from-center"></i><span>Open</span></button>' : '') +
        '<button type="button" class="' + (m.fb === 1 ? 'on' : '') + '" data-a="fbup" data-i="' + i + '" aria-label="Good answer"><i class="fa-' + (m.fb === 1 ? 'solid' : 'regular') + ' fa-thumbs-up"></i></button><button type="button" class="' + (m.fb === -1 ? 'on' : '') + '" data-a="fbdown" data-i="' + i + '" aria-label="Bad answer"><i class="fa-' + (m.fb === -1 ? 'solid' : 'regular') + ' fa-thumbs-down"></i></button>' +
        (lastA ? '<button type="button" data-a="again" aria-label="Try again"><i class="fa-solid fa-rotate-right"></i></button>' : '') +
        (lastA && m.vs && m.vs.length > 1 ? '<span class="lt-ver"><button type="button" data-a="ver" data-i="' + i + '" data-d="-1" aria-label="Previous version"' + (m.vi ? '' : ' disabled') + '><i class="fa-solid fa-chevron-left"></i></button><em>' + (m.vi + 1) + ' / ' + m.vs.length + '</em><button type="button" data-a="ver" data-i="' + i + '" data-d="1" aria-label="Next version"' + (m.vi < m.vs.length - 1 ? '' : ' disabled') + '><i class="fa-solid fa-chevron-right"></i></button></span>' : '') +
        '<button type="button" data-a="more" data-i="' + i + '" aria-label="More"><i class="fa-solid fa-ellipsis"></i></button></div>' +
        (lastA && m.nx && m.nx.length ? '<div class="lt-nx">' + m.nx.map((q, k) => '<button type="button" dir="auto" data-a="next" data-k="' + k + '"><i class="fa-solid fa-arrow-right-long"></i>' + E(q) + '</button>').join('') + '</div>' : '');
}
function paint(c, m, i) {
    const w = $('#lt-wrap', root); if (!w) return null;
    let d = w.querySelector('.lt-m[data-i="' + i + '"]');
    if (!d) { d = D.createElement('div'); d.dataset.i = i; w.appendChild(d); }
    d.className = 'lt-m ' + (m.r === 'u' ? 'u' : 'a'); d.innerHTML = msgHtml(c, m, i);
    return d;
}
function repaint(c, m) { if (cur() !== c) return; const i = c.msgs.indexOf(m); if (i >= 0) paint(c, m, i); }
function render() {
    if (!root) return; const w = $('#lt-wrap', root), c = cur(); w.innerHTML = '';
    if (!c.msgs.length) w.innerHTML = homeHtml(); else c.msgs.forEach((m, i) => paint(c, m, i));
    paintTop(); sidePaint(); st.scrollTop = c.msgs.length ? st.scrollHeight : 0; downBtn();
}
function reveal(d) {
    if (!d || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const box = $('.lt-ans', d); if (!box) return;
    const kids = Array.from(box.children).slice(0, 40), step = Math.max(26, Math.min(70, 900 / Math.max(1, kids.length)));
    const all = kids.concat($$('.lt-acts,.lt-nx', d));
    all.forEach((k, n) => { k.style.setProperty('--rd', Math.round(Math.min(n, kids.length) * step) + 'ms'); k.classList.add('rv'); });
    setTimeout(() => all.forEach((k) => { k.classList.remove('rv'); k.style.removeProperty('--rd'); }), kids.length * step + 900);
}
function think(on) {
    const w = $('#lt-wrap', root); let t = $('#lt-think', root);
    if (!on) { if (t) t.remove(); return; }
    if (!t) { t = D.createElement('div'); t.id = 'lt-think'; t.className = 'lt-m a'; w.appendChild(t); }
    const k = modeOf(cur()), att = !!(cur().msgs.slice(-1)[0] || {}).att;
    t.innerHTML = '<div class="lt-ah"><span class="lt-orb sm busy"></span>Luna</div><div class="lt-think"><span class="lt-dots"><i></i><i></i><i></i></span>' + (att ? 'Reading what you sent…' : k === 'quiz' ? 'Making your quiz…' : SET().q === 'fast' ? 'Thinking…' : 'Thinking carefully…') + '</div><div class="lt-sk"><i style="width:92%"></i><i style="width:78%"></i><i style="width:60%"></i></div>';
    st.scrollTop = st.scrollHeight;
}
function busyUi(on) {
    const b = $('#ai-send', root); if (b) { b.classList.toggle('stop', on); b.setAttribute('aria-label', on ? 'Stop the answer' : 'Send'); b.innerHTML = on ? '<i class="fa-solid fa-stop"></i>' : '<i class="fa-solid fa-arrow-up"></i>'; b.disabled = false; }
    const o = $('#lt-orb', root); if (o) o.classList.toggle('busy', on);
}
function errBox(e) {
    const w = $('#lt-wrap', root); const d = D.createElement('div'); d.className = 'lt-m a lt-tmp';
    d.innerHTML = '<div class="lt-ah"><span class="lt-orb sm"></span>Luna</div><div class="lt-err">' + E(e && e.code === 'stopped' ? 'Stopped.' : aiErrText(e)) + '<br><button type="button" class="lt-btn" data-a="retry"><i class="fa-solid fa-rotate-right"></i> Try again</button></div>';
    w.appendChild(d); st.scrollTop = st.scrollHeight;
}
function trim() { const L = aiChats(); if (L.length <= 80) return; const keep = L.filter((c) => c.pin), rest = L.filter((c) => !c.pin).sort((a, b) => b.ts - a.ts).slice(0, Math.max(0, 80 - keep.length)); U().aiChats = keep.concat(rest); }

/* ---------- sending ---------- */
async function send(textOverride) {
    if (BUSY) return;
    if (typeof textOverride !== 'string' && window.aiMicFlush) await window.aiMicFlush();
    const inp = $('#ai-chat-input', root);
    let msg = String(typeof textOverride === 'string' ? textOverride : inp.value).trim();
    if (ATT.some((a) => a.busy)) { toast('Wait a moment: the file is still being read'); return; }
    const att = ATT.slice(); if (!msg && !att.length) return;
    const imgs = att.filter((a) => a.k === 'img').map((a) => a.url), files = att.filter((a) => a.k === 'file');
    if (!msg) msg = imgs.length && !files.length ? 'Please look at this picture carefully and help me with it: read any text, explain what it shows, solve any task step by step and correct any English.' : 'Please read the attached file carefully, summarise it and explain the most important points.';
    if (typeof textOverride !== 'string') { inp.value = ''; grow(); }
    ATT = []; prevPaint(); plus(false);
    const c = cur(); if (!c.pm) c.pm = modeOf(c);
    const m = { r: 'u', t: msg, ts: Date.now() };
    if (att.length) m.att = att.map((a) => ({ k: a.k, n: a.n, info: a.info || '' }));
    if (files.length) { const ft = files.map((a) => '<<<FILE ' + a.n + (a.info ? ' (' + a.info + ')' : '') + '\n' + a.ft + '\nFILE>>>').join('\n\n'); m.ft = ft.slice(0, KEEP_CHARS); LIVE.set(m, Object.assign(LIVE.get(m) || {}, { ft: ft.slice(0, FILE_CHARS + 2000) })); }
    if (imgs.length) LIVE.set(m, Object.assign(LIVE.get(m) || {}, { imgs }));
    const wasEmpty = !c.msgs.length;
    c.msgs.push(m); c.ts = Date.now();
    if (!c.saved) { c.saved = 1; c.title = aiTitleOf(msg); c.mode = 'tutor'; aiChats().unshift(c); aiDraft = null; trim(); }
    save();
    if (wasEmpty) render(); else { $$('.lt-tmp', root).forEach((x) => x.remove()); paint(c, m, c.msgs.length - 1); }
    paintTop(); sidePaint(); st.scrollTop = st.scrollHeight;
    if (!aiReady()) { errBox({ code: 'noai' }); if (VOICE.on) vState('idle', 'Luna is not reachable right now'); return; }
    if (navigator.onLine === false) { errBox({ code: 'net' }); if (VOICE.on) vState('idle', 'You are offline'); return; }
    await answer(c, PIC_ASK.test(msg));
}
async function answer(c, wantPics, opt) {
    opt = opt || {};
    c.msgs.forEach((x, i) => { if (x.nx && x.r === 'a') { const d = $('.lt-m[data-i="' + i + '"] .lt-nx', root); if (d) d.remove(); } });
    $$('.lt-tmp', root).forEach((x) => x.remove());
    BUSY = true; aiBusy = true; busyUi(true); think(true); AB = new AbortController(); STOPPED = false;
    try {
        let out;
        try { out = await ask(c, opt.hint); } catch (e) { if (STOPPED) throw { code: 'stopped' }; if (e && e.name === 'AbortError') throw { code: 'net' }; throw e; }
        if (STOPPED) throw { code: 'stopped' };
        const o = parse(out); think(false);
        const a = { r: 'a', t: o.text || (o.quiz ? '' : '…'), ts: Date.now() }; if (o.next.length) a.nx = o.next; if (o.quiz) a.qz = o.quiz;
        if (opt.vs && opt.vs.length) { a.vs = opt.vs.concat([{}]).slice(-MAX_VER); a.vi = a.vs.length - 1; }
        c.msgs.push(a); c.msgs = c.msgs.slice(-80); c.ts = Date.now();
        if (o.title && c.msgs.filter((x) => x.r === 'u').length === 1 && !c.named) { const em = /^\p{Extended_Pictographic}️?/u.exec(o.title); c.ic = em ? em[0] : ''; c.title = o.title.replace(/^\p{Extended_Pictographic}️?\s*/u, '').slice(0, 48) || c.title; }
        save(); const i = c.msgs.indexOf(a); paintTop(); sidePaint();
        const d = cur() === c ? paint(c, a, i) : null;
        if (d) { st.scrollTop = Math.max(0, d.offsetTop - 8); await typeOut(d, a); if (cur() === c) paint(c, a, i); }
        try { pfFeed('ai', 'Practised with Luna Tutor'); } catch (e) { }
        BUSY = false; aiBusy = false; AB = null; busyUi(false);
        if (VOICE.on) vReply(i); else if (SET().read) say(i);
        (async () => { try { let qs = o.imgs; if (!qs.length && wantPics) { const q = (c.msgs[i - 1] || {}).t || ''; qs = await askQueries(q, a.t.slice(0, 1500)); } if (qs && qs.length) picsFor(c, a, qs); } catch (x) { } })();
    } catch (e) {
        think(false); BUSY = false; aiBusy = false; AB = null; busyUi(false);
        if (opt.prev && c.msgs[c.msgs.length - 1] !== opt.prev) { c.msgs.push(opt.prev); if (cur() === c) paint(c, opt.prev, c.msgs.length - 1); }
        if (!(opt.prev && e && e.code === 'stopped')) errBox(e);
        save(); if (VOICE.on) vState('idle', e && e.code === 'stopped' ? null : 'Something went wrong. Tap the circle to try again.');
    }
    downBtn();
}
/* the answer is written out live, like a person typing; tap stop to show it all at once */
let TYPE = null;
function typeOut(d, m) {
    const box = d && $('.lt-ans', d), full = String(m.t || '');
    if (!box || !SET().type || VOICE.on || full.length < 60 || matchMedia('(prefers-reduced-motion: reduce)').matches) { reveal(d); return Promise.resolve(); }
    const me = TYPE = { stop: false }, total = full.length, dur = Math.min(3200, 450 + total * 1.6), t0 = performance.now();
    d.classList.add('typing'); let last = -1;
    return new Promise((res) => {
        const done = () => { d.classList.remove('typing'); if (TYPE === me) TYPE = null; res(); };
        const step = (now) => {
            if (me.stop || !d.isConnected) { done(); return; }
            const k = Math.min(1, (now - t0) / dur);
            let n = k >= 1 ? total : Math.floor(total * (1 - Math.pow(1 - k, 1.35)));
            if (n < total) { const sp = full.indexOf(' ', n); n = sp < 0 ? total : sp; }
            if (n !== last) {
                last = n; let part = full.slice(0, n); if ((part.match(/```/g) || []).length % 2) part += '\n```';
                const near = st.scrollHeight - st.scrollTop - st.clientHeight < 140;
                box.innerHTML = md(part) + (n < total ? '<span class="lt-caret"></span>' : '');
                if (near && d.offsetTop + d.offsetHeight > st.scrollTop + st.clientHeight) st.scrollTop = st.scrollHeight;
            }
            if (k >= 1) done(); else requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    });
}
const MAX_VER = 6;
const snap = (m) => JSON.parse(JSON.stringify({ t: m.t, nx: m.nx || null, qz: m.qz || null, qa: m.qa || null, qi: m.qi || 0, qdone: m.qdone || 0, gal: m.gal || null, fb: m.fb || 0 }));
function setVer(m, k) {
    if (!m.vs || k < 0 || k >= m.vs.length || k === m.vi) return;
    m.vs[m.vi] = snap(m); const v = m.vs[k] || {};
    ['t', 'nx', 'qz', 'qa', 'qi', 'qdone', 'gal', 'fb'].forEach((f) => { if (v[f] == null || v[f] === 0) delete m[f]; else m[f] = v[f]; });
    if (m.t == null) m.t = '…'; m.vi = k; m.galq = null; save();
}
function regen(hint) {
    if (BUSY) return; const c = cur(), prev = c.msgs[c.msgs.length - 1]; if (!prev || prev.r !== 'a') return;
    let vs; if (prev.vs) { prev.vs[prev.vi] = snap(prev); vs = prev.vs.slice(); } else vs = [snap(prev)];
    c.msgs.pop(); const d = $('.lt-m[data-i="' + c.msgs.length + '"]', root); if (d) d.remove();
    if (!aiReady()) { c.msgs.push(prev); render(); errBox({ code: 'noai' }); return; }
    answer(c, false, { vs, prev, hint });
}
/* edit a question in place, then ask again from there */
function editOpen(i) {
    const c = cur(), m = c.msgs[i]; if (BUSY || !m || m.r !== 'u') return;
    const d = $('.lt-m[data-i="' + i + '"]', root); if (!d) return; const ub = $('.lt-ub', d); if (!ub) return;
    $$('.lt-ed', root).forEach((x) => { const dd = x.closest('.lt-m'); if (dd) paint(c, c.msgs[+dd.dataset.i], +dd.dataset.i); });
    d.classList.add('editing');
    ub.outerHTML = '<div class="lt-ed"><textarea dir="auto" aria-label="Edit your message">' + E(String(m.t || '').replace(/^📷\s*/, '')) + '</textarea><div><small>' + ((m.att || []).length ? 'Your attachments stay with it · ' : '') + 'Luna answers again from here</small><button type="button" class="lt-btn" data-a="edcancel" data-i="' + i + '">Cancel</button><button type="button" class="lt-btn pri" data-a="edsave" data-i="' + i + '">Send</button></div></div>';
    const ta = $('.lt-ed textarea', d); ta.style.height = Math.min(260, Math.max(70, ta.scrollHeight)) + 'px'; ta.focus(); try { ta.setSelectionRange(ta.value.length, ta.value.length); } catch (e) { }
}
function editSave(i) {
    const c = cur(), m = c.msgs[i], ta = $('.lt-m[data-i="' + i + '"] .lt-ed textarea', root); if (BUSY || !m || !ta) return;
    const t = ta.value.trim(); if (!t) { ta.focus(); return; }
    const nm = { r: 'u', t, ts: Date.now() }; if (m.att) nm.att = m.att; if (m.ft) nm.ft = m.ft; const lv = LIVE.get(m); if (lv) LIVE.set(nm, lv);
    c.msgs = c.msgs.slice(0, i); c.msgs.push(nm); c.ts = Date.now(); save(); render();
    if (!aiReady()) { errBox({ code: 'noai' }); return; }
    if (navigator.onLine === false) { errBox({ code: 'net' }); return; }
    answer(c, PIC_ASK.test(t));
}
/* a long answer opens as a clean document beside the chat */
let DOC = null;
function docTitle(c, m) { const h = /^#{1,3}\s+(.+)$/m.exec(String(m.t || '')); return (h ? h[1].replace(/[*`]/g, '') : c.title || 'Luna Tutor').slice(0, 70); }
function docOpen(i) {
    const c = cur(), m = c.msgs[i]; if (!m || m.r !== 'a') return; docClose(); DOC = { c, m, i };
    const p = D.createElement('div'); p.className = 'lt-docp'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Document');
    const words = String(m.t).split(/\s+/).filter(Boolean).length;
    p.innerHTML = '<div class="lt-dh"><span class="lt-dic"><i class="fa-solid fa-file-lines"></i></span><span style="min-width:0;flex:1"><b>' + E(docTitle(c, m)) + '</b><small>' + words + ' words · ' + Math.max(1, Math.round(words / 200)) + ' min read</small></span>' +
        '<button type="button" class="lt-ib" data-a="dcopy" aria-label="Copy"><i class="fa-regular fa-copy"></i></button><button type="button" class="lt-ib" data-a="ddl" aria-label="Download"><i class="fa-solid fa-download"></i></button><button type="button" class="lt-ib" data-a="dprint" aria-label="Print or save as PDF"><i class="fa-solid fa-print"></i></button><button type="button" class="lt-ib" data-a="dclose" aria-label="Close"><i class="fa-solid fa-xmark"></i></button></div>' +
        '<div class="lt-db"><article class="lt-ans lt-doca" dir="auto">' + md(m.t) + '</article></div>';
    $('.lt-body', root).appendChild(p); root.classList.add('doc');
}
function docClose() { const p = $('.lt-docp', root); if (p) p.remove(); DOC = null; if (root) root.classList.remove('doc'); }
function fileName(t, ext) { return (String(t).replace(/[^\p{L}\p{N} _-]/gu, '').trim().replace(/\s+/g, '-').slice(0, 50) || 'luna') + ext; }
function download(name, text, type) {
    try { const u = URL.createObjectURL(new Blob([text], { type: (type || 'text/markdown') + ';charset=utf-8' })), a = D.createElement('a'); a.href = u; a.download = name; D.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); toast('Downloaded ' + name); } catch (e) { toast('Could not download'); }
}
function printDoc(title, html) {
    const f = D.createElement('iframe'); f.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0'; D.body.appendChild(f);
    const w = f.contentWindow, d = w.document;
    d.open(); d.write('<!doctype html><html><head><meta charset="utf-8"><title>' + E(title) + '</title><style>body{font:15px/1.6 Georgia,serif;color:#111;max-width:720px;margin:32px auto;padding:0 20px}h1{font:800 24px system-ui,sans-serif;margin:0 0 4px}.m{color:#777;font:12px system-ui,sans-serif;margin-bottom:22px}h4{font:800 17px system-ui,sans-serif;margin:1.2em 0 .4em}table{border-collapse:collapse;width:100%;margin:.6em 0}td,th{border:1px solid #bbb;padding:6px 8px;text-align:left}th{background:#f1ece9}pre{background:#f5f2f0;padding:10px;border-radius:8px;white-space:pre-wrap}.lt-code>div{display:none}blockquote{border-left:3px solid #ff7a59;margin:.6em 0;padding:4px 12px;color:#444}</style></head><body><h1>' + E(title) + '</h1><div class="m">Luna Tutor · LunaRise · ' + new Date().toLocaleDateString() + '</div>' + html + '</body></html>'); d.close();
    setTimeout(() => { try { w.focus(); w.print(); } catch (e) { toast('Printing is not available here: use Download'); } setTimeout(() => f.remove(), 60000); }, 250);
}
function chatMd(c) { return '# ' + (c.ic ? c.ic + ' ' : '') + c.title + '\n\n_' + new Date(c.ts).toLocaleString() + ' · Luna Tutor_\n\n' + c.msgs.map((m) => (m.r === 'u' ? '## 🙋 You\n\n' : '## ✨ Luna\n\n') + String(m.t || '') + (m.qz ? '\n\n' + m.qz.q.map((x, k) => (k + 1) + '. ' + x.q + '\n' + x.o.map((o, z) => '   - ' + 'ABCDE'[z] + ') ' + o + (z === x.a ? ' ✓' : '')).join('\n')).join('\n') : '')).join('\n\n---\n\n') + '\n'; }
function fbSheet(i) {
    sheet(sbh('What was wrong?') + '<p style="color:var(--mu);font-size:13px;margin:-4px 0 10px">' + (i === cur().msgs.length - 1 ? 'Luna will write a better answer.' : 'Thanks, this helps Luna improve.') + '</p><div style="display:grid;gap:2px">' +
        FB.map((x, k) => '<button type="button" class="lt-li" data-a="fbwhy" data-i="' + i + '" data-k="' + k + '"><i class="fa-solid ' + x[0] + '"></i>' + x[1] + '</button>').join('') + '</div>');
}
const FB = [['fa-circle-xmark', 'It is not correct', 'it had mistakes or wrong facts. Check every fact carefully.'], ['fa-compress', 'Too long', 'it was too long. Answer much more briefly.'], ['fa-brain', 'Too hard to understand', 'it was too hard to understand. Use simpler words and an easy example.'], ['fa-language', 'Wrong language', 'it was not in the language I need. Follow the answer-language rule exactly.'], ['fa-bullseye', 'It did not answer my question', 'it did not answer what I asked. Answer my exact question directly first.'], ['fa-list', 'Too short, I need more', 'it was too short. Give a fuller answer with examples.']];
function keysSheet() {
    const K = [['Enter', 'Send'], ['Shift + Enter', 'New line'], ['/', 'Type a message'], ['Ctrl + K', 'Search chats'], ['Ctrl + Shift + O', 'New chat'], ['Ctrl + Shift + C', 'Copy the last answer'], ['Esc', 'Stop, or close a window']];
    sheet(sbh('Keyboard shortcuts') + '<div class="lt-keys">' + K.map((x) => '<div><span>' + x[1] + '</span><span>' + x[0].split(' + ').map((k) => '<kbd>' + k + '</kbd>').join(' + ') + '</span></div>').join('') + '</div>');
}
function grow() { const i = $('#ai-chat-input', root); if (!i) return; i.style.height = 'auto'; i.style.height = Math.min(i.scrollHeight, 150) + 'px'; }
function fillInput(t) { const i = $('#ai-chat-input', root); if (!i) return; i.value = t; grow(); i.focus(); try { i.setSelectionRange(i.value.length, i.value.length); } catch (e) { } }
function useSug(x) { if (!x) return; if (x === '#photo') { $('#lt-cam', root).click(); return; } if (x === '#voice') { voiceOpen(); return; } if (x.indexOf('#live:') === 0) { const p = x.slice(6).split(':'); voiceOpen(p[0], p[1]); return; } if (x[0] === '!') { send(x.slice(1)); return; } fillInput(x); }
function plus(on) { const pm = $('#lt-pm', root), b = $('[data-a="plus"]', root); if (!pm) return; pm.hidden = on == null ? !pm.hidden : !on; if (b) b.setAttribute('aria-expanded', String(!pm.hidden)); }
function downBtn() { const b = $('#lt-down', root); if (b && st) b.classList.toggle('on', cur().msgs.length > 0 && st.scrollHeight - st.scrollTop - st.clientHeight > 240); }

/* ---------- speech ---------- */
function clean4say(t) { return String(t).replace(/```[\s\S]*?```/g, ' ').replace(/\|/g, ', ').replace(/[*`#>_]/g, '').replace(/\p{Extended_Pictographic}/gu, '').replace(/\s+/g, ' ').trim(); }
function say(i, voice) {
    const m = cur().msgs[i]; if (!m || !('speechSynthesis' in window)) return;
    speechSynthesis.cancel(); const t = clean4say(m.t + (m.qz ? ' ' + m.qz.q[0].q : ''));
    const parts = t.match(/[^.!?。！？]+[.!?。！？]*/g) || [t]; const L = aiLang() === 'en' ? 'en-US' : (trL(aiLang()).sp || 'en-US');
    let n = 0; const chunks = []; let buf = '';
    parts.forEach((p) => { if ((buf + p).length > 220) { if (buf) chunks.push(buf); buf = p; } else buf += p; }); if (buf) chunks.push(buf);
    const vs = speechSynthesis.getVoices() || [], v = vs.find((x) => x.lang.replace('_', '-').toLowerCase() === L.toLowerCase()) || vs.find((x) => x.lang.slice(0, 2).toLowerCase() === L.slice(0, 2).toLowerCase());
    const next = () => { if (n >= Math.min(chunks.length, 14)) return; const u = new SpeechSynthesisUtterance(chunks[n++]); u.lang = L; if (v) u.voice = v; u.rate = .98; u.onend = next; u.onerror = () => { }; speechSynthesis.speak(u); };
    next();
}

/* ---------- live voice conversation: Luna speaks first, listens, answers, listens again ---------- */
const VOICE = { on: false, el: null, tok: 0, st: 'idle', kind: 'free', turns: 0, miss: 0, lv: 0, raf: 0, t0: 0, tm: 0, mute: false, card: null, q: {} };
const SPKx = () => (window.SPK && SPK.speak && SPK._STT) ? SPK : null;
const VKIND2 = { hotel: 'Role-play · Hotel', job: 'Role-play · Job interview' };
const VKIND = { p1: ['IELTS Speaking', 'Part 1 · Interview'], p2: ['IELTS Speaking', 'Part 2 · Long turn'], p3: ['IELTS Speaking', 'Part 3 · Discussion'], talk: ['Talk partner', 'Free conversation'], free: ['Voice chat', 'Ask anything'] };
const TALK_Q = ['How has your day been so far?', 'What did you do last weekend?', 'What kind of music do you like these days?', 'If you could travel anywhere next month, where would you go?', 'What is something new you learned recently?', 'What do you usually do in the evenings?', 'Tell me about a film or series you enjoyed lately.', 'What is your favourite food, and can you cook it?'];
function vQ(part) {
    const k = 'p' + part; let L = VOICE.q[k];
    if (!L || !L.length) { try { L = VOICE.q[k] = SPKx() ? SPK.questions('ielts', part).filter((x) => part === 2 ? x.card : !x.card) : []; } catch (e) { L = VOICE.q[k] = []; } }
    return L.shift() || null;
}
function vOpener(kind) {
    const h = 'Hi, I’m Luna. ';
    if (kind === 'p1') { const q = vQ(1); return h + 'Let’s practise IELTS Speaking, Part 1. I’ll ask you some questions about yourself. Answer naturally, in two or three sentences. Let’s begin. ' + (q ? q.q : 'Do you work, or are you a student?'); }
    if (kind === 'p3') { const q = vQ(3); return h + 'Let’s practise Part 3, the discussion. Give longer answers with reasons and examples. ' + (q ? q.q : 'Why do you think people enjoy travelling?'); }
    if (kind === 'p2') return null;
    if (kind === 'talk' && VOICE.scn) return SCN[VOICE.scn][1];
    if (kind === 'talk') return 'Hey, I’m Luna! Let’s just chat in English. Don’t worry about mistakes: I’ll give you a small tip when it helps. ' + TALK_Q[Math.floor(Math.random() * TALK_Q.length)];
    return 'Hi, I’m listening. What would you like to talk about?';
}
const SCN = { hotel: ['a friendly hotel receptionist; the learner is a guest checking in', 'Good evening, and welcome to the Grand Riverside Hotel! I’m Luna at the reception. Do you have a reservation with us?'], job: ['a polite job interviewer for a job the learner wants', 'Hello, thanks for coming in today. I’m Luna, and I’ll be interviewing you. To start, could you tell me a little about yourself?'] };
function voiceOpen(kind, scn) {
    if (VOICE.on) return;
    if (!aiReady()) { toast('Luna is not reachable right now'); return; }
    if (navigator.onLine === false) { toast('You are offline: voice chat needs the internet'); return; }
    let c = cur(); const md = modeOf(c);
    kind = kind || (md === 'speaking' ? 'p1' : md === 'talk' ? 'talk' : 'free');
    if (kind !== 'free' && c.msgs.length && !(c.live && c.live === kind.slice(0, 1))) { aiCurId = null; aiDraft = null; render(); c = cur(); }
    if (kind !== 'free') { c.pm = kind === 'talk' ? 'talk' : 'speaking'; c.live = kind.slice(0, 1); }
    closeSheet(); docClose(); plus(false);
    Object.assign(VOICE, { on: true, kind, scn: SCN[scn] ? scn : '', turns: 0, miss: 0, lv: 0, t0: Date.now(), mute: false, card: null });
    const el = D.createElement('div'); el.className = 'lt-voice'; VOICE.el = el;
    el.innerHTML = '<div class="lt-vtop"><div class="lt-vt"><b id="lt-vk"></b><small id="lt-vs"></small></div><span class="lt-vclock" id="lt-vclock">0:00</span><button type="button" class="lt-ib" data-a="vclose" aria-label="End"><i class="fa-solid fa-xmark"></i></button></div>' +
        (kind[0] === 'p' ? '<div class="lt-vparts">' + [1, 2, 3].map((n) => '<button type="button" data-a="vpart" data-p="' + n + '">Part ' + n + '</button>').join('') + '</div>' : '') +
        '<div class="lt-vmid"><div class="lt-vcard" id="lt-vcard" hidden></div><button type="button" class="lt-vorb" data-a="vtap" aria-label="Tap to talk"><span class="lt-vring"></span><i class="fa-solid fa-microphone"></i></button>' +
        '<div class="lt-vcap" id="lt-vcap"><div class="lt-vl" id="lt-vl"></div><div class="lt-vy" id="lt-vy"></div></div></div>' +
        '<div class="lt-vbot"><div class="lt-vst" id="lt-vst"></div><div class="lt-vbtns"><button type="button" class="lt-vb" data-a="vmute" aria-label="Microphone on or off"><i class="fa-solid fa-microphone"></i><span>Mic on</span></button>' +
        '<button type="button" class="lt-vb" data-a="vskip" aria-label="Skip"><i class="fa-solid fa-forward"></i><span>New question</span></button>' +
        '<button type="button" class="lt-vb end" data-a="vend"><i class="fa-solid fa-phone-slash"></i><span>' + (kind === 'free' ? 'End' : 'End & feedback') + '</span></button></div></div>';
    root.appendChild(el);
    vHead(); vLoop(); clearInterval(VOICE.tm); VOICE.tm = setInterval(() => { const n = Math.floor((Date.now() - VOICE.t0) / 1000), x = $('#lt-vclock', el); if (x) x.textContent = Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0'); }, 1000);
    try { speechSynthesis.getVoices(); } catch (e) { }
    vStart(kind);
}
function vHead() {
    const el = VOICE.el; if (!el) return; const k = VKIND[VOICE.kind] || VKIND.free;
    $('#lt-vk', el).textContent = k[0]; $('#lt-vs', el).textContent = VOICE.scn ? VKIND2[VOICE.scn] : k[1];
    $$('.lt-vparts button', el).forEach((b) => b.classList.toggle('on', 'p' + b.dataset.p === VOICE.kind));
    const sk = $('[data-a="vskip"]', el); if (sk) sk.hidden = VOICE.kind === 'free';
}
function vPost(t) {
    const c = cur(), a = { r: 'a', t, ts: Date.now(), voice: 1 };
    if (!c.saved) { c.saved = 1; c.title = (VOICE.kind === 'talk' ? 'English chat' : 'Speaking practice'); c.ic = VOICE.kind === 'talk' ? '☕' : '🎤'; c.named = 1; c.mode = 'tutor'; aiChats().unshift(c); aiDraft = null; trim(); }
    c.msgs.push(a); c.ts = Date.now(); save();
    if (c.msgs.length === 1) render(); else paint(c, a, c.msgs.length - 1);
    paintTop(); sidePaint(); st.scrollTop = st.scrollHeight;
}
async function vStart(kind) {
    const tok = ++VOICE.tok; VOICE.kind = kind; vHead(); vCard(null);
    if (kind === 'p2') return vPart2(tok);
    const t = vOpener(kind);
    if (kind !== 'free') vPost(t);
    await vSay(t, tok); if (tok === VOICE.tok && VOICE.on) vListen(tok);
}
async function vPart2(tok) {
    const q = vQ(2), card = q && q.card ? q.card : { t: 'Describe a place you like to visit.', b: ['where it is', 'how often you go there', 'what you do there'], x: 'why you like it' };
    VOICE.card = card; vCard(card);
    const intro = 'Now, Part 2. I’ll give you a topic. You have one minute to prepare, and then please talk for one to two minutes. Your topic is: ' + card.t;
    vPost('**Part 2 · Cue card**\n\n**' + card.t + '**\n\nYou should say:\n' + (card.b || []).map((x) => '- ' + x).join('\n') + (card.x ? '\n\nand explain ' + card.x.replace(/^and explain\s*/i, '') + '.' : ''));
    await vSay(intro, tok); if (tok !== VOICE.tok || !VOICE.on) return;
    vState('prep'); const end = Date.now() + 60000;
    await new Promise((res) => { const iv = setInterval(() => { if (tok !== VOICE.tok || !VOICE.on || VOICE.st !== 'prep') { clearInterval(iv); res(); return; } const n = Math.ceil((end - Date.now()) / 1000); vState('prep', 'Prepare: ' + n + 's · tap the circle when you are ready'); if (n <= 0) { clearInterval(iv); res(); } }, 250); });
    if (tok !== VOICE.tok || !VOICE.on) return;
    await vSay('All right. Please start speaking now.', tok); if (tok === VOICE.tok && VOICE.on) vListen(tok, 'long');
}
function vCard(card) {
    const b = VOICE.el && $('#lt-vcard', VOICE.el); if (!b) return; b.hidden = !card;
    if (card) b.innerHTML = '<small>Cue card</small><b>' + E(card.t) + '</b><span>You should say:</span><ul>' + (card.b || []).map((x) => '<li>' + E(x) + '</li>').join('') + '</ul>' + (card.x ? '<span>and explain ' + E(card.x.replace(/^and explain\s*/i, '')) + '</span>' : '');
    VOICE.el.classList.toggle('hascard', !!card);
}
function vState(s, msg) {
    VOICE.st = s; const el = VOICE.el; if (!el) return;
    ['rec', 'talk', 'wait', 'prep', 'idle', 'off'].forEach((k) => el.classList.toggle(k, k === s));
    const ic = $('.lt-vorb i', el); ic.className = 'fa-solid ' + (s === 'rec' ? 'fa-microphone' : s === 'talk' ? 'fa-volume-high' : s === 'wait' ? 'fa-circle-notch fa-spin' : s === 'prep' ? 'fa-hourglass-half' : s === 'off' ? 'fa-microphone-slash' : 'fa-microphone');
    $('#lt-vst', el).textContent = msg || (s === 'rec' ? 'Listening… just speak, I’ll answer when you pause' : s === 'wait' ? 'Luna is thinking…' : s === 'talk' ? 'Luna is speaking · tap the circle to interrupt' : s === 'off' ? 'Microphone is off' : 'Tap the circle to speak');
}
function vLine(t) { const x = VOICE.el && $('#lt-vl', VOICE.el); if (x) x.textContent = t || ''; }
function vYou(t, live) { const x = VOICE.el && $('#lt-vy', VOICE.el); if (x) { x.textContent = t || ''; x.classList.toggle('live', !!live); } }
function vLoop() {
    cancelAnimationFrame(VOICE.raf);
    const orb = VOICE.el && $('.lt-vorb', VOICE.el); if (!orb) return;
    let cur2 = 0;
    const f = () => {
        if (!VOICE.on) return;
        let tgt = .04; if (VOICE.st === 'talk') { try { tgt = SPKx() ? Math.min(1, SPK.voiceLevel() * 1.2) : .3 + .2 * Math.sin(performance.now() / 160); } catch (e) { } } else if (VOICE.st === 'rec') { VOICE.lv *= .9; tgt = .12 + VOICE.lv; } else if (VOICE.st === 'wait') tgt = .15 + .1 * Math.sin(performance.now() / 200);
        cur2 += (tgt - cur2) * .25; orb.style.setProperty('--lv', cur2.toFixed(3));
        VOICE.raf = requestAnimationFrame(f);
    };
    f();
}
/* Luna's voice: the same soft natural voice as the Speaking exam, sentence by sentence so it starts at once */
async function vSay(text, tok) {
    text = clean4say(text); if (!text) return; vLine(text); vYou(''); vState('talk');
    const parts = text.match(/[^.!?]+[.!?]*\s*/g) || [text], chunks = []; let buf = '';
    parts.forEach((p) => { if (!chunks.length && !buf) { buf = p; chunks.push(buf.trim()); buf = ''; return; } if ((buf + p).length > 240) { if (buf) chunks.push(buf.trim()); buf = p; } else buf += p; }); if (buf.trim()) chunks.push(buf.trim());
    const S = SPKx();
    if (S) {
        try { S._TTS.prefetch(chunks.slice(1, 3)); } catch (e) { }
        for (let k = 0; k < chunks.length; k++) {
            if (tok !== VOICE.tok || !VOICE.on) return;
            try { if (k + 3 < chunks.length) S._TTS.prefetch([chunks[k + 3]]); } catch (e) { }
            try { await S.speak(chunks[k]); } catch (e) { }
        }
        return;
    }
    if (!('speechSynthesis' in window)) return;
    for (const ch of chunks) {
        if (tok !== VOICE.tok || !VOICE.on) return;
        await new Promise((res) => { const u = new SpeechSynthesisUtterance(ch); u.lang = 'en-GB'; u.rate = .97; u.onend = u.onerror = res; setTimeout(res, ch.split(' ').length * 600 + 3000); try { speechSynthesis.speak(u); } catch (e) { res(); } });
    }
}
function vHush() { try { SPKx() && SPK.hush(); } catch (e) { } try { speechSynthesis.cancel(); } catch (e) { } }
const TRAIL2 = /\b(and|but|because|so|or|um+|uh+|er+|erm|like|the|a|an|my|to|of|with|in|on|for|that|which|when|if|is|was|are|i)\s*$/i;
function vListen(tok, how) {
    if (!VOICE.on || tok !== VOICE.tok) return;
    if (VOICE.mute) { vState('off', 'Microphone is off · tap “Mic on” to talk'); return; }
    const S = SPKx() && SPK._STT;
    if (!S) { vState('idle', 'Voice input is not available here: use the keyboard'); return; }
    const long = how === 'long', wc = (t) => String(t).split(/\s+/).filter(Boolean).length;
    vState('rec', long ? 'Talk for 1–2 minutes · tap the circle when you finish' : null); vYou('');
    S.start({
        sil: long ? (t, el) => (el < 50 ? 5000 : 3200) : (t) => (wc(t) >= 6 ? 1900 : 2600) + (TRAIL2.test(t) ? 1100 : 0),
        fin: long ? undefined : (t) => TRAIL2.test(t) ? 1e9 : wc(t) >= 5 ? 1300 : 1900,
        max: long ? 130 : 75, idle: long ? 30000 : 16000, quiet: 9e9,
        onText: (t) => { if (tok !== VOICE.tok) return; vYou(t, true); VOICE.lv = Math.min(.6, VOICE.lv + .25); },
        onLevel: (l) => { if (tok === VOICE.tok) VOICE.lv = Math.max(VOICE.lv, l * .7); },
        onMode: (m, why) => {
            if (tok !== VOICE.tok) return;
            if (why === 'blocked') return vState('idle', 'The microphone is blocked: allow it for this site, then tap the circle');
            if (m === 'type') return vState('idle', 'Voice input is not supported in this browser: open the site in Chrome');
            vListen(tok, how);
        },
        onDone: async (t, meta) => {
            if (tok !== VOICE.tok || !VOICE.on) return;
            if (!t && meta && meta.later) { vState('wait', 'Writing down your words…'); t = await meta.later; if (tok !== VOICE.tok || !VOICE.on) return; }
            if (VOICE.kind === 'free' && aiLang() !== 'en' && meta && meta.verb) { try { const v = await Promise.race([meta.verb, new Promise((r) => setTimeout(() => r(''), 6000))]); if (v && tok === VOICE.tok) t = v; } catch (e) { } }
            t = String(t || '').trim();
            if (!t) {
                if (++VOICE.miss >= 2) { VOICE.miss = 0; vState('idle', 'I can’t hear you. Tap the circle when you are ready'); return; }
                await vSay('Sorry, I didn’t catch that. Could you say it again?', tok); vListen(tok, how); return;
            }
            VOICE.miss = 0; VOICE.turns++; vYou(t); vState('wait');
            await send(t);
        }
    });
}
/* answer() calls this when the reply is ready */
async function vReply(i) {
    const tok = VOICE.tok, m = cur().msgs[i]; if (!m || !VOICE.on) return;
    m.voice = 1;
    await vSay(m.t, tok);
    if (tok === VOICE.tok && VOICE.on) vListen(tok);
}
function voiceNote() {
    const k = VOICE.kind;
    const base = '[LIVE VOICE CONVERSATION: your reply is spoken aloud by a voice. Write plain spoken English only: no Markdown, lists, tables, headings, emoji or [[IMG]]/[[QUIZ]] lines. Keep it short: 1-3 sentences (at most 60 words). Speak English even if another answer language was chosen, unless the learner clearly asks for their own language. ';
    const tip = 'If the learner made a clear English mistake, add one short line: "Small tip: <the correct sentence>." ';
    if (k === 'p1' || k === 'p3') return base + 'You are a kind IELTS Speaking examiner in Part ' + k[1] + '. React in a few natural words (no scores now), ' + tip + 'then ask the next Part ' + k[1] + ' question' + (k === 'p3' ? ' (an abstract discussion question on the same topic)' : ' (a new everyday topic every 2-3 questions)') + '. Ask exactly one question.]';
    if (k === 'p2') return base + 'You are the IELTS examiner. The learner just gave (or continued) their Part 2 long turn on: "' + ((VOICE.card || {}).t || '') + '". In 2-3 sentences: thank them, name one strength and one thing to improve, ' + tip + 'then ask one short rounding-off question' + ((VOICE.card || {}).r ? ' such as: "' + VOICE.card.r + '"' : '') + '.]';
    if (k === 'talk' && VOICE.scn) return base + 'Role-play: you are ' + SCN[VOICE.scn][0] + '. Stay in the role, keep it realistic, ' + tip + 'and move the scene forward with one question.]';
    if (k === 'talk') return base + 'You are a warm, curious friend chatting. React to what they said, share a tiny bit about yourself, ' + tip + 'and ask one question back.]';
    return base + 'Answer helpfully and naturally, and end with a short question when it helps the conversation.]';
}
function voiceClose(feedback) {
    const was = VOICE.on, kind = VOICE.kind, turns = VOICE.turns;
    VOICE.on = false; VOICE.tok++; vHush(); clearInterval(VOICE.tm); cancelAnimationFrame(VOICE.raf);
    try { SPKx() && SPK._STT.stop(); } catch (e) { } try { if (AIM && AIM.on) aiMicStop(false); } catch (e) { }
    if (TYPE) TYPE.stop = true;
    if (VOICE.el) VOICE.el.remove(); VOICE.el = null;
    if (!was || kind === 'free') return;
    const c = cur(), last = c.msgs[c.msgs.length - 1];
    if (!c.msgs.some((m) => m.r === 'u')) { const L = aiChats(), k = L.indexOf(c); if (k >= 0) L.splice(k, 1); c.msgs = []; c.saved = 0; c.live = ''; aiCurId = null; aiDraft = null; save(); render(); return; }
    const fb = kind === 'talk' ? 'Give me feedback on our conversation: my main English mistakes with corrections (in a table), useful phrases I could use next time, and one tip.' : 'Give me detailed feedback on my IELTS Speaking practice: an estimated band for Fluency, Vocabulary, Grammar and Pronunciation (in a table), my mistakes with corrections, and a band-8 version of one of my answers.';
    if (feedback && turns >= 1) { send(fb); return; }
    if (turns >= 1 && last && last.r === 'a') { last.nx = [kind === 'talk' ? '📝 Feedback on my English' : '📊 Feedback and band score', '⌨️ Continue by text', '🎙️ Talk again']; last.fbq = fb; save(); paint(c, last, c.msgs.length - 1); }
}
function voiceTap() {
    if (!VOICE.on) return; const tok = VOICE.tok;
    if (VOICE.st === 'talk') { VOICE.tok++; vHush(); vListen(VOICE.tok); return; }
    if (VOICE.st === 'rec') { try { SPK._STT.finish(); } catch (e) { } return; }
    if (VOICE.st === 'prep') { vState('idle'); return; }
    if (VOICE.st === 'wait') return;
    if (VOICE.mute) { VOICE.mute = false; vMutePaint(); }
    vListen(tok);
}
function vMutePaint() { const b = VOICE.el && $('[data-a="vmute"]', VOICE.el); if (b) { b.classList.toggle('off', VOICE.mute); b.innerHTML = '<i class="fa-solid fa-microphone' + (VOICE.mute ? '-slash' : '') + '"></i><span>' + (VOICE.mute ? 'Mic off' : 'Mic on') + '</span>'; } }
function vMute() {
    VOICE.mute = !VOICE.mute; vMutePaint();
    if (VOICE.mute) { if (VOICE.st === 'rec') { VOICE.tok++; try { SPK._STT.stop(); } catch (e) { } vState('off'); } }
    else if (VOICE.st === 'off' || VOICE.st === 'idle') vListen(VOICE.tok);
}
async function vSkip() {
    if (!VOICE.on || VOICE.kind === 'free' || BUSY) return;
    const tok = ++VOICE.tok; vHush(); try { SPK._STT.stop(); } catch (e) { }
    if (VOICE.kind === 'p2') return vPart2(tok);
    let t;
    if (VOICE.kind === 'talk' && VOICE.scn) { VOICE.scn = ''; vHead(); }
    if (VOICE.kind === 'talk') t = 'Let’s talk about something else. ' + TALK_Q[Math.floor(Math.random() * TALK_Q.length)];
    else { const q = vQ(+VOICE.kind[1]); t = 'Let’s try another question. ' + (q ? q.q : 'What do you enjoy doing at the weekend?'); }
    vPost(t); await vSay(t, tok); if (tok === VOICE.tok && VOICE.on) vListen(tok);
}
async function vPart(n) {
    if (!VOICE.on || BUSY) return; const k = 'p' + n; if (VOICE.kind === k) return;
    vHush(); try { SPK._STT.stop(); } catch (e) { }
    VOICE.kind = k; cur().live = 'p'; VOICE.turns = Math.max(VOICE.turns, 0);
    const tok = ++VOICE.tok; vHead(); vCard(null);
    if (n === 2) return vPart2(tok);
    const q = vQ(n), t = (n === 1 ? 'Let’s do Part 1 now. ' : 'Now let’s move on to Part 3, the discussion. ') + (q ? q.q : 'What do you think about that?');
    vPost(t); await vSay(t, tok); if (tok === VOICE.tok && VOICE.on) vListen(tok);
}

/* ---------- sheets ---------- */
function sheet(html, cls) {
    closeSheet(); const s = D.createElement('div'); s.className = 'lt-sheet'; s.dataset.a = 'shbg';
    s.innerHTML = '<div class="lt-sb ' + (cls || '') + '" role="dialog" aria-modal="true"><div class="lt-grab"></div>' + html + '</div>'; root.appendChild(s); return s;
}
function closeSheet() { const s = $('.lt-sheet', root); if (s) s.remove(); }
const sbh = (t) => '<div class="lt-sbh"><b>' + t + '</b><button type="button" class="lt-ib" data-a="shclose" aria-label="Close"><i class="fa-solid fa-xmark"></i></button></div>';
function langSheet() {
    sheet(sbh('Luna answers in') + '<p style="color:var(--mu);font-size:13px;margin:-4px 0 12px">Luna replies only in this language. English examples stay in English.</p><div class="lt-langs">' +
        AI_LANGS.map((c) => { const l = trL(c); return '<button type="button" class="' + (c === aiLang() ? 'on' : '') + '" data-a="setlang" data-c="' + c + '"><span style="font-size:20px">' + l.f + '</span><span><b>' + E(l.n) + '</b><small>' + E(l.nat) + '</small></span></button>'; }).join('') + '</div>');
}
function setSheet() {
    const s = SET(), seg = (k, o) => '<div class="lt-seg">' + o.map(([v, t]) => '<button type="button" class="' + (String(s[k]) === String(v) ? 'on' : '') + '" data-a="set" data-k="' + k + '" data-v="' + v + '">' + t + '</button>').join('') + '</div>';
    sheet(sbh('Settings') +
        '<div class="lt-row"><span>Brain<small>Smart is deeper, Fast is quicker</small></span>' + seg('q', [['smart', 'Smart'], ['fast', 'Fast']]) + '</div>' +
        '<div class="lt-row"><span>Answers<small>How long Luna writes</small></span>' + seg('len', [['long', 'Detailed'], ['short', 'Short']]) + '</div>' +
        '<div class="lt-row"><span>Pictures<small>Real photos under answers</small></span>' + seg('pics', [['auto', 'When useful'], ['ask', 'When I ask']]) + '</div>' +
        '<div class="lt-row"><span>Read answers aloud<small>Every new answer</small></span>' + seg('read', [[0, 'Off'], [1, 'On']]) + '</div>' +
        '<div class="lt-row"><span>Live typing<small>Answers appear word by word</small></span>' + seg('type', [[1, 'On'], [0, 'Off']]) + '</div>' +
        '<div class="lt-row"><span>Text size</span>' + seg('fs', [['s', 'A−'], ['m', 'A'], ['l', 'A+']]) + '</div>' +
        '<div class="lt-h2">Answer style</div><div class="lt-stys">' + Object.keys(STYLES).map((k) => '<button type="button" class="' + (s.sty === k ? 'on' : '') + '" data-a="set" data-k="sty" data-v="' + k + '"><b>' + STYLES[k][0] + '</b><small>' + STYLES[k][1] + '</small></button>').join('') + '</div>' +
        '<div class="lt-h2">Personal instructions</div><p class="lt-hint">Luna reads these in every chat. Keep them short.</p>' +
        '<label class="lt-tal">About you<textarea class="lt-ta" data-k="me" maxlength="600" rows="2" dir="auto" placeholder="e.g. I am in 10th grade, my IELTS goal is 7.0, I like football and coding">' + E(s.me) + '</textarea></label>' +
        '<label class="lt-tal">How should Luna answer?<textarea class="lt-ta" data-k="how" maxlength="600" rows="2" dir="auto" placeholder="e.g. Always give 2 examples, correct my English mistakes, use tables">' + E(s.how) + '</textarea></label>' +
        '<div class="lt-row"><span>Answer language<small>' + E(trL(aiLang()).n) + '</small></span><button type="button" class="lt-btn" data-a="lang">' + trL(aiLang()).f + ' Change</button></div>' +
        '<div style="margin-top:12px;display:grid;gap:4px"><button type="button" class="lt-li" data-a="sharechat"><i class="fa-solid fa-share-nodes"></i>Share this chat</button><button type="button" class="lt-li" data-a="copychat"><i class="fa-regular fa-copy"></i>Copy this chat</button><button type="button" class="lt-li" data-a="dlchat"><i class="fa-solid fa-download"></i>Download this chat<small>.md</small></button>' +
        (matchMedia('(pointer:fine)').matches ? '<button type="button" class="lt-li" data-a="keys"><i class="fa-regular fa-keyboard"></i>Keyboard shortcuts</button>' : '') +
        '<button type="button" class="lt-li del" data-a="delall"><i class="fa-regular fa-trash-can"></i>Delete all chats</button></div>' +
        '<p style="color:#6f6763;font-size:11.5px;margin-top:12px">Chats are kept on this device and in your LunaRise account. All AI runs through the LunaRise server; no key is kept on your device.</p>');
}
function savedSheet() {
    const L = aiChats(), out = []; L.forEach((c) => c.msgs.forEach((m, i) => { if (m.bm && m.r === 'a') out.push({ c, m, i }); }));
    sheet(sbh('Saved answers') + (out.length ? out.map((x) => '<button type="button" class="lt-sv" data-a="open" data-id="' + E(x.c.id) + '" data-i="' + x.i + '"><small>' + E((x.c.ic || MODES[modeOf(x.c)].ic) + ' ' + x.c.title) + '</small><span>' + E(clean4say(x.m.t).slice(0, 220)) + '</span></button>').join('') : '<div class="lt-empty"><i class="fa-regular fa-bookmark" style="font-size:28px"></i><p style="margin-top:10px">Tap “Save” under any answer to keep it here.</p></div>'));
}
function moreSheet(i) {
    const m = cur().msgs[i]; if (!m) return; const L = trL(aiLang()).n, other = aiLang() === 'en' ? 'Uzbek' : 'English';
    sheet(sbh('This answer') + '<div style="display:grid;gap:2px">' +
        '<button type="button" class="lt-li" data-a="ask" data-t="Explain your last answer again more simply, for a beginner, with an easy example."><i class="fa-solid fa-feather"></i>Simpler</button>' +
        '<button type="button" class="lt-li" data-a="ask" data-t="Go deeper on your last answer: more detail, more examples and a short summary table."><i class="fa-solid fa-layer-group"></i>More detail</button>' +
        '<button type="button" class="lt-li" data-a="ask" data-t="Write your last answer again in ' + other + '."><i class="fa-solid fa-language"></i>Write it in ' + other + '</button>' +
        '<button type="button" class="lt-li" data-a="ask" data-t="Make me a 5-question quiz on your last answer."><i class="fa-solid fa-circle-question"></i>Quiz me on this</button>' +
        '<button type="button" class="lt-li" data-a="words" data-i="' + i + '"><i class="fa-solid fa-star"></i>Save new words to My words<small>' + E(L) + '</small></button>' +
        '<button type="button" class="lt-li" data-a="sharemsg" data-i="' + i + '"><i class="fa-solid fa-share-nodes"></i>Share this answer</button></div>');
}
async function wordsSheet(i) {
    const m = cur().msgs[i]; if (!m) return; const L = trL(aiLang()).n === 'English' ? 'Uzbek' : trL(aiLang()).n;
    const s = sheet(sbh('New words') + '<div id="lt-wl"><div class="lt-think" style="padding:10px 0"><span class="lt-dots"><i></i><i></i><i></i></span>Finding useful words…</div></div>');
    const o = await mini('A learner of English wants to save useful vocabulary from this text. Pick up to 8 useful ENGLISH words or phrases (skip very easy words): English words used in the text, or, when the text is written in another language, the English words for its key ideas. "w" must always be English. JSON only: {"w":[{"w":"English word or phrase","tr":"short ' + L + ' translation","lvl":"A2|B1|B2|C1"}]}', String(m.t).slice(0, 3000), 500);
    const box = $('#lt-wl', s); if (!box || !s.isConnected) return;
    const ws = ((o && o.w) || []).filter((x) => x && x.w).slice(0, 8); const have = new Set((U().savedWords || []).map((x) => String(x).toLowerCase()));
    if (!ws.length) { box.innerHTML = '<div class="lt-empty">No new words found in this answer.</div>'; return; }
    box.innerHTML = ws.map((x, k) => '<label class="lt-wd"><input type="checkbox" data-w="' + E(x.w) + '"' + (have.has(String(x.w).toLowerCase()) ? ' disabled checked' : ' checked') + '><span><b>' + E(x.w) + '</b><small dir="auto">' + E(x.tr || '') + (have.has(String(x.w).toLowerCase()) ? ' · already saved' : '') + '</small></span>' + (x.lvl ? '<em>' + E(String(x.lvl).slice(0, 2)) + '</em>' : '') + '<button type="button" class="lt-ib" style="width:34px;height:34px" data-a="dict" data-w="' + E(x.w) + '" aria-label="Open in Dictionary"><i class="fa-solid fa-book"></i></button></label>').join('') +
        '<button type="button" class="lt-btn pri" style="width:100%;margin-top:8px" data-a="savewords"><i class="fa-solid fa-star"></i> Save to My words</button>';
}

/* ---------- side list (docked on wide screens, a drawer on phones) ---------- */
function groupOf(ts) { const d = new Date(ts), t = new Date(); t.setHours(0, 0, 0, 0); const day = 864e5; if (d >= t) return 'Today'; if (d >= t - day) return 'Yesterday'; if (d >= t - 7 * day) return 'Previous 7 days'; if (d >= t - 30 * day) return 'Previous 30 days'; return 'Earlier'; }
function sideHtml() {
    const L = aiChats(), q = QRY.toLowerCase(), c = cur();
    const list = L.slice().sort((a, b) => b.ts - a.ts).filter((x) => !q || (x.title + ' ' + x.msgs.map((m) => m.t).join(' ')).toLowerCase().includes(q));
    const groups = {}, order = ['Pinned', 'Today', 'Yesterday', 'Previous 7 days', 'Previous 30 days', 'Earlier'];
    list.forEach((x) => { const g = x.pin ? 'Pinned' : groupOf(x.ts); (groups[g] = groups[g] || []).push(x); });
    const row = (x) => { const last = x.msgs[x.msgs.length - 1], sn = last ? clean4say(last.t).slice(0, 60) : ''; return '<div class="lt-ci' + (x.id === c.id ? ' on' : '') + '"><button type="button" data-a="open" data-id="' + E(x.id) + '"><span class="ic">' + E(x.ic || MODES[modeOf(x)].ic) + '</span><span><b>' + E(x.title) + '</b><small>' + E(sn) + '</small></span>' + (x.pin ? '<i class="fa-solid fa-thumbtack pin"></i>' : '') + '</button><button type="button" class="mo" data-a="cmenu" data-id="' + E(x.id) + '" aria-label="Chat options"><i class="fa-solid fa-ellipsis"></i></button></div>'; };
    return '<div class="lt-sh"><button type="button" class="lt-new" data-a="new"><i class="fa-solid fa-pen-to-square"></i> New chat</button><label class="lt-q"><i class="fa-solid fa-magnifying-glass"></i><input class="lt-qi" placeholder="Search chats" value="' + E(QRY) + '" aria-label="Search chats"></label></div>' +
        '<div class="lt-list">' + (list.length ? order.filter((g) => groups[g]).map((g) => '<div class="lt-g">' + g + '</div>' + groups[g].map(row).join('')).join('') : '<div class="lt-empty">' + (q ? 'No chats match.' : 'Your chats are saved here, named by their topic.') + '</div>') + '</div>' +
        '<div class="lt-sf"><button type="button" data-a="saved"><i class="fa-solid fa-bookmark"></i> Saved</button><button type="button" data-a="settings"><i class="fa-solid fa-sliders"></i> Settings</button>' + (innerWidth >= 1000 ? '<button type="button" data-a="collapse" aria-label="Hide the list" style="flex:0 0 40px"><i class="fa-solid fa-angles-left"></i></button>' : '') + '</div>';
}
function sidePaint() {
    if (!root) return;
    const focus = D.activeElement && D.activeElement.classList.contains('lt-qi');
    const side = innerWidth >= 1000 && !root.classList.contains('col') ? $('#lt-side', root) : DRAWER ? $('#lt-drp', root) : null;
    if (!side) return; side.innerHTML = sideHtml();
    if (focus) { const i = $('.lt-qi', side); if (i) { i.focus(); try { i.setSelectionRange(i.value.length, i.value.length); } catch (e) { } } }
}
function drawer(on) {
    if (innerWidth >= 1000) { root.classList.remove('col'); try { localStorage.setItem('lt_col', ''); } catch (e) { } sidePaint(); return; }
    DRAWER = on; const d = $('#lt-dr', root); d.classList.toggle('on', on); if (on) { sidePaint(); try { history.pushState({ ltdr: 1 }, ''); } catch (e) { } }
}
function chatMenu(id) {
    const c = aiChats().find((x) => x.id === id); if (!c) return;
    sheet(sbh(E(c.title)) + '<div style="display:grid;gap:2px"><button type="button" class="lt-li" data-a="pin" data-id="' + E(id) + '"><i class="fa-solid fa-thumbtack"></i>' + (c.pin ? 'Unpin' : 'Pin to the top') + '</button><button type="button" class="lt-li" data-a="crename" data-id="' + E(id) + '"><i class="fa-solid fa-pen"></i>Rename</button><button type="button" class="lt-li" data-a="sharechat" data-id="' + E(id) + '"><i class="fa-solid fa-share-nodes"></i>Share</button><button type="button" class="lt-li" data-a="dlchat" data-id="' + E(id) + '"><i class="fa-solid fa-download"></i>Download<small>.md</small></button><button type="button" class="lt-li del" data-a="cdel" data-id="' + E(id) + '"><i class="fa-regular fa-trash-can"></i>Delete</button></div>');
}
function chatText(c) { return (c.ic ? c.ic + ' ' : '') + c.title + '\n' + new Date(c.ts).toLocaleString() + '\n\n' + c.msgs.map((m) => (m.r === 'u' ? 'You: ' : 'Luna: ') + String(m.t).replace(/\*\*/g, '') + (m.qz ? '\n' + m.qz.q.map((x, k) => (k + 1) + '. ' + x.q + '\n   ' + x.o.map((o, z) => 'ABCDE'[z] + ') ' + o).join('  ')).join('\n') : '')).join('\n\n'); }
async function copyText(t, ok) { try { await navigator.clipboard.writeText(t); toast(ok || 'Copied'); } catch (e) { const a = D.createElement('textarea'); a.value = t; D.body.appendChild(a); a.select(); try { D.execCommand('copy'); toast(ok || 'Copied'); } catch (er) { toast('Could not copy'); } a.remove(); } }
function share(title, t) { if (navigator.share) navigator.share({ title, text: t }).catch(() => { }); else copyText(t, 'Copied: paste it anywhere'); }
function newChat() { if (BUSY) return; docClose(); const c = cur(); if (!c.msgs.length) { const i = $('#ai-chat-input', root); if (i && matchMedia('(pointer:fine)').matches) i.focus(); return; } aiCurId = null; aiDraft = null; ATT = []; prevPaint(); render(); }
function openChat(id, i) {
    if (BUSY) return; const c = aiChats().find((x) => x.id === id); if (!c) return; docClose(); aiCurId = id; aiDraft = null; closeSheet(); if (DRAWER) drawer(false); render();
    if (i != null) setTimeout(() => { const d = $('.lt-m[data-i="' + i + '"]', root); if (d) { st.scrollTop = d.offsetTop - 10; d.classList.add('flash'); setTimeout(() => d.classList.remove('flash'), 1600); } }, 60);
}
function lightbox(i, k) {
    const m = cur().msgs[i], x = m && m.gal && m.gal[k]; if (!x) return; let el = $('.lt-lb', root); const n = m.gal.length;
    if (!el) { el = D.createElement('div'); el.className = 'lt-lb'; root.appendChild(el); }
    el.innerHTML = '<button type="button" class="lt-ib x" data-a="lbx" aria-label="Close"><i class="fa-solid fa-xmark"></i></button><img src="' + E(big(x.th)) + '" alt="' + E(x.t) + '" data-fb="' + E(x.th) + '" onerror="this.onerror=null;this.src=this.dataset.fb"><p><b>' + E(x.t) + '</b><br>' + E([x.by, x.src].filter(Boolean).join(' · ')) + (x.href ? ' · <a href="' + E(x.href) + '" target="_blank" rel="noopener">Source</a>' : '') + '</p>' +
        (n > 1 ? '<button type="button" class="lt-ib pv" data-a="lb" data-i="' + i + '" data-k="' + ((k + n - 1) % n) + '" aria-label="Previous"><i class="fa-solid fa-chevron-left"></i></button><button type="button" class="lt-ib nx" data-a="lb" data-i="' + i + '" data-k="' + ((k + 1) % n) + '" aria-label="Next"><i class="fa-solid fa-chevron-right"></i></button>' : '');
}

/* ---------- clicks ---------- */
function onClick(e) {
    const el = e.target.closest('[data-a]'); if (!el || !root.contains(el)) { if (!e.target.closest('.lt-plus')) plus(false); return; }
    const a = el.dataset.a, c = cur(), i = el.dataset.i != null ? +el.dataset.i : -1, m = i >= 0 ? c.msgs[i] : null;
    if (a !== 'plus' && a !== 'pick') plus(false);
    switch (a) {
        case 'back': leave(); break;
        case 'drawer': drawer(true); break;
        case 'drclose': drawer(false); break;
        case 'collapse': root.classList.add('col'); try { localStorage.setItem('lt_col', '1'); } catch (x) { } break;
        case 'new': if (DRAWER) drawer(false); newChat(); break;
        case 'lang': langSheet(); break;
        case 'setlang': aiSetLang(el.dataset.c); closeSheet(); paintTop(); if (!c.msgs.length) render(); break;
        case 'voice': voiceOpen(); break;
        case 'live': voiceOpen(el.dataset.k); break;
        case 'vclose': voiceClose(); break;
        case 'vend': voiceClose(true); break;
        case 'vmute': vMute(); break;
        case 'vskip': vSkip(); break;
        case 'vpart': vPart(+el.dataset.p); break;
        case 'vtap': voiceTap(); break;
        case 'rename': if (!c.saved) { toast('Send a message first, then you can rename the chat'); break; } { const n = prompt('Chat name', c.title); if (n != null) { c.title = aiTitleOf(n) || c.title; c.named = 1; save(); paintTop(); sidePaint(); } } break;
        case 'send': if (BUSY) { if (TYPE) { TYPE.stop = true; break; } if (AB) { STOPPED = true; try { AB.abort(); } catch (x) { } } } else send(); break;
        case 'mic': aiMic(); break;
        case 'plus': plus(); break;
        case 'pick': plus(false); $(el.dataset.w === 'cam' ? '#lt-cam' : el.dataset.w === 'doc' ? '#lt-doc' : '#lt-img', root).click(); break;
        case 'rmatt': ATT.splice(+el.dataset.k, 1); prevPaint(); break;
        case 'chip': useSug(CHIPS[+el.dataset.k][2]); break;
        case 'wmode': { const k = el.dataset.m; if (!MODES[k]) break; c.pm = k; setSet('pm', k); render(); if ((k === 'speaking' || k === 'talk') && !c.msgs.length) voiceOpen(k === 'talk' ? 'talk' : 'p1'); break; }
        case 'sug': useSug((MODES[modeOf(c)].sug[+el.dataset.k] || [])[3]); break;
        case 'daily': send('Today’s challenge: ' + DAILY[Math.floor(Date.now() / 864e5) % DAILY.length] + ' Guide me through it and correct my answer.'); break;
        case 'open': openChat(el.dataset.id, el.dataset.i != null ? +el.dataset.i : null); break;
        case 'cmenu': chatMenu(el.dataset.id); break;
        case 'pin': { const x = aiChats().find((y) => y.id === el.dataset.id); if (x) { x.pin = x.pin ? 0 : 1; save(); sidePaint(); } closeSheet(); break; }
        case 'crename': { const x = aiChats().find((y) => y.id === el.dataset.id); closeSheet(); if (!x) break; const n = prompt('Chat name', x.title); if (n != null) { x.title = aiTitleOf(n) || x.title; x.named = 1; save(); paintTop(); sidePaint(); } break; }
        case 'cdel': { const L = aiChats(), k = L.findIndex((y) => y.id === el.dataset.id); closeSheet(); if (k < 0 || !confirm('Delete “' + L[k].title + '”?')) break; const was = L[k].id === c.id; L.splice(k, 1); save(); if (was) { aiCurId = null; aiDraft = null; render(); } else sidePaint(); break; }
        case 'delall': closeSheet(); if (!confirm('Delete all chats? This cannot be undone.')) break; U().aiChats = []; save(); aiCurId = null; aiDraft = null; render(); break;
        case 'saved': if (DRAWER) drawer(false); savedSheet(); break;
        case 'settings': if (DRAWER) drawer(false); setSheet(); break;
        case 'set': { let v = el.dataset.v; if (el.dataset.k === 'read' || el.dataset.k === 'type') v = +v; setSet(el.dataset.k, v); { const sb = $('.lt-sb', root), y = sb ? sb.scrollTop : 0; setSheet(); const nb = $('.lt-sb', root); if (nb) nb.scrollTop = y; } paintTop(); if (el.dataset.k === 'read' && !v) try { speechSynthesis.cancel(); } catch (x) { } break; }
        case 'sharechat': { const x = el.dataset.id ? aiChats().find((y) => y.id === el.dataset.id) : c; closeSheet(); if (!x || !x.msgs.length) { toast('This chat is empty'); break; } share(x.title, chatText(x)); break; }
        case 'copychat': closeSheet(); if (!c.msgs.length) { toast('This chat is empty'); break; } copyText(chatText(c), 'Chat copied'); break;
        case 'shclose': closeSheet(); break;
        case 'shbg': if (e.target === el) closeSheet(); break;
        case 'say': if (m) say(i); break;
        case 'copy': if (m) copyText(String(m.t), m.r === 'u' ? 'Copied' : 'Answer copied'); break;
        case 'bm': if (m) { m.bm = m.bm ? 0 : 1; save(); paint(c, m, i); toast(m.bm ? '🔖 Saved: find it under Saved' : 'Removed from saved'); } break;
        case 'pics': if (m && !m.galq) { const q = (c.msgs[i - 1] || {}).t || ''; m.galq = ['…']; paint(c, m, i); askQueries(q, String(m.t).slice(0, 1500)).then((qs) => { if (!qs.length) qs = [String(q).replace(/[^\p{L}\p{N} ]/gu, ' ').trim().split(/\s+/).slice(0, 4).join(' ')].filter(Boolean); if (!qs.length) { m.galq = null; m.gal = []; repaint(c, m); return; } picsFor(c, m, qs); }); } break;
        case 'again': regen(); break;
        case 'ver': if (m && m.vs && !BUSY) { setVer(m, m.vi + (+el.dataset.d)); paint(c, m, i); } break;
        case 'fbup': if (m) { m.fb = m.fb === 1 ? 0 : 1; save(); paint(c, m, i); if (m.fb) toast('Thanks! 💛'); } break;
        case 'fbdown': if (m) { if (m.fb === -1) { m.fb = 0; save(); paint(c, m, i); break; } m.fb = -1; save(); paint(c, m, i); fbSheet(i); } break;
        case 'fbwhy': { closeSheet(); const f = FB[+el.dataset.k]; if (!f || !m) break; if (i === c.msgs.length - 1 && !BUSY) regen(f[2]); else toast('Thanks for telling Luna'); break; }
        case 'doc': docOpen(i); break;
        case 'dclose': docClose(); break;
        case 'dcopy': if (DOC) copyText(String(DOC.m.t), 'Document copied'); break;
        case 'ddl': if (DOC) download(fileName(docTitle(DOC.c, DOC.m), '.md'), '# ' + docTitle(DOC.c, DOC.m) + '\n\n' + String(DOC.m.t) + '\n'); break;
        case 'dprint': if (DOC) printDoc(docTitle(DOC.c, DOC.m), md(DOC.m.t)); break;
        case 'dlchat': { const x = el.dataset.id ? aiChats().find((y) => y.id === el.dataset.id) : c; closeSheet(); if (!x || !x.msgs.length) { toast('This chat is empty'); break; } download(fileName(x.title, '.md'), chatMd(x)); break; }
        case 'keys': keysSheet(); break;
        case 'edcancel': if (m) paint(c, m, i); break;
        case 'edsave': editSave(i); break;
        case 'retry': { if (BUSY) break; const last = c.msgs[c.msgs.length - 1]; if (last && last.r === 'u') answer(c, PIC_ASK.test(last.t)); break; }
        case 'next': { const last = c.msgs[c.msgs.length - 1], q = last && last.nx && last.nx[+el.dataset.k]; if (!q) break; if (last.fbq && +el.dataset.k === 0) { send(last.fbq); break; } if (last.fbq && +el.dataset.k === 1) { last.nx = null; save(); paint(c, last, c.msgs.length - 1); fillInput(''); break; } if (last.fbq && +el.dataset.k === 2) { voiceOpen(modeOf(c) === 'talk' ? 'talk' : 'p1'); break; } send(q); break; }
        case 'more': moreSheet(i); break;
        case 'ask': closeSheet(); send(el.dataset.t); break;
        case 'words': wordsSheet(i); break;
        case 'dict': closeSheet(); try { searchWord(el.dataset.w); } catch (x) { } break;
        case 'savewords': { const u = U(); u.savedWords = u.savedWords || []; const have = new Set(u.savedWords.map((x) => String(x).toLowerCase())); let n = 0; $$('.lt-wd input:checked:not(:disabled)', root).forEach((x) => { const w = x.dataset.w; if (w && !have.has(w.toLowerCase())) { u.savedWords.push(w); have.add(w.toLowerCase()); n++; } }); save(); closeSheet(); toast(n ? '★ ' + n + ' word' + (n > 1 ? 's' : '') + ' saved to My words' : 'No new words to save'); if (n) try { pfFeed('save', 'Saved ' + n + ' words from Luna Tutor'); } catch (x) { } const sc = D.getElementById('saved-words-count'); if (sc) sc.textContent = u.savedWords.length; break; }
        case 'sharemsg': closeSheet(); if (m) share('Luna Tutor', clean4say(m.t)); break;
        case 'edit': editOpen(i); break;
        case 'ccode': { const b = el.closest('.lt-code'); if (b) copyText($('code', b).textContent, 'Code copied'); break; }
        case 'lb': lightbox(i, +el.dataset.k); break;
        case 'lbx': { const l = $('.lt-lb', root); if (l) l.remove(); break; }
        case 'down': st.scrollTop = st.scrollHeight; break;
        case 'qpick': { if (!m || !m.qz) break; const q = m.qz, a2 = m.qa || (m.qa = []), j = Math.min(m.qi || 0, q.q.length - 1); if (a2[j] != null) break; a2[j] = +el.dataset.z; save(); paint(c, m, i); if (a2[j] === q.q[j].a) try { navigator.vibrate && navigator.vibrate(12); } catch (x) { } break; }
        case 'qnext': { if (!m || !m.qz) break; const a2 = m.qa || [], j = m.qi || 0; if (a2[j] == null) break; if (j + 1 >= m.qz.q.length) { m.qdone = 1; const ok = m.qz.q.filter((x, z) => a2[z] === x.a).length; if (ok === m.qz.q.length) try { triggerConfetti(); } catch (x) { } try { pfFeed('quiz', 'Luna quiz: ' + ok + '/' + m.qz.q.length); } catch (x) { } } else m.qi = j + 1; save(); paint(c, m, i); break; }
        case 'qretry': if (m) { m.qa = []; m.qi = 0; m.qdone = 0; save(); paint(c, m, i); } break;
        case 'qreview': if (m && m.qz) { const wrong = m.qz.q.map((x, j) => ({ x, p: (m.qa || [])[j] })).filter((y) => y.p !== y.x.a); send('Explain my quiz mistakes:\n' + wrong.map((y) => '• ' + y.x.q + ' — I chose “' + (y.x.o[y.p] || '?') + '”, the answer is “' + y.x.o[y.x.a] + '”').join('\n')); } break;
        case 'qmore': send('Give me a new 5-question quiz like the last one, a little harder.'); break;
    }
}

/* ---------- full screen, like a separate app ---------- */
function frame() {
    const full = visible() && !inCard();
    H.classList.toggle('lt-full', full);
    if (!visible()) { try { speechSynthesis.cancel(); } catch (e) { } if (VOICE.on) voiceClose(); }
    requestAnimationFrame(fit);
}
function fit() {
    if (!root) return; const vv = window.visualViewport;
    if (!H.classList.contains('lt-full') || !vv) { root.style.removeProperty('--lt-h'); root.style.removeProperty('--lt-top'); return; }
    root.style.setProperty('--lt-h', Math.round(vv.height) + 'px'); root.style.setProperty('--lt-top', Math.round(vv.offsetTop) + 'px');
    if (D.activeElement && D.activeElement.id === 'ai-chat-input' && st) st.scrollTop = st.scrollHeight;
}
if (window.visualViewport) { visualViewport.addEventListener('resize', fit); visualViewport.addEventListener('scroll', fit); }
function leave() { try { speechSynthesis.cancel(); } catch (e) { } try { navigateTo('dashboard'); } catch (e) { } }
addEventListener('popstate', () => { if (DRAWER && !(history.state && history.state.ltdr)) drawer(false); });
D.addEventListener('keydown', (e) => {
    if (!visible() || !root) return;
    if (e.key === 'Escape') {
        const lb = $('.lt-lb', root); if (lb) { lb.remove(); e.stopPropagation(); return; }
        if ($('.lt-sheet', root)) { closeSheet(); e.stopPropagation(); return; }
        if (VOICE.on) { voiceClose(); e.stopPropagation(); return; }
        if (DOC) { docClose(); e.stopPropagation(); return; }
        if (DRAWER) { drawer(false); e.stopPropagation(); return; }
        if (TYPE) { TYPE.stop = true; return; }
        if (BUSY && AB) { STOPPED = true; try { AB.abort(); } catch (x) { } }
        return;
    }
    const k = String(e.key || '').toLowerCase(), mod = e.ctrlKey || e.metaKey, typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '') || (e.target && e.target.isContentEditable);
    if (mod && e.shiftKey && k === 'o') { e.preventDefault(); newChat(); return; }
    if (mod && !e.shiftKey && k === 'k') { e.preventDefault(); if (innerWidth >= 1000) { root.classList.remove('col'); sidePaint(); } else drawer(true); setTimeout(() => { const q = $(innerWidth >= 1000 ? '#lt-side .lt-qi' : '#lt-drp .lt-qi', root); if (q) q.focus(); }, 30); return; }
    if (mod && e.shiftKey && k === 'c' && !typing) { const L = cur().msgs.filter((m) => m.r === 'a').pop(); if (L) { e.preventDefault(); copyText(String(L.t), 'Last answer copied'); } return; }
    if (k === '/' && !mod && !typing && !$('.lt-sheet', root)) { e.preventDefault(); const i = $('#ai-chat-input', root); if (i) i.focus(); }
}, true);

function build() {
    const sec = view(); if (!sec) return;
    Array.from(sec.children).forEach((c) => c.remove());
    sec.appendChild(shell());
    try { if (localStorage.getItem('lt_col')) root.classList.add('col'); } catch (e) { }
    root.addEventListener('click', onClick);
    D.addEventListener('click', (e) => { if (root && !root.contains(e.target)) plus(false); });
    const inp = $('#ai-chat-input', root);
    inp.addEventListener('input', grow);
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer:fine)').matches) { e.preventDefault(); send(); } });
    inp.addEventListener('paste', (e) => { const fs = Array.from((e.clipboardData || {}).items || []).filter((x) => x.kind === 'file').map((x) => x.getAsFile()).filter(Boolean); if (fs.length) { e.preventDefault(); pickFiles(fs); } });
    inp.addEventListener('focus', () => setTimeout(fit, 250));
    ['lt-img', 'lt-cam', 'lt-doc'].forEach((id) => { $('#' + id, root).addEventListener('change', function () { pickFiles(this.files); this.value = ''; }); });
    root.addEventListener('input', (e) => { if (e.target.classList.contains('lt-qi')) { QRY = e.target.value.trim(); sidePaint(); } if (e.target.classList.contains('lt-ta')) { clearTimeout(e.target._t); const t = e.target; t._t = setTimeout(() => { setSet(t.dataset.k, t.value.trim().slice(0, 600)); }, 400); } if (e.target.closest('.lt-ed')) { const t = e.target; t.style.height = 'auto'; t.style.height = Math.min(260, Math.max(70, t.scrollHeight)) + 'px'; } });
    root.addEventListener('change', (e) => { if (e.target.classList.contains('lt-ta')) { setSet(e.target.dataset.k, e.target.value.trim().slice(0, 600)); toast('Saved'); } });
    root.addEventListener('keydown', (e) => { const ed = e.target.closest && e.target.closest('.lt-ed'); if (!ed) return; const i = +ed.closest('.lt-m').dataset.i; if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); paint(cur(), cur().msgs[i], i); } else if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer:fine)').matches) { e.preventDefault(); editSave(i); } });
    ['dragenter', 'dragover'].forEach((n) => root.addEventListener(n, (e) => { if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files')) { e.preventDefault(); root.classList.add('drag'); } }));
    ['dragleave', 'drop'].forEach((n) => root.addEventListener(n, (e) => { if (n === 'dragleave' && root.contains(e.relatedTarget)) return; root.classList.remove('drag'); if (n === 'drop' && e.dataTransfer && e.dataTransfer.files.length) { e.preventDefault(); pickFiles(e.dataTransfer.files); } }));
    st.addEventListener('scroll', downBtn, { passive: true });
    addEventListener('online', paintTop); addEventListener('offline', paintTop);
    let rz = 0; addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { frame(); if (innerWidth >= 1000 && DRAWER) drawer(false); sidePaint(); }); });
    new MutationObserver(frame).observe(sec, { attributes: true, attributeFilter: ['class'] });
    render(); frame();
}

/* ---------- the rest of the app talks to the tutor through these ---------- */
window.sendChatMessage = (t) => send(typeof t === 'string' ? t : undefined);
window.aiEnter = function () { aiChats(); const c = cur(); if (c.msgs.length && !BUSY) { aiCurId = null; aiDraft = null; } render(); frame(); };
window.aiInit = function () { if (root) paintTop(); };
window.aiRender = render;
window.aiWelcome = render;
window.aiTitleBar = paintTop;
window.aiAdd = function (role, text, err) { if (err) errBox({ code: 'x' }); return null; };
window.aiPickImage = pick1;
window.aiPaste = function (e) { const fs = Array.from((e.clipboardData || {}).items || []).filter((x) => x.kind === 'file').map((x) => x.getAsFile()).filter(Boolean); if (fs.length) { e.preventDefault(); pickFiles(fs); } };
window.aiImgClear = function () { ATT = []; prevPaint(); };
window.aiHistOpen = () => drawer(true); window.aiHistClose = () => drawer(false); window.aiHistRender = sidePaint;
window.aiNewChat = newChat;
window.aiSetupOpen = () => toast('Luna is not reachable right now. Please try again in a minute.');
window.aiSetupClose = () => { };
window.aiStart = (k) => useSug((MODES.tutor.sug[k] || [])[3]);
window.LT = window.AX = { send, open: openChat, newChat, voice: voiceOpen, mode: (k) => { if (MODES[k]) { cur().pm = k; setSet('pm', k); render(); } }, _parse: parse, _md: md, _find: findPics, _read: readFile };
build();
})();
