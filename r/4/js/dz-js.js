/* ===== LunaRise Dictionary 2: its own full-screen app inside LunaRise =====
   Search · Translate · My words · Practice
   A word page has: CEFR level, how common the word is, syllables, US and UK transcription with real recordings
   (slow mode too), a "say it" pronunciation check, the translation in the learner's language with alternatives,
   all 14 languages at once, every meaning with examples (tap an example to translate it), real sentences with
   translations, synonyms, opposites, collocations, rhymes, and Luna's coach notes (AI): an easy explanation in
   the learner's language, word family, 5 graded examples, common mistakes and a memory trick.
   Everything that loads is kept on the device, so words you have opened work again offline and open instantly. */
(function () {
'use strict';
if (window.DZ) return;
const D = document, H = D.documentElement;
const $ = (s, r) => (r || D).querySelector(s), $$ = (s, r) => Array.from((r || D).querySelectorAll(s));
const LANGS = [
    { c: 'uz', n: 'Uzbek', nn: "O'zbekcha", f: '🇺🇿', v: 'uz-UZ' }, { c: 'ru', n: 'Russian', nn: 'Русский', f: '🇷🇺', v: 'ru-RU' },
    { c: 'tr', n: 'Turkish', nn: 'Türkçe', f: '🇹🇷', v: 'tr-TR' }, { c: 'ar', n: 'Arabic', nn: 'العربية', f: '🇸🇦', v: 'ar-SA', rtl: 1 },
    { c: 'es', n: 'Spanish', nn: 'Español', f: '🇪🇸', v: 'es-ES' }, { c: 'fr', n: 'French', nn: 'Français', f: '🇫🇷', v: 'fr-FR' },
    { c: 'de', n: 'German', nn: 'Deutsch', f: '🇩🇪', v: 'de-DE' }, { c: 'zh-CN', n: 'Chinese', nn: '中文', f: '🇨🇳', v: 'zh-CN' },
    { c: 'ja', n: 'Japanese', nn: '日本語', f: '🇯🇵', v: 'ja-JP' }, { c: 'ko', n: 'Korean', nn: '한국어', f: '🇰🇷', v: 'ko-KR' },
    { c: 'hi', n: 'Hindi', nn: 'हिन्दी', f: '🇮🇳', v: 'hi-IN' }, { c: 'pt', n: 'Portuguese', nn: 'Português', f: '🇧🇷', v: 'pt-BR' },
    { c: 'it', n: 'Italian', nn: 'Italiano', f: '🇮🇹', v: 'it-IT' }, { c: 'kk', n: 'Kazakh', nn: 'Қазақша', f: '🇰🇿', v: 'kk-KZ' }];
const EN = { c: 'en', n: 'English', nn: 'English', f: '🇬🇧', v: 'en-GB' };
const LVC = { A1: '#34d399', A2: '#4ade80', B1: '#60a5fa', B2: '#818cf8', C1: '#f472b6', C2: '#fb7185' };
const LVN = { A1: 'Beginner', A2: 'Elementary', B1: 'Intermediate', B2: 'Upper-intermediate', C1: 'Advanced', C2: 'Proficient' };
const POS = { noun: 'noun', verb: 'verb', adjective: 'adjective', adverb: 'adverb', pronoun: 'pronoun', preposition: 'preposition', conjunction: 'conjunction', interjection: 'interjection', exclamation: 'exclamation', determiner: 'determiner' };
/* words of the day, by level */
const WOTD = [['A2', 'journey'], ['B1', 'achieve'], ['B2', 'resilience'], ['C1', 'meticulous'], ['B1', 'curious'], ['B2', 'pragmatic'], ['C1', 'ephemeral'], ['B2', 'eloquent'], ['A2', 'borrow'], ['B1', 'opportunity'],
    ['B2', 'inevitable'], ['C1', 'ubiquitous'], ['B1', 'generous'], ['B2', 'ambiguous'], ['C1', 'serendipity'], ['A2', 'neighbour'], ['B1', 'improve'], ['B2', 'thrive'], ['C1', 'scrutinise'], ['B2', 'sustainable'],
    ['B1', 'challenge'], ['C1', 'nuance'], ['B2', 'reluctant'], ['A2', 'decide'], ['B1', 'confident'], ['B2', 'acknowledge'], ['C1', 'diligent'], ['B2', 'vivid'], ['C1', 'candid'], ['B1', 'efficient'],
    ['B2', 'perspective'], ['C1', 'tenacious'], ['A2', 'healthy'], ['B1', 'experience'], ['B2', 'consequence'], ['C1', 'profound'], ['B2', 'persuade'], ['C1', 'cultivate'], ['B1', 'patient'], ['B2', 'versatile']];
const STOP = new Set('the a an of to and in on at is are was were be been for with as by it its this that or but from so if than then into not no can will would'.split(' '));

/* ---------- storage ---------- */
const ls = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
const lsJ = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
const lsJSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { try { const h = {}; Object.keys(v).slice(-Math.ceil(Object.keys(v).length / 2)).forEach(x => h[x] = v[x]); localStorage.setItem(k, JSON.stringify(h)); } catch (x) { } } };
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const toast = (m) => { try { showToast(m); } catch (e) { } };
const U = () => { try { return state.user || {}; } catch (e) { return {}; } };
const L = (c) => c === 'en' ? EN : (LANGS.find((x) => x.c === c) || LANGS[0]);
const buzz = (n) => { try { navigator.vibrate && navigator.vibrate(n || 8); } catch (e) { } };
const norm = (s) => String(s || '').toLowerCase().replace(/[^a-z' -]/g, '').replace(/\s+/g, ' ').trim();

const S = { tab: ls('lr_dz_tab', 'search'), lang: ls('lr_dn_lang', 'uz'), dir: ls('lr_dn_dir', 'en>x'), w: '', tok: 0, E: null, trTok: 0, sugTok: 0, pr: null };
if (!LANGS.some((x) => x.c === S.lang)) S.lang = 'uz';
if (S.tab === 'word') S.tab = 'search';

/* word cache: everything a word page loaded, kept on the device */
const EK = 'lr_dz_e', MAXE = 140;
let EC = lsJ(EK, {});
const eGet = (w) => EC[w.toLowerCase()] || null;
let eT = 0;
function ePut(w, E) { const k = w.toLowerCase(); delete EC[k]; EC[k] = E; const ks = Object.keys(EC); while (ks.length > MAXE) delete EC[ks.shift()]; clearTimeout(eT); eT = setTimeout(() => lsJSet(EK, EC), 400); }

/* ---------- network ---------- */
const mem = {};
function J(u, ms) {
    return new Promise((res, rej) => {
        const c = window.AbortController ? new AbortController() : null, t = setTimeout(() => { try { c && c.abort(); } catch (e) { } rej(new Error('timeout')); }, ms || 7000);
        fetch(u, c ? { signal: c.signal } : {}).then((r) => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).then((d) => { clearTimeout(t); res(d); }, (e) => { clearTimeout(t); rej(e); });
    });
}
const deEnt = (t) => String(t == null ? '' : t).replace(/&#(\d+);/g, (m, n) => String.fromCharCode(+n)).replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
function parseG(d) {
    const ch = (d && d[0]) || [], main = ch.filter((x) => x && x[0] != null).map((x) => x[0]).join('').trim(); if (!main) return null;
    const rm = ch.filter((x) => x && x[0] == null && x[2]).map((x) => x[2]).join(' ').trim(), alts = [];
    ((d && d[1]) || []).forEach((g) => { const ws = (g[1] || []).filter(Boolean).slice(0, 6); if (g[0] && ws.length) alts.push({ pos: g[0], w: ws.map(deEnt) }); });
    return { main: deEnt(main), rm: deEnt(rm), alts: alts, det: typeof d[2] === 'string' ? d[2] : '' };
}
/* translation: Google (two routes), then Luna (AI). No crowd-sourced fallback: it gave wrong single-word translations. */
/* translation cache: memory + on-device (last 600), shared in-flight requests, and a short pause for a route that keeps failing */
const TRK = 'lr_trc1', pend = {}, down = { a: 0, b: 0 };
let disk = null;
function dget(k) { try { if (!disk) disk = JSON.parse(localStorage.getItem(TRK) || '{}'); } catch (e) { disk = {}; } return disk[k]; }
let dT = 0;
function dput(k, v) { try { if (!disk) dget(k); disk[k] = v; clearTimeout(dT); dT = setTimeout(() => { try { const ks = Object.keys(disk); if (ks.length > 600) ks.slice(0, ks.length - 600).forEach((x) => delete disk[x]); localStorage.setItem(TRK, JSON.stringify(disk)); } catch (e) { } }, 800); } catch (e) { } }
function gt(q, sl, tl, ms, noAI) {
    const k = sl + '|' + tl + '|' + q; if (mem[k]) return Promise.resolve(mem[k]);
    const dk = dget(k); if (dk && dk.main) return Promise.resolve((mem[k] = dk));
    const pk = k + (noAI ? '|n' : ''); if (pend[pk]) return pend[pk];
    const now = Date.now(), keep = (r) => { mem[k] = r; if (!r.ai) dput(k, r); return r; };
    const A = () => now < down.a ? Promise.reject(new Error('paused')) : J('https://translate.googleapis.com/translate_a/single?client=gtx&sl=' + encodeURIComponent(sl) + '&tl=' + encodeURIComponent(tl) + '&dt=t&dt=bd&dt=rm&q=' + encodeURIComponent(q), ms || 7000)
        .then((d) => { const r = parseG(d); if (!r) throw new Error('empty'); return keep(r); }, (e) => { if (!/empty/.test(e.message)) down.a = Date.now() + 120000; throw e; });
    const B = () => now < down.b ? Promise.reject(new Error('paused')) : J('https://clients5.google.com/translate_a/t?client=dict-chrome-ex&sl=' + encodeURIComponent(sl) + '&tl=' + encodeURIComponent(tl) + '&q=' + encodeURIComponent(q), ms || 7000)
        .then((d) => { let t = Array.isArray(d) ? d[0] : ''; if (Array.isArray(t)) t = t[0]; if (!t || typeof t !== 'string') throw new Error('empty'); return keep({ main: deEnt(t).trim(), rm: '', alts: [], det: '' }); }, (e) => { if (!/empty/.test(e.message)) down.b = Date.now() + 120000; throw e; });
    const pr = A().catch(B).catch((e) => {
        if (noAI) throw e;
        return aiTr(q, sl, tl).then((t) => { if (!t) throw new Error('fail'); return keep({ main: t, rm: '', alts: [], det: '', ai: 1 }); });
    });
    pend[pk] = pr; const done = () => { delete pend[pk]; }; pr.then(done, done); return pr;
}
function parseDict(d) {
    if (!Array.isArray(d) || !d[0]) return null; let us = null, uk = null, any = null, ipa = '';
    d.forEach((e) => {
        if (!ipa && e.phonetic) ipa = e.phonetic;
        (e.phonetics || []).forEach((p) => {
            const a = p.audio || '', t = p.text || ''; if (!a && !t) return;
            if (/-us\b|-us\./i.test(a)) { if (!us || (!us.a && a) || (!us.t && t)) us = { t: t || (us && us.t) || '', a: a || (us && us.a) || '' }; }
            else if (/-uk\b|-uk\.|-au\b/i.test(a)) { if (!uk || (!uk.a && a) || (!uk.t && t)) uk = { t: t || (uk && uk.t) || '', a: a || (uk && uk.a) || '' }; }
            else if (!any || (!any.a && a)) any = { t: t || (any && any.t) || '', a: a };
        });
    });
    if (!us && any) us = any; if (!ipa) ipa = (us && us.t) || (uk && uk.t) || '';
    const order = [], map = {};
    d.forEach((e) => (e.meanings || []).forEach((m) => {
        const p = m.partOfSpeech || 'word'; if (!map[p]) { map[p] = { pos: p, defs: [], syn: [], ant: [] }; order.push(p); } const o = map[p];
        (m.synonyms || []).forEach((x) => { if (o.syn.indexOf(x) < 0) o.syn.push(x); }); (m.antonyms || []).forEach((x) => { if (o.ant.indexOf(x) < 0) o.ant.push(x); });
        (m.definitions || []).forEach((df) => { if (df.definition && o.defs.length < 8) o.defs.push({ d: df.definition, e: df.example || '' }); (df.synonyms || []).forEach((x) => { if (o.syn.indexOf(x) < 0) o.syn.push(x); }); (df.antonyms || []).forEach((x) => { if (o.ant.indexOf(x) < 0) o.ant.push(x); }); });
    }));
    return { word: d[0].word, ipa: ipa, us: us, uk: uk, m: order.map((p) => map[p]) };
}
const dictApi = (w) => J('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(w), 7000).then(parseDict).catch((e) => /http 404/.test(String(e && e.message)) ? null : Promise.reject(e));
const dm = (q) => J('https://api.datamuse.com/words?' + q, 5000).catch(() => []);
async function extras(w) {
    const e = encodeURIComponent(w);
    const [meta, sim, bga, bgb, jjb, rhy] = await Promise.all([dm('sp=' + e + '&md=fs&max=1'), dm('ml=' + e + '&max=14'), dm('rel_bga=' + e + '&max=14'), dm('rel_bgb=' + e + '&max=14'), dm('rel_jjb=' + e + '&max=10'), dm('rel_rhy=' + e + '&max=12')]);
    const m = (meta && meta[0] && meta[0].word.toLowerCase() === w.toLowerCase()) ? meta[0] : null;
    let f = 0; if (m) (m.tags || []).forEach((t) => { if (/^f:/.test(t)) f = parseFloat(t.slice(2)) || 0; });
    const ok = (x) => x && x.word && !STOP.has(x.word) && /^[a-z][a-z' -]*$/i.test(x.word);
    const col = [].concat(jjb.filter(ok).slice(0, 5).map((x) => x.word + ' ' + w), bgb.filter(ok).slice(0, 5).map((x) => x.word + ' ' + w), bga.filter(ok).slice(0, 5).map((x) => w + ' ' + x.word));
    return { syl: m ? m.numSyllables || 0 : 0, f: f, sim: sim.filter(ok).map((x) => x.word).filter((x) => x.toLowerCase() !== w.toLowerCase()).slice(0, 12), col: col, rhy: rhy.filter(ok).map((x) => x.word).slice(0, 12) };
}
const TT = { uz: 'uzb', ru: 'rus', tr: 'tur', ar: 'ara', es: 'spa', fr: 'fra', de: 'deu', 'zh-CN': 'cmn', ja: 'jpn', ko: 'kor', hi: 'hin', pt: 'por', it: 'ita', kk: 'kaz' };
function tatoeba(w, lang) {
    const m = TT[lang] || 'rus', seen = {}, o = [];
    const u = (q) => J('https://api.tatoeba.org/unstable/sentences?lang=eng&q=' + encodeURIComponent(q) + '&sort=relevance&showtrans=all&limit=20', 6000);
    const take = (d) => ((d && d.data) || []).forEach((r) => {
        const t = String(r.text || '').trim(), key = t.toLowerCase(); if (o.length >= 6 || t.length < 12 || t.length > 140 || seen[key]) return; seen[key] = 1;
        let tr = ''; [].concat.apply([], r.translations || []).forEach((x) => { if (!tr && x && x.lang === m) tr = x.text; }); o.push({ en: t, tr: tr });
    });
    return u('=' + w).then(take, () => { }).then(() => o.length >= 3 ? 0 : u(w).then(take, () => { })).then(() => o);
}
function levelOf(w) {
    return new Promise((res) => {
        try { const l = typeof lvlSync === 'function' && lvlSync(w); if (l) return res(l); if (typeof getLevel === 'function') { getLevel(w).then((x) => res(x || ''), () => res('')); return; } } catch (e) { }
        res('');
    });
}
function suggest(q) { return J('https://api.datamuse.com/sug?max=8&s=' + encodeURIComponent(q), 3000).then((a) => (a || []).map((x) => x.word)).catch(() => []); }

/* ---------- Luna (AI) ---------- */
function aiOn() { try { return typeof lrAIFetch === 'function' && typeof aiKey === 'function' && !!aiKey(); } catch (e) { return false; } }
async function aiCall(sys, user, json, ms, models) {
    if (!aiOn()) return null;
    for (const model of (models || ['gpt-4o-mini', 'gpt-4o'])) {
        const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), ms || 40000);
        try {
            const body = { model: model, temperature: 0.2, messages: [{ role: 'system', content: sys }, { role: 'user', content: user }] }; if (json) body.response_format = { type: 'json_object' };
            const r = await lrAIFetch('https://api.openai.com/v1/chat/completions', { method: 'POST', signal: ctl.signal, hi: true, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + aiKey() }, body: JSON.stringify(body) });
            if (!r.ok) continue;
            const j = await r.json(), tx = String((((j.choices || [])[0] || {}).message || {}).content || '').trim();
            if (!json) { if (tx) return tx; continue; }
            const m = tx.match(/\{[\s\S]*\}/); if (m) return JSON.parse(m[0]);
        } catch (e) { } finally { clearTimeout(to); }
    }
    return null;
}
const lname = (c) => c === 'en' ? 'English' : c === 'auto' ? 'the source language (detect it)' : L(c).n;
async function aiTr(q, sl, tl) {
    const t = await aiCall('You are a professional translator. Translate the user\'s text from ' + lname(sl) + ' into ' + lname(tl) + '. Keep the meaning exact and natural. For a single word give its standard dictionary translation. Reply with the translation only, no quotes, no notes.', q, false, 20000);
    return t ? t.replace(/^["“«]|["”»]$/g, '').trim() : '';
}
/* one call per word and language: the checked translation (Google's candidates are judged against the meaning),
   the word in all 14 languages, 5 graded examples with translations, and the coach notes. Kept on the device. */
const AK = 'lr_dz_p4'; try { localStorage.removeItem('lr_dz_p2'); localStorage.removeItem('lr_dz_p3'); } catch (e) { }
const clean1 = (x) => String(x == null ? '' : x).split('\n')[0].replace(/^["“«]|["”»]$/g, '').trim().slice(0, 80);
async function pack(E, lang) {
    const k = lang + '|' + E.w.toLowerCase(), c = lsJ(AK, {}); if (c[k]) return c[k];
    const ln = L(lang).n, d = E.d, g = E.tr[lang];
    const mean = d && d.m ? d.m.slice(0, 3).map((m) => m.pos + ': ' + m.defs.slice(0, 2).map((x) => x.d).join(' | ')).join('\n') : '(no dictionary entry: it may be a phrase, phrasal verb or idiom)';
    const cand = g && !g.ai ? g.main + (g.alts && g.alts.length ? ' (other options: ' + g.alts.map((a) => a.pos + ': ' + a.w.join(', ')).join('; ') + ')' : '') : '(none)';
    const keys = LANGS.map((l) => '"' + l.c + '":"' + l.n + '"').join(',');
    const sys = 'You are Luna, an expert lexicographer and English teacher. You build a learner\'s dictionary entry. The learner speaks ' + ln + '.\n' +
        'The user message gives the English word, its meanings from a dictionary, and Google Translate\'s ' + ln + ' candidates (they can be wrong or be another sense).\n' +
        'Reply with JSON only:\n{"fix":"correct spelling if the word is misspelled, else empty","kind":"word|phrasal verb|idiom|phrase",' +
        '"best":"the correct ' + ln + ' translation of the MAIN meaning, 1-3 words, exactly as a good bilingual dictionary gives it. If Google\'s first candidate is correct for the main meaning, use it unchanged.",' +
        '"google_ok":true,"tr":{' + keys + '},' +
        '"simple":"one easy English sentence that explains the main meaning","native":"the meaning explained in ' + ln + ', 1-2 short sentences","register":"neutral|formal|informal|slang",' +
        '"def":"a clear learner\'s-dictionary definition of the main meaning in English, one sentence",' +
        '"use":{"when":"in ' + ln + ': in which situations people say or write it, 1-2 sentences","where":["3-5 short places or contexts in ' + ln + ' where it is used (for example: at work, with friends, in emails, in the news, in IELTS essays)"],"who":"in ' + ln + ': who uses it and with whom, one short sentence","avoid":"in ' + ln + ': when NOT to use it or what it can sound like there, one short sentence, empty if nothing","region":"both|UK|US","tone":"in ' + ln + ': 1-3 words on how it sounds (for example: polite, friendly, rude, serious)"},' +
        '"scenes":[{"where":"a short real place or situation in ' + ln + '","en":"one short natural line a person says there using it","tr":"accurate ' + ln + ' translation of that line"}],' +
        '"img":{"wiki":"the exact English Wikipedia article title of the concrete thing, animal, place or object it names, else empty","q":"2-5 plain English words for a stock photo that clearly shows this meaning (for abstract words and phrases: a scene of people that shows it)"},' +
        '"forms":[{"w":"word-family member","p":"part of speech"}],"collocations":["6 natural collocations"],' +
        '"examples":[{"en":"natural example sentence that uses the word in its main meaning","tr":"accurate ' + ln + ' translation of that sentence","lvl":"A2|B1|B2|C1"}],' +
        '"mistakes":[{"wrong":"typical learner mistake","right":"correct version","why":"short reason in ' + ln + '"}],"tip":"a short memory trick in ' + ln + '","ielts":"one IELTS-style sentence using it"}\n' +
        'Rules:\n- MAIN meaning = the most common everyday meaning a learner meets (for "fair": just/reasonable; for "bat": the animal or the sports bat, whichever is more common), not a rare or old sense.\n' +
        '- Keep the part of speech of the main meaning: a verb is translated as a verb in its dictionary form (decide = qaror qilmoq / решать / karar vermek), an adjective as an adjective, a noun as a singular noun.\n' +
        '- A phrasal verb, idiom or phrase is translated as a whole by its real meaning (give up = voz kechmoq / сдаваться / vazgeçmek), never word by word and never only its first word.\n' +
        '- In "tr" replace each language name with that translation in that language and its own script: real words of that language only, never English, never Russian for Kazakh, no transliteration, no explanation, never empty.\n' +
        '- Use the plain standard word a good bilingual dictionary gives, not a rare or invented one.\n' +
        '- Example translations must translate the whole sentence naturally and use the same meaning.\n' +
        '- "google_ok" is false when Google\'s first candidate is wrong for the main meaning or has the wrong part of speech. Give exactly 5 examples from everyday to IELTS level, 2-3 mistakes, up to 5 forms, exactly 3 scenes in 3 different places.\n' +
        '- "use" and "scenes" describe the MAIN meaning as it is really used today; be specific and true, never generic. "img.wiki" only for a concrete noun (apple, bridge, eagle), never for a verb, adjective or phrase.';
    const o = await aiCall(sys, 'Word: ' + E.w + '\nMeanings:\n' + mean + '\nGoogle ' + ln + ' candidates: ' + cand, true, 45000, ['gpt-4o', 'gpt-4o-mini']);
    if (!o || typeof o !== 'object') return null;
    o.best = clean1(o.best); const tr = {}; LANGS.forEach((l) => { const v = clean1(o.tr && o.tr[l.c]); if (v) tr[l.c] = v; }); o.tr = tr;
    o.examples = (Array.isArray(o.examples) ? o.examples : []).filter((x) => x && x.en).slice(0, 5).map((x) => ({ en: String(x.en).trim(), tr: String(x.tr || '').trim(), lvl: String(x.lvl || '').slice(0, 2) }));
    const st = (x, n) => String(x == null ? '' : x).trim().slice(0, n || 400);
    const u = o.use && typeof o.use === 'object' ? o.use : {};
    o.use = { when: st(u.when), where: (Array.isArray(u.where) ? u.where : []).map((x) => st(x, 60)).filter(Boolean).slice(0, 5), who: st(u.who), avoid: st(u.avoid), region: /^(UK|US)$/.test(u.region) ? u.region : '', tone: st(u.tone, 60) };
    o.scenes = (Array.isArray(o.scenes) ? o.scenes : []).filter((x) => x && x.en).slice(0, 3).map((x) => ({ where: st(x.where, 80), en: st(x.en, 240), tr: st(x.tr, 300) }));
    o.def = st(o.def, 300);
    const im = o.img && typeof o.img === 'object' ? o.img : {}; o.img = { wiki: st(im.wiki, 80), q: st(im.q, 80) };
    if (!o.best && !Object.keys(tr).length && !o.examples.length) return null;
    const cc = lsJ(AK, {}); cc[k] = o; const ks = Object.keys(cc); while (ks.length > 120) delete cc[ks.shift()]; lsJSet(AK, cc);
    return o;
}

/* ---------- speech ---------- */
let curAudio = null;
function voiceFor(lang) {
    const s = window.speechSynthesis; if (!s) return null; const vs = s.getVoices() || [], a = lang.toLowerCase(), p = a.slice(0, 2);
    return vs.find((v) => v.lang.replace('_', '-').toLowerCase() === a) || vs.find((v) => v.lang.slice(0, 2).toLowerCase() === p) || null;
}
function stopAll() { try { if (curAudio) curAudio.pause(); } catch (e) { } curAudio = null; try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) { } }
function speak(text, lang, rate, name) {
    try {
        const s = window.speechSynthesis; if (!s) { toast('Speech is not available on this device'); return; }
        const v = voiceFor(lang || 'en-US');
        if (!v && (lang || '').slice(0, 2) !== 'en' && (s.getVoices() || []).length) { toast((name || 'This') + ' voice is not installed on this device'); return; }
        stopAll(); const u = new SpeechSynthesisUtterance(text); u.lang = lang || 'en-US'; u.rate = rate || 1; if (v) u.voice = v; s.speak(u);
    } catch (e) { }
}
function play(url, text, lang, rate) {
    stopAll(); if (!url) { speak(text, lang, rate); return; }
    try { const a = new Audio(url); curAudio = a; a.playbackRate = rate || 1; const fb = () => { if (curAudio === a) { curAudio = null; speak(text, lang, rate); } }; a.onerror = fb; const p = a.play(); if (p && p.catch) p.catch(fb); } catch (e) { speak(text, lang, rate); }
}

/* ---------- saved / recent ---------- */
const saved = () => (U().savedWords || []).map(String);
const isSaved = (w) => saved().some((x) => x.toLowerCase() === String(w).toLowerCase());
function toggleSave(w) {
    const u = U(); u.savedWords = u.savedWords || []; const l = w.toLowerCase(); let i = -1;
    u.savedWords.forEach((x, k) => { if (String(x).toLowerCase() === l) i = k; });
    if (i >= 0) { u.savedWords.splice(i, 1); toast('Removed from My words'); } else { u.savedWords.push(w); toast('Saved to My words ★'); try { pfFeed('save', 'Saved “' + w + '”'); } catch (e) { } }
    try { pfSave(); } catch (e) { } try { updateHeaderUI(); } catch (e) { }
    const c = D.getElementById('saved-words-count'); if (c) c.textContent = u.savedWords.length;
    buzz(10); return i < 0;
}
const recent = () => lsJ('lr_dn_recent', []);
function addRecent(w) { lsSet('lr_dn_recent', JSON.stringify([w].concat(recent().filter((x) => x.toLowerCase() !== w.toLowerCase())).slice(0, 16))); }

/* ---------- style ---------- */
const CSS = `
#dz{--g:#e9b872;--g2:#f6d7a2;--t:#5fd4c4;--bg:#0a0d12;--s1:rgba(255,255,255,.045);--s2:rgba(255,255,255,.075);--ln:rgba(255,255,255,.08);--tx:#e8ecf2;--mu:#8c97a8;--serif:'Iowan Old Style','Palatino Linotype',Palatino,Georgia,'Times New Roman',serif;
 color:var(--tx);position:relative;display:flex;flex-direction:column;min-height:70vh;background:radial-gradient(120% 60% at 80% -10%,rgba(233,184,114,.13),transparent 60%),radial-gradient(90% 50% at -10% 30%,rgba(95,212,196,.09),transparent 60%),linear-gradient(180deg,#0b0f15,#07090d);border-radius:22px;overflow:hidden;font-size:15px;-webkit-tap-highlight-color:transparent}
html.dz-full,html.dz-full body{overflow:hidden!important;overscroll-behavior:none}
html.dz-full #srs-chip,html.dz-full #lr-resume,html.dz-full body>nav{display:none!important}
html.dz-full .mwfc,html.dz-full .mw{z-index:440}
html.dz-full #dz{position:fixed;left:0;right:0;top:var(--dz-top,0px);height:var(--dz-h,100dvh);z-index:420;border-radius:0;min-height:0}
#dz input,#dz textarea{background:transparent!important;border:0!important;box-shadow:none!important;outline:0!important;padding:0;border-radius:0;color:var(--tx)}
#dz button{font:inherit;color:inherit;cursor:pointer;-webkit-user-select:none;user-select:none}
#dz .dz-top{display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top,0px)) 14px 10px;flex:none}
#dz .dz-ib{width:40px;height:40px;border-radius:14px;border:1px solid var(--ln);background:var(--s1);display:grid;place-items:center;flex:none;transition:transform .15s,background .2s}
#dz .dz-ib:active{transform:scale(.92)}
#dz .dz-ttl{flex:1;min-width:0}
#dz .dz-ttl b{display:block;font-family:var(--serif);font-size:21px;letter-spacing:.2px;font-weight:700;background:linear-gradient(90deg,var(--g2),var(--g));-webkit-background-clip:text;background-clip:text;color:transparent}
#dz .dz-ttl small{display:block;color:var(--mu);font-size:12px;margin-top:1px}
#dz .dz-lang{display:flex;align-items:center;gap:6px;height:40px;padding:0 12px;border-radius:14px;border:1px solid rgba(233,184,114,.35);background:rgba(233,184,114,.08);font-weight:600;font-size:13px}
#dz .dz-body{flex:1;min-height:0;display:flex}
#dz .dz-pane{flex:1;min-width:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:4px 14px calc(96px + env(safe-area-inset-bottom,0px))}
#dz .dz-word{display:none}
#dz.dz-w .dz-word{display:block}#dz.dz-w .dz-side{display:none}
@media (min-width:900px){#dz .dz-side{display:block!important;flex:0 0 380px;border-right:1px solid var(--ln)}#dz .dz-word{display:block}#dz.dz-w .dz-side{display:block}#dz .dz-btn.dz-back-w{display:none}#dz .dz-pane{padding-bottom:110px}}
#dz .dz-tabs{position:absolute;left:50%;bottom:calc(12px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);display:flex;gap:4px;padding:6px;border-radius:22px;background:rgba(14,18,26,.86);border:1px solid var(--ln);box-shadow:0 14px 40px rgba(0,0,0,.5);-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);z-index:5}
#dz .dz-tab{border:0;background:transparent;border-radius:16px;padding:8px 14px;display:flex;flex-direction:column;align-items:center;gap:3px;color:var(--mu);font-size:11px;font-weight:600;min-width:66px;transition:color .2s,background .2s}
#dz .dz-tab i{font-size:17px}
#dz .dz-tab.on{color:#14110b;background:linear-gradient(135deg,var(--g2),var(--g));box-shadow:0 6px 20px rgba(233,184,114,.35)}
#dz .dz-sbox{position:relative;margin:4px 0 14px}
#dz .dz-sin{display:flex;align-items:center;gap:8px;height:56px;padding:0 8px 0 16px;border-radius:18px;background:var(--s2);border:1px solid rgba(233,184,114,.28);box-shadow:0 0 0 0 rgba(233,184,114,0);transition:box-shadow .25s,border-color .25s}
#dz .dz-sin:focus-within{border-color:rgba(233,184,114,.7);box-shadow:0 0 0 4px rgba(233,184,114,.12)}
#dz .dz-sin input{flex:1;min-width:0;height:100%;background:transparent;border:0;outline:0;color:var(--tx);font-size:17px}
#dz .dz-sin input::placeholder{color:#6b7587}
#dz .dz-sin .dz-ib{width:40px;height:40px;border-radius:12px;background:transparent;border:0}
#dz .dz-mic.rec{color:#fb7185;animation:dzp 1.2s infinite}
@keyframes dzp{50%{transform:scale(1.12)}}
#dz .dz-sug{position:absolute;left:0;right:0;top:62px;background:#121722;border:1px solid var(--ln);border-radius:16px;overflow:hidden;z-index:6;box-shadow:0 18px 40px rgba(0,0,0,.55)}
#dz .dz-sug button{display:flex;align-items:center;gap:10px;width:100%;text-align:left;border:0;background:transparent;padding:12px 16px;font-size:15px}
#dz .dz-sug button:hover,#dz .dz-sug button.hl{background:var(--s2)}
#dz .dz-sug i{color:var(--mu);width:16px}
#dz .dz-card{background:var(--s1);border:1px solid var(--ln);border-radius:20px;padding:16px;margin:0 0 12px}
#dz .dz-h{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:700;letter-spacing:.9px;text-transform:uppercase;color:var(--mu);margin:0 0 10px}
#dz .dz-h i{color:var(--g)}
#dz .dz-wotd{background:linear-gradient(135deg,rgba(233,184,114,.16),rgba(95,212,196,.08));border-color:rgba(233,184,114,.3);cursor:pointer}
#dz .dz-wotd .w{font-family:var(--serif);font-size:30px;font-weight:700;line-height:1.1}
#dz .dz-chips{display:flex;flex-wrap:wrap;gap:8px}
#dz .dz-chip{border:1px solid var(--ln);background:var(--s1);border-radius:999px;padding:7px 13px;font-size:14px;transition:background .2s,transform .12s}
#dz .dz-chip:active{transform:scale(.95)}
#dz .dz-chip.g{border-color:rgba(233,184,114,.35);color:var(--g2)}
#dz .dz-chip.t{border-color:rgba(95,212,196,.35);color:#a7f3e9}
#dz .dz-chip.r{border-color:rgba(251,113,133,.35);color:#fecdd3}
#dz .dz-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0 0 12px}
#dz .dz-stats div{background:var(--s1);border:1px solid var(--ln);border-radius:16px;padding:10px;text-align:center}
#dz .dz-stats b{display:block;font-size:20px;font-family:var(--serif);color:var(--g2)}
#dz .dz-stats small{color:var(--mu);font-size:11px}
#dz .dz-hero{position:relative;padding:20px 18px 16px;background:linear-gradient(160deg,rgba(233,184,114,.14),rgba(255,255,255,.03) 55%);border-color:rgba(233,184,114,.25)}
#dz .dz-hw{font-family:var(--serif);font-size:40px;font-weight:700;line-height:1.05;letter-spacing:.2px;word-break:break-word;padding-right:50px}
#dz .dz-meta{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 12px}
#dz .dz-tag{font-size:11.5px;font-weight:700;padding:4px 9px;border-radius:999px;background:var(--s2);border:1px solid var(--ln);color:#cbd5e1}
#dz .dz-freq{display:inline-flex;gap:3px;align-items:center}
#dz .dz-freq i{width:6px;height:12px;border-radius:2px;background:rgba(255,255,255,.15)}
#dz .dz-freq i.on{background:var(--t)}
#dz .dz-ph{display:flex;flex-wrap:wrap;gap:8px}
#dz .dz-pb{display:flex;align-items:center;gap:8px;border:1px solid var(--ln);background:rgba(0,0,0,.25);border-radius:14px;padding:8px 12px;font-size:15px}
#dz .dz-pb .ipa{font-family:'Lucida Sans Unicode','Segoe UI',system-ui,sans-serif;color:#f1f5f9}
#dz .dz-pb small{color:var(--mu);font-size:11px;font-weight:700}
#dz .dz-pb i{color:var(--g)}
#dz .dz-acts{display:flex;gap:8px;margin-top:14px;flex-wrap:wrap}
#dz .dz-btn{display:inline-flex;align-items:center;gap:7px;border:1px solid var(--ln);background:var(--s2);border-radius:14px;padding:10px 14px;font-weight:600;font-size:14px;transition:transform .12s}
#dz .dz-btn:active{transform:scale(.95)}
#dz .dz-btn.pri{background:linear-gradient(135deg,var(--g2),var(--g));color:#17120a;border:0;box-shadow:0 8px 22px rgba(233,184,114,.28)}
#dz .dz-btn.on{border-color:rgba(233,184,114,.6);color:var(--g2)}
#dz .dz-star{position:absolute;right:14px;top:16px;width:44px;height:44px;border-radius:14px;border:1px solid var(--ln);background:rgba(0,0,0,.25);font-size:19px;color:var(--mu)}
#dz .dz-star.on{color:var(--g);border-color:rgba(233,184,114,.5)}
#dz .dz-tr .main{font-size:24px;font-weight:700;line-height:1.25}
#dz .dz-tr .rm{color:var(--mu);font-size:13px;margin-top:2px}
#dz .dz-alt{margin-top:10px}
#dz .dz-alt small{display:block;color:var(--t);font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.7px;margin:8px 0 5px}
#dz .dz-nav{position:sticky;top:-4px;z-index:3;display:flex;gap:6px;overflow-x:auto;padding:8px 0 10px;margin:0 -2px 2px;background:linear-gradient(180deg,#0a0d12 75%,transparent);scrollbar-width:none}
#dz .dz-nav::-webkit-scrollbar{display:none}
#dz .dz-nav button{flex:none;border:1px solid var(--ln);background:var(--s1);border-radius:999px;padding:6px 12px;font-size:13px;font-weight:600;color:#cbd5e1}
#dz .dz-pos{display:inline-block;font-family:var(--serif);font-style:italic;color:var(--g2);font-size:17px;margin:4px 0 8px}
#dz ol.dz-defs{margin:0 0 6px;padding:0;list-style:none;counter-reset:d}
#dz ol.dz-defs li{counter-increment:d;position:relative;padding:0 0 12px 30px;line-height:1.5}
#dz ol.dz-defs li:before{content:counter(d);position:absolute;left:0;top:1px;width:21px;height:21px;border-radius:7px;background:rgba(233,184,114,.15);color:var(--g2);font-size:12px;font-weight:700;display:grid;place-items:center}
#dz .dz-ex{display:block;margin-top:6px;padding:8px 10px;border-left:3px solid var(--t);background:rgba(95,212,196,.06);border-radius:0 10px 10px 0;color:#d6dde7;font-style:italic;cursor:pointer}
#dz .dz-ex .x{display:block;font-style:normal;color:#a7f3e9;font-size:13.5px;margin-top:4px}
#dz .dz-ex .s{float:right;color:var(--t);font-style:normal;margin-left:8px}
#dz .dz-lg{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
#dz .dz-lgi{display:flex;align-items:center;gap:10px;border:1px solid var(--ln);background:rgba(0,0,0,.2);border-radius:14px;padding:10px;text-align:left;min-width:0}
#dz .dz-lgi .f{font-size:22px;flex:none}
#dz .dz-lgi span{min-width:0}
#dz .dz-lgi b{display:block;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#dz .dz-lgi small{color:var(--mu);font-size:11px}
#dz .dz-coach{background:linear-gradient(160deg,rgba(95,212,196,.12),rgba(255,255,255,.03) 60%);border-color:rgba(95,212,196,.28)}
#dz .dz-coach p{margin:0 0 8px;line-height:1.55}
#dz .dz-mist{display:grid;gap:8px;margin:6px 0 10px}
#dz .dz-mist div{border-radius:12px;background:rgba(0,0,0,.22);padding:9px 11px;font-size:14px;line-height:1.45}
#dz .dz-mist s{color:#fda4af}
#dz .dz-mist b{color:#86efac}
#dz .dz-tip{border-radius:14px;background:rgba(233,184,114,.1);border:1px dashed rgba(233,184,114,.4);padding:10px 12px;font-size:14px}
#dz .dz-img{padding:10px}
#dz .dz-img[hidden]{display:none}
#dz .dz-ph0{height:200px;margin:0;border-radius:14px}
#dz .dz-pic{border-radius:14px;overflow:hidden;background:rgba(0,0,0,.3);aspect-ratio:16/10;max-height:340px;width:100%}
#dz .dz-pic img{width:100%;height:100%;object-fit:cover;display:block;outline:1px solid rgba(255,255,255,.08);outline-offset:-1px}
#dz .dz-pics{display:flex;gap:6px;margin-top:8px;overflow-x:auto;scrollbar-width:none}
#dz .dz-pics::-webkit-scrollbar{display:none}
#dz .dz-pics button{flex:none;width:58px;height:44px;padding:0;border-radius:10px;overflow:hidden;border:2px solid transparent;background:rgba(0,0,0,.3);opacity:.7;transition:opacity .2s,border-color .2s}
#dz .dz-pics button.on{border-color:var(--g);opacity:1}
#dz .dz-pics img{width:100%;height:100%;object-fit:cover;display:block}
#dz .dz-cr{color:var(--mu);font-size:11.5px;margin-top:7px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#dz .dz-cr a{color:var(--mu)}
#dz .dz-use{background:linear-gradient(160deg,rgba(96,165,250,.11),rgba(255,255,255,.03) 60%);border-color:rgba(96,165,250,.26)}
#dz .dz-def{font-size:16px;line-height:1.5;margin:0 0 4px;color:#e8edf3;text-wrap:pretty}
#dz .dz-ui{display:flex;gap:11px;padding:9px 0;border-top:1px solid var(--ln)}
#dz .dz-ui>i{flex:none;width:30px;height:30px;border-radius:10px;display:grid;place-items:center;background:rgba(96,165,250,.14);color:#93c5fd;font-size:14px;margin-top:2px}
#dz .dz-ui.no>i{background:rgba(251,113,133,.14);color:#fda4af}
#dz .dz-ui>div{min-width:0;flex:1}
#dz .dz-ui small{display:block;color:var(--mu);font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.7px;margin-bottom:3px}
#dz .dz-ui p{margin:0;line-height:1.5;font-size:14.5px;text-wrap:pretty}
#dz .dz-scn{margin:0 0 10px}
#dz .dz-scn>b{display:block;font-size:13px;color:#93c5fd;margin-bottom:2px}
#dz .dz-scn>b i{font-size:11px}
#dz .dz-sk{border-radius:10px;height:14px;margin:8px 0;background:linear-gradient(90deg,rgba(255,255,255,.05),rgba(255,255,255,.12),rgba(255,255,255,.05));background-size:200% 100%;animation:dzs 1.1s linear infinite}
@keyframes dzs{to{background-position:-200% 0}}
#dz .dz-mu{color:var(--mu);font-size:13.5px;line-height:1.5}
#dz .dz-say{display:flex;align-items:center;gap:12px;margin-top:12px;padding:10px 12px;border-radius:14px;background:rgba(0,0,0,.25);border:1px solid var(--ln)}
#dz .dz-say .sc{font-family:var(--serif);font-size:26px;font-weight:700;min-width:58px;text-align:center}
#dz .dz-empty{text-align:center;padding:40px 16px;color:var(--mu)}
#dz .dz-empty .big{font-family:var(--serif);font-size:56px;color:var(--g);opacity:.8;line-height:1}
#dz .dz-ta{width:100%;min-height:120px;resize:vertical;background:transparent;border:0;outline:0;color:var(--tx);font-size:18px;line-height:1.45}
#dz .dz-pair{display:flex;align-items:center;gap:8px;margin:4px 0 12px}
#dz .dz-pair .dz-btn{flex:1;justify-content:center}
#dz .dz-out{font-size:19px;line-height:1.5;min-height:40px;white-space:pre-wrap}
#dz .dz-row{display:flex;align-items:center;gap:10px;padding:11px 0;border-bottom:1px solid var(--ln)}
#dz .dz-row:last-child{border-bottom:0}
#dz .dz-row .w{flex:1;min-width:0;text-align:left;border:0;background:transparent;padding:0}
#dz .dz-row .w b{display:block;font-family:var(--serif);font-size:18px}
#dz .dz-row .w small{display:block;color:var(--mu);font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#dz .dz-row .dz-ib{width:36px;height:36px;border-radius:11px}
#dz .dz-fin{display:flex;align-items:center;gap:8px;height:46px;padding:0 12px;border-radius:14px;background:var(--s2);border:1px solid var(--ln);margin:0 0 12px}
#dz .dz-fin input{flex:1;background:transparent;border:0;outline:0;color:var(--tx);font-size:15px}
#dz .dz-q{font-family:var(--serif);font-size:34px;font-weight:700;text-align:center;margin:10px 0 4px;word-break:break-word}
#dz .dz-opts{display:grid;gap:8px;margin-top:14px}
#dz .dz-opt{border:1px solid var(--ln);background:var(--s1);border-radius:16px;padding:14px;font-size:16px;font-weight:600;text-align:left;transition:transform .12s,background .2s,border-color .2s}
#dz .dz-opt.ok{background:rgba(52,211,153,.16);border-color:#34d399}
#dz .dz-opt.no{background:rgba(251,113,133,.14);border-color:#fb7185;animation:dzsh .35s}
@keyframes dzsh{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
#dz .dz-bar{height:6px;border-radius:9px;background:var(--s2);overflow:hidden;margin:4px 0 8px}
#dz .dz-bar i{display:block;height:100%;background:linear-gradient(90deg,var(--t),var(--g));transition:width .3s}
#dz .dz-sheet{position:absolute;inset:0;z-index:9;background:rgba(3,5,8,.6);display:flex;align-items:flex-end;justify-content:center;animation:dzf .2s}
#dz .dz-sheet>div{width:100%;max-width:560px;max-height:78%;overflow-y:auto;background:#10151e;border:1px solid var(--ln);border-radius:24px 24px 0 0;padding:16px 14px calc(16px + env(safe-area-inset-bottom,0px));animation:dzu .28s cubic-bezier(.2,.9,.3,1)}
@keyframes dzf{from{opacity:0}}@keyframes dzu{from{transform:translateY(40px);opacity:.4}}
#dz .dz-lrow{display:flex;align-items:center;gap:12px;width:100%;border:0;background:transparent;border-radius:14px;padding:11px 12px;text-align:left}
#dz .dz-lrow.on{background:rgba(233,184,114,.12);color:var(--g2)}
#dz .dz-lrow .f{font-size:24px}
#dz .dz-lrow small{color:var(--mu);margin-left:auto}
#dz .dz-fade{animation:dzin .32s ease both}
@keyframes dzin{from{opacity:0;transform:translateY(8px)}}
@media (prefers-reduced-motion:reduce){#dz *{animation:none!important;transition:none!important}}
[dir=rtl].dz-rtl{text-align:right}
`;

/* ---------- shell ---------- */
let root, side, pane;
function shell() {
    const st = D.createElement('style'); st.id = 'dz-css'; st.textContent = CSS; D.head.appendChild(st);
    root = D.createElement('div'); root.id = 'dz';
    root.innerHTML = '<div class="dz-top"><button type="button" class="dz-ib" data-a="back" aria-label="Back"><i class="fa-solid fa-arrow-left"></i></button>' +
        '<div class="dz-ttl"><b>Dictionary</b><small id="dz-sub">English · 14 languages</small><span id="saved-words-count" hidden>' + saved().length + '</span></div>' +
        '<button type="button" class="dz-lang" data-a="lang" aria-label="Translation language"><span id="dz-lf"></span><i class="fa-solid fa-chevron-down" style="font-size:10px;opacity:.7"></i></button></div>' +
        '<div class="dz-body"><div class="dz-pane dz-side" id="dz-side"></div><div class="dz-pane dz-word" id="dz-word"></div></div>' +
        '<nav class="dz-tabs" role="tablist">' + [['search', 'fa-magnifying-glass', 'Search'], ['tr', 'fa-language', 'Translate'], ['saved', 'fa-bookmark', 'My words'], ['quiz', 'fa-bolt', 'Practice']]
            .map((t) => '<button type="button" class="dz-tab" role="tab" data-a="tab" data-t="' + t[0] + '"><i class="fa-solid ' + t[1] + '"></i>' + t[2] + '</button>').join('') + '</nav>';
    side = $('#dz-side', root); pane = $('#dz-word', root);
    root.addEventListener('click', onClick);
    root.addEventListener('input', onInput);
    root.addEventListener('keydown', onKey);
    return root;
}
function paintLang() { const l = L(S.lang); const e = $('#dz-lf', root); if (e) e.textContent = l.f + ' ' + l.nn; }
function setTab(t) {
    if (t !== 'quiz') qStop();
    S.tab = t; lsSet('lr_dz_tab', t); $$('.dz-tab', root).forEach((b) => b.classList.toggle('on', b.dataset.t === t));
    if (innerWidth < 900) closeWord(true);
    if (t === 'search') home(); else if (t === 'tr') trView(); else if (t === 'saved') savedView(); else if (t === 'quiz') quizHome();
    side.scrollTop = 0;
}

/* ---------- Search tab ---------- */
function searchBox(v) {
    return '<div class="dz-sbox"><div class="dz-sin"><i class="fa-solid fa-magnifying-glass" style="color:var(--g)"></i>' +
        '<input id="dict-search-input" type="text" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Search any English word or phrase" value="' + esc(v || '') + '">' +
        '<button type="button" class="dz-ib" data-a="clear" aria-label="Clear"' + (v ? '' : ' hidden') + '><i class="fa-solid fa-xmark"></i></button>' +
        ((window.SpeechRecognition || window.webkitSpeechRecognition) ? '<button type="button" class="dz-ib dz-mic" data-a="mic" aria-label="Say a word"><i class="fa-solid fa-microphone"></i></button>' : '') +
        '</div><div class="dz-sug" id="dz-sug" hidden></div></div>';
}
function wotd() {
    /* the same word as the Hub's "Word of the day" */
    try { if (typeof window.hbWodWord === 'function') { const w = window.hbWodWord(); if (w) return [(typeof miniLvl !== 'undefined' && miniLvl[w]) || 'B1', w]; } } catch (e) { }
    const u = U(), lv = String(u.level || 'B1').slice(0, 2), d = new Date(), n = d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate();
    const pool = WOTD.filter((x) => x[0] >= lv).length ? WOTD.filter((x) => x[0] >= lv) : WOTD;
    return pool[n % pool.length];
}
function home() {
    if (S.tab !== 'search') return;
    const r = recent(), wd = wotd(), sv = saved(), u = U();
    const lv = String(u.level || '').slice(0, 2);
    side.innerHTML = searchBox(S.w && innerWidth >= 900 ? S.w : '') +
        '<div class="dz-stats dz-fade"><div><b>' + sv.length + '</b><small>saved</small></div><div><b>' + Object.keys(EC).length + '</b><small>opened</small></div><div><b>14</b><small>languages</small></div></div>' +
        '<div class="dz-card dz-wotd dz-fade" data-a="open" data-w="' + esc(wd[1]) + '"><div class="dz-h"><i class="fa-solid fa-sun"></i> Word of the day</div><div class="w">' + esc(wd[1]) + '</div>' +
        '<div class="dz-mu" style="margin-top:6px"><span class="dz-tag" style="background:' + LVC[wd[0]] + '22;color:' + LVC[wd[0]] + ';border-color:' + LVC[wd[0]] + '55">' + wd[0] + '</span> &nbsp;Tap to see meaning, sound and examples</div></div>' +
        (r.length ? '<div class="dz-card dz-fade"><div class="dz-h"><i class="fa-solid fa-clock-rotate-left"></i> Recent <button type="button" data-a="rclear" style="margin-left:auto;border:0;background:none;color:var(--mu);font-size:11px;letter-spacing:.5px">CLEAR</button></div><div class="dz-chips">' +
            r.map((w) => '<button type="button" class="dz-chip" data-a="open" data-w="' + esc(w) + '">' + esc(w) + '</button>').join('') + '</div></div>' : '') +
        '<div class="dz-card dz-fade"><div class="dz-h"><i class="fa-solid fa-wand-magic-sparkles"></i> Try ' + (lv ? 'words for ' + lv + ' and up' : 'these') + '</div><div class="dz-chips">' +
        WOTD.filter((x) => !lv || x[0] >= lv).slice((new Date().getDate() * 3) % 20, (new Date().getDate() * 3) % 20 + 10).map((x) => '<button type="button" class="dz-chip g" data-a="open" data-w="' + x[1] + '">' + x[1] + '</button>').join('') + '</div></div>' +
        '<div class="dz-card dz-fade"><div class="dz-h"><i class="fa-solid fa-circle-info"></i> Tips</div><div class="dz-mu">Type a word, a phrasal verb (<b>give up</b>) or an idiom (<b>break the ice</b>). A whole sentence opens in Translate. Tap the 🎤 to say a word. Words you open are kept on this device and work offline.</div></div>';
    if (innerWidth >= 900 && !S.E) wordEmpty();
}
function wordEmpty() { pane.innerHTML = '<div class="dz-empty"><div class="big">Aa</div><p style="margin-top:12px">Search a word to see its sound, meanings, examples and 14 translations.</p></div>'; }

let sugT = 0, sugI = -1;
function onInput(e) {
    const t = e.target;
    if (t.id === 'dict-search-input') {
        const v = t.value, c = $('[data-a="clear"]', root); if (c) c.hidden = !v;
        clearTimeout(sugT); const q = v.trim(); sugI = -1;
        if (q.length < 2) { hideSug(); return; }
        sugT = setTimeout(() => {
            const my = ++S.sugTok, loc = recent().concat(saved(), WOTD.map((x) => x[1])).filter((w, i, a) => a.indexOf(w) === i && w.toLowerCase().startsWith(q.toLowerCase())).slice(0, 3);
            paintSug(loc, q);
            if (navigator.onLine !== false) suggest(q).then((a) => { if (my !== S.sugTok) return; paintSug(loc.concat(a.filter((x) => loc.indexOf(x) < 0)).slice(0, 8), q); });
        }, 140);
    } else if (t.id === 'dz-ta') trInput();
    else if (t.id === 'dz-find') savedList(t.value);
}
function paintSug(a, q) {
    const s = $('#dz-sug', root); if (!s) return;
    if (!a.length) { hideSug(); return; }
    s.innerHTML = a.map((w) => '<button type="button" data-a="open" data-w="' + esc(w) + '"><i class="fa-solid ' + (recent().indexOf(w) >= 0 ? 'fa-clock-rotate-left' : 'fa-magnifying-glass') + '"></i><span>' + esc(w).replace(new RegExp('^(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'i'), '<b>$1</b>') + '</span></button>').join('');
    s.hidden = false;
}
function hideSug() { S.sugTok++; const s = $('#dz-sug', root); if (s) { s.hidden = true; s.innerHTML = ''; } }
function onKey(e) {
    const t = e.target;
    if (t.id === 'dict-search-input') {
        const s = $('#dz-sug', root), bs = s && !s.hidden ? $$('button', s) : [];
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { if (!bs.length) return; e.preventDefault(); sugI = (sugI + (e.key === 'ArrowDown' ? 1 : -1) + bs.length) % bs.length; bs.forEach((b, i) => b.classList.toggle('hl', i === sugI)); return; }
        if (e.key === 'Enter') { e.preventDefault(); const w = sugI >= 0 && bs[sugI] ? bs[sugI].dataset.w : t.value; search(w); }
        else if (e.key === 'Escape') hideSug();
    } else if (t.id === 'dz-spell' && e.key === 'Enter') { e.preventDefault(); quizAnswer(t.value); }
}

/* ---------- search / word page ---------- */
const isSentence = (q) => q.split(/\s+/).length > 6 || (/[.!?]$/.test(q.trim()) && q.split(/\s+/).length > 4 && /^[A-Z]/.test(q.trim())) || /[.!?,;:]/.test(q.replace(/[.!?]+$/, '')) && q.split(/\s+/).length > 2;
function search(q) {
    q = String(q || '').replace(/\s+/g, ' ').trim(); clearTimeout(sugT); hideSug(); if (innerWidth < 900) { const i = $('#dict-search-input', root); if (i) i.blur(); }
    if (!q) return;
    if (!isSentence(q) && q.split(/\s+/).length > 1) q = q.replace(/[.!?]+$/, '').trim();
    if (isSentence(q)) { S.trText = q; S.dir = /[a-z]/i.test(q) && !/[^\x00-\x7F’‘“”–—]/.test(q) ? 'en>x' : 'x>en'; lsSet('lr_dn_dir', S.dir); setTab('tr'); return; }
    if (!/[a-z]/i.test(q) || /[^\x00-\x7F’'‘–-]/.test(q)) { foreign(q); return; }
    openWord(q);
}
/* a word typed in another language: translate it to English, then open the English word */
async function foreign(q) {
    showWord(); pane.innerHTML = skel();
    try { const r = await gt(q, 'auto', 'en'); const w = r.main.replace(/[.!?]$/, '').trim(); if (w.split(/\s+/).length <= 6) { toast('“' + q + '” → ' + w); openWord(w); return; } S.trText = q; S.dir = 'x>en'; setTab('tr'); }
    catch (e) { pane.innerHTML = offCard(q); }
}
/* an open word is one history step: the phone's Back returns to the search screen, not out of the Dictionary */
let wDone = null, wExt = 0;   // wExt: the word was opened from outside the Dictionary (Hub word of the day), so Back returns there
function showWord() { if (!root.classList.contains('dz-w') && !wDone && window.lrSheetBack) { const ext = wExt; wDone = window.lrSheetBack(() => root.classList.contains('dz-w'), () => { closeWord(); if (ext) setTimeout(() => { try { if (document.body.dataset.lrView === 'dictionary') history.back(); } catch (e) { } }, 0); }); } wExt = 0; root.classList.add('dz-w'); pane.scrollTop = 0; }
function closeWord(silent) { if (wDone) { const d = wDone; wDone = null; d(silent); } root.classList.remove('dz-w'); stopAll(); if (!silent && S.tab === 'search') home(); }
function skel() { return '<div class="dz-card dz-hero"><div class="dz-sk" style="height:40px;width:60%"></div><div class="dz-sk" style="width:40%"></div><div class="dz-sk" style="width:70%"></div></div><div class="dz-card"><div class="dz-sk" style="width:30%"></div><div class="dz-sk" style="height:26px;width:55%"></div></div><div class="dz-card"><div class="dz-sk"></div><div class="dz-sk" style="width:85%"></div><div class="dz-sk" style="width:65%"></div></div>'; }
function offCard(w) {
    const have = Object.keys(EC).slice(-12).reverse();
    return '<button type="button" class="dz-btn dz-back-w" data-a="wback" style="margin-bottom:12px"><i class="fa-solid fa-arrow-left"></i> Back</button><div class="dz-card"><div class="dz-h"><i class="fa-solid fa-wifi" style="color:#fb7185"></i> No internet</div><p class="dz-mu">“' + esc(w) + '” needs the internet the first time you open it. Words you opened before work offline:</p>' +
        (have.length ? '<div class="dz-chips" style="margin-top:10px">' + have.map((x) => '<button type="button" class="dz-chip" data-a="open" data-w="' + esc(EC[x].w || x) + '">' + esc(EC[x].w || x) + '</button>').join('') + '</div>' : '') + '</div>';
}

function openWord(q) {
    const my = ++S.tok, lang = S.lang; S.w = q; stopAll();
    if (S.tab !== 'search') { S.tab = 'search'; lsSet('lr_dz_tab', 'search'); $$('.dz-tab', root).forEach((b) => b.classList.toggle('on', b.dataset.t === 'search')); home(); }
    const inp = $('#dict-search-input', root); if (inp && innerWidth >= 900) inp.value = q;
    showWord();
    let E = eGet(q) || { w: q, t: Date.now() };
    S.E = E; E.tr = E.tr || {}; E.ex = E.ex || {}; E.ai = E.ai || {}; E.xt = E.xt || {};
    /* entries saved by the first version: old coach notes without checked translations, and unchecked translations, are redone */
    if (navigator.onLine !== false) {
        Object.keys(E.ai).forEach((c) => { if (!E.ai[c] || !E.ai[c].tr || (!E.ai[c].use && aiOn())) delete E.ai[c]; });
        if (E.tr[lang] && !E.tr[lang].chk && !E.ai[lang]) delete E.tr[lang];
        if (!E.ai[lang]) delete E.all;
    }
    const off = navigator.onLine === false;
    if (off && !E.d && !E.tr[lang]) { pane.innerHTML = offCard(q); return; }
    paintWord(E);
    addRecent(q);
    try { logLookup(q); } catch (e) { }
    if (off) return;
    const done = () => { if (my === S.tok) { E.t = Date.now(); ePut(q, E); } };
    const jobs = [], first = [];
    if (E.d === undefined || (E.d === null && Date.now() - (E.dt || 0) > 864e5)) { const j = dictApi(q).then((d) => { E.d = d; E.dt = Date.now(); if (d && d.word) E.w = d.word; if (my === S.tok) { paintHero(E); paintMeanings(E); paintMore(E); fillEx(E); } }, () => { if (my === S.tok) { paintHero(E); paintMeanings(E); } }); jobs.push(j); first.push(j); }
    if (!E.tr[lang] || E.tr[lang].ai) { const j = trWord(q, lang).then((r) => { if (!(E.ai[lang] && E.tr[lang] && E.tr[lang].chk)) E.tr[lang] = r; if (my === S.tok) paintTr(E); }, () => { if (my === S.tok) paintTr(E, !E.ai[lang]); }); jobs.push(j); first.push(j); }
    if (!E.lv) jobs.push(levelOf(q).then((l) => { E.lv = l || ''; if (my === S.tok) paintHero(E); }));
    if (!E.x) jobs.push(extras(q).then((x) => { E.x = x; if (my === S.tok) { paintHero(E); paintMore(E); } }));
    if (!E.ex[lang]) jobs.push(tatoeba(q, lang).then((a) => { E.ex[lang] = a; if (my === S.tok) { paintEx(E); fillEx(E); } }));
    /* Luna checks the translation and writes examples as soon as the dictionary and Google have answered */
    if (E.ai[lang] && !(E.im && E.im.a && E.im.a.length)) findImg(E, E.ai[lang].img, my);
    /* Luna can take a while: the picture does not wait longer than 8 s for her search words */
    if (!E.ai[lang]) setTimeout(() => { if (my === S.tok && !imBusy.has(E.w.toLowerCase()) && !(E.im && E.im.a && E.im.a.length) && !E.ai[lang]) findImg(E, null, my); }, 8000);
    if (!E.ai[lang]) { const p = Promise.race([Promise.all(first.map((x) => x.catch(() => 0))), new Promise((r) => setTimeout(r, 4000))]).then(() => runPack(E, lang, my)); jobs.push(p); }
    Promise.all(jobs).then(done, done);
}
/* the word's translation: Google first, a second try after a short pause, then the free fallback (inside gt) */
function trWord(q, lang, ai) { return gt(q, 'en', lang, 6000, true).catch(() => new Promise((r) => setTimeout(r, 900)).then(() => gt(q, 'en', lang, 8000, !ai))); }
function paintWord(E) {
    const l = L(S.lang);
    pane.innerHTML = '<button type="button" class="dz-btn dz-back-w" data-a="wback" style="margin-bottom:12px"><i class="fa-solid fa-arrow-left"></i> Search</button>' +
        '<div class="dz-card dz-hero dz-fade" id="dz-hero"></div>' +
        '<div class="dz-nav" id="dz-nav"><button type="button" data-a="jump" data-s="dz-trc">' + l.f + ' Translation</button><button type="button" data-a="jump" data-s="dz-use">When &amp; where</button><button type="button" data-a="jump" data-s="dz-mean">Meanings</button><button type="button" data-a="jump" data-s="dz-exs">Examples</button><button type="button" data-a="jump" data-s="dz-all">14 languages</button><button type="button" data-a="jump" data-s="dz-coach">Luna coach</button><button type="button" data-a="jump" data-s="dz-more">Related</button></div>' +
        '<div class="dz-card dz-img dz-fade" id="dz-img"></div>' +
        '<div class="dz-card dz-tr dz-fade" id="dz-trc"></div>' +
        '<div class="dz-card dz-use dz-fade" id="dz-use"></div>' +
        '<div id="dz-mean"></div>' +
        '<div class="dz-card dz-fade" id="dz-exs"></div>' +
        '<div class="dz-card dz-fade" id="dz-all"></div>' +
        '<div class="dz-card dz-coach dz-fade" id="dz-coach"></div>' +
        '<div id="dz-more"></div>';
    paintHero(E); paintImg(E); paintTr(E); paintUse(E); paintMeanings(E); paintEx(E); paintAll(E); paintCoach(E); paintMore(E);
}
function freqBars(f) { const n = f >= 100 ? 5 : f >= 20 ? 4 : f >= 5 ? 3 : f >= 1 ? 2 : f > 0 ? 1 : 0; return n ? '<span class="dz-tag dz-freq" title="How common">' + [1, 2, 3, 4, 5].map((i) => '<i class="' + (i <= n ? 'on' : '') + '"></i>').join('') + '&nbsp;' + ['', 'Rare', 'Uncommon', 'Common', 'Very common', 'Essential'][n] + '</span>' : ''; }
function paintHero(E) {
    const el = $('#dz-hero', root); if (!el) return; const d = E.d, x = E.x || {}, w = (d && d.word) || E.w;
    const ph = [];
    if (d && d.us) ph.push(['US', d.us.t || d.ipa, d.us.a, 'en-US']);
    if (d && d.uk) ph.push(['UK', d.uk.t || d.ipa, d.uk.a, 'en-GB']);
    if (!ph.length) ph.push(['US', d && d.ipa || '', '', 'en-US'], ['UK', d && d.ipa || '', '', 'en-GB']);
    const lv = E.lv && LVC[E.lv] ? E.lv : '';
    el.innerHTML = '<button type="button" class="dz-star' + (isSaved(w) ? ' on' : '') + '" data-a="save" aria-label="Save word"><i class="fa-' + (isSaved(w) ? 'solid' : 'regular') + ' fa-star"></i></button>' +
        '<div class="dz-hw">' + esc(w) + '</div>' +
        '<div class="dz-meta">' + (lv ? '<span class="dz-tag" style="background:' + LVC[lv] + '22;color:' + LVC[lv] + ';border-color:' + LVC[lv] + '55">' + lv + ' · ' + LVN[lv] + '</span>' : '') +
        (d && d.m ? d.m.slice(0, 3).map((m) => '<span class="dz-tag">' + esc(POS[m.pos] || m.pos) + '</span>').join('') : '') +
        (x.syl ? '<span class="dz-tag">' + x.syl + ' syllable' + (x.syl > 1 ? 's' : '') + '</span>' : '') + freqBars(x.f || 0) + '</div>' +
        '<div class="dz-ph">' + ph.map((p, i) => '<button type="button" class="dz-pb" data-a="pron" data-i="' + i + '"><small>' + p[0] + '</small><span class="ipa">' + esc(p[1] || '—') + '</span><i class="fa-solid fa-volume-high"></i></button>').join('') +
        '<button type="button" class="dz-pb" data-a="slow" aria-label="Slow"><i class="fa-solid fa-volume-low"></i><small>SLOW 0.6×</small></button></div>' +
        '<div class="dz-acts">' + ((window.SpeechRecognition || window.webkitSpeechRecognition) ? '<button type="button" class="dz-btn pri" data-a="sayit"><i class="fa-solid fa-microphone"></i> Say it</button>' : '') +
        '<button type="button" class="dz-btn" data-a="copy"><i class="fa-regular fa-copy"></i> Copy</button><button type="button" class="dz-btn" data-a="share"><i class="fa-solid fa-share-nodes"></i> Share</button></div>' +
        '<div id="dz-sayr"></div>';
    E._ph = ph;
}
function paintTr(E, fail) {
    const el = $('#dz-trc', root); if (!el) return; const l = L(S.lang), r = E.tr[S.lang], P = E.ai[S.lang];
    if (!r) { el.innerHTML = '<div class="dz-h"><span>' + l.f + '</span> ' + esc(l.n) + '</div>' + (fail && !S.packing ? '<div class="dz-mu">Translation is not available right now. <button type="button" class="dz-chip" data-a="retry">Try again</button></div>' : '<div class="dz-sk" style="height:24px;width:50%"></div>'); return; }
    const badge = r.chk ? '<span class="dz-tag" style="color:#86efac;border-color:rgba(134,239,172,.4);text-transform:none;letter-spacing:0" title="Luna checked this translation against the meaning"><i class="fa-solid fa-circle-check"></i> Checked</span>' : (S.packing === E ? '<span class="dz-tag" style="text-transform:none;letter-spacing:0"><i class="fa-solid fa-spinner fa-spin"></i> Checking…</span>' : '');
    el.innerHTML = '<div class="dz-h"><span>' + l.f + '</span> ' + esc(l.n) + ' ' + badge + '<button type="button" data-a="lang" style="margin-left:auto;border:0;background:none;color:var(--g);font-size:11px;letter-spacing:.5px">CHANGE</button></div>' +
        '<div style="display:flex;align-items:flex-start;gap:10px"><div style="flex:1;min-width:0"' + (l.rtl ? ' dir="rtl"' : '') + '><div class="main">' + esc(r.main) + '</div>' + (r.rm ? '<div class="rm">' + esc(r.rm) + '</div>' : '') + '</div>' +
        '<button type="button" class="dz-ib" data-a="trsay" aria-label="Listen"><i class="fa-solid fa-volume-high"></i></button></div>' +
        (P && P.native ? '<p class="dz-mu" style="margin-top:8px"' + (l.rtl ? ' dir="rtl"' : '') + '>' + esc(P.native) + '</p>' : '') +
        (r.alts && r.alts.length ? '<div class="dz-alt">' + r.alts.slice(0, 4).map((a) => '<small>' + esc(a.pos) + '</small><div class="dz-chips">' + a.w.map((x) => '<span class="dz-chip t">' + esc(x) + '</span>').join('') + '</div>').join('') + '</div>' : '');
}
function paintMeanings(E) {
    const el = $('#dz-mean', root); if (!el) return; const d = E.d;
    if (d === undefined) { el.innerHTML = '<div class="dz-card"><div class="dz-sk" style="width:25%"></div><div class="dz-sk"></div><div class="dz-sk" style="width:80%"></div></div>'; return; }
    if (!d) { el.innerHTML = '<div class="dz-card"><div class="dz-h"><i class="fa-solid fa-book-open"></i> Meaning</div><p class="dz-mu">No dictionary entry for “' + esc(E.w) + '” (it may be a phrase, an idiom or a name). Its meaning, and when and where it is used, are explained above.</p></div>'; return; }
    el.innerHTML = d.m.map((m, mi) => '<div class="dz-card dz-fade"><span class="dz-pos">' + esc(m.pos) + '</span><ol class="dz-defs">' + m.defs.map((x, di) => '<li>' + esc(x.d) +
        (x.e ? '<span class="dz-ex" data-a="exsay" data-t="' + esc(x.e) + '"><span class="s"><i class="fa-solid fa-volume-high"></i></span>' + mark(x.e, E.w) + '<span class="x" data-x="' + esc(x.e) + '"' + (L(S.lang).rtl ? ' dir="rtl"' : '') + '>' + esc((E.xt[S.lang] || {})[x.e] || '') + '</span></span>' : '') + '</li>').join('') + '</ol>' +
        (m.syn.length ? '<div class="dz-alt"><small>Synonyms</small><div class="dz-chips">' + m.syn.slice(0, 10).map((s) => '<button type="button" class="dz-chip g" data-a="open" data-w="' + esc(s) + '">' + esc(s) + '</button>').join('') + '</div></div>' : '') +
        (m.ant.length ? '<div class="dz-alt"><small style="color:#fda4af">Opposites</small><div class="dz-chips">' + m.ant.slice(0, 8).map((s) => '<button type="button" class="dz-chip r" data-a="open" data-w="' + esc(s) + '">' + esc(s) + '</button>').join('') + '</div></div>' : '') + '</div>').join('');
}
function mark(t, w) { const s = esc(t), b = String(w).toLowerCase().split(' ')[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&').slice(0, Math.max(3, w.length - 2)); try { return s.replace(new RegExp('\\b(' + b + '[a-z]*)', 'ig'), '<b style="color:var(--g2);font-style:normal">$1</b>'); } catch (e) { return s; } }
function exItems(E) {
    const P = E.ai[S.lang], seen = {}, out = [], xt = E.xt[S.lang] || {};
    const add = (x) => { const k = String(x.en || '').toLowerCase().trim(); if (!k || seen[k]) return; seen[k] = 1; out.push({ en: x.en, tr: x.tr || xt[x.en] || '', lv: x.lv || x.lvl || '' }); };
    (P && P.examples || []).forEach(add); (E.ex[S.lang] || []).forEach(add);
    if (E.d && E.d.m) E.d.m.forEach((m) => m.defs.forEach((d) => { if (d.e && out.length < 10) add({ en: d.e }); }));
    return out.slice(0, 10);
}
function paintEx(E) {
    const el = $('#dz-exs', root); if (!el) return; const l = L(S.lang), items = exItems(E), wait = E.ex[S.lang] === undefined || S.packing === E;
    el.innerHTML = '<div class="dz-h"><i class="fa-solid fa-quote-left"></i> Examples' + (items.length ? ' <span class="dz-tag" style="letter-spacing:0">' + items.length + '</span>' : '') + '</div>' +
        items.map((x) => '<span class="dz-ex" data-a="exsay" data-t="' + esc(x.en) + '"><span class="s"><i class="fa-solid fa-volume-high"></i></span>' + mark(x.en, E.w) +
            (x.lv && LVC[x.lv] ? ' <span class="dz-tag" style="font-style:normal;color:' + LVC[x.lv] + '">' + x.lv + '</span>' : '') +
            '<span class="x" data-x="' + esc(x.en) + '"' + (l.rtl ? ' dir="rtl"' : '') + '>' + (x.tr ? esc(x.tr) : '<i class="fa-solid fa-ellipsis fa-fade"></i>') + '</span></span>').join('') +
        (wait ? '<div class="dz-sk"></div><div class="dz-sk" style="width:75%"></div>' : items.length ? '' : '<p class="dz-mu">Examples could not load. <button type="button" class="dz-chip" data-a="repack">Try again</button></p>');
}
/* every example sentence (meanings and Examples) gets its translation, two at a time, Google first */
function fillEx(E) {
    const lang = S.lang, my = S.tok, xt = E.xt[lang] = E.xt[lang] || {};
    const todo = [];
    exItems(E).forEach((x) => { if (!x.tr && todo.indexOf(x.en) < 0) todo.push(x.en); });
    if (E.d && E.d.m) E.d.m.forEach((m) => m.defs.forEach((d) => { if (d.e && !xt[d.e] && todo.indexOf(d.e) < 0) todo.push(d.e); }));
    const put = (en, t) => { $$('[data-x]', pane).forEach((n) => { if (n.getAttribute('data-x') === en) n.textContent = t; }); };
    todo.slice(0, 14).forEach((en) => { if (xt[en]) put(en, xt[en]); });
    let i = 0, live = 2; const list = todo.filter((en) => !xt[en]).slice(0, 14), miss = [];
    const end = () => {
        if (--live > 0 || my !== S.tok) return;
        if (!miss.length) { if (list.length) ePut(E.w, E); return; }
        /* Google could not answer: Luna translates every missing sentence in one go */
        aiCall('Translate each English sentence into ' + L(lang).n + '. Natural, exact meaning. Reply with JSON only: {"t":["translation 1","translation 2"]} in the same order.', JSON.stringify(miss), true, 30000)
            .then((o) => { const t = o && Array.isArray(o.t) ? o.t : []; miss.forEach((en, k) => { const v = String(t[k] || '').trim(); if (v) xt[en] = v; if (my === S.tok) put(en, v); }); ePut(E.w, E); }, () => { });
    };
    const next = () => { if (my !== S.tok) return; if (i >= list.length) return end(); const en = list[i++]; gt(en, 'en', lang, 7000, true).then((r) => { xt[en] = r.main; if (my === S.tok) put(en, r.main); }, () => { miss.push(en); }).then(next); };
    next(); next();
}
function paintAll(E) {
    const el = $('#dz-all', root); if (!el) return; const P = E.ai[S.lang], all = Object.assign({}, E.all || {}, P && P.tr || {});
    if (E.tr[S.lang] && E.tr[S.lang].chk) all[S.lang] = E.tr[S.lang].main;
    const have = LANGS.filter((l) => all[l.c]).length;
    el.innerHTML = '<div class="dz-h"><i class="fa-solid fa-earth-asia"></i> In 14 languages' + (P ? ' <span class="dz-tag" style="color:#86efac;border-color:rgba(134,239,172,.4);text-transform:none;letter-spacing:0"><i class="fa-solid fa-circle-check"></i> Checked</span>' : '') + '</div>' +
        (have ? '<div class="dz-lg">' + LANGS.map((l) => '<button type="button" class="dz-lgi" data-a="allsay" data-c="' + l.c + '"><span class="f">' + l.f + '</span><span><b' + (l.rtl ? ' dir="rtl"' : '') + '>' + esc(all[l.c] || '…') + '</b><small>' + esc(l.n) + '</small></span></button>').join('') + '</div>' :
            S.packing === E ? '<div class="dz-sk"></div><div class="dz-sk" style="width:70%"></div>' :
            '<p class="dz-mu" style="margin-bottom:10px">See “' + esc(E.w) + '” in all 14 languages at once.</p><button type="button" class="dz-btn pri" data-a="all"><i class="fa-solid fa-earth-asia"></i> Show all 14</button>');
}
function paintCoach(E, busy) {
    const el = $('#dz-coach', root); if (!el) return; const c = E.ai && E.ai[S.lang], l = L(S.lang);
    if (!c) {
        el.innerHTML = '<div class="dz-h"><i class="fa-solid fa-wand-magic-sparkles" style="color:var(--t)"></i> Luna coach</div>' + (busy ? '<div class="dz-sk"></div><div class="dz-sk" style="width:80%"></div><div class="dz-sk" style="width:60%"></div>' :
            '<p class="dz-mu" style="margin-bottom:10px">An easy explanation in ' + esc(l.n) + ', word family, collocations, common mistakes and a memory trick.</p><button type="button" class="dz-btn pri" data-a="repack" style="background:linear-gradient(135deg,#a7f3e9,var(--t))"><i class="fa-solid fa-wand-magic-sparkles"></i> Explain with Luna</button>');
        return;
    }
    const rtl = l.rtl ? ' dir="rtl"' : '';
    el.innerHTML = '<div class="dz-h"><i class="fa-solid fa-wand-magic-sparkles" style="color:var(--t)"></i> Luna coach' + (c.register && c.register !== 'neutral' ? '<span class="dz-tag" style="margin-left:auto;text-transform:none">' + esc(c.register) + '</span>' : '') + '</div>' +
        (c.fix && c.fix.toLowerCase() !== E.w.toLowerCase() ? '<p>Did you mean <button type="button" class="dz-chip g" data-a="open" data-w="' + esc(c.fix) + '">' + esc(c.fix) + '</button>?</p>' : '') +
        (c.simple ? '<p><b>' + esc(c.simple) + '</b></p>' : '') +
        (c.forms && c.forms.length ? '<div class="dz-alt"><small>Word family</small><div class="dz-chips">' + c.forms.map((f) => '<button type="button" class="dz-chip" data-a="open" data-w="' + esc(f.w) + '">' + esc(f.w) + ' <i style="color:var(--mu);font-size:12px">' + esc(f.p || '') + '</i></button>').join('') + '</div></div>' : '') +
        (c.collocations && c.collocations.length ? '<div class="dz-alt"><small>Collocations</small><div class="dz-chips">' + c.collocations.map((x) => '<button type="button" class="dz-chip g" data-a="exsay" data-t="' + esc(x) + '">' + esc(x) + '</button>').join('') + '</div></div>' : '') +
        (c.mistakes && c.mistakes.length ? '<div class="dz-alt"><small style="color:#fda4af">Common mistakes</small><div class="dz-mist">' + c.mistakes.map((m) => '<div><s>' + esc(m.wrong) + '</s> → <b>' + esc(m.right) + '</b><br><span class="dz-mu"' + rtl + '>' + esc(m.why || '') + '</span></div>').join('') + '</div></div>' : '') +
        (c.ielts ? '<div class="dz-alt"><small>IELTS sentence</small><span class="dz-ex" data-a="exsay" data-t="' + esc(c.ielts) + '"><span class="s"><i class="fa-solid fa-volume-high"></i></span>' + mark(c.ielts, E.w) + '</span></div>' : '') +
        (c.tip ? '<div class="dz-alt"><small>Memory trick</small><div class="dz-tip"' + rtl + '>💡 ' + esc(c.tip) + '</div></div>' : '');
}
function paintMore(E) {
    const el = $('#dz-more', root); if (!el) return; const x = E.x;
    if (!x) { el.innerHTML = ''; return; }
    const blk = (t, ic, a, cls, say) => a && a.length ? '<div class="dz-card dz-fade"><div class="dz-h"><i class="fa-solid ' + ic + '"></i> ' + t + '</div><div class="dz-chips">' + a.map((w) => '<button type="button" class="dz-chip ' + (cls || '') + '" data-a="' + (say ? 'exsay' : 'open') + '" ' + (say ? 'data-t' : 'data-w') + '="' + esc(w) + '">' + esc(w) + '</button>').join('') + '</div></div>' : '';
    el.innerHTML = blk('Collocations: words that go together', 'fa-link', x.col, 'g', true) + blk('Similar words', 'fa-shuffle', x.sim, 't') + blk('Rhymes', 'fa-music', x.rhy, '');
}
const same = (a, b) => { const n = (x) => String(x || '').toLowerCase().replace(/[.,;:!?()"“”«»'’\-]/g, ' ').replace(/\s+/g, ' ').trim(); a = n(a); b = n(b); return !!a && !!b && (a === b || a.split(' / ').concat(a.split(' , ')).indexOf(b) >= 0); };
/* ---------- the picture: what the word or phrase looks like ----------
   A concrete thing gets its Wikipedia photo; anything else a free (Creative Commons) photo of a scene that shows the meaning,
   found with the search words Luna chose for it. The creator and licence are shown under it. */
function wikiImg(t) {
    if (!t) return Promise.resolve(null);
    return J('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(t.replace(/ /g, '_')), 6000).then((d) => {
        if (!d || d.type === 'disambiguation' || !d.thumbnail || !d.thumbnail.source) return null;
        const o = d.originalimage, u = o && o.source && o.width && o.width <= 1400 && !/\.svg$/i.test(o.source) ? o.source : d.thumbnail.source;
        return [{ u: u, by: 'Wikipedia', lic: '', link: (d.content_urls && d.content_urls.desktop && d.content_urls.desktop.page) || '' }];
    }).catch(() => null);
}
function ovImg(q) {
    if (!q) return Promise.resolve(null);
    return J('https://api.openverse.org/v1/images/?page_size=8&mature=false&category=photograph&q=' + encodeURIComponent(q), 7000).then((d) => {
        const a = (d && d.results || []).filter((x) => x && (x.thumbnail || x.url)).slice(0, 6).map((x) => ({ u: x.thumbnail || x.url, by: String(x.creator || x.source || '').slice(0, 40), lic: ((x.license || '') + ' ' + (x.license_version || '')).trim().toUpperCase(), link: x.foreign_landing_url || '' }));
        return a.length ? a : null;
    }).catch(() => null);
}
function cmImg(q) {
    if (!q) return Promise.resolve(null);
    return J('https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=8&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=640&gsrsearch=' + encodeURIComponent('filetype:bitmap ' + q), 7000).then((d) => {
        const pg = d && d.query && d.query.pages ? Object.keys(d.query.pages).map((k) => d.query.pages[k]).sort((a, b) => (a.index || 0) - (b.index || 0)) : [];
        const a = pg.map((p) => { const ii = (p.imageinfo || [])[0] || {}, md = ii.extmetadata || {}; return ii.thumburl ? { u: ii.thumburl, by: String(((md.Artist || {}).value || 'Wikimedia Commons')).replace(/<[^>]*>/g, '').trim().slice(0, 40), lic: String((md.LicenseShortName || {}).value || ''), link: ii.descriptionurl || '' } : null; }).filter(Boolean).slice(0, 6);
        return a.length ? a : null;
    }).catch(() => null);
}
const imBusy = new Set(), imHint = new Map(), httpU = (u) => /^https?:\/\//i.test(String(u || '')) ? String(u) : '';
const imgHas = (E) => !!(E.im && E.im.a && (E.im.a.length || Date.now() - (E.im.t || 0) < 864e5));
async function findImg(E, hint, my) {
    const bk = E.w.toLowerCase();
    if (hint && imBusy.has(bk)) imHint.set(bk, hint);
    if (navigator.onLine === false || imBusy.has(bk) || (imgHas(E) && !(hint && E.im && !E.im.h))) { if (my === S.tok) paintImg(E); return; }
    imBusy.add(bk); if (my === S.tok) paintImg(E);
    const h = hint || {}, noun = !!(E.d && E.d.m && E.d.m[0] && E.d.m[0].pos === 'noun') && !/\s/.test(E.w);
    const tries = [() => wikiImg(h.wiki), () => ovImg(h.q), () => cmImg(h.q), () => noun && !h.wiki ? wikiImg(E.w) : null, () => ovImg(E.w), () => cmImg(E.w)];
    let a = null;
    for (const t of tries) { try { a = await t(); } catch (e) { a = null; } if (a && a.length) break; }
    imBusy.delete(bk);
    const late = !hint && imHint.get(bk); imHint.delete(bk);
    /* Luna's search words came while the quick search was running: they name the right meaning, so her picture is used */
    if (late) { E.im = { a: a || [], i: 0, t: Date.now(), h: 0 }; return findImg(E, late, my); }
    /* nothing for Luna's search words: the picture found before stays */
    if (hint && !(a && a.length) && E.im && E.im.a && E.im.a.length) { E.im.h = 1; ePut(E.w, E); if (S.E === E) paintImg(E); return; }
    E.im = { a: (a || []).map((x) => ({ u: httpU(x.u), by: x.by, lic: x.lic, link: httpU(x.link) })).filter((x) => x.u), i: 0, t: Date.now(), h: hint ? 1 : 0 };
    ePut(E.w, E);
    if (S.E === E) paintImg(E);
}
function paintImg(E) {
    const el = $('#dz-img', root); if (!el) return; const m = E.im;
    if (!m || !m.a || !m.a.length) {
        el.hidden = (!imBusy.has(E.w.toLowerCase()) && !!m) || navigator.onLine === false;
        el.innerHTML = '<div class="dz-ph0 dz-sk"></div>'; return;
    }
    el.hidden = false; const cur = m.a[m.i || 0] || m.a[0];
    el.innerHTML = '<div class="dz-pic"><img src="' + esc(cur.u) + '" alt="' + esc(E.w) + '" referrerpolicy="no-referrer" decoding="async"></div>' +
        (m.a.length > 1 ? '<div class="dz-pics">' + m.a.map((x, i) => '<button type="button" class="' + (i === (m.i || 0) ? 'on' : '') + '" data-a="imgpick" data-i="' + i + '" aria-label="Picture ' + (i + 1) + '"><img src="' + esc(x.u) + '" alt="" loading="lazy" referrerpolicy="no-referrer"></button>').join('') + '</div>' : '') +
        '<div class="dz-cr"><i class="fa-regular fa-image"></i> ' + esc(cur.by || 'Photo') + (cur.lic ? ' · ' + esc(cur.lic) : '') + (cur.link ? ' · <a href="' + esc(cur.link) + '" target="_blank" rel="noopener noreferrer">source</a>' : '') + '</div>';
    const im = $('.dz-pic img', el);
    /* a picture that does not load is dropped and the next one is shown */
    if (im) im.onerror = () => { if (navigator.onLine === false) return; const k = m.a.indexOf(cur); if (k >= 0) m.a.splice(k, 1); m.i = 0; paintImg(E); };
    $$('.dz-pics img', el).forEach((t, i) => { const x = m.a[i]; t.onerror = () => { if (navigator.onLine === false) return; const k = m.a.indexOf(x); if (k < 0 || x === cur) return; m.a.splice(k, 1); if (m.i > k) m.i--; paintImg(E); }; });
}
/* ---------- when and where it is used ---------- */
function paintUse(E) {
    const el = $('#dz-use', root); if (!el) return; const c = E.ai && E.ai[S.lang], l = L(S.lang), rtl = l.rtl ? ' dir="rtl"' : '';
    const head = '<div class="dz-h"><i class="fa-solid fa-location-dot"></i> When &amp; where it is used</div>';
    if (!c || !c.use) {
        el.innerHTML = head + (S.packing === E ? '<div class="dz-sk"></div><div class="dz-sk" style="width:80%"></div><div class="dz-sk" style="width:60%"></div>' :
            aiOn() && navigator.onLine !== false ? '<p class="dz-mu" style="margin-bottom:10px">Where people say “' + esc(E.w) + '”, with whom, and when not to use it.</p><button type="button" class="dz-btn pri" data-a="repack"><i class="fa-solid fa-location-dot"></i> Show</button>' : (navigator.onLine === false ? '<p class="dz-mu">Needs the internet the first time.</p>' : '<p class="dz-mu">Luna\'s notes are not available right now.</p>'));
        return;
    }
    const u = c.use, tags = [];
    if (c.register && c.register !== 'neutral') tags.push(esc(c.register));
    if (u.tone) tags.push(esc(u.tone));
    tags.push(u.region === 'UK' ? '🇬🇧 British' : u.region === 'US' ? '🇺🇸 American' : '🇬🇧 🇺🇸 UK &amp; US');
    el.innerHTML = head +
        (c.def ? '<p class="dz-def">' + esc(c.def) + '</p>' : '') +
        '<div class="dz-meta" style="margin:6px 0 10px">' + tags.map((t) => '<span class="dz-tag" style="text-transform:none">' + t + '</span>').join('') + '</div>' +
        (u.when ? '<div class="dz-ui"><i class="fa-regular fa-clock"></i><div><small>When</small><p' + rtl + '>' + esc(u.when) + '</p></div></div>' : '') +
        (u.where && u.where.length ? '<div class="dz-ui"><i class="fa-solid fa-map-pin"></i><div><small>Where</small><div class="dz-chips"' + rtl + '>' + u.where.map((w) => '<span class="dz-chip t">' + esc(w) + '</span>').join('') + '</div></div></div>' : '') +
        (u.who ? '<div class="dz-ui"><i class="fa-solid fa-user-group"></i><div><small>Who</small><p' + rtl + '>' + esc(u.who) + '</p></div></div>' : '') +
        (u.avoid ? '<div class="dz-ui no"><i class="fa-solid fa-triangle-exclamation"></i><div><small>Be careful</small><p' + rtl + '>' + esc(u.avoid) + '</p></div></div>' : '') +
        (c.scenes && c.scenes.length ? '<div class="dz-alt"><small>In real life</small>' + c.scenes.map((x) => '<div class="dz-scn"><b' + rtl + '><i class="fa-solid fa-location-dot"></i> ' + esc(x.where) + '</b><span class="dz-ex" data-a="exsay" data-t="' + esc(x.en) + '"><span class="s"><i class="fa-solid fa-volume-high"></i></span>' + mark(x.en, E.w) + (x.tr ? '<span class="x"' + rtl + '>' + esc(x.tr) + '</span>' : '') + '</span></div>').join('') + '</div>' : '');
}
async function runPack(E, lang, my) {
    if (my !== S.tok || navigator.onLine === false) return;
    if (!aiOn()) { paintCoach(E); paintUse(E); paintEx(E); paintAll(E); findImg(E, null, my); return; }
    S.packing = E; paintTr(E); paintUse(E); paintEx(E); paintAll(E); paintCoach(E, true);
    let P = null; try { P = await pack(E, lang); } catch (e) { }
    if (S.packing === E) S.packing = null;
    if (my !== S.tok) return;
    if (!P) { paintTr(E, !E.tr[lang]); paintUse(E); paintEx(E); paintAll(E); paintCoach(E); fillEx(E); findImg(E, null, my); return; }
    E.ai[lang] = P;
    /* the translation shown is Luna's checked one (dictionary form, right sense); Google's other options stay below it */
    const g = E.tr[lang];
    if (P.best) {
        if (g && !g.ai && same(g.main, P.best)) g.chk = 1;
        else E.tr[lang] = { main: P.best, rm: '', alts: g && !g.ai ? g.alts : [], det: '', chk: 1 };
    }
    E.all = Object.assign({}, E.all || {}, P.tr);
    ePut(E.w, E); paintTr(E); paintUse(E); paintEx(E); paintAll(E); paintCoach(E); fillEx(E);
    findImg(E, P.img, my);
    if (P.fix && P.fix.toLowerCase() !== E.w.toLowerCase()) toast('Did you mean “' + P.fix + '”?');
}
async function showAll(E) {
    const my = S.tok; E.all = E.all || {}; const el = $('#dz-all', root);
    if (el) el.innerHTML = '<div class="dz-h"><i class="fa-solid fa-earth-asia"></i> In 14 languages</div><div class="dz-sk"></div><div class="dz-sk" style="width:70%"></div>';
    let i = 0; const list = LANGS.filter((l) => !E.all[l.c]);
    const next = () => { if (i >= list.length) return Promise.resolve(); const l = list[i++]; return (E.tr[l.c] ? Promise.resolve(E.tr[l.c]) : gt(E.w, 'en', l.c, 7000, true)).then((r) => { E.all[l.c] = r.main; }, () => { }).then(next); };
    await Promise.all([next(), next(), next()]);
    if (my === S.tok) { ePut(E.w, E); paintAll(E); }
}
/* pronunciation check: say the word, Luna listens */
function sayIt(E) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition, out = $('#dz-sayr', root); if (!SR || !out) return;
    if (S.pr) { try { S.pr.abort(); } catch (e) { } S.pr = null; }
    stopAll(); const target = norm((E.d && E.d.word) || E.w);
    const r = new SR(); S.pr = r; r.lang = 'en-US'; r.maxAlternatives = 5; r.interimResults = false;
    out.innerHTML = '<div class="dz-say"><i class="fa-solid fa-microphone" style="color:#fb7185;font-size:22px;animation:dzp 1.2s infinite"></i><div class="dz-mu">Listening… say <b style="color:var(--tx)">' + esc(E.w) + '</b></div></div>';
    let got = false;
    r.onresult = (e) => {
        got = true; const alts = []; for (let i = 0; i < e.results[0].length; i++) alts.push(norm(e.results[0][i].transcript));
        let best = 0; alts.forEach((a) => { const s = a === target || a.split(' ').indexOf(target) >= 0 ? 100 : Math.round(sim(a, target) * 100); if (s > best) best = s; });
        const heard = alts[0] || '…', col = best >= 85 ? '#34d399' : best >= 60 ? '#fbbf24' : '#fb7185';
        out.innerHTML = '<div class="dz-say"><div class="sc" style="color:' + col + '">' + best + '</div><div style="flex:1;min-width:0"><b>' + (best >= 85 ? 'Excellent! Clear and correct.' : best >= 60 ? 'Close. Listen once more and try again.' : 'Not quite. Listen slowly, then try again.') + '</b><div class="dz-mu">Luna heard: “' + esc(heard) + '”</div></div><button type="button" class="dz-ib" data-a="sayit" aria-label="Try again"><i class="fa-solid fa-rotate-right"></i></button></div>';
        buzz(best >= 85 ? [10, 40, 10] : 20);
        if (best >= 85) try { pfFeed('speak', 'Pronounced “' + E.w + '” · ' + best + '%'); } catch (x) { }
    };
    r.onerror = (e) => { if (e.error === 'aborted') return; out.innerHTML = '<div class="dz-say"><div class="dz-mu">' + (e.error === 'not-allowed' ? 'Allow the microphone to check your pronunciation.' : e.error === 'no-speech' ? 'I did not hear anything. Tap Say it and speak clearly.' : 'The microphone is not available right now.') + '</div></div>'; };
    r.onend = () => { if (S.pr === r) S.pr = null; if (!got && out.querySelector('.fa-microphone')) out.innerHTML = ''; };
    try { r.start(); } catch (e) { }
}
function sim(a, b) { if (a === b) return 1; const m = a.length, n = b.length; if (!m || !n) return 0; const dp = []; for (let i = 0; i <= m; i++) { dp[i] = [i]; } for (let j = 1; j <= n; j++) dp[0][j] = j; for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return 1 - dp[m][n] / Math.max(m, n); }

/* voice search */
function micSearch(btn) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return;
    if (S.pr) { try { S.pr.abort(); } catch (e) { } S.pr = null; btn.classList.remove('rec'); return; }
    const r = new SR(); S.pr = r; r.lang = 'en-US'; r.interimResults = true; btn.classList.add('rec'); const inp = $('#dict-search-input', root);
    r.onresult = (e) => { const t = Array.from(e.results).map((x) => x[0].transcript).join(' '); if (inp) inp.value = t; if (e.results[e.results.length - 1].isFinal) search(t); };
    r.onerror = (e) => { if (e.error === 'not-allowed') toast('Allow the microphone to search by voice'); };
    r.onend = () => { btn.classList.remove('rec'); if (S.pr === r) S.pr = null; };
    try { r.start(); } catch (e) { btn.classList.remove('rec'); }
}

/* ---------- Translate tab ---------- */
let trT = 0;
function trView() {
    const l = L(S.lang), a = S.dir === 'en>x' ? EN : l, b = S.dir === 'en>x' ? l : EN, h = lsJ('lr_dn_hist', []);
    side.innerHTML = '<div class="dz-pair"><button type="button" class="dz-btn" data-a="' + (a === EN ? 'noop' : 'lang') + '">' + a.f + ' ' + esc(a.n) + '</button><button type="button" class="dz-ib" data-a="swap" aria-label="Swap"><i class="fa-solid fa-right-left"></i></button><button type="button" class="dz-btn" data-a="' + (b === EN ? 'noop' : 'lang') + '">' + b.f + ' ' + esc(b.n) + '</button></div>' +
        '<div class="dz-card"><textarea id="dz-ta" class="dz-ta" placeholder="Type or paste text…"' + (a.rtl ? ' dir="rtl"' : '') + '>' + esc(S.trText || '') + '</textarea><div style="display:flex;gap:8px;align-items:center">' +
        ((window.SpeechRecognition || window.webkitSpeechRecognition) ? '<button type="button" class="dz-ib" data-a="trmic" aria-label="Speak"><i class="fa-solid fa-microphone"></i></button>' : '') +
        '<button type="button" class="dz-ib" data-a="trsrc" aria-label="Listen"><i class="fa-solid fa-volume-high"></i></button><button type="button" class="dz-ib" data-a="trclear" aria-label="Clear"><i class="fa-solid fa-xmark"></i></button><small class="dz-mu" style="margin-left:auto" id="dz-cnt">' + (S.trText || '').length + ' / 4000</small></div></div>' +
        '<div class="dz-card" style="border-color:rgba(233,184,114,.3)"><div class="dz-h">' + b.f + ' ' + esc(b.n) + '</div><div class="dz-out" id="dz-out"' + (b.rtl ? ' dir="rtl"' : '') + '><span class="dz-mu">The translation appears here as you type.</span></div><div class="dz-mu" id="dz-rm"></div>' +
        '<div class="dz-acts"><button type="button" class="dz-btn" data-a="trout"><i class="fa-solid fa-volume-high"></i> Listen</button><button type="button" class="dz-btn" data-a="trcopy"><i class="fa-regular fa-copy"></i> Copy</button><button type="button" class="dz-btn" data-a="trshare"><i class="fa-solid fa-share-nodes"></i> Share</button></div></div>' +
        (h.length ? '<div class="dz-card"><div class="dz-h"><i class="fa-solid fa-clock-rotate-left"></i> History <button type="button" data-a="hclear" style="margin-left:auto;border:0;background:none;color:var(--mu);font-size:11px">CLEAR</button></div>' + h.slice(0, 12).map((x, i) => '<div class="dz-row"><button type="button" class="w" data-a="huse" data-i="' + i + '"><b style="font-family:inherit;font-size:15px">' + esc(x.s) + '</b><small>' + esc(x.t) + '</small></button></div>').join('') + '</div>' : '');
    if (S.trText) trRun();
}
function trInput() { const t = $('#dz-ta', root); if (!t) return; S.trText = t.value.slice(0, 4000); const c = $('#dz-cnt', root); if (c) c.textContent = S.trText.length + ' / 4000'; clearTimeout(trT); trT = setTimeout(trRun, 450); }
async function trRun() {
    const q = (S.trText || '').trim(), out = $('#dz-out', root), rm = $('#dz-rm', root); if (!out) return;
    if (!q) { out.innerHTML = '<span class="dz-mu">The translation appears here as you type.</span>'; if (rm) rm.textContent = ''; S.trLast = null; return; }
    if (navigator.onLine === false) { out.innerHTML = '<span class="dz-mu">No internet. Translation needs a connection.</span>'; return; }
    const my = ++S.trTok, sl = S.dir === 'en>x' ? 'en' : S.lang, tl = S.dir === 'en>x' ? S.lang : 'en';
    out.style.opacity = '.55';
    try {
        const r = await gt(q, sl, tl, 7000).catch(() => new Promise((ok) => setTimeout(ok, 900)).then(() => gt(q, sl, tl, 9000))); if (my !== S.trTok) return;
        out.style.opacity = ''; out.textContent = r.main; if (rm) rm.textContent = r.rm || '';
        S.trLast = { s: q, t: r.main, tl: tl, sl: sl };
        clearTimeout(S.hT); S.hT = setTimeout(() => { const h = lsJ('lr_dn_hist', []).filter((x) => x.s !== q); h.unshift({ s: q, t: r.main, sl: sl, tl: tl }); lsSet('lr_dn_hist', JSON.stringify(h.slice(0, 30))); }, 2500);
    } catch (e) { if (my === S.trTok) { out.style.opacity = ''; out.innerHTML = '<span class="dz-mu">Translation failed. Check the internet and try again.</span>'; } }
}
function trMic(btn) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return;
    if (S.pr) { try { S.pr.abort(); } catch (e) { } S.pr = null; btn.classList.remove('rec'); return; }
    const r = new SR(); S.pr = r; r.lang = S.dir === 'en>x' ? 'en-US' : L(S.lang).v; r.interimResults = true; btn.classList.add('rec', 'dz-mic');
    const base = (S.trText || '').trim();
    r.onresult = (e) => { const t = Array.from(e.results).map((x) => x[0].transcript).join(' '); const ta = $('#dz-ta', root); if (ta) { ta.value = (base ? base + ' ' : '') + t; trInput(); } };
    r.onerror = (e) => { if (e.error === 'not-allowed') toast('Allow the microphone to speak'); };
    r.onend = () => { btn.classList.remove('rec'); if (S.pr === r) S.pr = null; };
    try { r.start(); } catch (e) { btn.classList.remove('rec'); }
}

/* ---------- My words tab ---------- */
function savedView() {
    const sv = saved();
    side.innerHTML = '<div class="dz-stats"><div><b>' + sv.length + '</b><small>saved</small></div><div><b>' + sv.filter((w) => eGet(w)).length + '</b><small>offline ready</small></div><div><b>' + ((U().known || []).length) + '</b><small>mastered</small></div></div>' +
        (sv.length ? '<div class="dz-acts" style="margin:0 0 12px"><button type="button" class="dz-btn pri" data-a="tab" data-t="quiz"><i class="fa-solid fa-bolt"></i> Practise these</button>' + (typeof fcOpen === 'function' ? '<button type="button" class="dz-btn" data-a="cards"><i class="fa-solid fa-layer-group"></i> Flashcards</button>' : '') + '</div>' +
            '<div class="dz-fin"><i class="fa-solid fa-filter" style="color:var(--mu)"></i><input id="dz-find" type="text" placeholder="Find in my words" autocomplete="off"></div><div class="dz-card" id="dz-list"></div>' :
            '<div class="dz-empty"><div class="big">★</div><p style="margin-top:12px">Tap the star on any word to keep it here. Saved words come back in Practice and in your flashcards.</p><button type="button" class="dz-btn pri" data-a="tab" data-t="search" style="margin-top:14px"><i class="fa-solid fa-magnifying-glass"></i> Find words</button></div>');
    if (sv.length) savedList('');
}
function savedList(f) {
    const el = $('#dz-list', root); if (!el) return; f = String(f || '').toLowerCase();
    const a = saved().slice().reverse().filter((w) => !f || w.toLowerCase().indexOf(f) >= 0);
    el.innerHTML = a.length ? a.map((w) => { const E = eGet(w), t = E && E.tr && E.tr[S.lang] ? E.tr[S.lang].main : '', ipa = E && E.d ? E.d.ipa : ''; return '<div class="dz-row"><button type="button" class="w" data-a="open" data-w="' + esc(w) + '"><b>' + esc(w) + '</b><small>' + esc([ipa, t].filter(Boolean).join(' · ') || 'Tap to open') + '</small></button><button type="button" class="dz-ib" data-a="wsay" data-w="' + esc(w) + '" aria-label="Listen"><i class="fa-solid fa-volume-high"></i></button><button type="button" class="dz-ib" data-a="unsave" data-w="' + esc(w) + '" aria-label="Remove"><i class="fa-solid fa-trash-can" style="color:#fb7185"></i></button></div>'; }).join('') : '<p class="dz-mu">Nothing matches.</p>';
}

/* ---------- Practice tab ---------- */
const QZ = { list: [], i: 0, ok: 0, cur: null, lock: false };
function quizPool() { const a = saved().concat(recent()).filter((w, i, x) => x.findIndex((y) => y.toLowerCase() === w.toLowerCase()) === i && /^[a-z][a-z' -]{1,30}$/i.test(w)); return a.length >= 4 ? a : a.concat(WOTD.map((x) => x[1]).filter((w) => a.indexOf(w) < 0)); }
var qDone = null;
/* a running practice is one Back step: Back returns to the practice start screen */
function qStop() { if (qDone) { const d = qDone; qDone = null; d(); } }
function quizHome() {
    qStop();
    const p = quizPool(), best = +ls('lr_dz_qbest', 0);
    side.innerHTML = '<div class="dz-card dz-wotd" style="cursor:default"><div class="dz-h"><i class="fa-solid fa-bolt"></i> Practice</div><div class="w" style="font-size:26px">10 quick questions</div><p class="dz-mu" style="margin:6px 0 12px">Made from your saved and recent words (' + Math.min(p.length, 99) + ' words): meaning, reverse and listen-and-spell.' + (best ? ' Best: <b style="color:var(--g2)">' + best + '/10</b>' : '') + '</p><button type="button" class="dz-btn pri" data-a="qstart"><i class="fa-solid fa-play"></i> Start</button></div>' +
        '<div class="dz-card"><div class="dz-h"><i class="fa-solid fa-circle-info"></i> How it works</div><p class="dz-mu">Pick the right ' + esc(L(S.lang).n) + ' meaning, find the English word, or listen and type the spelling. Every answer says the word aloud, so you learn the sound too.</p></div>';
}
async function quizStart() {
    if (navigator.onLine === false) { toast('Practice needs the internet the first time'); return; }
    side.innerHTML = '<div class="dz-card"><div class="dz-sk" style="width:40%"></div><div class="dz-sk" style="height:34px;width:60%;margin:16px auto"></div><div class="dz-sk"></div><div class="dz-sk"></div></div>';
    const p = quizPool().sort(() => Math.random() - .5).slice(0, 14), lang = S.lang;
    const tr = {}; await Promise.all(p.map((w) => { const E = eGet(w); if (E && E.tr && E.tr[lang]) { tr[w] = E.tr[lang].main; return 0; } return Promise.race([gt(w, 'en', lang, 6000).then((r) => { tr[w] = r && r.main; }, () => { }), new Promise((ok) => setTimeout(ok, 9000))]); }));   // a slow translation never keeps Practice loading
    const ws = p.filter((w) => tr[w] && tr[w].toLowerCase() !== w.toLowerCase());
    if (ws.length < 4) { quizHome(); toast('Not enough words yet. Save a few words first.'); return; }
    QZ.list = []; for (let i = 0; i < 10; i++) { const w = ws[i % ws.length], k = i % 3 === 2 ? 'spell' : i % 3 === 1 ? 'rev' : 'pick'; const o = ws.filter((x) => x !== w).sort(() => Math.random() - .5).slice(0, 3).concat(w).sort(() => Math.random() - .5); QZ.list.push({ w: w, k: k, o: o, tr: tr }); }
    QZ.i = 0; QZ.ok = 0; if (!qDone && window.lrSheetBack) qDone = window.lrSheetBack(() => !!QZ.cur && S.tab === 'quiz', () => { qDone = null; QZ.cur = null; quizHome(); }); quizQ();
}
function quizQ() {
    const q = QZ.list[QZ.i]; QZ.cur = q; QZ.lock = false; if (!q) return quizEnd();
    const l = L(S.lang), bar = '<div class="dz-mu" style="display:flex;justify-content:space-between"><span>Question ' + (QZ.i + 1) + ' of 10</span><span>✓ ' + QZ.ok + '</span></div><div class="dz-bar"><i style="width:' + (QZ.i * 10) + '%"></i></div>';
    if (q.k === 'spell') {
        side.innerHTML = '<div class="dz-card">' + bar + '<p class="dz-mu" style="text-align:center;margin-top:12px">Listen and type the word</p><div style="text-align:center;margin:14px 0"><button type="button" class="dz-btn pri" data-a="qsay" style="padding:16px 22px;font-size:17px"><i class="fa-solid fa-volume-high"></i> Play</button> <button type="button" class="dz-btn" data-a="qslow" aria-label="Slow"><i class="fa-solid fa-volume-low"></i> 0.6×</button></div>' +
            '<p class="dz-mu" style="text-align:center">Hint: ' + l.f + ' ' + esc(q.tr[q.w]) + '</p><div class="dz-fin" style="margin-top:12px"><input id="dz-spell" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type what you hear"><button type="button" class="dz-btn pri" data-a="qcheck">Check</button></div><div id="dz-qfb"></div></div>';
        setTimeout(() => speak(q.w, 'en-US', .9), 250);
        return;
    }
    const prompt = q.k === 'pick' ? q.w : q.tr[q.w];
    side.innerHTML = '<div class="dz-card">' + bar + '<p class="dz-mu" style="text-align:center;margin-top:12px">' + (q.k === 'pick' ? 'What does it mean in ' + esc(l.n) + '?' : 'Which English word is it?') + '</p><div class="dz-q"' + (q.k === 'rev' && l.rtl ? ' dir="rtl"' : '') + '>' + esc(prompt) + '</div>' +
        (q.k === 'pick' ? '<div style="text-align:center"><button type="button" class="dz-ib" data-a="qsay" style="margin:0 auto" aria-label="Listen"><i class="fa-solid fa-volume-high"></i></button></div>' : '') +
        '<div class="dz-opts">' + q.o.map((w, i) => '<button type="button" class="dz-opt" data-a="qopt" data-i="' + i + '"' + (q.k === 'pick' && l.rtl ? ' dir="rtl"' : '') + '>' + esc(q.k === 'pick' ? q.tr[w] : w) + '</button>').join('') + '</div><div id="dz-qfb"></div></div>';
    if (q.k === 'pick') setTimeout(() => speak(q.w, 'en-US', .95), 250);
}
function quizAnswer(v) {
    const q = QZ.cur; if (!q || QZ.lock) return; QZ.lock = true;
    let ok;
    if (q.k === 'spell') ok = norm(v) === norm(q.w);
    else { const i = +v; ok = q.o[i] === q.w; $$('.dz-opt', side).forEach((b, k) => { b.disabled = true; if (q.o[k] === q.w) b.classList.add('ok'); else if (k === i) b.classList.add('no'); }); }
    if (ok) QZ.ok++;
    buzz(ok ? 12 : [20, 40, 20]); speak(q.w, 'en-US', .95);
    const fb = $('#dz-qfb', side); if (fb) fb.innerHTML = '<div class="dz-say" style="margin-top:12px"><div class="sc" style="color:' + (ok ? '#34d399' : '#fb7185') + '">' + (ok ? '✓' : '✕') + '</div><div style="flex:1;min-width:0"><b>' + esc(q.w) + '</b><div class="dz-mu">' + esc(q.tr[q.w]) + '</div></div><button type="button" class="dz-btn pri" data-a="qnext">Next <i class="fa-solid fa-arrow-right"></i></button></div>';
}
function quizEnd() {
    qStop();
    const n = QZ.ok, best = Math.max(+ls('lr_dz_qbest', 0), n); lsSet('lr_dz_qbest', String(best));
    try { pfFeed('words', 'Dictionary practice · ' + n + '/10'); } catch (e) { } try { logLookup(null); } catch (e) { }
    if (n >= 8) try { triggerConfetti(); } catch (e) { }
    side.innerHTML = '<div class="dz-card dz-wotd dz-fade" style="cursor:default;text-align:center"><div class="dz-q" style="font-size:54px;color:var(--g2)">' + n + '/10</div><p style="margin:4px 0 14px">' + (n >= 9 ? 'Brilliant! You really know these words.' : n >= 7 ? 'Great work. A little more and they are yours.' : n >= 5 ? 'Good start. Practise again to remember them.' : 'Keep going. Every round makes them stick.') + '</p>' +
        '<div class="dz-acts" style="justify-content:center"><button type="button" class="dz-btn pri" data-a="qstart"><i class="fa-solid fa-rotate-right"></i> Again</button><button type="button" class="dz-btn" data-a="tab" data-t="saved"><i class="fa-solid fa-bookmark"></i> My words</button></div></div>';
}

/* ---------- language sheet ---------- */
function langSheet() {
    const sh = D.createElement('div'); sh.className = 'dz-sheet'; sh.dataset.a = 'shclose';
    sh.innerHTML = '<div role="dialog" aria-label="Translation language"><div class="dz-h" style="margin:2px 6px 10px"><i class="fa-solid fa-language"></i> Translate into</div>' +
        LANGS.map((l) => '<button type="button" class="dz-lrow' + (l.c === S.lang ? ' on' : '') + '" data-a="setlang" data-c="' + l.c + '"><span class="f">' + l.f + '</span><span><b>' + esc(l.nn) + '</b></span><small>' + esc(l.n) + '</small></button>').join('') + '</div>';
    root.appendChild(sh);
    /* the sheet is one Back step: Back closes it and leaves the word open */
    if (window.lrSheetBack) shDone = window.lrSheetBack(() => sh.isConnected, () => sh.remove());
}
var shDone = null;
function shClose() { const sh = $('.dz-sheet', root); if (sh) sh.remove(); if (shDone) { const d = shDone; shDone = null; d(); } }
function setLang(c) {
    S.lang = c; lsSet('lr_dn_lang', c); paintLang();
    shClose();
    if (root.classList.contains('dz-w') && S.E) openWord(S.E.w);
    if (S.tab === 'tr') trView(); else if (S.tab === 'saved') savedView(); else if (S.tab === 'quiz') quizHome();
}

/* ---------- clicks ---------- */
function copy(t) { const ok = () => toast('Copied'); try { navigator.clipboard.writeText(t).then(ok, () => fb()); } catch (e) { fb(); } function fb() { const x = D.createElement('textarea'); x.value = t; x.style.cssText = 'position:fixed;opacity:0'; D.body.appendChild(x); x.select(); try { D.execCommand('copy'); ok(); } catch (e) { } x.remove(); } }
function share(t) { if (navigator.share) navigator.share({ text: t }).catch(() => { }); else copy(t); }
function onClick(e) {
    const el = e.target.closest('[data-a]'); if (!el || !root.contains(el)) return;
    const a = el.dataset.a, E = S.E;
    if (a !== 'shclose' || e.target === el) e.stopPropagation();
    switch (a) {
        case 'back': if (root.classList.contains('dz-w') && innerWidth < 900) closeWord(); else leave(); break;
        case 'wback': closeWord(); break;
        case 'tab': setTab(el.dataset.t); break;
        case 'lang': langSheet(); break;
        case 'shclose': if (e.target === el) shClose(); break;
        case 'setlang': setLang(el.dataset.c); break;
        case 'open': search(el.dataset.w); break;
        case 'clear': { const i = $('#dict-search-input', root); if (i) { i.value = ''; i.focus(); } el.hidden = true; hideSug(); break; }
        case 'mic': micSearch(el); break;
        case 'rclear': lsSet('lr_dn_recent', '[]'); home(); break;
        case 'jump': { const t = D.getElementById(el.dataset.s); if (t) pane.scrollTo({ top: t.offsetTop - 56, behavior: 'smooth' }); break; }
        case 'save': if (E) { const on = toggleSave((E.d && E.d.word) || E.w); el.classList.toggle('on', on); el.innerHTML = '<i class="fa-' + (on ? 'solid' : 'regular') + ' fa-star"></i>'; } break;
        case 'pron': if (E && E._ph) { const p = E._ph[+el.dataset.i]; play(p[2], E.w, p[3], 1); } break;
        case 'slow': if (E) { const p = E._ph && E._ph[0]; play(p && p[2], E.w, 'en-US', .6); } break;
        case 'sayit': if (E) sayIt(E); break;
        case 'copy': if (E) copy(E.w + (E.d && E.d.ipa ? ' ' + E.d.ipa : '') + (E.tr[S.lang] ? ' — ' + E.tr[S.lang].main : '')); break;
        case 'share': if (E) share(E.w + (E.d && E.d.ipa ? ' ' + E.d.ipa : '') + (E.tr[S.lang] ? ' — ' + E.tr[S.lang].main : '') + '\nLunaRise Dictionary'); break;
        case 'trsay': if (E && E.tr[S.lang]) speak(E.tr[S.lang].main, L(S.lang).v, .95, L(S.lang).n); break;
        case 'retry': if (E) { const lang = S.lang, my = S.tok; paintTr(E); trWord(E.w, lang).then((r) => { E.tr[lang] = r; ePut(E.w, E); if (my === S.tok) paintTr(E); }, () => { if (my === S.tok) paintTr(E, true); }); } break;
        case 'exsay': speak(el.dataset.t || el.closest('[data-t]').dataset.t, 'en-US', .95); break;
        case 'all': if (E) showAll(E); break;
        case 'allsay': if (E && E.all && E.all[el.dataset.c]) { const l = L(el.dataset.c); speak(E.all[l.c], l.v, .95, l.n); } break;
        case 'repack': if (E) runPack(E, S.lang, S.tok); break;
        case 'imgpick': if (E && E.im) { E.im.i = +el.dataset.i || 0; paintImg(E); } break;
        case 'swap': { S.dir = S.dir === 'en>x' ? 'x>en' : 'en>x'; lsSet('lr_dn_dir', S.dir); if (S.trLast) S.trText = S.trLast.t; trView(); break; }
        case 'trmic': trMic(el); break;
        case 'trsrc': if (S.trText) speak(S.trText, S.dir === 'en>x' ? 'en-US' : L(S.lang).v, 1, L(S.lang).n); break;
        case 'trclear': S.trText = ''; S.trLast = null; trView(); { const t = $('#dz-ta', root); if (t) t.focus(); } break;
        case 'trout': if (S.trLast) speak(S.trLast.t, S.trLast.tl === 'en' ? 'en-US' : L(S.trLast.tl).v, 1, L(S.trLast.tl).n); break;
        case 'trcopy': if (S.trLast) copy(S.trLast.t); break;
        case 'trshare': if (S.trLast) share(S.trLast.s + '\n→ ' + S.trLast.t); break;
        case 'huse': { const h = lsJ('lr_dn_hist', [])[+el.dataset.i]; if (h) { if (h.sl === 'en') { S.dir = 'en>x'; if (h.tl !== 'en') S.lang = h.tl; } else { S.dir = 'x>en'; if (h.sl !== 'auto') S.lang = h.sl; } lsSet('lr_dn_lang', S.lang); lsSet('lr_dn_dir', S.dir); paintLang(); S.trText = h.s; trView(); } break; }
        case 'hclear': lsSet('lr_dn_hist', '[]'); trView(); break;
        case 'wsay': speak(el.dataset.w, 'en-US', .95); break;
        case 'unsave': toggleSave(el.dataset.w); savedView(); break;
        case 'cards': try { fcOpen(); } catch (x) { } break;
        case 'qstart': quizStart(); break;
        case 'qopt': quizAnswer(el.dataset.i); break;
        case 'qcheck': { const i = $('#dz-spell', side); quizAnswer(i ? i.value : ''); break; }
        case 'qsay': if (QZ.cur) speak(QZ.cur.w, 'en-US', .95); break;
        case 'qslow': if (QZ.cur) speak(QZ.cur.w, 'en-US', .55); break;
        case 'qnext': QZ.i++; quizQ(); break;
    }
}
D.addEventListener('click', (e) => { if (root && !e.target.closest('.dz-sbox')) { const s = $('#dz-sug', root); if (s && !s.hidden) hideSug(); } });

/* ---------- full screen, like a separate app ---------- */
const view = () => D.getElementById('view-dictionary');
const visible = () => { const v = view(); return !!(v && !v.classList.contains('hidden')); };
const inCard = () => { const v = view(); return !!(v && v.closest('.lyt-card,.lyt-stage')); };
function frame() {
    const full = visible() && !inCard();
    H.classList.toggle('dz-full', full);
    if (!visible()) { stopAll(); if (S.pr) { try { S.pr.abort(); } catch (e) { } S.pr = null; } }
    requestAnimationFrame(fit);
}
function fit() {
    if (!root) return; const vv = window.visualViewport;
    if (!H.classList.contains('dz-full') || !vv) { root.style.removeProperty('--dz-h'); root.style.removeProperty('--dz-top'); return; }
    root.style.setProperty('--dz-h', Math.round(vv.height) + 'px'); root.style.setProperty('--dz-top', Math.round(vv.offsetTop) + 'px');
}
if (window.visualViewport) { visualViewport.addEventListener('resize', fit); visualViewport.addEventListener('scroll', fit); }
function leave() { stopAll(); try { navigateTo('dashboard'); } catch (e) { } }
D.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !visible()) return;
    const sh = root && $('.dz-sheet', root); if (sh) { sh.remove(); e.stopPropagation(); return; }
    const s = root && $('#dz-sug', root); if (s && !s.hidden) { hideSug(); return; }
    if (root.classList.contains('dz-w') && innerWidth < 900) { closeWord(); e.stopPropagation(); }
}, true);

function build() {
    const sec = view(); if (!sec) return;
    Array.from(sec.children).forEach((c) => c.remove());
    sec.appendChild(shell());
    paintLang();
    $$('.dz-tab', root).forEach((b) => b.classList.toggle('on', b.dataset.t === S.tab));
    setTab(S.tab);
    new MutationObserver(frame).observe(sec, { attributes: true, attributeFilter: ['class'] });
    addEventListener('resize', () => { frame(); });
    frame();
    try { window.speechSynthesis && speechSynthesis.getVoices(); } catch (e) { }
}

/* the rest of the app talks to the dictionary through these */
window.searchWord = function (w) { const was = document.body.dataset.lrView === 'dictionary'; try { navigateTo('dictionary'); } catch (e) { } wExt = (!was || window.__dzExt) ? 1 : 0; window.__dzExt = 0; search(w); setTimeout(() => { wExt = 0; }, 4000); };
window.lxEnter = function () { frame(); if (!root.classList.contains('dz-w') && S.tab === 'search') home(); const c = D.getElementById('saved-words-count'); if (c) c.textContent = saved().length; };
window.lxHome = function () { S.tok++; S.E = null; closeWord(true); setTab('search'); };
window.lxClear = window.lxHome;
window.dtTab = function (t) { setTab(t === 'tr' ? 'tr' : 'search'); };
window.trSet = function (t) { search(t); };
window.performDictSearch = function () { const i = $('#dict-search-input', root); if (i) search(i.value); };
window.DN = window.DZ = { search: search, mode: (m) => setTab(m === 'tr' ? 'tr' : 'search'), tab: setTab, open: openWord };
build();
})();
