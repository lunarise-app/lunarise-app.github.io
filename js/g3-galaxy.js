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
    /* solo auto-pause: the gr-js host clock reads Date.now(), so while the tab is hidden in a solo question that clock is held still
       (Date.now() freezes, then continues from where it stopped); put back once the solo run is over */
    const CLK = { real: Date.now, off: 0, hold: 0, on: 0 };
    function clockPause() { if (CLK.hold) return; if (!CLK.on) { CLK.on = 1; Date.now = function () { return (CLK.hold || CLK.real.call(Date)) - CLK.off; }; } CLK.hold = CLK.real.call(Date); }
    function clockResume() { if (!CLK.hold) return; CLK.off += CLK.real.call(Date) - CLK.hold; CLK.hold = 0; }
    function clockRestore() { if (!CLK.on) return; CLK.hold = 0; CLK.off = 0; CLK.on = 0; Date.now = CLK.real; }
    const KIND = { ship: 0, planet: 1, star: 2, meteor: 3 };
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
${P} button:focus-visible,${P} .grx-in:focus-visible,${P} .grx-ta:focus-visible{outline:3px solid #ffd27a;outline-offset:3px}
${P} button:focus:not(:focus-visible){outline:none}
${P} .grx-h2{text-shadow:0 2px 12px rgba(0,0,0,.6)}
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
${P} .grx-lr{min-height:40px;padding:6px 12px}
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
${P} .g3gr-st{display:flex;justify-content:center;align-items:flex-end;gap:10px;margin:0 0 12px}
${P} .g3gr-st i{display:block;width:44px;height:44px;clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%);background:rgba(255,255,255,.14);animation:g3grStar 560ms cubic-bezier(.34,1.56,.64,1) both}
${P} .g3gr-st i:nth-child(2){width:56px;height:56px;margin-bottom:8px}
${P} .g3gr-st i.on{background:linear-gradient(180deg,#fff6c0,#ffcd3f 55%,#f08a00)}
@keyframes g3grStar{from{opacity:0;transform:scale(0) rotate(-35deg)}}
${P} .g3gr-lv{flex:none;padding:6px 11px;border-radius:999px;font:850 13px system-ui,sans-serif;color:#bfe3ff;background:rgba(120,190,255,.14);box-shadow:inset 0 0 0 1px rgba(150,210,255,.25);font-variant-numeric:tabular-nums}
${P} .g3gr-rw .row{display:flex;align-items:center;gap:12px;text-align:left}
${P} .g3gr-rw .ic{width:44px;height:44px;flex:none;border-radius:14px;display:grid;place-items:center;font-size:22px;background:linear-gradient(180deg,#ffe29a,#ffae3d);box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 6px 16px rgba(255,160,40,.35)}
${P} .g3gr-rw .tx{flex:1;min-width:0}${P} .g3gr-rw .tx b{display:block;font-size:20px;font-weight:900;color:#ffe3a8;font-variant-numeric:tabular-nums}${P} .g3gr-rw .tx small{font-size:12.5px;color:rgba(255,255,255,.65)}
${P} .g3gr-rw .bar{height:8px;margin-top:6px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden}${P} .g3gr-rw .bar u{display:block;height:100%;width:100%;border-radius:inherit;transform-origin:left;transform:scaleX(0);background:linear-gradient(90deg,#ffd27a,#ff8a3d);transition:transform 900ms cubic-bezier(.22,1,.36,1)}
${P} .grx-scr.center:has(.grx-place) .grx-pts{display:none}
${P} .grx-scr.center:has(.grx-place)>.grx-row{width:min(420px,100%);flex-wrap:nowrap}
${P} .grx-scr.center:has(.grx-place)>.grx-row .grx-btn{min-height:56px}
${P} .grx-scr.center:has(.grx-place)>.grx-row .grx-btn:first-child{flex:1;color:#2a0d00;background:linear-gradient(180deg,#ffd98a,#ff8a3d 60%,#ff6b3d);box-shadow:0 14px 34px rgba(255,110,50,.42),inset 0 2px 0 rgba(255,255,255,.45),inset 0 -3px 0 rgba(0,0,0,.16);font-size:17px}
${P} .grx-place{animation:g3grPlace 700ms 150ms cubic-bezier(.34,1.56,.64,1) both}
@keyframes g3grPlace{from{opacity:0;transform:scale(2.2);filter:blur(8px)}}
.g3gr-coin{position:absolute;z-index:20;width:22px;height:22px;margin:-11px;border-radius:50%;pointer-events:none;background:radial-gradient(circle at 35% 30%,#fff6c8,#ffd23f 45%,#d98a00);box-shadow:0 0 12px rgba(255,200,60,.8),inset 0 -2px 0 rgba(120,60,0,.4)}
/* HUD feedback layers */
.g3gr-edge{position:absolute;inset:0;z-index:4;pointer-events:none;opacity:0;background:radial-gradient(120% 90% at 50% 50%,transparent 55%,rgba(255,40,70,.6));transition:opacity 300ms ease-out}
.g3gr-edge.on{opacity:1}
.g3gr-flash{position:absolute;inset:0;z-index:4;pointer-events:none;opacity:0;background:radial-gradient(110% 80% at 50% 50%,transparent 45%,rgba(255,30,60,.75))}
.g3gr-streak{position:absolute;z-index:6;left:max(14px,env(safe-area-inset-left));top:calc(max(14px,env(safe-area-inset-top)) + 52px);height:34px;padding:0 13px;border-radius:999px;display:flex;align-items:center;gap:6px;font:850 14px system-ui,sans-serif;color:#2a0d00;background:linear-gradient(180deg,#ffd98a,#ff8a3d);box-shadow:0 8px 22px rgba(255,110,50,.45),inset 0 1px 0 rgba(255,255,255,.5);font-variant-numeric:tabular-nums;transform:scale(0);transition:transform 380ms cubic-bezier(.34,1.56,.64,1);pointer-events:none}
.g3gr-streak.on{transform:scale(1)}
.g3gr-fly{position:absolute;z-index:21;pointer-events:none;font:900 19px system-ui,sans-serif;color:#ffe08a;text-shadow:0 3px 12px rgba(0,0,0,.6),0 0 18px rgba(255,190,60,.6);font-variant-numeric:tabular-nums}
@media (prefers-reduced-motion:reduce){${P} .grx-title{animation:none}${P} .grx-scr.rev .grx-res,${P} .grx-scr.rev .grx-lr,${P} .grx-place,${P} .g3gr-rw,${P} .grx-opt.sel,${P} .grx-opt.sel::before,${P} .grx-nova{animation:none!important}}
/* ---- round 2 ---- */
${P} .g3i{display:inline-block!important;width:1.15em;height:1.15em;vertical-align:-.2em;flex:none;padding:0!important;margin:0 .12em 0 0;border:0!important;background:none!important;box-shadow:none!important;border-radius:0!important;min-height:0!important;font-size:inherit}
${P} .g3i svg{display:block;width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
${P} .g3i.gold{color:#ffcf4a}${P} .g3i.silver{color:#dfe6f2}${P} .g3i.bronze{color:#e0915a}${P} .g3i.ok{color:#fff}${P} .g3i.fire{color:#ff7a2e}
${P} .grx-big i .g3i,${P} .grx-pub i .g3i{width:22px;height:22px}
${P} .grx-opt.dim,${P} .grx-opt.gone{opacity:1;filter:none;transform:translateY(3px);background:rgba(10,14,30,.88);border-color:rgba(255,255,255,.1);box-shadow:0 2px 0 rgba(0,0,0,.4)}
${P} .grx-opt.dim .t,${P} .grx-opt.gone .t,${P} .grx-opt.dim .c,${P} .grx-opt.gone .c{color:#aab4cc;text-shadow:none}
${P} .grx-opt.dim .l,${P} .grx-opt.gone .l{filter:saturate(.35) brightness(.8)}
${P} .grx-opt .l::after{width:19px;height:19px;font-size:11px}
${P} .grx-res.bad span:not(.g3i),${P} .grx-res.sh span:not(.g3i){font-size:15px;font-weight:700;opacity:1;color:#fff}${P} .grx-res.sh{white-space:nowrap;font-size:16px;padding:10px 16px}${P} .grx-res.sh span:not(.g3i)::before{content:'· '}@media(max-width:420px){${P} .grx-res.sh{font-size:15px;padding:9px 12px}${P} .grx-res.sh span:not(.g3i){font-size:13px}}
${P} .grx-res.bad span:not(.g3i)::before{content:'Answer: ';font-weight:600;opacity:.85}
${P} .grx-side{overflow:hidden;border-radius:16px;position:relative}
${P} .grx-side .grx-lr{position:relative;background:rgba(12,16,32,.96)}
${P} .grx-side .grx-lr.me{z-index:2;background:rgb(84,52,16);box-shadow:0 8px 22px rgba(0,0,0,.45)}
${P} .grx-scr:has(>.grx-btn.big){padding-bottom:calc(24px + env(safe-area-inset-bottom))}
${P} .grx-scr>.grx-btn.big{box-shadow:0 -18px 30px -8px rgba(3,5,14,.85),0 14px 34px rgba(255,110,50,.35)}
${P} .g3gr-st i:nth-child(2){width:44px;height:44px;margin-bottom:0}${P} .g3gr-st i.on:nth-child(2){width:54px;height:54px;margin-bottom:6px}
${P} .g3gr-rw .ic{color:#5a3000}${P} .g3gr-rw .ic .g3i{width:26px;height:26px}
${P} .g3gr-rw .tx b{font-size:22px}
${P} .g3gr-rw .tx small{display:block;font-size:13.5px;color:rgba(255,255,255,.75)}
${P} .g3gr-lvrow{display:flex;align-items:center;gap:10px;margin-top:12px}
${P} .g3gr-lvrow .bar{flex:1;margin:0}
${P} .grx-lab{font-size:13px}
${P}.gr3 .grx-scr.center:has(.grx-place) .grx-place b{font-size:64px;line-height:1}
${P}.gr3 .grx-scr.center:has(.grx-place)>.grx-lab,${P}.gr3 .grx-scr.center:has(.grx-place)>.grx-sub,${P}.gr3 .grx-scr.center:has(.grx-place)>.grx-hint{animation:g3grUp 420ms 1500ms cubic-bezier(.22,1,.36,1) both}
${P}.gr3 .grx-scr.center:has(.grx-place) .grx-place{animation:g3grPlace 600ms 2000ms cubic-bezier(.34,1.56,.64,1) both}
${P}.gr3 .grx-scr.center:has(.grx-place)>.grx-row{animation:g3grUp 420ms 1900ms cubic-bezier(.22,1,.36,1) both}
.g3gr-nova{position:absolute;inset:0;z-index:5;pointer-events:none;overflow:hidden}
.g3gr-nova::before{content:'';position:absolute;top:0;bottom:0;width:60%;left:-60%;background:linear-gradient(100deg,transparent,rgba(255,200,90,.38) 45%,rgba(255,240,200,.55) 50%,rgba(255,170,60,.3) 55%,transparent);animation:g3grNovaSweep 650ms cubic-bezier(.4,0,.2,1) forwards}
@keyframes g3grNovaSweep{to{left:110%}}
.g3gr-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@media (min-width:860px){
 ${P} .grx-scr.q.play .grx-pu{position:fixed;right:max(18px,env(safe-area-inset-right));top:50%;transform:translateY(-50%);flex-direction:column;margin:0;z-index:3}
 ${P} .grx-scr.q.play .grx-pub{justify-content:flex-start;width:148px}
 ${P}.gr3 .grx-scr.center:has(.grx-place){position:fixed;right:4vw;top:50%;transform:translateY(-50%);width:min(440px,40vw);min-height:0;max-height:calc(100% - 48px);overflow:auto;justify-content:center;padding:26px 24px;border-radius:28px;background:linear-gradient(180deg,rgba(24,30,56,.9),rgba(8,11,26,.92));border:1px solid rgba(255,255,255,.14);box-shadow:0 24px 60px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.12)}
 ${P}.gr3:has(.grx-place) .grx-ui{background:linear-gradient(90deg,transparent 50%,rgba(3,5,14,.5))}
 ${P}.gr3 .grx-scr.center:has(.grx-place) .g3gr-rw{background:rgba(255,255,255,.04);box-shadow:none}
}
@media (min-width:1180px){
 ${P} .grx-scr.q.rev.play{display:flex;flex-direction:column;max-width:760px}
 ${P} .grx-scr.q.rev.play>.grx-side{position:fixed;top:76px;right:16px;width:250px;margin:0;z-index:3}
 ${P} .grx-scr.q.rev.play>.grx-res{order:1;align-self:center;margin:0 0 12px}
 ${P} .grx-scr.q.rev.play>.grx-opts{order:2}
 ${P} .grx-scr.q.rev.play .grx-pu{display:none}
}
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

    /* one stroke icon set replaces emoji everywhere in the race UI (DOM via a MutationObserver, 3D tags via Path2D) */
    const IC = {
        rocket: 'M5 15c-1.5 1.3-2 5-2 5s3.7-.5 5-2M9 12l3 3M12 15l-3-3c.8-2.3 2-4.6 3.6-6.4C15 3 19 3 21 3c0 2 0 6-2.6 8.4-1.8 1.6-4.1 2.8-6.4 3.6zM9 12H4l2-3h4M12 15v5l3-2v-4',
        astro: 'M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM9 8.5h6v3H9zM5 21c1-3.5 3.8-5 7-5s6 1.5 7 5',
        sat: 'M13 7l4-4 4 4-4 4zM3 17l4-4 4 4-4 4zM9 9l6 6M8.5 15.5l7-7M16 21a5 5 0 0 0 5-5',
        ticket: 'M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4zM14 7v10',
        trophy: 'M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3',
        sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
        timer: 'M10 2h4M12 14l3-3M12 6a8 8 0 1 0 0 16 8 8 0 0 0 0-16z',
        users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21v-1a6 6 0 0 1 12 0v1M16 3.5a4 4 0 0 1 0 7.5M22 21v-1a6 6 0 0 0-4-5.6',
        zap: 'M13 2L4 14h7l-1 8 9-12h-7z',
        shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
        cut: 'M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12',
        spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z',
        again: 'M17 2l4 4-4 4M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v1a4 4 0 0 1-4 4H3',
        planet: 'M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM5.2 14.6C2.6 16.8 1.6 18.8 2.3 19.7s3.4-.1 6.8-2.3M14.9 6.6c3.4-2.2 6.1-3.1 6.8-2.3s-.3 2.8-2.9 5.1',
        star: 'M12 2l3 6.3 7 1-5 4.8 1.2 6.9L12 17.8 5.8 21 7 14.1 2 9.3l7-1z',
        comet: 'M15 9a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 10L3 3M11.2 14.2L3 11M14 9.2L10 2',
        medal: 'M12 12a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM8.5 13.2L6 3h4l2 5 2-5h4l-2.5 10.2',
        lock: 'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',
        book: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5',
        pen: 'M17 3l4 4L8 20H4v-4zM14 6l4 4',
        clip: 'M9 2h6v4H9zM8 4H5v18h14V4h-3',
        share: 'M12 3v13M7 8l5-5 5 5M5 14v7h14v-7',
        help: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01',
        ok: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM8 12l3 3 5-6',
        fire: 'M12 22c4 0 7-3 7-7 0-4-3-6-4-9-1 2-2 3-3 3 0-2-1-5-3-7 0 4-4 7-4 13 0 4 3 7 7 7z',
        no: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM15 9l-6 6M9 9l6 6',
        bulb: 'M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z',
        radio: 'M4.9 19.1a10 10 0 0 1 0-14.2M19.1 4.9a10 10 0 0 1 0 14.2M7.8 16.2a6 6 0 0 1 0-8.4M16.2 7.8a6 6 0 0 1 0 8.4M12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2z',
        puzzle: 'M4 7h4a2 2 0 1 1 4 0h4v4a2 2 0 1 1 0 4v4H4v-4a2 2 0 1 0 0-4z',
        balloon: 'M12 2a6 6 0 0 0-6 6c0 4 3 7 6 8 3-1 6-4 6-8a6 6 0 0 0-6-6zM12 16l-1 2h2l-1-2v6',
        abacus: 'M4 3v18M20 3v18M4 7h16M4 12h16M4 17h16M8 5v4M12 10v4M15 15v4',
        pawn: 'M12 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM9.5 9L8 16h8l-1.5-7M6 21h12M7 16h10v5H7z',
        coin: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM15 9.5c-.4-1-1.6-1.7-3-1.7-1.7 0-3 .9-3 2s1.3 1.6 3 2 3 .9 3 2-1.3 2-3 2c-1.4 0-2.6-.7-3-1.7M12 6v2M12 16v2'
    };
    const EMO = { '🚀': 'rocket', '🧑‍🚀': 'astro', '🛰️': 'sat', '🛰': 'sat', '🎟️': 'ticket', '🎟': 'ticket', '🏆': 'trophy', '☀️': 'sun', '☀': 'sun', '⏱': 'timer', '⏱️': 'timer', '👥': 'users', '⚡': 'zap', '🛡️': 'shield', '🛡': 'shield', '✂️': 'cut', '✂': 'cut', '✨': 'spark', '🔁': 'again', '🪐': 'planet', '⭐': 'star', '☄️': 'comet', '☄': 'comet', '🥇': 'medal|gold', '🥈': 'medal|silver', '🥉': 'medal|bronze', '🔒': 'lock', '📚': 'book', '✍️': 'pen', '✍': 'pen', '📋': 'clip', '📤': 'share', '❓': 'help', '✅': 'ok|ok', '🔥': 'fire|fire', '❌': 'no|ok', '💡': 'bulb', '📡': 'radio', '🧩': 'puzzle', '🎈': 'balloon', '🧮': 'abacus', '♟️': 'pawn', '♟': 'pawn', '🪙': 'coin' };
    const EMO_RE = new RegExp(Object.keys(EMO).sort((a, b) => b.length - a.length).map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + '|\uFE0F', 'gu');
    const svgI = (name, cls) => `<span class="g3i ${cls || ''}" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${IC[name]}"/></svg></span>`;
    function deEmoji(root) {
        const tw = D.createTreeWalker(root, NodeFilter.SHOW_TEXT), hits = [];
        for (let n = tw.nextNode(); n; n = tw.nextNode()) { EMO_RE.lastIndex = 0; if (EMO_RE.test(n.nodeValue) && !(n.parentElement && n.parentElement.closest('textarea,input,svg'))) hits.push(n); }
        hits.forEach((n) => {
            const html = n.nodeValue.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])).replace(EMO_RE, (m) => { const e = EMO[m]; if (!e) return ''; const [nm, cl] = e.split('|'); return svgI(nm, cl); });
            const t = D.createElement('template'); t.innerHTML = html; n.replaceWith(t.content);
        });
    }
    /* keyboard: 1-4 / A-D pick an answer, Esc leaves (only while the race overlay is open and no field has focus) */
    D.addEventListener('keydown', (e) => {
        const ov = D.getElementById('gr-ovl'), G = W.__GR; if (!ov || !G || !G.open || e.ctrlKey || e.metaKey || e.altKey) return;
        const t = e.target, typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
        if (e.key === 'Escape') { if (typing) { t.blur(); return; } if (W.GRX && GRX.close) { e.preventDefault(); GRX.close(); } return; }
        if (typing || !/^(pq)$/.test(G.ui)) return;
        const k = e.key.toLowerCase(), n = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'abcd'.indexOf(k); if (n < 0) return;
        const b = ov.querySelectorAll('.grx-opts .grx-opt')[n]; if (b && !b.disabled) { e.preventDefault(); b.focus({ preventScroll: true }); b.click(); }
    });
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
float sd=max(dot(Rr,uSun),0.);float sp=pow(sd,400.)*.9+pow(sd,40.)*.05;
float fr=.05+.95*pow(1.-max(-V.y,0.),5.);
vec3 c=vec3(.01,.014,.035)+(sk*.8+vec3(1.,.85,.6)*sp)*(.3+.7*fr);c=mix(c,c*vec3(1.1,.85,.5),uGold*.6);
float ex=uHalf-abs(vW.x);float a=smoothstep(0.,.35,ex)*(1.-smoothstep(10.,24.,vW.z))*smoothstep(-uLen-40.,-uLen-8.,vW.z)*exp(-length(vW-cameraPosition)*.006);
gl_FragColor=vec4(min(c,vec3(.72)),a*uA);
#include <colorspace_fragment>
}`;
    const FLAME_VS = 'attribute float fl;varying float vF;varying vec3 vC;varying vec3 vN;varying vec3 vV;void main(){vF=fl;\n#ifdef USE_INSTANCING_COLOR\nvC=instanceColor;\n#else\nvC=vec3(1.);\n#endif\nvec4 mv=modelViewMatrix*instanceMatrix*vec4(position,1.);vN=normalize(mat3(modelViewMatrix*instanceMatrix)*normal);vV=-mv.xyz;gl_Position=projectionMatrix*mv;}';
    const FLAME_FS = 'uniform float uT;varying float vF;varying vec3 vC;varying vec3 vN;varying vec3 vV;void main(){float t=vF;float fr=abs(dot(normalize(vN),normalize(vV)));float fl=.78+.22*sin(uT*57.+t*23.)*sin(uT*31.+t*9.);float a=pow(1.-t,1.6)*fl*(.35+.65*fr);vec3 c=mix(vec3(1.,.97,.9)*1.6,vC,smoothstep(.0,.4,t));gl_FragColor=vec4(min(c*a*.75,vec3(.62)),1.);}';
    const DECAL_VS = 'attribute float aCell;attribute float kd;attribute float aKd;varying vec2 vUv;void main(){vUv=(uv+vec2(mod(aCell,8.),3.-floor(aCell/8.)))/vec2(8.,4.);vec3 p=abs(kd-aKd)>.5?vec3(0.):position;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);}';
    const DECAL_FS = 'uniform sampler2D map;varying vec2 vUv;void main(){vec4 c=texture2D(map,vUv);if(c.a<.4)discard;gl_FragColor=vec4(c.rgb*.8,c.a);\n#include <colorspace_fragment>\n}';
    const PART_VS = 'attribute float sz;attribute float al;attribute vec3 cl;uniform float uPx;varying float vA;varying vec3 vC;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=min(sz*uPx*(260./max(.5,-mv.z)),uPx*40.);vA=al;vC=cl;}';
    const PART_FS = 'varying float vA;varying vec3 vC;void main(){vec2 p=gl_PointCoord-.5;float r=length(p);float a=smoothstep(.5,0.,r);a*=a;if(vA<.003)discard;gl_FragColor=vec4(min(vC*a*vA*.6,vec3(.55)),1.);}';
    const SMOKE_FS = 'varying float vA;varying vec3 vC;void main(){vec2 p=gl_PointCoord-.5;float r=length(p);float a=smoothstep(.5,.1,r)*vA;if(a<.003)discard;gl_FragColor=vec4(vC,a);}';
    const BEAM_FS = 'uniform float uA;varying vec2 vUv;void main(){float a=pow(vUv.y,1.6)*uA*(.6+.4*(1.-abs(vUv.x-.5)*2.));gl_FragColor=vec4(vec3(1.,.86,.55)*a,1.);}';
    /* instanced engine trails (additive): white-hot at the nozzle, player colour, fading to nothing */
    const TRAIL_VS = 'varying vec2 vUv;varying vec3 vC;void main(){vUv=uv;\n#ifdef USE_INSTANCING_COLOR\nvC=instanceColor;\n#else\nvC=vec3(1.);\n#endif\ngl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}';
    const TRAIL_FS = 'varying vec2 vUv;varying vec3 vC;void main(){float s=1.-vUv.y;float w=1.-pow(abs(vUv.x-.5)*2.,1.6);float a=pow(s,1.7)*w;vec3 c=mix(vC,vec3(1.)*max(max(vC.r,vC.g),vC.b),pow(s,7.)*.9);gl_FragColor=vec4(min(c*a,vec3(.7)),1.);}';
    /* shield bubble: fresnel rim + moving hex shimmer */
    const SHIELD_VS = 'varying vec3 vN;varying vec3 vV;varying vec3 vP;varying vec3 vC;void main(){vP=position;\n#ifdef USE_INSTANCING_COLOR\nvC=instanceColor;\n#else\nvC=vec3(1.);\n#endif\nvec4 mv=modelViewMatrix*instanceMatrix*vec4(position,1.);vN=normalize(mat3(modelViewMatrix*instanceMatrix)*normal);vV=-mv.xyz;gl_Position=projectionMatrix*mv;}';
    const SHIELD_FS = `uniform float uT;varying vec3 vN;varying vec3 vV;varying vec3 vP;varying vec3 vC;
void main(){float fr=pow(1.-abs(dot(normalize(vN),normalize(vV))),2.4);
vec2 q=vec2(atan(vP.x,vP.z)*3.,vP.y*5.);vec2 g=abs(fract(q+vec2(.5*step(1.,mod(floor(q.y),2.)),0.))-.5);float hex=smoothstep(.42,.5,max(g.x,g.y));
float wave=.5+.5*sin(vP.y*9.-uT*5.);
float rip=smoothstep(.12,0.,abs(fract(length(vP.xz)*1.4-uT*1.8)-.5));
float a=.05+fr*.55+hex*fr*.3*wave+rip*vC.g*.25;
gl_FragColor=vec4(min(vec3(.3,.8,1.)*a*vC.r+vec3(.6,.9,1.)*fr*vC.g*.45,vec3(.85)),1.);}`;
    const SPEED_VS = 'attribute vec4 a;uniform float uTr;uniform float uLen;uniform float uOp;varying float vA;void main(){float z=-90.+mod(a.z+uTr,90.);vec3 p=vec3(a.x,a.y,z-a.w*uLen);vA=uOp*smoothstep(-90.,-60.,z)*(1.-smoothstep(-5.,-.5,z))*(1.-a.w);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}';
    const SPEED_FS = 'varying float vA;void main(){gl_FragColor=vec4(vec3(.75,.86,1.)*vA,1.);}';

    /* ---------------------------------------------------------------- small helpers */
    function glowTex(T, stops, S) {
        const c = D.createElement('canvas'); c.width = c.height = S || 256; const g = c.getContext('2d'), r = c.width / 2;
        const q = g.createRadialGradient(r, r, 0, r, r, r); stops.forEach((s) => q.addColorStop(s[0], s[1])); g.fillStyle = q; g.fillRect(0, 0, c.width, c.height);
        const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
    }
    /* name tag: colour dot, rank, name; redrawn into the ship's own canvas (no texture churn) */
    const TYPE_IC = { planet: 'planet', star: 'star', ship: 'rocket', meteor: 'comet' }, P2D = {};
    function drawLabel(c, type, text, me, colr, rank) {
        const g = c.getContext('2d'), Hh = c.height, F = 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif'; g.clearRect(0, 0, c.width, Hh);
        const rk = rank ? '#' + rank : ''; g.font = '800 34px ' + F; const rw = rk ? g.measureText(rk).width + 12 : 0;
        g.font = '700 40px ' + F; let s = text; while (g.measureText(s).width > 300 && s.length > 3) s = s.slice(0, -2) + '…';
        const tw = Math.min(c.width - 8, g.measureText(s).width + 118 + rw), x0 = (c.width - tw) / 2, y0 = 8, hh = Hh - 16;
        g.beginPath(); if (g.roundRect) g.roundRect(x0, y0, tw, hh, hh / 2); else g.rect(x0, y0, tw, hh);
        g.fillStyle = me ? 'rgba(56,30,4,.9)' : 'rgba(8,11,26,.84)'; g.fill(); g.lineWidth = 3; g.strokeStyle = me ? '#ffd27a' : 'rgba(255,255,255,.22)'; g.stroke();
        g.beginPath(); g.arc(x0 + 32, Hh / 2, 11, 0, 7); g.fillStyle = colr; g.fill(); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.85)'; g.stroke();
        g.textBaseline = 'middle'; g.textAlign = 'left';
        if (rk) { g.font = '800 34px ' + F; g.fillStyle = me ? '#ffcf73' : '#9fb4dc'; g.fillText(rk, x0 + 54, Hh / 2 + 1); }
        const nm = TYPE_IC[type] || 'rocket'; if (W.Path2D) { const p = P2D[nm] || (P2D[nm] = new Path2D(IC[nm])); g.save(); g.translate(x0 + 56 + rw, Hh / 2 - 17); g.scale(34 / 24, 34 / 24); g.lineWidth = 2.2; g.lineCap = g.lineJoin = 'round'; g.strokeStyle = me ? '#ffd27a' : '#cfe0ff'; g.stroke(p); g.restore(); }
        g.font = '700 40px ' + F; g.fillStyle = me ? '#ffe9bd' : '#f1f4ff'; g.fillText(s, x0 + 100 + rw, Hh / 2 + 1);
    }
    function numAtlas(T) {
        const c = D.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d');
        g.font = 'italic 900 92px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
        for (let k = 0; k < 32; k++) { const x = (k % 8) * 128 + 64, y = Math.floor(k / 8) * 128 + 68; g.lineWidth = 14; g.strokeStyle = 'rgba(10,12,24,.95)'; g.strokeText(String(k + 1), x, y); g.fillStyle = '#f6f8ff'; g.fillText(String(k + 1), x, y); }
        const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
    }
    function bannerTex(T, text) {
        const c = D.createElement('canvas'); c.width = 1024; c.height = 160; const g = c.getContext('2d');
        const gr = g.createLinearGradient(0, 0, 0, 160); gr.addColorStop(0, '#1b2140'); gr.addColorStop(1, '#090c1c'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 160);
        for (let i = 0; i < 64; i++) { g.fillStyle = (i + (i > 31 ? 1 : 0)) % 2 ? '#f4f6ff' : '#101426'; g.fillRect((i % 32) * 32, i > 31 ? 136 : 0, 32, 24); }
        g.font = 'italic 900 96px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.shadowColor = 'rgba(255,190,90,.9)'; g.shadowBlur = 24; g.fillStyle = '#ffe2a8'; g.fillText(text, 512, 82);
        const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
    }
    /* one sleek procedural racer, nose toward -Z: swept beveled delta, canted twin fins, recessed canopy, glowing leading edges, nav lights, number decal */
    function shipGeos(T, lo) {
        const KEEP = { position: 1, normal: 1, uv: 1, color: 1, fl: 1, kd: 1 };
        const ni = (g) => { let x = g.index ? g.toNonIndexed() : g; Object.keys(x.attributes).forEach((k) => { if (!KEEP[k]) x.deleteAttribute(k); }); x.clearGroups(); return x; };
        const merge = (arr) => T.mergeGeometries(arr.map(ni), false);
        const ext = (sh, d, b) => new T.ExtrudeGeometry(sh, { depth: d, bevelEnabled: true, bevelThickness: b, bevelSize: b * 1.2, bevelSegments: lo ? 1 : 2, curveSegments: 2 });
        const tube = (a, b, r) => { const d = new T.Vector3().subVectors(b, a), g = new T.CylinderGeometry(r, r, d.length(), 6, 1); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())); const m = a.clone().add(b).multiplyScalar(.5); g.translate(m.x, m.y, m.z); return g; };
        const V = (x, y, z) => new T.Vector3(x, y, z);
        const prof = [[0, 1.36], [.05, 1.24], [.12, 1.0], [.2, .64], [.25, .24], [.27, -.3], [.255, -.72], [.2, -.98], [.13, -1.07], [0, -1.07]].map((p) => new T.Vector2(p[0], p[1]));
        const fus = new T.LatheGeometry(prof, lo ? 14 : 28); fus.rotateX(-Math.PI / 2); fus.scale(1.05, .62, 1);
        const wing = (s) => { const sh = new T.Shape(); sh.moveTo(.16 * s, -.44); sh.lineTo(1.36 * s, .56); sh.lineTo(1.4 * s, .8); sh.lineTo(.16 * s, .88); sh.closePath(); const g = ext(sh, .035, .022); g.rotateX(Math.PI / 2); g.translate(0, .01, 0); g.rotateZ(-.07 * s); return g; };
        const canard = (s) => { const sh = new T.Shape(); sh.moveTo(.14 * s, -.62); sh.lineTo(.5 * s, -.34); sh.lineTo(.5 * s, -.26); sh.lineTo(.14 * s, -.3); sh.closePath(); const g = ext(sh, .018, .01); g.rotateX(Math.PI / 2); g.translate(0, .03, 0); return g; };
        const spine = (() => { const g = new T.BoxGeometry(.12, .08, .9, 1, 1, 1); g.translate(0, .17, .45); return g; })();
        /* four bodies, one per player type (0 rocket delta, 1 ringed planet pod, 2 star wing, 3 faceted meteor with forward-swept blades);
           every variant sits in the same geometry with a 'kd' id, the vertex shader folds away the ones that do not match the instance */
        const KD = (g, k) => { g = ni(g); g.setAttribute('kd', new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(k), 1)); return g; };
        const kmerge = (vs) => T.mergeGeometries(vs.flatMap((arr, k) => arr.map((g) => KD(g, k))), false);
        const fin = (s) => { const sh = new T.Shape(); sh.moveTo(.36, .1); sh.lineTo(.84, .6); sh.lineTo(1.0, .62); sh.lineTo(1.02, .1); sh.closePath(); const g = ext(sh, .03, .014); g.rotateY(-Math.PI / 2); g.translate(.015, 0, 0); g.rotateZ(-s * .36); g.translate(s * .27, .08, 0); return g; };
        const pod = (x) => { const g = new T.CapsuleGeometry(.12, .6, lo ? 2 : 4, lo ? 8 : 12); g.rotateX(Math.PI / 2); g.translate(x, -.02, .6); return g; };
        const pods = () => [pod(.36), pod(-.36)];
        const bod = new T.SphereGeometry(1, lo ? 16 : 28, lo ? 10 : 18); bod.scale(.6, .46, .72); bod.translate(0, .02, -.05);
        const tailC = new T.CylinderGeometry(.3, .2, .62, lo ? 10 : 16); tailC.rotateX(Math.PI / 2); tailC.translate(0, 0, .62);
        const fus2 = fus.clone(); fus2.scale(.76, .86, .94); const spine2 = spine.clone(); spine2.scale(.8, 1, 1);
        const rock = ni(new T.LatheGeometry([[0, 1.22], [.15, .92], [.31, .52], [.25, .12], [.34, -.34], [.25, -.8], [.15, -1.06], [0, -1.06]].map((p) => new T.Vector2(p[0], p[1])), 6)); rock.rotateX(-Math.PI / 2); rock.rotateZ(Math.PI / 6); rock.scale(1.15, .64, 1); rock.computeVertexNormals();
        const hull = kmerge([[fus, spine], [bod, tailC], [fus2, spine2], [rock]]);
        const ring = (R, r, rs, ts) => { const g = new T.TorusGeometry(R, r, rs, ts); g.rotateX(Math.PI / 2); return g; };
        const rg = ring(1.0, .1, lo ? 6 : 10, lo ? 32 : 56); rg.scale(1, .4, 1); rg.translate(0, 0, .05);
        const SP = []; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? .54 : 1.42; SP.push([Math.cos(a) * r, Math.sin(a) * r]); }
        const starW = (() => { const sh = new T.Shape(); SP.forEach((p, k) => k ? sh.lineTo(p[0], p[1]) : sh.moveTo(p[0], p[1])); sh.closePath(); const g = ext(sh, .04, .02); g.rotateX(Math.PI / 2); g.translate(0, .03, .1); return g; })();
        const wingF = (s) => { const sh = new T.Shape(); [[.18, .78], [.18, .12], [1.34, -.58], [1.42, -.34], [1.02, -.02], [1.1, .2]].forEach((p, k) => k ? sh.lineTo(p[0] * s, p[1]) : sh.moveTo(p[0] * s, p[1])); sh.closePath(); const g = ext(sh, .035, .02); g.rotateX(Math.PI / 2); g.translate(0, .01, 0); g.rotateZ(-.07 * s); return g; };
        const accent = kmerge([[fin(1), fin(-1), ...pods(), wing(1), wing(-1), canard(1), canard(-1)], [rg, fin(0), ...pods()], [starW, fin(1), fin(-1), ...pods()], [wingF(1), wingF(-1), fin(1), fin(-1), ...pods()]]);
        [hull, accent].forEach((g) => { const N = g.attributes.normal, P = g.attributes.position, a = new Float32Array(N.count * 3); for (let i = 0; i < N.count; i++) { const k = N.getY(i) < -.25 ? .42 : P.getZ(i) > .75 ? .7 : 1; a[i * 3] = a[i * 3 + 1] = a[i * 3 + 2] = k; } g.setAttribute('color', new T.BufferAttribute(a, 3)); });
        /* emissive trim: wing leading edges, tips, pod rings */
        const prs = () => [.36, -.36].map((x) => { const g = new T.TorusGeometry(.125, .016, 6, 20); g.translate(x, -.02, .86); return g; });
        const starT = []; for (let k = 0; k < 10; k++) { const p = SP[k], n = SP[(k + 1) % 10]; starT.push(tube(V(p[0], .052, p[1] + .1), V(n[0], .052, n[1] + .1), .016)); }
        const trim = kmerge([[tube(V(.2, .025, -.42), V(1.37, -.07, .57), .022), tube(V(-.2, .025, -.42), V(-1.37, -.07, .57), .022),
            tube(V(1.37, -.07, .57), V(1.41, -.08, .8), .02), tube(V(-1.37, -.07, .57), V(-1.41, -.08, .8), .02), ...prs()],
            [(() => { const g = ring(1.1, .018, 6, 56); g.translate(0, 0, .05); return g; })(), ...prs()],
            [...starT, ...prs()],
            [tube(V(.2, .03, .12), V(1.34, -.06, -.58), .02), tube(V(-.2, .03, .12), V(-1.34, -.06, -.58), .02), ...prs()]]);
        const canG = (sx, sy, sz, y, z, ws, hs) => { const g = new T.SphereGeometry(1, ws, hs, 0, Math.PI * 2, 0, Math.PI * .55); g.scale(sx, sy, sz); g.translate(0, y, z); return g; };
        const can = kmerge([[canG(.15, .12, .42, .1, -.36, lo ? 12 : 20, lo ? 6 : 10)], [canG(.25, .2, .3, .38, -.2, lo ? 12 : 20, lo ? 6 : 10)], [canG(.12, .11, .38, .08, -.34, lo ? 12 : 20, lo ? 6 : 10)], [canG(.17, .13, .4, .12, -.3, 6, 3)]]);
        const navS = (x, c, y, z) => { const g = new T.SphereGeometry(.045, 10, 6); g.translate(x, y, z); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(c, i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; };
        const navK = (x, y, z) => [navS(-x, [1, .15, .2], y, z), navS(x, [.2, 1, .45], y, z), navS(0, [1, 1, 1], .25, 1.02)];
        const nav = kmerge([navK(1.41, -.07, .74), navK(1.1, 0, .05), navK(1.35, .06, -.34), navK(1.4, -.08, -.47)]);
        const decK = (x, y, z, w, dy) => [x, -x].map((xx) => { const g = new T.PlaneGeometry(w, w); g.rotateX(-Math.PI / 2); g.translate(xx, y - (dy ? Math.abs(xx) * .07 : 0), z); return g; });
        const decal = kmerge([decK(.78, .052, .5, .52, 1), decK(1.0, .06, .05, .34), decK(.78, .075, -.15, .4), decK(.8, .052, .05, .4, 1)]);
        const noz = merge([.36, -.36].map((x) => { const g = new T.SphereGeometry(.1, 10, 6); g.scale(1, 1, .45); g.translate(x, -.02, .92); return g; }));
        const cone = (x, r, len, f) => { const g = new T.CylinderGeometry(r, r * .08, len, lo ? 8 : 12, lo ? 3 : 5, true); g.rotateX(-Math.PI / 2); g.translate(x, -.02, len / 2); const P = g.attributes.position, a = new Float32Array(P.count); for (let i = 0; i < P.count; i++) a[i] = Math.min(1, P.getZ(i) / len * f); g.setAttribute('fl', new T.BufferAttribute(a, 1)); return g; };
        const flame = merge([cone(.36, .1, 1, 1), cone(-.36, .1, 1, 1), cone(.36, .05, .45, .5), cone(-.36, .05, .45, .5)]);
        const trail = merge([0.36, -0.36].flatMap((x) => [0, Math.PI / 2].map((r) => { const g = new T.PlaneGeometry(.22, 1, 1, 1); g.rotateX(Math.PI / 2); g.translate(0, 0, .5); g.rotateZ(r); g.translate(x, -.02, 0); return g; })));
        return { hull, accent, trim, can, nav, decal, noz, flame, trail };
    }

    /* ---------------------------------------------------------------- the 3D view */
    function build(cv) {
        const T = W.THREE, host = cv.parentElement || D.body, RED = !!G3.REDUCED;
        const st = G3.stage(host, { fov: 58, far: 4200, near: .1, shadows: false, exposure: 1.05, envIntensity: .5, post: true, bloom: { strength: .3, radius: .35, threshold: .95 }, vignette: { offset: 1.05, darkness: 1.15 } });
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
            const U = { gold: { value: 0 }, t: { value: 0 }, fade: { value: 1 } };
            const sky = new T.Mesh(new T.SphereGeometry(1800, low ? 24 : 48, low ? 12 : 24), new T.ShaderMaterial({ uniforms: { map: { value: rt.texture }, uGold: U.gold }, vertexShader: SKY_VS, fragmentShader: SKY_FS, side: T.BackSide, depthWrite: false }));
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
            const v0 = new T.Vector3();
            const sunDir = new T.Vector3(.2, .14, -1).normalize(), plDir = new T.Vector3(.78, .32, .54).normalize();
            const sunHalo = new T.Sprite(new T.SpriteMaterial({ map: glowTex(T, [[0, 'rgba(255,240,210,1)'], [.08, 'rgba(255,214,150,.9)'], [.25, 'rgba(255,150,70,.35)'], [.55, 'rgba(255,100,50,.08)'], [1, 'rgba(255,80,40,0)']]), blending: T.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false }));
            sunHalo.scale.setScalar(520); sunHalo.renderOrder = -1; scene.add(sunHalo);
            const sunCore = new T.Sprite(new T.SpriteMaterial({ map: glowTex(T, [[0, '#ffffff'], [.35, 'rgba(255,248,225,1)'], [.5, 'rgba(255,220,150,.6)'], [1, 'rgba(255,200,120,0)']], 128), blending: T.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false }));
            sunCore.scale.setScalar(70); sunCore.renderOrder = -1; scene.add(sunCore);

            /* ringed gas giant */
            const PR = 96, PC = new T.Vector3(-175, 92, -980);
            const planet = new T.Mesh(new T.SphereGeometry(PR, low ? 48 : 96, low ? 32 : 64), new T.ShaderMaterial({ uniforms: { uSun: { value: plDir }, uA: { value: new T.Color('#c98a5a') }, uB: { value: new T.Color('#f1d7ae') }, uC: { value: new T.Color('#7a4a3a') }, uT: U.t, uFade: U.fade }, vertexShader: PLANET_VS, fragmentShader: PLANET_FS }));
            planet.position.copy(PC); planet.rotation.set(.35, 0, -.42); scene.add(planet);
            const ring = new T.Mesh(new T.RingGeometry(PR * 1.3, PR * 2.45, 180, 1), new T.ShaderMaterial({ uniforms: { uSun: { value: plDir }, uC: { value: PC }, uR: { value: PR }, uFade: U.fade }, vertexShader: RING_VS, fragmentShader: RING_FS, transparent: true, depthWrite: false, side: T.DoubleSide }));
            ring.position.copy(PC); ring.rotation.set(-Math.PI / 2 + .32, .18, -.42); scene.add(ring);
            const moon = new T.Mesh(new T.SphereGeometry(9, 32, 20), new T.MeshStandardMaterial({ color: '#8b8fa3', roughness: .95, metalness: 0 }));
            moon.position.set(-40, 40, -760); scene.add(moon);
            /* lens flare: ghosts along the sun-to-centre line, placed in world space just in front of the lens */
            const flTex = glowTex(T, [[0, 'rgba(255,255,255,.9)'], [.3, 'rgba(255,230,190,.35)'], [1, 'rgba(255,200,150,0)']], 128);
            const ringTex = (() => { const c = D.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const q2 = g.createRadialGradient(64, 64, 34, 64, 64, 62); q2.addColorStop(0, 'rgba(160,200,255,0)'); q2.addColorStop(.6, 'rgba(170,210,255,.45)'); q2.addColorStop(.8, 'rgba(255,200,150,.25)'); q2.addColorStop(1, 'rgba(255,180,120,0)'); g.fillStyle = q2; g.fillRect(0, 0, 128, 128); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();
            const FLR = [[0, 1.5, flTex, '#ffffff', 0], [.32, .35, flTex, '#9fd0ff', .5], [.48, .9, ringTex, '#ffffff', .3], [.62, .22, flTex, '#ffb070', .6], [.8, .5, flTex, '#7fffd0', .35], [1.05, 1.4, ringTex, '#ffd8a8', .4]];
            const flares = (low ? FLR.slice(0, 2) : FLR).map((f) => { const sp2 = new T.Sprite(new T.SpriteMaterial({ map: f[2], color: f[3], blending: T.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false, toneMapped: false })); sp2.renderOrder = 9; sp2.userData.f = f; sp2.visible = false; scene.add(sp2); return sp2; });
            const streak = new T.Sprite(new T.SpriteMaterial({ map: flTex, color: '#ffd9a8', blending: T.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false, toneMapped: false })); streak.renderOrder = 9; scene.add(streak);
            /* asteroid field + a beacon station beside the course */
            const rockM = new T.MeshStandardMaterial({ color: '#8a8290', roughness: .95, metalness: .04, flatShading: !!low });
            G3.pbr(T, 'concrete', { repeat: [2, 1] }).then((px) => { if (!px || !alive) return; rockM.map = px.map; rockM.normalMap = px.normalMap || null; rockM.normalScale.set(2, 2); rockM.color.set('#b3a9b8'); rockM.needsUpdate = true; disposeList.push(...Object.values(px)); }).catch(() => { });
            const NA = low ? 18 : 56, rockG = new T.IcosahedronGeometry(1, low ? 1 : 3);
            { const P = rockG.attributes.position; for (let k = 0; k < P.count; k++) { v0.fromBufferAttribute(P, k); const n = 1 + .26 * Math.sin(v0.x * 3.1 + v0.y * 1.7) * Math.cos(v0.z * 2.3 - v0.x) + .1 * Math.sin(v0.y * 7.3 + v0.z * 4.1) + .05 * Math.sin(v0.x * 13. + v0.z * 11.); v0.multiplyScalar(n); P.setXYZ(k, v0.x, v0.y * .8, v0.z); } rockG.computeVertexNormals(); }
            const rocks = new T.InstancedMesh(rockG, rockM, NA); rocks.frustumCulled = false; scene.add(rocks);
            const rockD = Array.from({ length: NA }, (_, k) => ({ sd: k % 2 ? 1 : -1, off: 7 + Math.pow(Math.random(), 1.4) * 46, y: -8 + Math.random() * 15, z: -10 - Math.random() * (L + 120), s: .3 + Math.pow(Math.random(), 2.4) * 1.9, ax: Math.random() * 6, ay: Math.random() * 6, w: (Math.random() - .5) * .5 }));
            const beacon = new T.Group(); scene.add(beacon);
            { const mm = new T.MeshPhysicalMaterial({ color: '#c9d2e6', metalness: 1, roughness: .28, clearcoat: 1 });
                const gm = new T.CylinderGeometry(.18, .32, 9, 16); gm.translate(0, 1.5, 0); const gh = new T.TorusGeometry(2.2, .32, 14, 48); gh.rotateX(Math.PI / 2); gh.translate(0, 3.6, 0); const gb = new T.SphereGeometry(.75, 24, 16); gb.translate(0, 3.6, 0);
                beacon.add(new T.Mesh(T.mergeGeometries([gm, gh, gb].map((g) => g.index ? g.toNonIndexed() : g), false), mm)); /* one draw for the station body */
                const band = new T.Mesh(new T.TorusGeometry(2.2, .06, 8, 64), new T.MeshBasicMaterial({ color: '#7fd8ff', toneMapped: false })); band.rotation.x = Math.PI / 2; band.position.y = 3.95; beacon.add(band);
                beacon.userData.lamp = new T.Sprite(new T.SpriteMaterial({ map: flTex, color: '#ff4d5e', blending: T.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false })); beacon.userData.lamp.position.y = 6.2; beacon.userData.lamp.scale.setScalar(2.2); beacon.add(beacon.userData.lamp); }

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
            /* glossy dark deck: fresnel reflection of the sky + sun glint (cheap stand-in for a Reflector, every tier) */
            const deck = new T.Mesh(tg, new T.ShaderMaterial({ uniforms: { uSky: { value: rt.texture }, uHalf: trU.uHalf, uLen: trU.uLen, uA: { value: .94 }, uSun: { value: sunDir }, uGold: U.gold }, vertexShader: TRACK_VS, fragmentShader: DECK_FS, transparent: true, depthWrite: true }));
            deck.position.set(0, -.64, -L / 2 + 5); deck.scale.copy(track.scale); deck.renderOrder = 0; scene.add(deck);
            const railM = new T.MeshPhysicalMaterial({ color: '#aeb8cf', metalness: 1, roughness: .22, clearcoat: 1, clearcoatRoughness: .1 });
            const rails = new T.InstancedMesh(new T.BoxGeometry(.16, .22, 1), railM, 2); rails.frustumCulled = false; scene.add(rails);
            /* checkpoint rings: metal torus + emissive band, numbered, flash + shockwave when I pass */
            const gMetal = new T.InstancedMesh(new T.TorusGeometry(1, .07, low ? 6 : 12, low ? 56 : 120), new T.MeshPhysicalMaterial({ color: '#8f9ab4', metalness: 1, roughness: .26, clearcoat: 1, clearcoatRoughness: .12 }), 4); gMetal.frustumCulled = false; scene.add(gMetal);
            const gateMat = new T.MeshBasicMaterial({ color: 0xffffff, blending: T.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false });
            const gates = new T.InstancedMesh(new T.TorusGeometry(1.0, .026, low ? 4 : 8, low ? 64 : 160), gateMat, 4); gates.frustumCulled = false; gates.renderOrder = 2; scene.add(gates);
            for (let k = 0; k < 4; k++) gates.setColorAt(k, new T.Color(1, 1, 1));
            const gNum = [1, 2, 3, 4].map((n) => { const sp2 = new T.Sprite(new T.SpriteMaterial({ map: G3.H.textTex(T, String(n), { color: '#ffffff', stroke: 'rgba(0,0,0,.5)' }), transparent: true, depthWrite: false, toneMapped: false })); sp2.scale.setScalar(1.1); scene.add(sp2); return sp2; });
            const gFlash = [0, 0, 0, 0], gZ = [0, 1, 2, 3].map((k) => -L * (k + 1) / 5);
            const gShock = new T.Mesh(new T.TorusGeometry(1, .05, 8, 120), new T.MeshBasicMaterial({ color: '#bfe8ff', blending: T.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false })); gShock.visible = false; scene.add(gShock);
            const finMat = new T.MeshPhysicalMaterial({ color: '#dfe6f5', metalness: 1, roughness: .2, clearcoat: 1, emissive: '#ffb860', emissiveIntensity: .25 });
            const finGate = new T.Mesh(new T.TorusGeometry(1, .09, 12, 160, Math.PI), finMat); scene.add(finGate);
            const finBand = new T.Mesh(new T.TorusGeometry(1, .03, 8, 160, Math.PI), new T.MeshBasicMaterial({ color: '#ffe2a8', blending: T.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false })); scene.add(finBand);
            const finPost = new T.InstancedMesh(new T.CylinderGeometry(.12, .16, 1, 16), finMat, 2); scene.add(finPost);
            const banner = new T.Mesh(new T.PlaneGeometry(1, .16), new T.MeshBasicMaterial({ map: bannerTex(T, 'FINISH'), transparent: true, side: T.DoubleSide, toneMapped: false })); scene.add(banner);

            /* ships — every part is one InstancedMesh, so 30 ships cost the same draw calls as 1 */
            const G = shipGeos(T, low);
            const mHull = new T.MeshPhysicalMaterial({ vertexColors: true, color: '#d3d9e6', metalness: .78, roughness: .32, clearcoat: 1, clearcoatRoughness: .1, envMapIntensity: 1.25 });
            G3.pbr(T, 'metal_painted', { repeat: [2, 2] }).then((px) => { if (!px || !alive) return; mHull.normalMap = px.normalMap || null; mHull.roughnessMap = px.roughnessMap || null; mHull.normalScale.set(1.3, 1.3); mAcc.normalMap = mHull.normalMap; mAcc.roughnessMap = mHull.roughnessMap; mAcc.normalScale.set(1, 1); mAcc.needsUpdate = true; mHull.needsUpdate = true; disposeList.push(...Object.values(px)); }).catch(() => { });
            const mAcc = new T.MeshPhysicalMaterial({ vertexColors: true, color: '#ffffff', metalness: .5, roughness: .28, clearcoat: 1, clearcoatRoughness: .08 });
            const mCan = new T.MeshPhysicalMaterial({ color: '#081428', metalness: .3, roughness: .03, clearcoat: 1, envMapIntensity: 2.4, emissive: '#0d3a6e', emissiveIntensity: .45 });
            const mTrim = new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
            const mNav = new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
            const atlas = numAtlas(T); disposeList.push(atlas);
            const mDec = new T.ShaderMaterial({ uniforms: { map: { value: atlas } }, vertexShader: DECAL_VS, fragmentShader: DECAL_FS, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
            const mNoz = new T.MeshBasicMaterial({ color: '#ffffff', blending: T.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false });
            const flU = { uT: U.t };
            const mFlame = new T.ShaderMaterial({ uniforms: flU, vertexShader: FLAME_VS, fragmentShader: FLAME_FS, blending: T.AdditiveBlending, transparent: true, depthWrite: false, side: T.DoubleSide });
            const mTrail = new T.ShaderMaterial({ vertexShader: TRAIL_VS, fragmentShader: TRAIL_FS, blending: T.AdditiveBlending, transparent: true, depthWrite: false, side: T.DoubleSide });
            const shU = { uT: U.t };
            const mShield = new T.ShaderMaterial({ uniforms: shU, vertexShader: SHIELD_VS, fragmentShader: SHIELD_FS, blending: T.AdditiveBlending, transparent: true, depthWrite: false });
            const mAura = new T.MeshBasicMaterial({ color: '#ffffff', blending: T.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false });
            const cellA = new T.InstancedBufferAttribute(new Float32Array(MAXN), 1); G.decal.setAttribute('aCell', cellA);
            const kdA = new T.InstancedBufferAttribute(new Float32Array(MAXN), 1); [G.hull, G.accent, G.trim, G.can, G.nav, G.decal].forEach((g) => g.setAttribute('aKd', kdA));
            [mHull, mAcc, mCan, mTrim, mNav].forEach((m) => { m.onBeforeCompile = (sh) => { sh.vertexShader = 'attribute float kd;attribute float aKd;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nif(abs(kd-aKd)>.5)transformed=vec3(0.);'); }; m.customProgramCacheKey = () => 'g3kd'; });
            const IM = (g, m, ord) => { const x = new T.InstancedMesh(g, m, MAXN); x.count = 0; x.frustumCulled = false; if (ord) x.renderOrder = ord; scene.add(x); return x; };
            const iHull = IM(G.hull, mHull), iAcc = IM(G.accent, mAcc), iTrim = IM(G.trim, mTrim), iCan = IM(G.can, mCan), iNav = IM(G.nav, mNav), iDec = IM(G.decal, mDec, 2), iNoz = IM(G.noz, mNoz, 3), iFlame = IM(G.flame, mFlame, 4), iTrail = IM(G.trail, mTrail, 4);
            const iShield = IM(new T.SphereGeometry(1, low ? 14 : 28, low ? 8 : 14), mShield, 5), iAura = IM(new T.TorusGeometry(.78, .03, 4, low ? 24 : 48), mAura, 5), iShock = IM(new T.TorusGeometry(.3, .025, 4, low ? 20 : 36), mAura, 5);
            const white = new T.Color(1, 1, 1); for (let i = 0; i < MAXN; i++) [iHull, iAcc, iTrim, iNav, iNoz, iFlame, iTrail, iShield, iAura, iShock].forEach((m) => m.setColorAt(i, white));
            const insts = [iHull, iAcc, iTrim, iCan, iNav, iDec, iNoz, iFlame, iTrail, iShield, iAura, iShock];
            /* pooled soft particles: additive sparks + alpha smoke/dust */
            function pool(n, fs, blend) {
                const g = new T.BufferGeometry(), P = new Float32Array(n * 3), Sz = new Float32Array(n), Al = new Float32Array(n), Cl = new Float32Array(n * 3);
                g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('sz', new T.BufferAttribute(Sz, 1)); g.setAttribute('al', new T.BufferAttribute(Al, 1)); g.setAttribute('cl', new T.BufferAttribute(Cl, 3));
                const m = new T.Points(g, new T.ShaderMaterial({ uniforms: { uPx: starU.uPx }, vertexShader: PART_VS, fragmentShader: fs, blending: blend, transparent: true, depthWrite: false }));
                m.frustumCulled = false; m.renderOrder = 7; scene.add(m);
                return { m, g, P, Sz, Al, Cl, n, V: new Float32Array(n * 3), life: new Float32Array(n), max: new Float32Array(n), s0: new Float32Array(n), gr: new Float32Array(n), drag: 0, grav: 0, k: 0, live: 0 };
            }
            const sparks = pool(low ? 220 : 640, PART_FS, T.AdditiveBlending), smoke = pool(low ? 70 : 200, SMOKE_FS, T.NormalBlending);
            sparks.drag = 1.6; sparks.grav = -3; smoke.drag = 1.2; smoke.grav = .6;
            const FXK = low ? .4 : 1;
            function emit(pl, at, n, o) {
                n = Math.max(1, Math.round(n * FXK)); const c = o.col || white, sp0 = o.speed || 4;
                for (let j = 0; j < n; j++) {
                    const k = pl.k = (pl.k + 1) % pl.n, a = Math.random() * 6.283, u = o.ring ? (Math.random() - .5) * .15 : Math.random() * 2 - 1, r = Math.sqrt(1 - u * u), v = sp0 * (.35 + Math.random() * .65);
                    pl.P[k * 3] = at.x; pl.P[k * 3 + 1] = at.y; pl.P[k * 3 + 2] = at.z;
                    pl.V[k * 3] = Math.cos(a) * r * v + (o.vx || 0); pl.V[k * 3 + 1] = (o.ring ? u : u) * v + (o.up || 0); pl.V[k * 3 + 2] = Math.sin(a) * r * v + (o.vz || 0);
                    pl.life[k] = pl.max[k] = (o.life || .8) * (.6 + Math.random() * .6); pl.s0[k] = (o.size || .12) * (.6 + Math.random() * .8); pl.gr[k] = o.grow || 0;
                    const tint = .75 + Math.random() * .5; pl.Cl[k * 3] = Math.min(1, c.r * tint); pl.Cl[k * 3 + 1] = Math.min(1, c.g * tint); pl.Cl[k * 3 + 2] = Math.min(1, c.b * tint);
                }
                pl.live = 2;
            }
            function stepPool(pl, dt) {
                if (!pl.live) return; let any = false; const dr = Math.pow(1 / (1 + pl.drag), dt);
                for (let k = 0; k < pl.n; k++) {
                    if (pl.life[k] <= 0) { if (pl.Al[k] !== 0) { pl.Al[k] = 0; } continue; }
                    any = true; pl.life[k] -= dt; const t = Math.max(0, pl.life[k] / pl.max[k]);
                    pl.V[k * 3] *= dr; pl.V[k * 3 + 1] = pl.V[k * 3 + 1] * dr + pl.grav * dt; pl.V[k * 3 + 2] *= dr;
                    pl.P[k * 3] += pl.V[k * 3] * dt; pl.P[k * 3 + 1] += pl.V[k * 3 + 1] * dt; pl.P[k * 3 + 2] += pl.V[k * 3 + 2] * dt;
                    pl.Al[k] = pl === smoke ? t * t * .55 : t * (1.2 - .2 * t); pl.Sz[k] = pl.s0[k] * (1 + pl.gr[k] * (1 - t)) * (pl === smoke ? 1 : .6 + .4 * t);
                }
                ['position', 'sz', 'al', 'cl'].forEach((a) => { pl.g.attributes[a].needsUpdate = true; });
                if (!any) pl.live = Math.max(0, pl.live - 1);
            }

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
            const PSC = .85, PH = [2.2, 1.5, 1.0], PX = [0, -3.05, 3.05], PCOL = ['#ffcf5a', '#dfe6f2', '#e0915a'];
            const pedestals = PH.map((h, i) => {
                const m = new T.Mesh(T.RoundedBoxGeometry ? new T.RoundedBoxGeometry(2.8, h, 2.5, 4, .14) : new T.BoxGeometry(2.8, h, 2.5), new T.MeshPhysicalMaterial({ color: PCOL[i], metalness: 1, roughness: .2, clearcoat: 1, clearcoatRoughness: .08 }));
                m.geometry.translate(0, h / 2, 0);
                const tx = G3.H.textTex(T, String(i + 1), { color: '#ffffff', stroke: 'rgba(0,0,0,.45)' });
                const sh = new T.Mesh(new T.PlaneGeometry(1.05, 1.05), new T.MeshBasicMaterial({ map: tx, color: '#000000', transparent: true, opacity: .45, depthWrite: false })); sh.position.set(.04, h * .5 - .05, 1.262); m.add(sh);
                const num = new T.Mesh(new T.PlaneGeometry(1.0, 1.0), new T.MeshStandardMaterial({ map: tx, transparent: true, depthWrite: false, metalness: .6, roughness: .25, emissive: PCOL[i], emissiveIntensity: .35, emissiveMap: tx })); num.position.set(0, h * .5, 1.27); m.add(num);
                const top = new T.Mesh(new T.PlaneGeometry(2.5, 2.2), new T.MeshBasicMaterial({ map: glowTex(T, [[0, 'rgba(255,255,255,.55)'], [.7, 'rgba(255,255,255,.12)'], [1, 'rgba(255,255,255,0)']], 64), color: PCOL[i], blending: T.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false }));
                top.rotation.x = -Math.PI / 2; top.position.y = h + .012; m.add(top);
                m.position.x = PX[i]; m.userData.h = h; pod.add(m); return m;
            });
            const podGlow = new T.Sprite(new T.SpriteMaterial({ map: glowTex(T, [[0, 'rgba(255,210,140,.55)'], [.4, 'rgba(255,170,90,.15)'], [1, 'rgba(255,150,60,0)']], 128), blending: T.AdditiveBlending, transparent: true, depthWrite: false, toneMapped: false }));
            podGlow.scale.set(16, 10, 1); podGlow.position.set(0, 2.4, -1.5); pod.add(podGlow);
            const spot = new T.SpotLight(0xfff0d6, 0, 26, .36, .55, 1.2); spot.position.set(0, 12, PZ + 1.5); spot.target.position.set(0, PH[0], PZ); scene.add(spot, spot.target);
            const beam = new T.Mesh(new T.CylinderGeometry(.5, 2.0, 11, 40, 1, true), new T.ShaderMaterial({ uniforms: { uA: { value: 0 } }, vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: BEAM_FS, blending: T.AdditiveBlending, transparent: true, depthWrite: false, side: T.DoubleSide }));
            beam.position.set(0, PH[0] - .6 + 5.6, PZ); scene.add(beam);
            const crown = (() => {
                const KEEP = { position: 1, normal: 1, uv: 1 }, ni = (g) => { let x = g.index ? g.toNonIndexed() : g; Object.keys(x.attributes).forEach((k) => { if (!KEEP[k]) x.deleteAttribute(k); }); return x; };
                const parts = [new T.CylinderGeometry(.34, .3, .16, 32, 1, true)];
                for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2, c = new T.ConeGeometry(.08, .26, 10); c.translate(Math.cos(a) * .31, .2, Math.sin(a) * .31); parts.push(c); const b = new T.SphereGeometry(.045, 10, 6); b.translate(Math.cos(a) * .31, .35, Math.sin(a) * .31); parts.push(b); }
                const m = new T.Mesh(T.mergeGeometries(parts.map(ni), false), new T.MeshPhysicalMaterial({ color: '#ffd04a', metalness: 1, roughness: .18, clearcoat: 1, emissive: '#ff9a10', emissiveIntensity: .35, side: T.DoubleSide }));
                m.visible = false; scene.add(m); return m;
            })();

            /* ---------------- state */
            const ships = new Map(); let seen = 0, list = [], meId = '', nq = 10, lay = { ln: 1, sp: 3, sc: 1, decks: 1 };
            let ui = 'home', goldF = false, region = { s: .2, e: .66 }, lastRev = -1, lastQ = -1, endShown = false, podIds = [], tNow = 0, travel = 0, boostAmt = 0, measureT = 0, focusX = 0, focusY = 0, demo = false, endT = 0, orbit = 0, myOk = 0, lastDomRev = -1, endDom = false, prevRank = new Map(), prevScore = new Map(), meZ = 0, lastMeZ = 0, edgeOn = false;
            const top3 = ['', '', ''], rankArr = [], isTop = (id) => id === top3[0] || id === top3[1] || id === top3[2];
            const fadeS = G3.spring(1, { k: 40, c: 12 }), stp = (sp, d) => { const n = Math.min(4, Math.ceil(d * 30 - 1e-6)) || 1; let v = sp.x; for (let k = 0; k < n; k++) v = sp.step(d / n); return v; }; let camBack = 0, shipCorr = 0, hudB = 0, goldWas = false, hidAt = 0;
            const gold = G3.spring(0, { k: 30, c: 11 }), fovS = G3.spring(58, { k: 90, c: 13 }), offX = G3.spring(0, 'gentle'), offY = G3.spring(0, { k: 60, c: 16 });
            offX.c = 16;
            const camP = { x: G3.spring(0, { k: 22, c: 9.5 }), y: G3.spring(3, { k: 22, c: 9.5 }), z: G3.spring(9, { k: 22, c: 9.5 }) };
            const camL = { x: G3.spring(0, { k: 30, c: 11 }), y: G3.spring(0, { k: 30, c: 11 }), z: G3.spring(-10, { k: 30, c: 11 }) };
            const podS = G3.spring(0, { k: 70, c: 12 });
            const RCC = RC.map((c) => new T.Color(c)), RCH = RC.map((c) => new T.Color(1, 1, 1).lerp(new T.Color(c), .28)), CG = new T.Color(1, .8, .35), CRD = new T.Color(1, .25, .3), c2 = new T.Color();
            const v1 = new T.Vector3(), v2 = new T.Vector3(), vS = new T.Vector3(), q = new T.Quaternion(), eu = new T.Euler(), m4 = new T.Matrix4(), m5 = new T.Matrix4(), col = new T.Color(), vLook = new T.Vector3();
            const labH = () => (st.w > 860 ? 34 : 28) / Math.max(300, st.h) * 2 * Math.tan(fovS.x * Math.PI / 360), c3 = new T.Color();
            /* DOM feedback layers on the overlay */
            const mkEl = (cls) => { const e = D.createElement('div'); e.className = cls; host.appendChild(e); return e; };
            const edgeEl = mkEl('g3gr-edge'), flashEl = mkEl('g3gr-flash'), streakEl = mkEl('g3gr-streak'), srEl = mkEl('g3gr-sr'); srEl.setAttribute('role', 'status'); srEl.setAttribute('aria-live', 'polite');
            /* every gr-js render: swap emoji for icons, mark the chosen answer, start the reveal choreography before first paint */
            const mo = new MutationObserver(() => {
                const root = D.getElementById('gr-ui'); if (!root || !alive) return;
                mo.disconnect();
                try {
                    deEmoji(root);
                    root.querySelectorAll('.grx-opts .grx-opt').forEach((b) => b.setAttribute('aria-pressed', b.classList.contains('sel') ? 'true' : 'false'));
                    root.querySelectorAll('.grx-lr em').forEach((e) => { if (!e.getAttribute('aria-label')) e.setAttribute('aria-label', 'team ' + (e.textContent.replace('●', '').trim() || 'colour')); });
                    const R2 = GRS(); if (R2 && R2.rev && R2.rev.i !== lastDomRev && /^(hrev|prev)$/.test(R2.ui) && root.querySelector('.grx-scr.rev')) { lastDomRev = R2.rev.i; domReveal(R2); }
                } catch (e) { }
                mo.observe(host, { childList: true, subtree: true });
            });
            mo.observe(host, { childList: true, subtree: true });
            { const r0 = D.getElementById('gr-ui'); if (r0) deEmoji(r0); }
            /* solo: a hidden tab does not eat the answer time */
            const onVis = () => { const G = GRS(); if (D.hidden) { if (G && G.solo && G.ui === 'pq') clockPause(); } else if (CLK.hold) { clockResume(); try { G3.ui.float(host, st.w / 2, st.h * .4, 'Resumed', '#ffd27a'); } catch (e) { } } };
            D.addEventListener('visibilitychange', onVis);

            function mkShip(p) {
                const s = { id: p.id, idx: seen++, name: '', type: '', c: 0, score: 0, born: tNow,
                    x: G3.spring(0, { k: 26, c: 10 }), y: G3.spring(0, { k: 26, c: 10 }), z: G3.spring(4, { k: 16, c: 8 }), kick: G3.spring(0, { k: 60, c: 7 }), roll: G3.spring(0, { k: 80, c: 9 }),
                    thrust: 0, wob: 0, shield: G3.spring(0, { k: 160, c: 16 }), shFlash: 0, x2: G3.spring(0, { k: 160, c: 16 }), ph: Math.random() * 6.28, label: null, labKey: '', lc: null, rank: 0, full: '', shock: 0, sq: 0, podIn: 0, landed: 0, spin: 0, px: 0, py: 0, pz: 0, lastX: 0, bank: 0, red: 0, gold: 0 };
                s.z.set(4); return s;
            }
            function setLabel(s) {
                const key = s.type + ' ' + s.name + '|' + (s.id === meId ? 1 : 0) + '|' + s.rank + '|' + s.c;
                if (s.labKey === key) return; s.labKey = key;
                if (!s.label) {
                    s.lc = D.createElement('canvas'); s.lc.width = 512; s.lc.height = 80;
                    const tx = new T.CanvasTexture(s.lc); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4;
                    s.label = new T.Sprite(new T.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, depthTest: true, sizeAttenuation: false, toneMapped: false })); s.label.renderOrder = 8; s.label.center.set(.5, 0); scene.add(s.label);
                }
                drawLabel(s.lc, s.type, s.name, s.id === meId, RC[s.c % 8], demo ? 0 : s.rank); s.label.material.map.needsUpdate = true;
            }
            function dropShip(s) { if (s.label) { scene.remove(s.label); if (s.label.material.map) s.label.material.map.dispose(); s.label.material.dispose(); s.label = null; } ships.delete(s.id); }
            function layout() {
                const ids = Array.from(ships.values()).sort((a, b) => a.idx - b.idx), N = ids.length; if (!N) return;
                const decks = N > 12 ? 2 : 1, ln = Math.ceil(N / decks), spc = N === 1 ? 3 : Math.min(3.1, Math.max(1.9, 34 / ln)), sc = clamp(spc / 3, .64, 1);
                lay = { ln, sp: spc, sc, decks };
                const mi = ids.findIndex((s) => s.id === meId); if (mi >= 0) { const me = ids.splice(mi, 1)[0]; ids.splice(decks === 2 ? Math.floor(ln / 2) : Math.floor(N / 2), 0, me); }
                const asp = st.w / Math.max(1, st.h), htan = Math.tan((58 + (asp > 1 ? -4 : 0)) * Math.PI / 360) * asp, port = asp < .8 ? 1.22 : 1, dCam = (7.4 + (decks - 1) * 1.4) * port, meL = mi >= 0 ? (decks === 2 ? Math.floor(ln / 2) : Math.floor(N / 2)) % ln : -1;
                ids.forEach((s, i) => { const lane = i % ln, deck = Math.floor(i / ln); s.lx = (lane - (ln - 1) / 2) * spc; s.ly = deck * 1.75; const k = meL < 0 ? 0 : Math.abs(lane - meL); s.lz = k && k <= 3 ? -clamp((k * spc + 1.5 * sc) / (.88 * htan) - dCam, 0, 16) : 0; });
                trU.uSp.value = spc; trU.uLn.value = ln; trU.uHalf.value = ln * spc / 2 + 1.1; track.scale.x = trU.uHalf.value * 2 + .2;
                const gr = trU.uHalf.value + .4, hw = trU.uHalf.value;
                for (let k = 0; k < 2; k++) { m4.compose(v1.set((k ? 1 : -1) * (hw + .05), -.55, -L / 2 + 5), q.identity(), vS.set(1, 1, L + 60)); rails.setMatrixAt(k, m4); } rails.instanceMatrix.needsUpdate = true;
                for (let k = 0; k < 4; k++) {
                    m4.compose(v1.set(0, -.62, gZ[k]), q.identity(), vS.set(gr, gr * .6, 1)); gMetal.setMatrixAt(k, m4);
                    m4.compose(v1.set(0, -.62, gZ[k] + .09), q.identity(), vS.set(gr * .985, gr * .6 * .985, 1)); gates.setMatrixAt(k, m4);
                    gNum[k].position.set(0, -.62 + gr * .6 + .85, gZ[k]);
                }
                gMetal.instanceMatrix.needsUpdate = true; gates.instanceMatrix.needsUpdate = true;
                const fg = gr + .3; finGate.position.set(0, -.62, -L); finGate.scale.set(fg, fg * .62, 1); finBand.position.set(0, -.62, -L + .1); finBand.scale.copy(finGate.scale);
                for (let k = 0; k < 2; k++) { m4.compose(v1.set((k ? 1 : -1) * fg, .2, -L), q.identity(), vS.set(1, 1.7, 1)); finPost.setMatrixAt(k, m4); } finPost.instanceMatrix.needsUpdate = true;
                banner.position.set(0, -.62 + fg * .62 + .55, -L); banner.scale.set(Math.max(4, fg * 1.1), Math.max(4, fg * 1.1), 1);
                beacon.position.set(-(hw + 9), -3.5, -L * .58);
            }

            /* ---------------- effects */
            function boostShip(s, x2) {
                s.kick.v -= RED ? 4 : 16; s.thrust = x2 ? 2.4 : 1.7; s.roll.v += (Math.random() < .5 ? -1 : 1) * 6; s.shock = 1;
                if (x2) s.x2.to(1);
                emit(sparks, v1.set(s.px, s.py - .02, s.pz + 1.0 * lay.sc), s.id === meId ? 30 : 14, { col: x2 ? CG : RCC[s.c % 8], speed: 5, vz: 6, life: .7, size: .1 });
            }
            function stallShip(s, saved) {
                if (saved) { s.shield.to(1); s.shFlash = 1; s.kick.v += 3; return; }
                s.kick.v += RED ? 2 : 7; s.wob = 1; s.thrust = -.9; s.red = 1; if (!RED) s.spin = 1;
                emit(sparks, v1.set(s.px, s.py + .1, s.pz), s.id === meId ? 22 : 10, { col: CRD, speed: 4, life: .6, size: .09 });
                emit(smoke, v1.set(s.px, s.py + .1, s.pz + .7 * lay.sc), s.id === meId ? 26 : 8, { col: c3.setRGB(.22, .22, .26), speed: .9, vz: 1.5, up: .5, life: 1.6, size: .5, grow: 2.2 });
            }
            const hb = () => host.getBoundingClientRect();
            function countUp(el, a, b, dur, delay) {
                if (!el || a === b) return; const t0 = performance.now() + (delay || 0); el.textContent = a.toLocaleString('en-US');
                const f = (now) => { if (!alive || !el.isConnected) return; const t = clamp((now - t0) / dur, 0, 1), e = 1 - Math.pow(1 - t, 3); el.textContent = Math.round(a + (b - a) * e).toLocaleString('en-US'); if (t < 1) requestAnimationFrame(f); };
                requestAnimationFrame(f);
            }
            function flyTo(text, x, y, target, done) {
                const e = D.createElement('div'); e.className = 'g3gr-fly'; e.textContent = text; e.style.left = x + 'px'; e.style.top = y + 'px'; host.appendChild(e);
                const r = target && target.getBoundingClientRect(), h0 = hb(), tx = r ? r.left - h0.left + r.width * .7 - x : 0, ty = r ? r.top - h0.top + r.height / 2 - y : -60;
                const an = e.animate([{ transform: 'translate(-50%,-50%) scale(.6)', opacity: 0 }, { transform: 'translate(-50%,-120%) scale(.95)', opacity: 1, offset: .25 }, { transform: `translate(calc(-50% + ${tx}px),calc(-50% + ${ty}px)) scale(.7)`, opacity: .9 }], { duration: RED ? 300 : 820, easing: 'cubic-bezier(.5,0,.25,1)', fill: 'forwards' });
                an.onfinish = () => { e.remove(); if (done) done(); };
            }
            function flashRed() { if (RED) return; flashEl.animate([{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 0 }], { duration: 650, easing: 'ease-out' }); }
            function domReveal(R2) {
                const root = D.getElementById('gr-ui'); if (!root) return;
                const rows = root.querySelectorAll('.grx-side .grx-lr, .grx-card .grx-lr'); const nr = new Map(), ns = new Map(); let rowH = 42;
                rows.forEach((row, k) => {
                    const n = row.querySelector('.n'), sEl = row.querySelector('.s'); if (!n || !sEl) return;
                    const name = n.textContent.trim(), now = parseInt(sEl.textContent.replace(/[^0-9]/g, ''), 10) || 0, was = prevScore.has(name) ? prevScore.get(name) : 0, pk = prevRank.get(name);
                    if (k === 0) rowH = row.getBoundingClientRect().height + 6 || 42;
                    if (!RED) { sEl.textContent = was.toLocaleString('en-US'); countUp(sEl, was, now, 600, 260 + k * 40); if (pk != null && pk !== k && row.offsetParent) { const kEl = row.querySelector('.k'), kNow = kEl && kEl.textContent; if (kEl) kEl.textContent = String(pk + 1); const d = clamp(pk - k, -3, 3); const an = row.animate([{ transform: `translateY(${d * rowH}px)` }, { transform: 'none' }], { duration: 560, delay: 260 + k * 40, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }); an.onfinish = () => { if (kEl) kEl.textContent = kNow; }; } }
                    nr.set(name, k); ns.set(name, now);
                });
                if (nr.size) { prevRank = nr; prevScore = ns; }
                const r = R2.rev && R2.rev.res && R2.rev.res[meId];
                if (r) srEl.textContent = r[0] ? 'Correct, plus ' + r[1] + ' points' : r[1] ? 'Wrong, the shield saved ' + r[1] + ' points' : 'Wrong answer';
                if (r) {
                    const stk = r[0] ? (r[2] | 0) : (r[4] === 'sh' && r[1] > 0 ? (r[2] | 0) : 0);
                    if (stk > 1) { streakEl.innerHTML = svgI('fire') + ' ' + stk + ' in a row'; streakEl.classList.add('on'); } else streakEl.classList.remove('on');
                }
            }
            function domEnd(R2) {
                const scr = D.querySelector('#gr-ui .grx-scr'); if (!scr || !scr.querySelector('.grx-place') || scr.querySelector('.g3gr-rw')) return !!(scr && scr.querySelector('.g3gr-rw'));
                const row = R2.end && R2.end.rows && R2.end.rows.find((x) => x[0] === meId); if (!row) return true;
                const pl = row[6], win = pl <= 3, stars = pl === 1 ? 3 : win ? 2 : myOk > 0 ? 1 : 0, val = win ? (row[7] | 0) : (row[5] | 0), acc = Math.round(myOk / Math.max(1, nq) * 100);
                const card = D.createElement('div'); card.className = 'g3gr-rw';
                let lvl = 1, lp = 0; try { const xp = +((W.state && state.user && state.user.gamePts) || 0); lvl = Math.floor(Math.sqrt(xp / 40)) + 1; const a = 40 * (lvl - 1) * (lvl - 1), b = 40 * lvl * lvl; lp = clamp((xp - a) / (b - a), .03, 1); } catch (e) { }
                card.innerHTML = `<div class="g3gr-st">${[0, 1, 2].map((k) => `<i class="${k < stars ? 'on' : ''}" style="animation-delay:${520 + k * 200}ms"></i>`).join('')}</div><div class="row"><div class="ic">${svgI(win ? 'coin' : 'rocket')}</div><div class="tx"><b>${win ? '+' : ''}<span class="g3gr-xp">0</span>${win ? ' XP' : ''}</b><small>${myOk} of ${nq} correct${win ? '' : ' · score'}</small></div></div><div class="g3gr-lvrow"><span class="g3gr-lv">Level ${lvl}</span><div class="bar"><u></u></div></div>`;
                const anchor = scr.querySelector('.grx-hint') || scr.querySelector('.grx-sub'); if (anchor) anchor.after(card); else scr.appendChild(card);
                countUp(card.querySelector('.g3gr-xp'), 0, val, 900, 700);
                setTimeout(() => { const u = card.querySelector('.bar u'); if (u) u.style.transform = 'scaleX(' + lp + ')'; }, 750);
                [0, 1, 2].forEach((k) => { if (k < stars) setTimeout(() => { if (alive) G3.sfx.pop(); }, 520 + k * 200); });
                if (win && !RED) {
                    const pr = scr.querySelector('.grx-place').getBoundingClientRect(), ic = card.querySelector('.ic'), h0 = hb();
                    for (let k = 0; k < 8; k++) setTimeout(() => {
                        if (!alive || !ic.isConnected) return; const ir = ic.getBoundingClientRect(), x = pr.left - h0.left + pr.width / 2 + (Math.random() - .5) * 120, y = pr.top - h0.top + pr.height / 2;
                        const c = D.createElement('div'); c.className = 'g3gr-coin'; c.style.left = x + 'px'; c.style.top = y + 'px'; host.appendChild(c);
                        const dx = ir.left - h0.left + ir.width / 2 - x, dy = ir.top - h0.top + ir.height / 2 - y;
                        c.animate([{ transform: 'translate(0,0) scale(.4)', opacity: 0 }, { transform: `translate(${dx * .3}px,${dy * .3 - 70}px) scale(1.15)`, opacity: 1, offset: .4 }, { transform: `translate(${dx}px,${dy}px) scale(.6)`, opacity: .9 }], { duration: 760, easing: 'cubic-bezier(.45,0,.3,1)', fill: 'forwards' }).onfinish = () => { c.remove(); if (alive) { G3.sfx.coin(); ic.animate([{ transform: 'scale(1.25)' }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.34,1.56,.64,1)' }); } };
                    }, 900 + k * 90);
                }
                return true;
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
                        if (r[0]) {
                            myOk++;
                            const tgt = () => D.querySelector('#gr-ui .grx-side .grx-lr.me') || D.querySelector('#gr-ui .grx-lr.me') || D.querySelector('#gr-ui .grx-res b');
                            if (p) setTimeout(() => { if (!alive) return; const t = tgt(), rp = D.querySelector('#gr-ui .grx-res'), hb = host.getBoundingClientRect(), rb = rp && rp.getBoundingClientRect(), fx0 = rb && rb.width ? rb.left - hb.left + rb.width / 2 : p.x, fy0 = rb && rb.width ? rb.bottom - hb.top + 4 : p.y - 14; flyTo('+' + r[1], fx0, fy0, t, () => { const t2 = tgt(); if (t2 && t2.classList) { t2.classList.remove('bump'); void t2.offsetWidth; t2.classList.add('bump'); } }); }, 180);
                            G3.sfx.ok();
                        } else {
                            if (p) G3.ui.float(host, p.x, p.y - 64, r[1] ? 'Shield +' + r[1] : r[3] < 0 ? 'Too slow' : 'Stalled', r[1] ? '#8fd3ff' : '#ff9aac');
                            if (!r[1]) { st.shake(.2); G3.sfx.thud(); G3.buzz([30, 40, 30]); flashRed(); } else st.shake(.06);
                        }
                    }
                }
            }
            function onQuestion(R2) { if (R2 && R2.q && R2.q.i === 0) { myOk = 0; prevRank = new Map(); prevScore = new Map(); } ships.forEach((s) => { s.shield.to(0); s.x2.to(0); }); streakEl.classList.toggle('on', streakEl.classList.contains('on') && !!(R2 && R2.q && R2.q.i)); }
            function onEnd() {
                const R2 = GRS(); if (!R2 || !R2.end) return; endShown = true; endT = 0; orbit = 0;
                podIds = R2.end.rows.slice(0, 3).map((r) => r[0]);
                pod.visible = true; podS.set(0); podS.to(1); endDom = false; streakEl.classList.remove('on');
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
                if (CLK.on && !CLK.hold && /^(pend|home|setup)$/.test(ui)) clockRestore();
                gold.to(goldF ? 1 : 0); U.gold.value = gold.step(dt);
                if (st.bloom) { st.bloom.strength = .3 - .1 * U.gold.value; st.bloom.threshold = .95; }
                railM.emissive.setRGB(.55 * U.gold.value, .32 * U.gold.value, .05 * U.gold.value); gMetal.material.emissive.setRGB(.4 * U.gold.value, .24 * U.gold.value, .04 * U.gold.value);
                if (goldF && !goldWas && /^(hq|pq)$/.test(ui)) { const nv = mkEl('g3gr-nova'); setTimeout(() => nv.remove(), 800); G3.sfx.whoosh(); setTimeout(() => { if (alive) G3.sfx.coin(); }, 260); }
                goldWas = goldF && /^(hq|pq|hrev|prev)$/.test(ui);
                const menu = /^(home|setup|join|wait|hlobby|plobby)$/.test(ui);
                fadeS.to(menu ? .3 : 1); U.fade.value = fadeS.step(dt);
                for (let k = 0; k < 4; k++) { gFlash[k] *= Math.pow(.08, dt); const f = .55 + gFlash[k] * 2.5; c3.setRGB((.37 + .63 * U.gold.value) * f, (.72 + .1 * U.gold.value) * f, (1 - .7 * U.gold.value) * f); gates.setColorAt(k, c3); v2.copy(gNum[k].position).project(cam); const gy = (-v2.y * .5 + .5) * st.h; gNum[k].material.opacity = (v2.z < 1 && gy > hudB + 10 ? .85 : 0) + gFlash[k] * .15 * (gy > hudB ? 1 : 0); gNum[k].scale.setScalar(1.1 + gFlash[k] * .6); }
                gates.instanceColor.needsUpdate = true;
                /* timer edge glow in the last 3 s */
                const left = R2 && R2.tEnd ? (R2.tEnd - Date.now()) / 1000 : 99, eo = ui === 'pq' && R2 && R2.ans < 0 && left <= 3 && left > 0;
                if (eo !== edgeOn) { edgeOn = eo; edgeEl.classList.toggle('on', eo); }
                if (!/^(hq|pq|hrev|prev)$/.test(ui) && streakEl.classList.contains('on')) streakEl.classList.remove('on');

                /* game events from gr-js state */
                if (R2) {
                    if (R2.q && R2.q.i !== lastQ && /^(hq|pq)$/.test(ui)) { lastQ = R2.q.i; onQuestion(R2); if (R2.q.i === 0) { measureT = 0; api._snap = 3; } }
                    if (R2.rev && R2.rev.i !== lastRev && /^(hrev|prev)$/.test(ui)) { lastRev = R2.rev.i; onReveal(R2.rev); }
                    if (R2.rev && R2.rev.i !== lastDomRev && /^(hrev|prev)$/.test(ui) && D.querySelector('#gr-ui .grx-scr.rev')) { lastDomRev = R2.rev.i; domReveal(R2); }
                    if (isEnd && endShown && !endDom) endDom = domEnd(R2);
                    if (isEnd && !endShown) onEnd();
                    if (!isEnd && endShown) { endShown = false; podS.to(0); ships.forEach((s) => { s.podIn = 0; s.landed = 0; }); }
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
                travel += dt * spd; spU.uTr.value = travel; spU.uLen.value = 1.5 + boostAmt * 9; spU.uOp.value = (RED ? .1 : .18) + boostAmt * .42;
                trU.uScroll.value = travel * .02;

                /* ships */
                const N = ships.size, ps = podS.step(dt); let i = 0, me = null;
                pod.scale.set(1, Math.max(.001, ps), 1); podGlow.material.opacity = ps;
                spot.intensity = endShown ? 70 * ps : 0; beam.material.uniforms.uA.value = endShown ? ps * (.22 + .04 * Math.sin(tNow * 2)) : 0; beam.visible = ps > .01;
                const narrow = st.w < 640, showAll = N <= (narrow ? 5 : 12), lh = labH(), follow = !demo && !endShown && ships.has(meId);
                crown.visible = false; finGate.visible = finBand.visible = finPost.visible = banner.visible = !endShown;
                ships.forEach((s) => {
                    if (s.id === meId) me = s;
                    let tx = s.lx || 0, ty = s.ly || 0, tz = -clamp(s.score / (Math.max(1, nq) * 1050), 0, 1) * L;
                    const pi = endShown ? podIds.indexOf(s.id) : -1;
                    if (pi >= 0) { tx = PX[pi]; ty = -.6 + PH[pi] * ps + .15 * PSC + .01; tz = PZ; const dl = .7 + (2 - pi) * .25; if (!s.podIn) { s.podIn = 1; s.landed = 0; s.x.set(tx); s.z.set(tz); } if (endT < dl) { ty = PH[pi] + 9; s.y.set(ty); s.y.v = 0; } else if (s.podIn === 1) { s.podIn = 2; s.vy = -3; } }
                    else if (endShown) { tz = Math.min(tz, -L * .2); }
                    if (demo) { tx = (s.idx % 3 - 1) * 2.8; tz = (s.idx % 3 === 1 ? -1.6 : 0); ty = Math.sin(tNow * .7 + s.idx) * .25; if (ui === 'home') { if (s.idx) { tz = -60; ty = -30; } else { tx = 0; tz = 0; ty = .3 + Math.sin(tNow * .9) * .15; s.bank = Math.sin(tNow * .5) * .35; } } }
                    if (follow && pi < 0 && s.id !== meId) tz += s.lz || 0;
                    s.x.to(tx); s.y.to(ty); s.z.to(tz);
                    if (pi >= 0 && s.podIn === 2 && !s.landed) { s.vy -= 34 * dt; s.y.set(Math.max(ty, s.y.x + s.vy * dt)); s.y.v = 0; }
                    const x = stp(s.x, dt), y = stp(s.y, dt); let z = stp(s.z, dt) + s.kick.step(dt);
                    s.kick.to(0);
                    /* never let a rival sit between my camera and my ship */
                    if (follow && s.id !== meId) z = Math.min(z, meZ + .4 + (s.lz || 0) + Math.abs(x - (me ? me.px : 0)) * .08);
                    if (pi >= 0 && s.podIn === 2 && !s.landed && s.y.x - ty < .01) { s.landed = 1; s.sq = .9; st.shake(.15); emit(smoke, v1.set(x, PH[pi] - .58, PZ + .4), 26, { col: c3.setRGB(.75, .7, .62), speed: 2.6, ring: 1, life: 1.1, size: .35, grow: 2 }); G3.sfx.thud(); }
                    s.sq *= Math.pow(.02, dt);
                    const vx = (x - s.lastX) / Math.max(dt, 1e-3); s.lastX = x; s.bank += (clamp(-vx * .25, -.7, .7) - s.bank) * Math.min(1, dt * 6);
                    s.thrust += (0 - s.thrust) * Math.min(1, dt * 1.6); s.wob *= Math.pow(.18, dt); s.red *= Math.pow(.2, dt); s.shFlash *= Math.pow(.1, dt); s.shock = Math.max(0, s.shock - dt * 2.2);
                    if (s.spin > 0) { s.spin = Math.max(0, s.spin - dt * 1.4); }
                    const age = clamp((tNow - s.born) * 1.6, 0, 1), sc = (pi >= 0 ? PSC : lay.sc * (demo && ui === 'home' ? (s.idx ? .0001 : 1.25) : 1)) * G3.ease.back(age);
                    if (s.landed) s.y.set(Math.max(s.y.x, ty));
                    const bob = Math.sin(tNow * 1.4 + s.ph) * .09 * (RED ? .3 : 1), spinA = s.spin > 0 ? (1 - G3.ease.out(1 - s.spin)) * 0 + Math.sin((1 - s.spin) * Math.PI) * 2.4 : 0;
                    const r = s.roll.step(dt) + s.bank + Math.sin(tNow * .9 + s.ph) * .05 + Math.sin(tNow * 24) * s.wob * .45 + spinA;
                    s.roll.to(0);
                    const pitch = -s.thrust * .05 + Math.sin(tNow * 1.1 + s.ph) * .02 + (pi >= 0 ? .08 : 0), yaw = Math.sin(tNow * .6 + s.ph) * .03 + s.wob * Math.sin(tNow * 13) * .12 + (pi >= 0 ? Math.PI - .7 + (pi ? (pi === 1 ? .25 : -.25) : 0) + Math.sin(tNow * .8 + pi) * .1 : 0);
                    s.px = x; s.py = y + bob; s.pz = z;
                    if (s.id === meId) { meZ = z; for (let k = 0; k < 4; k++) if (!demo && lastMeZ > gZ[k] && z <= gZ[k] && ui !== 'home') { gFlash[k] = 1; gShock.visible = true; gShock.userData.t = 0; gShock.position.set(0, -.62, gZ[k]); G3.sfx.tick(); } lastMeZ = z; }
                    const sqv = s.sq * Math.cos((1 - s.sq) * 14);
                    eu.set(pitch, yaw, r); q.setFromEuler(eu); v1.set(x, s.py, z); vS.set(sc * (1 + .22 * sqv), sc * (1 - .32 * sqv), sc * (1 + .22 * sqv)); m4.compose(v1, q, vS);
                    iHull.setMatrixAt(i, m4); iAcc.setMatrixAt(i, m4); iCan.setMatrixAt(i, m4); iTrim.setMatrixAt(i, m4); iNav.setMatrixAt(i, m4); iDec.setMatrixAt(i, m4);
                    iHull.setColorAt(i, RCH[s.c % 8]); iAcc.setColorAt(i, RCC[s.c % 8]);
                    if (cellA.array[i] !== s.idx % 32) { cellA.array[i] = s.idx % 32; cellA.needsUpdate = true; }
                    { const kk = KIND[s.type] || 0; if (kdA.array[i] !== kk) { kdA.array[i] = kk; kdA.needsUpdate = true; } }
                    const blink = ((tNow * 1.2 + s.ph) % 1) < .1 ? .95 : .18; iNav.setColorAt(i, c3.setScalar(blink));
                    if (pi === 0) { crown.visible = true; crown.position.set(x, s.py + .75 * sc, z); crown.rotation.set(-.12, tNow * 1.2, 0); crown.scale.setScalar(sc * 2.4 * Math.min(1, ps)); }
                    /* engine: nozzle glow, flame cone, long trail, shock ring */
                    const flick = s.thrust < 0 ? (Math.sin(tNow * 47 + s.ph) > 0 ? .25 : .9) : 1;
                    const thr = clamp(.75 + s.thrust * .6, .15, 2.6) * flick * (isEnd && pi < 0 ? .7 : 1);
                    col.copy(RCC[s.c % 8]);
                    if (s.x2.x > .02) col.lerp(CG, s.x2.x * .8);
                    if (s.red > .02) col.lerp(CRD, s.red);
                    iTrim.setColorAt(i, c3.copy(col).multiplyScalar(.85 + .1 * Math.max(0, s.thrust)));
                    c2.setRGB(col.r * .5 + .45, col.g * .5 + .45, col.b * .5 + .45).multiplyScalar(clamp(thr * .36, .12, .55));
                    iNoz.setMatrixAt(i, m4); iNoz.setColorAt(i, c2);
                    const fl = (.55 + thr * .7 + Math.max(0, s.thrust) * 1.1) * (1 + .07 * Math.sin(tNow * 41 + s.ph));
                    m5.makeTranslation(0, 0, .92); m5.scale(vS.set(1, 1, fl)); m5.premultiply(m4); iFlame.setMatrixAt(i, m5); iFlame.setColorAt(i, c3.copy(col).multiplyScalar(clamp(.5 + thr * .3, .2, 1)));
                    const tl = (1.6 + thr * 2.4 + (s.thrust > 0 ? s.thrust * 3.2 : 0)) * (1 + .06 * Math.sin(tNow * 31 + s.ph));
                    m5.makeTranslation(0, 0, 1.0); m5.scale(vS.set(1 + thr * .2, 1 + thr * .2, pi >= 0 ? 1e-4 : tl)); m5.premultiply(m4);
                    iTrail.setMatrixAt(i, m5); iTrail.setColorAt(i, c3.copy(col).multiplyScalar(clamp(.35 + thr * .3, .1, .9)));
                    const shk = s.shock > 0 ? sc * (.4 + (1 - s.shock) * 2.6) : 0;
                    m5.compose(v1.set(x, s.py - .02 * sc, z + 1.0 * sc), q, vS.set(shk, shk, shk)); iShock.setMatrixAt(i, m5); iShock.setColorAt(i, c3.copy(col).multiplyScalar(Math.min(.85, s.shock * .95)));
                    /* shield + x2 aura */
                    const shv = s.shield.step(dt), shs = shv < .01 ? 0 : sc * 1.75 * (.7 + .3 * shv) * (1 + s.shFlash * .25);
                    m4.compose(v1.set(x, s.py, z), q, vS.set(shs, shs * .62, shs * 1.12)); iShield.setMatrixAt(i, m4); iShield.setColorAt(i, c3.setRGB(shv * (.9 + .25 * Math.sin(tNow * 6)), s.shFlash * 1.4, 0));
                    const xv = s.x2.step(dt), xs = xv < .01 ? 0 : sc * (1 + .08 * Math.sin(tNow * 8));
                    eu.set(0, 0, tNow * 2.5); q.setFromEuler(eu); m5.compose(v1.set(x, s.py, z + 1.05 * sc), q, vS.set(xs, xs, xs)); iAura.setMatrixAt(i, m5); iAura.setColorAt(i, c3.setRGB(1.4 * xv, 1.0 * xv, .35 * xv));
                    if (s.thrust < -.3 && Math.random() < dt * 14) emit(smoke, v1.set(x, s.py + .05, z + .9 * sc), 1, { col: c3.setRGB(.2, .2, .24), speed: .4, vz: 2, up: .4, life: 1.2, size: .35, grow: 2 });
                    /* label */
                    if (s.label) {
                        let vis = !demo && (endShown ? pi >= 0 : (showAll || s.id === meId || isTop(s.id)));
                        if (vis && pi < 0) { v2.set(x, s.py + .62 * sc + .25, z).project(cam); const sx2 = (v2.x * .5 + .5) * st.w, sy2 = (-v2.y * .5 + .5) * st.h; if (sx2 < st.w * .07 || sx2 > st.w * .93 || sy2 < hudB) vis = false; }
                        const dc = cam.position.distanceTo(v1.set(x, s.py, z)), op = clamp((dc - 2.2) / 2.5, 0, 1);
                        s.label.visible = vis && age > .5 && op > .02;
                        if (s.label.visible) { s.label.position.set(x, s.py + (pi === 0 ? 1.75 : .62) * sc + .25, z); const lk = pi >= 0 && st.w < 640 ? .8 : 1; s.label.scale.set(lh * 6.4 * lk, lh * lk, 1); s.label.material.opacity = op; }
                    }
                    i++;
                });
                insts.forEach((im) => { im.count = i; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; });
                stepPool(sparks, dt); stepPool(smoke, dt);
                if (gShock.visible) { const t = (gShock.userData.t += dt), gr2 = (trU.uHalf.value + .4) * (1 + t * 1.6); gShock.scale.set(gr2, gr2 * .6, 1); gShock.material.opacity = Math.max(0, 1 - t / .6); if (t > .6) gShock.visible = false; }
                /* scenery */
                const hw2 = trU.uHalf.value;
                for (let k = 0; k < NA; k++) { const d = rockD[k]; eu.set(d.ax + tNow * d.w, d.ay + tNow * d.w * .7, 0); q.setFromEuler(eu); m4.compose(v1.set(d.sd * (hw2 + d.off), d.y, d.z), q, vS.set(d.s, d.s, d.s)); rocks.setMatrixAt(k, m4); }
                rocks.instanceMatrix.needsUpdate = true;
                beacon.rotation.y = tNow * .15; beacon.userData.lamp.material.opacity = ((tNow * .8) % 1) < .15 ? 1 : .15;

                /* my marker + 50/50 scan */
                meRing.visible = !!me && !demo && !isEnd;
                if (me) { meRing.position.set(me.px, me.py - .45, me.pz + .1); const k = lay.sc * (1 + .05 * Math.sin(tNow * 3)); meRing.scale.set(k, 1, k); meRing.material.opacity = .65 + .2 * Math.sin(tNow * 3); }
                if (scan.visible) {
                    const t = (scan.userData.t = (scan.userData.t || 0) + dt), k = .5 + t * 7;
                    if (me) scan.position.set(me.px, me.py, me.pz); scan.scale.set(k, k, k); scan.rotation.x = Math.PI / 2; scan.material.opacity = Math.max(0, 1 - t / .7); if (t > .7) scan.visible = false;
                }

                /* camera: spring-follow my ship; spectate the pack when I am not racing (host screen) */
                let fx = 0, fy = 0, fz = 0, cx, cy, cz, lx, ly, lz; camBack = 0;
                if (isEnd && endShown) {
                    endT += dt; orbit += dt * (RED ? .04 : .14);
                    const a = Math.sin(orbit) * .5, asp = st.w / Math.max(1, st.h), hf = Math.atan(Math.tan(fovS.x * Math.PI / 360) * asp), rad = asp < .8 ? Math.max(9.5, 5.1 / Math.tan(hf) + 2) : Math.max(asp > 1 ? 17.5 : 13, 6.4 / Math.tan(hf) + 2.5) - Math.min(1.5, endT * .5);
                    cx = Math.sin(a) * rad; cy = 4.4; cz = PZ + Math.cos(a) * rad; lx = 0; ly = 2.3; lz = PZ;
                } else if (demo || !N) {
                    orbit += dt * (RED ? .03 : .09);
                    if (ui === 'home') { const a = -2.2 + Math.sin(orbit * .8) * .25, rd = st.w / Math.max(1, st.h) < .8 ? 11.5 : 7.5; cx = Math.sin(a) * rd; cy = 2.2; cz = Math.cos(a) * rd; lx = 0; ly = .25; lz = 0; }
                    else { const rd = st.w / Math.max(1, st.h) < .8 ? 14 : 10; cx = Math.sin(orbit) * rd; cy = 2.6 + Math.sin(orbit * .7) * .6; cz = Math.cos(orbit) * rd - .6; lx = 0; ly = .3; lz = -.6; }
                } else if (me) {
                    fx = me.px; fy = me.py; fz = me.pz;
                    const port = st.w / Math.max(1, st.h) < .8 ? 1.22 : 1, back = (7.4 + (lay.decks - 1) * 1.4) * port, up = (2.7 + (lay.decks - 1) * .8) * port;
                    cx = fx * .85; cy = fy + up; cz = fz + back; camBack = back; lx = fx * .7; ly = fy + .35; lz = fz - 9;
                    if (ui === 'pcount' || ui === 'plobby') { cz = fz + back + 1.5; cy = fy + up + .4; }
                } else {
                    /* spectator: follow the leaders, wide shot */
                    let zs = 0, n = 0; ships.forEach((s) => { if (isTop(s.id)) { zs += s.pz; n++; } }); fz = n ? zs / n : 0;
                    const w = trU.uHalf.value;
                    cx = 0; cy = 3.5 + w * .42; cz = fz + 7 + w * .95; lx = 0; ly = 0; lz = fz - 8;
                }
                camP.x.to(cx); camP.y.to(cy); camP.z.to(cz); camL.x.to(lx); camL.y.to(ly); camL.z.to(lz);
                if (!api._cs) { api._cs = 1; camP.x.set(cx); camP.y.set(cy); camP.z.set(cz); camL.x.set(lx); camL.y.set(ly); camL.z.set(lz); }
                cam.position.set(stp(camP.x, dt), stp(camP.y, dt), stp(camP.z, dt));
                if (me && camBack) { const lag = cam.position.z - (me.pz + camBack); if (lag > 1.6) { cam.position.z = me.pz + camBack + 1.6; camP.z.set(cam.position.z); } const lg2 = vLook.z - (me.pz - 9); if (lg2 > 2) { vLook.z = me.pz - 7; camL.z.set(vLook.z); } } vLook.set(stp(camL.x, dt), stp(camL.y, dt), stp(camL.z, dt));
                cam.up.set(0, 1, 0); cam.lookAt(vLook);
                if (me && !isEnd && !RED) cam.rotateZ(-me.bank * .12);

                /* sky things follow the camera (infinitely far) */
                sky.position.copy(cam.position); stars.position.copy(cam.position);
                sunHalo.position.copy(sunDir).multiplyScalar(1400).add(cam.position); sunCore.position.copy(sunHalo.position);
                sunHalo.material.opacity = .45 + .05 * Math.sin(tNow * 1.7); sunHalo.material.color.setRGB(1, 1 - .1 * U.gold.value, 1 - .25 * U.gold.value);
                ring.rotation.z = -.42 + tNow * .002; planet.rotation.y = tNow * .006;
                /* lens flare */
                cam.updateMatrixWorld(); v1.copy(sunHalo.position).project(cam);
                let near = 1; { const mm = ships.get(meId); if (mm && !endShown) { v2.set(mm.px, mm.py, mm.pz).project(cam); near = clamp((Math.hypot(v2.x - v1.x, (v2.y - v1.y) * .6) - .25) / .5, 0, 1); } if (endShown) near = 0; }
                const inV = v1.z < 1 && Math.abs(v1.x) < 1.15 && Math.abs(v1.y) < 1.15, fk = inV ? clamp(1.2 - Math.max(Math.abs(v1.x), Math.abs(v1.y)), 0, 1) * (RED ? .5 : 1) * near : 0;
                const sx = v1.x, sy = v1.y;
                for (let k = 0; k < flares.length; k++) {
                    const f = flares[k].userData.f, sp3 = flares[k]; sp3.visible = fk > .01; if (!sp3.visible) continue;
                    v2.set(sx * (1 - 2 * f[0]), sy * (1 - 2 * f[0]), .5).unproject(cam).sub(cam.position).normalize().multiplyScalar(20).add(cam.position);
                    sp3.position.copy(v2); sp3.scale.setScalar(f[1] * 1.6); sp3.material.opacity = fk * Math.min(.12, f[4]);
                }
                streak.visible = fk > .01; if (streak.visible) { v2.set(sx, sy, .5).unproject(cam).sub(cam.position).normalize().multiplyScalar(20).add(cam.position); streak.position.copy(v2); streak.scale.set(14, .22, 1); streak.material.opacity = fk * .14; }

                /* lens: FOV kick on boost + view offset so the race sits in the free part of the screen */
                const fv = fovS.step(dt); fovS.to(58 + (st.w > st.h ? -4 : 0));
                measureT -= dt;
                if (measureT <= 0 || api._snap) {
                    measureT = .35; let ccx = st.w / 2, ccy = st.h * (region.s + region.e) / 2;
                    if (isQ) { const sp2 = D.querySelector('#gr-ui .grx-spacer'); if (sp2) { const b = sp2.getBoundingClientRect(), hb = host.getBoundingClientRect(); if (b.height > 70 && b.width > 120) { ccx = b.left - hb.left + b.width / 2; ccy = b.top - hb.top + b.height / 2; } } }
                    else if (ui === 'home') { ccy = st.h * (st.w > st.h ? .27 : .235); if (st.w < st.h) ccx = st.w * .43; }
                    else if (ui === 'pcount' || ui === 'hcount') ccy = st.h * .68;
                    else if (isEnd) { if (st.w >= 860) { ccx = st.w * .3; ccy = st.h * .5; } else ccy = st.h * .27; }
                    else if (ui === 'setup' || ui === 'join' || ui === 'hlobby' || ui === 'plobby' || ui === 'wait') { if (st.w > 1000) { ccx = st.w * .86; ccy = st.h * .5; } else ccy = st.h * 1.6; }
                    else ccy = st.h * .5;
                    const qt = D.querySelector('#gr-ui .grx-qtext'); hudB = qt ? qt.getBoundingClientRect().bottom - host.getBoundingClientRect().top : 0;
                    const mm = ships.get(meId), blk = /^(pq|prev)$/.test(ui) && D.querySelector('#gr-ui .grx-pu:not(:empty), #gr-ui .grx-opts');
                    if (mm && blk && st.w < 860 && !demo) {
                        const lim = blk.getBoundingClientRect().top - host.getBoundingClientRect().top - 16; v2.set(mm.px, mm.py - .35 * lay.sc, mm.pz + .9 * lay.sc).project(cam);
                        const sb = (-v2.y * .5 + .5) * st.h - (focusY - offY.x); if (v2.z < 1) shipCorr = clamp(shipCorr + (sb - lim) * .8, 0, st.h * .35);
                    } else shipCorr *= .5;
                    focusX = st.w / 2 - ccx; focusY = st.h / 2 - ccy + shipCorr;
                }
                if (!api._m || api._snap) { api._m = 1; if (api._snap) api._snap--; offX.set(focusX); offY.set(focusY); }
                offX.to(focusX); offY.to(focusY);
                const ox = stp(offX, dt), oy = stp(offY, dt);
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
                        rankArr.length = 0; ships.forEach((s) => rankArr.push(s)); rankArr.sort((a, b) => b.score - a.score);
                        top3[0] = rankArr[0] ? rankArr[0].id : ''; top3[1] = rankArr[1] ? rankArr[1].id : ''; top3[2] = rankArr[2] ? rankArr[2].id : '';
                        for (let k = 0; k < rankArr.length; k++) { rankArr[k].rank = k + 1; setLabel(rankArr[k]); }
                        rankArr.length = 0;
                    }
                    if (changed) layout();
                },
                region(s, e) { region.s = +s || .2; region.e = +e || .66; },
                boost(v) { if (!alive) return; boostAmt = Math.min(2, boostAmt + (v || 1)); if (!RED) { fovS.v += 45; st.shake(.08); } G3.sfx.whoosh(); G3.buzz(14); },
                frame(dt, u, g) { ui = u || ui; goldF = !!g; },
                resize() { if (alive) layout(); },
                _dbg() { return { fs: st.frameStats, tier: st.tier, ui, demo, n: ships.size, oy: offY.x, fy: focusY, fx: focusX, cam: cam.position.toArray().map((v) => +v.toFixed(2)), view: cam.view && [cam.view.offsetX, cam.view.offsetY] }; },
                destroy() {
                    if (!alive) return; alive = false;
                    try { ships.forEach(dropShip); } catch (e) { }
                    try { insts.forEach((x) => x.dispose()); gates.dispose(); gMetal.dispose(); rails.dispose(); rocks.dispose(); finPost.dispose(); } catch (e) { }
                    try { mo.disconnect(); D.removeEventListener('visibilitychange', onVis); clockRestore(); } catch (e) { }
                    try { [edgeEl, flashEl, streakEl, srEl].forEach((e) => e.remove()); host.querySelectorAll('.g3gr-fly,.g3gr-coin').forEach((e) => e.remove()); } catch (e) { }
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
