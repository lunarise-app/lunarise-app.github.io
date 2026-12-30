/* ===== LunaRise Games 2.0 kit: one shared layer for every rebuilt game =====
   - G3.load(): loads three.js (js/three170.js, kept on the device by the service worker) once
   - G3.stage(host, opts): a WebGL stage with real-looking light (image based light + ACES tone mapping),
     soft shadows on capable devices, adaptive resolution that keeps 60 fps, pause when hidden, clean dispose
   - G3.M / G3.spring / G3.tween: motion tokens, springs and tweens (respects reduced motion)
   - G3.sfx: small synthesized sound effects (no downloads), G3.buzz: haptics
   - G3.fx: confetti, sparks, camera shake
   - G3.ui: the shared HUD look (glass pills, tactile buttons, countdown, result sheet, toast)
   Every game keeps its own learning content; only the look and feel come from here. */
(function () {
    'use strict';
    if (window.G3) return;
    const W = window, D = document;

    /* ---------- device tier ---------- */
    const REDUCED = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
    function tier() {
        try {
            const b = D.body, h = D.documentElement;
            try { const ov = (W.location.search.match(/[?&]g3tier=(low|mid|high)/) || [])[1] || W.localStorage.getItem('g3_tier'); if (ov === 'low' || ov === 'mid' || ov === 'high') return ov; } catch (e) { }
            if ((b && (b.classList.contains('lite') || b.classList.contains('fx-off'))) || (h && h.classList.contains('lite'))) return 'low';
            const cores = navigator.hardwareConcurrency || 4, mem = navigator.deviceMemory || 4;
            if (cores <= 4 || mem <= 2) return 'low';
            if (cores >= 8 && mem >= 6) return 'high';
            return 'mid';
        } catch (e) { return 'mid'; }
    }

    /* ---------- three.js loader ---------- */
    let threeP = null;
    function load() {
        if (W.THREE && W.THREE.WebGLRenderer) return Promise.resolve(W.THREE);
        if (threeP) return threeP;
        const me = D.getElementById('g3-kit'), v = (me && me.getAttribute('data-three')) || '1';
        threeP = new Promise((res, rej) => {
            const s = D.createElement('script'); s.src = 'js/three170.js?v=' + v; s.async = true;
            s.onload = () => W.THREE ? res(W.THREE) : rej(new Error('three'));
            s.onerror = () => { threeP = null; rej(new Error('three load')); };
            D.head.appendChild(s);
        });
        return threeP;
    }
    function glOk() { try { const c = D.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; } }

    /* ---------- motion tokens ---------- */
    const M = {
        d: { instant: 80, fast: 180, normal: 350, slow: 600, crawl: 1000 },
        e: { smooth: 'cubic-bezier(.22,1,.36,1)', sharp: 'cubic-bezier(.4,0,.2,1)', bounce: 'cubic-bezier(.34,1.56,.64,1)' },
        springs: { snappy: { k: 300, c: 30 }, gentle: { k: 120, c: 14 }, bouncy: { k: 400, c: 10 }, instant: { k: 600, c: 35 }, release: { k: 200, c: 20 } },
        reduced: REDUCED
    };
    const ease = {
        linear: (t) => t,
        out: (t) => 1 - Math.pow(1 - t, 3),
        inOut: (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
        back: (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
        elastic: (t) => t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * (2 * Math.PI / 3)) + 1
    };
    /* a critically-tuned spring you step every frame: s.to(x); s.step(dt); s.v */
    function spring(v0, preset) {
        const p = typeof preset === 'string' ? M.springs[preset] : (preset || M.springs.snappy);
        const s = { x: v0, v: 0, target: v0, k: p.k, c: p.c,
            to(t) { this.target = t; if (REDUCED) { this.x = t; this.v = 0; } return this; },
            set(x) { this.x = this.target = x; this.v = 0; return this; },
            step(dt) { dt = Math.min(dt, 1 / 30); const n = 2; const h = dt / n; for (let i = 0; i < n; i++) { const a = -this.k * (this.x - this.target) - this.c * this.v; this.v += a * h; this.x += this.v * h; } return this.x; },
            get rest() { return Math.abs(this.x - this.target) < 1e-3 && Math.abs(this.v) < 1e-3; } };
        return s;
    }
    /* tween any numeric fields of obj; returns a promise. Driven by the shared ticker */
    const tweens = new Set();
    function tween(obj, to, ms, ez, onUp) {
        return new Promise((res) => {
            if (REDUCED) ms = Math.min(ms, 120);
            const from = {}; for (const k in to) from[k] = obj[k];
            const f = typeof ez === 'function' ? ez : (ease[ez] || ease.out);
            tweens.add({ obj, from, to, ms: Math.max(1, ms), t: 0, f, res, onUp });
            kick();
        });
    }
    let ticking = false, last = 0;
    function kick() { if (!ticking) { ticking = true; last = performance.now(); requestAnimationFrame(tick); } }
    function tick(now) {
        const dt = now - last; last = now;
        for (const tw of tweens) {
            tw.t += dt; const p = Math.min(1, tw.t / tw.ms), e = tw.f(p);
            for (const k in tw.to) tw.obj[k] = tw.from[k] + (tw.to[k] - tw.from[k]) * e;
            if (tw.onUp) tw.onUp(e);
            if (p >= 1) { tweens.delete(tw); tw.res(); }
        }
        if (tweens.size) requestAnimationFrame(tick); else ticking = false;
    }
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));

    /* ---------- sound: tiny synthesized effects ---------- */
    let AC = null, master = null, muted = false;
    try { muted = localStorage.getItem('g3_mute') === '1'; } catch (e) { }
    function ac() {
        if (!AC) { try { AC = new (W.AudioContext || W.webkitAudioContext)(); master = AC.createGain(); master.gain.value = .5; master.connect(AC.destination); } catch (e) { return null; } }
        if (AC.state === 'suspended') AC.resume().catch(() => { });
        return AC;
    }
    function tone(f0, f1, dur, type, vol, delay) {
        const a = ac(); if (!a || muted) return;
        const t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
        o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || .3, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
        o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .02);
    }
    function noise(dur, fc, vol, delay, q) {
        const a = ac(); if (!a || muted) return;
        const t = a.currentTime + (delay || 0), n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2);
        const s = a.createBufferSource(); s.buffer = b; const fl = a.createBiquadFilter(); fl.type = 'bandpass'; fl.frequency.value = fc || 1200; fl.Q.value = q || .8;
        const g = a.createGain(); g.gain.value = vol || .3; s.connect(fl); fl.connect(g); g.connect(master); s.start(t);
    }
    const sfx = {
        tap() { tone(620, 520, .06, 'triangle', .12); },
        pop() { noise(.12, 1800, .45); tone(900, 220, .1, 'sine', .25); },
        ok() { tone(660, 0, .12, 'sine', .22); tone(990, 0, .18, 'sine', .2, .08); },
        bad() { tone(220, 140, .22, 'square', .08); tone(180, 120, .25, 'sawtooth', .05, .03); },
        tick() { tone(1400, 0, .03, 'square', .05); },
        whoosh() { noise(.35, 700, .25, 0, .5); },
        coin() { tone(988, 0, .08, 'square', .08); tone(1319, 0, .22, 'square', .08, .07); },
        win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0, .35, 'triangle', .18, i * .11)); },
        lose() { [392, 330, 262].forEach((f, i) => tone(f, 0, .3, 'triangle', .15, i * .14)); },
        thud() { tone(120, 50, .18, 'sine', .4); noise(.08, 300, .2); },
        mute(v) { muted = v == null ? !muted : !!v; try { localStorage.setItem('g3_mute', muted ? '1' : '0'); } catch (e) { } return muted; },
        get muted() { return muted; },
        unlock() { ac(); }
    };
    const buzz = (n) => { try { navigator.vibrate && navigator.vibrate(n || 10); } catch (e) { } };

    /* ---------- WebGL stage ---------- */
    function stage(host, o) {
        o = o || {};
        const T = W.THREE, tr = o.tier || tier();
        const r = new T.WebGLRenderer({ antialias: tr !== 'low', alpha: !!o.alpha, powerPreference: 'high-performance', stencil: false });
        const maxDpr = tr === 'high' ? 2 : tr === 'mid' ? 1.6 : 1.15;
        let dpr = Math.min(W.devicePixelRatio || 1, maxDpr);
        r.setPixelRatio(dpr);
        r.outputColorSpace = T.SRGBColorSpace;
        r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = o.exposure || 1;
        if (o.shadows !== false && tr !== 'low') { r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; }
        const cv = r.domElement; cv.className = 'g3-canvas'; cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none';
        host.appendChild(cv);
        const scene = new T.Scene();
        if (o.bg != null) scene.background = new T.Color(o.bg);
        const cam = new T.PerspectiveCamera(o.fov || 45, 1, o.near || .1, o.far || 200);
        let pm = null;
        if (o.env !== false) { pm = new T.PMREMGenerator(r); const env = pm.fromScene(new T.RoomEnvironment(), .04).texture; scene.environment = env; if (o.envIntensity != null) scene.environmentIntensity = o.envIntensity; }
        /* cinematic pipeline (mid/high): multisampled target + optional bloom + vignette/grade + output.
           o.post === false turns it off; o.bloom {strength, radius, threshold}; o.vignette {offset, darkness} */
        let bloom = null, comp = null, vig = null;
        const wantPost = o.post !== false && tr !== 'low' && T.EffectComposer && (o.post || o.vignette || (o.bloom && tr === 'high'));
        if (wantPost) {
            try {
                const rt = new T.WebGLRenderTarget(256, 256, { type: T.HalfFloatType, samples: r.capabilities.isWebGL2 ? (tr === 'high' ? 4 : 2) : 0 });
                comp = new T.EffectComposer(r, rt); comp.setPixelRatio(dpr); comp.addPass(new T.RenderPass(scene, cam));
                if (o.bloom && (tr === 'high' || o.bloom.mid)) { const b = o.bloom; bloom = new T.UnrealBloomPass(new T.Vector2(256, 256), b.strength != null ? b.strength : .45, b.radius != null ? b.radius : .5, b.threshold != null ? b.threshold : .9); comp.addPass(bloom); }
                comp.addPass(new T.OutputPass());
                if (o.vignette !== false && T.VignetteShader) { vig = new T.ShaderPass(T.VignetteShader); const v = o.vignette || {}; vig.uniforms.offset.value = v.offset != null ? v.offset : 1.0; vig.uniforms.darkness.value = v.darkness != null ? v.darkness : 1.05; comp.addPass(vig); }
            } catch (e) { comp = null; bloom = null; }
        }
        const fns = new Set(); let run = false, raf = 0, lt = 0, w = 0, h = 0;
        const shake = { a: 0, x: 0, y: 0 };
        let fAvg = 16.7, slowN = 0, fastN = 0;
        function size() {
            const b = host.getBoundingClientRect(); w = Math.max(1, b.width | 0); h = Math.max(1, b.height | 0);
            r.setSize(w, h, false); if (comp) comp.setSize(w, h);
            cam.aspect = w / h; cam.updateProjectionMatrix();
            if (st.onResize) st.onResize(w, h);
        }
        const ro = W.ResizeObserver ? new ResizeObserver(size) : null; if (ro) ro.observe(host); else W.addEventListener('resize', size);
        function frame(now) {
            if (!run) return;
            raf = requestAnimationFrame(frame);
            const ms = Math.min(100, now - (lt || now)); lt = now; const dt = ms / 1000;
            /* adaptive resolution: hold 60 fps on slower devices */
            fAvg += (ms - fAvg) * .05;
            if (fAvg > 21) { if (++slowN > 90 && dpr > .75) { dpr = Math.max(.75, dpr - .15); r.setPixelRatio(dpr); if (comp) comp.setPixelRatio(dpr); size(); slowN = 0; } } else slowN = 0;
            if (fAvg < 15 && dpr < Math.min(W.devicePixelRatio || 1, maxDpr)) { if (++fastN > 240) { dpr = Math.min(maxDpr, dpr + .1); r.setPixelRatio(dpr); if (comp) comp.setPixelRatio(dpr); size(); fastN = 0; } } else fastN = 0;
            for (const f of fns) { try { f(dt, now); } catch (e) { console.error(e); } }
            let sx = 0, sy = 0;
            if (shake.a > .001) { shake.a *= Math.pow(.02, dt); sx = (Math.random() - .5) * shake.a; sy = (Math.random() - .5) * shake.a; cam.position.x += sx; cam.position.y += sy; }
            r.info.autoReset = false; r.info.reset();
            if (comp) comp.render(dt); else r.render(scene, cam);
            st.frameStats = { calls: r.info.render.calls, triangles: r.info.render.triangles, geometries: r.info.memory.geometries, textures: r.info.memory.textures, programs: (r.info.programs || []).length };
            if (sx || sy) { cam.position.x -= sx; cam.position.y -= sy; }
        }
        function vis() { if (D.hidden) { if (run) { cancelAnimationFrame(raf); st._was = true; run = false; } } else if (st._was) { st._was = false; st.start(); } }
        D.addEventListener('visibilitychange', vis);
        const ray = new T.Raycaster(), v2 = new T.Vector2();
        const st = {
            T, renderer: r, scene, camera: cam, canvas: cv, tier: tr, bloom, composer: comp, vignette: vig, frameStats: null,
            get w() { return w; }, get h() { return h; },
            add(f) { fns.add(f); return () => fns.delete(f); },
            start() { if (run) return st; run = true; lt = 0; raf = requestAnimationFrame(frame); return st; },
            stop() { run = false; cancelAnimationFrame(raf); return st; },
            shake(a) { if (!REDUCED) shake.a = Math.max(shake.a, a || .15); },
            pick(cx, cy, list, recursive) {
                const b = cv.getBoundingClientRect(); v2.set(((cx - b.left) / b.width) * 2 - 1, -((cy - b.top) / b.height) * 2 + 1);
                ray.setFromCamera(v2, cam); const hit = ray.intersectObjects(list, recursive !== false); return hit[0] || null;
            },
            /* world point -> screen px inside the host */
            toScreen(v) { const p = v.clone().project(cam); return { x: (p.x + 1) / 2 * w, y: (1 - p.y) / 2 * h, z: p.z }; },
            render() { if (comp) comp.render(0); else r.render(scene, cam); },
            dispose() {
                st.stop(); D.removeEventListener('visibilitychange', vis); if (ro) ro.disconnect(); else W.removeEventListener('resize', size);
                scene.traverse((m) => {
                    if (m.geometry) m.geometry.dispose();
                    const mt = m.material; if (mt) (Array.isArray(mt) ? mt : [mt]).forEach((x) => { for (const k in x) { const v = x[k]; if (v && v.isTexture) v.dispose(); } x.dispose(); });
                });
                if (scene.environment) scene.environment.dispose(); if (pm) pm.dispose(); if (comp) comp.dispose && comp.dispose();
                r.dispose(); try { r.forceContextLoss(); } catch (e) { } cv.remove(); fns.clear();
            }
        };
        size();
        return st;
    }

    /* ---------- reusable 3D helpers ---------- */
    const H = {
        /* a soft key light with shadow + fill + rim, studio style */
        studio(st, o) {
            const T = st.T; o = o || {};
            const hemi = new T.HemisphereLight(o.sky || 0xdfe9ff, o.ground || 0x2a2030, o.hemi != null ? o.hemi : .55); st.scene.add(hemi);
            const key = new T.DirectionalLight(o.key || 0xfff1dc, o.keyI != null ? o.keyI : 2.2); key.position.set(4, 8, 5);
            if (st.renderer.shadowMap.enabled) { key.castShadow = true; key.shadow.mapSize.set(st.tier === 'high' ? 2048 : 1024, st.tier === 'high' ? 2048 : 1024); key.shadow.bias = -.0004; key.shadow.normalBias = .02; const c = key.shadow.camera, s = o.shadowSize || 8; c.left = -s; c.right = s; c.top = s; c.bottom = -s; c.near = .5; c.far = 40; key.shadow.radius = 4; }
            st.scene.add(key);
            const rim = new T.DirectionalLight(o.rim || 0x9ad8ff, o.rimI != null ? o.rimI : .9); rim.position.set(-5, 3, -6); st.scene.add(rim);
            return { hemi, key, rim };
        },
        /* a shadow-catching ground that fades into the background */
        ground(st, o) {
            const T = st.T; o = o || {};
            const g = new T.Mesh(new T.CircleGeometry(o.r || 14, 64), new T.ShadowMaterial({ opacity: o.opacity != null ? o.opacity : .28 }));
            g.rotation.x = -Math.PI / 2; g.position.y = o.y || 0; g.receiveShadow = true; st.scene.add(g); return g;
        },
        /* vertical gradient sky dome */
        sky(st, top, bottom, o) {
            const T = st.T; o = o || {};
            const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { a: { value: new T.Color(top) }, b: { value: new T.Color(bottom) }, p: { value: o.pow || .8 } },
                vertexShader: 'varying vec3 vw;void main(){vw=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vw,1.);}',
                fragmentShader: 'uniform vec3 a;uniform vec3 b;uniform float p;varying vec3 vw;void main(){float h=normalize(vw).y*.5+.5;gl_FragColor=vec4(mix(b,a,pow(clamp(h,0.,1.),p)),1.);\n#include <colorspace_fragment>\n}' });
            const s = new T.Mesh(new T.SphereGeometry(o.r || 90, 32, 16), m); s.renderOrder = -1; st.scene.add(s); return s;
        },
        /* canvas-drawn text as a texture (labels on balloons, cards, signs) */
        textTex(T, text, o) {
            o = o || {}; const c = D.createElement('canvas'), S = o.size || 256; c.width = S * (o.aspect || 1); c.height = S;
            const x = c.getContext('2d');
            if (o.bg) { x.fillStyle = o.bg; if (o.radius) { const rr = o.radius; x.beginPath(); x.roundRect ? x.roundRect(0, 0, c.width, c.height, rr) : x.rect(0, 0, c.width, c.height); x.fill(); } else x.fillRect(0, 0, c.width, c.height); }
            let fs = o.font || S * .42; x.font = (o.weight || 800) + ' ' + fs + 'px ' + (o.family || 'system-ui,-apple-system,Segoe UI,Roboto,sans-serif');
            while (x.measureText(text).width > c.width * .88 && fs > 10) { fs -= 2; x.font = (o.weight || 800) + ' ' + fs + 'px ' + (o.family || 'system-ui,sans-serif'); }
            x.textAlign = 'center'; x.textBaseline = 'middle';
            if (o.stroke) { x.lineWidth = fs * .12; x.strokeStyle = o.stroke; x.lineJoin = 'round'; x.strokeText(text, c.width / 2, c.height / 2 + fs * .04); }
            x.fillStyle = o.color || '#fff'; x.fillText(text, c.width / 2, c.height / 2 + fs * .04);
            const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
        }
    };

    /* ---------- real assets: CC0 environment maps and PBR textures in img/g3/ (see img/g3/manifest.json) ---------- */
    const AB = 'img/g3/';
    const texCache = new Map();
    function loadTex(T, url, srgb) {
        const k = url + (srgb ? '|s' : '');
        if (texCache.has(k)) return texCache.get(k);
        const p = new Promise((res) => { new T.TextureLoader().load(url, (t) => { if (srgb) t.colorSpace = T.SRGBColorSpace; res(t); }, undefined, () => res(null)); });
        texCache.set(k, p); return p;
    }
    /* G3.env(st, 'sunny'|'sunset'|'night_city'|'studio'|'carnival_evening'|'meadow', {background, blur, intensity, rotation})
       lights the scene from a real photo of the sky; resolves to true when applied, false on failure (scene keeps its room light) */
    async function env(st, name, o) {
        o = o || {}; const T = st.T, small = st.tier === 'low';
        const t = await loadTex(T, AB + 'env/' + name + (small ? '_s' : '') + '.jpg', true);
        if (!t || !st.renderer) return false;
        t.mapping = T.EquirectangularReflectionMapping;
        const pm = new T.PMREMGenerator(st.renderer); const rt = pm.fromEquirectangular(t); pm.dispose();
        if (st.scene.environment && st.scene.environment !== rt.texture) { try { st.scene.environment.dispose(); } catch (e) { } }
        st.scene.environment = rt.texture;
        if (o.intensity != null) st.scene.environmentIntensity = o.intensity;
        if (o.rotation != null && st.scene.environmentRotation) st.scene.environmentRotation.y = o.rotation;
        if (o.background) { st.scene.background = t; st.scene.backgroundBlurriness = o.blur != null ? o.blur : 0; if (o.bgIntensity != null) st.scene.backgroundIntensity = o.bgIntensity; if (o.rotation != null && st.scene.backgroundRotation) st.scene.backgroundRotation.y = o.rotation; }
        return true;
    }
    /* G3.pbr(T, 'wood_light'|'wood_dark'|'marble_white'|'grass'|'asphalt'|'concrete'|'metal_painted'|'fabric_canvas'|'plastic'|'dirt'|'brick', {repeat:[x,y], ao}) -> Promise<{map, normalMap, roughnessMap, aoMap?}|null>
       spread the result into a MeshStandardMaterial / MeshPhysicalMaterial; textures are shared, clone() before changing repeat per material */
    async function pbr(T, name, o) {
        o = o || {}; const b = AB + 'tex/' + name;
        const [c, n, r] = await Promise.all([loadTex(T, b + '_c.jpg', true), loadTex(T, b + '_n.jpg'), loadTex(T, b + '_r.jpg')]);
        if (!c) return null;
        const out = { map: c }; if (n) out.normalMap = n; if (r) out.roughnessMap = r;
        if (o.ao) { const a = await loadTex(T, b + '_ao.jpg'); if (a) out.aoMap = a; }
        const rep = o.repeat || [1, 1];
        for (const k in out) { const t = out[k] = out[k].clone(); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); t.anisotropy = 8; t.needsUpdate = true; }
        return out;
    }

    /* ---------- particles: confetti + sparks (one instanced mesh per burst, auto-removed) ---------- */
    const fx = {
        confetti(st, at, o) {
            const T = st.T; o = o || {}; const n = REDUCED ? 0 : (st.tier === 'low' ? 40 : o.n || 120); if (!n) return;
            const geo = new T.PlaneGeometry(.07, .12), mat = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .5, metalness: .2 });
            const im = new T.InstancedMesh(geo, mat, n); im.frustumCulled = false;
            const cols = (o.colors || ['#ff5d8f', '#ffd166', '#06d6a0', '#4cc9f0', '#b388ff', '#ffffff']).map((c) => new T.Color(c));
            const P = [], m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), s1 = new T.Vector3(1, 1, 1), p = new T.Vector3();
            for (let i = 0; i < n; i++) {
                const a = Math.random() * Math.PI * 2, sp = (o.speed || 4) * (.4 + Math.random() * .8);
                P.push({ x: at.x, y: at.y, z: at.z, vx: Math.cos(a) * sp * .6, vy: (2 + Math.random() * 4) * (o.up || 1), vz: Math.sin(a) * sp * .6, rx: Math.random() * 6, ry: Math.random() * 6, wr: 4 + Math.random() * 8 });
                im.setColorAt(i, cols[i % cols.length]);
            }
            st.scene.add(im); let life = 0;
            const off = st.add((dt) => {
                life += dt;
                for (let i = 0; i < n; i++) {
                    const k = P[i]; k.vy -= 7 * dt; k.vx *= .985; k.vz *= .985; if (k.vy < -2) k.vy = -2 + Math.sin(life * 6 + i) * .3;
                    k.x += k.vx * dt; k.y += k.vy * dt; k.z += k.vz * dt; k.rx += k.wr * dt; k.ry += k.wr * .7 * dt;
                    e.set(k.rx, k.ry, 0); q.setFromEuler(e); p.set(k.x, k.y, k.z); m4.compose(p, q, s1); im.setMatrixAt(i, m4);
                }
                im.instanceMatrix.needsUpdate = true; mat.opacity = Math.max(0, 1 - Math.max(0, life - 2) / 1); mat.transparent = life > 2;
                if (life > 3) { off(); st.scene.remove(im); geo.dispose(); mat.dispose(); im.dispose(); }
            });
        },
        sparks(st, at, color, n) {
            const T = st.T; n = REDUCED ? 0 : (st.tier === 'low' ? 14 : n || 36); if (!n) return;
            const geo = new T.BufferGeometry(), pos = new Float32Array(n * 3), V = [];
            for (let i = 0; i < n; i++) { pos[i * 3] = at.x; pos[i * 3 + 1] = at.y; pos[i * 3 + 2] = at.z; const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, r = Math.sqrt(1 - u * u), s = 2 + Math.random() * 4; V.push(r * Math.cos(a) * s, u * s, r * Math.sin(a) * s); }
            geo.setAttribute('position', new T.BufferAttribute(pos, 3));
            const mat = new T.PointsMaterial({ color: color || 0xffe08a, size: .09, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
            const pts = new T.Points(geo, mat); pts.frustumCulled = false; st.scene.add(pts); let life = 0;
            const off = st.add((dt) => {
                life += dt; for (let i = 0; i < n; i++) { V[i * 3 + 1] -= 6 * dt; pos[i * 3] += V[i * 3] * dt; pos[i * 3 + 1] += V[i * 3 + 1] * dt; pos[i * 3 + 2] += V[i * 3 + 2] * dt; V[i * 3] *= .96; V[i * 3 + 2] *= .96; }
                geo.attributes.position.needsUpdate = true; mat.opacity = Math.max(0, 1 - life / .8);
                if (life > .8) { off(); st.scene.remove(pts); geo.dispose(); mat.dispose(); }
            });
        }
    };

    /* ---------- shared HUD look ---------- */
    const CSS = `
.g3{position:fixed;inset:0;z-index:9000;overflow:hidden;background:#05070d;color:#fff;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.g3 *{box-sizing:border-box}
.g3-layer{position:absolute;inset:0;pointer-events:none}
.g3-layer>*{pointer-events:auto}
.g3-top{position:absolute;left:0;right:0;top:0;display:flex;align-items:center;gap:8px;padding:calc(env(safe-area-inset-top,0px) + 10px) 12px 10px;pointer-events:none}
.g3-top>*{pointer-events:auto}
.g3-pill{display:inline-flex;align-items:center;gap:6px;height:auto;min-height:38px;padding:0 14px;border-radius:999px;background:rgba(14,18,30,.72);border:1px solid rgba(255,255,255,.14);box-shadow:0 6px 20px rgba(0,0,0,.25),inset 0 1px 0 rgba(255,255,255,.12);backdrop-filter:blur(14px) saturate(1.4);-webkit-backdrop-filter:blur(14px) saturate(1.4);font-weight:750;font-size:15px;font-variant-numeric:tabular-nums;white-space:nowrap}
.g3-pill b{font-weight:850}
.g3-sp{flex:1}
.g3-ib{width:42px;height:42px;border-radius:50%;display:grid;place-items:center;border:1px solid rgba(255,255,255,.16);background:rgba(14,18,30,.72);color:#fff;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 6px 20px rgba(0,0,0,.25),inset 0 1px 0 rgba(255,255,255,.12);cursor:pointer;transition-property:transform,background-color;transition-duration:150ms;transition-timing-function:ease-out;position:relative}
.g3-ib::after{content:'';position:absolute;inset:-4px}
.g3-ib:active{transform:scale(.92)}
.g3-ib svg{width:20px;height:20px}
.g3-btn{appearance:none;border:0;min-height:52px;padding:0 26px;border-radius:18px;font:inherit;font-weight:800;font-size:17px;letter-spacing:.2px;color:#0b0f1a;background:linear-gradient(180deg,#fff,#dfe7ff);box-shadow:0 10px 28px rgba(0,0,0,.3),0 2px 0 rgba(255,255,255,.6) inset,0 -3px 0 rgba(0,0,0,.12) inset;cursor:pointer;transition-property:transform,box-shadow,filter;transition-duration:150ms;transition-timing-function:ease-out}
.g3-btn:active{transform:translateY(1px) scale(.96)}
.g3-btn.pri{color:#fff;text-shadow:0 1px 2px rgba(0,0,0,.6);background:linear-gradient(180deg,var(--g3a,#6d7cff),var(--g3b,#4b4fe0));box-shadow:0 12px 30px color-mix(in srgb,var(--g3a,#6d7cff) 45%,transparent),0 1px 0 rgba(255,255,255,.35) inset,0 -3px 0 rgba(0,0,0,.18) inset}
.g3-btn.ghost{color:#fff;background:rgba(255,255,255,.1);box-shadow:inset 0 0 0 1px rgba(255,255,255,.18)}
.g3-btn:focus-visible,.g3-ib:focus-visible,.g3-opt:focus-visible{outline:3px solid #9ad8ff;outline-offset:2px}
.g3-bar{position:relative;height:8px;border-radius:99px;background:rgba(255,255,255,.14);overflow:hidden}
.g3-bar>i{position:absolute;inset:0;transform-origin:left;transform:scaleX(var(--p,0));background:linear-gradient(90deg,var(--g3a,#6d7cff),var(--g3c,#5ef0c3));border-radius:inherit;transition:transform 400ms cubic-bezier(.22,1,.36,1)}
.g3-opts{display:grid;gap:10px}
.g3-opt{appearance:none;border:0;min-height:56px;padding:12px 16px;border-radius:18px;font:inherit;font-size:17px;font-weight:750;color:#fff;text-align:center;background:rgba(18,22,36,.62);box-shadow:inset 0 0 0 1px rgba(255,255,255,.14),0 8px 24px rgba(0,0,0,.25);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);cursor:pointer;transition-property:transform,background-color,box-shadow;transition-duration:160ms;transition-timing-function:ease-out;text-wrap:balance}
.g3-opt:active{transform:scale(.96)}
.g3-opt.ok{background:linear-gradient(180deg,#0f7a55,#0a6344);box-shadow:0 0 0 2px #7dffc9,0 10px 30px rgba(34,197,139,.45);animation:g3ok .5s cubic-bezier(.34,1.56,.64,1)}
.g3-opt.no{background:linear-gradient(180deg,#d2264a,#a81b3a);animation:g3no .42s cubic-bezier(.36,.07,.19,.97)}
@keyframes g3ok{0%{transform:scale(.94)}60%{transform:scale(1.05)}100%{transform:scale(1)}}
@keyframes g3no{10%,90%{transform:translateX(-2px)}20%,80%{transform:translateX(4px)}30%,50%,70%{transform:translateX(-7px)}40%,60%{transform:translateX(7px)}}
.g3-sheet{position:absolute;inset:0;display:grid;place-items:center;padding:20px;background:radial-gradient(120% 80% at 50% 0%,rgba(20,24,40,.35),rgba(3,5,10,.78));backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);opacity:0;transition:opacity 250ms ease-out}
.g3-sheet.on{opacity:1}
.g3-card{width:min(440px,100%);padding:26px 22px 20px;border-radius:30px;text-align:center;background:linear-gradient(180deg,rgba(30,36,58,.86),rgba(14,18,30,.9));border:1px solid rgba(255,255,255,.14);box-shadow:0 30px 80px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.14);transform:translateY(24px) scale(.96);opacity:0;transition:transform 520ms cubic-bezier(.34,1.56,.64,1),opacity 260ms ease-out}
.g3-sheet.on .g3-card{transform:none;opacity:1}
.g3-card h2{margin:6px 0 4px;font-size:28px;font-weight:900;letter-spacing:-.3px;text-wrap:balance}
.g3-card p{margin:0 0 14px;color:rgba(255,255,255,.72);font-size:15px;line-height:1.45;text-wrap:pretty}
.g3-stars{display:flex;justify-content:center;gap:8px;margin:6px 0 12px}
.g3-stars i{width:46px;height:46px;display:block;background:rgba(255,255,255,.14);clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%);transform:scale(.4);opacity:.5;transition:transform 500ms cubic-bezier(.34,1.56,.64,1),opacity 200ms,background-color 200ms}
.g3-stars i.on{background:linear-gradient(180deg,#ffe27a,#ffb01f);transform:scale(1);opacity:1;filter:drop-shadow(0 4px 12px rgba(255,190,40,.55))}
.g3-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:4px 0 18px}
.g3-stats div{padding:10px 6px;border-radius:16px;background:rgba(255,255,255,.06);box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)}
.g3-stats b{display:block;font-size:22px;font-weight:900;font-variant-numeric:tabular-nums}
.g3-stats span{font-size:12px;color:rgba(255,255,255,.6)}
.g3-row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
.g3-count{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none;font-size:min(34vw,220px);font-weight:900;color:#fff;text-shadow:0 12px 50px rgba(0,0,0,.5)}
.g3-count i{font-style:normal;animation:g3c .8s cubic-bezier(.22,1,.36,1) forwards}
@keyframes g3c{0%{transform:scale(1.8);opacity:0}25%{opacity:1}70%{transform:scale(1);opacity:1}100%{transform:scale(.7);opacity:0}}
.g3-toast{position:absolute;left:50%;top:calc(env(safe-area-inset-top,0px) + 64px);transform:translate(-50%,-10px);padding:10px 18px;border-radius:999px;font-weight:800;font-size:16px;background:rgba(14,18,30,.75);border:1px solid rgba(255,255,255,.16);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);opacity:0;transition:opacity 180ms ease-out,transform 380ms cubic-bezier(.34,1.56,.64,1);pointer-events:none;width:max-content;max-width:calc(100% - 24px);text-align:center;z-index:5}
.g3-toast.on{opacity:1;transform:translate(-50%,0)}
.g3-float{position:absolute;pointer-events:none;font-weight:900;font-size:22px;color:#fff;text-shadow:0 3px 12px rgba(0,0,0,.5);animation:g3f 900ms cubic-bezier(.22,1,.36,1) forwards;font-variant-numeric:tabular-nums}
@keyframes g3f{0%{transform:translate(-50%,0) scale(.6);opacity:0}20%{transform:translate(-50%,-14px) scale(1.15);opacity:1}100%{transform:translate(-50%,-70px) scale(1);opacity:0}}
.g3-load{position:absolute;inset:0;display:grid;place-items:center;transition:opacity 300ms}
.g3-load i{width:46px;height:46px;border-radius:50%;border:4px solid rgba(255,255,255,.15);border-top-color:#fff;animation:g3s .8s linear infinite}
@keyframes g3s{to{transform:rotate(360deg)}}
.g3-opt.ok::after{content:' ✓'}.g3-opt.no::after{content:' ✕'}
@media (prefers-reduced-motion:reduce){.g3 *{animation-duration:1ms!important;animation-iteration-count:1!important}.g3-card{transition:opacity 150ms}.g3-opt.no{animation:none}.g3-opt.ok{animation:none}.g3 *{scroll-behavior:auto!important}}
`;
    function css() { if (D.getElementById('g3-css')) return; const s = D.createElement('style'); s.id = 'g3-css'; s.textContent = CSS; D.head.appendChild(s); }
    const ICON = {
        close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
        pause: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg>',
        sound: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/></svg>',
        mute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/></svg>',
        replay: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 109-9 9.7 9.7 0 00-6.7 2.8L3 8"/><path d="M3 3v5h5"/></svg>',
        heart: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.3 3.2 4.5 6.9 4.5c2 0 3.6 1.1 5.1 3 1.5-1.9 3.1-3 5.1-3 3.7 0 6 3.8 4.5 7.3C19.5 16.4 12 21 12 21z"/></svg>',
        star: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 21l1.6-7L2 9.2l7.1-.6z"/></svg>'
    };
    const el = (tag, cls, html) => { const e = D.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const ui = {
        css, ICON, el, esc,
        /* full-screen game root with optional accent colors */
        root(id, o) {
            css(); o = o || {}; let r = D.getElementById(id); if (r) r.remove();
            r = el('div', 'g3'); r.id = id; if (o.a) r.style.setProperty('--g3a', o.a); if (o.b) r.style.setProperty('--g3b', o.b); if (o.c) r.style.setProperty('--g3c', o.c);
            if (o.bg) r.style.background = o.bg;
            r.setAttribute('role', 'region'); if (o.label) r.setAttribute('aria-label', o.label);
            D.body.appendChild(r); return r;
        },
        /* top bar: close, pills, sound toggle; returns {bar, pills:{}, onClose} */
        topbar(root, pills, onClose, o) {
            o = o || {}; const bar = el('div', 'g3-top'); const P = {};
            const x = el('button', 'g3-ib', ICON.close); x.setAttribute('aria-label', 'Close'); x.onclick = () => { sfx.tap(); onClose && onClose(); }; bar.appendChild(x);
            (pills || []).forEach((p) => { const e = el('div', 'g3-pill', (p.icon || '') + '<b>' + esc(p.v != null ? p.v : '') + '</b>' + (p.label ? '<span>' + esc(p.label) + '</span>' : '')); if (p.live) e.setAttribute('aria-live', 'polite'); bar.appendChild(e); P[p.k] = { el: e, set(v) { const b = e.querySelector('b'); if (b.textContent !== String(v)) { b.textContent = v; if (!REDUCED) e.animate([{ transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 260, easing: M.e.bounce }); } } }; });
            bar.appendChild(el('div', 'g3-sp'));
            if (o.extra) o.extra.forEach((b) => bar.appendChild(b));
            const snd = el('button', 'g3-ib', sfx.muted ? ICON.mute : ICON.sound); snd.setAttribute('aria-label', 'Sound'); snd.setAttribute('aria-pressed', String(!sfx.muted)); snd.onclick = () => { const m = sfx.mute(); snd.innerHTML = m ? ICON.mute : ICON.sound; snd.setAttribute('aria-pressed', String(!m)); if (!m) sfx.tap(); }; bar.appendChild(snd);
            root.appendChild(bar); return { bar, pills: P };
        },
        toast(root, msg, ms) {
            let t = root.querySelector('.g3-toast'); if (!t) { t = el('div', 'g3-toast'); t.setAttribute('role', 'status'); root.appendChild(t); }
            t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), ms || 1400);
        },
        float(root, x, y, text, color) { const f = el('div', 'g3-float'); f.textContent = text; f.style.left = x + 'px'; f.style.top = y + 'px'; if (color) f.style.color = color; root.appendChild(f); setTimeout(() => f.remove(), 950); },
        onHide(fn) { const h = () => { if (D.hidden) fn(); }; D.addEventListener('visibilitychange', h); return () => D.removeEventListener('visibilitychange', h); },
        async countdown(root, n) {
            const c = el('div', 'g3-count'); c.setAttribute('role', 'status'); root.appendChild(c);
            for (let i = n || 3; i > 0; i--) { c.innerHTML = '<i>' + i + '</i>'; sfx.tick(); await wait(REDUCED ? 250 : 700); }
            c.innerHTML = '<i>Go!</i>'; sfx.ok(); await wait(REDUCED ? 200 : 500); c.remove();
        },
        loading(root) { const l = el('div', 'g3-load', '<i></i>'); root.appendChild(l); return () => { l.style.opacity = '0'; setTimeout(() => l.remove(), 320); }; },
        /* result sheet: {title, text, stars(0-3), stats:[[v,label]...], buttons:[{t, pri, on}]} */
        result(root, o) {
            const s = el('div', 'g3-sheet'), c = el('div', 'g3-card');
            c.setAttribute('role', 'dialog'); c.setAttribute('aria-modal', 'true');
            let h = '';
            if (o.stars != null) h += '<div class="g3-stars">' + [0, 1, 2].map(() => '<i></i>').join('') + '</div>';
            h += '<h2>' + esc(o.title || '') + '</h2>' + (o.text ? '<p>' + esc(o.text) + '</p>' : '');
            if (o.stats) h += '<div class="g3-stats">' + o.stats.map((x) => '<div><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span></div>').join('') + '</div>';
            c.innerHTML = h; const prev = D.activeElement; c.setAttribute('aria-label', o.title || 'Result'); const stE = c.querySelector('.g3-stars'); if (stE) { stE.setAttribute('role', 'img'); stE.setAttribute('aria-label', (o.stars || 0) + ' of 3 stars'); } const row = el('div', 'g3-row');
            s.addEventListener('keydown', (e) => { if (e.key !== 'Tab') return; const b = [...row.querySelectorAll('button')]; if (!b.length) return; e.preventDefault(); const i = b.indexOf(D.activeElement); b[(i + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus(); });
            (o.buttons || []).forEach((b) => { const e = el('button', 'g3-btn' + (b.pri ? ' pri' : b.ghost ? ' ghost' : ''), esc(b.t)); e.onclick = () => { sfx.tap(); close(); b.on && b.on(); }; row.appendChild(e); });
            c.appendChild(row); s.appendChild(c); root.appendChild(s);
            function close() { s.classList.remove('on'); setTimeout(() => s.remove(), 260); try { if (prev && prev.isConnected) prev.focus({ preventScroll: true }); } catch (e) { } }
            requestAnimationFrame(() => requestAnimationFrame(() => {
                s.classList.add('on'); const f = row.querySelector('button'); if (f) setTimeout(() => f.focus({ preventScroll: true }), 300);
                if (o.stars != null) c.querySelectorAll('.g3-stars i').forEach((st, i) => { if (i < o.stars) setTimeout(() => { st.classList.add('on'); sfx.coin(); buzz(12); }, 380 + i * 260); });
            }));
            return { close, el: s };
        }
    };

    W.G3 = { load, glOk, tier, M, ease, spring, tween, wait, sfx, buzz, stage, H, fx, ui, env, pbr, REDUCED };
})();
