/* ===================== Galaxy Rush 3D — window.GR3D for js/gr-js.js =====================
   gr-js.js owns the game (host engine, network protocol, solo bots, quiz DOM). It already calls
   window.GR3D.create(canvas) from its scene object (SC) and then drives the returned view with:
     set(list, nq, meId)  · every render: [{id,name,type,c,score}], number of questions, my id
     region(sunF, startF) · layout hint (fractions of the screen height kept free for the scene)
     boost(v)             · my answer was right
     frame(dt, ui, gold)  · every animation frame: GR.ui screen id, gold = Supernova (double XP) round
     resize() / destroy()
   Extra per-player detail (right / wrong / power-ups / podium) is read from window.__GR (gr-js state).
   If WebGL or three.js is missing, create() returns null and gr-js keeps its 2D canvas.
   This file also gives the gr-js quiz DOM the shared G3 look (scoped stylesheet, no DOM changes)
   and makes sure three.js is loaded before grOpen() so the 3D view is ready on the first open. */
(function () {
    'use strict';
    if (window.G3G && window.G3G.galaxy) return;
    const W = window, D = document;
    W.G3G = W.G3G || {};
    W.G3G.galaxy = { gr3d: true, root: '#gr-ovl' };

    const RC = ['#38bdf8', '#f472b6', '#facc15', '#34d399', '#a78bfa', '#fb923c', '#f87171', '#22d3ee'];
    const ICO = { planet: '🪐', star: '⭐', ship: '🚀', meteor: '☄️' };
    const L = 140, MAXN = 34, PZ = -L - 16;
    const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
    const GRS = () => W.__GR || null;

    /* ---------------------------------------------------------------- styles (G3 look for the gr-js DOM) */
    const P = '.gr-ovl:not(#g3_)';
    const CSS = `
${P}{--ga:#ffb54a;--gb:#ff6b3d;--gi:#8fd3ff;--gk:rgba(10,14,30,.84);--gk2:rgba(22,28,52,.9);--gl:rgba(255,255,255,.13);--gt:rgba(255,255,255,.66);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased}
${P} .grx-ui{font-family:inherit;color:#eef2ff}
${P} .grx-ui button{font-family:inherit;-webkit-tap-highlight-color:transparent;cursor:pointer}
${P} .grx-x{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;font-size:16px;color:#fff;background:var(--gk);border:1px solid var(--gl);box-shadow:0 6px 20px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.12);transition-property:transform,background-color;transition-duration:150ms;transition-timing-function:ease-out}
${P} .grx-x:active{transform:scale(.92)}
${P} .grx-scr{padding-left:max(16px,env(safe-area-inset-left));padding-right:max(16px,env(safe-area-inset-right))}
${P} .grx-scr.fresh>*{animation:g3grUp 420ms cubic-bezier(.22,1,.36,1) both}
@keyframes g3grUp{from{opacity:0;transform:translateY(14px)}}
${P} .grx-logo{display:none}
${P} .grx-title{font-size:clamp(44px,12vw,76px);font-weight:900;letter-spacing:-.045em;line-height:.95;margin-top:0;background:linear-gradient(180deg,#fff 30%,#ffd9a0 62%,#ff8a3d);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:none;filter:drop-shadow(0 8px 28px rgba(255,140,60,.35));text-wrap:balance}
${P} .grx-scr.center>.grx-title:first-of-type{margin-top:16vh}
${P} .grx-sub{font-size:15px;line-height:1.5;color:#dfe5fb;text-shadow:0 2px 12px rgba(0,0,0,.85);text-wrap:pretty}
${P} .grx-btns{gap:10px;margin-top:22px}
${P} .grx-big{min-height:76px;padding:12px 14px;gap:14px;border-radius:24px;background:linear-gradient(180deg,var(--gk2),var(--gk));border:1px solid var(--gl);box-shadow:0 12px 34px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.1);transition-property:transform,border-color,background-color;transition-duration:160ms;transition-timing-function:ease-out}
${P} .grx-big:active{transform:scale(.97)}
${P} .grx-big i{width:52px;height:52px;border-radius:14px;font-size:28px;box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 6px 16px rgba(0,0,0,.3)}
${P} .grx-big.host i{background:linear-gradient(160deg,#ffd27a,#ff6b3d)}${P} .grx-big.join i{background:linear-gradient(160deg,#8fd3ff,#3b6cf6)}${P} .grx-big.solo i{background:linear-gradient(160deg,#d3a8ff,#7c3aed)}
${P} .grx-big b{font-size:17px;font-weight:850;letter-spacing:-.01em}${P} .grx-big small{font-size:13px;color:var(--gt);text-wrap:pretty}
${P} .grx-rules{gap:6px}${P} .grx-rules span{font-size:12px;font-weight:750;padding:7px 12px;border-radius:999px;background:var(--gk);border:1px solid var(--gl);color:#dbe3ff}
${P} .grx-back{min-height:44px;padding:0 16px;border-radius:999px;display:inline-flex;align-items:center;font-size:14px;font-weight:800;color:#fff;background:var(--gk);border:1px solid var(--gl);box-shadow:0 6px 18px rgba(0,0,0,.25);transition-property:transform;transition-duration:150ms}
${P} .grx-back:active{transform:scale(.95)}
${P} .grx-h2{font-size:26px;font-weight:900;letter-spacing:-.02em;text-wrap:balance}
${P} .grx-card,${P} .grx-hl{border-radius:26px;padding:16px;background:linear-gradient(180deg,rgba(30,36,58,.84),rgba(14,18,30,.88));border:1px solid var(--gl);box-shadow:0 20px 50px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.1)}
${P} .grx-lab{font-size:11px;font-weight:850;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.6)}
${P} .grx-ok{color:#6ff0b5}
${P} .grx-chip-b{min-height:44px;padding:0 16px;border-radius:14px;font-size:14px;font-weight:800;color:#e6ebff;background:rgba(255,255,255,.07);border:1px solid var(--gl);transition-property:transform,background-color,box-shadow;transition-duration:150ms;transition-timing-function:ease-out}
${P} .grx-chip-b:active{transform:scale(.95)}
${P} .grx-chip-b.on{color:#1d0d00;background:linear-gradient(180deg,#ffd27a,#ff8a3d);border-color:transparent;box-shadow:0 8px 22px rgba(255,130,50,.35),inset 0 1px 0 rgba(255,255,255,.5)}
${P} .grx-chip-b[style*="--tc"].on{background:var(--tc);color:#0b1030}
${P} .grx-set{min-height:56px;padding:10px 14px;border-radius:16px;background:rgba(255,255,255,.05);border:1px solid var(--gl);transition-property:transform,border-color,background-color;transition-duration:150ms}
${P} .grx-set:active{transform:scale(.98)}
${P} .grx-set.on{border-color:var(--ga);background:rgba(255,181,74,.12);box-shadow:inset 0 0 0 1px var(--ga)}
${P} .grx-set small,${P} .grx-hint{color:var(--gt)}
${P} .grx-in,${P} .grx-ta{border-radius:16px;background:rgba(4,6,16,.6);border:1px solid rgba(255,255,255,.18);font-size:16px}
${P} .grx-in:focus,${P} .grx-ta:focus{border-color:var(--gi);box-shadow:0 0 0 3px rgba(143,211,255,.25)}
${P} .grx-btn{min-height:48px;padding:0 22px;border-radius:16px;font-size:15px;font-weight:850;color:#0b0f1a;background:linear-gradient(180deg,#fff,#dfe7ff);box-shadow:0 10px 26px rgba(0,0,0,.3),inset 0 2px 0 rgba(255,255,255,.6),inset 0 -3px 0 rgba(0,0,0,.12);transition-property:transform,box-shadow,opacity;transition-duration:150ms;transition-timing-function:ease-out}
${P} .grx-btn:active{transform:translateY(1px) scale(.96)}
${P} .grx-btn.big{min-height:58px;font-size:17px;border-radius:20px;color:#2a0d00;background:linear-gradient(180deg,#ffd98a,#ff8a3d 60%,#ff6b3d);box-shadow:0 14px 34px rgba(255,110,50,.42),inset 0 2px 0 rgba(255,255,255,.45),inset 0 -3px 0 rgba(0,0,0,.16)}
${P} .grx-btn.sm{min-height:44px;font-size:13px}
${P} .grx-btn.ghost{color:#fff;background:rgba(255,255,255,.1);box-shadow:inset 0 0 0 1px rgba(255,255,255,.18)}
${P} .grx-code{font-variant-numeric:tabular-nums;text-shadow:0 0 34px rgba(255,170,80,.6)}
${P} .grx-cd{font-weight:900;font-variant-numeric:tabular-nums;text-shadow:0 12px 60px rgba(0,0,0,.6),0 0 60px rgba(255,150,60,.7)}
${P} .grx-rt{min-height:72px;border-radius:18px;background:rgba(255,255,255,.05);border:1px solid var(--gl)}${P} .grx-rt.on{border-color:var(--ga);background:rgba(255,181,74,.14)}
${P} .grx-dots2 button{width:36px;height:36px}
${P} .grx-pc,${P} .grx-tcol{background:var(--gk);border-radius:16px}
/* question screen */
${P} .grx-top{gap:8px;padding-right:52px;min-height:44px}
${P} .grx-chip{height:36px;display:inline-flex;align-items:center;padding:0 13px;border-radius:999px;font-size:14px;font-weight:800;color:#fff;background:var(--gk);border:1px solid var(--gl);box-shadow:0 6px 18px rgba(0,0,0,.25),inset 0 1px 0 rgba(255,255,255,.1);font-variant-numeric:tabular-nums}
${P} .grx-time{height:8px;border-radius:99px;background:rgba(255,255,255,.14)}
${P} .grx-time i{border-radius:inherit;background:linear-gradient(90deg,#8fd3ff,#ffd27a,#ff8a3d);transition:width 220ms linear}
${P} .grx-time i.low{background:linear-gradient(90deg,#ff9a3d,#ff4d5e)}
${P} .grx-sec{font-size:24px;font-weight:900;font-variant-numeric:tabular-nums;min-width:34px;text-shadow:0 2px 10px rgba(0,0,0,.6)}
${P} .grx-sec.low{color:#ff8a8a}
${P} .grx-qtext{margin-top:10px;padding:14px 18px;border-radius:24px;font-size:clamp(19px,4.8vw,30px);font-weight:850;letter-spacing:-.015em;line-height:1.22;text-wrap:balance;background:linear-gradient(180deg,rgba(24,30,52,.86),rgba(10,13,26,.88));border:1px solid var(--gl);box-shadow:0 18px 44px rgba(0,0,0,.4),inset 0 1px 0 rgba(255,255,255,.12)}
${P} .grx-nova{color:#2a0d00;background:linear-gradient(90deg,#ffe8a8,#ffb54a,#ff7a3d);box-shadow:0 0 30px rgba(255,170,60,.6)}
${P} .grx-opts{gap:10px}
${P} .grx-opt{min-height:64px;padding:10px 14px 10px 10px;border-radius:20px;gap:12px;background:linear-gradient(180deg,rgba(24,30,52,.9),rgba(12,15,30,.92));border:1px solid var(--gl);box-shadow:0 10px 26px rgba(0,0,0,.32),inset 0 1px 0 rgba(255,255,255,.1),inset 0 -3px 0 color-mix(in srgb,var(--a) 70%,transparent);transition-property:transform,opacity,box-shadow,background-color,border-color;transition-duration:160ms;transition-timing-function:ease-out}
${P} .grx-opt:not(:disabled):active{transform:scale(.96)}
${P} .grx-opt .l{width:36px;height:36px;border-radius:12px;font-size:15px;color:#08101e;background:linear-gradient(180deg,color-mix(in srgb,var(--a) 75%,#fff),var(--a));box-shadow:inset 0 1px 0 rgba(255,255,255,.5),0 4px 12px color-mix(in srgb,var(--a) 40%,transparent)}
${P} .grx-opt .t{font-size:clamp(14px,3.6vw,18px);font-weight:750;text-wrap:pretty}
${P} .grx-opt.sel{border-color:#fff;transform:scale(1.02);box-shadow:0 0 0 2px #fff,0 0 30px color-mix(in srgb,var(--a) 55%,transparent)}
${P} .grx-opt.dim{opacity:.42}
${P} .grx-opt.gone{opacity:.1;transform:scale(.94);filter:grayscale(1)}
${P} .grx-opt.ok{background:linear-gradient(180deg,#22c58b,#0f9d6c);border-color:#7dffc9;box-shadow:0 0 0 2px #7dffc9,0 12px 34px rgba(34,197,139,.45);animation:g3grOk 500ms cubic-bezier(.34,1.56,.64,1)}
${P} .grx-opt.bad{background:linear-gradient(180deg,#ef4565,#c22547);border-color:#ff9aac;animation:g3grNo 420ms cubic-bezier(.36,.07,.19,.97)}
${P} .grx-opt .c{font-variant-numeric:tabular-nums}
${P} .grx-opt .chk{width:28px;height:28px;top:-10px;right:10px;background:#fff;color:#0f9d6c;box-shadow:0 4px 12px rgba(0,0,0,.3)}
@keyframes g3grOk{0%{transform:scale(.94)}60%{transform:scale(1.05)}100%{transform:scale(1)}}
@keyframes g3grNo{10%,90%{transform:translateX(-2px)}20%,80%{transform:translateX(4px)}30%,50%,70%{transform:translateX(-7px)}40%,60%{transform:translateX(7px)}}
${P} .grx-pu{gap:8px}
${P} .grx-pub{min-height:44px;padding:0 15px;border-radius:999px;font-size:14px;font-weight:800;background:var(--gk);border:1px solid var(--gl);box-shadow:0 6px 18px rgba(0,0,0,.25),inset 0 1px 0 rgba(255,255,255,.1);transition-property:transform,box-shadow,background-color,opacity;transition-duration:150ms;transition-timing-function:ease-out}
${P} .grx-pub.on{color:#2a0d00;background:linear-gradient(180deg,#ffe29a,#ff9a3d);box-shadow:0 0 24px rgba(255,150,60,.6)}
${P} .grx-pub.used{text-decoration:none;opacity:.3}
${P} .grx-lock{min-height:40px;display:inline-flex;align-items:center;padding:0 16px;border-radius:999px;font-size:14px;color:#fff;background:var(--gk);border:1px solid var(--gl)}
${P} .grx-res{border-radius:999px;padding:10px 20px;font-size:18px;font-variant-numeric:tabular-nums;box-shadow:0 10px 30px rgba(0,0,0,.35)}
${P} .grx-res.ok{background:linear-gradient(180deg,rgba(34,197,139,.92),rgba(15,157,108,.92));border-color:#7dffc9;color:#fff}
${P} .grx-res.bad{background:linear-gradient(180deg,rgba(239,69,101,.92),rgba(194,37,71,.92));border-color:#ff9aac;color:#fff}
${P} .grx-res.sh{background:linear-gradient(180deg,rgba(59,108,246,.92),rgba(30,58,160,.92));border-color:#8fd3ff;color:#fff}
${P} .grx-why{border-radius:18px;background:rgba(40,30,8,.8)}
${P} .grx-lr{min-height:38px;border-radius:14px;background:var(--gk);border:1px solid var(--gl);font-variant-numeric:tabular-nums}
${P} .grx-lr.me{border-color:var(--ga);background:rgba(120,70,14,.62)}
${P} .grx-lr .k{color:var(--ga)}${P} .grx-lr .s{color:#ffe0b0}
/* end */
${P} .grx-place b{font-variant-numeric:tabular-nums;text-shadow:0 10px 40px rgba(0,0,0,.55)}
${P} .grx-pts{border-radius:999px;background:rgba(255,181,74,.16);border-color:rgba(255,181,74,.6);font-variant-numeric:tabular-nums}
${P} .grx-pd .st{border-radius:18px 18px 0 0}
${P} .grx-pd small{color:var(--gt);font-variant-numeric:tabular-nums}
/* end screen (player): text sits low, the 3D podium fills the top */
${P}.gr3 .grx-scr.center:has(.grx-place){justify-content:flex-end;padding-bottom:calc(28px + env(safe-area-inset-bottom))}
${P}.gr3:has(.grx-place) .grx-ui{background:linear-gradient(180deg,transparent 45%,rgba(3,5,14,.55) 64%,rgba(3,5,14,.88))}
${P}.gr3 .grx-scr.center:has(.grx-place) .grx-place{margin-top:0}
/* 3D on: the WebGL scene draws the podium; keep the DOM podium compact and see-through */
${P}.gr3 .grx-podium{min-height:200px}
${P}.gr3 .grx-pd .st{background:linear-gradient(180deg,rgba(255,255,255,.16),rgba(10,13,26,.5))!important;border-color:rgba(255,255,255,.18)!important}
${P}.gr3 .grx-pd.p1 .st{height:120px}${P}.gr3 .grx-pd.p2 .st{height:88px}${P}.gr3 .grx-pd.p3 .st{height:64px}
@media (min-width:860px){${P} .grx-opt{min-height:76px}}
@media (prefers-reduced-motion:reduce){${P} .grx-scr.fresh>*,${P} .grx-opt.ok,${P} .grx-opt.bad{animation:none!important}${P} .grx-opt.sel,${P} .grx-opt.gone{transform:none}}
/* ---- round 1 polish ---- */
${P} .grx-ui,${P} .grx-ui *{box-sizing:border-box}
${P} .grx-scr{min-height:100%;padding-bottom:max(16px,env(safe-area-inset-bottom))}
${P} .grx-scr>.grx-btn.big{position:sticky;bottom:max(12px,env(safe-area-inset-bottom));z-index:3;margin-top:16px}
${P} .grx-scr.col::after{content:'';position:sticky;bottom:0;display:block;height:0}
${P} .grx-card,${P} .grx-hl{background:linear-gradient(180deg,rgba(28,34,60,.9),rgba(10,14,30,.92));box-shadow:0 1px 0 rgba(255,255,255,.05),0 18px 48px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.12)}
${P} .grx-set{border-radius:14px}
/* logo */
${P} .grx-title{position:relative;font-style:italic;font-weight:900;letter-spacing:-.05em;padding:0 .08em;background:linear-gradient(100deg,#fff6e0 0%,#ffd27a 30%,#ff8a3d 58%,#ff5a3d 72%,#ffe7b8 80%,#ff8a3d 88%);background-size:250% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;-webkit-text-stroke:1.5px rgba(70,20,0,.55);filter:drop-shadow(0 3px 0 rgba(60,16,0,.55)) drop-shadow(0 10px 30px rgba(255,120,40,.45));animation:g3grSweep 4.5s cubic-bezier(.4,0,.2,1) infinite}
@keyframes g3grSweep{0%,62%{background-position:100% 0}100%{background-position:-60% 0}}
${P} .grx-scr.center>.grx-title:first-of-type::before{content:'';position:absolute;left:50%;top:50%;width:118%;height:46%;border-radius:50%;border:2px solid rgba(255,190,110,.45);border-left-color:transparent;transform:translate(-50%,-50%) rotate(-12deg);pointer-events:none;-webkit-text-stroke:0;box-shadow:0 0 18px rgba(255,150,60,.25)}
${P} .grx-scr.center>.grx-title:first-of-type{margin-top:30vh}
${P} .grx-btns{display:flex;flex-direction:column}
${P} .grx-big.solo{order:-1;min-height:88px;background:linear-gradient(180deg,#ffcf73,#ff7d3a 70%,#f2582e);border-color:rgba(255,230,190,.6);box-shadow:0 16px 40px rgba(255,110,50,.4),inset 0 2px 0 rgba(255,255,255,.5),inset 0 -4px 0 rgba(120,30,0,.35)}
${P} .grx-big.solo b{color:#2a0d00;font-size:21px;font-weight:900}${P} .grx-big.solo small{color:rgba(42,13,0,.75);font-weight:650}
${P} .grx-big.solo i{background:rgba(255,255,255,.28)}
${P} .grx-big.host,${P} .grx-big.join{min-height:66px}
/* toggle */
${P} .pf-switch{position:relative;flex:none;width:51px;height:31px;border-radius:999px;border:0;padding:0;background:rgba(255,255,255,.18);box-shadow:inset 0 0 0 1px rgba(255,255,255,.14);transition:background-color 200ms ease-out}
${P} .pf-switch::after{content:'';position:absolute;inset:-7px}
${P} .pf-switch i{position:absolute;top:2px;left:2px;width:27px;height:27px;border-radius:50%;background:#fff;box-shadow:0 3px 8px rgba(0,0,0,.35);transition:transform 260ms cubic-bezier(.34,1.56,.64,1)}
${P} .pf-switch.on{background:linear-gradient(180deg,#5be39f,#22b874)}${P} .pf-switch.on i{transform:translateX(20px)}
/* timer */
${P} .grx-time{height:10px;box-shadow:inset 0 1px 2px rgba(0,0,0,.4)}
${P} .grx-time i{background:linear-gradient(90deg,#3ddc97,#b8f06a 50%,#ffd27a)}
${P} .grx-time i.low{background:linear-gradient(90deg,#ff4d5e,#ff9a3d);animation:g3grPulse .5s ease-in-out infinite alternate}
@keyframes g3grPulse{to{filter:brightness(1.5)}}
${P} .grx-sec.low{animation:g3grBeat 1s cubic-bezier(.22,1,.36,1) infinite}
@keyframes g3grBeat{0%{transform:scale(1.3)}40%{transform:scale(1)}}
/* answer tiles: chunky, coloured, 3D edge, shapes for colour-blind play */
${P} .grx-opt{background:linear-gradient(180deg,color-mix(in srgb,var(--a) 34%,#141a33),color-mix(in srgb,var(--b) 30%,#0b0f22));border:1px solid color-mix(in srgb,var(--a) 45%,rgba(255,255,255,.1));box-shadow:0 4px 0 color-mix(in srgb,var(--b) 70%,#000),0 12px 26px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.18);min-height:68px;margin-bottom:4px}
${P} .grx-opt:not(:disabled):active{transform:translateY(3px) scale(.97);box-shadow:0 1px 0 color-mix(in srgb,var(--b) 70%,#000),0 6px 14px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.18)}
${P} .grx-opt .t{font-size:clamp(16px,4.2vw,20px);font-weight:750;color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.35)}
${P} .grx-opt .l{position:relative}
${P} .grx-opt .l::after{position:absolute;right:-6px;bottom:-6px;width:17px;height:17px;border-radius:50%;display:grid;place-items:center;font-size:9px;line-height:1;color:#fff;background:#0b1024;box-shadow:0 0 0 2px var(--a)}
${P} .grx-opts>.grx-opt:nth-child(1) .l::after{content:'▲'}${P} .grx-opts>.grx-opt:nth-child(2) .l::after{content:'◆'}${P} .grx-opts>.grx-opt:nth-child(3) .l::after{content:'●'}${P} .grx-opts>.grx-opt:nth-child(4) .l::after{content:'■'}
${P} .grx-opt.sel{overflow:hidden;animation:g3grSel 420ms cubic-bezier(.34,1.56,.64,1)}
${P} .grx-opt.sel::before{content:'';position:absolute;inset:0;background:linear-gradient(110deg,transparent 30%,rgba(255,255,255,.35) 50%,transparent 70%);background-size:250% 100%;animation:g3grShim 1.6s ease-in-out infinite;pointer-events:none}
@keyframes g3grSel{0%{transform:scale(.96)}55%{transform:scale(1.04)}100%{transform:scale(1.02)}}
@keyframes g3grShim{0%{background-position:120% 0}100%{background-position:-120% 0}}
${P} .grx-opt.dim{opacity:.35;filter:saturate(.3);transform:translateY(4px);transition-duration:320ms}
${P} .grx-opt.ok .chk{animation:g3grBadge 520ms 80ms cubic-bezier(.34,1.56,.64,1) both}
@keyframes g3grBadge{0%{transform:scale(0) rotate(-40deg)}70%{transform:scale(1.15)}100%{transform:scale(1)}}
/* reveal choreography */
${P} .grx-scr.rev.fresh>*{animation:none}
${P} .grx-scr.rev .grx-res{animation:g3grDrop 560ms 120ms cubic-bezier(.34,1.56,.64,1) both}
${P} .grx-scr.rev .grx-res.bad{animation:g3grDrop 460ms 120ms cubic-bezier(.34,1.56,.64,1) both,g3grShake 420ms 600ms cubic-bezier(.36,.07,.19,.97)}
@keyframes g3grDrop{from{opacity:0;transform:translateY(-26px) scale(.9)}}
@keyframes g3grShake{0%,100%{transform:none}20%,60%{transform:translateX(-6px)}40%,80%{transform:translateX(6px)}}
${P} .grx-scr.rev .grx-lr{animation:g3grRow 380ms cubic-bezier(.22,1,.36,1) both}
${P} .grx-scr.rev .grx-lr:nth-child(1){animation-delay:250ms}${P} .grx-scr.rev .grx-lr:nth-child(2){animation-delay:290ms}${P} .grx-scr.rev .grx-lr:nth-child(3){animation-delay:330ms}${P} .grx-scr.rev .grx-lr:nth-child(4){animation-delay:370ms}${P} .grx-scr.rev .grx-lr:nth-child(5){animation-delay:410ms}${P} .grx-scr.rev .grx-lr:nth-child(n+6){animation-delay:450ms}
@keyframes g3grRow{from{opacity:0;transform:translateY(12px)}}
${P} .grx-lr{min-height:36px;padding:6px 12px}
${P} .grx-lbl{gap:4px}
${P} .grx-lr.bump{animation:g3grBump 420ms cubic-bezier(.34,1.56,.64,1)}
@keyframes g3grBump{50%{transform:scale(1.06)}}
@media (max-width:859px){${P} .grx-side .grx-lr:nth-child(n+4):not(.me){display:none}${P} .grx-side .grx-dots{display:none}}
${P} .grx-nova{animation:g3grNova 700ms cubic-bezier(.34,1.56,.64,1) both,grxNova 1.2s .7s ease-in-out infinite}
@keyframes g3grNova{0%{opacity:0;transform:scale(2.2);filter:blur(6px)}100%{opacity:1;transform:none;filter:none}}
/* power-ups as round icon buttons */
${P} .grx-pu{gap:10px;margin:0 0 12px}
${P} .grx-pub{width:auto;min-width:48px;height:48px;padding:0 14px 0 6px;gap:8px}
${P} .grx-pub i{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;font-size:18px;background:rgba(255,255,255,.1)}
${P} .grx-pub.on{animation:g3grPop 380ms cubic-bezier(.34,1.56,.64,1)}
${P} .grx-pub.used{position:relative;filter:grayscale(1)}
${P} .grx-pub.used::after{content:'';position:absolute;left:12px;right:12px;top:50%;height:2px;background:rgba(255,255,255,.6);transform:rotate(-12deg)}
@keyframes g3grPop{0%{transform:scale(.8)}60%{transform:scale(1.12)}100%{transform:scale(1)}}
/* end screen: rewards */
${P} .g3gr-rw{width:min(420px,100%);margin:12px auto 0;padding:14px 16px;border-radius:22px;background:linear-gradient(180deg,rgba(28,34,60,.92),rgba(10,14,30,.94));border:1px solid rgba(255,255,255,.14);box-shadow:0 18px 48px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.12);animation:g3grUp 480ms 300ms cubic-bezier(.22,1,.36,1) both}
${P} .g3gr-rw .g3-stars{margin:0 0 10px}${P} .g3gr-rw .g3-stars i{width:44px;height:44px}
${P} .g3gr-rw .row{display:flex;align-items:center;gap:12px;text-align:left}
${P} .g3gr-rw .ic{width:44px;height:44px;flex:none;border-radius:14px;display:grid;place-items:center;font-size:22px;background:linear-gradient(180deg,#ffe29a,#ffae3d);box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 6px 16px rgba(255,160,40,.35)}
${P} .g3gr-rw .tx{flex:1;min-width:0}${P} .g3gr-rw .tx b{display:block;font-size:20px;font-weight:900;color:#ffe3a8;font-variant-numeric:tabular-nums}${P} .g3gr-rw .tx small{font-size:12.5px;color:rgba(255,255,255,.65)}
${P} .g3gr-rw .bar{height:8px;margin-top:6px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden}${P} .g3gr-rw .bar u{display:block;height:100%;width:100%;border-radius:inherit;transform-origin:left;transform:scaleX(0);background:linear-gradient(90deg,#ffd27a,#ff8a3d);transition:transform 900ms cubic-bezier(.22,1,.36,1)}
${P} .grx-scr.center:has(.grx-place) .grx-pts{display:none}
${P} .grx-scr.center:has(.grx-place)>.grx-row{width:min(420px,100%);flex-wrap:nowrap}
${P} .grx-scr.center:has(.grx-place)>.grx-row .grx-btn{min-height:56px}
${P} .grx-scr.center:has(.grx-place)>.grx-row .grx-btn:first-child{flex:1;color:#2a0d00;background:linear-gradient(180deg,#ffd98a,#ff8a3d 60%,#ff6b3d);box-shadow:0 14px 34px rgba(255,110,50,.42),inset 0 2px 0 rgba(255,255,255,.45),inset 0 -3px 0 rgba(0,0,0,.16);font-size:17px}
${P} .grx-place{animation:g3grPlace 700ms 150ms cubic-bezier(.34,1.56,.64,1) both}
@keyframes g3grPlace{from{opacity:0;transform:scale(1.8);filter:blur(8px)}}
.g3gr-coin{position:absolute;z-index:20;width:22px;height:22px;margin:-11px;border-radius:50%;pointer-events:none;background:radial-gradient(circle at 35% 30%,#fff6c8,#ffd23f 45%,#d98a00);box-shadow:0 0 12px rgba(255,200,60,.8),inset 0 -2px 0 rgba(120,60,0,.4)}
/* HUD feedback layers */
.g3gr-edge{position:absolute;inset:0;z-index:4;pointer-events:none;opacity:0;background:radial-gradient(120% 90% at 50% 50%,transparent 55%,rgba(255,40,70,.6));transition:opacity 300ms ease-out}
.g3gr-edge.on{opacity:1}
.g3gr-flash{position:absolute;inset:0;z-index:4;pointer-events:none;opacity:0;background:radial-gradient(110% 80% at 50% 50%,transparent 45%,rgba(255,30,60,.75))}
.g3gr-streak{position:absolute;z-index:6;left:max(14px,env(safe-area-inset-left));top:calc(max(14px,env(safe-area-inset-top)) + 52px);height:34px;padding:0 13px;border-radius:999px;display:flex;align-items:center;gap:6px;font:850 14px system-ui,sans-serif;color:#2a0d00;background:linear-gradient(180deg,#ffd98a,#ff8a3d);box-shadow:0 8px 22px rgba(255,110,50,.45),inset 0 1px 0 rgba(255,255,255,.5);font-variant-numeric:tabular-nums;transform:scale(0);transition:transform 380ms cubic-bezier(.34,1.56,.64,1);pointer-events:none}
.g3gr-streak.on{transform:scale(1)}
.g3gr-fly{position:absolute;z-index:21;pointer-events:none;font:900 24px system-ui,sans-serif;color:#ffe08a;text-shadow:0 3px 12px rgba(0,0,0,.6),0 0 18px rgba(255,190,60,.6);font-variant-numeric:tabular-nums}
@media (prefers-reduced-motion:reduce){${P} .grx-title{animation:none}${P} .grx-scr.rev .grx-res,${P} .grx-scr.rev .grx-lr,${P} .grx-place,${P} .g3gr-rw,${P} .grx-opt.sel,${P} .grx-opt.sel::before,${P} .grx-nova{animation:none!important}}
.g3gr-ld{position:fixed;inset:0;z-index:9000;display:grid;place-items:center;background:radial-gradient(90% 60% at 50% 40%,#101632,#02030b);opacity:0;transition:opacity 200ms ease-out}
.g3gr-ld.on{opacity:1}
.g3gr-ld i{width:46px;height:46px;border-radius:50%;border:4px solid rgba(255,255,255,.15);border-top-color:#ffb54a;animation:g3grS .8s linear infinite}
@keyframes g3grS{to{transform:rotate(360deg)}}
`;
    function css() { if (D.getElementById('g3gr-css')) return; const s = D.createElement('style'); s.id = 'g3gr-css'; s.textContent = CSS; (D.head || D.documentElement).appendChild(s); }
    css();

    /* ---------------------------------------------------------------- make sure three.js is ready before gr-js opens */
    const threeReady = () => !!(W.THREE && W.THREE.WebGLRenderer);
    function preload() { try { if (W.G3 && !threeReady() && G3.glOk()) return G3.load().catch(() => { }); } catch (e) { } return Promise.resolve(); }
    function viaLoad(fn) {
        return function () {
            const a = arguments, self = this;
            if (!W.G3 || threeReady() || !G3.glOk()) return fn.apply(self, a);
            if (W.__g3grWait) return; W.__g3grWait = true;
            let ld = null; const t = setTimeout(() => { ld = D.createElement('div'); ld.className = 'g3gr-ld'; ld.innerHTML = '<i></i>'; D.body.appendChild(ld); requestAnimationFrame(() => ld && ld.classList.add('on')); }, 140);
            const go = () => { clearTimeout(t); W.__g3grWait = false; if (ld) { const x = ld; ld = null; x.classList.remove('on'); setTimeout(() => x.remove(), 220); } fn.apply(self, a); };
            G3.load().then(go, go);
        };
    }
    function wrap() {
        let ok = false;
        ['grOpen', 'grOpenJoin'].forEach((k) => { const f = W[k]; if (typeof f === 'function') { ok = true; if (!f.__g3) { const w = viaLoad(f); w.__g3 = 1; W[k] = w; } } });
        return ok;
    }
    if (!wrap()) { D.addEventListener('DOMContentLoaded', wrap); W.addEventListener('load', wrap); }
    try { if (/[?&]gr=/.test(location.search)) preload(); } catch (e) { }

    /* ---------------------------------------------------------------- shaders */
    const NOISE = `
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n3(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}
float fbm4(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n3(p);p=p*2.07+vec3(4.1,1.3,7.7);a*=.5;}return s;}
`;
    /* baked once into an equirect render target: nebula clouds, dust lanes and the galactic band */
    const NEB_FS = NOISE + `
varying vec2 vUv;
void main(){
 float lon=(vUv.x-.5)*6.2831853,lat=(vUv.y-.5)*3.14159265;
 vec3 d=vec3(cos(lat)*sin(lon),sin(lat),-cos(lat)*cos(lon));
 vec3 bn=normalize(vec3(.32,1.,.25));
 float bd=dot(d,bn),band=exp(-bd*bd*9.);
 float f=fbm(d*2.1),g=fbm(d*4.3+f*1.7),w=fbm(d*9.+g*2.);
 vec3 deep=vec3(.012,.016,.05),blue=vec3(.05,.12,.42),vio=vec3(.36,.08,.48),rose=vec3(.85,.25,.32),teal=vec3(.05,.42,.55);
 float neb=smoothstep(.38,.9,g)*(.28+band*.95);
 vec3 c=deep+mix(blue,vio,smoothstep(.35,.75,f))*neb*1.15;
 c+=rose*pow(smoothstep(.5,.95,g*w*1.55),2.)*(.3+band)*.75;
 c+=teal*smoothstep(.62,.92,fbm(d*3.1+7.))*.22;
 c*=1.-.8*smoothstep(.48,.72,w)*band;
 c+=vec3(.55,.6,.9)*band*.07*(.4+f);
 gl_FragColor=vec4(c,1.);
}`;
    const SKY_VS = 'varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=p;}';
    const SKY_FS = `uniform sampler2D map;uniform float uGold;varying vec3 vD;
void main(){vec3 d=normalize(vD);vec2 uv=vec2(atan(d.x,-d.z)/6.2831853+.5,asin(clamp(d.y,-1.,1.))/3.14159265+.5);
vec3 c=texture2D(map,uv).rgb;float l=dot(c,vec3(.45,.4,.15));c=mix(c,vec3(l*1.9,l*1.2,l*.45)+vec3(.02,.01,0.),uGold*.7);
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`;
    const STAR_VS = `attribute float sz;attribute float ph;attribute vec3 col;uniform float uT;uniform float uPx;varying vec3 vC;varying float vA;
void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_Position.z=gl_Position.w*.9999;
float tw=.72+.28*sin(uT*(.8+ph*2.6)+ph*41.);gl_PointSize=sz*uPx*(.85+.15*tw);vC=col;vA=tw;}`;
    const STAR_FS = 'varying vec3 vC;varying float vA;void main(){vec2 p=gl_PointCoord-.5;float r=length(p);float a=smoothstep(.5,0.,r);a*=a;float core=smoothstep(.18,0.,r);gl_FragColor=vec4(vC*(a*.9+core)*vA,1.);}';
    const PLANET_VS = 'varying vec3 vN;varying vec3 vP;varying vec3 vW;void main(){vN=normalize(mat3(modelMatrix)*normal);vP=normal;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
    const PLANET_FS = NOISE + `uniform vec3 uSun;uniform vec3 uA;uniform vec3 uB;uniform vec3 uC;uniform float uT;uniform float uFade;varying vec3 vN;varying vec3 vP;varying vec3 vW;
void main(){vec3 N=normalize(vN);float n=fbm4(vP*3.+vec3(0.,0.,uT*.01));
float b=.5+.5*sin(vP.y*22.+n*5.);float b2=.5+.5*sin(vP.y*57.+n*9.);
vec3 col=mix(uA,uB,b);col=mix(col,uC,b2*.35);col=mix(col,uC*1.25,smoothstep(.62,.8,fbm4(vP*7.+n))*.5);
float l=dot(N,uSun);float lit=smoothstep(-.12,.55,l);vec3 V=normalize(cameraPosition-vW);float fr=pow(1.-max(dot(N,V),0.),3.);
vec3 c=(col*(lit*1.15+.015)+vec3(1.,.81,.6)*fr*(.12+lit*.9)*.85)*uFade;
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`;
    const RING_VS = 'varying vec3 vW;varying float vR;uniform float uR;void main(){vR=length(position.xy)/uR;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
    const RING_FS = `uniform vec3 uSun;uniform vec3 uC;uniform float uR;varying vec3 vW;varying float vR;
float hh(float x){return fract(sin(x*127.1)*43758.5);}
uniform float uFade;
void main(){float r=vR;float fw=fwidth(r);float b=mix(.5+.5*sin(r*96.)*sin(r*41.+1.3),.5,clamp(fw*70.,0.,1.));float k=mix(hh(floor(r*60.)),.5,clamp(fw*110.,0.,1.));
float a=smoothstep(1.32,1.42,r)*(1.-smoothstep(2.25,2.42,r));a*=.25+.75*mix(b,k,.5);a*=1.-.9*(1.-smoothstep(.0,.035,abs(r-1.86)));
vec3 toP=vW-uC;float t=dot(toP,-uSun);float dd=length(toP+uSun*t);float sh=t>0.?smoothstep(uR*.96,uR*1.04,dd):1.;
vec3 col=mix(vec3(.62,.55,.48),vec3(.95,.88,.76),b)*(.12+.95*sh);
gl_FragColor=vec4(col,a*.85*uFade);
#include <colorspace_fragment>
}`;
    /* the hyperlane under the ships: lane lines, glowing edges, energy pulses, start + checkered finish */
    const TRACK_VS = 'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
    const TRACK_FS = `uniform float uSp;uniform float uLn;uniform float uHalf;uniform float uScroll;uniform float uGold;uniform float uLen;varying vec3 vW;
void main(){float x=vW.x,z=vW.z;
float lx=(x+uLn*uSp*.5)/uSp;float f=fract(lx);float dl=min(f,1.-f)*uSp;float inL=step(-.01,lx)*step(lx,uLn+.01);
float fw=fwidth(dl)*1.5;
float line=(1.-smoothstep(.012,.05+fw,dl))*inL*(.35+.65*step(.45,fract(z*.18-uScroll*.6)));
float cx=abs(f-.5)*uSp;float ch=fract((z-cx*1.3)*.11+uScroll*1.6);float chev=smoothstep(.0,.03,ch)*(1.-smoothstep(.05,.1,ch))*(1.-smoothstep(.3,.62,cx))*inL*.5;
float ex=uHalf-abs(x);float rail=1.-smoothstep(0.,.28,ex);float edge=rail*(1.1+2.2*pow(.5+.5*sin(z*.22+uScroll*11.),14.))+(1.-smoothstep(0.,2.4,ex))*.2;
float pulse=pow(.5+.5*sin(z*.35+uScroll*5.),10.)*.25*inL;
float st=(1.-smoothstep(.04,.16,abs(z)))*1.3;float fin=(1.-smoothstep(.06,.35,abs(z+uLen)))*1.8;
vec3 cy=mix(vec3(.25,.7,1.),vec3(1.,.72,.28),uGold),cv=mix(vec3(.45,.35,1.),vec3(1.,.5,.2),uGold);
float dist=length(vW-cameraPosition);float fog=exp(-dist*.014);
float fade=(1.-smoothstep(10.,24.,z))*smoothstep(-uLen-40.,-uLen-8.,z);
vec3 c=cy*(line*.8+pulse+st+chev)+cv*edge+vec3(1.,.88,.62)*fin;
gl_FragColor=vec4(c*fade*fog,1.);}`;
    /* glossy dark deck under the lane lines: fresnel reflection of the baked nebula + the sun's glint */
    const DECK_FS = `uniform sampler2D uSky;uniform float uHalf;uniform float uLen;uniform float uA;uniform vec3 uSun;uniform float uGold;varying vec3 vW;
void main(){vec3 V=normalize(vW-cameraPosition);float rip=sin(vW.z*1.7)*.004+sin(vW.x*2.3+vW.z*.6)*.003;vec3 N=normalize(vec3(rip,1.,rip*.7));vec3 Rr=reflect(V,N);
vec2 uv=vec2(atan(Rr.x,-Rr.z)/6.2831853+.5,asin(clamp(Rr.y,-1.,1.))/3.14159265+.5);vec3 sk=texture2D(uSky,uv).rgb;
float sd=max(dot(Rr,uSun),0.);float sp=pow(sd,400.)*8.+pow(sd,30.)*.35;
float fr=.05+.95*pow(1.-max(-V.y,0.),5.);
vec3 c=vec3(.01,.014,.035)+(sk*1.6+vec3(1.,.85,.6)*sp)*(.3+.7*fr);c=mix(c,c*vec3(1.4,1.05,.6),uGold*.6);
float ex=uHalf-abs(vW.x);float a=smoothstep(0.,.35,ex)*(1.-smoothstep(10.,24.,vW.z))*smoothstep(-uLen-40.,-uLen-8.,vW.z)*exp(-length(vW-cameraPosition)*.006);
gl_FragColor=vec4(c,a*uA);
#include <colorspace_fragment>
}`;
    const FLAME_VS = 'attribute float fl;varying float vF;varying vec3 vC;varying vec3 vN;varying vec3 vV;void main(){vF=fl;\n#ifdef USE_INSTANCING_COLOR\nvC=instanceColor;\n#else\nvC=vec3(1.);\n#endif\nvec4 mv=modelViewMatrix*instanceMatrix*vec4(position,1.);vN=normalize(mat3(modelViewMatrix*instanceMatrix)*normal);vV=-mv.xyz;gl_Position=projectionMatrix*mv;}';
    const FLAME_FS = 'uniform float uT;varying float vF;varying vec3 vC;varying vec3 vN;varying vec3 vV;void main(){float t=vF;float fr=abs(dot(normalize(vN),normalize(vV)));float fl=.78+.22*sin(uT*57.+t*23.)*sin(uT*31.+t*9.);float a=pow(1.-t,1.6)*fl*(.35+.65*fr);vec3 c=mix(vec3(1.,.97,.9)*1.6,vC,smoothstep(.0,.4,t));gl_FragColor=vec4(c*a*1.5,1.);}';
    const DECAL_VS = 'attribute float aCell;varying vec2 vUv;void main(){vUv=(uv+vec2(mod(aCell,8.),3.-floor(aCell/8.)))/vec2(8.,4.);gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}';
    const DECAL_FS = 'uniform sampler2D map;varying vec2 vUv;void main(){vec4 c=texture2D(map,vUv);if(c.a<.4)discard;gl_FragColor=vec4(c.rgb*.9,c.a);\n#include <colorspace_fragment>\n}';
    const PART_VS = 'attribute float sz;attribute float al;attribute vec3 cl;uniform float uPx;varying float vA;varying vec3 vC;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=sz*uPx*(260./max(.5,-mv.z));vA=al;vC=cl;}';
    const PART_FS = 'varying float vA;varying vec3 vC;void main(){vec2 p=gl_PointCoord-.5;float r=length(p);float a=smoothstep(.5,0.,r);a*=a;if(vA<.003)discard;gl_FragColor=vec4(vC*a*vA,1.);}';
    const SMOKE_FS = 'varying float vA;varying vec3 vC;void main(){vec2 p=gl_PointCoord-.5;float r=length(p);float a=smoothstep(.5,.1,r)*vA;if(a<.003)discard;gl_FragColor=vec4(vC,a);}';
    const BEAM_FS = 'uniform float uA;varying vec2 vUv;void main(){float a=pow(vUv.y,1.6)*uA*(.6+.4*(1.-abs(vUv.x-.5)*2.));gl_FragColor=vec4(vec3(1.,.86,.55)*a,1.);}';
    /* instanced engine trails (additive): white-hot at the nozzle, player colour, fading to nothing */
    const TRAIL_VS = 'varying vec2 vUv;varying vec3 vC;void main(){vUv=uv;\n#ifdef USE_INSTANCING_COLOR\nvC=instanceColor;\n#else\nvC=vec3(1.);\n#endif\ngl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}';
    const TRAIL_FS = 'varying vec2 vUv;varying vec3 vC;void main(){float s=1.-vUv.y;float w=1.-pow(abs(vUv.x-.5)*2.,1.6);float a=pow(s,1.7)*w;vec3 c=mix(vC,vec3(1.)*max(max(vC.r,vC.g),vC.b),pow(s,7.)*.9);gl_FragColor=vec4(c*a,1.);}';
    /* shield bubble: fresnel rim + moving hex shimmer */
    const SHIELD_VS = 'varying vec3 vN;varying vec3 vV;varying vec3 vP;varying vec3 vC;void main(){vP=position;\n#ifdef USE_INSTANCING_COLOR\nvC=instanceColor;\n#else\nvC=vec3(1.);\n#endif\nvec4 mv=modelViewMatrix*instanceMatrix*vec4(position,1.);vN=normalize(mat3(modelViewMatrix*instanceMatrix)*normal);vV=-mv.xyz;gl_Position=projectionMatrix*mv;}';
    const SHIELD_FS = `uniform float uT;varying vec3 vN;varying vec3 vV;varying vec3 vP;varying vec3 vC;
void main(){float fr=pow(1.-abs(dot(normalize(vN),normalize(vV))),2.4);
vec2 q=vec2(atan(vP.x,vP.z)*3.,vP.y*5.);vec2 g=abs(fract(q+vec2(.5*step(1.,mod(floor(q.y),2.)),0.))-.5);float hex=smoothstep(.42,.5,max(g.x,g.y));
float wave=.5+.5*sin(vP.y*9.-uT*5.);
float a=fr*1.1+hex*(.12+.5*fr)*wave+.04;
gl_FragColor=vec4(vec3(.45,.85,1.)*a*vC.r+vec3(1.)*fr*vC.g,1.);}`;
    const SPEED_VS = 'attribute vec4 a;uniform float uTr;uniform float uLen;uniform float uOp;varying float vA;void main(){float z=-90.+mod(a.z+uTr,90.);vec3 p=vec3(a.x,a.y,z-a.w*uLen);vA=uOp*smoothstep(-90.,-60.,z)*(1.-smoothstep(-5.,-.5,z))*(1.-a.w);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}';
    const SPEED_FS = 'varying float vA;void main(){gl_FragColor=vec4(vec3(.75,.86,1.)*vA,1.);}';

    /* ---------------------------------------------------------------- small helpers */
    function glowTex(T, stops, S) {
        const c = D.createElement('canvas'); c.width = c.height = S || 256; const g = c.getContext('2d'), r = c.width / 2;
        const q = g.createRadialGradient(r, r, 0, r, r, r); stops.forEach((s) => q.addColorStop(s[0], s[1])); g.fillStyle = q; g.fillRect(0, 0, c.width, c.height);
        const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
    }
    function labelTex(T, text, me) {
        const c = D.createElement('canvas'); c.width = 512; c.height = 112; const g = c.getContext('2d');
        g.font = '800 52px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
        let s = text; while (g.measureText(s).width > 430 && s.length > 3) s = s.slice(0, -2) + '…';
        const tw = Math.min(500, g.measureText(s).width + 60), x0 = (512 - tw) / 2;
        g.beginPath(); if (g.roundRect) g.roundRect(x0, 10, tw, 92, 46); else g.rect(x0, 10, tw, 92);
        g.fillStyle = me ? 'rgba(60,32,4,.82)' : 'rgba(8,10,24,.7)'; g.fill(); g.lineWidth = 4; g.strokeStyle = me ? '#ffd27a' : 'rgba(255,255,255,.22)'; g.stroke();
        g.fillStyle = me ? '#ffe3a8' : '#eef2ff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 256, 58);
        const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
    }
    /* one sleek procedural ship, nose toward -Z, ~2.4 long, 2.7 wide */
    function shipGeos(T) {
        const ni = (g) => { let x = g.index ? g.toNonIndexed() : g; Object.keys(x.attributes).forEach((k) => { if (k !== 'position' && k !== 'normal' && k !== 'uv') x.deleteAttribute(k); }); x.clearGroups(); return x; };
        const merge = (arr) => T.mergeGeometries(arr.map(ni), false);
        const prof = [[0, 1.3], [.07, 1.18], [.16, .92], [.25, .55], [.31, .15], [.34, -.3], [.32, -.7], [.27, -.95], [.18, -1.02], [0, -1.02]].map((p) => new T.Vector2(p[0], p[1]));
        const fus = new T.LatheGeometry(prof, 28); fus.rotateX(-Math.PI / 2); fus.scale(1.12, .7, 1);
        const wing = (s) => {
            const sh = new T.Shape(); sh.moveTo(.22 * s, -.25); sh.lineTo(1.28 * s, .5); sh.lineTo(1.34 * s, .72); sh.lineTo(.22 * s, .78); sh.closePath();
            const g = new T.ExtrudeGeometry(sh, { depth: .035, bevelEnabled: true, bevelThickness: .02, bevelSize: .025, bevelSegments: 2, curveSegments: 4 });
            g.rotateX(Math.PI / 2); g.translate(0, -.02, 0); return g;
        };
        const canard = (s) => {
            const sh = new T.Shape(); sh.moveTo(.18 * s, -.55); sh.lineTo(.55 * s, -.28); sh.lineTo(.56 * s, -.2); sh.lineTo(.18 * s, -.22); sh.closePath();
            const g = new T.ExtrudeGeometry(sh, { depth: .02, bevelEnabled: true, bevelThickness: .01, bevelSize: .015, bevelSegments: 1 }); g.rotateX(Math.PI / 2); g.translate(0, .02, 0); return g;
        };
        const hull = merge([fus, wing(1), wing(-1), canard(1), canard(-1)]);
        const fin = (() => { const sh = new T.Shape(); sh.moveTo(.3, .12); sh.lineTo(.82, .62); sh.lineTo(.98, .64); sh.lineTo(.98, .12); sh.closePath(); const g = new T.ExtrudeGeometry(sh, { depth: .04, bevelEnabled: true, bevelThickness: .015, bevelSize: .02, bevelSegments: 2 }); g.rotateY(-Math.PI / 2); g.translate(.02, 0, 0); return g; })();
        const pod = (x) => { const g = new T.CapsuleGeometry(.12, .62, 6, 16); g.rotateX(Math.PI / 2); g.translate(x, -.03, .62); return g; };
        const tip = (x) => { const g = new T.CapsuleGeometry(.045, .5, 4, 10); g.rotateX(Math.PI / 2); g.translate(x, -.02, .5); return g; };
        const accent = merge([fin, pod(.44), pod(-.44), tip(1.3), tip(-1.3)]);
        const can = new T.SphereGeometry(1, 24, 14); can.scale(.17, .13, .42); can.translate(0, .15, -.32);
        const noz = merge([0.44, -0.44].map((x) => { const g = new T.SphereGeometry(.105, 14, 8); g.scale(1, 1, .45); g.translate(x, -.03, 1.0); return g; }).concat([(() => { const g = new T.SphereGeometry(.12, 14, 8); g.scale(1.1, .7, .4); g.translate(0, 0, 1.0); return g; })()]));
        const trail = merge([0.44, -0.44].flatMap((x) => [0, Math.PI / 2].map((r) => { const g = new T.PlaneGeometry(.26, 1, 1, 1); g.rotateX(Math.PI / 2); g.translate(0, 0, .5); g.rotateZ(r); g.translate(x, -.03, 0); return g; })));
        [fus].forEach((g) => g.dispose());
        return { hull, accent, can, noz, trail };
    }

    /* ---------------------------------------------------------------- the 3D view */
    function build(cv) {
        const T = W.THREE, host = cv.parentElement || D.body, RED = !!G3.REDUCED;
        const st = G3.stage(host, { fov: 58, far: 4200, near: .1, shadows: false, exposure: 1.05, envIntensity: .5, bloom: { strength: .7, radius: .5, threshold: .62 } });
        const low = st.tier === 'low';
        const scene = st.scene, cam = st.camera, R = st.renderer;
        const disposeList = [];
        let alive = true, closedAt = 0;
        try {
            host.insertBefore(st.canvas, cv); cv.style.display = 'none';
            G3.ui.css();
            scene.add(cam);

            /* nebula bake */
            const bw = low ? 512 : 1024, rt = new T.WebGLRenderTarget(bw, bw / 2, { depthBuffer: false, type: T.HalfFloatType });
            disposeList.push(rt);
            { const bs = new T.Scene(), bq = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: NEB_FS, depthTest: false, depthWrite: false }));
                bs.add(bq); R.setRenderTarget(rt); R.render(bs, new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)); R.setRenderTarget(null); bq.geometry.dispose(); bq.material.dispose(); }
            const U = { gold: { value: 0 }, t: { value: 0 } };
            const sky = new T.Mesh(new T.SphereGeometry(1800, 48, 24), new T.ShaderMaterial({ uniforms: { map: { value: rt.texture }, uGold: U.gold }, vertexShader: SKY_VS, fragmentShader: SKY_FS, side: T.BackSide, depthWrite: false }));
            sky.renderOrder = -3; sky.frustumCulled = false; scene.add(sky);

            /* stars */
            const NS = low ? 1600 : 4200, sp = new Float32Array(NS * 3), ss = new Float32Array(NS), sph = new Float32Array(NS), sc = new Float32Array(NS * 3);
            const ca = new T.Color(), cb = new T.Color();
            for (let i = 0; i < NS; i++) {
                const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, r = Math.sqrt(1 - u * u);
                sp[i * 3] = r * Math.cos(a) * 1600; sp[i * 3 + 1] = u * 1600; sp[i * 3 + 2] = r * Math.sin(a) * 1600;
                const k = Math.random(); ss[i] = 1.0 + Math.pow(Math.random(), 9) * 3.4; sph[i] = Math.random();
                ca.set(k < .2 ? '#9fc3ff' : k < .75 ? '#f2f5ff' : k < .93 ? '#ffe6c2' : '#ffb98a'); sc[i * 3] = ca.r; sc[i * 3 + 1] = ca.g; sc[i * 3 + 2] = ca.b;
            }
            const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3)); sg.setAttribute('sz', new T.BufferAttribute(ss, 1)); sg.setAttribute('ph', new T.BufferAttribute(sph, 1)); sg.setAttribute('col', new T.BufferAttribute(sc, 3));
            const starU = { uT: U.t, uPx: { value: R.getPixelRatio() } };
            const stars = new T.Points(sg, new T.ShaderMaterial({ uniforms: starU, vertexShader: STAR_VS, fragmentShader: STAR_FS, blending: T.AdditiveBlending, depthWrite: false, transparent: true }));
            stars.frustumCulled = false; stars.renderOrder = -2; scene.add(stars);

            /* sun (the race goal, far ahead) */
            const sunDir = new T.Vector3(.2, .14, -1).normalize(), plDir = new T.Vector3(.78, .32, .54).normalize();
            const sunHalo = new T.Sprite(new T.SpriteMaterial({ map: glowTex(T, [[0, 'rgba(255,240,210,1)'], [.08, 'rgba(255,214,150,.9)'], [.25, 'rgba(255,150,70,.35)'], [.55, 'rgba(255,100,50,.08)'], [1, 'rgba(255,80,40,0)']]), blending: T.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false }));
            sunHalo.scale.setScalar(520); sunHalo.renderOrder = -1; scene.add(sunHalo);
            const sunCore = new T.Sprite(new T.SpriteMaterial({ map: glowTex(T, [[0, '#ffffff'], [.35, 'rgba(255,248,225,1)'], [.5, 'rgba(255,220,150,.6)'], [1, 'rgba(255,200,120,0)']], 128), blending: T.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false }));
            sunCore.scale.setScalar(70); sunCore.renderOrder = -1; scene.add(sunCore);

            /* ringed gas giant */
            const PR = 96, PC = new T.Vector3(-175, 92, -980);
            const planet = new T.Mesh(new T.SphereGeometry(PR, 96, 64), new T.ShaderMaterial({ uniforms: { uSun: { value: plDir }, uA: { value: new T.Color('#c98a5a') }, uB: { value: new T.Color('#f1d7ae') }, uC: { value: new T.Color('#7a4a3a') }, uT: U.t }, vertexShader: PLANET_VS, fragmentShader: PLANET_FS }));
            planet.position.copy(PC); planet.rotation.set(.35, 0, -.42); scene.add(planet);
            const ring = new T.Mesh(new T.RingGeometry(PR * 1.3, PR * 2.45, 180, 1), new T.ShaderMaterial({ uniforms: { uSun: { value: plDir }, uC: { value: PC }, uR: { value: PR } }, vertexShader: RING_VS, fragmentShader: RING_FS, transparent: true, depthWrite: false, side: T.DoubleSide }));
            ring.position.copy(PC); ring.rotation.set(-Math.PI / 2 + .32, .18, -.42); scene.add(ring);
            const moon = new T.Mesh(new T.SphereGeometry(9, 32, 20), new T.MeshStandardMaterial({ color: '#8b8fa3', roughness: .95, metalness: 0 }));
            moon.position.set(-40, 40, -760); scene.add(moon);

            /* light */
            const key = new T.DirectionalLight(0xfff0dc, 2.8); key.position.copy(sunDir).multiplyScalar(50); scene.add(key);
            const fill = new T.DirectionalLight(0x7fb8ff, .9); fill.position.set(-.4, .5, 1); scene.add(fill);
            const under = new T.DirectionalLight(0x9a6cff, .5); under.position.set(.3, -1, .2); scene.add(under);
            scene.add(new T.HemisphereLight(0x5a6cff, 0x120818, .3));

            /* track + gates */
            const trU = { uSp: { value: 3 }, uLn: { value: 6 }, uHalf: { value: 10 }, uScroll: { value: 0 }, uGold: U.gold, uLen: { value: L } };
            const tg = new T.PlaneGeometry(1, 1, 1, 1); tg.rotateX(-Math.PI / 2);
            const track = new T.Mesh(tg, new T.ShaderMaterial({ uniforms: trU, vertexShader: TRACK_VS, fragmentShader: TRACK_FS, blending: T.AdditiveBlending, depthWrite: false, transparent: true, side: T.DoubleSide }));
            track.position.set(0, -.62, -L / 2 + 5); track.scale.set(20, 1, L + 60); track.renderOrder = 1; scene.add(track);
            const gateMat = new T.MeshBasicMaterial({ color: 0x5fb8ff, blending: T.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false, opacity: .85 });
            const gates = new T.InstancedMesh(new T.TorusGeometry(1, .022, 8, 128, Math.PI), gateMat, 4); gates.frustumCulled = false; scene.add(gates);
            const finMat = new T.MeshBasicMaterial({ color: 0xffe2a8, blending: T.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false });
            const finGate = new T.Mesh(new T.TorusGeometry(1, .05, 10, 160, Math.PI), finMat); scene.add(finGate);
            const finPost = new T.InstancedMesh(new T.CylinderGeometry(.09, .09, 1, 12), new T.MeshPhysicalMaterial({ color: '#dfe6f5', metalness: 1, roughness: .25, clearcoat: 1 }), 2); scene.add(finPost);

            /* ships — every part is one InstancedMesh, so 30 ships cost the same draw calls as 1 */
            const G = shipGeos(T);
            const mHull = new T.MeshPhysicalMaterial({ color: '#a9b3c8', metalness: .88, roughness: .3, clearcoat: 1, clearcoatRoughness: .12, envMapIntensity: 1.2 });
            const mAcc = new T.MeshPhysicalMaterial({ color: '#ffffff', metalness: .55, roughness: .3, clearcoat: 1, clearcoatRoughness: .08, emissive: '#000000' });
            const mCan = new T.MeshPhysicalMaterial({ color: '#0b1a36', metalness: .2, roughness: .04, clearcoat: 1, envMapIntensity: 2.2, emissive: '#0d3a6e', emissiveIntensity: .35 });
            const mNoz = new T.MeshBasicMaterial({ color: '#ffffff', blending: T.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false });
            const mTrail = new T.ShaderMaterial({ vertexShader: TRAIL_VS, fragmentShader: TRAIL_FS, blending: T.AdditiveBlending, transparent: true, depthWrite: false, side: T.DoubleSide });
            const shU = { uT: U.t };
            const mShield = new T.ShaderMaterial({ uniforms: shU, vertexShader: SHIELD_VS, fragmentShader: SHIELD_FS, blending: T.AdditiveBlending, transparent: true, depthWrite: false });
            const mAura = new T.MeshBasicMaterial({ color: '#ffffff', blending: T.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false });
            const IM = (g, m, ord) => { const x = new T.InstancedMesh(g, m, MAXN); x.count = 0; x.frustumCulled = false; if (ord) x.renderOrder = ord; scene.add(x); return x; };
            const iHull = IM(G.hull, mHull), iAcc = IM(G.accent, mAcc), iCan = IM(G.can, mCan), iNoz = IM(G.noz, mNoz, 3), iTrail = IM(G.trail, mTrail, 4);
            const iShield = IM(new T.SphereGeometry(1, 32, 18), mShield, 5), iAura = IM(new T.TorusGeometry(.78, .03, 8, 64), mAura, 5);
            const white = new T.Color(1, 1, 1); for (let i = 0; i < MAXN; i++) { iAcc.setColorAt(i, white); iNoz.setColorAt(i, white); iTrail.setColorAt(i, white); iShield.setColorAt(i, white); iAura.setColorAt(i, white); }
            const insts = [iHull, iAcc, iCan, iNoz, iTrail, iShield, iAura];

            /* my marker: a soft gold halo under my ship */
            const meRing = new T.Mesh(new T.PlaneGeometry(3.4, 3.4), new T.MeshBasicMaterial({ map: glowTex(T, [[0, 'rgba(255,210,120,0)'], [.5, 'rgba(255,210,120,0)'], [.62, 'rgba(255,214,130,.9)'], [.7, 'rgba(255,190,90,.25)'], [1, 'rgba(255,170,60,0)']], 128), blending: T.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false }));
            meRing.geometry.rotateX(-Math.PI / 2); meRing.visible = false; scene.add(meRing);
            /* 50/50 scan burst (mine only) */
            const scan = new T.Mesh(new T.TorusGeometry(1, .04, 8, 96), new T.MeshBasicMaterial({ color: '#8fe6ff', blending: T.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false }));
            scan.visible = false; scene.add(scan);

            /* speed lines, attached to the camera */
            const NL = low ? 90 : RED ? 60 : 240, la = new Float32Array(NL * 8), lp = new Float32Array(NL * 6);
            for (let i = 0; i < NL; i++) { const a = Math.random() * Math.PI * 2, r = 2.5 + Math.pow(Math.random(), .7) * 13, x = Math.cos(a) * r, y = Math.sin(a) * r * .75, z = Math.random() * 90; for (let e = 0; e < 2; e++) { la.set([x, y, z, e], i * 8 + e * 4); } }
            const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(lp, 3)); lg.setAttribute('a', new T.BufferAttribute(la, 4));
            const spU = { uTr: { value: 0 }, uLen: { value: 2 }, uOp: { value: .2 } };
            const speed = new T.LineSegments(lg, new T.ShaderMaterial({ uniforms: spU, vertexShader: SPEED_VS, fragmentShader: SPEED_FS, blending: T.AdditiveBlending, transparent: true, depthWrite: false }));
            speed.frustumCulled = false; speed.renderOrder = 6; cam.add(speed);

            /* podium */
            const pod = new T.Group(); pod.position.set(0, -.6, PZ); pod.visible = false; scene.add(pod);
            const PH = [2.2, 1.5, 1.0], PX = [0, -3.4, 3.4], PCOL = ['#ffcf5a', '#dfe6f2', '#e0915a'];
            const pedestals = PH.map((h, i) => {
                const pr = [[0, 0], [1.28, 0], [1.4, .1], [1.42, h - .14], [1.3, h], [0, h]].map((p) => new T.Vector2(p[0], p[1]));
                const m = new T.Mesh(new T.LatheGeometry(pr, 64), new T.MeshPhysicalMaterial({ color: PCOL[i], metalness: 1, roughness: .22, clearcoat: 1, clearcoatRoughness: .1 }));
                const num = new T.Mesh(new T.PlaneGeometry(.9, .9), new T.MeshBasicMaterial({ map: G3.H.textTex(T, String(i + 1), { color: '#ffffff', stroke: 'rgba(0,0,0,.35)' }), transparent: true, depthWrite: false, toneMapped: false }));
                num.position.set(0, h * .5, 1.44); m.add(num);
                const top = new T.Mesh(new T.CircleGeometry(1.25, 48), new T.MeshBasicMaterial({ color: PCOL[i], blending: T.AdditiveBlending, transparent: true, opacity: .35, depthWrite: false, toneMapped: false }));
                top.rotation.x = -Math.PI / 2; top.position.y = h + .01; m.add(top);
                m.position.x = PX[i]; m.userData.h = h; pod.add(m); return m;
            });
            const podGlow = new T.Sprite(new T.SpriteMaterial({ map: glowTex(T, [[0, 'rgba(255,210,140,.55)'], [.4, 'rgba(255,170,90,.15)'], [1, 'rgba(255,150,60,0)']], 128), blending: T.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false }));
            podGlow.scale.set(16, 10, 1); podGlow.position.set(0, 2.4, -1.5); pod.add(podGlow);

            /* ---------------- state */
            const ships = new Map(); let seen = 0, list = [], meId = '', nq = 10, top3 = new Set(), lay = { ln: 1, sp: 3, sc: 1, decks: 1 };
            let ui = 'home', goldF = false, region = { s: .2, e: .66 }, lastRev = -1, lastQ = -1, endShown = false, podIds = [], tNow = 0, travel = 0, boostAmt = 0, measureT = 0, focusX = 0, focusY = 0, demo = false, endT = 0, orbit = 0;
            const gold = G3.spring(0, { k: 30, c: 11 }), fovS = G3.spring(58, { k: 90, c: 13 }), offX = G3.spring(0, 'gentle'), offY = G3.spring(0, { k: 60, c: 16 });
            offX.c = 16;
            const camP = { x: G3.spring(0, { k: 22, c: 9.5 }), y: G3.spring(3, { k: 22, c: 9.5 }), z: G3.spring(9, { k: 22, c: 9.5 }) };
            const camL = { x: G3.spring(0, { k: 30, c: 11 }), y: G3.spring(0, { k: 30, c: 11 }), z: G3.spring(-10, { k: 30, c: 11 }) };
            const podS = G3.spring(0, { k: 70, c: 12 });
            const RCC = RC.map((c) => new T.Color(c)), CG = new T.Color(1, .8, .35), CRD = new T.Color(1, .25, .3), c2 = new T.Color();
            const v1 = new T.Vector3(), v2 = new T.Vector3(), vS = new T.Vector3(), q = new T.Quaternion(), eu = new T.Euler(), m4 = new T.Matrix4(), m5 = new T.Matrix4(), col = new T.Color(), vLook = new T.Vector3();
            const labH = () => 25 / Math.max(300, st.h) * 2 * Math.tan(fovS.x * Math.PI / 360);

            function mkShip(p) {
                const s = { id: p.id, idx: seen++, name: '', type: '', c: 0, score: 0, born: tNow,
                    x: G3.spring(0, { k: 26, c: 10 }), y: G3.spring(0, { k: 26, c: 10 }), z: G3.spring(4, { k: 16, c: 8 }), kick: G3.spring(0, { k: 60, c: 7 }), roll: G3.spring(0, { k: 80, c: 9 }),
                    thrust: 0, wob: 0, shield: G3.spring(0, { k: 160, c: 16 }), shFlash: 0, x2: G3.spring(0, { k: 160, c: 16 }), ph: Math.random() * 6.28, label: null, labKey: '', px: 0, py: 0, pz: 0, lastX: 0, bank: 0, red: 0, gold: 0 };
                s.z.set(4); return s;
            }
            function setLabel(s) {
                const key = (ICO[s.type] || '🚀') + ' ' + s.name + (s.id === meId ? '|me' : '');
                if (s.labKey === key) return; s.labKey = key;
                if (!s.label) { s.label = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: true, sizeAttenuation: false, toneMapped: false })); s.label.renderOrder = 8; s.label.center.set(.5, 0); scene.add(s.label); }
                if (s.label.material.map) s.label.material.map.dispose();
                s.label.material.map = labelTex(T, key.replace('|me', ''), s.id === meId); s.label.material.needsUpdate = true;
            }
            function dropShip(s) { if (s.label) { scene.remove(s.label); if (s.label.material.map) s.label.material.map.dispose(); s.label.material.dispose(); } ships.delete(s.id); }
            function layout() {
                const ids = Array.from(ships.values()).sort((a, b) => a.idx - b.idx), N = ids.length; if (!N) return;
                const decks = N > 12 ? 2 : 1, ln = Math.ceil(N / decks), spc = N === 1 ? 3 : Math.min(3.1, Math.max(1.9, 34 / ln)), sc = clamp(spc / 3, .64, 1);
                lay = { ln, sp: spc, sc, decks };
                const mi = ids.findIndex((s) => s.id === meId); if (mi >= 0) { const me = ids.splice(mi, 1)[0]; ids.splice(decks === 2 ? Math.floor(ln / 2) : Math.floor(N / 2), 0, me); }
                ids.forEach((s, i) => { const lane = i % ln, deck = Math.floor(i / ln); s.lx = (lane - (ln - 1) / 2) * spc; s.ly = deck * 1.75; });
                trU.uSp.value = spc; trU.uLn.value = ln; trU.uHalf.value = ln * spc / 2 + 1.1; track.scale.x = trU.uHalf.value * 2 + .2;
                const gr = trU.uHalf.value + .4;
                for (let k = 0; k < 4; k++) { m4.compose(v1.set(0, -.62, -L * (k + 1) / 5), q.identity(), vS.set(gr, gr * .55, gr)); gates.setMatrixAt(k, m4); }
                gates.instanceMatrix.needsUpdate = true;
                finGate.position.set(0, -.62, -L); finGate.scale.set(gr + .3, (gr + .3) * .62, 1);
                for (let k = 0; k < 2; k++) { m4.compose(v1.set((k ? 1 : -1) * (gr + .3), .2, -L), q.identity(), vS.set(1, 1.7, 1)); finPost.setMatrixAt(k, m4); } finPost.instanceMatrix.needsUpdate = true;
            }

            /* ---------------- effects */
            function boostShip(s, x2) {
                s.kick.v -= RED ? 4 : 16; s.thrust = x2 ? 2.2 : 1.6; s.roll.v += (Math.random() < .5 ? -1 : 1) * 6;
                if (x2) s.x2.to(1);
                G3.fx.sparks(st, v1.set(s.px, s.py, s.pz + .9 * lay.sc), x2 ? 0xffd27a : RCC[s.c % 8].getHex(), low ? 10 : 22);
            }
            function stallShip(s, saved) {
                if (saved) { s.shield.to(1); s.shFlash = 1; s.kick.v += 3; return; }
                s.kick.v += RED ? 2 : 7; s.wob = 1; s.thrust = -.9; s.red = 1;
                G3.fx.sparks(st, v1.set(s.px, s.py + .1, s.pz), 0xff5d6c, low ? 8 : 18);
            }
            function myScreen() { const me = ships.get(meId); if (!me) return null; const p = st.toScreen(v1.set(me.px, me.py + .9 * lay.sc, me.pz)); return p.z < 1 ? p : null; }
            function onReveal(o) {
                if (!o || !o.res) return;
                for (const id in o.res) {
                    const s = ships.get(id); if (!s) continue; const r = o.res[id];
                    if (r[4] === 'sh') s.shield.to(1);
                    if (r[0]) boostShip(s, r[4] === 'x2'); else stallShip(s, r[4] === 'sh' && r[1] > 0);
                    if (id === meId) {
                        const p = myScreen();
                        if (p) G3.ui.float(host, p.x, p.y - 10, r[1] ? '+' + r[1] : r[3] < 0 ? 'Too slow' : 'Stalled', r[0] ? '#ffe08a' : r[1] ? '#8fd3ff' : '#ff9aac');
                        if (!r[0]) { st.shake(r[1] ? .06 : .16); if (!r[1]) G3.sfx.thud(); }
                    }
                }
            }
            function onQuestion() { ships.forEach((s) => { s.shield.to(0); s.x2.to(0); }); }
            function onEnd() {
                const R2 = GRS(); if (!R2 || !R2.end) return; endShown = true; endT = 0; orbit = 0;
                podIds = R2.end.rows.slice(0, 3).map((r) => r[0]);
                pod.visible = true; podS.set(0); podS.to(1);
                pod.position.z = PZ;
                const at = () => v1.set(0, PH[0] + 1.4, PZ);
                setTimeout(() => { if (alive && endShown) { G3.fx.confetti(st, at(), { n: 160, speed: 5, up: 1.2 }); G3.sfx.win(); } }, 900);
                setTimeout(() => { if (alive && endShown) G3.fx.confetti(st, at().setX(-3), { n: 90, speed: 4 }); }, 1700);
                setTimeout(() => { if (alive && endShown) G3.fx.confetti(st, at().setX(3), { n: 90, speed: 4 }); }, 2300);
            }

            /* ---------------- the frame */
            function update(dt, now) {
                if (!alive) return;
                const R2 = GRS();
                if (!cv.isConnected || (R2 && !R2.open)) { if (!closedAt) closedAt = now; if ((!cv.isConnected || now - closedAt > 520) && !api._bye) { api._bye = 1; setTimeout(api.destroy, 0); return; } } else closedAt = 0;
                tNow += dt; U.t.value = tNow; starU.uPx.value = R.getPixelRatio();
                const isQ = /^(hq|pq|hrev|prev)$/.test(ui), isEnd = ui === 'pend' || ui === 'hend';
                gold.to(goldF ? 1 : 0); U.gold.value = gold.step(dt);
                gateMat.color.setRGB(.37 + .63 * U.gold.value, .72 + .1 * U.gold.value, 1 - .7 * U.gold.value);

                /* game events from gr-js state */
                if (R2) {
                    if (R2.q && R2.q.i !== lastQ && /^(hq|pq)$/.test(ui)) { lastQ = R2.q.i; onQuestion(); }
                    if (R2.rev && R2.rev.i !== lastRev && /^(hrev|prev)$/.test(ui)) { lastRev = R2.rev.i; onReveal(R2.rev); }
                    if (isEnd && !endShown) onEnd();
                    if (!isEnd && endShown) { endShown = false; podS.to(0); }
                    const me = ships.get(meId);
                    if (me && ui === 'pq') {
                        me.shield.to(R2.arm === 'sh' ? 1 : 0); me.x2.to(R2.arm === 'x2' ? 1 : 0);
                        if (R2.hide && R2.hide.length && !me.ffDone) { me.ffDone = R2.q ? R2.q.i + 1 : 1; scan.visible = true; scan.userData.t = 0; G3.sfx.whoosh(); }
                    }
                    if (me && me.ffDone && R2.q && me.ffDone !== R2.q.i + 1 && !(R2.hide && R2.hide.length)) me.ffDone = 0;
                }
                if (!endShown && pod.visible && podS.x < .01) pod.visible = false;

                /* travel feel */
                boostAmt *= Math.pow(.25, dt);
                const spd = 26 + boostAmt * 110 + (isEnd ? -18 : 0);
                travel += dt * spd; spU.uTr.value = travel; spU.uLen.value = 1.5 + boostAmt * 9; spU.uOp.value = (RED ? .1 : .2) + boostAmt * .9;
                trU.uScroll.value = travel * .02;

                /* ships */
                const N = ships.size, ps = podS.step(dt); let i = 0, me = null;
                pod.scale.set(1, Math.max(.001, ps), 1); podGlow.material.opacity = ps;
                const showAll = N <= 12, lh = labH();
                ships.forEach((s) => {
                    if (s.id === meId) me = s;
                    let tx = s.lx || 0, ty = s.ly || 0, tz = -clamp(s.score / (Math.max(1, nq) * 1050), 0, 1) * L;
                    const pi = endShown ? podIds.indexOf(s.id) : -1;
                    if (pi >= 0) { tx = PX[pi]; ty = PH[pi] - .6 + .75; tz = PZ; }
                    else if (endShown) { tz = Math.min(tz, -L * .2); }
                    if (demo) { tx = (s.idx % 3 - 1) * 2.8; tz = (s.idx % 3 === 1 ? -1.6 : 0); ty = Math.sin(tNow * .7 + s.idx) * .25; }
                    s.x.to(tx); s.y.to(ty); s.z.to(tz);
                    const x = s.x.step(dt), y = s.y.step(dt), z = s.z.step(dt) + s.kick.step(dt);
                    s.kick.to(0);
                    const vx = (x - s.lastX) / Math.max(dt, 1e-3); s.lastX = x; s.bank += (clamp(-vx * .25, -.7, .7) - s.bank) * Math.min(1, dt * 6);
                    s.thrust += (0 - s.thrust) * Math.min(1, dt * 1.6); s.wob *= Math.pow(.18, dt); s.red *= Math.pow(.2, dt); s.shFlash *= Math.pow(.1, dt);
                    const age = clamp((tNow - s.born) * 1.6, 0, 1), sc = lay.sc * (pi >= 0 ? 1.1 : 1) * G3.ease.back(age);
                    const bob = Math.sin(tNow * 1.4 + s.ph) * .09 * (RED ? .3 : 1), r = s.roll.step(dt) + s.bank + Math.sin(tNow * .9 + s.ph) * .05 + Math.sin(tNow * 24) * s.wob * .45;
                    s.roll.to(0);
                    const pitch = -s.thrust * .05 + Math.sin(tNow * 1.1 + s.ph) * .02 + (pi >= 0 ? .08 : 0), yaw = Math.sin(tNow * .6 + s.ph) * .03 + s.wob * Math.sin(tNow * 13) * .12 + (pi >= 0 ? Math.sin(tNow * .8 + pi) * .25 : 0);
                    s.px = x; s.py = y + bob; s.pz = z;
                    eu.set(pitch, yaw, r); q.setFromEuler(eu); v1.set(x, s.py, z); vS.set(sc, sc, sc); m4.compose(v1, q, vS);
                    iHull.setMatrixAt(i, m4); iAcc.setMatrixAt(i, m4); iCan.setMatrixAt(i, m4); iAcc.setColorAt(i, RCC[s.c % 8]);
                    /* engine glow + trails */
                    const flick = s.thrust < 0 ? (Math.sin(tNow * 47 + s.ph) > 0 ? .25 : .9) : 1;
                    const thr = clamp(.75 + s.thrust * .6, .15, 2.6) * flick * (isEnd && pi < 0 ? .7 : 1);
                    col.copy(RCC[s.c % 8]);
                    if (s.x2.x > .02) col.lerp(CG, s.x2.x * .8);
                    if (s.red > .02) col.lerp(CRD, s.red);
                    c2.setRGB(col.r * .5 + .5, col.g * .5 + .5, col.b * .5 + .5).multiplyScalar(clamp(thr, .2, 1.6));
                    iNoz.setMatrixAt(i, m4); iNoz.setColorAt(i, c2);
                    const tl = (1.6 + thr * 2.4 + (s.thrust > 0 ? s.thrust * 3.2 : 0)) * (1 + .06 * Math.sin(tNow * 31 + s.ph));
                    m5.makeTranslation(0, 0, 1.0); m5.scale(vS.set(1 + thr * .25, 1 + thr * .25, tl)); m5.premultiply(m4);
                    iTrail.setMatrixAt(i, m5); iTrail.setColorAt(i, col.multiplyScalar(clamp(.45 + thr * .55, .1, 1.8)));
                    /* shield + x2 aura */
                    const shv = s.shield.step(dt), shs = shv < .01 ? 0 : sc * 1.75 * (.7 + .3 * shv) * (1 + s.shFlash * .25);
                    m4.compose(v1.set(x, s.py, z), q, vS.set(shs, shs * .62, shs * 1.12)); iShield.setMatrixAt(i, m4); iShield.setColorAt(i, col.setRGB(shv * (.9 + .25 * Math.sin(tNow * 6)), s.shFlash * 1.4, 0));
                    const xv = s.x2.step(dt), xs = xv < .01 ? 0 : sc * (1 + .08 * Math.sin(tNow * 8));
                    eu.set(0, 0, tNow * 2.5); q.setFromEuler(eu); m5.compose(v1.set(x, s.py, z + 1.05 * sc), q, vS.set(xs, xs, xs)); iAura.setMatrixAt(i, m5); iAura.setColorAt(i, col.setRGB(1.4 * xv, 1.0 * xv, .35 * xv));
                    /* label */
                    if (s.label) {
                        const vis = !demo && (endShown ? pi >= 0 : (showAll || s.id === meId || top3.has(s.id)));
                        s.label.visible = vis && age > .5;
                        if (vis) { s.label.position.set(x, s.py + .62 * sc + .25, z); s.label.scale.set(lh * 4.57, lh, 1); }
                    }
                    i++;
                });
                insts.forEach((im) => { im.count = i; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; });

                /* my marker + 50/50 scan */
                meRing.visible = !!me && !demo && !isEnd;
                if (me) { meRing.position.set(me.px, me.py - .45, me.pz + .1); const k = lay.sc * (1 + .05 * Math.sin(tNow * 3)); meRing.scale.set(k, 1, k); meRing.material.opacity = .65 + .2 * Math.sin(tNow * 3); }
                if (scan.visible) {
                    const t = (scan.userData.t = (scan.userData.t || 0) + dt), k = .5 + t * 7;
                    if (me) scan.position.set(me.px, me.py, me.pz); scan.scale.set(k, k, k); scan.rotation.x = Math.PI / 2; scan.material.opacity = Math.max(0, 1 - t / .7); if (t > .7) scan.visible = false;
                }

                /* camera: spring-follow my ship; spectate the pack when I am not racing (host screen) */
                let fx = 0, fy = 0, fz = 0, cx, cy, cz, lx, ly, lz;
                if (isEnd && endShown) {
                    endT += dt; orbit += dt * (RED ? .04 : .14);
                    const a = Math.sin(orbit) * .5, port = st.w / Math.max(1, st.h) < .8, rad = (port ? 19 : 14.5) - Math.min(2, endT * .6);
                    cx = Math.sin(a) * rad; cy = 4.4; cz = PZ + Math.cos(a) * rad; lx = 0; ly = 2.3; lz = PZ;
                } else if (demo || !N) {
                    orbit += dt * (RED ? .03 : .09);
                    const rd = st.w / Math.max(1, st.h) < .8 ? 14 : 10; cx = Math.sin(orbit) * rd; cy = 2.6 + Math.sin(orbit * .7) * .6; cz = Math.cos(orbit) * rd - .6; lx = 0; ly = .3; lz = -.6;
                } else if (me) {
                    fx = me.px; fy = me.py; fz = me.pz;
                    const port = st.w / Math.max(1, st.h) < .8 ? 1.22 : 1, back = (7.4 + (lay.decks - 1) * 1.4) * port, up = (2.7 + (lay.decks - 1) * .8) * port;
                    cx = fx * .85; cy = fy + up; cz = fz + back; lx = fx * .7; ly = fy + .35; lz = fz - 9;
                    if (ui === 'pcount' || ui === 'plobby') { cz = fz + back + 1.5; cy = fy + up + .4; }
                } else {
                    /* spectator: follow the leaders, wide shot */
                    let zs = 0, n = 0; ships.forEach((s) => { if (top3.has(s.id)) { zs += s.pz; n++; } }); fz = n ? zs / n : 0;
                    const w = trU.uHalf.value;
                    cx = 0; cy = 3.5 + w * .42; cz = fz + 7 + w * .95; lx = 0; ly = 0; lz = fz - 8;
                }
                camP.x.to(cx); camP.y.to(cy); camP.z.to(cz); camL.x.to(lx); camL.y.to(ly); camL.z.to(lz);
                cam.position.set(camP.x.step(dt), camP.y.step(dt), camP.z.step(dt)); vLook.set(camL.x.step(dt), camL.y.step(dt), camL.z.step(dt));
                cam.up.set(0, 1, 0); cam.lookAt(vLook);
                if (me && !isEnd && !RED) cam.rotateZ(-me.bank * .12);

                /* sky things follow the camera (infinitely far) */
                sky.position.copy(cam.position); stars.position.copy(cam.position);
                sunHalo.position.copy(sunDir).multiplyScalar(1400).add(cam.position); sunCore.position.copy(sunHalo.position);
                sunHalo.material.opacity = .9 + .1 * Math.sin(tNow * 1.7); sunHalo.material.color.setRGB(1, 1 - .1 * U.gold.value, 1 - .25 * U.gold.value);
                ring.rotation.z = -.42 + tNow * .002; planet.rotation.y = tNow * .006;

                /* lens: FOV kick on boost + view offset so the race sits in the free part of the screen */
                const fv = fovS.step(dt); fovS.to(58 + (st.w > st.h ? -4 : 0));
                measureT -= dt;
                if (measureT <= 0) {
                    measureT = .35; let ccx = st.w / 2, ccy = st.h * (region.s + region.e) / 2;
                    if (isQ) { const sp2 = D.querySelector('#gr-ui .grx-spacer'); if (sp2) { const b = sp2.getBoundingClientRect(), hb = host.getBoundingClientRect(); if (b.height > 70 && b.width > 120) { ccx = b.left - hb.left + b.width / 2; ccy = b.top - hb.top + b.height / 2; } } }
                    else if (ui === 'home') ccy = st.h * (st.w > st.h ? .3 : .2);
                    else if (ui === 'pcount' || ui === 'hcount') ccy = st.h * .68;
                    else if (isEnd) ccy = st.h * (st.w > st.h ? .3 : .25);
                    else ccy = st.h * .5;
                    focusX = st.w / 2 - ccx; focusY = st.h / 2 - ccy;
                }
                if (!api._m) { api._m = 1; offX.set(focusX); offY.set(focusY); }
                offX.to(focusX); offY.to(focusY);
                const ox = offX.step(dt), oy = offY.step(dt);
                if (Math.abs(cam.fov - fv) > .01 || cam.view === null || !cam.view || Math.abs(cam.view.offsetX - ox) > .05 || Math.abs(cam.view.offsetY - oy) > .05 || cam.view.fullWidth !== st.w || cam.view.fullHeight !== st.h) {
                    cam.fov = fv; cam.setViewOffset(st.w, st.h, ox, oy, st.w, st.h);
                }
            }
            st.add(update);

            const api = {
                set(lst, n, me) {
                    if (!alive) return;
                    lst = Array.isArray(lst) ? lst : []; nq = n || nq || 10;
                    const meChanged = me !== meId; meId = me || '';
                    let changed = meChanged;
                    if (!lst.length) {
                        if (!demo) { ships.forEach(dropShip); ships.clear(); demo = true; changed = true; ['d0', 'd1', 'd2'].forEach((id, k) => { const s = mkShip({ id }); s.c = [0, 4, 1][k]; s.type = 'ship'; s.idx = k; s.born = tNow - 2; ships.set(id, s); }); }
                    } else {
                        if (demo) { ships.forEach(dropShip); ships.clear(); demo = false; changed = true; }
                        const ids = new Set();
                        lst.forEach((p) => {
                            ids.add(p.id); let s = ships.get(p.id); if (!s) { s = mkShip(p); ships.set(p.id, s); changed = true; }
                            s.name = String(p.name == null ? '' : p.name).slice(0, 18); s.type = p.type; s.c = (p.c | 0) % 8; s.score = +p.score || 0;
                            setLabel(s);
                        });
                        ships.forEach((s) => { if (!ids.has(s.id)) { dropShip(s); changed = true; } });
                        if (meChanged) ships.forEach(setLabel);
                        top3 = new Set(lst.slice().sort((a, b) => b.score - a.score).slice(0, 3).map((p) => p.id));
                    }
                    if (changed) layout();
                },
                region(s, e) { region.s = +s || .2; region.e = +e || .66; },
                boost(v) { if (!alive) return; boostAmt = Math.min(2, boostAmt + (v || 1)); if (!RED) { fovS.v += 90; st.shake(.08); } G3.sfx.whoosh(); G3.buzz(14); },
                frame(dt, u, g) { ui = u || ui; goldF = !!g; },
                resize() { },
                _dbg() { return { ui, demo, n: ships.size, oy: offY.x, fy: focusY, fx: focusX, cam: cam.position.toArray().map((v) => +v.toFixed(2)), view: cam.view && [cam.view.offsetX, cam.view.offsetY] }; },
                destroy() {
                    if (!alive) return; alive = false;
                    try { ships.forEach(dropShip); } catch (e) { }
                    try { insts.forEach((x) => x.dispose()); gates.dispose(); finPost.dispose(); } catch (e) { }
                    try { disposeList.forEach((x) => x.dispose()); } catch (e) { }
                    try { st.dispose(); } catch (e) { }
                    cv.style.display = '';
                    if (W.__g3grView === api) W.__g3grView = null;
                }
            };
            layout();
            api.set([], 10, '');
            st.start();
            W.__g3grView = api;
            return api;
        } catch (e) {
            alive = false; try { disposeList.forEach((x) => x.dispose()); } catch (_) { }
            try { st.dispose(); } catch (_) { } cv.style.display = ''; throw e;
        }
    }

    W.GR3D = {
        create(cv) {
            if (!W.G3 || !threeReady() || !cv || !G3.glOk() || !W.THREE.mergeGeometries) { preload(); return null; }
            try { if (W.__g3grView) W.__g3grView.destroy(); } catch (e) { }
            try { return build(cv); } catch (e) { try { console.warn('Galaxy Rush 3D off:', e && e.message); } catch (_) { } return null; }
        }
    };
})();
