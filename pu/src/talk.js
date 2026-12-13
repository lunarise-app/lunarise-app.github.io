/* Parallel Universe: talking to people. Each character has an AI persona, its own voice and accent (OpenAI TTS with
   accent instructions), lips that follow the audio, a face that reacts, and a check-in task with real steps.
   Speech goes in through the microphone (OpenAI transcription) or the keyboard. Without AI the scene still plays
   from a written script with answer choices, so the lesson never gets stuck. */
import { Vector3 } from 'three';

const G = () => (typeof window !== 'undefined' ? window : {});
const hasAI = () => { try { return typeof lrAIFetch === 'function' && typeof aiReady === 'function' && aiReady(); } catch (e) { return false; } };
const key = () => { try { return typeof aiKey === 'function' ? aiKey() : ''; } catch (e) { return ''; } };
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const userName = () => { try { return (typeof state !== 'undefined' && state.user && state.user.name) || 'Passenger'; } catch (e) { return 'Passenger'; } };
const userLevel = () => { try { const l = typeof state !== 'undefined' && state.user && (state.user.level || state.user.cefr); return /^[ABC][12]$/.test(l) ? l : 'B1'; } catch (e) { return 'B1'; } };

/* ---------- voices ---------- */
export const VOICES = {
    brooks: { voice: 'onyx', fb: 'onyx', ins: 'You are Daniel Brooks, a 41-year-old airport security officer from Chicago. Speak with a natural American (Midwest) accent: calm, relaxed, friendly and confident, a little dry humour, efficient like someone who says this all day. Natural pace, never robotic.' },
    kapoor: { voice: 'ash', fb: 'echo', ins: 'You are Raj Kapoor, a 45-year-old border officer who grew up in Delhi. Speak clear Indian English with a natural Indian accent: polite, formal and calm, measured pace, a little serious, warm at the end. Never robotic.' },
    emily: { voice: 'sage', fb: 'nova', ins: 'You are Emily, a 29-year-old airline check-in agent from London. Speak with a clear, natural British (London, RP) accent. Friendly, warm and professional, a real person at work: relaxed natural pace, light smile in the voice, small natural pauses. Never robotic.' },
    luna: { voice: 'shimmer', fb: 'shimmer', ins: 'You are Luna, a warm, calm young woman guiding a learner through an airport game. Soft, clear and encouraging, natural pace, friendly smile in the voice.' }
};
let AC = null;
export function audio() { if (!AC) { const C = G().AudioContext || G().webkitAudioContext; if (C) AC = new C(); } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
const ttsCache = new Map();
async function tts(who, text) {
    const V = VOICES[who] || VOICES.emily, ck = who + '|' + text;
    if (ttsCache.has(ck)) return ttsCache.get(ck);
    if (!hasAI()) return null;
    for (const [model, voice] of [['gpt-4o-mini-tts', V.voice], ['tts-1', V.fb]]) {
        try {
            const body = { model, voice, input: text, response_format: 'mp3' }; if (model === 'gpt-4o-mini-tts') body.instructions = V.ins; else body.speed = .98;
            const r = await lrAIFetch('https://api.openai.com/v1/audio/speech', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key() }, body: JSON.stringify(body) });
            if (r.ok) { const b = await r.arrayBuffer(); if (b.byteLength > 400) { ttsCache.set(ck, b); return b; } } else if (r.status === 401 || r.status === 429) break;
        } catch (e) { }
    }
    return null;
}
/* ---------- small sounds: the e-gate beep, the detector chime, the camera ---------- */
export function sfx(kind) {
    const ac = audio(); if (!ac) return; const t = ac.currentTime + .02, o = ac.createGain(); o.connect(ac.destination);
    const tone = (f, a, b, v, type) => { const s = ac.createOscillator(), g = ac.createGain(); s.type = type || 'sine'; s.frequency.value = f; g.gain.setValueAtTime(0, t + a); g.gain.linearRampToValueAtTime(v, t + a + .01); g.gain.exponentialRampToValueAtTime(.0001, t + b); s.connect(g); g.connect(o); s.start(t + a); s.stop(t + b + .05); };
    if (kind === 'beep') { tone(1320, 0, .12, .18, 'square'); tone(1320, .16, .3, .18, 'square'); }
    else if (kind === 'chime') { tone(880, 0, .5, .2); tone(1320, .18, .9, .18); }
    else if (kind === 'click') { const n = ac.createBufferSource(), b = ac.createBuffer(1, ac.sampleRate * .08, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3); n.buffer = b; const g = ac.createGain(); g.gain.value = .35; n.connect(g); g.connect(o); n.start(t); }
    else if (kind === 'stamp') { tone(110, 0, .25, .5, 'triangle'); tone(70, 0, .3, .4); }
}
/* one speaker for the whole game, so two people never talk over each other */
export class Voice {
    async speak(who, text, P, o) {
        o = o || {}; this.stop(); const my = this.n = (this.n || 0) + 1;
        const ac = audio(); let buf = null;
        try { const b = await tts(who, text); if (b && ac) buf = await ac.decodeAudioData(b.slice(0)); } catch (e) { buf = null; }
        if (my !== this.n) return;
        if (!buf) { /* no voice: animate the mouth from the text so it still looks alive, and give time to read */
            if (o.silent) return;
            const dur = Math.max(1.4, text.split(/\s+/).length * .33); const n = Math.ceil(dur * 60), rms = new Float32Array(n), zcr = new Float32Array(n);
            for (let i = 0; i < n; i++) { const t = i / 60; rms[i] = Math.max(0, Math.sin(t * 9.5) * .5 + Math.sin(t * 3.1) * .3) * (i < n - 12 ? 1 : 0); zcr[i] = .08; }
            const t0 = performance.now(); P && P.say({ rms, zcr, n, dur }, () => (performance.now() - t0) / 1000);
            await new Promise(r => { this._end = r; this._to = setTimeout(r, dur * 1000); }); P && P.hush(); return;
        }
        const env = envelope(buf), src = ac.createBufferSource(); src.buffer = buf; src.connect(ac.destination);
        const t0 = ac.currentTime + .05; src.start(t0); this.src = src; this.P = P;
        P && P.say(env, () => ac.currentTime - t0);
        await new Promise(r => { this._end = r; src.onended = r; });
        P && P.hush(); if (this.src === src) this.src = null;
    }
    get playing() { return !!this.src; }
    stop() { try { this.src && this.src.stop(); } catch (e) { } this.src = null; this.P && this.P.hush && this.P.hush(); clearTimeout(this._to); const e = this._end; this._end = null; e && e(); }
}
const esc2 = esc;
export { esc2 as esc };
export function card(hud, html, onBtn) {
    const c = document.createElement('div'); c.className = 'pu-card'; c.innerHTML = `<div>${html}</div>`;
    c.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (!b && e.target !== c) return; c.remove(); if (b && b.dataset.x !== 'close' && onBtn) onBtn(b.dataset.x); });
    hud.appendChild(c); return c;
}
export function passHTML(seat) {
    return `<div style="background:linear-gradient(135deg,#13233f,#24427a);color:#fff;padding:16px 18px;border-radius:22px 22px 0 0;display:flex;align-items:center;gap:10px"><b style="font:800 18px system-ui;color:#ffd21f">✈ LUNA AIR</b><span style="margin-left:auto;font:700 11px system-ui;letter-spacing:1px;opacity:.8">BOARDING PASS</span></div>
<div class="pu-bp"><div style="grid-column:1/4"><small>Passenger</small><b>${esc(userName().toUpperCase())}</b></div>
<div><small>From</small><b>LRA</b></div><div><small>To</small><b>LHR</b></div><div><small>Flight</small><b>LA 214</b></div>
<div><small>Gate</small><b>B12</b></div><div><small>Boarding</small><b>13:55</b></div><div><small>Seat</small><b>${esc(seat)}</b></div>
<div><small>Departs</small><b>14:35</b></div><div><small>Gate closes</small><b>14:15</b></div><div><small>Booking</small><b>LR7Q2K</b></div></div>
<div style="margin:0 18px 12px;height:46px;background:repeating-linear-gradient(90deg,#13233f 0 2px,#fff 2px 4px,#13233f 4px 7px,#fff 7px 9px);border-radius:4px;opacity:.85"></div>`;
}
export function stampHTML() {
    const d = new Date(); const ds = String(d.getDate()).padStart(2, '0') + ' ' + ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][d.getMonth()] + ' ' + d.getFullYear();
    return `<div style="padding:20px 18px 8px;background:#f3efe2;border-radius:22px 22px 0 0;position:relative;min-height:150px"><div style="font:700 11px system-ui;letter-spacing:1.4px;color:#7a6f55;text-transform:uppercase">Passport · Visas</div>
<div style="position:absolute;left:50%;top:58%;transform:translate(-50%,-50%) rotate(-9deg);border:4px solid #1d4fa8;color:#1d4fa8;border-radius:14px;padding:8px 16px;text-align:center;opacity:.88;font:900 15px/1.25 'Courier New',monospace">LUNARISE · LRA<br><span style="font-size:22px">✈ DEPARTED</span><br>${ds} · 2</div></div>`;
}
/* mouth envelope from the decoded audio: loudness and zero-crossing rate at 60 frames a second */
export function envelope(buf) {
    const d = buf.getChannelData(0), sr = buf.sampleRate, hop = Math.floor(sr / 60), n = Math.floor(d.length / hop), rms = new Float32Array(n), zcr = new Float32Array(n);
    let mx = 1e-4;
    for (let i = 0; i < n; i++) { let s = 0, z = 0; for (let j = i * hop, e = j + hop; j < e; j++) { s += d[j] * d[j]; if (j && (d[j] > 0) !== (d[j - 1] > 0)) z++; } rms[i] = Math.sqrt(s / hop); zcr[i] = z / hop; if (rms[i] > mx) mx = rms[i]; }
    for (let i = 0; i < n; i++) rms[i] = Math.min(1, Math.pow(rms[i] / (mx * .8), .8));
    return { rms, zcr, n, dur: buf.duration };
}

export class Talk {
    constructor(game, scene) {
        this.g = game; this.sc = scene; this.log = []; this.step = 0; this.done = {};
        this.speakSec = 0; this.words = 0; this.fixes = []; this.css();
    }
    css() {
        if (document.getElementById('pu-talk-css')) return;
        const s = document.createElement('style'); s.id = 'pu-talk-css';
        s.textContent = `.pu-tk{position:absolute;left:0;right:0;bottom:0;padding:12px max(12px,env(safe-area-inset-right)) max(14px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));pointer-events:none;display:flex;flex-direction:column;gap:8px;align-items:center;font-family:"Plus Jakarta Sans",system-ui,sans-serif}
.pu-tk>*{pointer-events:auto;width:min(640px,100%)}
.pu-sub{background:rgba(9,16,32,.82);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,.13);border-radius:18px;padding:12px 16px;color:#fff;box-shadow:0 10px 30px rgba(0,0,0,.3)}
.pu-who{font:800 11px/1 system-ui;letter-spacing:1.2px;text-transform:uppercase;color:#ffd21f;margin-bottom:6px;display:flex;align-items:center;gap:8px}
.pu-who button{margin-left:auto;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);color:#fff;border-radius:999px;font:700 11px/1 system-ui;padding:5px 9px;cursor:pointer}
.pu-en{font:700 17px/1.4 "Plus Jakarta Sans",system-ui}.pu-uz{font:500 13px/1.4 system-ui;color:rgba(255,255,255,.68);margin-top:5px;display:none}.pu-sub.tr .pu-uz{display:block}
.pu-me{align-self:center;background:rgba(255,210,31,.14);border:1px solid rgba(255,210,31,.35);color:#fff;border-radius:16px;padding:9px 14px;font:600 14px/1.4 system-ui}
.pu-me .fx{display:block;margin-top:5px;font:600 12px/1.4 system-ui;color:#ffe48a}
.pu-chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
.pu-chip{border:0;border-radius:999px;padding:10px 14px;font:700 14px/1.2 system-ui;background:#fff;color:#13233f;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.2)}
.pu-chip.act{background:linear-gradient(135deg,#ffd21f,#ffb300)}
.pu-bar{display:flex;align-items:center;justify-content:center;gap:16px}
.pu-rb{width:50px;height:50px;border-radius:50%;border:1px solid rgba(255,255,255,.22);background:rgba(9,16,32,.78);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer}
.pu-mic{width:76px;height:76px;border-radius:50%;border:0;background:linear-gradient(135deg,#ffd21f,#ff9f1a);display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 10px 30px rgba(255,170,0,.45);position:relative;transition:transform .15s}
.pu-mic:disabled{filter:grayscale(.8);opacity:.55}
.pu-mic.rec{background:linear-gradient(135deg,#ff5b5b,#e11d48);box-shadow:0 0 0 calc(var(--lv,0)*26px) rgba(255,80,80,.25),0 10px 30px rgba(225,29,72,.45)}
.pu-mic.busy::after{content:"";position:absolute;inset:-6px;border-radius:50%;border:3px solid rgba(255,255,255,.2);border-top-color:#fff;animation:puSpin 1s linear infinite}
@keyframes puSpin{to{transform:rotate(360deg)}}
.pu-type{display:none;gap:8px}.pu-type.on{display:flex}.pu-type input{flex:1;min-width:0;border-radius:14px;border:1px solid rgba(255,255,255,.25);background:rgba(9,16,32,.85);color:#fff;padding:12px 14px;font:600 15px system-ui;outline:none}
.pu-type button{border:0;border-radius:14px;padding:0 16px;background:#ffd21f;color:#13233f;font:800 14px system-ui;cursor:pointer}
.pu-st{font:600 12px/1 system-ui;color:rgba(255,255,255,.75);text-align:center;min-height:14px}
.pu-card{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(4,8,18,.55);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);pointer-events:auto;z-index:5;padding:16px}
.pu-card>div{width:min(460px,100%);max-height:88vh;overflow:auto;background:#fff;color:#13233f;border-radius:22px;box-shadow:0 30px 80px rgba(0,0,0,.45);font-family:"Plus Jakarta Sans",system-ui,sans-serif}
.pu-bp{display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px 14px;padding:16px 18px}.pu-bp small{display:block;font:700 10px/1 system-ui;letter-spacing:1px;color:#6b7a90;text-transform:uppercase;margin-bottom:4px}.pu-bp b{font:800 18px/1.1 "Plus Jakarta Sans",system-ui}
.pu-btn{display:block;width:calc(100% - 36px);margin:4px 18px 18px;border:0;border-radius:14px;padding:14px;background:#13233f;color:#fff;font:800 15px system-ui;cursor:pointer}
.pu-scale{position:absolute;left:50%;top:16%;transform:translateX(-50%);background:#0b1426;border:2px solid #2b3d5c;border-radius:12px;padding:8px 16px;font:800 30px/1 "Courier New",monospace;color:#3ddc84;pointer-events:none;box-shadow:0 10px 30px rgba(0,0,0,.4)}
.pu-scale.over{color:#ff5b5b}`;
        document.head.appendChild(s);
    }
    get agent() { return this.g.npc[this.sc.npc]; }
    speak(who, text, P) { return this.g.voice.speak(who, text, P); }
    stopAudio() { this.g.voice.stop(); }
    /* ---------- the conversation panel ---------- */
    async open() {
        const g = this.g, A = this.agent, P = g.player, sp = this.sc.spot(g);
        if (g.inTalk || !A) return;
        g.inTalk = true; g.talkBtn.style.display = 'none'; g.hint.style.display = 'none'; g.obj.style.display = 'none';
        /* stand at the talk spot facing the person; the camera frames both of you */
        P.pos.set(sp[0], 0, sp[1]); P.dir = null; P.spd = 0; P.face(A.pos.x - sp[0], A.pos.z - sp[1]);
        this.frame(true);
        const root = this.root = document.createElement('div'); root.className = 'pu-tk';
        root.innerHTML = `<div class="pu-sub" id="pu-sub"><div class="pu-who">${esc(this.sc.title)} <button type="button" data-a="tr">UZ</button><button type="button" data-a="rep" aria-label="Repeat">↻</button></div><div class="pu-en"></div><div class="pu-uz"></div></div>
<div class="pu-me" id="pu-me" style="display:none"></div>
<div class="pu-chips" id="pu-chips"></div>
<div class="pu-st" id="pu-st"></div>
<div class="pu-type" id="pu-type"><input type="text" placeholder="Type your answer in English…" enterkeyhint="send" autocomplete="off"><button type="button" data-a="send">Send</button></div>
<div class="pu-bar"><button class="pu-rb" type="button" data-a="hint" aria-label="Hint"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ffd21f" stroke-width="2"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg></button>
<button class="pu-mic" type="button" data-a="mic" aria-label="Speak"><svg width="30" height="30" viewBox="0 0 24 24" fill="#13233f"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0" stroke="#13233f" stroke-width="2" fill="none"/><path d="M12 18v4" stroke="#13233f" stroke-width="2"/></svg></button>
<button class="pu-rb" type="button" data-a="kb" aria-label="Keyboard"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/></svg></button></div>`;
        g.hud.appendChild(root);
        this.$ = s => root.querySelector(s);
        root.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; this.act(b.dataset.a, b); });
        this.$('#pu-type input').addEventListener('keydown', e => { if (e.key === 'Enter') this.act('send'); });
        this.ai = hasAI();
        this.step = 1; await this.line(this.sc.steps[1]);
    }
    /* a two-shot from beside the player: a bit toward the person and to the side that is free */
    frame(now) {
        const g = this.g, A = this.agent, P = g.player, c = this.sc.cam || {};
        let dx = A.pos.x - P.pos.x, dz = A.pos.z - P.pos.z; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
        const f = c.fwd == null ? .9 : c.fwd, s = c.side == null ? 1 : c.side;
        const pick = sg => ({ x: P.pos.x + dx * f - dz * s * sg, z: P.pos.z + dz * f + dx * s * sg });
        if (this.sideSign == null) { const a = pick(1), b = pick(-1); this.sideSign = g.blocked(a.x, a.z) && !g.blocked(b.x, b.z) ? -1 : 1; }
        const p = pick(this.sideSign), h = A.P.height || 1.75;
        const pos = { x: p.x, y: 1.7, z: p.z }, look = { x: A.pos.x + dz * .15 * this.sideSign, y: h * .9 + (c.look == null ? -.42 : c.look), z: A.pos.z - dx * .15 * this.sideSign };
        if (!g.talkCam) g.talkCam = { pos: new Vector3(), look: new Vector3() };
        g.talkCam.pos.set(pos.x, pos.y, pos.z); g.talkCam.look.set(look.x, look.y, look.z);
        A.P.lookAt = g.headPos; A.face(P.pos.x - A.pos.x, P.pos.z - A.pos.z);
    }
    act(a, b) {
        if (a === 'tr') { this.$('#pu-sub').classList.toggle('tr'); return; }
        if (a === 'rep') { if (this.last && !this.busy) this.speak(this.sc.who, this.last.say, this.agent.P); return; }
        if (a === 'hint') { this.showHint(); return; }
        if (a === 'kb') { const t = this.$('#pu-type'); t.classList.toggle('on'); if (t.classList.contains('on')) t.querySelector('input').focus(); return; }
        if (a === 'send') { const i = this.$('#pu-type input'), v = i.value.trim(); if (!v) return; i.value = ''; this.answer(v); return; }
        if (a === 'mic') { this.mic(); return; }
        if (a === 'say') { this.answer(b.dataset.t); return; }
        if (a === 'item') { this.item(b.dataset.t); return; }
    }
    showHint() {
        const h = this.last || {}; if (!h.hint) return;
        this.status(`💡 <b style="color:#ffd21f">${esc(h.hint)}</b> <span style="opacity:.75">— ${esc(h.hint_uz || '')}</span>`);
    }
    status(html) { const s = this.$ && this.$('#pu-st'); if (s) s.innerHTML = html || ''; }
    /* the person says a line: subtitles, face, voice, then the chips for this moment */
    async line(L) {
        if (!this.root) return;
        this.last = L; this.busy = true; this.renderChips(); const A = this.agent;
        this.$('.pu-en').textContent = L.say; this.$('.pu-uz').textContent = L.uz || ''; this.status('');
        A.P.setExpr(L.expr || 'polite'); A.P.gesture = .35;
        this.log.push({ who: 'npc', text: L.say });
        this.micBtn(false);
        await this.speak(this.sc.who, L.say, A.P);
        if (!this.root) return;
        A.P.gesture = 0; A.P.setExpr('listen');
        if (L.need === this.sc.endNeed && !this.finished) this.finish();
        this.busy = false; this.micBtn(!this.finished); this.renderChips();
    }
    micBtn(on) { const m = this.$('.pu-mic'); if (m) m.disabled = !on; }
    chipsFor(need) { const it = this.sc.items || {}; return ((this.sc.groups || {})[need] || [need]).filter(k => it[k]); }
    pending(need) { const ks = this.chipsFor(need); return ks.length && !ks.some(k => this.done[k]); }
    renderChips() {
        const c = this.$('#pu-chips'); if (!c) return; const L = this.last || {};
        if (this.busy || this.finished) { c.innerHTML = ''; return; }
        let h = '';
        if (L.need && this.pending(L.need)) h += this.chipsFor(L.need).map(k => `<button class="pu-chip act" data-a="item" data-t="${k}">${esc(this.sc.items[k].label)}</button>`).join('');
        /* without AI, offer ready answers so the scene can go on */
        else if (!this.ai && L.choices) h += L.choices.map(t => `<button class="pu-chip" data-a="say" data-t="${esc(t)}">${esc(t)}</button>`).join('');
        c.innerHTML = h;
    }
    async item(k) {
        const it = this.sc.items[k]; if (!it || this.busy || this.done[k]) return;
        this.done[k] = true;
        if (it.fx) try { it.fx(this); } catch (e) { console.warn(e); }
        if (it.wait) { this.busy = true; this.renderChips(); this.micBtn(false); await new Promise(r => setTimeout(r, it.wait * 1000)); this.busy = false; if (!this.root) return; }
        return this.answer(it.text, it.note);
    }
    scale(kg) {
        let s = this.g.hud.querySelector('.pu-scale'); if (!s) { s = document.createElement('div'); s.className = 'pu-scale'; this.g.hud.appendChild(s); }
        s.textContent = '⚖ ' + kg.toFixed(1) + ' kg'; s.classList.toggle('over', kg > 23);
    }
    /* the learner's turn: text from the microphone, the keyboard, a choice or an action */
    async answer(text, note) {
        if (this.busy || !this.root) return; this.busy = true; this.renderChips(); this.micBtn(false);
        const shown = text.replace(/^\[[^\]]+\]\s*/, ''), me = this.$('#pu-me');
        me.style.display = 'block'; me.innerHTML = shown ? esc(shown) : `<i style="opacity:.8">${esc(note || text)}</i>`;
        this.log.push({ who: 'me', text });
        if (shown) this.words += shown.split(/\s+/).filter(Boolean).length;
        this.status(`<span style="opacity:.8">${esc(this.sc.name)} is listening…</span>`);
        this.$('.pu-mic').classList.add('busy');
        let L = null;
        if (this.ai) L = await this.askAI();
        if (!this.root) return;
        this.$('.pu-mic').classList.remove('busy');
        if (!L) L = this.scripted(text);
        if (L.fix && L.fix.wrong && L.fix.right) { this.fixes.push(L.fix); me.innerHTML += `<span class="fx">✎ ${esc(L.fix.right)}${L.fix.uz ? ' — ' + esc(L.fix.uz) : ''}</span>`; }
        this.sc.onReply && this.sc.onReply(this, L);
        this.step = Math.max(this.step, L.step || this.step);
        /* the AI may forget the last item; once its reply is on the final step, the scene ends */
        if (this.step >= this.sc.steps.length - 1 && !L.need) L.need = this.sc.endNeed;
        this.busy = false;
        await this.line(L);
    }
    /* without AI: the script decides the next line from where we are and what the learner did */
    scripted(text) {
        const S = this.sc.steps, cur = S[this.step];
        if (cur && cur.need && this.pending(cur.need)) return Object.assign({ step: this.step }, cur, cur.remind || {});
        const n = Math.min(S.length - 1, this.step + 1); this.step = n;
        let L = Object.assign({ step: n }, S[n]);
        if (this.sc.alt) L = this.sc.alt(this, L, text) || L;
        return L;
    }
    async askAI() {
        const sys = this.sc.sys(userLevel(), userName()).replace('%SEAT%', this.g.seat);
        const msgs = [{ role: 'system', content: sys }];
        for (const m of this.log.slice(-16)) msgs.push(m.who === 'npc' ? { role: 'assistant', content: JSON.stringify({ say: m.text }) } : { role: 'user', content: m.text });
        msgs.push({ role: 'system', content: this.sc.now(this) });
        for (const model of ['gpt-4o-mini', 'gpt-4o']) {
            const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 20000);
            try {
                const r = await lrAIFetch('https://api.openai.com/v1/chat/completions', { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key() }, body: JSON.stringify({ model, temperature: .7, max_tokens: 420, response_format: { type: 'json_object' }, messages: msgs }) });
                if (!r.ok) { if (r.status === 429 || r.status === 401) break; continue; }
                const j = await r.json(), tx = String((((j.choices || [])[0] || {}).message || {}).content || ''), m = tx.match(/\{[\s\S]*\}/);
                if (m) {
                    const v = JSON.parse(m[0]);
                    if (v && v.say) {
                        v.step = Math.min(this.sc.steps.length, +v.step || this.step); if (!v.need || v.need === 'none') v.need = null;
                        /* an item the learner already gave is not asked for again */
                        if (v.need && v.need !== this.sc.endNeed && !this.chipsFor(v.need).length) v.need = null;
                        return v;
                    }
                }
            } catch (e) { } finally { clearTimeout(to); }
        }
        this.ai = false; this.status('AI hozir javob bermadi — tayyor javoblardan tanlang');
        return null;
    }
    /* ---------- microphone ---------- */
    async mic() {
        if (this.rec) { this.rec.stop(); return; }
        if (this.busy) return;
        this.stopAudio();
        let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); } catch (e) { this.status("Mikrofonga ruxsat berilmadi — yozib javob bering ⌨"); this.$('#pu-type').classList.add('on'); return; }
        const mt = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].find(t => G().MediaRecorder && MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || '';
        const rec = this.rec = new MediaRecorder(stream, mt ? { mimeType: mt } : undefined), chunks = [], btn = this.$('.pu-mic');
        btn.classList.add('rec'); this.status('🎙 Gapiring… tugatgach yana bosing');
        const ac = audio(), an = ac.createAnalyser(); an.fftSize = 512; const srcN = ac.createMediaStreamSource(stream); srcN.connect(an);
        const buf = new Float32Array(an.fftSize); let heard = 0, quiet = 0; const t0 = performance.now();
        const vu = setInterval(() => {
            an.getFloatTimeDomainData(buf); let s = 0; for (const v of buf) s += v * v; const lv = Math.min(1, Math.sqrt(s / buf.length) * 9);
            btn.style.setProperty('--lv', lv.toFixed(2));
            if (lv > .12) { heard += .05; quiet = 0; } else quiet += .05;
            const el = (performance.now() - t0) / 1000;
            if ((heard > .5 && quiet > 1.5) || el > 25) rec.state === 'recording' && rec.stop();
        }, 50);
        rec.ondataavailable = e => e.data.size && chunks.push(e.data);
        rec.onstop = async () => {
            clearInterval(vu); stream.getTracks().forEach(t => t.stop()); try { srcN.disconnect(); } catch (e) { }
            btn.classList.remove('rec'); btn.style.removeProperty('--lv'); this.rec = null;
            if (!this.root) return;
            const secs = (performance.now() - t0) / 1000;
            if (heard < .3) { this.status("Ovoz eshitilmadi — qaytadan urinib ko'ring"); return; }
            this.speakSec += Math.max(0, secs - quiet);
            const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
            this.status('…'); btn.classList.add('busy');
            const text = await this.transcribe(blob);
            btn.classList.remove('busy');
            if (!text) { this.status("Tushunilmadi — qayta gapiring yoki yozing ⌨"); return; }
            this.answer(text);
        };
        rec.start();
    }
    async transcribe(blob) {
        if (!hasAI()) return '';
        const ext = /mp4/.test(blob.type) ? 'mp4' : 'webm';
        for (const model of ['gpt-4o-mini-transcribe', 'whisper-1']) {
            try {
                const fd = new FormData(); fd.append('file', blob, 'answer.' + ext); fd.append('model', model); fd.append('language', 'en'); fd.append('response_format', 'json');
                fd.append('prompt', this.sc.stt);
                const r = await lrAIFetch('https://api.openai.com/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: 'Bearer ' + key() }, body: fd });
                if (r.ok) { const j = await r.json(); return String(j.text || '').trim(); }
            } catch (e) { }
        }
        return '';
    }
    /* ---------- the end of the scene: what you get, then the report ---------- */
    finish() {
        this.finished = true; const g = this.g, id = this.sc.id;
        g.done[id] = true; g.renderObjective();
        g.sceneDone && g.sceneDone(id);
        const top = id === 'checkin' ? passHTML(g.seat) : id === 'passport' ? stampHTML() : `<div style="padding:22px 18px 6px;text-align:center"><div style="width:64px;height:64px;margin:0 auto 10px;border-radius:50%;background:#3ddc84;display:flex;align-items:center;justify-content:center;font:900 34px system-ui;color:#fff">✓</div><b style="font:800 19px system-ui">Security cleared</b><div style="font:500 13px/1.45 system-ui;color:#5b6780;margin-top:6px">Laptop, liquids and bag checked · 500 ml bottle left behind</div></div>`;
        if (id === 'passport') g.sfx('stamp');
        setTimeout(() => { if (this.root) card(g.hud, top + `<button class="pu-btn" data-x="rep">Natijani ko'rish →</button>`, () => this.report()); }, 900);
    }
    async report() {
        const g = this.g, R0 = this.sc.report;
        const c = card(g.hud, `<div style="padding:28px;text-align:center"><div class="pu-mic busy" style="margin:0 auto 14px;width:56px;height:56px"></div><b>Natijangiz tayyorlanmoqda…</b></div>`);
        let R = null;
        const mine = this.log.filter(m => m.who === 'me' && !/^\[/.test(m.text)).map(m => m.text);
        if (hasAI() && mine.length) {
            const wpm = this.speakSec > 3 ? Math.round(this.words / this.speakSec * 60) : null;
            const sys = `You are an experienced, kind English teacher. Assess a learner who just did ${R0.task}. Reply with JSON only: {"level":"A1|A2|B1|B2|C1|C2","scores":{"grammar":0-100,"vocabulary":0-100,"fluency":0-100,"task":0-100},"summary_uz":"2 sentences in Uzbek","good":["2 short things they did well, in Uzbek"],"fixes":[{"you":"their words","better":"a natural correct version","uz":"short Uzbek explanation"}],"phrases":[{"en":"useful phrase for this situation","uz":"translation"}]} with up to 4 fixes and 5 phrases.`;
            const user = `Dialogue:\n${this.log.map(m => (m.who === 'me' ? 'Learner: ' : 'Officer/agent: ') + m.text).join('\n')}\nTask completed: ${this.finished ? 'yes' : 'no'}. Spoken words per minute: ${wpm || 'unknown (typed or chose answers)'}.`;
            for (const model of ['gpt-4o-mini', 'gpt-4o']) {
                try {
                    const r = await lrAIFetch('https://api.openai.com/v1/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key() }, body: JSON.stringify({ model, temperature: .3, max_tokens: 900, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: sys }, { role: 'user', content: user }] }) });
                    if (r.ok) { const j = await r.json(); R = JSON.parse(String(j.choices[0].message.content).match(/\{[\s\S]*\}/)[0]); if (R && R.scores) break; R = null; }
                } catch (e) { R = null; }
            }
        }
        if (!R) R = { level: null, scores: { task: this.finished ? 100 : 50 }, summary_uz: `${R0.title} bosqichini muvaffaqiyatli yakunladingiz! Keyingi safar mikrofon bilan gapirib ko'ring — shunda AI talaffuz va grammatikangizni ham baholaydi.`, good: ['Barcha qadamlarni bajardingiz'], fixes: this.fixes.map(f => ({ you: f.wrong, better: f.right, uz: f.uz })), phrases: R0.phrases };
        const sc = R.scores || {}, vals = Object.values(sc).map(Number).filter(v => v >= 0), avg = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
        const xp = 40 + Math.round(avg / 2);
        try { const k = 'pu_air', d = JSON.parse(localStorage.getItem(k) || '{}'); d[this.sc.id] = { at: Date.now(), avg, level: R.level, seat: g.seat }; d.xp = (d.xp || 0) + xp; localStorage.setItem(k, JSON.stringify(d)); } catch (e) { }
        try { if (typeof G().addXP === 'function') G().addXP(xp); } catch (e) { }
        const bar = (n, v) => v == null ? '' : `<div style="margin:8px 0"><div style="display:flex;justify-content:space-between;font:700 13px system-ui"><span>${n}</span><span>${v}</span></div><div style="height:8px;border-radius:9px;background:#e8edf5;overflow:hidden"><i style="display:block;height:100%;width:${v}%;background:linear-gradient(90deg,#ffb300,#3ddc84)"></i></div></div>`;
        c.remove();
        card(g.hud, `<div style="padding:20px 20px 4px"><div style="font:700 11px system-ui;letter-spacing:1.4px;color:#6b7a90;text-transform:uppercase">${esc(R0.title)} · natija</div>
<div style="display:flex;align-items:flex-end;gap:12px;margin:6px 0 10px"><b style="font:900 40px/1 'Plus Jakarta Sans',system-ui">${avg}</b>${R.level ? `<span style="font:800 14px system-ui;background:#13233f;color:#ffd21f;border-radius:8px;padding:4px 8px">${esc(R.level)}</span>` : ''}<span style="margin-left:auto;font:800 14px system-ui;color:#0a8a4a">+${xp} XP</span></div>
<p style="font:500 14px/1.5 system-ui;color:#33415c;margin:0 0 8px">${esc(R.summary_uz || '')}</p>
${bar('Grammatika', sc.grammar)}${bar("So'z boyligi", sc.vocabulary)}${bar('Ravonlik', sc.fluency)}${bar('Vazifa', sc.task)}
${(R.good || []).length ? `<div style="margin-top:12px;font:800 13px system-ui">✓ Yaxshi chiqdi</div><ul style="margin:6px 0 0 18px;font:500 13px/1.5 system-ui;color:#33415c">${R.good.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
${(R.fixes || []).length ? `<div style="margin-top:12px;font:800 13px system-ui">✎ Tuzatishlar</div>${R.fixes.map(f => `<div style="margin-top:6px;padding:8px 10px;border-radius:10px;background:#fff7e0;font:500 13px/1.45 system-ui"><s style="color:#b4483c">${esc(f.you)}</s><br><b style="color:#0a6b3a">${esc(f.better)}</b><br><span style="color:#5b6780">${esc(f.uz || '')}</span></div>`).join('')}` : ''}
${(R.phrases || []).length ? `<div style="margin-top:12px;font:800 13px system-ui">📌 Foydali iboralar</div>${R.phrases.map(p => `<div style="display:flex;gap:8px;margin-top:5px;font:500 13px/1.4 system-ui"><b style="flex:1">${esc(p.en)}</b><span style="flex:1;color:#5b6780">${esc(p.uz)}</span></div>`).join('')}` : ''}
</div><button class="pu-btn" data-x="done" style="margin-top:14px">Davom etish</button>`, () => this.close());
    }
    close() {
        const g = this.g, A = this.agent; this.stopAudio(); if (this.rec) try { this.rec.stop(); } catch (e) { }
        this.root && this.root.remove(); this.root = null; g.inTalk = false; g.talkCam = null; g.talk = null; g.hint.style.display = ''; g.obj.style.display = '';
        const s = g.hud.querySelector('.pu-scale'); s && s.remove();
        if (A) { A.P.setExpr('polite'); A.P.lookAt = null; A.face(A.o.dir[0], A.o.dir[1]); }
        if (this.finished && this.sc.toast) g.toast(this.sc.toast[0], this.sc.toast[1]);
        g.afterScene && g.afterScene(this.sc.id, this.finished);
    }
    tick() { if (this.root && this.agent) this.frame(); }
    stop() { this.stopAudio(); if (this.rec) try { this.rec.stop(); } catch (e) { } }
}
