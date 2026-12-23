/* rd-ex: redesign layer for the Exams view (#view-certificates, all sub-screens) and the Listening view (#view-listening).
   Visual only: one <style> (skipped by the theme recolourer; light variants are written here) and no behaviour changes. */
(function () {
    'use strict';
    if (document.getElementById('rd-ex-css')) return;
    var C = 'html:root body #view-certificates', L = 'html:root body #view-listening', B = C + ',' + L;
    function sp(x) { var o = [], d = 0, b = ''; for (var i = 0; i < x.length; i++) { var ch = x[i]; if (ch === '(') d++; else if (ch === ')') d--; if (ch === ',' && !d) { o.push(b); b = ''; } else b += ch; } o.push(b); return o; }
    function S(sel, scope) { return sp(scope || B).map(function (p) { return sp(sel).map(function (s) { return p + ' ' + s.trim(); }).join(','); }).join(','); }
    function c(sel) { return S(sel, C); }
    function l(sel) { return S(sel, L); }
    /* Light look: the app puts .lm on <html> (some builds use .light) */
    var LC = 'html:is(.light,.lm):root body #view-certificates', LL = 'html:is(.light,.lm):root body #view-listening';
    function lc(sel) { return S(sel, LC); }
    function ll(sel) { return S(sel, LL); }
    function lb(sel) { return S(sel, LC + ',' + LL); }

    /* --- shared tokens --- */
    var GLASS = 'background:var(--rx-g)!important;border:1px solid var(--rx-b)!important;box-shadow:var(--rx-sh),var(--rx-hi)!important;-webkit-backdrop-filter:blur(14px) saturate(1.3);backdrop-filter:blur(14px) saturate(1.3);';
    var TILE = 'background:var(--rx-g2)!important;border:1px solid var(--rx-b)!important;box-shadow:var(--rx-hi)!important;';
    var PRESS = 'transition-property:transform,background-color,border-color,box-shadow,opacity;transition-duration:.16s;transition-timing-function:cubic-bezier(.2,.8,.2,1);-webkit-tap-highlight-color:transparent;';
    var ACC = 'background:linear-gradient(135deg,#7c5cff,#c084fc)!important;color:#fff!important;border:1px solid rgba(255,255,255,.18)!important;box-shadow:0 1px 0 rgba(255,255,255,.25) inset,0 10px 24px -10px rgba(124,92,255,.85),0 2px 6px -2px rgba(76,40,180,.5)!important;';
    var BTNS = 'button,.lx-chip,.lx-o,.lrb-scc,.hb-tile,.ce-exam,.pf-opt,.ws-card .go,.lx-full,.lrb-go,.spl-go,.wr-go,.pf-btn';

    var css = '' +
        /* tokens */
        C + ',' + L + '{--rx-g:rgba(255,255,255,.06);--rx-g2:rgba(255,255,255,.045);--rx-b:rgba(255,255,255,.1);--rx-b2:rgba(255,255,255,.16);--rx-tx:#f4f5fb;--rx-mu:rgba(244,245,251,.64);' +
        '--rx-sh:0 1px 1px rgba(0,0,0,.22),0 10px 28px -12px rgba(0,0,0,.55),0 30px 60px -30px rgba(0,0,0,.6);--rx-hi:inset 0 1px 0 rgba(255,255,255,.08);--rx-ac:#a78bfa;--rx-ring:#c084fc;' +
        'max-width:1100px;margin-inline:auto;-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale}' +
        LC + ',' + LL + '{--rx-g:rgba(255,255,255,.8);--rx-g2:rgba(20,22,39,.035);--rx-b:rgba(20,22,39,.08);--rx-b2:rgba(20,22,39,.14);--rx-tx:#141627;--rx-mu:rgba(20,22,39,.62);' +
        '--rx-sh:0 1px 2px rgba(20,22,39,.05),0 10px 28px -14px rgba(20,22,39,.2),0 30px 60px -36px rgba(40,30,120,.25);--rx-hi:inset 0 1px 0 rgba(255,255,255,.9);--rx-ac:#6d4dff;--rx-ring:#7c5cff}' +

        /* interaction + focus */
        S(BTNS) + '{' + PRESS + '}' +
        S(':is(' + BTNS + '):active') + '{transform:scale(.97)!important}' +
        S(':is(button,a,input,select,textarea,[tabindex]):focus-visible') + '{outline:2px solid var(--rx-ring)!important;outline-offset:2px!important}' +
        S('h2,h3,h4,.ce-title,.lx-mt2,.spl-ht') + '{text-wrap:balance}' +
        S('p,small,.ce-sub') + '{text-wrap:pretty}' +
        S('.lx-clock,.lx-chip,.wr-gauge,.wr-gauge *,.jr-n,.jr-t,.jr-chip b,.pg-w b,.lx-bp,.lx-ty,.lx-q b,.lrb-tag,.lx-pl small,.ce-exam .mt-3,.wr-badges,.lx-nl') + '{font-variant-numeric:tabular-nums}' +

        /* ===== exam picker (home) ===== */
        c('#lr-jr,.ce-hero') + '{border-radius:22px!important;' + GLASS + '}' +
        c('#lr-jr') + '{background:radial-gradient(120% 90% at 0% 0%,rgba(124,92,255,.16),transparent 55%),var(--rx-g)!important}' +
        c('#lr-jr h3') + '{font-size:22px!important;font-weight:750!important;letter-spacing:-.01em!important}' +
        c('#lr-jr .jr-card') + '{border-radius:16px!important;' + TILE + '}' +
        c('#lr-jr .jr-go') + '{border-radius:14px!important;min-height:56px;' + ACC + '}' +
        c('#lr-jr select,#lr-jr .jr-x') + '{min-height:44px;border-radius:12px!important;background:var(--rx-g2)!important;border:1px solid var(--rx-b2)!important;color:var(--rx-tx)!important;font-size:15px!important;font-weight:650!important}' +
        c('#lr-jr .jr-chip') + '{border-radius:12px!important;' + TILE + '}' +
        c('.ce-hero') + '{background:radial-gradient(90% 120% at 100% 0%,rgba(245,196,81,.14),transparent 55%),radial-gradient(80% 100% at 0% 100%,rgba(124,92,255,.18),transparent 60%),var(--rx-g)!important}' +
        c('.ce-hero .hb-date') + '{color:#f5c451!important;font-size:12px!important;font-weight:700;letter-spacing:.16em!important}' +
        c('.ce-hero h2') + '{font-size:28px!important;line-height:1.1!important;font-weight:750!important;letter-spacing:-.02em!important;color:var(--rx-tx)!important}' +
        c('.ce-hero p') + '{color:var(--rx-mu)!important;font-size:15px!important}' +

        /* exam cards: deep tinted glass, one colour per exam */
        c('.ce-exam') + '{--ex:#7c5cff;position:relative;overflow:hidden;border-radius:22px!important;padding:22px!important;color:#f4f5fb!important;text-align:left;' +
        'background:radial-gradient(120% 110% at 100% 0%,color-mix(in oklab,var(--ex) 62%,transparent) 0%,transparent 58%),linear-gradient(160deg,color-mix(in oklab,var(--ex) 36%,#11132b) 0%,#0d0f23 88%)!important;' +
        'border:1px solid color-mix(in oklab,var(--ex) 42%,rgba(255,255,255,.1))!important;' +
        'box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 1px 1px rgba(0,0,0,.25),0 14px 34px -16px color-mix(in oklab,var(--ex) 70%,#000),0 30px 60px -34px rgba(0,0,0,.7)!important}' +
        c('.ce-exam.cefr') + '{--ex:#14b8a6}' + c('.ce-exam.shadow') + '{--ex:#d946ef}' + c('.ce-exam.notes') + '{--ex:#f97316}' +
        c('.ce-exam.sfl') + '{--ex:#8b5cf6}' + c('.ce-exam.fullmock') + '{--ex:#f5a524}' +
        c('.ce-exam>div') + '{position:relative;z-index:2}' + c('.ce-exam:after') + '{background:linear-gradient(180deg,rgba(255,255,255,.07),transparent 40%)!important}' +
        c('.ce-exam h3') + '{font-size:28px!important;font-weight:750!important;letter-spacing:-.02em!important;line-height:1.1!important;color:#fff!important}' +
        c('.ce-exam p') + '{font-size:15px!important;line-height:1.5!important;color:rgba(244,245,251,.74)!important;opacity:1!important;max-width:52ch}' +
        c('.ce-exam .wm') + '{color:color-mix(in oklab,var(--ex) 40%,rgba(255,255,255,.08))!important;opacity:.28!important}' +
        c('.ce-tag') + '{border-radius:999px!important;padding:5px 11px!important;font-size:12px!important;font-weight:650!important;color:#fff!important;background:rgba(255,255,255,.1)!important;border:1px solid rgba(255,255,255,.16)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.12)!important;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}' +
        c('.ce-exam .mt-3') + '{display:inline-flex!important;align-items:center;gap:6px;min-height:36px;margin-top:14px!important;padding:0 14px;border-radius:999px;font-size:13px!important;font-weight:650!important;opacity:1!important;color:#fff;background:color-mix(in oklab,var(--ex) 45%,rgba(255,255,255,.08));border:1px solid rgba(255,255,255,.18);box-shadow:inset 0 1px 0 rgba(255,255,255,.18)}' +
        '@media (hover:hover){' + c('.ce-exam:hover') + '{transform:translateY(-3px)}}' +

        /* ===== in-page exam header (IELTS / CEFR / studios / results) ===== */
        c('.ce-head') + '{border-radius:22px!important;padding:16px 18px!important;isolation:isolate;border:1px solid rgba(255,255,255,.16);box-shadow:inset 0 1px 0 rgba(255,255,255,.22),0 1px 1px rgba(0,0,0,.2),0 16px 36px -18px rgba(70,50,200,.8),0 30px 60px -36px rgba(0,0,0,.7)!important}' +
        c('.ce-head:after') + '{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;border-radius:inherit;background:radial-gradient(80% 140% at 0% 0%,rgba(255,255,255,.22),transparent 55%),linear-gradient(180deg,transparent 40%,rgba(8,10,30,.28))}' +
        c('.ce-back') + '{flex:none;width:44px!important;height:44px!important;border-radius:14px!important;display:flex;align-items:center;justify-content:center;color:#fff!important;background:rgba(255,255,255,.16)!important;border:1px solid rgba(255,255,255,.24)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 4px 12px -4px rgba(0,0,0,.35)!important;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}' +
        c('.ce-title') + '{font-size:22px!important;font-weight:750!important;letter-spacing:-.015em!important;line-height:1.15!important;color:#fff!important}' +
        c('.ce-sub') + '{font-size:13px!important;line-height:1.4;color:rgba(255,255,255,.82)!important;margin-top:3px}' +

        /* ===== generic cards inside exam screens ===== */
        c('.ce-card,.lx-mock,.spl-hero,.sh-intro,.lx-g,.rd-det,.wr-r') + '{border-radius:22px!important;' + GLASS + '}' +
        
        /* skill tiles */
        c('.hb-tile') + '{border-radius:22px!important;padding:18px!important;' + GLASS + 'background:radial-gradient(120% 90% at 0% 0%,var(--c,rgba(124,92,255,.2)),transparent 60%),var(--rx-g)!important}' +
        c('.hb-tile .hb-ic') + '{width:52px!important;height:52px!important;border-radius:16px!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 10px 22px -10px var(--bc,rgba(124,92,255,.8))!important}' +
        c('.hb-tile .text-lg') + '{font-size:17px!important;font-weight:750!important;letter-spacing:-.01em;color:var(--rx-tx)!important}' +
        c('.hb-tile .text-xs') + '{font-size:13px!important;color:var(--rx-mu)!important}' +
        c('.hb-tile .hb-live') + '{font-size:12px!important;font-weight:650!important;color:var(--rx-tx)!important;opacity:.85}' +
        c('.pf-opt') + '{min-height:44px;min-width:52px;border-radius:12px!important;font-weight:650!important;font-variant-numeric:tabular-nums}' +
        c('.pf-opt.on') + '{' + ACC + '}' +

        /* mock picker (Reading / Listening studios) */
        c('.lx-modes>*') + '{border-radius:16px!important;' + TILE + '}' +
        c('.lx-modes>.on') + '{border-color:color-mix(in oklab,var(--rx-ac) 70%,transparent)!important;background:linear-gradient(160deg,rgba(124,92,255,.22),rgba(192,132,252,.08))!important;box-shadow:0 0 0 3px rgba(124,92,255,.16),var(--rx-hi)!important}' +
        c('.lx-grid') + '{gap:10px!important}' +
        c('.lx-chip') + '{min-width:44px!important;min-height:44px!important;font-weight:650!important;' + TILE + '}' +
        c('.lx-chip.on') + '{' + ACC + '}' +
        c('.lx-full') + '{min-height:54px;border-radius:14px!important;font-weight:700!important;' + ACC + '}' +
        c('.lx-pl>button') + '{min-height:64px;border-radius:16px!important;' + TILE + '}' +
        c('.lx-nav>button,.lx-nav>*') + '{min-height:44px;border-radius:12px!important;' + TILE + '}' +

        /* test-taking chrome */
        c('.lx-audio') + '{top:calc(70px + env(safe-area-inset-top,0px))!important;background:radial-gradient(120% 120% at 100% 0%,rgba(124,92,255,.22),transparent 60%),linear-gradient(160deg,#141733,#0d1026)!important;border:1px solid rgba(255,255,255,.12)!important;border-radius:22px!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.08),0 18px 40px -16px rgba(0,0,0,.7)!important}' + c('.lx-top') + '{padding:6px;border-radius:18px;' + TILE + '}' +
        c('.lx-tabs button') + '{min-height:40px;border-radius:12px!important}' +
        c('.lx-tabs .on') + '{' + ACC + '}' +
        c('.lx-clock') + '{min-height:40px;display:inline-flex;align-items:center;padding:0 14px!important;border-radius:12px!important;font-size:15px!important;font-weight:700!important;letter-spacing:.02em;' + TILE + '}' +
        c('.rd-pass') + '{padding:4px 20px 20px!important}' +
        c('.rd-pass p,.rd-pass .rd-pt') + '{font-size:16px!important;line-height:1.72!important;text-wrap:pretty}' +
        c('.lx-g') + '{padding:18px!important}' +
        c('.lx-o') + '{min-height:44px;border-radius:12px!important;font-weight:600!important;' + TILE + '}' +
        c('.lx-o.on,.lx-o[aria-pressed="true"]') + '{' + ACC + '}' +
        c('.lx-gi,.lx-g input,.lx-g select,.lx-notes textarea') + '{min-height:40px;border-radius:10px!important;background:var(--rx-g2)!important;border:1px solid var(--rx-b2)!important;color:var(--rx-tx)!important}' +
        c('.lx-gi:focus,.lx-g input:focus') + '{border-color:var(--rx-ring)!important;box-shadow:0 0 0 3px rgba(124,92,255,.22)!important}' +
        c('.lx-foot button,.wr-go,.lx-fs') + '{min-height:48px;border-radius:14px!important}' +

        /* results */
        c('.lx-fl button,.lx-fl>*') + '{min-height:44px;border-radius:12px!important}' +
        c('.lx-fl .on') + '{' + ACC + '}' +
        c('.lx-ex') + '{min-height:40px;border-radius:12px!important;' + TILE + '}' + c('.lx-exb:not(:empty)') + '{border-radius:14px;padding:12px 14px;' + TILE + '}' +
        c('.lx-rv') + '{border-color:var(--rx-b)!important}' +
        c('.wr-badges>*,.lx-ty') + '{border-radius:999px!important;' + TILE + '}' +
        c('.lx-bp .bar,.wr-r .bar') + '{border-radius:999px!important;overflow:hidden}' +
        c('.wr-after button,.pf-btn') + '{min-height:52px;border-radius:14px!important}' +

        /* writing studio cards (keep colour identity, add depth) */
        c('.ws-card') + '{border-radius:22px!important;border:1px solid rgba(255,255,255,.18)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.22),0 1px 1px rgba(0,0,0,.2),0 18px 40px -20px rgba(0,0,0,.75)!important;isolation:isolate}' +
        c('.ws-card .ic') + '{border-radius:16px!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 8px 18px -8px rgba(0,0,0,.4)!important}' +
        c('.ws-card .tg>*') + '{border-radius:999px!important;font-variant-numeric:tabular-nums}' +
        c('.ws-card .go') + '{min-height:50px;border-radius:14px!important;font-weight:700!important;color:#fff!important;background:rgba(10,12,30,.28)!important;border:1px solid rgba(255,255,255,.22)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.2)!important;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}' +

        /* speaking (CEFR + IELTS) */
        c('.spl-hero') + '{background:radial-gradient(90% 120% at 100% 0%,rgba(192,132,252,.2),transparent 55%),var(--rx-g)!important}' +
        c('.spl-t') + '{border-radius:16px!important;min-height:44px;' + TILE + '}' +
        c('.spl-t.on') + '{border-color:color-mix(in oklab,var(--rx-ac) 70%,transparent)!important;background:linear-gradient(160deg,rgba(124,92,255,.24),rgba(192,132,252,.08))!important;box-shadow:0 0 0 3px rgba(124,92,255,.16),var(--rx-hi)!important}' +
        c('.spl-seg button') + '{min-height:40px;border-radius:10px!important}' +
        c('.spl-go') + '{min-height:54px;border-radius:14px!important;' + ACC + '}' +

        /* shadowing */
        c('.shv-card') + '{border-radius:18px!important;overflow:hidden;' + GLASS + '}' +
        c('.shv-cats button') + '{min-height:40px;border-radius:999px!important}' +
        c('.shv-cats .on') + '{' + ACC + '}' +

        /* ===== Listening (Audio Engine) ===== */
        l('.lrb-hd h2') + '{font-size:28px!important;font-weight:750!important;letter-spacing:-.02em!important;color:var(--rx-tx)!important}' +
        l('.lrb-hd p') + '{color:var(--rx-mu)!important;font-size:15px!important;line-height:1.55!important;max-width:60ch}' +
        l('.lrb-set label') + '{font-size:12px!important;font-weight:650;letter-spacing:.04em;color:var(--rx-mu)!important}' +
        l('.lrb-set select') + '{min-height:44px;border-radius:12px!important;padding-inline:14px 34px!important;font-weight:650;font-size:15px!important;' + TILE + 'color:var(--rx-tx)!important}' +
        l('.lrb-card') + '{border-radius:22px!important;padding:20px!important;' + GLASS + '}' +
        l('.lrb-gen') + '{background:radial-gradient(120% 80% at 0% 0%,rgba(124,92,255,.18),transparent 55%),var(--rx-g)!important}' +
        l('.lrb-ct b') + '{font-size:17px!important;font-weight:750!important;letter-spacing:-.01em;color:var(--rx-tx)!important}' +
        l('.lrb-ct svg') + '{color:#c084fc}' +
        l('.lrb-in span') + '{font-size:12px!important;font-weight:650;letter-spacing:.04em;color:var(--rx-mu)!important}' +
        l('.lrb-in input') + '{min-height:48px;border-radius:14px!important;font-size:15px!important;' + TILE + 'color:var(--rx-tx)!important}' +
        l('.lrb-in input:focus') + '{border-color:var(--rx-ring)!important;box-shadow:0 0 0 3px rgba(124,92,255,.22)!important;outline:none}' +
        l('.lrb-chips') + '{gap:8px!important}' +
        l('.lrb-chips button') + '{min-height:40px;padding:0 14px!important;border-radius:999px!important;font-size:14px!important;font-weight:550;color:var(--rx-tx)!important;' + TILE + '}' +
        l('.lrb-chips button.alt') + '{color:#c084fc!important;border-style:dashed!important;border-color:rgba(192,132,252,.45)!important;background:rgba(192,132,252,.08)!important}' +
        l('.lrb-sg') + '{padding:4px!important;border-radius:14px!important;gap:2px;' + TILE + '}' +
        l('.lrb-sg button') + '{min-height:40px;border-radius:10px!important;font-weight:650!important;color:var(--rx-mu)!important;background:transparent!important;border:0!important;box-shadow:none!important}' +
        l('.lrb-sg button.on') + '{' + ACC + '}' +
        l('.lrb-go') + '{min-height:54px;border-radius:14px!important;font-size:16px!important;font-weight:700!important;' + ACC + '}' +
        l('.lrb-scc') + '{border-radius:16px!important;padding:16px!important;text-align:left;' + TILE + '}' +
        l('.lrb-scc b') + '{font-size:15px!important;font-weight:650!important;letter-spacing:-.005em;line-height:1.3!important;color:var(--rx-tx)!important;text-wrap:balance}' +
        l('.lrb-scc small') + '{color:var(--rx-mu)!important}' +
        l('.lrb-tag') + '{border-radius:8px!important;font-weight:700!important;background:rgba(124,92,255,.2)!important;color:#d8ccff!important;border:1px solid rgba(167,139,250,.35)!important}' +
        '@media (hover:hover){' + S('.lrb-scc:hover,.hb-tile:hover,.lx-pl>button:hover', B) + '{border-color:var(--rx-b2)!important;transform:translateY(-2px)}}' +

        /* ===== light mode ===== */
        lb('.ce-head') + '{box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 14px 32px -16px rgba(80,60,220,.55)!important}' +
        lc('.ce-head:after') + '{background:radial-gradient(80% 140% at 0% 0%,rgba(255,255,255,.2),transparent 55%),linear-gradient(180deg,rgba(14,16,48,.16),rgba(14,16,48,.34))}' + lc('.ce-title,.ce-sub') + '{text-shadow:0 1px 2px rgba(10,12,40,.35)}' +
        lc('#lr-jr,.ce-hero,.hb-tile,.ce-card,.lx-mock,.spl-hero,.sh-intro,.lx-audio,.lx-g,.rd-det,.wr-r,.shv-card') + '{color:var(--rx-tx)!important}' +
        lc('#lr-jr h3,#lr-jr b,#lr-jr .jr-n') + '{color:var(--rx-tx)!important}' +
        lc('#lr-jr p,#lr-jr .jr-lbl,#lr-jr small') + '{color:var(--rx-mu)!important}' +
        lc('#lr-jr .jr-go') + '{color:#fff!important}' + lc('#lr-jr .jr-go small') + '{color:rgba(255,255,255,.86)!important}' +
        lc('.ce-hero .hb-date') + '{color:#b7791f!important}' +
        lc('.ce-hero .ob-grad') + '{background:linear-gradient(135deg,#6d4dff,#b062f5)!important;-webkit-background-clip:text!important;background-clip:text!important;color:transparent!important;-webkit-text-fill-color:transparent!important}' +
        lc('.ce-exam') + '{color:#141627!important;background:radial-gradient(120% 110% at 100% 0%,color-mix(in oklab,var(--ex) 30%,transparent) 0%,transparent 60%),linear-gradient(160deg,color-mix(in oklab,var(--ex) 12%,#fff) 0%,#fff 85%)!important;' +
        'border-color:color-mix(in oklab,var(--ex) 26%,rgba(20,22,39,.06))!important;box-shadow:inset 0 1px 0 #fff,0 1px 2px rgba(20,22,39,.06),0 14px 30px -16px color-mix(in oklab,var(--ex) 55%,transparent)!important}' +
        lc('.ce-exam h3') + '{color:#141627!important;-webkit-text-fill-color:#141627!important}' +
        lc('.ce-exam p') + '{color:rgba(20,22,39,.68)!important}' +
        lc('.ce-exam .wm') + '{color:color-mix(in oklab,var(--ex) 22%,transparent)!important;opacity:.6!important}' +
        lc('.ce-tag') + '{color:color-mix(in oklab,var(--ex) 70%,#141627)!important;background:color-mix(in oklab,var(--ex) 10%,#fff)!important;border-color:color-mix(in oklab,var(--ex) 24%,transparent)!important;box-shadow:none!important}' +
        lc('.ce-exam .mt-3') + '{color:#fff!important;background:color-mix(in oklab,var(--ex) 88%,#141627)!important;border-color:transparent!important;box-shadow:0 6px 14px -8px var(--ex)!important}' +
        lc('.ce-exam:after') + '{background:none!important}' +
        lc('.hb-tile .hb-live,.lx-modes>* b,.lx-pl b,.lx-pl span') + '{color:var(--rx-tx)!important}' +
        
        lc('.lx-chip,.lx-o,.lx-exb,.lx-nav>*,.lx-pl>button,.lx-clock,.lx-modes>*') + '{color:var(--rx-tx)!important}' +
        lc('.lx-chip.on,.lx-o.on,.lx-full,.lx-tabs .on,.pf-opt.on,.spl-go,.lx-fl .on') + '{color:#fff!important}' +
        lc('.lx-audio') + '{background:linear-gradient(160deg,#fff,#f4f2ff)!important;border-color:rgba(20,22,39,.08)!important;box-shadow:0 14px 30px -16px rgba(40,30,120,.35)!important}' + lc('.rd-pass,.rd-pass p,.lx-q,.lx-qt') + '{color:#1c1f33!important}' +
        lb('.lrb-card,.lrb-scc') + '{color:var(--rx-tx)!important}' +
        ll('.lrb-gen') + '{background:radial-gradient(120% 80% at 0% 0%,rgba(124,92,255,.1),transparent 55%),var(--rx-g)!important}' +
        ll('.lrb-chips button.alt') + '{color:#7c3aed!important}' +
        ll('.lrb-tag') + '{color:#5b3fd6!important;background:rgba(124,92,255,.1)!important}' +
        ll('.lrb-sg button.on,.lrb-go') + '{color:#fff!important}' +
        lb('.lrb-set select,.lrb-in input') + '{background:#fff!important}' +

        /* ===== tablet / wide ===== */
        '@media (min-width:768px){' +
        c('#cert-root:has(>.ce-hero)') + '{display:grid;grid-template-columns:1fr 1fr;gap:18px}' +
        c('#cert-root:has(>.ce-hero)>*') + '{margin:0!important}' +
        c('#cert-root:has(>.ce-hero)>.ce-hero,#cert-root:has(>.ce-hero)>.grid') + '{grid-column:1/-1}' +
        c('#cert-root:has(>.ce-hero)>.ce-exam') + '{min-height:220px!important}' +
        c('.ce-head') + '{padding:20px 22px!important}' + c('.ce-title') + '{font-size:24px!important}' +
        l('.lrb-sc') + '{grid-template-columns:repeat(auto-fill,minmax(220px,1fr))!important}' +
        '}' +
        '@media (prefers-reduced-motion:reduce){' + S(':is(' + BTNS + ')') + '{transition:none!important}' + S(':is(' + BTNS + '):active,:is(.ce-exam,.hb-tile,.lrb-scc):hover') + '{transform:none!important}}';

    var st = document.createElement('style');
    st.id = 'rd-ex-css';
    st.setAttribute('data-th-skip', '');
    st.textContent = css;
    (document.head || document.documentElement).appendChild(st);

    /* The light-mode contrast guard (th-guard.js) writes inline !important colours. The surfaces below get their
       own light colours here, so mark them data-no-guard and drop any inline !important colour it already wrote. */
    var OWN = '.ce-exam,.ce-head,.ce-hero,#lr-jr .jr-go,.hb-tile,.lx-chip,.lx-full,.lx-modes,.lrb-hd,.lrb-gen,.lrb-sc';
    var PROPS = ['color', '-webkit-text-fill-color', 'background', 'background-color', 'background-image', 'text-shadow', 'border-color'];
    function clean(el) {
        for (var i = 0; i < PROPS.length; i++) if (el.style && el.style.getPropertyPriority(PROPS[i]) === 'important') el.style.removeProperty(PROPS[i]);
    }
    var pend = 0;
    function mark() {
        pend = 0;
        ['view-certificates', 'view-listening'].forEach(function (id) {
            var v = document.getElementById(id); if (!v) return;
            v.querySelectorAll(OWN).forEach(function (el) {
                if (!el.hasAttribute('data-no-guard')) el.setAttribute('data-no-guard', '');
                clean(el); el.querySelectorAll('[style]').forEach(clean);
            });
        });
    }
    function soon() { if (!pend) pend = requestAnimationFrame(mark); }
    function boot() {
        ['view-certificates', 'view-listening'].forEach(function (id) {
            var v = document.getElementById(id);
            if (v) new MutationObserver(function () { mark(); soon(); }).observe(v, { childList: true, subtree: true });
        });
        new MutationObserver(soon).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
        mark();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
