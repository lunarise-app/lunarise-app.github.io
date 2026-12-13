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
/* mouth envelope from the decoded audio: loudness and zero-crossing rate at 60 frames a second */
export function envelope(buf) {
    const d = buf.getChannelData(0), sr = buf.sampleRate, hop = Math.floor(sr / 60), n = Math.floor(d.length / hop), rms = new Float32Array(n), zcr = new Float32Array(n);
    let mx = 1e-4;
    for (let i = 0; i < n; i++) { let s = 0, z = 0; for (let j = i * hop, e = j + hop; j < e; j++) { s += d[j] * d[j]; if (j && (d[j] > 0) !== (d[j - 1] > 0)) z++; } rms[i] = Math.sqrt(s / hop); zcr[i] = z / hop; if (rms[i] > mx) mx = rms[i]; }
    for (let i = 0; i < n; i++) rms[i] = Math.min(1, Math.pow(rms[i] / (mx * .8), .8));
    return { rms, zcr, n, dur: buf.duration };
}

/* ---------- the check-in script: the AI follows these steps; without AI the scene plays from them ---------- */
const STEPS = [
    null,
    { say: 'Good afternoon! Where are you flying to today?', uz: 'Xayrli kun! Bugun qayerga uchyapsiz?', expr: 'smile', hint: "I'm flying to London.", hint_uz: 'Men Londonga uchyapman.', choices: ["I'm flying to London, flight LA 214.", 'London, please.', 'To London Heathrow.'] },
    { say: 'Lovely. May I see your passport, please?', uz: "Juda yaxshi. Pasportingizni ko'rsam bo'ladimi?", expr: 'polite', need: 'passport', hint: 'Sure, here you are.', hint_uz: 'Albatta, mana.', choices: ['Sure, here you are.', 'Here it is.'] },
    { say: 'Thank you. And do you have your booking reference?', uz: 'Rahmat. Bron raqamingiz bormi?', expr: 'polite', hint: "Yes, it's L R 7 Q 2 K.", hint_uz: 'Ha, u LR7Q2K.', choices: ["Yes, it's LR7Q2K.", 'Yes, LR7Q2K.'] },
    { say: "Perfect, I've found you. How many bags are you checking in today? Could you pop it on the scale for me?", uz: "Ajoyib, sizni topdim. Bugun nechta sumka topshirasiz? Uni tarozi ustiga qo'yib bera olasizmi?", expr: 'smile', need: 'bag', hint: 'Just one suitcase.', hint_uz: 'Faqat bitta chamadon.', choices: ['Just one suitcase.', 'One bag, please.'] },
    { say: "Ah, I'm afraid it's 24.6 kilos. Your allowance is 23, so you can pay a fifty-dollar excess fee, or move a few things into your hand luggage.", uz: "Afsuski, u 24,6 kilo. Sizga 23 kilo ruxsat etilgan, shuning uchun 50 dollar qo'shimcha to'lov qilasiz yoki bir nechta narsani qo'l yukingizga o'tkazasiz.", expr: 'sorry', need: 'move', hint: "I'll move some things to my hand luggage.", hint_uz: "Ba'zi narsalarni qo'l yukimga o'tkazaman.", choices: ["I'll move some things to my hand luggage.", "OK, I'll pay the fee."] },
    { say: "That's 22.9 now, perfect. Did you pack the bag yourself, and are there any power banks or lithium batteries inside?", uz: "Endi 22,9, ajoyib. Sumkani o'zingiz yig'dingizmi va ichida powerbank yoki litiy batareyalar bormi?", expr: 'polite', hint: 'Yes, I packed it myself. My power bank is in my hand luggage.', hint_uz: "Ha, o'zim yig'dim. Powerbankim qo'l yukimda.", choices: ['Yes, I packed it myself, and no batteries inside.', 'Yes. My power bank is in my backpack.'] },
    { say: 'Great. Would you prefer a window or an aisle seat?', uz: "Zo'r. Deraza yonidagi o'rindiqni afzal ko'rasizmi yoki yo'lak tomondagini?", expr: 'smile', hint: 'A window seat, please.', hint_uz: "Deraza yonidagisi, iltimos.", choices: ['A window seat, please.', "An aisle seat, if that's possible."] },
    { say: "Here's your boarding pass. Seat 23A, gate B12. Boarding starts at 13:55 and the gate closes at 14:15. Have a lovely flight!", uz: "Mana boarding talon(ingiz). 23A o'rindiq, B12 darvoza. Chiqish 13:55 da boshlanadi va darvoza 14:15 da yopiladi. Parvozingiz yoqimli o'tsin!", expr: 'smile', need: 'boarding_pass', hint: 'Thank you so much. Have a nice day!', hint_uz: 'Katta rahmat. Kuningiz yaxshi o\'tsin!', choices: ['Thank you so much. Have a nice day!', 'Thanks a lot, bye!'] }
];

function sysPrompt(level, name) {
    return `You are Emily Clarke, 29, a check-in agent for Luna Air at desk A 01, LunaRise International Airport. You are from London: warm, professional, efficient, and you speak natural everyday British English like a real agent at work.
You are talking face to face with a passenger who is learning English (level ${level}). Adapt: A1–A2 very short simple sentences; B1–B2 natural but clear; C1–C2 fully natural.
FACTS (never contradict): passenger ${name}; Uzbekistan passport FA1234567; booking reference LR7Q2K; flight LA 214 to London Heathrow, today 14:35; economy. Allowance: one checked bag 23 kg and one cabin bag 8 kg. The passenger checks in one suitcase. On the scale it weighs 24.6 kg (1.6 kg over). Options: pay a 50-dollar excess fee, or move items into the cabin bag (it weighs 6.2 kg, so up to 1.8 kg fits); after moving, the suitcase weighs 22.9 kg. Power banks and lithium batteries are not allowed in checked bags (cabin only). Free seats: window 23A, aisle 23C; exit row 14A needs someone who can help in an emergency. Gate B12, boarding 13:55, gate closes 14:15. Then the passenger goes to security and passport control.
STEPS, in order, one per turn, never skip: 1 greet and ask the destination; 2 ask for the passport (wait for "[gives passport]"); 3 confirm the name and ask for the booking reference; 4 ask how many bags and ask them to put it on the scale (wait for "[puts bag on the scale]"); 5 the bag is 24.6 kg: explain the two options and wait for a choice (moving items is "[moves items]"; paying is "[pays the fee]"); 6 security questions: packed it yourself, anything given by someone else, power banks or batteries inside; 7 window or aisle; 8 hand over the boarding pass ("[gives boarding pass]") with seat, gate B12, boarding 13:55, gate closes 14:15, directions to security, wish a good flight; 9 done (only small talk and goodbye).
RULES: 1–2 short spoken sentences per reply (max 32 words), one question at a time, stay in character, never mention AI, apps or lessons. Do not teach or correct like a teacher; reply naturally and, if useful, repeat the right form in your answer. If the passenger is lost, says they do not understand, or writes in Uzbek or Russian, say it again more simply and slowly in English. If they go off topic, answer briefly and come back to the step. A passenger may answer several steps at once: accept and move on.
Reply with JSON only: {"say":"your spoken reply","uz":"natural Uzbek translation of say","expr":"polite|smile|think|sorry|surprised|neutral","step":<the step number your reply is on, 1-9>,"need":"none|passport|bag|move|boarding_pass","seat":"23A|23C|14A|null","hint":"one natural reply the passenger could say next, at their level","hint_uz":"Uzbek translation of hint","fix":null or {"wrong":"the passenger's exact words with a real English mistake","right":"the corrected words","uz":"very short Uzbek explanation"}}`;
}

export class Talk {
    constructor(game) {
        this.g = game; this.log = []; this.step = 0; this.items = { passport: false, bag: false, moved: false, paid: false, pass: false };
        this.seat = '23A'; this.speakSec = 0; this.words = 0; this.fixes = []; this.audioSrc = null; this.css();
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
    /* ---------- speaking ---------- */
    async speak(who, text, P, o) {
        o = o || {};
        this.stopAudio();
        const ac = audio(); let buf = null;
        try { const b = await tts(who, text); if (b && ac) buf = await ac.decodeAudioData(b.slice(0)); } catch (e) { buf = null; }
        if (o.cancelled && o.cancelled()) return;
        if (!buf) { /* no voice: animate the mouth from the text so it still looks alive, and give time to read */
            const dur = Math.max(1.4, text.split(/\s+/).length * .33); const n = Math.ceil(dur * 60), rms = new Float32Array(n), zcr = new Float32Array(n);
            for (let i = 0; i < n; i++) { const t = i / 60; rms[i] = Math.max(0, Math.sin(t * 9.5) * .5 + Math.sin(t * 3.1) * .3) * (i < n - 12 ? 1 : 0); zcr[i] = .08; }
            const t0 = performance.now(); P && P.say({ rms, zcr, n, dur }, () => (performance.now() - t0) / 1000);
            await new Promise(r => { this._end = r; this._to = setTimeout(r, dur * 1000); }); P && P.hush(); return;
        }
        const env = envelope(buf), src = ac.createBufferSource(); src.buffer = buf; src.connect(ac.destination);
        const t0 = ac.currentTime + .05; src.start(t0); this.audioSrc = src;
        P && P.say(env, () => ac.currentTime - t0);
        await new Promise(r => { this._end = r; src.onended = r; });
        P && P.hush(); if (this.audioSrc === src) this.audioSrc = null;
    }
    stopAudio() { try { this.audioSrc && this.audioSrc.stop(); } catch (e) { } this.audioSrc = null; clearTimeout(this._to); this._end && this._end(); }
    async callNext() {
        const E = this.g.emily; if (!E || this.opened) return;
        E.P.gesture = .6; setTimeout(() => { E.P.gesture = 0; }, 1200);
        this.speak('emily', 'Next, please!', E.P);
    }
    /* ---------- the conversation panel ---------- */
    async open() {
        if (this.g.inTalk) return;
        const g = this.g, E = g.emily, P = g.player, d = g.desk;
        g.inTalk = true; this.opened = true; g.talkBtn.style.display = 'none'; g.hint.style.display = 'none'; g.obj.style.display = 'none';
        /* stand at the desk facing Emily; the camera moves over the player's shoulder */
        P.pos.set(d.front.x + .1 * d.side, 0, d.z); P.dir = null; P.spd = 0; P.face(-d.side, 0);
        const h = E.P.height || 1.7;
        g.talkCam = { pos: new Vector3(d.front.x - d.side * .95, 1.7, d.z + 1.0), look: new Vector3(E.pos.x, h * .9 - .42, E.pos.z - .15) };
        E.P.lookAt = new Vector3(P.pos.x, 1.6, P.pos.z);
        const root = this.root = document.createElement('div'); root.className = 'pu-tk';
        root.innerHTML = `<div class="pu-sub" id="pu-sub"><div class="pu-who">Emily · Luna Air check-in <button type="button" data-a="tr">UZ</button><button type="button" data-a="rep" aria-label="Repeat">↻</button></div><div class="pu-en"></div><div class="pu-uz"></div></div>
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
        this.step = 1; await this.emily(STEPS[1]);
    }
    act(a, b) {
        if (a === 'tr') { this.$('#pu-sub').classList.toggle('tr'); return; }
        if (a === 'rep') { if (this.last) this.speak('emily', this.last.say, this.g.emily.P); return; }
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
    status(html) { const s = this.$('#pu-st'); if (s) s.innerHTML = html || ''; }
    /* Emily says a line: subtitles, face, voice, then the choices / item buttons for this moment */
    async emily(L) {
        this.last = L; this.busy = true; this.renderChips(); const E = this.g.emily;
        this.$('.pu-en').textContent = L.say; this.$('.pu-uz').textContent = L.uz || ''; this.status('');
        E.P.setExpr(L.expr || 'polite'); E.P.gesture = .35;
        this.log.push({ who: 'emily', text: L.say });
        this.micBtn(false);
        await this.speak('emily', L.say, E.P);
        E.P.gesture = 0; E.P.setExpr('listen');
        this.busy = false; this.micBtn(true); this.renderChips();
        if (L.need === 'boarding_pass') this.boardingPass();
    }
    micBtn(on) { const m = this.$('.pu-mic'); if (m) m.disabled = !on; }
    renderChips() {
        const c = this.$('#pu-chips'); if (!c) return; const L = this.last || {};
        if (this.busy) { c.innerHTML = ''; return; }
        let h = '';
        if (L.need === 'passport' && !this.items.passport) h += `<button class="pu-chip act" data-a="item" data-t="passport">🛂 Give your passport</button>`;
        if (L.need === 'bag' && !this.items.bag) h += `<button class="pu-chip act" data-a="item" data-t="bag">🧳 Put the bag on the scale</button>`;
        if (L.need === 'move' && !this.items.moved && !this.items.paid) h += `<button class="pu-chip act" data-a="item" data-t="move">🎒 Move things to hand luggage</button><button class="pu-chip act" data-a="item" data-t="pay">💳 Pay $50</button>`;
        /* without AI, offer ready answers so the scene can go on */
        if (!this.ai && L.choices && !(L.need && L.need !== 'boarding_pass' && !this.itemDone(L.need))) h += L.choices.map(t => `<button class="pu-chip" data-a="say" data-t="${esc(t)}">${esc(t)}</button>`).join('');
        c.innerHTML = h;
    }
    itemDone(n) { return n === 'passport' ? this.items.passport : n === 'bag' ? this.items.bag : n === 'move' ? (this.items.moved || this.items.paid) : true; }
    item(t) {
        const g = this.g;
        if (t === 'passport') { this.items.passport = true; return this.answer('[gives passport]', 'Siz pasportni berdingiz'); }
        if (t === 'bag') { this.items.bag = true; this.scale(24.6); return this.answer('[puts bag on the scale]', 'Chamadon tarozida'); }
        if (t === 'move') { this.items.moved = true; setTimeout(() => this.scale(22.9), 600); return this.answer("[moves items] I'll move some things to my hand luggage.", "Siz narsalarni qo'l yukiga o'tkazdingiz"); }
        if (t === 'pay') { this.items.paid = true; return this.answer("[pays the fee] I'll pay the fee.", "Siz 50$ to'ladingiz"); }
    }
    scale(kg) {
        let s = this.g.hud.querySelector('.pu-scale'); if (!s) { s = document.createElement('div'); s.className = 'pu-scale'; this.g.hud.appendChild(s); }
        s.textContent = '⚖ ' + kg.toFixed(1) + ' kg'; s.classList.toggle('over', kg > 23);
    }
    /* the learner's turn: text from the microphone, the keyboard or a choice */
    async answer(text, note) {
        if (this.busy) return; this.busy = true; this.renderChips(); this.micBtn(false);
        const shown = text.replace(/^\[[^\]]+\]\s*/, ''), me = this.$('#pu-me');
        me.style.display = 'block'; me.innerHTML = shown ? esc(shown) : `<i style="opacity:.8">${esc(note || text)}</i>`;
        this.log.push({ who: 'me', text });
        if (shown) this.words += shown.split(/\s+/).filter(Boolean).length;
        this.status('<span style="opacity:.8">Emily is listening…</span>');
        this.$('.pu-mic').classList.add('busy');
        let L = null;
        if (this.ai) L = await this.askAI();
        this.$('.pu-mic').classList.remove('busy');
        if (!L) L = this.scripted(text);
        if (L.fix && L.fix.wrong && L.fix.right) { this.fixes.push(L.fix); me.innerHTML += `<span class="fx">✎ ${esc(L.fix.right)}${L.fix.uz ? ' — ' + esc(L.fix.uz) : ''}</span>`; }
        if (L.seat && /^(23A|23C|14A)$/.test(L.seat)) this.seat = L.seat;
        this.step = Math.max(this.step, L.step || this.step);
        this.busy = false;
        await this.emily(L);
        if (this.step >= 9 || (L.need === 'boarding_pass')) { this.items.pass = true; }
    }
    /* without AI: the script decides the next line from where we are and what the learner did */
    scripted(text) {
        let s = this.step;
        const it = this.items;
        if (s === 2 && !it.passport) return Object.assign({}, STEPS[2], { say: 'Sorry, could I have your passport, please?', uz: "Kechirasiz, pasportingizni bera olasizmi?" });
        if (s === 4 && !it.bag) return Object.assign({}, STEPS[4], { say: 'Could you put your suitcase on the scale, please?', uz: "Chamadoningizni tarozi ustiga qo'ya olasizmi?" });
        if (s === 5 && !(it.moved || it.paid)) return STEPS[5];
        if (s === 5 && it.paid) { s = 6; this.step = 6; return Object.assign({}, STEPS[6], { say: "Thank you, that's paid. Did you pack the bag yourself, and are there any power banks inside?", uz: "Rahmat, to'landi. Sumkani o'zingiz yig'dingizmi va ichida powerbank bormi?", step: 6 }); }
        s = Math.min(8, s + 1); this.step = s;
        if (s === 8 && /aisle/i.test(text)) { this.seat = '23C'; return Object.assign({}, STEPS[8], { say: STEPS[8].say.replace('23A', '23C'), uz: STEPS[8].uz.replace('23A', '23C'), step: 8 }); }
        return Object.assign({ step: s }, STEPS[s]);
    }
    async askAI() {
        const msgs = [{ role: 'system', content: sysPrompt(userLevel(), userName()) }];
        for (const m of this.log.slice(-16)) msgs.push(m.who === 'emily' ? { role: 'assistant', content: JSON.stringify({ say: m.text }) } : { role: 'user', content: m.text });
        msgs.push({ role: 'system', content: `Now: step ${this.step}. Items so far: passport ${this.items.passport ? 'given' : 'not given'}, bag ${this.items.bag ? 'on the scale' : 'not on the scale'}, ${this.items.moved ? 'items moved (22.9 kg)' : this.items.paid ? 'fee paid' : 'overweight not solved'}.` });
        for (const model of ['gpt-4o-mini', 'gpt-4o']) {
            const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 20000);
            try {
                const r = await lrAIFetch('https://api.openai.com/v1/chat/completions', { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key() }, body: JSON.stringify({ model, temperature: .7, max_tokens: 420, response_format: { type: 'json_object' }, messages: msgs }) });
                if (!r.ok) { if (r.status === 429 || r.status === 401) break; continue; }
                const j = await r.json(), tx = String((((j.choices || [])[0] || {}).message || {}).content || ''), m = tx.match(/\{[\s\S]*\}/);
                if (m) { const v = JSON.parse(m[0]); if (v && v.say) { v.step = +v.step || this.step; if (v.need === 'none') v.need = null; return v; } }
            } catch (e) { } finally { clearTimeout(to); }
        }
        this.ai = false; this.status('AI hozir javob bermadi — tayyor javoblardan tanlang');
        return null;
    }
    /* ---------- microphone ---------- */
    async mic() {
        if (this.rec) { this.rec.stop(); return; }
        if (this.audioSrc) this.stopAudio();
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
                fd.append('prompt', 'A passenger talking to an airline check-in agent. Booking reference LR7Q2K, London Heathrow, passport, suitcase, window seat. Keep the speaker\'s own words and mistakes.');
                const r = await lrAIFetch('https://api.openai.com/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: 'Bearer ' + key() }, body: fd });
                if (r.ok) { const j = await r.json(); return String(j.text || '').trim(); }
            } catch (e) { }
        }
        return '';
    }
    /* ---------- boarding pass and the report ---------- */
    boardingPass() {
        this.g.talked = true; this.g.renderObjective();
        setTimeout(() => this.card(this.passHTML() + `<button class="pu-btn" data-x="rep">Natijani ko'rish →</button>`, () => this.report()), 600);
    }
    passHTML() {
        return `<div style="background:linear-gradient(135deg,#13233f,#24427a);color:#fff;padding:16px 18px;border-radius:22px 22px 0 0;display:flex;align-items:center;gap:10px"><b style="font:800 18px system-ui;color:#ffd21f">✈ LUNA AIR</b><span style="margin-left:auto;font:700 11px system-ui;letter-spacing:1px;opacity:.8">BOARDING PASS</span></div>
<div class="pu-bp"><div style="grid-column:1/4"><small>Passenger</small><b>${esc(userName().toUpperCase())}</b></div>
<div><small>From</small><b>LRA</b></div><div><small>To</small><b>LHR</b></div><div><small>Flight</small><b>LA 214</b></div>
<div><small>Gate</small><b>B12</b></div><div><small>Boarding</small><b>13:55</b></div><div><small>Seat</small><b>${esc(this.seat)}</b></div>
<div><small>Departs</small><b>14:35</b></div><div><small>Gate closes</small><b>14:15</b></div><div><small>Booking</small><b>LR7Q2K</b></div></div>
<div style="margin:0 18px 12px;height:46px;background:repeating-linear-gradient(90deg,#13233f 0 2px,#fff 2px 4px,#13233f 4px 7px,#fff 7px 9px);border-radius:4px;opacity:.85"></div>`;
    }
    showDocs() {
        const pass = this.g.talked ? this.passHTML() : `<div style="padding:18px"><div style="font:800 18px system-ui;margin-bottom:10px">Hujjatlaringiz</div>
<div style="display:grid;gap:8px;font:600 14px/1.4 system-ui"><div>🛂 Passport: <b>FA1234567</b> (Uzbekistan)</div><div>🎫 Booking reference: <b>LR7Q2K</b></div><div>✈ Flight: <b>LA 214</b> → London Heathrow, <b>14:35</b></div><div>🧳 1 suitcase (checked, max 23 kg) · 🎒 1 cabin bag (max 8 kg)</div></div></div>`;
        this.card(pass + `<button class="pu-btn" data-x="close">Yopish</button>`);
    }
    card(html, onBtn) {
        const c = document.createElement('div'); c.className = 'pu-card'; c.innerHTML = `<div>${html}</div>`;
        c.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (!b && e.target !== c) return; c.remove(); if (b && b.dataset.x !== 'close' && onBtn) onBtn(b.dataset.x); });
        this.g.hud.appendChild(c); return c;
    }
    async report() {
        const c = this.card(`<div style="padding:28px;text-align:center"><div class="pu-mic busy" style="margin:0 auto 14px;width:56px;height:56px"></div><b>Natijangiz tayyorlanmoqda…</b></div>`);
        let R = null;
        const mine = this.log.filter(m => m.who === 'me' && !/^\[/.test(m.text)).map(m => m.text);
        if (hasAI() && mine.length) {
            const wpm = this.speakSec > 3 ? Math.round(this.words / this.speakSec * 60) : null;
            const sys = 'You are an experienced, kind English teacher. Assess a learner who just did an airport check-in role-play. Reply with JSON only: {"level":"A1|A2|B1|B2|C1|C2","scores":{"grammar":0-100,"vocabulary":0-100,"fluency":0-100,"task":0-100},"summary_uz":"2 sentences in Uzbek","good":["2 short things they did well, in Uzbek"],"fixes":[{"you":"their words","better":"a natural correct version","uz":"short Uzbek explanation"}],"phrases":[{"en":"useful check-in phrase","uz":"translation"}]} with up to 4 fixes and 5 phrases.';
            const user = `Dialogue:\n${this.log.map(m => (m.who === 'me' ? 'Learner: ' : 'Agent: ') + m.text).join('\n')}\nTask completed: ${this.g.talked ? 'yes' : 'no'}. Spoken words per minute: ${wpm || 'unknown (typed or chose answers)'}.`;
            for (const model of ['gpt-4o-mini', 'gpt-4o']) {
                try {
                    const r = await lrAIFetch('https://api.openai.com/v1/chat/completions', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + key() }, body: JSON.stringify({ model, temperature: .3, max_tokens: 900, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: sys }, { role: 'user', content: user }] }) });
                    if (r.ok) { const j = await r.json(); R = JSON.parse(String(j.choices[0].message.content).match(/\{[\s\S]*\}/)[0]); if (R && R.scores) break; R = null; }
                } catch (e) { R = null; }
            }
        }
        if (!R) R = { level: null, scores: { task: this.g.talked ? 100 : 50 }, summary_uz: "Siz ro'yxatdan o'tishni muvaffaqiyatli yakunladingiz! Keyingi safar mikrofon bilan gapirib ko'ring — shunda AI talaffuz va grammatikangizni ham baholaydi.", good: ["Barcha qadamlarni bajardingiz"], fixes: this.fixes.map(f => ({ you: f.wrong, better: f.right, uz: f.uz })), phrases: [{ en: 'Here you are.', uz: 'Mana, oling.' }, { en: "I'd like a window seat, please.", uz: 'Deraza yonidagi joyni xohlayman.' }, { en: "I'll move some things to my hand luggage.", uz: "Ba'zi narsalarni qo'l yukimga o'tkazaman." }, { en: 'What time does boarding start?', uz: 'Chiqish soat nechada boshlanadi?' }] };
        const sc = R.scores || {}, vals = Object.values(sc).map(Number).filter(v => v >= 0), avg = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
        const xp = 40 + Math.round(avg / 2);
        try { const k = 'pu_air', d = JSON.parse(localStorage.getItem(k) || '{}'); d.checkin = { at: Date.now(), avg, level: R.level, seat: this.seat }; d.xp = (d.xp || 0) + xp; localStorage.setItem(k, JSON.stringify(d)); } catch (e) { }
        try { if (typeof G().addXP === 'function') G().addXP(xp); } catch (e) { }
        const bar = (n, v) => v == null ? '' : `<div style="margin:8px 0"><div style="display:flex;justify-content:space-between;font:700 13px system-ui"><span>${n}</span><span>${v}</span></div><div style="height:8px;border-radius:9px;background:#e8edf5;overflow:hidden"><i style="display:block;height:100%;width:${v}%;background:linear-gradient(90deg,#ffb300,#3ddc84)"></i></div></div>`;
        c.remove();
        this.card(`<div style="padding:20px 20px 4px"><div style="font:700 11px system-ui;letter-spacing:1.4px;color:#6b7a90;text-transform:uppercase">Check-in · natija</div>
<div style="display:flex;align-items:flex-end;gap:12px;margin:6px 0 10px"><b style="font:900 40px/1 'Plus Jakarta Sans',system-ui">${avg}</b>${R.level ? `<span style="font:800 14px system-ui;background:#13233f;color:#ffd21f;border-radius:8px;padding:4px 8px">${esc(R.level)}</span>` : ''}<span style="margin-left:auto;font:800 14px system-ui;color:#0a8a4a">+${xp} XP</span></div>
<p style="font:500 14px/1.5 system-ui;color:#33415c;margin:0 0 8px">${esc(R.summary_uz || '')}</p>
${bar('Grammatika', sc.grammar)}${bar("So'z boyligi", sc.vocabulary)}${bar('Ravonlik', sc.fluency)}${bar('Vazifa', sc.task)}
${(R.good || []).length ? `<div style="margin-top:12px;font:800 13px system-ui">✓ Yaxshi chiqdi</div><ul style="margin:6px 0 0 18px;font:500 13px/1.5 system-ui;color:#33415c">${R.good.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
${(R.fixes || []).length ? `<div style="margin-top:12px;font:800 13px system-ui">✎ Tuzatishlar</div>${R.fixes.map(f => `<div style="margin-top:6px;padding:8px 10px;border-radius:10px;background:#fff7e0;font:500 13px/1.45 system-ui"><s style="color:#b4483c">${esc(f.you)}</s><br><b style="color:#0a6b3a">${esc(f.better)}</b><br><span style="color:#5b6780">${esc(f.uz || '')}</span></div>`).join('')}` : ''}
${(R.phrases || []).length ? `<div style="margin-top:12px;font:800 13px system-ui">📌 Foydali iboralar</div>${R.phrases.map(p => `<div style="display:flex;gap:8px;margin-top:5px;font:500 13px/1.4 system-ui"><b style="flex:1">${esc(p.en)}</b><span style="flex:1;color:#5b6780">${esc(p.uz)}</span></div>`).join('')}` : ''}
</div><button class="pu-btn" data-x="done" style="margin-top:14px">Davom etish</button>`, () => this.close());
    }
    close() {
        const g = this.g; this.stopAudio(); if (this.rec) try { this.rec.stop(); } catch (e) { }
        this.root && this.root.remove(); this.root = null; g.inTalk = false; g.talkCam = null; g.hint.style.display = ''; g.obj.style.display = '';
        const s = g.hud.querySelector('.pu-scale'); s && s.remove();
        g.emily.P.setExpr('polite'); g.emily.P.lookAt = null;
        g.toast('Check-in complete ✓', 'Next: security and passport control — coming soon');
    }
    tick() { }
    stop() { this.stopAudio(); if (this.rec) try { this.rec.stop(); } catch (e) { } }
}
