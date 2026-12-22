/* rd-rl: Reading Lab redesign layer (visual only).
   Scoped to #view-reading #rl-root. Light look = html.lm (also html.light).
   The <style> carries data-th-skip so the theme recolourer does not make a twin of it; light values are written here. */
(function () {
    'use strict';
    if (document.getElementById('rd-rl-css')) return;
    var R = '#view-reading #rl-root', L = 'html:is(.lm,.light) #view-reading #rl-root';
    var css = `
#view-reading{--rl-a:#7c5cff;--rl-b:#c084fc}
#R{--g:linear-gradient(135deg,#7c5cff,#c084fc);--gl:rgba(255,255,255,.06);--bd:rgba(255,255,255,.1);--tx:#f4f5fb;--mu:rgba(244,245,251,.62);--hi:inset 0 1px 0 rgba(255,255,255,.08);--sh:0 1px 2px rgba(0,0,0,.25),0 8px 24px -10px rgba(0,0,0,.55),0 24px 48px -28px rgba(0,0,0,.6);
  max-width:1100px;margin-left:auto;margin-right:auto;color:var(--tx);-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale}
#R :is(button,input,[role=button]){-webkit-tap-highlight-color:transparent}
#R :is(button,[role=button],input,label):focus-visible{outline:2px solid #c084fc!important;outline-offset:2px!important}
#R :is(h2,h3,.rl-title,.rl-ai-h b,.rl-lh b){text-wrap:balance}
#R :is(p,small,.rl-text,.rl-exp){text-wrap:pretty}

/* ---------- shared glass ---------- */
#R :is(.rs-door,.rl-hero,.rl-langcard,.rl-ai,.rl-card,.rl-q,.rl-top,.rl-tabs){background:linear-gradient(180deg,rgba(255,255,255,.075),rgba(255,255,255,.035))!important;border:1px solid var(--bd)!important;box-shadow:var(--hi),var(--sh)!important;-webkit-backdrop-filter:blur(14px) saturate(1.3);backdrop-filter:blur(14px) saturate(1.3)}
#R :is(.rs-door,.rl-hero,.rl-langcard,.rl-ai,.rl-card,.rl-q){border-radius:22px!important}
#R :is(.rl-hero,.rl-ai)::before,#R :is(.rl-hero,.rl-ai)::after{display:none!important}

/* ---------- mode picker ---------- */
#R .rs-hero{padding:8px 2px 2px!important}
#R .rs-hero h2{font-size:28px!important;font-weight:750!important;letter-spacing:-.01em!important;line-height:1.15!important;color:var(--tx)!important}
#R .rs-hero p{font-size:15px!important;color:var(--mu)!important;margin-top:6px!important;max-width:52ch}
#R .rs-doors{gap:14px!important}
#R .rs-door{transition-property:transform,border-color,box-shadow!important;transition-duration:.2s!important;transition-timing-function:ease-out!important}
#R .rs-door:active{transform:scale(.98)!important}
#R .rs-art{border-bottom:1px solid rgba(255,255,255,.06)}
#R .rs-body{gap:10px!important;padding:16px 18px 18px!important}
#R .rs-tt b{font-size:19px!important;font-weight:750!important;letter-spacing:-.01em!important}
#R .rs-tt em{font-size:13px!important;font-weight:650!important;font-style:normal!important;color:#c4b5fd!important}
#R .rs-body small{font-size:14px!important;line-height:1.55!important;color:var(--mu)!important}
#R .rs-go{width:44px!important;height:44px!important;background:var(--gl)!important;border:1px solid var(--bd)!important;box-shadow:var(--hi);transition-property:transform,background-color!important;transition-duration:.2s!important}
#R .rs-meta>span{height:30px;padding:0 11px!important;font-size:12.5px!important;font-weight:650!important;background:rgba(255,255,255,.05)!important;border-color:var(--bd)!important;font-variant-numeric:tabular-nums}
#R .rs-meta i{color:#c4b5fd!important}
@media(hover:hover){#R .rs-door:hover{transform:translateY(-3px)!important;border-color:rgba(192,132,252,.35)!important}#R .rs-door:hover .rs-go{background:rgba(124,92,255,.35)!important}}

/* clean squircle icon tiles (no planet mask on this view) */
#R .rl-ico{-webkit-mask:none!important;mask:none!important;border-radius:14px!important;width:44px!important;height:44px!important;font-size:19px!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 8px 18px -8px var(--sh,rgba(0,0,0,.5))!important}
#R .rl-ico::after{display:none!important}
#R .rl-ico>i{transform:none!important;color:#fff!important;text-shadow:0 1px 2px rgba(0,0,0,.25)}
#R .rs-tt{gap:12px!important;align-items:center}

/* ---------- passages: head + hero ---------- */
#R .rs-head{gap:10px!important}
#R :is(.rs-back,.rs-sw){height:44px!important;padding:0 16px!important;border-radius:999px!important;font-size:14px!important;font-weight:650!important;color:var(--tx)!important;background:var(--gl)!important;border:1px solid var(--bd)!important;box-shadow:var(--hi)!important;outline:0;transition-property:transform,background-color!important;transition-duration:.15s!important}
#R .rs-back{padding-left:12px!important}
#R :is(.rs-back,.rs-sw):active{transform:scale(.96)!important}
#R .rs-sw i,#R .rs-back i{color:#c4b5fd!important}
#R .rl-hero{padding:22px 20px!important;background:radial-gradient(120% 90% at 100% 0%,rgba(124,92,255,.22),transparent 60%),radial-gradient(80% 70% at 0% 100%,rgba(192,132,252,.1),transparent 60%),linear-gradient(180deg,rgba(255,255,255,.075),rgba(255,255,255,.03))!important}
#R .rl-hero h2{font-size:28px!important;font-weight:750!important;letter-spacing:-.01em!important;color:var(--tx)!important;background:none!important;-webkit-text-fill-color:currentColor!important}
#R .rl-hero p{font-size:15px!important;line-height:1.55!important;color:var(--mu)!important;margin-top:6px}
#R .rl-stats{display:grid!important;grid-template-columns:repeat(4,1fr)!important;gap:8px!important;margin-top:16px!important}
#R .rl-stat{border-radius:16px!important;padding:12px 6px!important;background:rgba(0,0,0,.18)!important;border:1px solid var(--bd)!important;box-shadow:var(--hi)!important;text-align:center}
#R .rl-stat b{display:block;font-size:22px!important;font-weight:750!important;font-variant-numeric:tabular-nums;color:var(--tx)!important;line-height:1.1}
#R .rl-stat span{display:block;font-size:11px!important;font-weight:650!important;letter-spacing:.04em;text-transform:uppercase;color:var(--mu)!important;margin-top:4px;line-height:1.25}
#R .pf-btn{min-height:44px!important;border-radius:12px!important;padding:0 16px!important;font-weight:650!important;font-size:14px!important;display:inline-flex!important;align-items:center;justify-content:center;gap:8px;color:var(--tx)!important;background:var(--gl)!important;border:1px solid var(--bd)!important;box-shadow:var(--hi)!important;transition-property:transform,background-color,box-shadow!important;transition-duration:.15s!important;transition-timing-function:ease-out!important;opacity:1!important;filter:none!important}
#R .pf-btn.primary{background:var(--g)!important;color:#fff!important;border-color:rgba(255,255,255,.18)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 10px 24px -10px rgba(124,92,255,.85)!important}
#R .pf-btn:active{transform:scale(.96)!important}

/* language card */
#R .rl-langcard{padding:16px!important}
#R .rl-lh b{font-size:15px!important;font-weight:650!important;color:var(--tx)!important}
#R .rl-lh span{font-size:13px!important;color:var(--mu)!important}
#R .rl-lh>i{width:40px;height:40px;border-radius:12px;display:grid!important;place-items:center;background:var(--g)!important;color:#fff!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.3)}
#R .lp-b{min-height:52px;border-radius:16px!important;background:rgba(0,0,0,.18)!important;border:1px solid var(--bd)!important;box-shadow:var(--hi)!important}

/* search + filters */
#R .rl-search{display:flex!important;align-items:center;gap:10px;height:48px;padding:0 16px!important;border-radius:16px!important;background:rgba(255,255,255,.05)!important;border:1px solid var(--bd)!important;box-shadow:var(--hi)!important;transition-property:border-color,box-shadow!important;transition-duration:.2s!important}
#R .rl-search:focus-within{border-color:rgba(192,132,252,.6)!important;box-shadow:0 0 0 4px rgba(124,92,255,.2)!important}
#R .rl-search input{flex:1;min-width:0;height:100%;background:transparent!important;border:0!important;outline:0!important;font-size:15px!important;color:var(--tx)!important}
#R .rl-search input::placeholder{color:var(--mu)}
#R .rl-bar .rl-chips{display:flex!important;flex-wrap:nowrap!important;overflow-x:auto;gap:8px!important;padding:4px 2px!important;margin:2px -2px 0;scrollbar-width:none;-webkit-mask:linear-gradient(90deg,#000 calc(100% - 28px),transparent);mask:linear-gradient(90deg,#000 calc(100% - 28px),transparent)}
#R .rl-bar .rl-chips::-webkit-scrollbar{display:none}
#R .rl-chip{flex:none;height:36px!important;padding:0 14px!important;border-radius:999px!important;font-size:13px!important;font-weight:650!important;color:var(--mu)!important;background:rgba(255,255,255,.05)!important;border:1px solid var(--bd)!important;box-shadow:none!important;transition-property:transform,background-color,color!important;transition-duration:.15s!important;position:relative}
#R .rl-chip::after{content:"";position:absolute;inset:-4px 0}
#R .rl-chip.on{color:#fff!important;background:var(--g)!important;border-color:rgba(255,255,255,.2)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 6px 16px -8px rgba(124,92,255,.9)!important}
#R .rl-chip:active{transform:scale(.96)}

/* AI passage studio */
#R .rl-ai{padding:18px!important;background:radial-gradient(110% 80% at 100% 0%,rgba(192,132,252,.16),transparent 60%),linear-gradient(180deg,rgba(255,255,255,.075),rgba(255,255,255,.03))!important}
#R .rl-ai-h{gap:12px!important;align-items:center}
#R .rl-ai-h .ic{width:44px!important;height:44px!important;border-radius:14px!important;background:var(--g)!important;color:#fff!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 8px 20px -8px rgba(124,92,255,.9)!important}
#R .rl-ai-h b{font-size:17px!important;font-weight:750!important;letter-spacing:-.01em;color:var(--tx)!important}
#R .rl-ai-h span{font-size:13px!important;color:var(--mu)!important;line-height:1.45}
#R .rl-lab{font-size:11.5px!important;font-weight:650!important;letter-spacing:.06em!important;text-transform:uppercase;color:var(--mu)!important;margin:16px 0 8px!important}
#R .rl-lab em{text-transform:none;letter-spacing:0;font-weight:500;opacity:.8}
#R .rl-segs{display:grid!important;grid-auto-flow:column;grid-auto-columns:1fr;gap:6px!important;padding:4px!important;border-radius:16px!important;background:rgba(0,0,0,.2)!important;border:1px solid var(--bd)!important;overflow:visible!important}
#R .rl-segs.lv{grid-template-columns:repeat(4,1fr);grid-auto-flow:row}
#R .rl-seg{min-width:0!important;min-height:40px!important;padding:6px 4px!important;border-radius:12px!important;border:1px solid transparent!important;background:transparent!important;color:var(--mu)!important;font-size:13.5px!important;font-weight:650!important;box-shadow:none!important;display:flex!important;flex-direction:column;align-items:center;justify-content:center;gap:2px;transition-property:transform,background-color,color!important;transition-duration:.15s!important}
#R .rl-seg.lv{min-height:58px!important}
#R .rl-seg b{font-size:16px!important;font-weight:750!important;color:inherit!important}
#R .rl-seg small{font-size:10.5px!important;font-weight:500!important;line-height:1.2;color:inherit!important;opacity:.8;white-space:normal;text-align:center;max-width:100%}
#R .rl-seg.on{color:#fff!important;background:var(--g)!important;border-color:rgba(255,255,255,.18)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 6px 16px -8px rgba(124,92,255,.9)!important}
#R .rl-seg:active{transform:scale(.96)}
#R .rl-trow{display:flex!important;gap:8px!important}
#R .rl-trow input,#R .rl-fill{flex:1;min-width:0;height:48px!important;padding:0 16px!important;border-radius:14px!important;font-size:15px!important;color:var(--tx)!important;background:rgba(0,0,0,.2)!important;border:1px solid var(--bd)!important;box-shadow:inset 0 1px 2px rgba(0,0,0,.25)!important;outline:0!important;transition-property:border-color,box-shadow!important;transition-duration:.2s!important}
#R .rl-trow input:focus,#R .rl-fill:focus{border-color:rgba(192,132,252,.65)!important;box-shadow:0 0 0 4px rgba(124,92,255,.2)!important}
#R :is(.rl-trow input,.rl-fill)::placeholder{color:var(--mu)}
#R .rl-dice{flex:none;width:48px!important;height:48px!important;border-radius:14px!important;background:var(--gl)!important;border:1px solid var(--bd)!important;color:#c4b5fd!important;box-shadow:var(--hi)!important;transition-property:transform!important;transition-duration:.15s!important}
#R .rl-dice:active{transform:scale(.94) rotate(-8deg)}
#R .rl-sug{gap:8px!important;margin-top:10px!important}
#R .rl-sug button{min-height:34px!important;padding:0 12px!important;border-radius:999px!important;font-size:12.5px!important;font-weight:650!important;color:#ddd6fe!important;background:rgba(124,92,255,.12)!important;border:1px solid rgba(167,139,250,.25)!important;transition-property:transform,background-color!important;transition-duration:.15s!important}
#R .rl-sug button:active{transform:scale(.96)}
#R .rl-two{gap:12px!important}
#R .rl-go{min-height:52px!important;border-radius:16px!important;font-size:16px!important;font-weight:750!important;color:#fff!important;background:var(--g)!important;border:1px solid rgba(255,255,255,.2)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 14px 30px -12px rgba(124,92,255,.9)!important;margin-top:16px!important;transition-property:transform,box-shadow!important;transition-duration:.15s!important}
#R .rl-go:active{transform:scale(.97)}
#R .rl-gs{font-size:12.5px!important;color:var(--mu)!important;text-align:center;margin-top:10px!important}
#R .rl-gs b{color:#c4b5fd!important;font-variant-numeric:tabular-nums}

/* passage cards */
#R .rl-grid{display:grid!important;grid-template-columns:1fr!important;gap:12px!important}
@media(min-width:600px){#R .rl-grid{grid-template-columns:repeat(2,1fr)!important}}
@media(min-width:960px){#R .rl-grid{grid-template-columns:repeat(3,1fr)!important}}
#R .rl-card{position:relative;display:flex!important;flex-direction:column;gap:10px;padding:16px 16px 18px!important;cursor:pointer;transition-property:transform,border-color,box-shadow!important;transition-duration:.2s!important;transition-timing-function:ease-out!important}
#R .rl-card:active{transform:scale(.98)!important}
@media(hover:hover){#R .rl-card:hover{transform:translateY(-3px)!important;border-color:rgba(192,132,252,.35)!important}}
#R .rl-card h3{font-size:17px!important;font-weight:650!important;letter-spacing:-.01em!important;line-height:1.3!important;color:var(--tx)!important;margin:2px 0 0!important}
#R .rl-card .rl-meta{display:flex;flex-wrap:wrap;gap:6px!important}
#R .rl-card .text-xs{font-size:13px!important;color:var(--mu)!important;font-variant-numeric:tabular-nums}
#R .rl-pill{display:inline-flex!important;align-items:center;height:24px;padding:0 9px!important;border-radius:999px!important;font-size:11px!important;font-weight:650!important;letter-spacing:.04em!important;text-transform:uppercase;color:var(--mu)!important;background:rgba(255,255,255,.06)!important;border:1px solid var(--bd)!important}
#R .rl-pill.lv{color:#e9d5ff!important;background:rgba(124,92,255,.22)!important;border-color:rgba(167,139,250,.35)!important}
#R .rl-best{height:4px!important;border-radius:99px!important;background:rgba(255,255,255,.08)!important;overflow:hidden;margin-top:auto}
#R .rl-best i{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,#34d399,#a7f3d0)!important}

/* ---------- reading screen ---------- */
#R .rl-top{position:sticky!important;top:calc(70px + env(safe-area-inset-top,0px))!important;z-index:30!important;gap:6px!important;padding:6px!important;border-radius:18px!important;background:linear-gradient(180deg,rgba(26,28,52,.88),rgba(18,20,40,.86))!important;-webkit-backdrop-filter:blur(20px) saturate(1.5);backdrop-filter:blur(20px) saturate(1.5)}
#R .rl-top h3{font-size:15px!important;font-weight:650!important;color:var(--tx)!important;padding:0 4px}
#R .rl-ib{flex:none;width:40px!important;height:40px!important;padding:0!important;border-radius:12px!important;display:inline-grid!important;place-items:center;font-size:14px!important;font-weight:750!important;color:var(--tx)!important;background:rgba(255,255,255,.06)!important;border:1px solid var(--bd)!important;box-shadow:var(--hi)!important;transition-property:transform,background-color!important;transition-duration:.15s!important}
#R .rl-ib:active{transform:scale(.92)}
#R .rl-ib.on{background:rgba(245,196,81,.2)!important;border-color:rgba(245,196,81,.45)!important;color:#f5c451!important}
#R .rl-timer{display:inline-flex!important;align-items:center;gap:6px;height:40px;padding:0 12px!important;border-radius:12px!important;font-size:15px!important;font-weight:750!important;font-variant-numeric:tabular-nums;letter-spacing:.01em;color:#f4f5fb!important;background:rgba(124,92,255,.18)!important;border:1px solid rgba(167,139,250,.35)}
#R .rl-timer::before{content:"";width:7px;height:7px;border-radius:50%;background:#c084fc;box-shadow:0 0 0 3px rgba(192,132,252,.25)}
#R .rl-timer.low{background:rgba(248,113,113,.22)!important;border-color:rgba(248,113,113,.5);color:#fff!important}
#R .rl-timer.low::before{background:#f87171;box-shadow:0 0 0 3px rgba(248,113,113,.3)}
#R .rl-timer[style]::before{background:#34d399;box-shadow:0 0 0 3px rgba(52,211,153,.25)}
@media(max-width:479px){#R .rl-top h3{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}#R .rl-top .rl-timer{margin-left:auto}#R .rl-top .rl-ib:first-child{margin-right:auto}}
#R .rl-prog{height:4px!important;border-radius:99px!important;background:rgba(255,255,255,.08)!important;overflow:hidden;margin:10px 4px 0!important}
#R .rl-prog i{display:block;height:100%;border-radius:inherit;background:var(--g)!important;box-shadow:0 0 12px rgba(192,132,252,.6);transition-property:width!important;transition-duration:.35s!important}
#R .rl-tabs{padding:4px!important;border-radius:16px!important;gap:4px!important}
#R .rl-tabs button{height:44px!important;border-radius:12px!important;font-size:14px!important;font-weight:650!important;color:var(--mu)!important;display:inline-flex;align-items:center;justify-content:center;gap:8px;transition-property:background-color,color,transform!important;transition-duration:.18s!important}
#R .rl-tabs button.on{color:#fff!important;background:var(--g)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 8px 20px -10px rgba(124,92,255,.9)!important}
#R .rl-tabs button:active{transform:scale(.97)}
#R #rl-cnt{font-variant-numeric:tabular-nums;font-size:12px;padding:2px 7px;border-radius:99px;background:rgba(0,0,0,.2)}

/* the reading panel: deep ink in dark */
#R .rl-paper{position:relative;border-radius:22px!important;padding:28px 22px 24px!important;color:#e7e5f2!important;background:radial-gradient(120% 60% at 50% 0%,rgba(124,92,255,.07),transparent 70%),linear-gradient(180deg,#181a33,#121427)!important;border:1px solid rgba(255,255,255,.09)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.07),0 1px 2px rgba(0,0,0,.3),0 18px 40px -18px rgba(0,0,0,.7)!important}
#R .rl-title{font-family:inherit!important;font-size:26px!important;font-weight:750!important;letter-spacing:-.015em!important;line-height:1.2!important;color:inherit!important;margin-bottom:12px!important;max-width:30ch}
#R .rl-p{gap:14px!important;max-width:calc(68ch + 42px);margin-bottom:18px!important}
#R .rl-text{line-height:1.75!important;max-width:68ch;letter-spacing:.003em;color:inherit!important}
#R .rl-letter{width:28px!important;height:28px!important;border-radius:9px!important;font-size:12.5px!important;font-weight:750!important;color:#ddd6fe!important;background:rgba(124,92,255,.2)!important;border:1px solid rgba(167,139,250,.3);margin-top:4px!important}
#R .rl-p.flash .rl-text{background:rgba(245,196,81,.14);border-radius:10px;box-shadow:0 0 0 6px rgba(245,196,81,.14)}
#R .rl-paper>.text-xs{font-size:12.5px!important;opacity:1!important;color:var(--mu);margin-top:8px!important;padding-top:14px;border-top:1px dashed rgba(255,255,255,.1)}
/* paper mode toggle: warm, realistic paper */
#R .rl-paper.paper{color:#2a251c!important;background:radial-gradient(130% 80% at 50% 0%,rgba(255,255,255,.65),transparent 60%),linear-gradient(180deg,#faf5e9,#f2ead6)!important;border-color:rgba(120,95,40,.18)!important;box-shadow:inset 0 1px 0 #fff,0 1px 2px rgba(60,40,10,.12),0 18px 40px -20px rgba(0,0,0,.55)!important}
#R .rl-paper.paper .rl-letter{background:rgba(160,120,40,.14)!important;color:#7a5410!important;border-color:rgba(160,120,40,.25)}
#R .rl-paper.paper .rl-pill{color:#6b5a3a!important;background:rgba(120,95,40,.08)!important;border-color:rgba(120,95,40,.16)!important}
#R .rl-paper.paper .rl-pill.lv{color:#5b3fd6!important;background:rgba(124,92,255,.12)!important;border-color:rgba(124,92,255,.25)!important}
#R .rl-paper.paper>.text-xs{color:#7a6c52;border-top-color:rgba(120,95,40,.18)}

/* questions */
#R .rl-q{padding:16px!important;margin-bottom:12px!important;transition-property:border-color,background-color!important;transition-duration:.2s!important}
#R .rl-qh{gap:12px!important;font-size:15.5px!important;font-weight:650!important;line-height:1.45!important;color:var(--tx)!important}
#R .rl-qh .text-\\[11px\\]{font-size:11px!important;font-weight:650!important;letter-spacing:.06em!important;color:var(--mu)!important}
#R .rl-qn{width:28px!important;height:28px!important;border-radius:9px!important;font-size:13px!important;font-weight:750!important;background:var(--g)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 6px 14px -6px rgba(124,92,255,.8);font-variant-numeric:tabular-nums}
#R .rl-opts{gap:8px!important}
#R .rl-opt{min-height:48px!important;border-radius:14px!important;font-size:15px!important;line-height:1.4;color:var(--tx)!important;background:rgba(255,255,255,.04)!important;border:1px solid var(--bd)!important;box-shadow:var(--hi)!important;transition-property:transform,background-color,border-color,box-shadow!important;transition-duration:.15s!important;transition-timing-function:ease-out!important}
#R .rl-opt b{width:28px!important;height:28px!important;border-radius:9px!important;font-size:12.5px!important;font-weight:750!important;color:var(--tx)!important;background:rgba(255,255,255,.08)!important;border:1px solid var(--bd)}
#R .rl-opt:not([disabled]):active{transform:scale(.98)}
#R .rl-row3{gap:8px!important}
#R .rl-row3 .rl-opt{font-weight:650!important;font-size:14px!important}
#R .rl-letters .rl-opt{width:48px!important;height:48px!important;font-weight:750!important}
#R .rl-opt.on{border-color:rgba(192,132,252,.75)!important;background:rgba(124,92,255,.2)!important;box-shadow:0 0 0 3px rgba(124,92,255,.18),var(--hi)!important;color:#fff!important}
#R .rl-opt.on b{background:var(--g)!important;border-color:transparent;color:#fff!important}
#R .rl-opt.right{border-color:rgba(52,211,153,.7)!important;background:rgba(52,211,153,.14)!important;box-shadow:0 0 0 3px rgba(52,211,153,.14)!important;color:var(--tx)!important}
#R .rl-opt.right b{background:#34d399!important;color:#052e1b!important;border-color:transparent}
#R .rl-opt.wrong{border-color:rgba(248,113,113,.7)!important;background:rgba(248,113,113,.13)!important;box-shadow:0 0 0 3px rgba(248,113,113,.12)!important;color:var(--tx)!important}
#R .rl-opt.wrong b{background:#f87171!important;color:#fff!important;border-color:transparent}
#R .rl-opt[disabled]:not(.right):not(.wrong){opacity:.7}
#R .rl-q.ok{border-color:rgba(52,211,153,.4)!important;box-shadow:inset 3px 0 0 #34d399,var(--sh)!important}
#R .rl-q.bad{border-color:rgba(248,113,113,.4)!important;box-shadow:inset 3px 0 0 #f87171,var(--sh)!important}
#R .rl-fill{width:100%;margin-top:12px}
#R .rl-submit{width:100%;min-height:52px!important;border-radius:16px!important;font-size:16px!important;font-weight:750!important;color:#fff!important;background:var(--g)!important;border:1px solid rgba(255,255,255,.2)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 14px 30px -12px rgba(124,92,255,.9)!important;display:inline-flex!important;align-items:center;justify-content:center;gap:10px;transition-property:transform!important;transition-duration:.15s!important}
#R .rl-submit:active{transform:scale(.97)}
#R #rl-warn{padding:10px 14px;border-radius:12px;background:rgba(245,196,81,.12);border:1px solid rgba(245,196,81,.3);color:#f5c451!important;font-weight:650}
#R .rl-exp{margin-top:12px!important;padding:12px 14px!important;border-radius:14px!important;font-size:14px!important;line-height:1.55!important;color:var(--mu)!important;background:rgba(0,0,0,.18)!important;border:1px solid var(--bd)!important}
#R .rl-exp>b{color:var(--tx)!important;font-weight:650}
#R .rl-exp .btns{gap:8px!important;margin-top:10px!important}
#R .rl-sm{min-height:36px!important;padding:0 12px!important;border-radius:999px!important;font-size:12.5px!important;font-weight:650!important;color:var(--tx)!important;background:var(--gl)!important;border:1px solid var(--bd)!important;position:relative;transition-property:transform!important;transition-duration:.15s!important}
#R .rl-sm::after{content:"";position:absolute;inset:-4px 0}
#R .rl-sm:active{transform:scale(.96)}
#R .rl-sm i{color:#c4b5fd}

/* ---------- results ---------- */
#R .rl-res{gap:16px!important}
#R .rl-ring b{font-size:34px!important;font-weight:750!important;letter-spacing:-.02em;font-variant-numeric:tabular-nums;color:inherit!important}
#R .rl-ring b small{font-size:13px!important;font-weight:650!important;color:var(--mu)!important;letter-spacing:0}
#R .rl-ring circle:first-child{stroke:rgba(255,255,255,.08)}
#R .rl-ring svg{filter:drop-shadow(0 6px 16px rgba(0,0,0,.35))}
#R .rl-kpis{gap:8px!important}
#R .rl-kpi{border-radius:16px!important;padding:14px 8px!important;background:rgba(0,0,0,.18)!important;border:1px solid var(--bd)!important;box-shadow:var(--hi)!important}
#R .rl-kpi b{font-size:22px!important;font-weight:750!important;font-variant-numeric:tabular-nums;color:inherit!important}
#R .rl-kpi span{font-size:11px!important;font-weight:650!important;letter-spacing:.05em;text-transform:uppercase;color:var(--mu)!important}
#R .rl-res~p.font-extrabold{font-size:17px!important;font-weight:750!important;letter-spacing:-.01em;text-wrap:balance;color:inherit!important}
#R .rl-res~p.text-xs{font-size:13px!important;color:var(--mu)!important}
#R .rl-ty{gap:6px!important;flex-wrap:wrap}
#R .rl-ty span{height:30px;display:inline-flex!important;align-items:center;padding:0 11px!important;border-radius:999px!important;font-size:12.5px!important;font-weight:650!important;font-variant-numeric:tabular-nums;color:var(--tx)!important;background:rgba(255,255,255,.06)!important;border:1px solid var(--bd)!important}
#R .rl-pane.q>.font-extrabold{font-size:17px!important;font-weight:750!important;letter-spacing:-.01em;color:var(--tx)!important}
@media(min-width:980px){#R .rl-pane.q:not([style]){top:calc(140px + env(safe-area-inset-top,0px))!important;max-height:calc(100vh - 230px)!important;scrollbar-width:thin;border-radius:22px}}


/* word sheet (moved to <body> by the app): solid, readable surface even when blur is off */
body[data-view=reading]>#rl-sheet{background:linear-gradient(180deg,rgba(255,255,255,.06),rgba(255,255,255,0) 30%),#14162c!important;border:1px solid rgba(255,255,255,.12)!important;border-bottom:0!important;border-radius:24px 24px 0 0!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.1),0 -24px 60px -10px rgba(0,0,0,.7)!important;z-index:3000!important}
html:is(.lm,.light) body[data-view=reading]>#rl-sheet{background:linear-gradient(180deg,#fff,#f6f6fb)!important;border-color:rgba(20,22,39,.08)!important;box-shadow:inset 0 1px 0 #fff,0 -20px 50px -12px rgba(20,22,39,.28)!important}

#R .fa-grid-2::before{content:"\\f00a"}
/* motion */
@media (prefers-reduced-motion:reduce){#R *,#R *::before,#R *::after{transition-duration:0s!important;animation:none!important}}

/* ---------- light ---------- */
#L{--gl:rgba(20,22,39,.04);--bd:rgba(20,22,39,.09);--tx:#141627;--mu:rgba(20,22,39,.62);--hi:inset 0 1px 0 rgba(255,255,255,.9);--sh:0 1px 2px rgba(20,22,39,.06),0 8px 24px -12px rgba(20,22,39,.18),0 24px 48px -30px rgba(20,22,39,.25)}
#L :is(.rs-door,.rl-hero,.rl-langcard,.rl-ai,.rl-card,.rl-q,.rl-tabs){background:rgba(255,255,255,.78)!important}
#L .rl-hero{background:radial-gradient(120% 90% at 100% 0%,rgba(124,92,255,.14),transparent 60%),rgba(255,255,255,.8)!important}
#L .rl-ai{background:radial-gradient(110% 80% at 100% 0%,rgba(192,132,252,.14),transparent 60%),rgba(255,255,255,.8)!important}
#L .rl-top{background:rgba(255,255,255,.86)!important}
#L :is(.rl-stat,.rl-kpi,.lp-b,.rl-exp){background:rgba(20,22,39,.035)!important}
#L :is(.rl-segs,.rl-trow input,.rl-fill){background:rgba(20,22,39,.045)!important;box-shadow:inset 0 1px 2px rgba(20,22,39,.06)!important}
#L .rl-search{background:rgba(255,255,255,.8)!important}
#L .rl-chip:not(.on){background:rgba(255,255,255,.7)!important}
#L :is(.rs-tt em,.rs-meta i,.rs-sw i,.rs-back i,.rl-sm i,.rl-gs b,.rl-dice){color:#6d4aff!important}
#L .rs-art{border-bottom-color:rgba(20,22,39,.06)}
#L .rl-pill{background:rgba(20,22,39,.04)!important}
#L .rl-pill.lv{color:#5b3fd6!important;background:rgba(124,92,255,.12)!important;border-color:rgba(124,92,255,.25)!important}
#L .rl-sug button{color:#5b3fd6!important;background:rgba(124,92,255,.08)!important;border-color:rgba(124,92,255,.2)!important}
#L .rl-best{background:rgba(20,22,39,.07)!important}
#L .rl-prog{background:rgba(20,22,39,.08)!important}
#L .rl-timer{color:#3b2a8f!important;background:rgba(124,92,255,.12)!important}
#L .rl-timer.low{color:#b91c1c!important;background:rgba(248,113,113,.16)!important}
#L .rl-timer[style]{color:#047857!important;background:rgba(52,211,153,.16)!important}
#L .rl-letter{color:#5b3fd6!important;background:rgba(124,92,255,.1)!important;border-color:rgba(124,92,255,.22)}
#L #rl-cnt{background:rgba(255,255,255,.25)}
#L .rl-tabs button:not(.on) #rl-cnt{background:rgba(20,22,39,.06)}
#L .rl-opt{background:rgba(255,255,255,.85)!important}
#L .rl-opt:not(.on):not(.right):not(.wrong) b{background:rgba(20,22,39,.06)!important}
#L .rl-opt.on{background:rgba(124,92,255,.1)!important;color:#141627!important;border-color:rgba(124,92,255,.6)!important}
#L .rl-opt.right{background:rgba(52,211,153,.14)!important;border-color:rgba(16,185,129,.6)!important}
#L .rl-opt.wrong{background:rgba(248,113,113,.12)!important;border-color:rgba(239,68,68,.55)!important}
#L .rl-opt.on b,#L .rl-opt.wrong b{color:#fff!important}
#L .rl-opt.right b{color:#052e1b!important}
#L #rl-warn{color:#8a5a00!important;background:rgba(245,196,81,.18)}
#L .rl-ring circle:first-child{stroke:rgba(20,22,39,.08)}
#L .rl-ring svg{filter:none}
/* light reading panel: warm off-white paper */
#L .rl-paper{color:#23201a!important;background:radial-gradient(130% 80% at 50% 0%,rgba(255,255,255,.9),transparent 60%),linear-gradient(180deg,#fffcf5,#f8f2e4)!important;border-color:rgba(120,95,40,.14)!important;box-shadow:inset 0 1px 0 #fff,0 1px 2px rgba(60,40,10,.08),0 18px 40px -22px rgba(60,40,10,.3)!important}
#L .rl-paper .rl-letter{background:rgba(160,120,40,.12)!important;color:#7a5410!important;border-color:rgba(160,120,40,.22)}
#L .rl-paper>.text-xs{color:#7a6c52;border-top-color:rgba(120,95,40,.16)}
#L .rl-paper .rl-kpi{background:rgba(120,95,40,.05)!important;border-color:rgba(120,95,40,.12)!important}
#L .rl-paper .rl-ty span{background:rgba(120,95,40,.06)!important;border-color:rgba(120,95,40,.14)!important}
#L .rl-paper .pf-btn:not(.primary){background:rgba(255,255,255,.7)!important}

/* tablet */
@media(min-width:768px){#R .rs-hero h2,#R .rl-hero h2{font-size:32px!important}#R .rl-paper{padding:36px 36px 30px!important}#R .rl-title{font-size:30px!important}}
`;
    css = css.replace(/#L\b/g, L).replace(/#R\b/g, R);
    var s = document.createElement('style');
    s.id = 'rd-rl-css';
    s.setAttribute('data-th-skip', '');
    s.textContent = css;
    (document.head || document.documentElement).appendChild(s);
    /* keep our sheet last so it wins ties against sheets added later */
    function last() { if (s.parentNode && s.parentNode.lastElementChild !== s) s.parentNode.appendChild(s); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', last); else last();
    window.addEventListener('load', last);
})();
