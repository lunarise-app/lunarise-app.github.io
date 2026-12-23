/* rd-pf: visual redesign layer for the Hub, the Explore menu, Profile (drawer + sheet), the hub header and the bottom nav.
   CSS only: no behaviour, text or handlers change. Rules are scoped to those surfaces and carry an extra
   :not(#rp) so they outrank the older style layers without touching anything else. The sheet is skipped by the
   theme recolourer (data-th-skip); Light mode (html.lm / html.light) gets its own variants below. */
(function () {
    'use strict';
    var D = document;
    if (D.getElementById('rd-pf-css')) return;

    var R = 'html:not(#rp):not(#rq)', P = R + ' body';
    var LT = 'html:is(.lm,.light):not(#rp):not(#rq) body';
    var HUB = P + ' #view-dashboard', PRO = P + ' #view-profile', NAV = P + '>nav.n2-bot', EXP = P + ' #lr-learn';
    var HDR = P + '[data-view="dashboard"]>header', IB = P + '[data-view="dashboard"] #lr-ib';
    var DR = P + ' #pf-drawer', SH = P + ' #pf-sheet';
    var I = '!important';
    // a list of selectors under one scope: S(HUB, '.a', '.b') -> "HUB .a,HUB .b"
    function S(scope) { var o = []; for (var i = 1; i < arguments.length; i++) o.push(scope + ' ' + arguments[i]); return o.join(','); }
    function L(sel) { return sel.split(',').map(function (s) { return s.replace(P, LT); }).join(','); }

    var HEAD = "var(--ds-head,'Outfit','Plus Jakarta Sans',system-ui,sans-serif)";
    var card = 'background:var(--rp-card)' + I + ';border:1px solid var(--rp-bd)' + I + ';box-shadow:var(--rp-sh)' + I + ';border-radius:24px' + I + ';-webkit-backdrop-filter:none' + I + ';backdrop-filter:none' + I;
    var tile = 'background:var(--rp-tile)' + I + ';border:1px solid var(--rp-tbd)' + I + ';box-shadow:var(--rp-thi)' + I + ';border-radius:16px' + I;
    var press = 'transition-property:transform,background-color,border-color,box-shadow,color;transition-duration:.16s;transition-timing-function:cubic-bezier(.2,.8,.3,1);-webkit-tap-highlight-color:transparent';
    var btnPri = 'background:linear-gradient(135deg,#7c5cff,#a46cff 55%,#c084fc)' + I + ';color:#fff' + I + ';border:1px solid rgba(255,255,255,.14)' + I + ';box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 1px 2px rgba(20,10,60,.35),0 10px 24px -10px rgba(124,92,255,.85)' + I + ';text-shadow:none' + I;
    var btnSec = 'background:var(--rp-tile)' + I + ';color:var(--rp-t)' + I + ';border:1px solid var(--rp-tbd)' + I + ';box-shadow:var(--rp-thi)' + I + ';text-shadow:none' + I;
    var icTile = 'width:30px;height:30px;flex:none;display:inline-grid' + I + ';place-items:center;border-radius:10px;font-size:14px' + I + ';background:var(--rp-tile);box-shadow:inset 0 0 0 1px var(--rp-tbd),var(--rp-thi);margin:0' + I;
    var num = 'font-family:' + HEAD + I + ';font-variant-numeric:tabular-nums;letter-spacing:-.02em';

    var c = [];
    /* ---------- tokens ---------- */
    c.push(R + '{--rp-t:#f4f5fb;--rp-m:rgba(236,238,252,.64);--rp-d:rgba(236,238,252,.42);' +
        '--rp-card:linear-gradient(180deg,rgba(255,255,255,.075),rgba(255,255,255,.025) 46%,rgba(255,255,255,.015)),rgba(13,15,35,.72);' +
        '--rp-bd:rgba(255,255,255,.1);--rp-tile:rgba(255,255,255,.055);--rp-tbd:rgba(255,255,255,.085);--rp-thi:inset 0 1px 0 rgba(255,255,255,.06);' +
        '--rp-sh:inset 0 1px 0 rgba(255,255,255,.08),0 1px 2px rgba(0,0,0,.28),0 10px 24px -12px rgba(0,0,0,.55),0 30px 60px -30px rgba(0,0,0,.7);' +
        '--rp-bar:linear-gradient(180deg,rgba(255,255,255,.075),rgba(255,255,255,.02)),rgba(14,16,36,.9);--rp-ring:rgba(192,132,252,.9);--rp-acc:#a78bfa}');
    c.push('html:is(.lm,.light):not(#rp):not(#rq){--rp-t:#141627;--rp-m:rgba(20,22,39,.62);--rp-d:rgba(20,22,39,.42);' +
        '--rp-card:linear-gradient(180deg,rgba(255,255,255,.9),rgba(255,255,255,.74));' +
        '--rp-bd:rgba(20,22,39,.08);--rp-tile:rgba(20,22,39,.04);--rp-tbd:rgba(20,22,39,.07);--rp-thi:inset 0 1px 0 rgba(255,255,255,.7);' +
        '--rp-sh:inset 0 1px 0 rgba(255,255,255,.9),0 1px 2px rgba(20,22,39,.06),0 12px 28px -14px rgba(20,22,39,.2),0 30px 60px -36px rgba(40,30,110,.28);' +
        '--rp-bar:linear-gradient(180deg,rgba(255,255,255,.98),rgba(250,250,255,.95));--rp-ring:rgba(124,92,255,.85);--rp-acc:#6d4aff}');

    /* ---------- bottom navigation (every view) ---------- */
    c.push(NAV + '{background:var(--rp-bar)' + I + ';border:1px solid var(--rp-bd)' + I + ';border-radius:26px' + I + ';padding:6px' + I + ';gap:2px' + I +
        ';box-shadow:inset 0 1px 0 rgba(255,255,255,.1),0 2px 6px rgba(0,0,0,.28),0 20px 44px -14px rgba(0,0,0,.75)' + I + '}');
    c.push(NAV + ' button{min-height:54px' + I + ';padding:7px 2px 6px' + I + ';gap:5px' + I + ';justify-content:center;border-radius:20px' + I + ';color:var(--rp-m)' + I +
        ';font:650 10.5px/1 var(--ds-body,inherit)' + I + ';letter-spacing:.01em' + I + ';' + press + I + ';outline:none}');
    c.push(NAV + ' button>i{font-size:19px' + I + ';width:24px;height:22px;display:flex' + I + ';align-items:center;justify-content:center;line-height:1}');
    c.push(NAV + ' button:active{transform:scale(.94)' + I + '}');
    c.push(NAV + ' button:is(.n2-on,.on){color:#fff' + I + '}');
    c.push(NAV + ' button:is(.n2-on,.on)>i{color:#fff;filter:drop-shadow(0 2px 6px rgba(124,92,255,.6))}');
    c.push(NAV + ' button:focus:not(:focus-visible){box-shadow:none' + I + ';outline:none' + I + '}');
    c.push(NAV + ' button:focus-visible{outline:2px solid var(--rp-ring)' + I + ';outline-offset:-2px' + I + ';box-shadow:none' + I + '}');
    c.push(NAV + ' .lq-lens{border-radius:20px' + I + ';background:linear-gradient(180deg,rgba(146,116,255,.5),rgba(124,92,255,.3))' + I +
        ';box-shadow:inset 0 1px 0 rgba(255,255,255,.28),inset 0 0 0 1px rgba(192,132,252,.38),0 8px 20px -8px rgba(124,92,255,.8)' + I + '}');
    c.push(L(NAV) + '{box-shadow:inset 0 1px 0 #fff,0 2px 6px rgba(20,22,39,.08),0 18px 40px -16px rgba(30,24,90,.3)' + I + '}');
    c.push(L(NAV + ' .lq-lens') + '{background:linear-gradient(135deg,#7c5cff,#a46cff 60%,#c084fc)' + I + ';box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 8px 18px -8px rgba(124,92,255,.75)' + I + '}');
    c.push(L(NAV + ' button:is(.n2-on,.on)') + ',' + L(NAV + ' button:is(.n2-on,.on)>i') + '{color:#fff' + I + '}');

    /* ---------- hub header + install strip (phone) ---------- */
    c.push(HDR + '>div{min-height:60px;padding:9px 14px 9px 10px' + I + ';border-radius:22px' + I + ';background:var(--rp-bar)' + I + ';border:1px solid var(--rp-bd)' + I +
        ';box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 2px 6px rgba(0,0,0,.25),0 16px 36px -18px rgba(0,0,0,.7)' + I + '}');
    c.push(HDR + ' .lr-logo{width:40px' + I + ';height:40px' + I + ';flex:none;margin:0' + I + '}');
    c.push(HDR + ' #lr-brand{margin:0 0 0 12px' + I + ';padding:2px 6px' + I + '}');
    c.push(HDR + ' #lr-brand h1{font:750 20px/1.05 ' + HEAD + I + ';letter-spacing:-.02em' + I + ';color:var(--rp-t)' + I + ';gap:0' + I + '}');
    c.push(HDR + ' #lr-brand p{font:500 12px/1.3 var(--ds-body,inherit)' + I + ';color:var(--rp-m)' + I + ';margin-top:2px}');
    c.push(HDR + ' #lr-brand .hp-hint{font-size:12px;margin-left:7px;opacity:.55;color:var(--rp-acc)' + I + '}');
    c.push(L(HDR + ' #lr-brand .gradient-text') + '{background:linear-gradient(135deg,#6d4aff,#a855f7)' + I + ';-webkit-background-clip:text' + I + ';background-clip:text' + I + ';-webkit-text-fill-color:transparent' + I + '}');
    c.push(L(HDR + '>div') + '{box-shadow:inset 0 1px 0 #fff,0 1px 2px rgba(20,22,39,.06),0 14px 30px -18px rgba(30,24,90,.3)' + I + '}');
    c.push(IB + ' .ib-in{border-radius:22px' + I + ';background:var(--rp-bar)' + I + ';border:1px solid var(--rp-bd)' + I +
        ';box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 2px 6px rgba(0,0,0,.25),0 16px 36px -18px rgba(0,0,0,.7)' + I + ';gap:12px' + I + '}');
    c.push(IB + ' .ib-ic{width:40px' + I + ';height:40px' + I + ';border-radius:11px' + I + ';outline:1px solid rgba(255,255,255,.1);outline-offset:-1px}');
    c.push(IB + ' .ib-tx{color:var(--rp-t)' + I + '}' + IB + ' .ib-tx>*:first-child{font-weight:650' + I + ';letter-spacing:-.01em}' + IB + ' .ib-tx>*+*{color:var(--rp-m)' + I + '}');
    c.push(IB + ' .ib-go{min-height:40px;padding:0 16px' + I + ';border-radius:999px' + I + ';' + btnPri + ';' + press + '}');
    c.push(IB + ' .ib-go:active,' + IB + ' .ib-x:active{transform:scale(.96)}');
    c.push(IB + ' .ib-x{width:32px' + I + ';height:32px' + I + ';border-radius:50%' + I + ';color:var(--rp-m)' + I + ';background:var(--rp-tile)' + I + ';' + press + '}');
    c.push(L(IB + ' .ib-in') + '{box-shadow:inset 0 1px 0 #fff,0 1px 2px rgba(20,22,39,.06),0 14px 30px -18px rgba(30,24,90,.3)' + I + '}');

    /* ---------- hub: surfaces ---------- */
    c.push(S(HUB, '.hb-card', '#lc-card>.dl', '#lr-tools') + '{' + card + '}');
    c.push(S(HUB, '#lc-card') + '{background:none' + I + ';border:0' + I + ';box-shadow:none' + I + ';padding:0' + I + '}');
    c.push(S(HUB, '.lr-wod2>div:not(.hb-card)') + '{background:none' + I + ';border:0' + I + ';box-shadow:none' + I + ';padding:0' + I + '}');
    c.push(S(HUB, '.hb-card') + '{padding:20px' + I + '}');
    c.push(S(HUB, '#lr-tools .hb-card', '#lr-tools #st-card', '#lr-tools .mu-hubcard') + '{' + tile + ';border-radius:18px' + I + '}');
    c.push(S(HUB, '.hb-hero') + '{border-radius:28px' + I + ';padding:24px 22px 22px' + I + ';border:1px solid var(--rp-bd)' + I + ';box-shadow:var(--rp-sh)' + I +
        ';background:radial-gradient(120% 70% at 100% 0%,rgba(124,92,255,.22),transparent 60%),linear-gradient(180deg,rgba(14,16,40,.5),rgba(10,12,30,.28))' + I + '}');
    c.push(L(HUB + ' .hb-hero') + '{background:radial-gradient(120% 70% at 100% 0%,rgba(124,92,255,.14),transparent 60%),linear-gradient(180deg,rgba(255,255,255,.92),rgba(255,255,255,.8))' + I + '}');

    /* section headers */
    c.push(S(HUB, '.hb-h') + '{display:flex' + I + ';align-items:center' + I + ';gap:10px' + I + ';margin-bottom:14px;font:650 17px/1.25 ' + HEAD + I + ';letter-spacing:-.01em' + I + ';color:var(--rp-t)' + I + ';text-wrap:balance}');
    c.push(S(HUB, '.hb-h>i:first-child') + '{' + icTile + '}');
    c.push(S(HUB, '.hb-h small') + '{margin-left:auto' + I + ';font:650 12px/1 var(--ds-body,inherit)' + I + ';letter-spacing:.01em' + I + '}');

    /* hero */
    c.push(S(HUB, '.hb-date') + '{font:700 11.5px/1.2 var(--ds-body,inherit)' + I + ';letter-spacing:.16em' + I + ';color:rgba(196,181,253,.9)' + I + ';margin-bottom:10px}');
    c.push(S(HUB, '.hb-h1') + '{font-family:' + HEAD + I + ';letter-spacing:-.025em' + I + ';line-height:1.04' + I + ';text-wrap:balance}');
    c.push(S(HUB, '#hb-sub') + '{font-size:14.5px' + I + ';line-height:1.45' + I + ';color:var(--rp-m)' + I + ';text-wrap:pretty}');
    c.push(S(HUB, '.hb-chip') + '{min-height:30px;padding:5px 12px' + I + ';border-radius:999px' + I + ';gap:6px' + I + ';font:650 12.5px/1.2 var(--ds-body,inherit)' + I + ';color:var(--rp-t)' + I + ';' + btnSec + '}');
    c.push(S(HUB, '.hb-chip.ds-empty') + '{display:none' + I + '}');
    c.push(S(HUB, '#hb-goal-n', '#hb-xp', '#hb-xp-next') + '{' + num + '}');
    c.push(S(HUB, '.pf-xpbar') + '{height:8px' + I + ';border-radius:99px' + I + ';background:var(--rp-tile)' + I + ';box-shadow:inset 0 0 0 1px var(--rp-tbd)' + I + ';overflow:hidden}');
    c.push(S(HUB, '#hb-xpfill') + '{min-width:8px;border-radius:99px' + I + ';background:linear-gradient(90deg,#7c5cff,#c084fc)' + I + ';box-shadow:0 0 12px rgba(167,139,250,.6)}');
    c.push(S(HUB, '.hb-cta') + '{display:grid' + I + ';grid-template-columns:1fr 1fr;gap:10px' + I + ';margin-top:18px}');
    c.push(S(HUB, '.hb-cta>#hb-continue') + '{grid-column:1/-1}');
    c.push(S(HUB, '.hb-cta>.pf-btn') + '{width:100%;margin:0' + I + ';justify-content:center;padding:0 14px' + I + ';white-space:nowrap}');
    /* phone: the goal ring sits top-right, chips get the full width */
    c.push('@media (max-width:767.98px){' + S(HUB, '.hb-hero-in') + '{display:block' + I + ';position:relative}' +
        S(HUB, '.hb-hero-in>div:first-child') + '{width:auto' + I + ';max-width:none' + I + '}' +
        S(HUB, '.hb-hero-in .hb-date', '.hb-hero-in .hb-h1', '#hb-sub') + '{padding-right:104px}' +
        S(HUB, '.hb-hero-in>.hb-ring') + '{position:absolute' + I + ';top:0;right:0;width:96px' + I + ';height:96px' + I + ';margin:0' + I + '}' +
        S(HUB, '.hb-hero-in>.hb-ring>div') + '{width:100%' + I + ';height:100%' + I + '}' +
        S(HUB, '#hb-goal-n') + '{font-size:26px' + I + '}' +
        S(HUB, '.hb-hero .flex.flex-wrap.gap-2') + '{gap:8px' + I + ';margin-top:4px}}');

    /* buttons inside hub + profile */
    var BT = S(HUB, '.pf-btn') + ',' + S(PRO, '.pf-btn');
    c.push(BT + '{min-height:44px;border-radius:14px' + I + ';font:650 14px/1 var(--ds-body,inherit)' + I + ';gap:8px;' + btnSec + ';' + press + I + '}');
    c.push(S(HUB, '.pf-btn.primary') + ',' + S(PRO, '.pf-btn.primary') + ',' + S(SH, '.pf-btn.primary') + '{' + btnPri + '}');
    c.push(S(HUB, '.pf-btn:active') + ',' + S(PRO, '.pf-btn:active') + '{transform:scale(.96)' + I + '}');
    c.push(S(HUB, '.hb-cta>.pf-btn') + '{min-height:48px}');
    c.push(S(HUB, 'button:focus-visible', 'summary:focus-visible') + ',' + S(PRO, 'button:focus-visible') + ',' + S(DR, 'button:focus-visible') + ',' + S(EXP, 'button:focus-visible') +
        '{outline:2px solid var(--rp-ring)' + I + ';outline-offset:2px' + I + '}');

    /* Daily Luna */
    c.push(S(HUB, '#lc-card>.dl') + '{padding:20px' + I + ';border-radius:28px' + I + ';background:radial-gradient(90% 60% at 100% 0%,rgba(245,196,81,.1),transparent 60%),radial-gradient(90% 60% at 0% 100%,rgba(124,92,255,.22),transparent 65%),var(--rp-card)' + I + '}');
    c.push(S(HUB, '.dl-kick') + '{font:700 11.5px/1.2 var(--ds-body,inherit)' + I + ';letter-spacing:.14em' + I + ';text-transform:uppercase;color:#f5c451' + I + '}');
    c.push(S(HUB, '.dl-hx h2') + '{font:700 22px/1.15 ' + HEAD + I + ';letter-spacing:-.015em' + I + ';color:var(--rp-t)' + I + ';-webkit-text-fill-color:currentColor' + I + ';background:none' + I + ';text-wrap:balance}');
    c.push(S(HUB, '.dl-hello') + '{font-size:15px' + I + ';line-height:1.5' + I + ';color:var(--rp-m)' + I + ';text-wrap:pretty}');
    c.push(S(HUB, '.dl4-lang') + '{min-height:52px;padding:0 16px' + I + ';' + tile + ';border-radius:16px' + I + ';' + press + '}');
    c.push(S(HUB, '.dl4-lang:active', '.dl3-kpi>div:active') + '{transform:scale(.98)}');
    c.push(S(HUB, '.dl3-kpi') + '{gap:10px' + I + '}');
    c.push(S(HUB, '.dl3-kpi>div') + '{' + tile + ';padding:14px 12px' + I + '}');
    c.push(S(HUB, '.dl3-kpi b') + '{font:750 26px/1.1 ' + HEAD + I + ';font-variant-numeric:tabular-nums;letter-spacing:-.02em;color:var(--rp-t)}');
    c.push(S(HUB, '.dl3-kpi .k1 b') + '{color:#f5c451}');
    c.push(S(HUB, '.dl3-kpi b em') + '{font:600 13px/1 var(--ds-body,inherit);color:var(--rp-m);font-style:normal;margin-left:2px}');
    c.push(S(HUB, '.dl3-kpi small') + '{font:550 12.5px/1.3 var(--ds-body,inherit)' + I + ';color:var(--rp-m)' + I + ';margin-top:4px}');
    c.push(S(HUB, '.lab-go.dl-start') + '{min-height:56px;border-radius:16px' + I + ';background:linear-gradient(180deg,#f8d684,#efb648)' + I + ';color:#231705' + I +
        ';border:1px solid rgba(255,255,255,.35)' + I + ';box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 1px 2px rgba(60,40,0,.3),0 12px 28px -12px rgba(245,196,81,.7)' + I + ';text-shadow:none' + I + ';' + press + '}');
    c.push(S(HUB, '.lab-go.dl-start *') + '{color:inherit' + I + '}' + S(HUB, '.lab-go.dl-start small') + '{opacity:.72}');
    c.push(S(HUB, '.lab-go.dl-start:active') + '{transform:scale(.97)}');
    c.push(S(HUB, '.dl-hd .lab-ic') + '{width:44px' + I + ';height:44px' + I + ';border-radius:14px' + I + ';' + btnSec + ';' + press + '}');

    /* Word of the day, This week, Exam countdown */
    c.push(S(HUB, '#hb-wod-word') + '{font:750 40px/1.04 ' + HEAD + I + ';letter-spacing:-.03em' + I + ';color:var(--rp-t)' + I + '}');
    c.push(S(HUB, '#hb-wod-uz') + '{font:650 18px/1.3 var(--ds-body,inherit)' + I + ';color:#d8b4fe' + I + '}');
    c.push(L(HUB + ' #hb-wod-uz') + '{color:#6d28d9' + I + '}');
    c.push(S(HUB, '#hb-wod-ex') + '{color:var(--rp-m)' + I + ';text-wrap:pretty}');
    c.push(S(HUB, '.hb-wod button.w-12') + '{width:48px;height:48px;border-radius:16px' + I + ';' + btnSec + ';' + press + '}');
    c.push(S(HUB, '.hb-wod button.w-12:active') + '{transform:scale(.94)}');
    c.push(S(HUB, '.hb-days') + '{gap:6px}');
    c.push(S(HUB, '.hb-days>div') + '{font:650 11px/1 var(--ds-body,inherit);color:var(--rp-d);letter-spacing:.04em}');
    c.push(S(HUB, '.hb-days i') + '{border-width:1.5px' + I + ';border-color:var(--rp-tbd)' + I + ';background:var(--rp-tile)' + I + '}');
    c.push(S(HUB, '.hb-days .today') + '{color:#f5c451}' + S(HUB, '.hb-days .today i') + '{border-color:#f5c451' + I + ';box-shadow:0 0 0 4px rgba(245,196,81,.14),0 0 16px -2px rgba(245,196,81,.45)' + I + '}');
    c.push(S(HUB, '.hb-big') + '{' + num + ';font-weight:750' + I + ';color:var(--rp-t)}' + S(HUB, '.hb-big.empty') + '{color:var(--rp-d)' + I + '}');
    c.push(S(HUB, '#hb-exam-l') + '{color:var(--rp-d)' + I + ';letter-spacing:.12em' + I + '}');
    c.push(S(HUB, '#hb-exam-msg', '#hb-tip') + '{color:var(--rp-m)' + I + ';text-wrap:pretty;line-height:1.5' + I + '}');
    c.push(S(HUB, '.hb-exw') + '>*{border-radius:14px' + I + '}');
    c.push(S(HUB, '.hb-input') + '{border-radius:14px' + I + ';' + tile + ';border-radius:14px' + I + '}');

    /* Study tools */
    c.push(S(HUB, '#lr-tools') + '{overflow:hidden;padding:0' + I + '}');
    c.push(S(HUB, '#lr-tools>summary') + '{min-height:60px;display:flex' + I + ';align-items:center' + I + ';gap:12px' + I + ';padding:0 18px' + I + ';font:650 16px/1.2 ' + HEAD + I + ';letter-spacing:-.01em;color:var(--rp-t)' + I + ';border-radius:24px}');
    c.push(S(HUB, '#lr-tools>summary>i:first-child') + '{' + icTile + '}');
    c.push(S(HUB, '#lr-tools>summary small') + '{color:var(--rp-d)' + I + ';font:500 12.5px/1.3 var(--ds-body,inherit)' + I + '}');

    /* ---------- Explore menu ---------- */
    c.push(S(EXP, '.n2-bd') + '{background:rgba(4,5,14,.62)' + I + '}');
    c.push(S(EXP, '.n2-m') + '{border-radius:28px' + I + ';background:linear-gradient(180deg,rgba(255,255,255,.06),rgba(255,255,255,.012) 180px),rgba(13,15,34,.975)' + I + ';border:1px solid var(--rp-bd)' + I +
        ';box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 2px 8px rgba(0,0,0,.35),0 40px 90px -24px rgba(0,0,0,.85)' + I + '}');
    c.push(S(EXP, '.n2-top') + '{padding:18px 16px 12px' + I + ';gap:12px' + I + ';border-bottom:1px solid var(--rp-tbd)}');
    c.push(S(EXP, '.n2-ttl b') + '{font:750 24px/1.1 ' + HEAD + I + ';letter-spacing:-.02em' + I + ';color:var(--rp-t)' + I + '}');
    c.push(S(EXP, '.n2-ttl small') + '{color:var(--rp-m)' + I + ';font:500 13px/1.3 var(--ds-body,inherit)' + I + '}');
    c.push(S(EXP, '.n2-s') + '{min-height:46px;padding:0 14px' + I + ';gap:10px' + I + ';' + tile + ';border-radius:14px' + I + ';transition-property:box-shadow,border-color;transition-duration:.16s}');
    c.push(S(EXP, '.n2-s:focus-within') + '{border-color:rgba(167,139,250,.6)' + I + ';box-shadow:0 0 0 4px rgba(124,92,255,.18)' + I + '}');
    c.push(S(EXP, '.n2-s input') + '{font-size:15px' + I + ';color:var(--rp-t)' + I + '}' + S(EXP, '.n2-s i') + '{color:var(--rp-d)' + I + '}');
    c.push(S(EXP, '.n2-x') + '{width:40px' + I + ';height:40px' + I + ';border-radius:50%' + I + ';font-size:22px' + I + ';' + btnSec + ';' + press + '}');
    c.push(S(EXP, '.n2-x:active') + '{transform:scale(.92)}');
    c.push(S(EXP, '.n2-sc') + '{padding:4px 14px 16px' + I + '}');
    c.push(S(EXP, '.n2-gh') + '{padding:18px 4px 10px' + I + ';font:700 11.5px/1 var(--ds-body,inherit)' + I + ';letter-spacing:.12em' + I + ';color:var(--rp-d)' + I + '}');
    c.push(S(EXP, '.n2-gr') + '{display:grid' + I + ';gap:8px' + I + '}');
    c.push(S(EXP, '.n2-i') + '{margin:0' + I + ';min-height:68px' + I + ';padding:12px 14px' + I + ';gap:14px' + I + ';border-radius:18px' + I + ';border:1px solid var(--rp-tbd)' + I +
        ';background:radial-gradient(70% 140% at 100% 0%,color-mix(in srgb,var(--a,#7c5cff) 16%,transparent),transparent 70%),linear-gradient(180deg,rgba(255,255,255,.055),rgba(255,255,255,.025))' + I +
        ';box-shadow:var(--rp-thi)' + I + ';' + press + I + '}');
    c.push(S(EXP, '.n2-i:active') + '{transform:scale(.98)' + I + '}');
    c.push(S(EXP, '.n2-i .n2-wm') + '{opacity:.07' + I + '}');
    c.push(S(EXP, '.n2-ic') + '{width:44px' + I + ';height:44px' + I + ';border-radius:14px' + I + ';font-size:18px' + I + '}');
    c.push(S(EXP, '.n2-tx b') + '{font:650 15px/1.25 var(--ds-body,inherit)' + I + ';letter-spacing:-.005em;color:var(--rp-t)' + I + '}');
    c.push(S(EXP, '.n2-tx small') + '{font:500 12.5px/1.35 var(--ds-body,inherit)' + I + ';color:var(--rp-m)' + I + '}');
    c.push(L(EXP + ' .n2-m') + '{background:linear-gradient(180deg,#fff,rgba(255,255,255,.96)),#f5f5fb' + I + ';box-shadow:0 2px 8px rgba(20,22,39,.08),0 40px 90px -24px rgba(30,24,90,.35)' + I + '}');
    c.push(L(EXP + ' .n2-bd') + '{background:rgba(20,22,39,.32)' + I + '}');
    c.push(L(EXP + ' .n2-i') + '{background:radial-gradient(70% 140% at 100% 0%,color-mix(in srgb,var(--a,#7c5cff) 12%,transparent),transparent 70%),rgba(20,22,39,.03)' + I + '}');
    c.push('@media (min-width:768px){' + S(EXP, '.n2-gr') + '{grid-template-columns:repeat(2,minmax(0,1fr))' + I + '}}');
    c.push('html[data-dev=tablet]:not(#rp):not(#rq) body:has(#dv-rail) #lr-learn .n2-m{left:116px' + I + ';right:auto' + I + ';top:auto' + I + ';bottom:12px' + I + ';height:auto' + I + ';width:min(760px,calc(100vw - 132px))' + I + ';max-width:none' + I + ';max-height:calc(100vh - 24px)' + I + '}' +
        'html[data-dev=tablet]:not(#rp):not(#rq) body:has(#dv-rail) #lr-learn .n2-sc{flex:1 1 auto' + I + ';min-height:0' + I + ';max-height:none' + I + ';height:auto' + I + ';overflow-y:auto' + I + '}');

    /* ---------- Profile ---------- */
    c.push(S(PRO, '.pf-hero', '.p3-lv', '#xpw-prof', '.pf-card', '#p3-skills', '.pf-mini>div') + '{' + card + '}');
    c.push(S(PRO, '.pf-hero') + '{border-radius:28px' + I + ';background:radial-gradient(90% 55% at 50% 0%,rgba(124,92,255,.26),transparent 70%),var(--rp-card)' + I + '}');
    c.push(L(PRO + ' .pf-hero') + '{background:radial-gradient(90% 55% at 50% 0%,rgba(124,92,255,.16),transparent 70%),var(--rp-card)' + I + '}');
    c.push(S(PRO, '#xpw-prof') + '{background:radial-gradient(80% 70% at 0% 0%,rgba(245,196,81,.12),transparent 60%),var(--rp-card)' + I + '}');
    c.push(S(PRO, '.pf-hero .tracking-\\[\\.2em\\]') + '{color:var(--rp-d)' + I + ';letter-spacing:.16em' + I + '}');
    c.push(S(PRO, '.pf-menu-btn') + '{width:44px' + I + ';height:44px' + I + ';border-radius:14px' + I + ';' + btnSec + ';' + press + '}');
    c.push(S(PRO, '.pf-menu-btn:active', '.pf-plus:active') + '{transform:scale(.94)}');
    c.push(S(PRO, '#pf-name') + '{font:750 28px/1.15 ' + HEAD + I + ';letter-spacing:-.025em' + I + ';color:var(--rp-t)' + I + ';-webkit-text-fill-color:currentColor' + I + ';background:none' + I + '}');
    c.push(S(PRO, '#pf-name-edit', '#pf-bio-edit') + '{border-radius:10px' + I + ';' + btnSec + ';color:var(--rp-m)' + I + '}');
    c.push(S(PRO, '#pf-bio') + '{color:var(--rp-m)' + I + ';font-size:14px' + I + '}');
    c.push(S(PRO, '#pf-title', '#pf-target-badge', '#pf-plan-badge', '#pf-since') + '{display:inline-flex;align-items:center;min-height:28px;padding:0 10px' + I + ';border-radius:999px' + I + ';font:650 11.5px/1 var(--ds-body,inherit)' + I + ';letter-spacing:.01em}');
    c.push(S(PRO, '#pf-plan-badge', '#pf-since') + '{' + btnSec + ';color:var(--rp-m)' + I + '}');
    c.push(S(PRO, '#pf-target-badge:empty') + '{display:none' + I + '}');
    c.push(S(PRO, '#pf-xp-text', '#pf-xp-next') + '{' + num + ';color:var(--rp-m)' + I + '}');
    c.push(S(PRO, '.pf-xpbar') + '{height:8px' + I + ';border-radius:99px' + I + ';background:var(--rp-tile)' + I + ';box-shadow:inset 0 0 0 1px var(--rp-tbd)' + I + ';overflow:hidden}');
    c.push(S(PRO, '#pf-xpfill') + '{min-width:8px;border-radius:99px' + I + ';background:linear-gradient(90deg,#7c5cff,#c084fc)' + I + '}');
    /* stat tiles */
    c.push(S(PRO, '.pf-stat') + '{' + card + ';border-radius:22px' + I + ';padding:16px' + I + ';gap:2px' + I + ';align-items:flex-start' + I + ';min-height:0' + I + '}');
    c.push(S(PRO, '.pf-stat .ic') + '{order:-2;width:34px;height:34px;display:grid' + I + ';place-items:center;border-radius:11px;font-size:17px' + I + ';line-height:1;background:var(--rp-tile);box-shadow:inset 0 0 0 1px var(--rp-tbd);margin-bottom:10px' + I + '}');
    c.push(S(PRO, '.pf-stat b') + '{order:-1' + I + ';font:750 30px/1.05 ' + HEAD + I + ';font-variant-numeric:tabular-nums;letter-spacing:-.025em' + I + ';margin:0' + I + '}');
    c.push(S(PRO, '.pf-stat>span:not(.ic)') + '{font:600 13px/1.3 var(--ds-body,inherit)' + I + ';text-transform:none' + I + ';letter-spacing:0' + I + ';color:var(--rp-m)' + I + ';text-wrap:balance;margin-top:4px}');
    c.push(S(PRO, '.pf-stat:active') + '{transform:scale(.98)}');
    /* level, coach, XP, saved words */
    c.push(S(PRO, '.p3-kick') + '{font:700 11.5px/1.2 var(--ds-body,inherit)' + I + ';letter-spacing:.14em' + I + ';text-transform:uppercase' + I + ';color:var(--rp-acc)' + I + '}');
    c.push(S(PRO, '.p3-lvt', '#xpw-prof .xp-cta p', '#xpw-prof .xp-head p') + '{color:var(--rp-m)' + I + ';line-height:1.5' + I + ';text-wrap:pretty}');
    c.push(S(PRO, '.p3-btn') + '{min-height:46px;border-radius:14px' + I + ';' + btnPri + ';' + press + '}');
    c.push(S(PRO, '.p3-coach') + '{' + tile + ';min-height:64px;' + press + '}');
    c.push(S(PRO, '.p3-btn:active', '.p3-coach:active', '.xp-btn:active', '.pf-opt:active') + '{transform:scale(.97)}');
    c.push(S(PRO, '#xpw-prof h3', '.pf-h') + '{font-family:' + HEAD + I + ';letter-spacing:-.015em' + I + ';color:var(--rp-t)' + I + ';text-wrap:balance}');
    c.push(S(PRO, '.pf-h') + '{font-size:17px' + I + ';font-weight:650' + I + ';display:flex;align-items:center;gap:10px' + I + '}');
    c.push(S(PRO, '.pf-h>i:first-child') + '{' + icTile + '}');
    c.push(S(PRO, '.xp-gem') + '{border-radius:16px' + I + '}');
    c.push(S(PRO, '.xp-btn') + '{min-height:50px;border-radius:16px' + I + ';' + btnPri + ';' + press + '}');
    c.push(S(PRO, '.pf-opt') + '{min-height:36px;padding:0 14px' + I + ';border-radius:999px' + I + ';font:650 13px/1 var(--ds-body,inherit)' + I + ';' + btnSec + ';color:var(--rp-m)' + I + ';' + press + '}');
    c.push(S(PRO, '.pf-opt.on') + '{' + btnPri + '}');
    c.push(S(PRO, '#pf-search') + '{min-height:44px;border-radius:14px' + I + ';' + tile + ';border-radius:14px' + I + ';color:var(--rp-t)' + I + ';font-size:15px' + I + '}');
    c.push(S(PRO, '#pf-search:focus') + '{border-color:rgba(167,139,250,.6)' + I + ';box-shadow:0 0 0 4px rgba(124,92,255,.18)' + I + '}');
    c.push(S(PRO, '.pf-mini>div b', '.p3-skl b') + '{' + num + '}');
    c.push(S(PRO, '.p3-mc') + '{box-shadow:inset 0 1px 0 rgba(255,255,255,.5),0 2px 4px rgba(60,40,0,.25),0 24px 48px -20px rgba(120,80,0,.55)' + I + '}');

    /* ---------- profile drawer + sheet ---------- */
    c.push(P + ' .pf-drawer#pf-drawer{background:radial-gradient(90% 40% at 100% 0%,rgba(124,92,255,.2),transparent 65%),linear-gradient(180deg,rgba(255,255,255,.04),transparent 240px),#0d0f23' + I +
        ';border-left:1px solid var(--rp-bd)' + I + ';border-radius:28px 0 0 28px' + I + ';box-shadow:-1px 0 0 rgba(255,255,255,.04),-30px 0 70px -10px rgba(0,0,0,.75)' + I + '}');
    c.push(L(P + ' .pf-drawer#pf-drawer') + '{background:radial-gradient(90% 40% at 100% 0%,rgba(124,92,255,.1),transparent 65%),#f7f7fb' + I + ';box-shadow:-30px 0 70px -20px rgba(30,24,90,.35)' + I + '}');
    c.push(S(DR, '.pf-dhead') + '{padding:calc(16px + env(safe-area-inset-top,0px)) 16px 14px 20px' + I + ';border-bottom:1px solid var(--rp-tbd)' + I + '}');
    c.push(S(DR, '#pf-dtitle') + '{font:750 22px/1.15 ' + HEAD + I + ';letter-spacing:-.02em' + I + ';color:var(--rp-t)' + I + '}');
    c.push(S(DR, '.pf-dbtn') + '{width:40px' + I + ';height:40px' + I + ';border-radius:50%' + I + ';' + btnSec + ';' + press + '}');
    c.push(S(DR, '.pf-dbtn:active', '.pf-mi:active') + '{transform:scale(.97)' + I + '}');
    c.push(S(DR, '.pf-dbody') + '{padding:14px 16px calc(20px + env(safe-area-inset-bottom,0px))' + I + '}');
    c.push(S(DR, '#pf-dmenu') + '{gap:8px' + I + '}');
    c.push(S(DR, '#pf-dmenu>.pf-duser') + '{' + card + ';border-radius:20px' + I + ';padding:12px 14px' + I + ';gap:12px' + I + ';margin-bottom:6px' + I + '}');
    c.push(S(DR, '#pf-dname') + '{font:700 16px/1.2 ' + HEAD + I + ';color:var(--rp-t)' + I + '}' + S(DR, '#pf-dsub') + '{color:var(--rp-m)' + I + ';font-size:12.5px' + I + '}');
    c.push(S(DR, '#pf-dmenu>.pf-mi:not(#pf-dpro)') + '{min-height:62px' + I + ';padding:10px 14px 10px 12px' + I + ';gap:14px' + I + ';border-radius:18px' + I + ';border:1px solid var(--rp-tbd)' + I +
        ';background:linear-gradient(90deg,color-mix(in srgb,var(--t,#818cf8) 12%,transparent),transparent 45%),var(--rp-tile)' + I + ';box-shadow:var(--rp-thi)' + I + ';' + press + I + '}');
    c.push(S(DR, '#pf-dmenu>.pf-mi:not(#pf-dpro)::before', '#pf-dmenu>.pf-mi:not(#pf-dpro)::after', '#pf-dmenu>.pf-duser::before', '#pf-dmenu>.pf-duser::after') + '{opacity:0' + I + '}');
    c.push(S(DR, '.pf-mi-t b') + '{font:650 15px/1.25 var(--ds-body,inherit)' + I + ';color:var(--rp-t)' + I + '}');
    c.push(S(DR, '.pf-mi-t small') + '{font:500 12.5px/1.35 var(--ds-body,inherit)' + I + ';color:var(--rp-m)' + I + '}');
    c.push(S(DR, '.pf-mi-go') + '{color:var(--rp-d)' + I + ';font-size:12px' + I + '}');
    c.push(S(DR, '#pf-dmenu>.pf-mi[onclick*="SignOut"]', '#pf-dmenu>.pf-mi[onclick*="signOut"]') + '{background:rgba(248,113,113,.06)' + I + ';border-color:rgba(248,113,113,.28)' + I + ';justify-content:center' + I + '}');
    c.push(S(DR, '#pf-dmenu>.pf-mi[onclick*="SignOut"] b', '#pf-dmenu>.pf-mi[onclick*="signOut"] b') + '{color:#f87171' + I + '}');
    c.push(SH + ' .pf-sheet{background:linear-gradient(180deg,rgba(255,255,255,.06),transparent 160px),#0f1127' + I + ';border:1px solid var(--rp-bd)' + I + ';border-bottom:0' + I + ';border-radius:28px 28px 0 0' + I +
        ';box-shadow:inset 0 1px 0 rgba(255,255,255,.1),0 -24px 60px -20px rgba(0,0,0,.75)' + I + '}');
    c.push(L(SH + ' .pf-sheet') + '{background:#f7f7fb' + I + ';box-shadow:inset 0 1px 0 #fff,0 -24px 60px -24px rgba(30,24,90,.35)' + I + '}');

    /* ---------- tablet / wide ---------- */
    c.push('@media (min-width:768px){' + P + ' #view-dashboard,' + P + ' #view-profile{max-width:1100px;margin-left:auto' + I + ';margin-right:auto' + I + '}' +
        S(HUB, '.hb-hero') + '{padding:28px' + I + '}' + S(HUB, '.hb-cta') + '{display:flex' + I + ';flex-wrap:wrap}' + S(HUB, '.hb-cta>.pf-btn') + '{width:auto}}');

    /* ---------- reduced motion ---------- */
    c.push('@media (prefers-reduced-motion:reduce){' + S(P, '#view-dashboard *', '#view-profile *', '#lr-learn *', '#pf-drawer *', '>nav *') + '{transition-duration:0s' + I + '}}');

    var st = D.createElement('style');
    st.id = 'rd-pf-css';
    st.setAttribute('data-th-skip', '');
    st.textContent = c.join('\n');
    (D.body || D.head || D.documentElement).appendChild(st);

    /* the Light contrast guard measures before this layer exists and can paint gradient names flat white:
       these few headings are coloured here, so the guard leaves them alone */
    function unguard() {
        var q = D.querySelectorAll('body>header #lr-brand .gradient-text,#hb-name,#pf-name');
        for (var i = 0; i < q.length; i++) {
            var e = q[i]; if (!e.hasAttribute('data-no-guard')) e.setAttribute('data-no-guard', '');
            if (e.style.webkitTextFillColor) { e.style.removeProperty('-webkit-text-fill-color'); e.style.removeProperty('background-image'); }
        }
    }
    unguard(); setTimeout(unguard, 1500); setTimeout(unguard, 5000);
    D.addEventListener('visibilitychange', unguard);
})();
