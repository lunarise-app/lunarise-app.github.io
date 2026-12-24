
/* ===== LunaRise UX pack: new Dictionary look, My words + flashcards, grouped Hub ===== */
(function () {
    'use strict';
    const $ = (id) => document.getElementById(id);
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
    const U = () => { try { return state.user || {}; } catch (e) { return {}; } };
    const saved = () => (U().savedWords || []);
    const known = () => (U().known || []);
    const seen = () => (U().mwSeen || []);
    const isSaved = (w) => saved().some(x => x.toLowerCase() === String(w).toLowerCase());
    const uzOf = (w) => { try { return lxUzOf(w) || ''; } catch (e) { return ''; } };
    const save = () => { try { pfSave(); } catch (e) { } try { updateHeaderUI(); } catch (e) { } };
    const toast = (m) => { try { showToast(m); } catch (e) { } };
    const say = (t, acc) => { try { lxSay(t, acc); } catch (e) { } };
    const LV = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], LVN = { A1: 'Beginner', A2: 'Elementary', B1: 'Intermediate', B2: 'Upper-intermediate', C1: 'Advanced', C2: 'Proficient' };
    const I = {
        star: '<svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/></svg>',
        check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
        plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
        play: '<svg viewBox="0 0 24 24"><path d="M11 5L6 9H3v6h3l5 4zM15.5 8.5a5 5 0 010 7M18.5 5.5a9 9 0 010 13"/></svg>',
        x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
        back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
        trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/></svg>',
        cards: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="13" height="15" rx="2.5"/><path d="M8 3h10.5A2.5 2.5 0 0121 5.5V17"/></svg>',
        copy: '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V5.5A1.5 1.5 0 0014.5 4h-9A1.5 1.5 0 004 5.5v9A1.5 1.5 0 005.5 16H8"/></svg>',
        share: '<svg viewBox="0 0 24 24"><circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4M8.2 13.2l7.6 4"/></svg>',
        lang: '<svg viewBox="0 0 24 24"><path d="M4 5h9M8.5 3v2M6 5c.8 3.5 3 6 6 7.5M11 5c-.8 3.5-3 6-6 7.5M13 21l4-9 4 9M14.5 17.5h5"/></svg>',
        arrow: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
    };

    /* ================= Dictionary ================= */
    function lvPill(l) { const i = LV.indexOf(l); return i < 0 ? '' : `<span class="dx-lv l${i}">${l} · ${LVN[l]}</span>`; }
    function saveBtn(w, big) { const on = isSaved(w); return `<button class="dx-save${on ? ' on' : ''}${big ? ' big' : ''}" data-w="${esc(w)}" onclick="lxToggleSave(this,this.dataset.w)">${on ? I.check + '<span>Saved to My words</span>' : I.star + '<span>Save to My words</span>'}</button>`; }
    window.lxSaveBtn = function (b, w) { const big = b.classList.contains('big'); const d = document.createElement('div'); d.innerHTML = saveBtn(w, big); const nb = d.firstChild; b.replaceWith(nb); hint(w); return nb; };
    window.lxToggleSave = function (b, w) {
        if (isSaved(w)) { try { removeSavedWord(saved().find(x => x.toLowerCase() === String(w).toLowerCase())); } catch (e) { } toast('Removed from My words'); }
        else { try { saveWord(w); } catch (e) { } }
        window.lxSaveBtn(b, w);
        document.querySelectorAll('.dx-save[data-w]').forEach(x => { if (x !== b && x.dataset.w.toLowerCase() === String(w).toLowerCase()) window.lxSaveBtn(x, w); });
    };
    function hint(w) { const h = $('dx-hint'); if (!h) return; if (isSaved(w)) { h.hidden = false; h.innerHTML = `${I.star}<span>In My words — ${saved().length} saved</span><button onclick="fcOpen()">Practise</button><button onclick="showSavedWords()">Open</button>`; } else h.hidden = true; }
    window.lxEnter = function () {
        const mic = $('lx-mic'); if (mic) mic.hidden = !((window.SpeechRecognition || window.webkitSpeechRecognition) && window.isSecureContext);
        try { updateHeaderUI(); } catch (e) { }
        if (!window.lxCurUx) window.lxHome(); else { document.querySelectorAll('#dict-result-container .dx-save').forEach(b => window.lxSaveBtn(b, b.dataset.w)); }
    };
    window.lxHome = function () {
        window.lxCurUx = null; try { lxCur = null; } catch (e) { }
        const home = $('lx-home'), res = $('dict-result-container'); if (!home) return; if (res) res.innerHTML = ''; home.classList.remove('hidden');
        const u = U(), rec = (u.recent || []).slice(0, 8), sv = saved().slice().reverse(); let wd = null; try { wd = lxWod(); } catch (e) { }
        const date = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
        const tries = ['Meticulous', 'Ephemeral', 'Ubiquitous', 'Resilience', 'Pragmatic', 'Serendipity', 'Eloquent'];
        home.innerHTML = `
            ${wd ? `<section class="dx-wod"><div class="dx-wod-top"><span>Word of the day</span><span>${esc(date)}</span></div>
                <h3>${esc(wd.w)}</h3><div class="dx-wod-meta">${lvPill(wd.lv)}</div><p class="dx-wod-uz">${esc(wd.uz || '')}</p>
                <div class="dx-row"><button class="dx-pill" data-w="${esc(wd.w)}" onclick="lxSay(this.dataset.w,'en-GB')">${I.play}Listen</button>${saveBtn(wd.w)}<button class="dx-pill" data-w="${esc(wd.w)}" onclick="searchWord(this.dataset.w)">Open${I.arrow}</button></div></section>` : ''}
            <section class="dx-box dx-mine-box"><div class="dx-bh"><h4>${I.star}My words</h4>${sv.length ? `<button class="dx-link" onclick="showSavedWords()">See all ${sv.length}</button>` : ''}</div>
                ${sv.length ? `<div class="dx-scroll">${sv.slice(0, 14).map(w => `<button class="dx-wchip" data-w="${esc(w)}" onclick="searchWord(this.dataset.w)"><b>${esc(w)}</b><small>${esc(uzOf(w) || ' ')}</small></button>`).join('')}</div>
                <div class="dx-row"><button class="dx-btn pri" onclick="fcOpen()">${I.cards}Practise flashcards</button><button class="dx-btn" onclick="showSavedWords()">Open my words</button></div>`
                : `<p class="dx-empty">Search any word and tap <b>Save to My words</b>. Saved words show up here and in your flashcards.</p>`}</section>
            ${rec.length ? `<section class="dx-box"><div class="dx-bh"><h4>Recent searches</h4><button class="dx-link" onclick="lxRecentClear()">Clear</button></div><div class="dx-chips">${rec.map(w => `<button class="dx-chip" data-w="${esc(w)}" onclick="searchWord(this.dataset.w)">${esc(w)}</button>`).join('')}</div></section>` : ''}
            <section class="dx-box"><div class="dx-bh"><h4>Explore by level</h4><small>a random word at your level</small></div><div class="dx-levels">${LV.map((l, k) => `<button class="dx-lvb l${k}" onclick="lxLevel('${l}')"><b>${l}</b><span>${LVN[l]}</span></button>`).join('')}</div></section>
            <section class="dx-box"><div class="dx-bh"><h4>Try these</h4></div><div class="dx-chips">${tries.map(w => `<button class="dx-chip" onclick="searchWord('${w}')">${w}</button>`).join('')}</div></section>`;
    };
    window.lxLoading = function (w) { return `<article class="dx-card dx-loading"><div class="dx-tags"><span class="dx-skel" style="width:70px"></span></div><h3 class="dx-word">${esc(w)}</h3><div class="dx-skel" style="width:46%"></div><div class="dx-skel" style="width:100%;height:52px;border-radius:16px;margin-top:16px"></div></article><section class="dx-box"><div class="dx-skel" style="width:40%"></div><div class="dx-skel" style="width:90%"></div><div class="dx-skel" style="width:75%"></div></section>`; };
    window.lxNotFound = function (w) {
        let near = []; try { near = lxNear(w); } catch (e) { }
        return `<article class="dx-card dx-nf"><div class="dx-card-top"><span class="dx-tag">Not found</span><button class="dx-x" onclick="lxClear()" aria-label="Close">${I.x}</button></div><h3 class="dx-word">${esc(w)}</h3>
            <p class="dx-nfp">We couldn't find this word. Check the spelling or your internet connection — meanings and translations load online.</p>
            <div class="dx-row"><button class="dx-btn pri" data-w="${esc(w)}" onclick="dtTab('tr');trSet(this.dataset.w)">${I.lang}Translate it</button><button class="dx-btn" data-w="${esc(w)}" onclick="searchWord(this.dataset.w)">Try again</button></div></article>
            ${near.length ? `<section class="dx-box"><div class="dx-bh"><h4>Did you mean</h4></div><div class="dx-chips">${near.map(k => `<button class="dx-chip" data-w="${esc(k)}" onclick="searchWord(this.dataset.w)">${esc(k)}</button>`).join('')}</div></section>` : ''}`;
    };
    window.renderWordCard = function (item) {
        const box = $('dict-result-container'), home = $('lx-home'); if (!box) return; if (home) home.classList.add('hidden');
        let uz = item.uz; try { uz = uz || offlineUz[String(item.word).toLowerCase()] || null; } catch (e) { }
        const cur = Object.assign({}, item, { uz }); try { lxCur = cur; } catch (e) { } window.lxCurUx = cur;
        const pr = (U().prefs || {}), lg = (window.LRLP && (LRLP.main() === 'uz' || LRLP.main() === 'ru')) ? LRLP.main() : 'both', showUz = lg !== 'ru', showRu = lg !== 'uz';
        const defs = (item.defs && item.defs.length) ? item.defs : (item.def ? [{ pos: item.pos, def: item.def }] : []);
        const groups = []; defs.slice(0, 8).forEach(d => { const p = d.pos || item.pos || 'meaning'; let g = groups.find(x => x.p === p); if (!g) { g = { p, l: [] }; groups.push(g); } if (g.l.length < 4) g.l.push(d.def); });
        const w = esc(item.word), li = LV.indexOf(item.level), syn = item.syn || [];
        const alts = (a) => a && a.length ? `<div class="dx-alts">${a.slice(0, 6).map(x => `<span>${esc(x)}</span>`).join('')}</div>` : '';
        const trs = [uz && showUz ? `<div class="dx-tr uz"><span class="dx-trl">Uzbek</span><p>${esc(uz.main)}</p>${alts(uz.alts)}</div>` : '', item.ru && showRu ? `<div class="dx-tr ru"><span class="dx-trl">Russian</span><p>${esc(item.ru.main)}</p>${alts(item.ru.alts)}</div>` : ''].filter(Boolean).join('');
        const hl = (t) => { try { return hlWord(t, item.word); } catch (e) { return esc(t); } };
        const exs = (item.examples || []).slice(0, 4), real = (item.realEx || []).slice(0, 2);
        const poses = [...new Set(groups.map(g => g.p).concat(item.pos ? [item.pos] : []))].filter(p => p && p !== 'word' && p !== 'meaning').slice(0, 3);
        box.innerHTML = `
            <article class="dx-card">
                <div class="dx-card-top"><div class="dx-tags">${poses.map(p => `<span class="dx-tag">${esc(p)}</span>`).join('')}${lvPill(item.level)}</div><button class="dx-x" onclick="lxClear()" aria-label="Close">${I.x}</button></div>
                <h3 class="dx-word">${w}</h3>
                <div class="dx-pron">${item.ipa ? `<span class="dx-ipa">${esc(item.ipa)}</span>` : ''}<button class="dx-pill" data-w="${w}" onclick="lxSay(this.dataset.w,'en-US')">${I.play}US</button><button class="dx-pill" data-w="${w}" onclick="lxSay(this.dataset.w,'en-GB')">${I.play}UK</button></div>
                ${li >= 0 ? `<div class="dx-scale" aria-label="CEFR level ${item.level}">${LV.map((l, k) => `<i class="${k <= li ? 'on' : ''}"></i>`).join('')}<span>${item.level}</span></div>` : ''}
                ${saveBtn(item.word, true)}
                <p class="dx-hint" id="dx-hint" hidden></p>
            </article>
            ${trs ? `<section class="dx-trs">${trs}</section>` : ''}
            ${groups.length ? `<section class="dx-box"><div class="dx-bh"><h4>Meanings</h4></div>${groups.map((g, gi) => `<div class="dx-pos"><b>${esc(g.p)}</b><ol>${g.l.map((d, i) => `<li>${esc(d)}${gi === 0 && i === 0 && item.defUz ? `<span class="dx-defuz">${esc(item.defUz)}</span>` : ''}</li>`).join('')}</ol></div>`).join('')}</section>` : ''}
            ${exs.length || real.length ? `<section class="dx-box"><div class="dx-bh"><h4>Examples</h4><small>tap to listen</small></div><div class="dx-exs">${exs.concat(real).map(t => `<button class="dx-ex" data-t="${esc(t)}" onclick="lxSay(this.dataset.t)"><span>${hl(t)}</span>${I.play}</button>`).join('')}</div></section>` : ''}
            ${syn.length ? `<section class="dx-box"><div class="dx-bh"><h4>Similar words</h4></div><div class="dx-chips">${syn.slice(0, 10).map(x => `<button class="dx-chip" data-w="${esc(x)}" onclick="searchWord(this.dataset.w)">${esc(x)}</button>`).join('')}</div></section>` : ''}
            <div class="dx-acts"><button data-w="${w}" onclick="lxCopy(this.dataset.w)">${I.copy}Copy</button><button data-w="${w}" onclick="dtTab('tr');trSet(this.dataset.w)">${I.lang}Translate</button><button data-w="${w}" onclick="lxShare(this.dataset.w)">${I.share}Share</button></div>`;
        hint(item.word);
    };

    /* add words typed by the learner (one word or several, split by commas): letters, spaces, ' and - only */
    /* one place that turns typed or tapped text into clean English words: phone keyboards type ’ ‘ ` for the apostrophe and – — for the dash */
    function normWords(raw) {
        return String(raw || '').normalize('NFKC').replace(/[\u2018\u2019\u02BC\u0060\u00B4]/g, "'").replace(/[\u2010-\u2015\u2212]/g, '-').replace(/\u00A0/g, ' ')
            .split(/[,;\n\/|]+/).map(x => x.trim().replace(/\s+/g, ' ').replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, '')).filter(Boolean).slice(0, 30);
    }
    function addWords(raw, quiet) {
        const u = U(); u.savedWords = u.savedWords || []; const have = new Set(u.savedWords.map(x => String(x).toLowerCase())), added = [], bad = [], dup = [];
        normWords(raw).forEach(w => {
            if (!/^[A-Za-z][A-Za-z' -]{0,39}$/.test(w)) { bad.push(w); return; }
            const k = w.toLowerCase(); if (have.has(k)) { dup.push(w); return; } have.add(k); u.savedWords.push(/^[A-Z]{2,}$/.test(w) ? w : k); added.push(k);
        });
        if (added.length) {
            try { u.savedLog = u.savedLog || {}; const d = dayKey(); u.savedLog[d] = (u.savedLog[d] || 0) + added.length; } catch (e) { }
            try { pfFeed('save', 'Saved “' + added.join(', ') + '” to flashcards'); } catch (e) { }
            save(); if (!quiet) toast(added.length === 1 ? '“' + added[0] + '” added to your flashcards ⭐' : added.length + ' words added to your flashcards ⭐');
        } else if (quiet) { } else if (dup.length) toast('“' + dup[0] + '” is already in your flashcards');
        else if (bad.length) toast('Type an English word: letters only, like “journey”');
        added.dup = dup; added.bad = bad; addWords.last = added;
        try { if (added.length) window.dispatchEvent(new CustomEvent('lr-words', { detail: { added: added.slice() } })); } catch (e) { }
        return added;
    }
    window.lrAddWords = addWords;
    /* every feature saves through this: the word lands in My words, the Dictionary's saved list and the flashcards at once */
    window.lrSaveWord = function (w) { const a = addWords(w); return a.length ? 'added' : (a.dup && a.dup.length ? 'dup' : 'bad'); };
    /* a short line under an add form that says what happened, so nothing is silent */
    function addNote(id, a, raw) {
        const f = $(id); if (!f) return; let n = f.nextElementSibling; if (!n || !n.classList.contains('lr-addnote')) { n = document.createElement('div'); n.className = 'lr-addnote'; n.setAttribute('role', 'status'); n.setAttribute('aria-live', 'polite'); f.parentNode.insertBefore(n, f.nextSibling); }
        const t = a.length ? '✓ Saved: ' + a.join(', ') + ' · in My words, Dictionary and Flashcards' : (a.dup && a.dup.length) ? '“' + a.dup[0] + '” is already saved' : String(raw || '').trim() ? 'Type an English word: letters only, like “journey”' : 'Type a word first';
        n.textContent = t; n.className = 'lr-addnote ' + (a.length ? 'ok' : 'no'); clearTimeout(n._t); n._t = setTimeout(() => { n.textContent = ''; n.className = 'lr-addnote'; }, 4000);
    }
    if (!document.getElementById('lr-addnote-css')) { const st = document.createElement('style'); st.id = 'lr-addnote-css'; st.textContent = '.lr-addnote{min-height:0;margin:0 16px;font:600 13px/1.35 system-ui,sans-serif;transition:opacity .15s}.lr-addnote:empty{display:none}.lr-addnote.ok{color:#6ee7b7;margin:6px 16px 4px}.lr-addnote.no{color:#fca5a5;margin:6px 16px 4px}'; document.head.appendChild(st); }

    /* ================= My words ================= */
    const MW = { f: 'all', q: '' };
    const stC = { k: null, s: null, kn: -1, sn: -1 };
    const lowSet = (a) => new Set(a.map(x => String(x).toLowerCase()));
    function status(w) { const ka = known(), sa = seen(); if (ka !== stC.ka || ka.length !== stC.kn) { stC.ka = ka; stC.kn = ka.length; stC.k = lowSet(ka); } if (sa !== stC.sa || sa.length !== stC.sn) { stC.sa = sa; stC.sn = sa.length; stC.s = lowSet(sa); } const l = String(w).toLowerCase(); return stC.k.has(l) ? 'known' : stC.s.has(l) ? 'learning' : 'new'; }
    function mwEl() {
        let v = $('mw'); if (v) return v;
        v = document.createElement('div'); v.id = 'mw'; v.className = 'mw'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', 'My words');
        v.innerHTML = `<div class="mw-top"><button class="mw-ib" onclick="MWX.close()" aria-label="Back">${I.back}</button><div class="mw-tt"><b>My words</b><small id="mw-sub"></small></div></div>
            <div class="mw-tools"><form class="mw-add" id="mw-add-f" onsubmit="MWX.add(event)"><input id="mw-new" type="text" placeholder="Add a word, e.g. journey, borrow" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" maxlength="300" aria-label="Add a word to your flashcards"><button type="submit">${I.plus || '+'}<span>Add</span></button></form><input id="mw-q" type="search" placeholder="Search my words" autocomplete="off" oninput="MWX.search(this.value)"><div class="mw-filt" id="mw-filt"></div></div>
            <div class="mw-list" id="mw-list"></div>
            <div class="mw-bot" id="mw-bot"></div>`;
        document.body.appendChild(v); return v;
    }
    function mwPaint() {
        const all = saved().slice().reverse(), cnt = { all: all.length, new: 0, learning: 0, known: 0 }; all.forEach(w => cnt[status(w)]++);
        $('mw-sub').textContent = all.length ? `${all.length.toLocaleString('en')} saved · ${cnt.known.toLocaleString('en')} known` : 'Nothing saved yet';
        $('mw-filt').innerHTML = [['all', 'All'], ['new', 'New'], ['learning', 'Learning'], ['known', 'Known']].map(([k, n]) => `<button class="${MW.f === k ? 'on' : ''}" onclick="MWX.filter('${k}')">${n}<em>${cnt[k]}</em></button>`).join('');
        const q = MW.q.toLowerCase(), list = all.filter(w => (MW.f === 'all' || status(w) === MW.f) && (!q || w.toLowerCase().includes(q) || uzOf(w).toLowerCase().includes(q)));
        $('mw-list').innerHTML = !all.length ? `<div class="mw-empty"><div class="mw-emic">${I.star}</div><h3>Save your first word</h3><p>Open the Dictionary, search any word and tap <b>Save to My words</b>. It will appear here and in your flashcards.</p><button class="dx-btn pri" onclick="MWX.leave();navigateTo('dictionary');setTimeout(()=>{const i=document.getElementById('dict-search-input');if(i)i.focus()},300)">Open the Dictionary</button></div>`
            : !list.length ? `<p class="mw-none">No words match.</p>`
            : list.slice(0, MW.lim || 300).map(w => { const s = status(w); return `<div class="mw-row"><button class="mw-w" data-w="${esc(w)}" onclick="MWX.open(this.dataset.w)"><b>${esc(w)}</b><span>${esc(uzOf(w) || 'Tap to see the meaning')}</span></button><span class="mw-st ${s}">${s === 'known' ? 'Known' : s === 'learning' ? 'Learning' : 'New'}</span><button class="mw-ib sm" data-w="${esc(w)}" onclick="lxSay(this.dataset.w,'en-GB')" aria-label="Listen">${I.play}</button><button class="mw-ib sm rm" data-w="${esc(w)}" onclick="MWX.remove(this.dataset.w)" aria-label="Remove">${I.trash}</button></div>`; }).join('') + (list.length > (MW.lim || 300) ? `<button class="dx-btn wide" onclick="MWX.more()">Show more · ${(list.length - (MW.lim || 300)).toLocaleString('en')} left</button>` : '');
        const todo = all.filter(w => status(w) !== 'known').length;
        $('mw-bot').innerHTML = all.length ? `<button class="dx-btn pri wide" onclick="fcOpen()">${I.cards}Practise ${all.length.toLocaleString('en')} flashcards</button>${todo && todo < all.length ? `<button class="dx-btn wide" onclick="fcOpen('todo')">Only words I don't know yet (${todo})</button>` : ''}` : '';
    }
    { const _mp = mwPaint; mwPaint = function () { const r = _mp.apply(this, arguments); try { LRB.mwEnrich(); } catch (e) { } return r; }; }
    window.MWX = {
        /* closing to go somewhere else: no history step back, which would undo the next page */
        leave() { mwShut(); try { if (history.state && history.state.mw) history.replaceState(Object.assign({}, history.state, { mw: 0 }), ''); } catch (e) { } },
        open(w) { MWX.leave(); try { openSavedWord(w); } catch (e) { navigateTo('dictionary'); searchWord(w); } },
        /* closing goes through history, so the phone's Back key and the close button do the same thing */
        close() { const v = $('mw'); if (v && v.classList.contains('open') && history.state && history.state.mw) { try { history.back(); return; } catch (e) { } } mwShut(); },
        search(q) { MW.q = q || ''; MW.lim = 300; mwPaint(); },
        filter(f) { MW.f = f; MW.lim = 300; mwPaint(); },
        more() { MW.lim = (MW.lim || 300) + 500; const l = $('mw-list'), y = l ? l.scrollTop : 0; mwPaint(); if (l) l.scrollTop = y; },
        remove(w) { try { removeSavedWord(w); } catch (e) { } toast('Removed “' + w + '”'); mwPaint(); },
        add(e) { if (e) e.preventDefault(); const i = $('mw-new'); if (!i) return; const raw = i.value, a = addWords(raw, 1); addNote('mw-add-f', a, raw); if (a.length) { i.value = ''; MW.f = 'all'; MW.q = ''; const q = $('mw-q'); if (q) q.value = ''; mwPaint(); } i.focus(); }
    };
    function mwShut() { const v = $('mw'); if (v) v.classList.remove('open'); document.body.classList.remove('mw-lock'); }
    addEventListener('popstate', () => { const v = $('mw'); if (v && v.classList.contains('open') && !(history.state && history.state.mw)) mwShut(); });
    window.showSavedWords = function () { const v = mwEl(); if (!v.classList.contains('open')) { try { const st = history.state || {}; history.pushState(Object.assign({}, st, { mw: 1, i: (st.i || 0) + 1 }), ''); } catch (e) { } } MW.q = ''; MW.lim = 300; const q = $('mw-q'); if (q) q.value = ''; mwPaint(); v.classList.add('open'); document.body.classList.add('mw-lock'); };
    window.lxSavedClose = function () { MWX.leave(); };

    /* ================= Flashcards ================= */
    const FC = { q: [], total: 0, first: 0, seen: {}, rev: false, seq: 0, sheet: false, cur: null };
    I.globe = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg>';
    /* the 14 languages a saved word can be shown in */
    const FCL = [
        { c: 'uz', n: 'Uzbek', nat: 'Oʻzbekcha', f: '🇺🇿', sp: 'uz-UZ' },
        { c: 'ru', n: 'Russian', nat: 'Русский', f: '🇷🇺', sp: 'ru-RU' },
        { c: 'tr', n: 'Turkish', nat: 'Türkçe', f: '🇹🇷', sp: 'tr-TR' },
        { c: 'kk', n: 'Kazakh', nat: 'Қазақ тілі', f: '🇰🇿', sp: 'kk-KZ' },
        { c: 'ky', n: 'Kyrgyz', nat: 'Кыргызча', f: '🇰🇬', sp: 'ky-KG' },
        { c: 'tg', n: 'Tajik', nat: 'Тоҷикӣ', f: '🇹🇯', sp: 'tg-TJ' },
        { c: 'ar', n: 'Arabic', nat: 'العربية', f: '🇸🇦', sp: 'ar-SA', rtl: 1, rom: 1 },
        { c: 'zh-CN', n: 'Chinese', nat: '中文', f: '🇨🇳', sp: 'zh-CN', rom: 1 },
        { c: 'ja', n: 'Japanese', nat: '日本語', f: '🇯🇵', sp: 'ja-JP', rom: 1 },
        { c: 'ko', n: 'Korean', nat: '한국어', f: '🇰🇷', sp: 'ko-KR', rom: 1 },
        { c: 'hi', n: 'Hindi', nat: 'हिन्दी', f: '🇮🇳', sp: 'hi-IN', rom: 1 },
        { c: 'es', n: 'Spanish', nat: 'Español', f: '🇪🇸', sp: 'es-ES' },
        { c: 'fr', n: 'French', nat: 'Français', f: '🇫🇷', sp: 'fr-FR' },
        { c: 'de', n: 'German', nat: 'Deutsch', f: '🇩🇪', sp: 'de-DE' }
    ];
    const lcode = (L) => L.c.split('-')[0].toUpperCase();
    function fcLang() { const u = U(); let c = FCL.some(l => l.c === u.xLang) ? u.xLang : u.fcLang; if (!FCL.some(l => l.c === c)) c = (u.prefs || {}).lang === 'ru' ? 'ru' : 'uz'; return FCL.find(l => l.c === c); }
    /* translations are kept on the phone, so words seen once also work offline */
    let fcCache = {}; try { fcCache = JSON.parse(localStorage.getItem('lr_fc_tr') || '{}') || {}; } catch (e) { fcCache = {}; }
    let fcSaveT = 0; const fcBusy = {};
    function fcPersist() { clearTimeout(fcSaveT); fcSaveT = setTimeout(() => { try { const ks = Object.keys(fcCache); if (ks.length > 1600) ks.slice(0, ks.length - 1200).forEach(k => delete fcCache[k]); localStorage.setItem('lr_fc_tr', JSON.stringify(fcCache)); } catch (e) { } }, 500); }
    function fcHit(w, c) { const k = c + '|' + String(w).toLowerCase(); if (fcCache[k]) return fcCache[k]; if (c === 'uz') { const m = uzOf(w); if (m) return { m, a: [] }; } return null; }
    async function getJ(url, ms) { const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), ms); try { const r = await fetch(url, { signal: ctl.signal }); return await r.json(); } finally { clearTimeout(to); } }
    async function fcNet(w, c) {
        try {
            const d = await getJ('https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=' + encodeURIComponent(c) + '&dt=t&dt=bd&dt=rm&q=' + encodeURIComponent(w), 6500);
            const ch = d[0] || [], m = ch.filter(x => x && x[0] != null).map(x => x[0]).join('').trim(); if (!m) throw 0;
            const rm = (ch.find(x => x && x[0] == null && x[2]) || [])[2] || '', a = [];
            (d[1] || []).forEach(g => (g[1] || []).forEach(x => { if (x && x.toLowerCase() !== m.toLowerCase() && !a.includes(x)) a.push(x); }));
            return { m, a: a.slice(0, 4), r: String(rm) };
        } catch (e) {
            try {
                const d = await getJ('https://api.mymemory.translated.net/get?langpair=en|' + encodeURIComponent(c) + '&q=' + encodeURIComponent(w), 7000), t = d && d.responseData && d.responseData.translatedText;
                return t && !/MYMEMORY WARNING/i.test(t) ? { m: String(t).trim(), a: [] } : null;
            } catch (e2) { return null; }
        }
    }
    function fcTr(w, c) {
        const k = c + '|' + String(w).toLowerCase(), hit = fcHit(w, c); if (hit) return Promise.resolve(hit); if (fcBusy[k]) return fcBusy[k];
        const own = (t) => t && t.main ? { m: String(t.main).trim(), a: (t.alts || []).filter(x => typeof x === 'string' && x.toLowerCase() !== String(t.main).toLowerCase()).slice(0, 4) } : null;
        return fcBusy[k] = (async () => {
            let r = null;
            try { if (c === 'uz') r = own(await translateToUz(w)); else if (c === 'ru') r = own(await translateToRu(w)); } catch (e) { }
            if (!r) r = await fcNet(w, c);
            delete fcBusy[k]; if (r && r.m) { fcCache[k] = r; fcPersist(); } return r && r.m ? r : null;
        })();
    }
    let fcVoices = [];
    const fcVoiceLoad = () => { try { fcVoices = speechSynthesis.getVoices() || []; } catch (e) { } };
    try { fcVoiceLoad(); speechSynthesis.addEventListener('voiceschanged', fcVoiceLoad); } catch (e) { }
    const voiceFor = (L) => { const p = L.c.split('-')[0].toLowerCase(); return fcVoices.find(v => String(v.lang).toLowerCase().replace('_', '-').startsWith(p)); };
    window.LRW = { langs: FCL, lang: fcLang, tr: fcTr, hit: fcHit, voice: voiceFor, code: lcode, save };
    function fcEl() {
        let v = $('mwfc'); if (v) return v;
        v = document.createElement('div'); v.id = 'mwfc'; v.className = 'mwfc'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', 'Flashcards');
        v.innerHTML = `<div class="mwfc-top"><button class="mw-ib" onclick="FCX.close()" aria-label="Close">${I.x}</button><div class="mwfc-prog"><i id="fc2-bar"></i></div><span id="fc2-n" class="mwfc-n"></span><button class="mw-ib sm mwfc-plus" onclick="FCX.addOpen()" aria-label="Add a word">${I.plus || '+'}</button><button class="mwfc-mode" id="fc2-mode" onclick="FCX.mode()" aria-label="Switch which side shows first"></button></div>
            <form class="mwfc-addf" id="fc2-add" hidden onsubmit="FCX.addGo(event)"><input id="fc2-new" type="text" placeholder="Add a word to this deck" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go" maxlength="300" aria-label="Add a word"><button type="submit">Add</button><button type="button" class="ghost" onclick="FCX.addClose()" aria-label="Cancel">${I.x}</button></form>
            <div class="mwfc-stage" id="fc2-stage"><div class="mwfc-card" id="fc2-card" onclick="FCX.flip()"><div class="f front" id="fc2-front"></div><div class="f back" id="fc2-back"></div></div>
                <div class="mwfc-lbar"><div class="mwfc-langs" id="fc2-langs" role="radiogroup" aria-label="Translation language"></div><button class="mwfc-all" id="fc2-all" onclick="FCX.all()" aria-label="See this word in all ${FCL.length} languages">${I.globe}<span>All ${FCL.length}</span></button></div>
                <p class="mwfc-tip" id="fc2-tip">Tap the card to flip · swipe right if you know it</p></div>
            <div class="mwfc-acts" id="fc2-acts"><button class="mwfc-b no" onclick="FCX.answer(false)">${I.x}<span>Again</span></button><button class="mwfc-b yes" onclick="FCX.answer(true)">${I.check}<span>I know it</span></button></div>
            <div class="mwfc-done" id="fc2-done" hidden></div>
            <div class="mwfc-sh" id="fc2-sh" hidden><div class="mwfc-sh-bg" onclick="FCX.sheetClose()"></div><div class="mwfc-sh-p" role="dialog" aria-modal="true" aria-labelledby="fc2-sh-t"><div class="mwfc-sh-h"><div><b id="fc2-sh-t"></b><small>in ${FCL.length} languages · tap one to use it on your cards</small></div><button class="mw-ib sm" onclick="FCX.sheetClose()" aria-label="Close">${I.x}</button></div><div class="mwfc-sh-l" id="fc2-sh-l"></div></div></div>`;
        document.body.appendChild(v);
        const card = v.querySelector('#fc2-card'); let x0 = null, dx = 0;
        card.addEventListener('pointerdown', e => { if (e.target.closest && e.target.closest('button')) return; x0 = e.clientX; dx = 0; card.setPointerCapture && card.setPointerCapture(e.pointerId); });
        card.addEventListener('pointermove', e => { if (x0 == null) return; dx = e.clientX - x0; if (Math.abs(dx) > 6) { card.style.transform = `translateX(${dx}px) rotate(${dx / 18}deg)`; card.dataset.sw = dx > 40 ? 'yes' : dx < -40 ? 'no' : ''; } });
        const up = () => { if (x0 == null) return; const d = dx; x0 = null; card.style.transform = ''; card.dataset.sw = ''; if (Math.abs(d) > 90) { card.dataset.skipClick = '1'; FCX.answer(d > 0); setTimeout(() => { card.dataset.skipClick = ''; }, 50); } else if (Math.abs(d) > 6) { card.dataset.skipClick = '1'; setTimeout(() => { card.dataset.skipClick = ''; }, 50); } };
        card.addEventListener('pointerup', up); card.addEventListener('pointercancel', up);
        const lb = v.querySelector('#fc2-langs'); lb.addEventListener('scroll', () => fcFade(lb), { passive: true });
        return v;
    }
    function fcStrip() {
        const L = fcLang(), box = $('fc2-langs'); if (!box) return;
        LRLP.reg('fc', { title: 'Translation language', sub: 'Cards show the meaning in this language.', items: () => FCL.map(l => ({ c: l.c, f: l.f, n: l.n, nat: l.nat, rtl: l.rtl })), cur: () => fcLang().c, pick: (c) => FCX.lang(c) });
        box.innerHTML = LRLP.btn('fc', 1);
        fcFade(box);
    }
    function fcFade(box) { const x = box.scrollLeft, l = x > 4, r = x + box.clientWidth < box.scrollWidth - 4; box.dataset.f = (l ? 'l' : '') + (r ? 'r' : ''); }
    async function fcShow(keep) {
        const w = FC.q[0], front = $('fc2-front'), back = $('fc2-back'), card = $('fc2-card'); if (!w) return;
        const L = fcLang(), seq = ++FC.seq;
        if (!keep) { card.classList.remove('flip'); $('fc2-tip').classList.remove('off'); }
        const done = FC.total - FC.q.length; $('fc2-bar').style.width = (done / FC.total * 100) + '%'; $('fc2-n').textContent = (done + 1) + ' / ' + FC.total;
        $('fc2-mode').innerHTML = FC.rev ? `${lcode(L)}<em>→</em>EN` : `EN<em>→</em>${lcode(L)}`;
        fcStrip();
        const st = status(w), tag = `<span class="mwfc-tag ${st}">${st === 'known' ? 'Known' : st === 'learning' ? 'Learning' : 'New'}</span>`;
        let e = null; try { e = engCache[w.toLowerCase()] || offlineWords[w.toLowerCase()]; } catch (x) { }
        const def = e && e.def ? e.def : ''; let ex = ''; try { ex = lifeExamples(w, (e && e.pos) || guessPos(w, { main: uzOf(w) }))[0]; } catch (x) { }
        const more = (def ? `<p class="def">${esc(def)}</p>` : '') + (ex ? `<p class="ex">“${esc(ex)}”</p>` : '');
        const listenEn = `<button class="dx-pill" data-w="${esc(w)}" onclick="event.stopPropagation();lxSay(this.dataset.w,'en-GB')">${I.play}Listen</button>`;
        const lab = `<span class="mwfc-lab"><i>${L.f}</i><b>${esc(L.n)}</b></span>`;
        const paint = (t, mode) => {
            const dir = L.rtl ? ' dir="rtl"' : '';
            const main = t ? `<h3 class="tr"${dir} lang="${L.c}">${esc(t.m)}</h3>${t.r && L.rom ? `<i class="mwfc-rom">${esc(t.r)}</i>` : ''}`
                : mode === 'load' ? `<span class="mwfc-sk" role="status" aria-label="Loading the translation"></span>`
                : `<p class="mwfc-off">The ${esc(L.n)} translation needs the internet.</p><button class="dx-pill" onclick="event.stopPropagation();FCX.retry()">Try again</button>`;
            const alts = t && t.a && t.a.length ? `<div class="mwfc-alts"${dir}>${t.a.slice(0, 3).map(a => `<span>${esc(a)}</span>`).join('')}</div>` : '';
            const sayT = t && voiceFor(L) ? `<button class="dx-pill" onclick="event.stopPropagation();FCX.sayTr()">${I.play}Listen</button>` : '';
            front.innerHTML = FC.rev ? `${tag}${lab}${main}${sayT}` : `${tag}<h3>${esc(w)}</h3>${listenEn}`;
            back.innerHTML = FC.rev ? `<span class="mwfc-lab"><i>🇬🇧</i><b>English</b></span><h3>${esc(w)}</h3>${listenEn}${more}`
                : `${lab}${main}${alts}${sayT}<small class="en">${esc(w)}</small>${more}`;
            FC.cur = t || null;
            try { LRB.fcEnrich(w, front, back); } catch (e) { }
        };
        const hit = fcHit(w, L.c); paint(hit, hit ? '' : 'load');
        if (!keep) { try { if (!FC.rev && (U().prefs || {}).autoSpeak !== false) say(w, 'en-GB'); } catch (x) { } }
        if (!hit) { const t = await fcTr(w, L.c); if (seq !== FC.seq) return; paint(t, t ? '' : 'fail'); }
        if (FC.q[1]) { fcTr(FC.q[1], L.c); try { LRB.fcNext(FC.q[1]); } catch (e) { } }
    }
    function trCell(t, l) { return t ? esc(t.m) + (t.r && l.rom ? `<small>${esc(t.r)}</small>` : '') : '<em class="mwfc-na">Needs internet</em>'; }
    function fcSheetPaint() {
        const w = FC.q[0], L = fcLang(), list = $('fc2-sh-l'); if (!w || !list) return;
        $('fc2-sh-t').textContent = w;
        list.innerHTML = FCL.map(l => { const t = fcHit(w, l.c), on = l.c === L.c; return `<button class="mwfc-lr${on ? ' on' : ''}" data-c="${l.c}" aria-pressed="${on}" onclick="FCX.pick('${l.c}')"><i class="fl">${l.f}</i><span class="nm"><b>${esc(l.n)}</b><small>${esc(l.nat)}</small></span><span class="tx"${l.rtl ? ' dir="rtl"' : ''} lang="${l.c}">${t ? trCell(t, l) : '<em class="mwfc-sk sm"></em>'}</span><span class="ck">${I.check}</span></button>`; }).join('');
        FCL.forEach(l => { if (fcHit(w, l.c)) return; fcTr(w, l.c).then(t => { if (!FC.sheet || FC.q[0] !== w) return; const c = list.querySelector(`[data-c="${l.c}"] .tx`); if (c) c.innerHTML = trCell(t, l); }); });
    }
    function fcSheetClose(back) {
        const s = $('fc2-sh'); if (!s || !FC.sheet) return; FC.sheet = false; s.classList.remove('in');
        setTimeout(() => { if (!FC.sheet) s.hidden = true; }, 280); if (back !== false) { const b = $('fc2-all'); if (b) b.focus({ preventScroll: true }); }
    }
    window.FCX = {
        flip() { const c = $('fc2-card'); if (c.dataset.skipClick) return; c.classList.toggle('flip'); $('fc2-tip').classList.add('off'); if (FC.rev && c.classList.contains('flip')) say(FC.q[0], 'en-GB'); },
        mode() { FC.rev = !FC.rev; fcShow(); },
        addOpen() { const f = $('fc2-add'); if (!f) return; f.hidden = !f.hidden; if (!f.hidden) setTimeout(() => { const i = $('fc2-new'); if (i) i.focus(); }, 30); },
        addClose() { const f = $('fc2-add'); if (f) f.hidden = true; },
        addGo(e) { if (e) e.preventDefault(); const i = $('fc2-new'); if (!i) return; const raw = i.value, a = addWords(raw, 1); addNote('fc2-add', a, raw); if (!a.length) { i.focus(); return; } i.value = ''; FC.q = FC.q || []; const at = Math.min(1, FC.q.length); FC.q.splice(at, 0, ...a); FC.total = (FC.total || 0) + a.length; if ($('fc2-done') && !$('fc2-done').hidden) { $('fc2-done').hidden = true; $('fc2-stage').hidden = false; $('fc2-acts').hidden = false; FC.q = a.slice(); FC.total = a.length; FC.first = 0; FC.seen = {}; } fcShow(true); setTimeout(() => { const n = $('fc2-new'); if (n && !$('fc2-add').hidden) n.focus(); }, 30); },
        lang(c) { if (!FCL.some(l => l.c === c)) return; U().fcLang = c; save(); fcShow(true); },
        pick(c) { FCX.lang(c); if (FC.sheet) { document.querySelectorAll('#fc2-sh-l .mwfc-lr').forEach(b => { const on = b.dataset.c === c; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); setTimeout(() => fcSheetClose(), 220); } },
        retry() { fcShow(true); },
        sayTr() { const t = FC.cur, L = fcLang(); if (!t) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t.m); u.lang = L.sp; const v = voiceFor(L); if (v) u.voice = v; u.rate = .9; speechSynthesis.speak(u); } catch (e) { } },
        all() { const s = $('fc2-sh'); if (!s || !FC.q[0]) return; FC.sheet = true; s.hidden = false; fcSheetPaint(); requestAnimationFrame(() => { s.classList.add('in'); const on = s.querySelector('.mwfc-lr.on'); if (on) { on.focus({ preventScroll: true }); on.scrollIntoView({ block: 'nearest' }); } }); },
        sheetClose() { fcSheetClose(); },
        sheetOpen() { return FC.sheet; },
        answer(k) {
            if (FC.sheet) fcSheetClose(false);
            const w = FC.q.shift(); if (!w) return; const u = U(); u.known = u.known || []; u.mwSeen = u.mwSeen || [];
            if (!u.mwSeen.includes(w)) u.mwSeen.push(w);
            if (window.SRS && !FC.seen[w]) SRS.mark(w, k); if (!k && window.LAB && !FC.seen[w]) LAB.err.add({ k: 'word', t: w, fix: '', why: 'Missed in flashcards', src: 'Flashcards' }); if (k) { if (!FC.seen[w]) FC.first++; if (!u.known.includes(w)) u.known.push(w); } else { FC.q.push(w); u.known = u.known.filter(x => x !== w); }
            FC.seen[w] = true; try { u.fcDate = dayKey(); } catch (e) { } save();
            const c = $('fc2-card'); c.classList.add(k ? 'go-r' : 'go-l'); setTimeout(() => { c.classList.remove('go-r', 'go-l'); if (!FC.q.length) return fcFinish(); fcShow(); }, 220);
        },
        /* like My words: the close button and the phone's Back key both step back through history */
        close() { const f = $('mwfc'); if (f && f.classList.contains('open') && history.state && history.state.fc) { try { history.back(); return; } catch (e) { } } FCX.shut(); },
        shut() { if (FC.sheet) fcSheetClose(false); const v = $('mwfc'); if (v) v.classList.remove('open'); document.body.classList.remove('mw-lock'); const m = $('mw'); if (m && m.classList.contains('open')) { document.body.classList.add('mw-lock'); mwPaint(); } try { renderHub(); } catch (e) { } },
        again(only) { window.fcOpen(only); }
    };
    function fcFinish() {
        $('fc2-bar').style.width = '100%'; $('fc2-stage').hidden = true; $('fc2-acts').hidden = true;
        const d = $('fc2-done'); d.hidden = false; const pct = Math.round(FC.first / FC.total * 100);
        d.innerHTML = `<div class="mwfc-ring" style="--p:${(FC.first / FC.total).toFixed(3)}"><b>${pct}%</b></div><h3>${FC.first === FC.total ? 'Perfect round!' : 'Round complete'}</h3><p>You knew <b>${FC.first}</b> of <b>${FC.total}</b> words on the first try.</p>
            <div class="mwfc-dbtn"><button class="dx-btn pri wide" onclick="FCX.again()">Practise again</button>${FC.first < FC.total ? `<button class="dx-btn wide" onclick="FCX.again('todo')">Only the words I missed</button>` : ''}<button class="dx-btn wide" onclick="FCX.close()">Done</button></div>`;
        try { pfFeed('cards', 'Finished a flashcard round (' + FC.first + '/' + FC.total + ' on first try)'); } catch (e) { }
        try { if (FC.first === FC.total) triggerConfetti(); } catch (e) { }
    }
    window.fcOpen = function (only) {
        let words = saved().slice(); if (!only && window.SRS) { const dw = SRS.list(); if (dw.length) words = dw.slice(); } if (only === 'todo') { const k = known().map(x => x.toLowerCase()); words = words.filter(w => !k.includes(w.toLowerCase())); if (!words.length) words = saved().slice(); }
        if (!words.length) { toast('Add your first words to start the flashcards'); try { showSavedWords(); setTimeout(() => { const i = $('mw-new'); if (i) i.focus(); }, 250); } catch (e) { } return; }
        for (let i = words.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [words[i], words[j]] = [words[j], words[i]]; }
        FC.q = words; FC.total = words.length; FC.first = 0; FC.seen = {}; fcVoiceLoad();
        const v = fcEl(); if (!v.classList.contains('open')) { try { const st = history.state || {}; history.pushState(Object.assign({}, st, { fc: 1, i: (st.i || 0) + 1 }), ''); } catch (e) { } } if (FC.sheet) fcSheetClose(false); $('fc2-stage').hidden = false; $('fc2-acts').hidden = false; $('fc2-done').hidden = true; v.classList.add('open'); document.body.classList.add('mw-lock'); fcShow();
    };
    window.fcClose = function () { FCX.close(); };
    addEventListener('popstate', () => { const f = $('mwfc'); if (f && f.classList.contains('open') && !(history.state && history.state.fc)) FCX.shut(); });
    document.addEventListener('keydown', (e) => {
        const f = $('mwfc'); if (f && f.classList.contains('open')) { if (FCX.sheetOpen()) { if (e.key === 'Escape') FCX.sheetClose(); return; } const ui = e.target && e.target.closest && e.target.closest('.mwfc-lbar,.mwfc-top,.mwfc-done,.mwfc-addf,input,textarea,select,button'); if (e.key === 'Escape') FCX.close(); else if (ui) return; else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); FCX.flip(); } else if (e.key === 'ArrowRight') FCX.answer(true); else if (e.key === 'ArrowLeft') FCX.answer(false); return; }
        const m = $('mw'); if (m && m.classList.contains('open') && e.key === 'Escape') MWX.close();
    });

    /* ================= Hub: clear groups ================= */
    const GROUPS = [['Learn', 'Lessons and full exam practice', ['exams', 'grammar', 'reading', 'library']], ['Words', 'Look up, save and remember', ['dictionary', 'mywords', 'classroom']], ['Practise speaking', 'With AI and with real people', ['ai', 'club']], ['Play', 'Learn with games', ['games', 'wordforge']], ['Watch', 'Movies and the English Lab', ['movies', 'lab']], ['More', '', ['mentors', 'profile']]];
    function tileList() {
        let T = []; try { T = HB_TILES.slice(); } catch (e) { }
        const sv = saved().length, kn = known().filter(w => isSaved(w)).length;
        T = T.filter(t => t.id !== 'cards');
        T.push({ id: 'mywords', icon: 'fa-star', g: 'linear-gradient(135deg,#f59e0b,#f472b6)', title: 'My words', desc: 'Your saved words and flashcards.', live: () => sv ? sv + ' saved · ' + kn + ' known' : 'Save your first word', go: 'showSavedWords()', isNew: 1 });
        T.push({ id: 'classroom', icon: 'fa-chalkboard-user', g: 'linear-gradient(135deg,#5ee3c1,#8f7dff)', title: 'Classroom', desc: 'Homework from your teacher, done with Luna. Teachers: create a class.', live: () => { const c = (U().cr) || {}, n = Object.keys(c.joined || {}).length; return c.tch ? 'Teacher · open your classes' : n ? n + ' class' + (n > 1 ? 'es' : '') + ' · open homework' : 'Join with your teacher’s link'; }, go: 'LRClass.open()', isNew: 1 });
        return T;
    }
    function hubGroups() {
        const box = $('hb-bento'); if (!box) return; const T = tileList(), by = {}; T.forEach(t => by[t.id] = t);
        const used = new Set(); const tile = (t) => { used.add(t.id); let live = ''; try { live = t.live ? t.live() : ''; } catch (e) { } return `<button class="hg-t" onclick="${t.go}"><span class="hg-ic" style="background:${t.g}"><i class="fa-solid ${t.icon}"></i></span><span class="hg-tx"><b>${t.title}${t.id === 'club' || t.id === 'mywords' || t.id === 'classroom' ? '<em>New</em>' : ''}</b><small>${t.desc}</small>${live ? `<span class="hg-live">${live}</span>` : ''}</span></button>`; };
        let html = GROUPS.map(([n, s, ids]) => { const ts = ids.map(i => by[i]).filter(Boolean); if (!ts.length) return ''; return `<section class="hg"><div class="hg-h"><h3>${n}</h3>${s ? `<small>${s}</small>` : ''}</div><div class="hg-g">${ts.map(tile).join('')}</div></section>`; }).join('');
        const rest = T.filter(t => !used.has(t.id)); if (rest.length) html += `<section class="hg"><div class="hg-h"><h3>Also</h3></div><div class="hg-g">${rest.map(tile).join('')}</div></section>`;
        box.innerHTML = html; box.classList.add('hg-wrap');
    }
    const _rh = window.renderHub;
    if (typeof _rh === 'function') window.renderHub = function () { const r = _rh.apply(this, arguments); try { hubGroups(); } catch (e) { console.warn(e); } return r; };
    const _uh = window.updateHeaderUI;
    if (typeof _uh === 'function') window.updateHeaderUI = function () { const r = _uh.apply(this, arguments); try { const m = $('mw'); if (m && m.classList.contains('open')) mwPaint(); } catch (e) { } return r; };
    try { // put the 'what would you like to do' menu right under the greeting
        const bento = $('hb-bento'), wrap = bento && bento.parentElement, hero = $('hb-greet') && $('hb-greet').closest('#view-dashboard > *');
        if (wrap && hero && wrap !== hero) { hero.after(wrap); const h = wrap.querySelector('.hb-h'); if (h) h.innerHTML = '<i class="fa-solid fa-compass text-indigo-400"></i> What would you like to do?'; }
    } catch (e) { }
    try { const hv = $('view-dashboard'); if (hv && !hv.classList.contains('hidden')) window.renderHub(); } catch (e) { }
    try { const dv = $('view-dictionary'); if (dv && !dv.classList.contains('hidden')) window.lxHome(); } catch (e) { }
})();
