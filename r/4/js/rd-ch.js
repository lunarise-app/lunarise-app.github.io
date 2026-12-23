/* rd-ch: Chess view redesign layer (styles only; behaviour, handlers and board input untouched).
   Scope: #view-chess and the four chess modals (#ch-setup, #ch-online, #ch-promo, #ch-result).
   Light mode = html.lm (set by the theme engine) and html.light. data-th-skip keeps the recolour engine off this sheet. */
(function () {
    'use strict';
    if (document.getElementById('rd-ch-css')) return;
    var V = '#view-chess', M = ':is(#ch-setup,#ch-online,#ch-promo,#ch-result)', L = ':is(html.lm,html.light)';
    var css = [
        /* ---------- tokens ---------- */
        V + ',' + M + '{--rc-tx:#f4f5fb;--rc-mu:rgba(244,245,251,.62);--rc-gl:rgba(255,255,255,.06);--rc-gl2:rgba(255,255,255,.09);--rc-ln:rgba(255,255,255,.1);--rc-hi:inset 0 1px 0 rgba(255,255,255,.08);--rc-acc:#7c5cff;--rc-acc2:#c084fc;--rc-gold:#f5c451;--rc-ok:#34d399;--rc-bad:#f87171;--rc-sh:0 1px 2px rgba(0,0,0,.25),0 10px 28px -14px rgba(0,0,0,.6)}',
        L + ' ' + V + ',' + L + ' ' + M + '{--rc-tx:#141627;--rc-mu:rgba(20,22,39,.6);--rc-gl:rgba(255,255,255,.78);--rc-gl2:rgba(255,255,255,.92);--rc-ln:rgba(20,22,39,.08);--rc-hi:inset 0 1px 0 rgba(255,255,255,.9);--rc-sh:0 1px 2px rgba(20,22,39,.06),0 12px 28px -16px rgba(20,22,39,.25)}',
        V + '{-webkit-font-smoothing:antialiased;padding-bottom:24px}',

        /* ---------- header ---------- */
        V + ' .ch-head{padding:14px 16px;border-radius:22px;background:var(--rc-gl);border:1px solid var(--rc-ln);box-shadow:var(--rc-hi),var(--rc-sh);gap:10px 12px}',
        V + ' .ch-head{flex-wrap:nowrap!important;align-items:flex-start!important}' + V + ' .ch-head>div:first-child{min-width:0;flex:1 1 0}' + V + ' .ch-badge{flex:none;margin-top:6px}',
        V + ' .ch-head h2{font-size:22px!important;line-height:1.15;font-weight:750!important;letter-spacing:-.02em;color:var(--rc-tx)!important;gap:12px!important;text-wrap:balance}',
        V + ' .ch-head h2>i{flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;font-size:18px;color:#fff!important;background:linear-gradient(135deg,var(--rc-acc),var(--rc-acc2));box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 6px 16px -6px rgba(124,92,255,.8)}',
        V + ' .ch-head p{font-size:13px!important;line-height:1.45;color:var(--rc-mu)!important;margin:6px 0 0 52px!important;text-wrap:pretty}',
        V + ' .ch-badge{display:inline-flex;align-items:center;gap:7px;padding:7px 12px;border-radius:999px;font-size:12px;font-weight:650;letter-spacing:.01em;color:var(--rc-tx);background:var(--rc-gl2);border:1px solid var(--rc-ln);box-shadow:var(--rc-hi)}',
        V + ' .ch-badge::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--rc-ok);box-shadow:0 0 0 3px rgba(52,211,153,.18)}',
        '@media (max-width:480px){' + V + ' .ch-head{padding:10px 12px;border-radius:20px;align-items:center!important}' + V + ' .ch-head h2{font-size:20px!important;gap:10px!important}' + V + ' .ch-head h2>i{width:36px;height:36px;font-size:16px}' + V + ' .ch-head p{display:none}' + V + ' .ch-badge{margin-top:0;padding:6px 10px;font-size:11px}}',

        /* ---------- layout ---------- */
        V + ' .ch-layout{gap:16px}',
        V + ' .ch-main{gap:10px}',
        '@media (min-width:768px){' + V + ' .ch-layout{grid-template-columns:minmax(0,1.5fr) minmax(280px,1fr);align-items:start;max-width:1100px;margin-left:auto;margin-right:auto}' + V + ' .ch-side{position:sticky;top:84px}}',
        'html[data-dev=tablet] ' + V + ' .ch-layout{grid-template-columns:minmax(0,1.5fr) minmax(280px,1fr);align-items:start}',

        /* ---------- player bars + clocks ---------- */
        V + ' .ch-player{gap:10px;padding:8px 8px 8px 8px;border-radius:18px;background:var(--rc-gl)!important;border:1px solid var(--rc-ln)!important;box-shadow:var(--rc-hi),var(--rc-sh);transition-property:border-color,box-shadow;transition-duration:.2s;transition-timing-function:ease-out}',
        V + ' .ch-player:has(.ch-clock.run){border-color:rgba(167,139,250,.5)!important;box-shadow:var(--rc-hi),0 0 0 3px rgba(124,92,255,.14),var(--rc-sh)}',
        V + ' .ch-pl .av{width:40px;height:40px;border-radius:12px;outline:1px solid rgba(255,255,255,.12);outline-offset:-1px;background:linear-gradient(135deg,var(--rc-acc),var(--rc-acc2));box-shadow:inset 0 1px 0 rgba(255,255,255,.25)}',
        V + ' .ch-pl b{font-size:15px;font-weight:650;color:var(--rc-tx);letter-spacing:-.01em}',
        V + ' .ch-pl small{font-size:12px;font-weight:500;color:var(--rc-mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        V + ' .ch-pl>div{min-width:0}',
        V + ' .ch-cap{font-size:14px;color:var(--rc-mu);min-width:0;flex:0 1 auto;max-width:42%;overflow:hidden;white-space:nowrap;text-align:right;direction:rtl}' + V + ' .ch-cap>*{direction:ltr}' + V + ' .ch-pl{min-width:96px}',
        V + ' .ch-cap em{font-size:11px;font-weight:700;color:var(--rc-ok);font-variant-numeric:tabular-nums;padding:1px 6px;border-radius:999px;background:rgba(52,211,153,.14)}',
        V + ' .ch-clock{font-family:Outfit,"Plus Jakarta Sans",system-ui,sans-serif;font-variant-numeric:tabular-nums;font-size:19px;font-weight:700;letter-spacing:.01em;min-width:84px;padding:8px 12px;border-radius:12px;color:var(--rc-tx);background:rgba(0,0,0,.32);box-shadow:inset 0 1px 2px rgba(0,0,0,.35),0 1px 0 rgba(255,255,255,.06);transition-property:background-color,color,box-shadow;transition-duration:.2s}',
        V + ' .ch-clock.run{color:#fff;background:linear-gradient(135deg,var(--rc-acc),#a78bfa);box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 6px 18px -6px rgba(124,92,255,.8)}',
        V + ' .ch-clock.low{color:#fecaca;background:rgba(248,113,113,.18)}',
        V + ' .ch-clock.run.low{color:#fff;background:linear-gradient(135deg,#ef4444,var(--rc-bad));box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 6px 18px -6px rgba(239,68,68,.8)}',
        L + ' ' + V + ' .ch-clock:not(.run){background:rgba(20,22,39,.06);box-shadow:inset 0 1px 2px rgba(20,22,39,.08)}',
        L + ' ' + V + ' .ch-clock.low:not(.run){color:#b91c1c;background:rgba(248,113,113,.14)}',

        /* ---------- board: wooden frame with bevel, soft shadow ---------- */
        V + ' .ch-boardwrap{align-items:stretch}',
        V + ' .ch-boardbox{--rdF:10px;isolation:isolate}',
        V + ' .ch-boardbox.cz::before{content:"";position:absolute;z-index:-1;inset:calc(var(--rdF) * -1);border-radius:calc(var(--rdF) + 3px);pointer-events:none;' +
            'background:linear-gradient(160deg,rgba(255,255,255,.16),rgba(255,255,255,0) 35%,rgba(0,0,0,.25)),repeating-linear-gradient(90deg,rgba(255,255,255,.025) 0 2px,rgba(0,0,0,.04) 2px 5px),var(--cz-frame,#3a2416);' +
            'box-shadow:inset 0 1px 0 rgba(255,255,255,.22),inset 0 -1px 0 rgba(0,0,0,.45),inset 0 0 0 1px color-mix(in srgb,var(--cz-fr2,#6b4429) 70%,transparent),0 0 0 1px rgba(0,0,0,.35),0 2px 4px rgba(0,0,0,.25),0 18px 36px -12px rgba(0,0,0,.6),0 40px 70px -30px rgba(0,0,0,.55)}',
        V + ' .ch-boardbox.cz .ch-board{border-radius:3px!important;box-shadow:0 0 0 1px rgba(0,0,0,.45),0 0 0 2px rgba(255,255,255,.07),inset 0 0 0 1px rgba(0,0,0,.15)!important}',
        V + ' .ch-boardbox.c3::before{display:none}',
        /* coordinates: crisp and legible */
        V + ' .ch-boardbox.cz .ch-sq .rk,' + V + ' .ch-boardbox.cz .ch-sq .fl{font:700 clamp(9px,1.9vw,11px)/1 Outfit,system-ui,sans-serif;opacity:.92;font-variant-numeric:tabular-nums}',
        V + ' .ch-boardbox.cz .ch-sq .rk{top:3px;left:4px}' + V + ' .ch-boardbox.cz .ch-sq .fl{bottom:3px;right:4px}',
        /* highlights */
        V + ' .ch-boardbox.cz .ch-sq.last::before{background:rgba(255,206,72,.45);box-shadow:inset 0 0 0 1px rgba(255,220,120,.35)}',
        V + ' .ch-boardbox.cz .ch-sq.sel::before{background:rgba(96,170,80,.6);box-shadow:inset 0 0 0 2px rgba(190,240,160,.45)}',
        V + ' .ch-boardbox.cz .ch-sq.tdot::after{width:28%;height:28%;background:rgba(18,24,16,.3);box-shadow:0 1px 0 rgba(255,255,255,.12)}',
        V + ' .ch-boardbox.cz .ch-sq.tcap::after{background:radial-gradient(transparent 0 66%,rgba(18,24,16,.34) 68%)}',
        V + ' .ch-boardbox.cz .ch-sq.chk::before{background:radial-gradient(circle,rgba(255,60,60,1) 0,rgba(231,20,20,.65) 32%,rgba(169,0,0,0) 74%);animation:rdChk 1.6s ease-in-out infinite}',
        '@keyframes rdChk{50%{opacity:.75}}',
        V + ' .cz-pcs{filter:drop-shadow(0 1px 0 rgba(0,0,0,.18)) drop-shadow(0 3px 3px rgba(0,0,0,.32))}',
        /* eval bar */
        V + ' .ch-eval{width:12px;border-radius:999px;background:#1d1f2c;border:1px solid rgba(255,255,255,.1);box-shadow:inset 0 1px 3px rgba(0,0,0,.5)}',
        V + ' .ch-eval i{background:linear-gradient(180deg,#fff,#e5e2d8)}',
        V + ' .ch-eval b{font:700 9px Outfit,system-ui,sans-serif;font-variant-numeric:tabular-nums}',
        /* thinking pill */
        V + ' .ch-think{bottom:-14px;padding:8px 14px;background:rgba(20,22,40,.92);border:1px solid rgba(255,255,255,.12);box-shadow:var(--rc-sh);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}',
        V + ' .ch-think span{width:7px;height:7px;background:linear-gradient(135deg,var(--rc-acc),var(--rc-acc2))}',
        '@media (prefers-reduced-motion:reduce){' + V + ' .ch-think span,' + V + ' .ch-boardbox.cz .ch-sq.chk::before{animation:none}}',
        /* phones: room for the frame, squares stay >= 40px */
        '@media (max-width:480px) and (min-width:360px){' + V + ' .ch-boardwrap{margin-left:-8px!important;margin-right:-8px!important;gap:12px!important}' + V + ' .ch-boardbox{--rdF:6px;margin-right:6px!important}' + V + ' .ch-eval{width:7px}}',
        '@media (max-width:359px){' + V + ' .ch-boardbox{--rdF:0px}' + V + ' .ch-boardbox.cz::before{inset:0;border-radius:0;background:none;box-shadow:0 18px 30px -14px rgba(0,0,0,.6)}' + V + ' .ch-boardbox.cz .ch-board{border-radius:0!important}}',

        /* ---------- controls: two primary actions + a tidy tool grid ---------- */
        V + ' .ch-controls{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;margin-top:4px}',
        V + ' .ch-controls>.pf-btn{grid-column:span 2;flex-direction:column;gap:5px;min-height:58px;padding:8px 4px;border-radius:16px!important;font-size:12px;font-weight:600;line-height:1.15;text-align:center;color:var(--rc-tx);background:var(--rc-gl)!important;border:1px solid var(--rc-ln)!important;box-shadow:var(--rc-hi),0 1px 2px rgba(0,0,0,.2)!important;transform:none;transition-property:transform,background-color,border-color,box-shadow!important;transition-duration:.15s!important;transition-timing-function:ease-out!important;-webkit-tap-highlight-color:transparent}',
        V + ' .ch-controls>.pf-btn i{font-size:16px;opacity:.9}',
        V + ' .ch-controls>.pf-btn:hover{background:var(--rc-gl2)!important;border-color:rgba(255,255,255,.18)!important;transform:none}',
        V + ' .ch-controls>.pf-btn:active{transform:scale(.96)}',
        V + ' .ch-controls>.pf-btn:nth-child(-n+2){grid-column:span 3;flex-direction:row;gap:8px;min-height:50px;font-size:14px;font-weight:650}',
        V + ' .ch-controls>.pf-btn.primary{color:#fff;background:linear-gradient(135deg,var(--rc-acc),var(--rc-acc2))!important;border-color:transparent!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 8px 22px -8px rgba(124,92,255,.75)!important}',
        V + ' .ch-controls>.pf-btn:nth-child(2){color:var(--rc-tx)!important}',
        V + ' .ch-controls>.pf-btn:nth-child(2) i{color:var(--rc-ok)}',
        V + ' .ch-controls>.pf-btn[onclick^="chRushOpen"] i{color:var(--rc-gold)}',
        V + ' .ch-controls>.pf-btn[onclick^="chHint"] i{color:var(--rc-gold)}',
        V + ' .ch-controls>.pf-btn.danger{color:#fca5a5!important;background:rgba(248,113,113,.08)!important;border-color:rgba(248,113,113,.25)!important}',
        V + ' .ch-controls>.pf-btn.on{border-color:rgba(167,139,250,.6)!important;background:rgba(124,92,255,.16)!important}',
        V + ' .ch-controls>.pf-btn:focus-visible,' + V + ' button:focus-visible,' + M + ' button:focus-visible,' + M + ' input:focus-visible{outline:2px solid #a78bfa;outline-offset:2px}',
        V + ' .ch-controls:has(#ch-3d[aria-hidden="true"])>.pf-btn.danger{grid-column:span 4}' + V + ' .ch-controls>.cz-pick{grid-column:1/-1;border-radius:16px;background:var(--rc-gl2);border-color:var(--rc-ln);box-shadow:var(--rc-hi),var(--rc-sh)}',
        V + ' .cz-sw button{min-height:44px;transition-property:border-color,background-color;transition-duration:.15s}',
        L + ' ' + V + ' .ch-controls>.pf-btn.danger{color:#dc2626!important}',
        L + ' ' + V + ' .ch-controls>.pf-btn:hover{border-color:rgba(20,22,39,.16)!important}',
        L + ' ' + V + ' .cz-pick>b,' + L + ' ' + V + ' .cz-sw button{color:#141627}',

        /* ---------- side panels ---------- */
        V + ' .ch-side{gap:12px}',
        V + ' .ch-side>.pf-card{border-radius:22px!important;padding:16px 18px}',
        V + ' .ch-side .pf-h{font-size:15px;font-weight:650;color:var(--rc-tx);margin-bottom:10px;letter-spacing:-.005em}',
        V + ' .ch-side .pf-h>i{width:28px;height:28px;border-radius:9px;display:grid;place-items:center;font-size:13px;background:var(--rc-gl2);box-shadow:var(--rc-hi)}',
        V + ' #ch-status{font-size:17px;font-weight:650;color:var(--rc-tx)!important;text-wrap:balance}',
        V + ' #ch-info{font-size:12px!important;color:var(--rc-mu)!important}',
        V + ' .ch-moves{max-height:240px;grid-template-columns:36px 1fr 1fr;gap:2px 6px;font:500 14px/1 Outfit,"Plus Jakarta Sans",system-ui,sans-serif;font-variant-numeric:tabular-nums;color:var(--rc-tx);scrollbar-width:thin}',
        V + ' .ch-moves>span{padding:7px 8px;border-radius:8px;justify-self:start}',
        V + ' .ch-moves .n{color:var(--rc-mu);padding-left:0;justify-self:stretch}',
        V + ' .ch-moves .cur{color:#1b1407;background:var(--rc-gold);font-weight:700;box-shadow:inset 0 1px 0 rgba(255,255,255,.4)}',
        V + ' #ch-record{gap:8px!important}',
        V + ' #ch-record>div{padding:12px 4px 10px;border-radius:16px;background:var(--rc-gl);border:1px solid var(--rc-ln);box-shadow:var(--rc-hi);font-variant-numeric:tabular-nums}',
        V + ' #ch-record>div>div:first-child{font-weight:750!important;line-height:1.1}',
        V + ' #ch-record>div>div:last-child{font-size:11px!important;font-weight:600!important;letter-spacing:.04em;color:var(--rc-mu)!important;margin-top:4px}',
        /* online card */
        V + ' #ch-on-opp{font-size:15px;font-weight:650;color:var(--rc-tx)!important}',
        V + ' #ch-oncard .pf-btn{min-height:44px;border-radius:12px}',
        V + ' #ch-chat-in{min-height:44px;border-radius:12px!important;background:rgba(0,0,0,.25)!important;border:1px solid var(--rc-ln)!important;font-size:14px!important}',
        V + ' .ch-msg{font-size:13px;padding:7px 11px;border-radius:14px;line-height:1.35}',
        V + ' .ch-msg.me{background:linear-gradient(135deg,var(--rc-acc),#9f7aea);border-bottom-right-radius:5px}',
        V + ' .ch-msg:not(.me):not(.sys){border-bottom-left-radius:5px}',
        V + ' .ch-ban{border-radius:14px;font-size:13px}',
        L + ' ' + V + ' #ch-chat-in{background:#fff!important;color:#141627!important}',

        /* ---------- Puzzle Rush bar ---------- */
        V + ' .ch-pr{gap:8px 10px;padding:12px 14px;border-radius:18px;color:var(--rc-tx);background:linear-gradient(135deg,rgba(245,196,81,.2),rgba(245,196,81,.06)),rgba(22,18,10,.55);box-shadow:inset 0 0 0 1px rgba(245,196,81,.38),inset 0 1px 0 rgba(255,255,255,.12),0 12px 28px -14px rgba(0,0,0,.6);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}',
        V + ' .ch-pr b{font-size:15px;font-weight:700;color:#fde68a}',
        V + ' .ch-pr .t{font-family:Outfit,system-ui,sans-serif;font-variant-numeric:tabular-nums;font-size:18px;font-weight:700;padding:4px 10px;border-radius:10px;background:rgba(0,0,0,.35);box-shadow:inset 0 1px 2px rgba(0,0,0,.4)}',
        V + ' .ch-pr .s{font-size:12px;font-weight:600;color:#fde68a;font-variant-numeric:tabular-nums}',
        V + ' .ch-pr .s em{font-size:22px;font-weight:750}',
        V + ' .ch-pr button{min-height:40px;padding:0 14px;border-radius:12px;font-size:13px;font-weight:650;background:rgba(0,0,0,.3);border-color:rgba(255,255,255,.2);transition-property:transform,background-color;transition-duration:.15s}',
        V + ' .ch-pr button:active{transform:scale(.96)}',
        V + ' .ch-pr small{font-size:13px;font-weight:600;order:5;flex:1 1 0!important;flex-basis:0!important;min-width:0}' + V + ' .ch-pr::after{content:"";order:4;flex-basis:100%;height:0}' + V + ' .ch-pr button{order:6}' + V + ' .ch-pr>span:nth-of-type(2){font-size:13px;letter-spacing:-1px}',
        L + ' ' + V + ' .ch-pr{background:linear-gradient(135deg,rgba(245,196,81,.28),rgba(255,255,255,.85));color:#3b2a05}',
        L + ' ' + V + ' .ch-pr b,' + L + ' ' + V + ' .ch-pr .s{color:#7a5300}',
        L + ' ' + V + ' .ch-pr .t{background:rgba(255,255,255,.8);color:#3b2a05;box-shadow:inset 0 0 0 1px rgba(122,83,0,.15)}',
        L + ' ' + V + ' .ch-pr button{background:#fff;color:#3b2a05;border-color:rgba(122,83,0,.2)}',
        L + ' ' + V + ' .ch-pr small{color:#5b4207}',
        L + ' ' + V + ' .ch-pr small.ok{color:#047857}' + L + ' ' + V + ' .ch-pr small.bad{color:#b91c1c}',

        /* ---------- modals ---------- */
        M + '.ch-modal{background:rgba(6,8,20,.6)!important;-webkit-backdrop-filter:blur(14px) saturate(140%);backdrop-filter:blur(14px) saturate(140%)}',
        L + ' ' + M + '.ch-modal{background:rgba(236,238,246,.55)!important}',
        M + ' .ch-card{border-radius:24px!important;padding:22px;color:var(--rc-tx);background:linear-gradient(180deg,rgba(34,34,62,.94),rgba(18,18,36,.96))!important;border:1px solid rgba(255,255,255,.1)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.1),0 2px 6px rgba(0,0,0,.25),0 30px 70px -20px rgba(0,0,0,.75)!important}',
        L + ' ' + M + ' .ch-card{background:rgba(255,255,255,.94)!important;border-color:rgba(20,22,39,.08)!important;box-shadow:inset 0 1px 0 #fff,0 2px 6px rgba(20,22,39,.06),0 30px 60px -24px rgba(20,22,39,.35)!important}',
        '@media (prefers-reduced-motion:reduce){' + M + ' .ch-card{animation:none}}',
        M + ' .ch-card .text-xl{font-size:22px!important;font-weight:750!important;letter-spacing:-.02em;color:var(--rc-tx)!important}',
        M + ' .ch-card button[aria-label="Close"]{width:40px;height:40px;display:grid;place-items:center;background:var(--rc-gl2)!important;color:var(--rc-tx)!important;border:1px solid var(--rc-ln);transition-property:transform,background-color;transition-duration:.15s}',
        M + ' .ch-card button[aria-label="Close"]:active{transform:scale(.92)}',
        M + ' .ce-label{font-size:11px;font-weight:700;letter-spacing:.1em;color:var(--rc-mu);margin-bottom:8px}',
        M + ' .ch-card p{text-wrap:pretty}',
        '#ch-setup .ch-card>p{font-size:12px!important;line-height:1.5;color:var(--rc-mu)!important;padding:10px 12px;border-radius:12px;background:var(--rc-gl);border:1px solid var(--rc-ln)}',
        '#ch-setup .ch-card>p b{color:var(--rc-tx)!important}',
        M + ' .pf-opt{min-height:44px;padding:8px 12px;white-space:nowrap;border-radius:12px;font-size:13px;font-weight:600;color:var(--rc-tx);background:var(--rc-gl);border:1px solid var(--rc-ln);box-shadow:var(--rc-hi);transition-property:transform,background-color,border-color,box-shadow;transition-duration:.15s;transition-timing-function:ease-out;font-variant-numeric:tabular-nums}',
        M + ' .pf-opt:active,' + M + ' .ch-lv:active{transform:scale(.96)}',
        M + ' .pf-opt.on{color:#fff;background:linear-gradient(135deg,var(--rc-acc),var(--rc-acc2));border-color:transparent;box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 6px 16px -6px rgba(124,92,255,.75)}',
        M + ' .ch-lv{position:relative;min-height:64px;padding:12px 14px;border-radius:16px;border:1px solid var(--rc-ln);background:var(--rc-gl);box-shadow:var(--rc-hi);transition-property:transform,background-color,border-color,box-shadow;transition-duration:.15s;transition-timing-function:ease-out}',
        M + ' .ch-lv b{font-size:15px;font-weight:650;color:var(--rc-tx);letter-spacing:-.01em}',
        M + ' .ch-lv small{display:block;margin-top:3px;font-size:12px;font-weight:500;color:var(--rc-mu)}',
        M + ' .ch-lv.on{border-color:rgba(167,139,250,.75);background:rgba(124,92,255,.16);box-shadow:inset 0 1px 0 rgba(255,255,255,.1),0 0 0 3px rgba(124,92,255,.16)}',
        M + ' .ch-lv.on::after{content:"";position:absolute;top:10px;right:10px;width:18px;height:18px;border-radius:50%;background:linear-gradient(135deg,var(--rc-acc),var(--rc-acc2)) center/100% no-repeat;box-shadow:0 2px 6px -1px rgba(124,92,255,.7)}',
        M + ' .ch-lv.on::before{content:"";position:absolute;z-index:1;top:15px;right:15px;width:8px;height:5px;border:solid #fff;border-width:0 0 2px 2px;transform:rotate(-45deg)}',
        L + ' ' + M + ' .ch-lv.on{background:rgba(124,92,255,.1)}',
        M + ' .ob-btn{min-height:52px;border-radius:16px!important}',
        M + ' .pf-btn{min-height:46px;border-radius:12px!important;font-size:14px;font-weight:650;transition-property:transform,background-color,border-color,box-shadow!important;transition-duration:.15s!important}',
        M + ' .pf-btn:active{transform:scale(.96)!important}',
        M + ' .pf-btn:not(.primary):not(.danger){color:var(--rc-tx);background:var(--rc-gl)!important;border:1px solid var(--rc-ln)!important;box-shadow:var(--rc-hi)}',
        M + ' .pf-btn.primary{background:linear-gradient(135deg,var(--rc-acc),var(--rc-acc2))!important;color:#fff!important;border-color:transparent!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 8px 20px -8px rgba(124,92,255,.75)!important}',
        /* online */
        '#ch-online .ch-card>div>p{font-size:13px!important;line-height:1.5;color:var(--rc-mu)!important}',
        '#ch-online .ch-card>div>p b{color:var(--rc-tx)!important}',
        '#ch-on-code{min-height:52px;border-radius:14px!important;background:rgba(0,0,0,.28)!important;border:1px solid var(--rc-ln)!important;color:var(--rc-tx)!important;font-family:Outfit,system-ui,sans-serif;font-variant-numeric:tabular-nums}',
        L + ' #ch-on-code{background:#fff!important}',
        '#ch-online .ch-code{font-family:Outfit,system-ui,sans-serif;font-variant-numeric:tabular-nums;font-size:38px;font-weight:750;letter-spacing:.22em;padding:16px 8px 16px calc(8px + .22em);border-radius:18px;color:var(--rc-tx);background:linear-gradient(135deg,rgba(124,92,255,.22),rgba(192,132,252,.12));border:1px solid rgba(167,139,250,.45);box-shadow:inset 0 1px 0 rgba(255,255,255,.12);text-shadow:none}',
        '#ch-on-msg{font-size:14px!important;color:var(--rc-mu)!important}',
        /* promotion */
        '#ch-promo .ch-card .text-lg{font-size:17px!important;font-weight:650!important;color:var(--rc-tx)!important}',
        '#ch-promo .ch-pbtn{width:64px;height:64px;border-radius:16px;box-shadow:inset 0 1px 0 rgba(255,255,255,.5),inset 0 -2px 0 rgba(0,0,0,.15),0 6px 14px -6px rgba(0,0,0,.6);transition-property:transform,box-shadow;transition-duration:.15s;transition-timing-function:ease-out}',
        '#ch-promo .ch-pbtn:hover{transform:translateY(-2px)}#ch-promo .ch-pbtn:active{transform:scale(.94)}',
        /* result */
        '#ch-r-ico{width:88px;height:88px;margin:4px auto 14px!important;display:grid;place-items:center;font-size:44px!important;line-height:1;border-radius:50%;background:radial-gradient(circle at 50% 35%,rgba(245,196,81,.35),rgba(245,196,81,.08) 62%,transparent 72%);box-shadow:inset 0 0 0 1px rgba(245,196,81,.35),0 10px 30px -10px rgba(245,196,81,.5)}',
        '#ch-r-title{font-size:28px!important;font-weight:750!important;letter-spacing:-.02em;color:var(--rc-tx)!important;text-wrap:balance}',
        '#ch-r-sub{font-size:14px!important;line-height:1.45;color:var(--rc-mu)!important;margin-bottom:18px!important}',
        '#ch-result .pf-btn.mt-2{margin-top:8px}'
    ].join('\n');
    var st = document.createElement('style');
    st.id = 'rd-ch-css'; st.setAttribute('data-th-skip', ''); st.textContent = css;
    (document.head || document.documentElement).appendChild(st);

    /* the fixed top bar (#rd-bar) is not counted by the board's own scroll-into-view: after a game opens,
       nudge the page so the opponent bar is not hidden under it (scroll only, nothing else changes) */
    function nudge() {
        var v = document.getElementById('view-chess'), bar = document.getElementById('rd-bar'), top = document.getElementById('ch-top');
        if (!v || v.classList.contains('hidden') || !bar || !top) return;
        var bs = getComputedStyle(bar); if (bs.display === 'none' || bs.position !== 'fixed') return;
        var bb = bar.getBoundingClientRect().bottom, r = top.getBoundingClientRect();
        if (r.top < bb + 6) {
            var red = false; try { red = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { }
            window.scrollBy({ top: r.top - bb - 8, behavior: red ? 'auto' : 'smooth' });
        }
    }
    function wrap(fn) {
        var f = window[fn]; if (typeof f !== 'function' || f.__rdch) return;
        var w = function () { var r = f.apply(this, arguments); setTimeout(nudge, 750); return r; }; w.__rdch = 1; window[fn] = w;
    }
    function hook() { ['chOpen', 'chStart', 'chRushOpen'].forEach(wrap); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook); else hook();
})();
