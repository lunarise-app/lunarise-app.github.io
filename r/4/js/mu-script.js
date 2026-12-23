
/*MUSIC_START*/
(function () {
    let AU = 'https://api.audius.co/v1', AUH = null, lastErr = '';
    const APP = 'LunaRise';
    async function aget(path) {
        const tryHost = async base => { const d = await jget(base + path); if (!d || !Array.isArray(d.data)) throw new Error('bad response'); return d; };
        try { return await tryHost(AU); }
        catch (e) {
            lastErr = String(e && e.message || e);
            if (!AUH) { try { const h = await jget('https://api.audius.co'); AUH = (h.data || []).filter(x => /^https:/.test(x)); } catch (e2) { AUH = []; lastErr += ' / ' + String(e2 && e2.message || e2); } }
            for (const h of AUH.slice().sort(() => Math.random() - .5).slice(0, 3)) { try { const d = await tryHost(h + '/v1'); AU = h + '/v1'; return d; } catch (e3) { lastErr = String(e3 && e3.message || e3); } }
            throw new Error(lastErr || 'network');
        }
    }
    const $ = id => document.getElementById(id);
    const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const MOODS = [
        { n: 'Focus', e: '🎯', q: 'lofi study', g: '#6366f1,#22d3ee', d: 'Lo-fi for studying' },
        { n: 'Relax', e: '🌿', q: 'ambient chill', g: '#10b981,#22d3ee', d: 'Calm & ambient' },
        { n: 'Energy', e: '⚡', q: 'electronic dance', g: '#f59e0b,#ef4444', d: 'Boost your mood' },
        { n: 'Sleep', e: '🌙', q: 'calm piano', g: '#4338ca,#a855f7', d: 'Soft piano' },
        { n: 'Pop', e: '🎤', q: 'pop', g: '#ec4899,#8b5cf6', d: 'English pop' },
        { n: 'Hip-Hop', e: '🎧', q: 'hip hop', g: '#0f172a,#7c3aed', d: 'Beats & rap' },
        { n: 'Acoustic', e: '🎸', q: 'acoustic guitar', g: '#d97706,#f472b6', d: 'Guitar & vocals' },
        { n: 'Classical', e: '🎻', q: 'classical', g: '#0ea5e9,#6366f1', d: 'Timeless' }
    ];
    function S() {
        const u = state.user; u.music = u.music || {}; const m = u.music;
        m.fav = m.fav || []; m.rec = m.rec || []; m.pl = m.pl || [];
        if (!m.v3) { m.src = 'i'; m.v3 = 1; }
        if (!m.v7) { m.v7 = 1; m.src = 'a'; }
        if (m.src !== 'c') m.src = 'a';
        if (!m.v5) { m.v5 = 1; const f = x => x && (x.s === 'a' || x.s === 'c'); m.fav = m.fav.filter(f); m.rec = m.rec.filter(f); m.pl.forEach(p => { p.tracks = (p.tracks || []).filter(f); }); }
        m.jkey = m.jkey || '';
        if (m.vol == null) m.vol = 1; m.rep = m.rep || 0; m.shuf = !!m.shuf; return m;
    }
    const save = () => { try { pfSave(); } catch (e) { } };
    const key = t => t.s + ':' + t.id;
    const isFav = t => S().fav.some(x => key(x) === key(t));
    const au = new Audio(); au.preload = 'auto';
    const LY = { g: (function () { try { return parseFloat(localStorage.getItem('mu_lyg')) || 0; } catch (e) { return 0; } })(), on: false, key: '', lines: null, memo: {}, ci: -2, off: 0, est: 0, anchor: null };
    let failRun = 0, Q = [], qi = -1, view = 'disc', shown = [], busy = 0, sleepT = null, sleepMin = 0, drag = false, plOpen = null, failed = 0, lastQuery = '';
    const fmt = s => { if (!isFinite(s) || s < 0) s = 0; s = Math.floor(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
    const cur = () => Q[qi] || null;

    /* ---------- network ---------- */
    async function jget(url) {
        const c = new AbortController(), to = setTimeout(() => c.abort(), 14000);
        try { const r = await fetch(url, { signal: c.signal }); if (!r.ok) throw new Error(r.status); return await r.json(); } finally { clearTimeout(to); }
    }
    function jsonp(url) {
        return new Promise((res, rej) => {
            const cb = 'mucb' + Date.now() + Math.floor(Math.random() * 999), s = document.createElement('script');
            const done = () => { delete window[cb]; s.remove(); clearTimeout(to); };
            const to = setTimeout(() => { done(); rej(new Error('timeout')); }, 14000);
            window[cb] = d => { done(); res(d); };
            s.onerror = () => { done(); rej(new Error('net')); };
            s.src = url + '&callback=' + cb; document.head.appendChild(s);
        });
    }
    const normA = x => ({ s: 'a', id: x.id, t: x.title || 'Untitled', a: (x.user && x.user.name) || 'Unknown', art: (x.artwork && (x.artwork['480x480'] || x.artwork['150x150'])) || '', d: x.duration || 0 });
    const normJ = x => ({ s: 'j', id: String(x.id), t: x.name || 'Untitled', a: x.artist_name || 'Unknown', art: x.image || x.album_image || '', d: +x.duration || 0, u: x.audio });
    function jam(extra) {
        const k = S().jkey; if (!k) throw new Error('nokey');
        return jsonp(`https://api.jamendo.com/v3.0/tracks/?client_id=${encodeURIComponent(k)}&format=jsonpp&vocalinstrumental=vocal&lang=en&audioformat=mp32&imagesize=300&include=musicinfo&limit=200${extra}`)
            .then(d => { if (d.headers && d.headers.status !== 'success') throw new Error('badkey'); return (d.results || []).filter(x => x.audio).map(normJ); });
    }
    const normI = x => ({ s: 'i', id: String(x.trackId), t: x.trackName || 'Untitled', a: x.artistName || 'Unknown', art: (x.artworkUrl100 || '').replace('100x100', '400x400'), d: 30, u: x.previewUrl });
    const MORE_ARTISTS = ["Ellie Goulding", "Calvin Harris", "David Guetta", "Avicii", "Zedd", "The Chainsmokers", "Marshmello", "Kygo", "Martin Garrix", "Alan Walker", "Lewis Capaldi", "Tom Odell", "James Arthur", "George Ezra", "Passenger", "Hozier", "Lana Del Rey", "Lorde", "Halsey", "Camila Cabello", "Demi Lovato", "Miley Cyrus", "Britney Spears", "Madonna", "Prince", "David Bowie", "Pink Floyd", "Led Zeppelin", "The Rolling Stones", "Fleetwood Mac", "Bon Jovi", "Guns N' Roses", "AC/DC", "Green Day", "Red Hot Chili Peppers", "Foo Fighters", "Radiohead", "Muse", "The Killers", "Kings of Leon", "Paramore", "Fall Out Boy", "Panic! At The Disco", "Twenty One Pilots", "5 Seconds of Summer", "One Direction", "Backstreet Boys", "NSYNC", "Spice Girls", "Take That", "Westlife", "Boyzone", "Celine Dion", "Mariah Carey", "Alicia Keys", "Usher", "Chris Brown", "Nicki Minaj", "Cardi B", "Doja Cat", "SZA", "Kendrick Lamar", "Travis Scott", "J. Cole", "Jay-Z", "50 Cent", "Snoop Dogg", "Dr. Dre", "2Pac", "The Notorious B.I.G.", "Lil Nas X", "Khalid", "Daft Punk", "Gotye", "Passenger", "Tones and I", "Sia", "Pitbull", "Enrique Iglesias", "Shakira", "Ricky Martin", "Jason Derulo", "Flo Rida", "Black Eyed Peas", "Timbaland", "Kelly Clarkson", "Pink", "Avril Lavigne", "Michael Bublé", "Frank Sinatra", "Elvis Presley", "Bob Marley", "Johnny Cash", "Dolly Parton", "Luke Combs", "Morgan Wallen", "Zach Bryan", "Chris Stapleton", "Kenny Rogers", "Bee Gees", "Stevie Wonder", "Lionel Richie", "Phil Collins", "Sting", "U2", "Depeche Mode", "The Cure", "Bruce Springsteen", "Billy Joel", "Rod Stewart", "Tina Turner", "Amy Winehouse", "Duffy", "Jessie J", "Little Mix", "Anne-Marie", "Rita Ora", "Ava Max", "Tate McRae", "Sabrina Carpenter", "Chappell Roan", "Gracie Abrams", "Benson Boone", "Teddy Swims", "Noah Kahan", "Tame Impala", "Glass Animals", "Mumford & Sons", "The Lumineers", "Vance Joy", "Ben Howard", "Jack Johnson", "John Legend", "Jess Glynne", "Clean Bandit", "Rudimental", "Disclosure", "Sigrid", "Sam Fender", "Dermot Kennedy", "Stormzy", "Dave", "Central Cee"];
    const WORDS = ['love', 'heart', 'baby', 'night', 'dance', 'girl', 'boy', 'fire', 'dream', 'summer', 'sun', 'moon', 'rain', 'home', 'road', 'time', 'life', 'world', 'money', 'party', 'crazy', 'kiss', 'cry', 'fly', 'free', 'wild', 'young', 'forever', 'tonight', 'angel', 'devil', 'heaven', 'hell', 'blue', 'red', 'black', 'gold', 'light', 'dark', 'shadow', 'ocean', 'river', 'city', 'street', 'rock', 'roll', 'soul', 'magic', 'dirty', 'sweet', 'bad', 'good', 'cold', 'hot', 'lonely', 'happy', 'sad', 'broken', 'lost', 'found', 'believe', 'wanna', 'gonna', 'never', 'always', 'again', 'goodbye', 'hello', 'stay', 'run', 'fall', 'rise', 'shine', 'burn', 'alive', 'dead', 'rich', 'queen', 'king', 'hero', 'stars', 'sky', 'wind', 'storm', 'thunder', 'diamond', 'ghost', 'blood', 'tears', 'smile', 'eyes', 'hands', 'body', 'mind', 'game', 'play', 'music', 'song', 'radio', 'rhythm', 'beat', 'bass', 'drum', 'guitar', 'piano', 'christmas', 'birthday', 'wedding', 'university', 'friday', 'monday', 'midnight', 'morning', 'yesterday', 'tomorrow', 'paradise', 'tropical', 'island', 'mountain', 'desert', 'snow', 'winter', 'spring', 'autumn'];
    const VGEN = ['Pop', 'Hip-Hop/Rap', 'R&B/Soul', 'Rock', 'Alternative', 'Country', 'Folk'];
    async function audGenre(g, off) {
        const d = await aget(`/tracks/trending?genre=${encodeURIComponent(g)}&time=allTime&limit=100&offset=${off}&app_name=${APP}`);
        return (d.data || []).filter(x => x.is_streamable !== false && x.duration > 90).map(normA);
    }
    const NOISE = /karaoke|tribute|instrumental|made famous|originally performed|cover version|8-bit|lullaby|piano version|workout|nightcore|sped up|slowed/i;
    const catKey = t => (t.t.toLowerCase().replace(/\(.*?\)|\[.*?\]|-.*$/g, '') + '|' + t.a.toLowerCase().split(/,|&| feat| ft/)[0]).replace(/[^a-z0-9|]/g, '');
    const normC = x => ({ s: 'c', id: String(x.trackId || x.id), t: x.trackName || x.name || 'Untitled', a: x.artistName || 'Unknown', art: (x.artworkUrl100 || '').replace('100x100', '400x400'), d: Math.round((x.trackTimeMillis || 0) / 1000) });
    async function chartMeta(cc) {
        const d = await jget(`https://rss.marketingtools.apple.com/api/v2/${cc}/music/most-played/50/songs.json`);
        const arr = (d.feed && d.feed.results) || d.results || (Array.isArray(d) ? d : []);
        return arr.map(normC);
    }
    async function catArtists(names) {
        const rs = await Promise.all(names.map(a => jsonp(`https://itunes.apple.com/search?media=music&entity=song&country=US&lang=en_us&attribute=${a.slice(0, 2) === 'w:' ? 'songTerm' : 'artistTerm'}&limit=50&term=${encodeURIComponent(a.replace(/^w:/, ''))}`).catch(() => ({ results: [] }))));
        return rs.map(r => (r.results || []).filter(x => x.kind === 'song' && !NOISE.test(x.trackName + ' ' + x.collectionName)).map(normC));
    }
    function dedupC(lists, have) {
        const seen = have || {}, out = [];
        for (let k = 0; k < 60; k++) lists.forEach(r => { const t = r[k]; if (t && !seen[catKey(t)]) { seen[catKey(t)] = 1; out.push(t); } });
        return out;
    }
    const GENRES = ['Pop', 'Rock', 'Hip-Hop', 'R&B', 'Country', 'Dance', 'Indie', 'Alternative', 'Jazz', 'Classical', 'Soundtrack', 'Acoustic', 'Lo-fi', 'Chill'];
    const ARTISTS = ['Ed Sheeran', 'Adele', 'Taylor Swift', 'Coldplay', 'Imagine Dragons', 'Eminem', 'Billie Eilish', 'The Weeknd', 'Queen', 'The Beatles', 'Michael Jackson', 'Dua Lipa', 'Bruno Mars', 'Maroon 5', 'Rihanna', 'Linkin Park', 'Oasis', 'ABBA', 'Justin Bieber', 'Ariana Grande', 'Post Malone', 'Shawn Mendes', 'Sia', 'OneRepublic', 'Lady Gaga', 'Katy Perry', 'Sam Smith', 'Harry Styles', 'Olivia Rodrigo', 'Arctic Monkeys', 'Nirvana', 'Metallica', 'Eagles', 'Elton John', 'Whitney Houston', 'Beyonce', 'Drake', 'Kanye West', 'Charlie Puth', 'Selena Gomez'];
    const CHARTS = [['us', '🇺🇸 USA Top 50'], ['gb', '🇬🇧 UK Top 50'], ['au', '🇦🇺 Australia'], ['ca', '🇨🇦 Canada'], ['ie', '🇮🇪 Ireland'], ['nz', '🇳🇿 New Zealand'], ['za', '🇿🇦 South Africa'], ['in', '🇮🇳 India'], ['sg', '🇸🇬 Singapore'], ['ph', '🇵🇭 Philippines']];
    async function chartTracks(cc) {
        const d = await jget(`https://rss.marketingtools.apple.com/api/v2/${cc}/music/most-played/50/songs.json`);
        const arr = (d.feed && d.feed.results) || d.results || (Array.isArray(d) ? d : []);
        const ids = arr.map(x => x.id).filter(Boolean); if (!ids.length) throw new Error('empty');
        const out = {}, parts = [];
        for (let i = 0; i < ids.length; i += 50) parts.push(ids.slice(i, i + 50));
        const rs = await Promise.all(parts.map(c => jsonp(`https://itunes.apple.com/lookup?country=${cc}&id=${c.join(',')}`)));
        rs.forEach(r => (r.results || []).forEach(x => { if (x.previewUrl && x.trackId) out[String(x.trackId)] = x; }));
        const list = ids.map(i => out[String(i)]).filter(Boolean).map(normI);
        if (!list.length) throw new Error('nopreview'); return list;
    }
    async function load(kind, q, artist) {
        const m = S();
        if (m.src === 'j') {
            if (kind !== 'trend') return jam(`&order=relevance&search=${encodeURIComponent(q)}`);
            const rs = await Promise.all([0, 200, 400, 600, 800].map(o => jam(`&order=popularity_total&offset=${o}`)));
            const seen = {}; return [].concat(...rs).filter(t => !seen[t.id] && (seen[t.id] = 1));
        }
        if (m.src === 'a') {
            const url = kind === 'trend' ? `/tracks/trending?limit=100&app_name=${APP}` : `/tracks/search?query=${encodeURIComponent(q)}&limit=40&app_name=${APP}`;
            const d = await aget(url);
            return (d.data || []).filter(x => x.is_streamable !== false && x.duration > 20).map(normA);
        }
        const base = 'https://itunes.apple.com/search?media=music&entity=song&country=US&lang=en_us';
        if (kind === 'trend') {
            try { return await chartTracks('us'); } catch (e) { }
            const pick = ARTISTS.slice().sort(() => Math.random() - .5).slice(0, 6);
            const rs = await Promise.all(pick.map(a => jsonp(`${base}&attribute=artistTerm&limit=6&term=${encodeURIComponent(a)}`).catch(() => ({ results: [] }))));
            const all = [].concat(...rs.map(r => r.results || [])).filter(x => x.previewUrl && x.kind === 'song'); const seen = {};
            return all.filter(x => !seen[x.trackId] && (seen[x.trackId] = 1)).sort(() => Math.random() - .5).map(normI);
        }
        const d = await jsonp(`${base}&limit=50${artist ? '&attribute=artistTerm' : ''}&term=${encodeURIComponent(q)}`);
        const seen = {};
        return (d.results || []).filter(x => x.previewUrl && !seen[x.trackId] && (seen[x.trackId] = 1)).map(normI);
    }

    /* ---------- render ---------- */
    function art(t, cls) {
        return `<div class="${cls || 'mu-art'}">🎵${t.art ? `<img src="${E(t.art)}" alt="" loading="lazy" onerror="this.remove()">` : ''}</div>`;
    }
    function rowHtml(t, i) {
        const c = cur(), on = c && key(c) === key(t), p = on && !au.paused;
        if (t.s === 'c') return `<div class="mu-row" data-i="${i}">${art(t)}<div class="mu-meta"><b>${E(t.t)}</b><span>${E(t.a)}${t.d ? ' · ' + fmt(t.d) : ''}</span></div><button class="mu-rb yt" data-act="yt" aria-label="Play full song"><i class="fa-solid fa-circle-play"></i></button><button class="mu-rb${isFav(t) ? ' on' : ''}" data-act="fav" aria-label="Favorite"><i class="${isFav(t) ? 'fa-solid' : 'fa-regular'} fa-heart"></i></button></div>`;
        return `<div class="mu-row${on ? ' cur playing' : ''}" data-i="${i}">${art(t)}<div class="mu-meta"><b>${p ? '<span class="mu-eq"><i></i><i></i><i></i></span>' : ''}${E(t.t)}</b><span>${E(t.a)} · ${fmt(t.d)}</span></div>
        <button class="mu-rb${isFav(t) ? ' on' : ''}" data-act="fav" aria-label="Favorite"><i class="${isFav(t) ? 'fa-solid' : 'fa-regular'} fa-heart"></i></button>
        <button class="mu-rb" data-act="more" aria-label="More"><i class="fa-solid fa-ellipsis-vertical"></i></button></div>`;
    }
    function listHtml(list, empty) {
        shown = list;
        if (!list.length) return `<div class="mu-empty"><div>🎶</div>${empty}</div>`;
        return list.map(rowHtml).join('');
    }
    let pageN = 60, DISC = null;
    function pagedHtml(list, n) {
        shown = list; pageN = n;
        if (!list.length) return '<div class="mu-empty"><div>🎶</div>Nothing found.</div>';
        return list.slice(0, n).map(rowHtml).join('') + (n < list.length ? `<button class="mu-more" data-act="more">Show more · ${list.length - n} left</button>` : (view === 'disc' && DISC && !DISC.done ? '<button class="mu-more" data-act="more">Load more songs ↓</button>' : ''));
    }
    function setBody(h) { $('mu-body').innerHTML = h; }


    function keyCard(bad) {
        return `<div class="mu-keycard"><div style="font-size:34px">🎤</div><b>Full-length songs with vocals</b>
        <p>This source (Jamendo) plays <b>complete English songs</b>, not 30-second clips. It needs a free Client ID (one-time, 2 minutes):</p>
        <ol><li>Open <a href="https://devportal.jamendo.com" target="_blank" rel="noopener">devportal.jamendo.com</a> and sign up (free)</li><li>Create an app → copy the <b>Client ID</b></li><li>Paste it below</li></ol>
        ${bad ? '<p style="color:#fb7185">Jamendo rejected this key. Paste the <b>Client ID</b> (short, about 8 letters/numbers) — not the Client Secret or the app name — and make sure your app is active in the Jamendo dashboard.</p>' : ''}
        <input id="mu-jk" placeholder="Client ID" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="mu-more" data-act="savekey">Save & load songs</button></div>`;
    }
    async function discover() {
        const my = ++busy; view = 'disc'; plOpen = null; tabs();
        setBody('<div class="mu-h">Top songs · with vocals</div><div id="mu-res"><div class="mu-spin"></div></div>');
        if (S().src === 'c') {
            document.querySelector('#mu-body .mu-h').textContent = 'Hit catalog · tap a song to open the full version';
            try {
                const q = ARTISTS.concat(MORE_ARTISTS).filter((x, k, a) => a.indexOf(x) === k).sort(() => Math.random() - .5).concat(WORDS.map(w => 'w:' + w).sort(() => Math.random() - .5));
                const first = q.splice(0, 32);
                const [ch, ar] = await Promise.all([Promise.all(CHARTS.map(c => chartMeta(c[0]).catch(() => []))), catArtists(first)]);
                const l = dedupC(ch.concat(ar));
                if (!l.length) throw new Error('empty'); if (my !== busy) return;
                DISC = { src: 'c', done: false, queue: q };
                $('mu-res').innerHTML = pagedHtml(l, 60);
                const h = document.querySelector('#mu-body .mu-h'); if (h) h.innerHTML = `Hit catalog <span>${l.length}</span>`;
            } catch (e) { if (my !== busy) return; $('mu-res').innerHTML = `<div class="mu-empty"><div>📡</div>Can't reach the catalog.<br>Check your internet connection.<br><br><button class="mu-ib" style="width:auto;padding:0 18px;margin:auto" onclick="muTab('disc')">Retry</button></div>`; }
            return;
        }
        try {
            const rs = await Promise.all([0, 100].reduce((acc, o) => acc.concat(VGEN.map(g => audGenre(g, o).catch(() => []))), []));
            const seen = {}, l = [];
            for (let k = 0; k < 100; k++) rs.forEach(r => { const t = r[k]; if (t && !seen[t.id]) { seen[t.id] = 1; l.push(t); } });
            if (!l.length) { const t2 = await load('trend'); t2.forEach(t => { if (!seen[t.id]) { seen[t.id] = 1; l.push(t); } }); }
            if (!l.length) throw new Error(lastErr || 'empty');
            if (my !== busy) return;
            DISC = { src: 'a', off: 200, done: false, queue: ARTISTS.concat(MORE_ARTISTS).filter((x, k, a) => a.indexOf(x) === k).sort(() => Math.random() - .5).concat(WORDS.map(w => 'w:' + w).sort(() => Math.random() - .5)) };
            $('mu-res').innerHTML = pagedHtml(l, 60);
            const h = document.querySelector('#mu-body .mu-h'); if (h) h.innerHTML = `Top songs · with vocals <span>${l.length}</span>`;
        } catch (e) { if (my !== busy) return; if (/nokey|badkey/.test(e.message)) { $('mu-res').innerHTML = keyCard(e.message === 'badkey'); return; } $('mu-res').innerHTML = `<div class="mu-empty"><div>📡</div>Can't reach the music server.<br>Check your internet connection.<br><small style="opacity:.6;word-break:break-all">${E(lastErr || '')}</small><br><br><button class="mu-ib" style="width:auto;padding:0 18px;margin:auto" onclick="muTab('disc')">Retry</button></div>`; }
    }
    async function discMore() {
        const d = DISC, have = {}; shown.forEach(t => have[key(t)] = 1); let add = [];
        try {
            if (d.src === 'c') {
                const qs = d.queue.splice(0, 8); if (!d.queue.length) d.done = true;
                add = dedupC(await catArtists(qs), Object.fromEntries(shown.map(t => [catKey(t), 1])));
            } else if (d.src === 'a') {
                const rs = await Promise.all(VGEN.map(g => audGenre(g, d.off).catch(() => []))); d.off += 100;
                const mix = []; for (let k = 0; k < 100; k++) rs.forEach(r => { if (r[k]) mix.push(r[k]); });
                add = mix; if (!add.length || d.off > 1500) d.done = true;
            } else {
                const qs = d.queue.splice(0, 5); if (!d.queue.length) d.done = true;
                const rs = await Promise.all(qs.map(a => jsonp(`https://itunes.apple.com/search?media=music&entity=song&country=US&lang=en_us&attribute=${a.slice(0, 2) === 'w:' ? 'songTerm' : 'artistTerm'}&limit=200&term=${encodeURIComponent(a.replace(/^w:/, ''))}`).catch(() => ({ results: [] }))));
                add = [].concat(...rs.map(r => r.results || [])).filter(x => x.previewUrl && x.kind === 'song').map(normI);
            }
        } catch (e) { d.done = true; }
        return add.filter(t => !have[key(t)] && (have[key(t)] = 1));
    }
    async function chartView(cc) {
        const my = ++busy, c = CHARTS.find(x => x[0] === cc) || CHARTS[0]; view = 'search'; S().src = 'i'; save(); tabs();
        setBody(`<div class="mu-h">${c[1]} · trending now</div><div id="mu-res"><div class="mu-spin"></div></div>`);
        try { const l = await chartTracks(cc); if (my !== busy) return; $('mu-res').innerHTML = listHtml(l, 'Chart is empty.'); }
        catch (e) { if (my !== busy) return; $('mu-res').innerHTML = '<div class="mu-empty"><div>📡</div>Chart could not be loaded — check your internet and try again.</div>'; }
    }
    async function search(q, artist) {
        q = (q || '').trim(); if (!q) return discover();
        const my = ++busy; view = 'search'; lastQuery = q; tabs();
        setBody(`<div class="mu-h">Results for “${E(q)}”</div><div id="mu-res"><div class="mu-spin"></div></div>`);
        try { const l = S().src === 'c' ? (await catArtists([artist ? q : q])).flat() : await load('q', q, artist); if (my !== busy) return; $('mu-res').innerHTML = listHtml(l, 'No songs found. Try another name.'); }
        catch (e) { if (my !== busy) return; $('mu-res').innerHTML = /nokey|badkey/.test(e.message) ? keyCard(e.message === 'badkey') : '<div class="mu-empty"><div>📡</div>Search failed — check your internet.</div>'; }
    }
    function tabs() {
        const act = view === 'search' ? 'disc' : view === 'plx' ? 'pl' : view; let ix = 0;
        document.querySelectorAll('#mu-tabs button').forEach((b, k) => { const on = b.dataset.t === act; b.classList.toggle('on', on); if (on) ix = k; });
        const dk = $('mu-tabs'); if (dk && dk._ix !== ix) { dk._ix = ix; dk.style.setProperty('--i', ix); dk.classList.remove('go'); void dk.offsetWidth; dk.classList.add('go'); try { navigator.vibrate && navigator.vibrate(8); } catch (e) { } }
        document.querySelectorAll('#mu-src button').forEach(b => b.classList.toggle('on', b.dataset.s === S().src));
    }
    function queueView() { busy++; view = 'queue'; tabs(); setBody(`<div class="mu-h">Up next <span>${Q.length}</span></div>` + listHtml(Q, 'Queue is empty. Use ⋯ → Add to queue.')); }
    function favs() { busy++; view = 'fav'; tabs(); const f = S().fav; setBody(`<div class="mu-h">Your favorites <span>${f.length}</span></div>` + (f.length ? `<button class="mu-ib" style="width:auto;padding:0 16px;margin:0 0 8px;font-size:13px;gap:8px" data-act="playall"><i class="fa-solid fa-play"></i> Play all</button>` : '') + listHtml(f, 'Tap the ❤ on any song to save it here.')); }
    function recent() { busy++; view = 'rec'; tabs(); const r = S().rec; setBody(`<div class="mu-h">Recently played <span>${r.length ? '<a data-act="clrrec" style="color:#f472b6">Clear</a>' : ''}</span></div>` + listHtml(r, 'Songs you play will appear here.')); }
    function playlists() {
        busy++; view = 'pl'; plOpen = null; tabs(); const p = S().pl;
        setBody(`<div class="mu-h">Playlists <span><a data-act="newpl" style="color:#a78bfa">+ New</a></span></div>` + (p.length ? p.map((x, i) => `<div class="mu-row" data-pl="${i}"><div class="mu-art">📀</div><div class="mu-meta"><b>${E(x.name)}</b><span>${x.tracks.length} songs</span></div><button class="mu-rb" data-act="delpl" aria-label="Delete"><i class="fa-regular fa-trash-can"></i></button></div>`).join('') : '<div class="mu-empty"><div>📀</div>Create your own playlist, then add songs with the ⋯ button.</div>'));
    }
    function openPl(i) {
        const p = S().pl[i]; if (!p) return; busy++; view = 'plx'; plOpen = i; tabs();
        setBody(`<div class="mu-h"><a data-act="plback" style="color:#a78bfa">‹ Playlists</a><span>${E(p.name)}</span></div>` + (p.tracks.length ? `<button class="mu-ib" style="width:auto;padding:0 16px;margin:0 0 8px;font-size:13px;gap:8px" data-act="playall"><i class="fa-solid fa-play"></i> Play all</button>` : '') + listHtml(p.tracks, 'Empty playlist. Add songs with the ⋯ button.'));
    }
    function refresh() {
        document.querySelectorAll('#mu-body .mu-row[data-i]').forEach(r => {
            const t = shown[+r.dataset.i]; if (t) r.outerHTML = rowHtml(t, +r.dataset.i);
        });
    }

    /* ---------- player ---------- */
    const playable = t => t && t.s !== 'c' && (t.s === 'a' ? t.id : t.u);
    function playQ(list, i) { const sel = list[i]; Q = list.filter(playable); qi = Q.indexOf(sel); if (qi < 0) { if (typeof showToast === 'function') showToast('This one opens on YouTube Music — use ▶ on the row'); Q = []; return; } start(); }
    function start() {
        const t = cur(); if (!t) return;
        au.src = t.s === 'a' ? `${AU}/tracks/${encodeURIComponent(t.id)}/stream?app_name=${APP}` : t.u;
        au.volume = S().vol; au.playbackRate = 1;
        userPause = false; wasPlay = true; meta(); try { navigator.mediaSession.playbackState = 'playing'; } catch (e) { }
        const pr = au.play(); if (pr && pr.catch) pr.catch(() => { const go = () => { au.removeEventListener('canplay', go); if (!userPause && au.paused) au.play().catch(() => { }); }; au.addEventListener('canplay', go); });
        const m = S(); m.rec = [t].concat(m.rec.filter(x => key(x) !== key(t))).slice(0, 40); save();
        ui(); meta();
        try { logLookupMusic(); } catch (e) { }
    }
    function logLookupMusic() { }
    function next(auto) {
        if (!Q.length) return;
        const m = S();
        if (m.rep === 2 && auto) { au.currentTime = 0; au.play().catch(() => { }); return; }
        let n;
        if (m.shuf && Q.length > 1) { do { n = Math.floor(Math.random() * Q.length); } while (n === qi); }
        else { n = qi + 1; if (n >= Q.length) { if (m.rep === 1 || !auto) n = 0; else { userPause = true; au.pause(); ui(); return; } } }
        qi = n; start();
    }
    function prev() {
        if (!Q.length) return;
        if (au.currentTime > 4) { au.currentTime = 0; return; }
        qi = (qi - 1 + Q.length) % Q.length; start();
    }
    let userPause = false, bgTry = 0, wasPlay = false; function toggle() { if (!cur()) return; if (au.paused) { userPause = false; au.play().catch(() => { }); } else { userPause = true; au.pause(); } }
    function ui() {
        const t = cur(), p = !!t && !au.paused;
        document.body.classList.toggle('mu-on', !!t);
        ['mu-mini', 'mu-np', 'mu-modal'].forEach(id => { const el = $(id); if (el) el.classList.toggle('playing', p); });
        const hub = $('mu-hub'); if (hub) { hub.classList.toggle('playing', p); }
        const hd = $('mu-hub-disc'); if (hd) hd.classList.toggle('spin', p);
        const ht = $('mu-hub-sub'); if (ht) ht.textContent = t ? `${p ? '▶' : '⏸'} ${t.t} — ${t.a}` : 'Search songs, save favorites, study with lo-fi';
        if (t) {
            const set = (id, h) => { const el = $(id); if (el) el.innerHTML = h; };
            set('mu-mini-art', `🎵${t.art ? `<img src="${E(t.art)}" alt="" onerror="this.remove()">` : ''}`);
            set('mu-mini-t', E(t.t)); set('mu-mini-a', E(t.a));
            set('mu-np-cover', `🎵${t.art ? `<img src="${E(t.art)}" alt="" onerror="this.remove()">` : ''}`);
            set('mu-np-t', E(t.t)); set('mu-np-a', E(t.a) + (t.s === 'i' ? ' · 30s preview' : ''));
            const bg = t.art ? `url("${t.art}")` : 'none';
            $('mu-np-bg').style.backgroundImage = bg; $('mu-bgart').style.backgroundImage = bg;
            const f = isFav(t); const fb = $('mu-np-fav'); fb.classList.toggle('on', f); fb.innerHTML = `<i class="${f ? 'fa-solid' : 'fa-regular'} fa-heart"></i> ${f ? 'Saved' : 'Save'}`;
        }
        if (t) {
            const nb = (id, h) => { const el = $(id); if (el) el.innerHTML = h; };
            nb('mu-nb-art', `🎵${t.art ? `<img src="${E(t.art)}" alt="" onerror="this.remove()">` : ''}`); nb('mu-nb-t', E(t.t)); nb('mu-nb-a', E(t.a));
            nb('mu-nb-fav', `<i class="${isFav(t) ? 'fa-solid' : 'fa-regular'} fa-heart"></i>`); $('mu-nb-fav').classList.toggle('on', isFav(t));
        }
        ['mu-mini-pp', 'mu-np-pp', 'mu-nb-pp'].forEach(id => { const el = $(id); if (el) el.innerHTML = `<i class="fa-solid ${p ? 'fa-pause' : 'fa-play'}"></i>`; });
        $('mu-shuf').classList.toggle('on', S().shuf);
        const rp = S().rep; const rb = $('mu-rep'); rb.classList.toggle('on', rp > 0); rb.innerHTML = rp === 2 ? '<i class="fa-solid fa-repeat"></i><sup style="font-size:9px">1</sup>' : '<i class="fa-solid fa-repeat"></i>';
        refresh();
        if (LY.on && t && LY.key !== ((t.id || t.t) + '|' + t.a)) lyLoad();
    }
    function meta() {
        const t = cur(); if (!t) return;
        try {
            if ('mediaSession' in navigator) {
                navigator.mediaSession.metadata = new MediaMetadata({ title: t.t, artist: t.a, album: 'LunaRise Music', artwork: t.art ? [{ src: t.art, sizes: '400x400', type: 'image/jpeg' }] : [] });
                navigator.mediaSession.setActionHandler('play', () => { userPause = false; au.play().catch(() => { }); try { navigator.mediaSession.playbackState = 'playing'; } catch (e) { } }); navigator.mediaSession.setActionHandler('pause', () => { userPause = true; au.pause(); }); try { navigator.mediaSession.setActionHandler('stop', () => { userPause = true; au.pause(); }); } catch (e) { }
                navigator.mediaSession.setActionHandler('nexttrack', () => next(false)); navigator.mediaSession.setActionHandler('previoustrack', prev);
                try { navigator.mediaSession.setActionHandler('seekto', d => { if (d && isFinite(d.seekTime)) au.currentTime = d.seekTime; }); } catch (e) { }
            }
        } catch (e) { }
    }
    au.addEventListener('play', () => { bgTry = 0; wasPlay = true; ui(); awake(true); try { navigator.mediaSession.playbackState = 'playing'; } catch (e) { } }); au.addEventListener('pause', () => { if (!userPause && !au.ended && cur() && au.readyState > 0 && bgTry < 8) { bgTry++; const n = bgTry; setTimeout(() => { if (!userPause && au.paused && !au.ended) au.play().catch(() => { }); }, 200 * n); } ui(); awake(false); try { navigator.mediaSession.playbackState = 'paused'; } catch (e) { } });
    au.addEventListener('ended', () => next(true)); au.addEventListener('playing', () => { failRun = 0; });
    au.addEventListener('error', () => {
        if (!cur()) return;
        failRun++; if (typeof showToast === 'function') showToast(failRun < 3 && Q.length > 1 ? "Can't play this track — skipping" : "Can't play this track — check your internet");
        if (failRun < 3 && Q.length > 1) setTimeout(() => next(true), 500); else { failRun = 0; awake(false); ui(); }
    });
    au.addEventListener('timeupdate', () => {
        const d = isFinite(au.duration) ? au.duration : (cur() ? cur().d : 0), c = au.currentTime;
        const pr = $('mu-prog'); if (pr) pr.firstElementChild.style.width = (d ? c / d * 100 : 0) + '%';
        if (drag) return;
        const sk = $('mu-seek'); if (sk) { sk.max = d || 0; sk.value = c; sk.style.background = `linear-gradient(90deg,#a78bfa ${d ? c / d * 100 : 0}%,rgba(255,255,255,.15) 0)`; }
        const ce = $('mu-cur'), de = $('mu-dur'); if (ce) ce.textContent = fmt(c); if (de) de.textContent = fmt(d);
        try { if ('mediaSession' in navigator && navigator.mediaSession.setPositionState && d > 0 && isFinite(d)) navigator.mediaSession.setPositionState({ duration: d, playbackRate: 1, position: Math.min(c, d) }); } catch (e) { }
    });
    setInterval(() => { try { if (cur() && wasPlay && !userPause && au.paused && !au.ended && au.readyState > 0) { au.play().catch(() => { }); } if (cur() && !au.paused) { navigator.mediaSession.playbackState = 'playing'; } } catch (e) { } }, 4000);
    function setSleep() {
        const opts = [0, 15, 30, 60]; sleepMin = opts[(opts.indexOf(sleepMin) + 1) % opts.length];
        clearTimeout(sleepT); const b = $('mu-sleep');
        if (sleepMin) { sleepT = setTimeout(() => { userPause = true; au.pause(); sleepMin = 0; b.classList.remove('on'); b.innerHTML = '<i class="fa-regular fa-moon"></i> Sleep'; }, sleepMin * 60000); b.classList.add('on'); b.innerHTML = `<i class="fa-solid fa-moon"></i> ${sleepMin} min`; if (typeof showToast === 'function') showToast('Music will stop in ' + sleepMin + ' min 🌙'); }
        else { b.classList.remove('on'); b.innerHTML = '<i class="fa-regular fa-moon"></i> Sleep'; }
    }
    function toggleFav(t) {
        const m = S(), k = key(t), i = m.fav.findIndex(x => key(x) === k);
        if (i >= 0) m.fav.splice(i, 1); else { m.fav.unshift(t); if (typeof showToast === 'function') showToast('Saved to favorites ❤️'); }
        save(); ui(); if (view === 'fav') favs();
    }

    /* ---------- sheet ---------- */
    function sheet(t) {
        const sh = $('mu-sheet'), f = isFav(t);
        sh.innerHTML = `<div class="box"><div class="hd">${E(t.t)} — ${E(t.a)}</div>
        <button data-sa="next"><i class="fa-solid fa-forward-step"></i> Play next</button>
        <button data-sa="queue"><i class="fa-solid fa-list-ol"></i> Add to queue</button>
        <button data-sa="fav"><i class="${f ? 'fa-solid' : 'fa-regular'} fa-heart"></i> ${f ? 'Remove from favorites' : 'Add to favorites'}</button>
        <button data-sa="pl"><i class="fa-solid fa-folder-plus"></i> Add to playlist…</button>
        <button data-sa="full"><i class="fa-solid fa-circle-play"></i> Listen to the full song…</button>
        ${view === 'plx' ? '<button data-sa="rmpl"><i class="fa-regular fa-trash-can"></i> Remove from this playlist</button>' : ''}
        ${view === 'rec' ? '<button data-sa="rmrec"><i class="fa-regular fa-trash-can"></i> Remove from history</button>' : ''}
        <button data-sa="close"><i class="fa-solid fa-xmark"></i> Cancel</button></div>`;
        sh.classList.add('open'); sh._t = t;
    }
    function fullPick(t) {
        const sh = $('mu-sheet'), q = encodeURIComponent(t.t + ' ' + t.a);
        sh.innerHTML = `<div class="box"><div class="hd">Full song — ${E(t.t)}</div>
        <button data-sa="open" data-u="https://music.youtube.com/search?q=${q}"><i class="fa-brands fa-youtube"></i> YouTube Music</button>
        <button data-sa="open" data-u="https://www.youtube.com/results?search_query=${q}"><i class="fa-brands fa-youtube"></i> YouTube</button>
        <button data-sa="open" data-u="https://open.spotify.com/search/${q}"><i class="fa-brands fa-spotify"></i> Spotify</button>
        <button data-sa="open" data-u="https://music.apple.com/us/search?term=${q}"><i class="fa-brands fa-apple"></i> Apple Music</button>
        <button data-sa="close"><i class="fa-solid fa-xmark"></i> Cancel</button></div>`;
        sh.classList.add('open'); sh._t = t;
    }
    function plPick(t) {
        const sh = $('mu-sheet'), p = S().pl;
        sh.innerHTML = `<div class="box"><div class="hd">Add to playlist</div>${p.map((x, i) => `<button data-sa="addpl" data-p="${i}"><i class="fa-solid fa-music"></i> ${E(x.name)} <small style="margin-left:auto;color:#64748b">${x.tracks.length}</small></button>`).join('')}<button data-sa="newpladd"><i class="fa-solid fa-plus"></i> New playlist…</button><button data-sa="close"><i class="fa-solid fa-xmark"></i> Cancel</button></div>`;
        sh._t = t;
    }
    function addToPl(i, t) {
        const p = S().pl[i]; if (!p) return;
        if (!p.tracks.some(x => key(x) === key(t))) p.tracks.push(t);
        save(); if (typeof showToast === 'function') showToast('Added to “' + p.name + '” ✅');
    }
    function newPl() {
        let n = prompt('Playlist name', 'My playlist'); if (!n) return null; n = n.trim().slice(0, 30); if (!n) return null;
        const m = S(); m.pl.push({ name: n, tracks: [] }); save(); return m.pl.length - 1;
    }

    /* ---------- build UI ---------- */
    function build() {
        if ($('mu-modal')) return;
        const d = document.createElement('div'); d.id = 'mu-modal';
        d.innerHTML = `<div id="mu-bgart"></div>
        <div class="mu-top"><button class="mu-ib" onclick="muClose()" aria-label="Close"><i class="fa-solid fa-chevron-down"></i></button><div class="mu-title">Music</div>
            <div class="mu-seg" id="mu-src"><button data-s="a">In-app full</button><button data-s="c">Hit catalog</button></div></div>
        <div class="mu-search"><i class="fa-solid fa-magnifying-glass" style="color:#94a3b8"></i><input id="mu-q" type="search" placeholder="Search songs, artists…" autocomplete="off" enterkeyhint="search"><button class="mu-rb" id="mu-qx" style="display:none" aria-label="Clear"><i class="fa-solid fa-xmark"></i></button></div>
        <div id="mu-body"></div>
        <div id="mu-dockw">
            <div id="mu-nowbar"><div class="mu-art" id="mu-nb-art">🎵</div><div class="mu-meta" id="mu-nb-meta"><b id="mu-nb-t"></b><span id="mu-nb-a"></span></div><button class="mu-rb" id="mu-nb-fav" aria-label="Favorite"><i class="fa-regular fa-heart"></i></button><button class="mu-rb" id="mu-nb-pp" aria-label="Play"><i class="fa-solid fa-play"></i></button></div>
            <div id="mu-tabs" class="mu-dock"><i class="mu-lens"></i>
                <button data-t="disc"><i class="fa-solid fa-compass"></i><span>Discover</span></button>
                <button data-t="fav"><i class="fa-solid fa-heart"></i><span>Favorites</span></button>
                <button data-t="rec"><i class="fa-solid fa-clock-rotate-left"></i><span>Recent</span></button>
                <button data-t="pl"><i class="fa-solid fa-layer-group"></i><span>Playlists</span></button>
                <button data-t="queue"><i class="fa-solid fa-list-ol"></i><span>Queue</span></button>
            </div>
        </div>
        <div id="mu-np"><div class="bg" id="mu-np-bg"></div>
            <div style="display:flex;width:100%;justify-content:space-between;align-items:center"><button class="mu-ib" onclick="muNp(false)" aria-label="Back"><i class="fa-solid fa-chevron-down"></i></button><span style="font-size:11px;font-weight:800;letter-spacing:.12em;color:#a5b4fc">NOW PLAYING</span><button class="mu-ib" id="mu-np-more" aria-label="More"><i class="fa-solid fa-ellipsis"></i></button></div>
            <div class="mu-cover" id="mu-np-cover">🎵</div>
            <div id="mu-lyr" aria-live="polite"></div>
            
            <div class="mu-nt"><h2 id="mu-np-t"></h2><p id="mu-np-a"></p></div>
            <div class="mu-vis">${'<i></i>'.repeat(20).replace(/<i><\/i>/g, () => `<i style="animation-delay:${(Math.random() * -0.9).toFixed(2)}s;animation-duration:${(0.6 + Math.random() * 0.7).toFixed(2)}s"></i>`)}</div>
            <div class="mu-seek"><span id="mu-cur">0:00</span><input type="range" id="mu-seek" min="0" max="100" step="0.1" value="0"><span id="mu-dur">0:00</span></div>
            <div class="mu-ctl"><button class="sm" id="mu-shuf" aria-label="Shuffle"><i class="fa-solid fa-shuffle"></i></button><button id="mu-prev" aria-label="Previous"><i class="fa-solid fa-backward-step"></i></button><button class="pp" id="mu-np-pp" aria-label="Play"><i class="fa-solid fa-play"></i></button><button id="mu-next" aria-label="Next"><i class="fa-solid fa-forward-step"></i></button><button class="sm" id="mu-rep" aria-label="Repeat"><i class="fa-solid fa-repeat"></i></button></div>
            <div class="mu-ext"><button id="mu-np-fav"><i class="fa-regular fa-heart"></i> Save</button><button id="mu-sleep"><i class="fa-regular fa-moon"></i> Sleep</button><button id="mu-full"><i class="fa-solid fa-circle-play"></i> Full song</button><button id="mu-lbtn"><i class="fa-solid fa-align-center"></i> Lyrics</button><button id="mu-gbtn"><i class="fa-solid fa-puzzle-piece"></i> Gap-fill</button><button id="mu-qbtn"><i class="fa-solid fa-list-ol"></i> Queue</button></div>
            <div class="mu-vol"><i class="fa-solid fa-volume-low"></i><input type="range" id="mu-vol" min="0" max="1" step="0.01"><i class="fa-solid fa-volume-high"></i><button id="mu-awk" aria-label="Keep screen on" title="Keep screen on"><i class="fa-solid fa-sun"></i></button></div>
        </div><div id="mu-sheet"></div>`;
        document.body.appendChild(d);
        const mini = document.createElement('div'); mini.id = 'mu-mini';
        mini.innerHTML = `<div class="mu-art" id="mu-mini-art" style="cursor:pointer">🎵</div><div class="mu-meta" id="mu-mini-meta" style="cursor:pointer"><b id="mu-mini-t"></b><span id="mu-mini-a"></span></div>
        <button class="mu-rb" id="mu-mini-prev" style="color:#fff" aria-label="Previous"><i class="fa-solid fa-backward-step"></i></button><button class="mu-rb" id="mu-mini-pp" style="color:#fff;font-size:20px" aria-label="Play"><i class="fa-solid fa-play"></i></button><button class="mu-rb" id="mu-mini-next" style="color:#fff" aria-label="Next"><i class="fa-solid fa-forward-step"></i></button><button class="mu-rb" id="mu-mini-x" aria-label="Stop"><i class="fa-solid fa-xmark"></i></button><div id="mu-prog"><i></i></div>`;
        document.body.appendChild(mini);
        $('mu-vol').value = S().vol;
        // events
        const q = $('mu-q'); let dt;
        q.addEventListener('input', () => { $('mu-qx').style.display = q.value ? '' : 'none'; clearTimeout(dt); dt = setTimeout(() => search(q.value), 550); });
        q.addEventListener('keydown', e => { if (e.key === 'Enter') { clearTimeout(dt); q.blur(); search(q.value); } });
        $('mu-qx').onclick = () => { q.value = ''; $('mu-qx').style.display = 'none'; discover(); };
        $('mu-src').onclick = e => { const b = e.target.closest('button'); if (!b) return; S().src = b.dataset.s; save(); if (view === 'disc' || view === 'search') (q.value.trim() ? search(q.value) : discover()); else tabs(); tabs(); };
        $('mu-tabs').onclick = e => { const b = e.target.closest('button'); if (b) muTab(b.dataset.t); };
        $('mu-body').addEventListener('click', e => {
            const cc = e.target.closest('[data-chart]'); if (cc) { q.value = ''; $('mu-qx').style.display = 'none'; chartView(cc.dataset.chart); return; }
            const ca = e.target.closest('[data-artist]'); if (ca) { q.value = ca.dataset.artist; $('mu-qx').style.display = ''; search(ca.dataset.artist, true); return; }
            const cg = e.target.closest('[data-genre]'); if (cg) { q.value = cg.dataset.genre + ' hits'; $('mu-qx').style.display = ''; search(cg.dataset.genre + ' hits'); return; }
            const md = e.target.closest('[data-mood]'); if (md) { const m = MOODS[+md.dataset.mood]; q.value = m.q; $('mu-qx').style.display = ''; search(m.q); return; }
            const act = e.target.closest('[data-act]'), row = e.target.closest('.mu-row');
            if (act && act.dataset.act === 'savekey') { S().jkey = ($('mu-jk').value || '').replace(/\s+/g, ''); save(); (q.value.trim() ? search(q.value) : discover()); return; }
            if (act && act.dataset.act === 'more') {
                const r = $('mu-res'); if (!r) return;
                (async () => {
                    if (view === 'disc' && DISC && shown.length <= pageN + 60) { act.textContent = 'Loading…'; let n = 0; while (!DISC.done && n < 3) { const add = await discMore(); if (add.length) { shown = shown.concat(add); break; } n++; } }
                    r.innerHTML = pagedHtml(shown, pageN + 60);
                    const h = document.querySelector('#mu-body .mu-h'); if (h && view === 'disc') h.innerHTML = `Top songs · with vocals <span>${shown.length}</span>`;
                })(); return;
            }
            if (act && act.dataset.act === 'newpl') { newPl(); playlists(); return; }
            if (act && act.dataset.act === 'plback') { playlists(); return; }
            if (act && act.dataset.act === 'clrrec') { S().rec = []; save(); recent(); return; }
            if (act && act.dataset.act === 'playall') { const l = view === 'fav' ? S().fav : (S().pl[plOpen] || { tracks: [] }).tracks; if (l.length) { playQ(l, 0); muNp(true); } return; }
            if (row && row.dataset.pl != null) { if (act && act.dataset.act === 'delpl') { if (confirm('Delete this playlist?')) { S().pl.splice(+row.dataset.pl, 1); save(); playlists(); } return; } openPl(+row.dataset.pl); return; }
            if (!row || row.dataset.i == null) return; const t = shown[+row.dataset.i]; if (!t) return;
            if (act && act.dataset.act === 'fav') { toggleFav(t); return; }
            if (t.s === 'c') { if (act && act.dataset.act === 'yt') window.open('https://music.youtube.com/search?q=' + encodeURIComponent(t.t + ' ' + t.a), '_blank'); else fullPick(t); return; }
            if (act && act.dataset.act === 'more') { sheet(t); return; }
            const same = cur() && key(cur()) === key(t);
            if (same) { toggle(); muNp(true); } else { playQ(shown, +row.dataset.i); muNp(true); }
        });
        $('mu-sheet').addEventListener('click', e => {
            const sh = $('mu-sheet'), b = e.target.closest('[data-sa]'), t = sh._t;
            if (!b) { if (e.target === sh) sh.classList.remove('open'); return; }
            const a = b.dataset.sa;
            if (a === 'close') { sh.classList.remove('open'); return; }
            if (a === 'next') { if (!Q.length) playQ([t], 0); else if (playable(t)) Q.splice(qi + 1, 0, t); if (typeof showToast === 'function') showToast('Playing next ⏭'); }
            if (a === 'queue') { if (!Q.length) playQ([t], 0); else if (playable(t)) Q.push(t); if (typeof showToast === 'function') showToast('Added to queue'); }
            if (a === 'fav') toggleFav(t);
            if (a === 'pl') { plPick(t); return; }
            if (a === 'full') { fullPick(t); return; }
            if (a === 'open') { window.open(b.dataset.u, '_blank'); sh.classList.remove('open'); return; }
            if (a === 'addpl') addToPl(+b.dataset.p, t);
            if (a === 'newpladd') { const i = newPl(); if (i != null) addToPl(i, t); }
            if (a === 'rmpl') { const p = S().pl[plOpen]; if (p) { p.tracks = p.tracks.filter(x => key(x) !== key(t)); save(); openPl(plOpen); } }
            if (a === 'rmrec') { const m = S(); m.rec = m.rec.filter(x => key(x) !== key(t)); save(); recent(); }
            sh.classList.remove('open');
        });
        $('mu-nb-pp').onclick = e => { e.stopPropagation(); toggle(); };
        $('mu-nb-fav').onclick = e => { e.stopPropagation(); if (cur()) toggleFav(cur()); };
        $('mu-nb-art').onclick = $('mu-nb-meta').onclick = () => muNp(true);
        $('mu-mini-pp').onclick = e => { e.stopPropagation(); toggle(); };
        $('mu-mini-next').onclick = () => next(false); $('mu-mini-prev').onclick = prev;
        $('mu-mini-x').onclick = () => { userPause = true; au.pause(); au.removeAttribute('src'); try { au.load(); } catch (e) { } Q = []; qi = -1; awake(false); ui(); };
        $('mu-mini-art').onclick = $('mu-mini-meta').onclick = () => { muOpen(); muNp(true); };
        $('mu-np-pp').onclick = toggle; $('mu-next').onclick = () => next(false); $('mu-prev').onclick = prev;
        $('mu-shuf').onclick = () => { S().shuf = !S().shuf; save(); ui(); };
        $('mu-rep').onclick = () => { const m = S(); m.rep = (m.rep + 1) % 3; save(); ui(); };
        $('mu-np-fav').onclick = () => { if (cur()) toggleFav(cur()); };
        $('mu-lbtn').onclick = () => lyToggle(); $('mu-gbtn').onclick = () => { try { LRB.gapToggle(); } catch (e) { console.error(e); } }; $('mu-lyr').onclick = e => { const p = e.target.closest && e.target.closest('p[data-i]'); if (p) { const i = +p.dataset.i; if (LY.lines && LY.lines[i]) lyOffSet(LY.lines[i].t - au.currentTime); else if (LY.est) { LY.anchor = { i, t: au.currentTime + (LY.off || 0) }; lyTick(true); } } };
        $('mu-np-more').onclick = () => { if (cur()) sheet(cur()); };
        $('mu-awk').onclick = () => { S().awake = S().awake === false; save(); awake(); if (typeof showToast === 'function') showToast(S().awake === false ? 'Screen may turn off while playing' : 'Screen stays on while Now Playing is open ☀️'); };
        $('mu-sleep').onclick = setSleep;
        $('mu-full').onclick = () => { if (cur()) fullPick(cur()); };
        $('mu-qbtn').onclick = () => { muNp(false); queueView(); };
        const sk = $('mu-seek');
        sk.addEventListener('input', () => { drag = true; $('mu-cur').textContent = fmt(+sk.value); });
        sk.addEventListener('change', () => { au.currentTime = +sk.value; drag = false; });
        $('mu-vol').addEventListener('input', e => { au.volume = +e.target.value; S().vol = au.volume; });
        $('mu-vol').addEventListener('change', save);
        tabs();
    }
    /* ---- keep the screen on while listening + free the GPU ---- */
    const AW = { lock: null, vid: null };
    function awakeWanted() { const np = $('mu-np'); return !!(S().awake !== false && !au.paused && cur() && np && np.classList.contains('open')); }
    function awakeVideo(on) {
        try {
            if (!AW.vid) { const v = document.createElement('video'); v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.muted = true; v.loop = true; v.setAttribute('aria-hidden', 'true'); v.style.cssText = 'position:fixed;left:-9px;top:-9px;width:2px;height:2px;opacity:.01;pointer-events:none'; v.innerHTML = '<source src="data:video/webm;base64,GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKHgQJChYECGFOAZwEAAAAAAALCEU2bdLpNu4tTq4QVSalmU6yBoU27i1OrhBZUrmtTrIHYTbuMU6uEElTDZ1OsggEeTbuMU6uEHFO7a1OsggKs7AEAAAAAAABZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVSalmsirXsYMPQkBNgI1MYXZmNjAuMTYuMTAwV0GNTGF2ZjYwLjE2LjEwMESJiECfQAAAAAAAFlSua8GuAQAAAAAAADjXgQFzxYhHf10y14BbSpyBACK1nIN1bmSIgQCGhVZfVlA4g4EBI+ODhAvrwgDgibCBQLqBQJqBAhJUw2f8c3OgY8CAZ8iaRaOHRU5DT0RFUkSHjUxhdmY2MC4xNi4xMDBzc9ZjwItjxYhHf10y14BbSmfIoUWjh0VOQ09ERVJEh5RMYXZjNjAuMzEuMTAyIGxpYnZweGfIoUWjiERVUkFUSU9ORIeTMDA6MDA6MDIuMDAwMDAwMDAwAB9DtnVBB+eBAKOqgQAAgPACAJ0BKkAAQAAARwiFhYiFhIgCAgAGcDxCYAqyIPcwAP7/q1CAo5aBAMgA0QEAARAQABgAGFgv9AAIjoAAo5aBAZAA0QEAARAQABgAGFgv9AAIjoAAo5aBAlgA0QEAARAQABgAGFgv9AAIjoAAo5aBAyAA0QEAARAQABgAGFgv9AAIjoAAo5aBA+gA0QEAARAQABgAGFgv9AAIjoAAo5aBBLAA0QEAARAQABgAGFgv9AAIjoAAo5aBBXgA0QEAARAQFGAAYWC/0AAiOgAAo5aBBkAA0QEAARAQABgAGFgv9AAIjoAAo5aBBwgA0QEAARAQABgAGFgv9AAIjoAAHFO7a5G7j7OBALeK94EB8YIBn/CBAw==" type="video/webm"><source src="data:video/mp4;base64,AAAAIGZ0eXBpc29tAAACAGlzb21pc28yYXZjMW1wNDEAAANMbW9vdgAAAGxtdmhkAAAAAAAAAAAAAAAAAAAD6AAAB9AAAQAAAQAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgAAAnZ0cmFrAAAAXHRraGQAAAADAAAAAAAAAAAAAAABAAAAAAAAB9AAAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAABAAAAAAAAAAAAAAAAAABAAAAAAEAAAABAAAAAAAAkZWR0cwAAABxlbHN0AAAAAAAAAAEAAAfQAAAAAAABAAAAAAHubWRpYQAAACBtZGhkAAAAAAAAAAAAAAAAAAAoAAAAUABVxAAAAAAALWhkbHIAAAAAAAAAAHZpZGUAAAAAAAAAAAAAAABWaWRlb0hhbmRsZXIAAAABmW1pbmYAAAAUdm1oZAAAAAEAAAAAAAAAAAAAACRkaW5mAAAAHGRyZWYAAAAAAAAAAQAAAAx1cmwgAAAAAQAAAVlzdGJsAAAAuXN0c2QAAAAAAAAAAQAAAKlhdmMxAAAAAAAAAAEAAAAAAAAAAAAAAAAAAAAAAEAAQABIAAAASAAAAAAAAAABFUxhdmM2MC4zMS4xMDIgbGlieDI2NAAAAAAAAAAAAAAAGP//AAAAL2F2Y0MBQsAK/+EAF2dCwArZBCbARAAAAwAEAAADACg8SJkgAQAFaMuDyyAAAAAQcGFzcAAAAAEAAAABAAAAFGJ0cnQAAAAAAAALqAAAC6gAAAAYc3R0cwAAAAAAAAABAAAACgAACAAAAAAUc3RzcwAAAAAAAAABAAAAAQAAABxzdHNjAAAAAAAAAAEAAAABAAAACgAAAAEAAAA8c3RzegAAAAAAAAAAAAAACgAAAo8AAAAKAAAACwAAAAoAAAAKAAAACgAAAAoAAAAKAAAACgAAAAoAAAAUc3RjbwAAAAAAAAABAAADfAAAAGJ1ZHRhAAAAWm1ldGEAAAAAAAAAIWhkbHIAAAAAAAAAAG1kaXJhcHBsAAAAAAAAAAAAAAAALWlsc3QAAAAlqXRvbwAAAB1kYXRhAAAAAQAAAABMYXZmNjAuMTYuMTAwAAAACGZyZWUAAALybWRhdAAAAnAGBf//bNxF6b3m2Ui3lizYINkj7u94MjY0IC0gY29yZSAxNjQgcjMxMDggMzFlMTlmOSAtIEguMjY0L01QRUctNCBBVkMgY29kZWMgLSBDb3B5bGVmdCAyMDAzLTIwMjMgLSBodHRwOi8vd3d3LnZpZGVvbGFuLm9yZy94MjY0Lmh0bWwgLSBvcHRpb25zOiBjYWJhYz0wIHJlZj0zIGRlYmxvY2s9MTowOjAgYW5hbHlzZT0weDE6MHgxMTEgbWU9aGV4IHN1Ym1lPTcgcHN5PTEgcHN5X3JkPTEuMDA6MC4wMCBtaXhlZF9yZWY9MSBtZV9yYW5nZT0xNiBjaHJvbWFfbWU9MSB0cmVsbGlzPTEgOHg4ZGN0PTAgY3FtPTAgZGVhZHpvbmU9MjEsMTEgZmFzdF9wc2tpcD0xIGNocm9tYV9xcF9vZmZzZXQ9LTIgdGhyZWFkcz0yIGxvb2thaGVhZF90aHJlYWRzPTEgc2xpY2VkX3RocmVhZHM9MCBucj0wIGRlY2ltYXRlPTEgaW50ZXJsYWNlZD0wIGJsdXJheV9jb21wYXQ9MCBjb25zdHJhaW5lZF9pbnRyYT0wIGJmcmFtZXM9MCB3ZWlnaHRwPTAga2V5aW50PTI1MCBrZXlpbnRfbWluPTUgc2NlbmVjdXQ9NDAgaW50cmFfcmVmcmVzaD0wIHJjX2xvb2thaGVhZD00MCByYz1jcmYgbWJ0cmVlPTEgY3JmPTIzLjAgcWNvbXA9MC42MCBxcG1pbj0wIHFwbWF4PTY5IHFwc3RlcD00IGlwX3JhdGlvPTEuNDAgYXE9MToxLjAwAIAAAAAXZYiEBHyYoAA2IycnJ1111111111114AAAAAGQZo4CPhGAAAAB0GaVAI+EYAAAAAGQZpgEfCMAAAABkGagBHwjAAAAAZBmqAR8IwAAAAGQZrAEfCMAAAABkGa4BHwjAAAAAZBmwAQ8IwAAAAGQZsgP8Iw" type="video/mp4">'; document.body.appendChild(v); AW.vid = v; }
            if (on) { const pr = AW.vid.play(); if (pr && pr.catch) pr.catch(() => { }); } else AW.vid.pause();
        } catch (e) { }
    }
    async function awake(force) {
        const want = awakeWanted() && force !== false;
        try { if (want && navigator.wakeLock && !AW.lock) { AW.lock = await navigator.wakeLock.request('screen'); AW.lock.addEventListener('release', () => { AW.lock = null; }); } else if (!want && AW.lock) { await AW.lock.release(); AW.lock = null; } } catch (e) { AW.lock = null; }
        awakeVideo(want && !AW.lock);
        const b = $('mu-awk'); if (b) { b.classList.toggle('on', S().awake !== false); b.setAttribute('aria-pressed', S().awake !== false ? 'true' : 'false'); }
    }
    function gpuRest() { const m = $('mu-modal'), open = !!(m && m.classList.contains('open')) || !!($('mu-np') && $('mu-np').classList.contains('open')); window.__spPause = open; document.body.classList.toggle('mu-lite', open); }
    document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (wasPlay && !userPause && au.paused && cur() && !au.ended) au.play().catch(() => { }); awake(); lyTick(true); if (LY.on) lyLoop(); } });
    addEventListener('pagehide', () => { if (!au.paused) wasPlay = true; }); addEventListener('pageshow', () => { if (wasPlay && !userPause && au.paused && cur() && !au.ended) au.play().catch(() => { }); });
    window.muOpen = function () { build(); $('mu-modal').classList.add('open'); document.body.style.overflow = 'hidden'; if (!$('mu-body').children.length) discover(); ui(); gpuRest(); };
    window.muClose = function () { const m = $('mu-modal'); if (m) m.classList.remove('open'); muNp(false); document.body.style.overflow = ''; gpuRest(); };
    /* ---- lyrics (fetched live from public lyrics databases; nothing is stored in the app) ---- */
    function lyClean(t) {
        let title = String(t.t || ''), art = String(t.a || '');
        const pre = title.split(' - '); if (pre.length > 1) title = pre.slice(1).join(' - ');
        title = title.replace(/[\(\[][^\)\]]*[\)\]]/g, ' ').replace(/\s+(feat|ft|featuring)\.?\s.*$/i, '').replace(/\s+-\s+(remix|remastered|live|radio edit|sped up|slowed).*$/i, '').replace(/\s+/g, ' ').trim();
        art = art.split(/\s*(?:,|&|\bfeat\.?|\bft\.?|\bx\b|\band\b)\s*/i)[0].trim();
        return { title: title || String(t.t || ''), art };
    }
    async function lyFetch(u) { const c = new AbortController(), to = setTimeout(() => c.abort(), 9000); try { const r = await fetch(u, { signal: c.signal }); if (!r.ok) return null; return await r.json(); } catch (e) { return null; } finally { clearTimeout(to); } }
    function lyParse(lrc) { const out = []; String(lrc || '').split('\n').forEach(l => { const m = l.match(/^((?:\[\d+:\d+(?:[.:]\d+)?\])+)\s*(.*)$/); if (!m) return; const txt = m[2].trim(); m[1].replace(/\[(\d+):(\d+)(?:[.:](\d+))?\]/g, (a, mm, ss, ff) => { out.push({ t: +mm * 60 + +ss + (ff ? +('0.' + ff) : 0), x: txt }); return a; }); }); return out.sort((a, b) => a.t - b.t); }
    async function lyDur() { if (isFinite(au.duration) && au.duration > 5) return au.duration; return await new Promise(res => { const f = () => { au.removeEventListener('loadedmetadata', f); res(isFinite(au.duration) ? au.duration : 0); }; au.addEventListener('loadedmetadata', f); setTimeout(f, 2500); }); }
    async function lyGet(t) {
        const c = lyClean(t), q = encodeURIComponent, base = 'https://lrclib.net/api/', dur = await lyDur(), pool = [];
        const add = arr => { if (Array.isArray(arr)) arr.forEach(x => { if (x && (x.syncedLyrics || x.plainLyrics)) pool.push(x); }); };
        const one = await lyFetch(`${base}get?artist_name=${q(c.art)}&track_name=${q(c.title)}${dur ? '&duration=' + Math.round(dur) : ''}`); if (one && (one.syncedLyrics || one.plainLyrics)) pool.push(one);
        add(await lyFetch(`${base}search?track_name=${q(c.title)}&artist_name=${q(c.art)}`)); if (pool.length < 3) add(await lyFetch(`${base}search?q=${q(c.title + ' ' + c.art)}`));
        if (pool.length) {
            const dd = x => dur && x.duration ? Math.abs(x.duration - dur) : 999, rank = x => (x.syncedLyrics ? 0 : 1000) + dd(x), best = pool.slice().sort((x, y) => rank(x) - rank(y))[0], sy = best.syncedLyrics ? lyParse(best.syncedLyrics) : [];
            let d = dd(best), note = dur && best.duration && d > 4 ? Math.round(d) : 0; const ratio = dur && best.duration ? dur / best.duration : 1; if (sy.length && d > 1.2 && ratio > .88 && ratio < 1.12) { sy.forEach(l => { l.t *= ratio; }); note = 0; }
            return sy.length > 3 ? { sync: sy, src: 'LRCLIB', drift: note } : { plain: String(best.plainLyrics || '').split('\n'), src: 'LRCLIB', drift: note };
        }
        const o = await lyFetch(`https://api.lyrics.ovh/v1/${q(c.art)}/${q(c.title)}`);
        if (o && o.lyrics) return { plain: String(o.lyrics).replace(/\r/g, '').split('\n'), src: 'lyrics.ovh', drift: 0 };
        return null;
    }
    function lyLinks(t) { const c = lyClean(t), g = encodeURIComponent(c.title + ' ' + c.art + ' lyrics'); return `<a href="https://www.google.com/search?q=${g}" target="_blank" rel="noopener">Google</a><a href="https://genius.com/search?q=${encodeURIComponent(c.title + ' ' + c.art)}" target="_blank" rel="noopener">Genius</a>`; }
    function lyOffKey() { const t = cur(); return 'mu_lyoff_' + ((t && (t.id || t.t)) || '') ; }
    function lyShow() { const e = $('mu-lyo'), f = x => (x > 0 ? '+' : '') + x.toFixed(1) + 's'; if (e) e.textContent = f(LY.g) + (LY.off ? ' · song ' + f(LY.off) : ''); }
    function lyOffSet(v) { LY.off = Math.max(-30, Math.min(30, Math.round(v * 10) / 10)); try { localStorage.setItem(lyOffKey(), String(LY.off)); } catch (e) { } lyShow(); lyTick(true); }

    async function lyLoad() {
        const t = cur(), box = $('mu-lyr'); if (!t || !box) return; const key = (t.id || t.t) + '|' + t.a; LY.key = key; LY.lines = null; LY.est = 0; LY.ci = -2; LY.anchor = null; box.classList.remove('sync');
        try { LY.off = parseFloat(localStorage.getItem(lyOffKey())) || 0; } catch (e) { LY.off = 0; } lyShow();
        box.innerHTML = '<div class="st"><i class="fa-solid fa-circle-notch fa-spin"></i> Finding lyrics…</div>';
        let r = LY.memo[key]; if (r === undefined) { r = await lyGet(t); if (r) LY.memo[key] = r; }
        if (LY.key !== key || !LY.on) return;
        if (!r) { box.innerHTML = `<div class="st">No lyrics found for this track.<br>It may be instrumental, or not in the database yet.<br>${lyLinks(t)}</div>`; return; }
        const tip = `<div class="src">${r.src}${r.drift ? ' · timing adapted automatically to this version' : ''}</div>`;
        if (r.sync) { LY.lines = r.sync; box.classList.add('sync'); box.innerHTML = '<p class="mu-int on" id="mu-lyi">♪ ♪ ♪</p>' + r.sync.map((l, i) => l.x ? `<p data-i="${i}">${E(l.x)}</p>` : `<p class="mu-int" data-i="${i}">♪ ♪ ♪</p>`).join('') + tip; lyTick(true); }
        else { let n = 0; box.innerHTML = r.plain.map(l => l.trim() ? `<p data-i="${n++}">${E(l)}</p>` : '<p class="sp"></p>').join('') + `<div class="src">${r.src} · estimated line timing</div>`; LY.est = n; box.classList.add('sync'); lyTick(true); }
        box.scrollTop = 0; try { window.LRB && LRB.gapRender && LRB.gapRender(); } catch (e) { }
    }
    function lyTick(force) {
        if (!LY.on || !(LY.lines || LY.est)) return; let i = -1; const ct = au.currentTime + (LY.off || 0) + LY.g + .2;
        if (LY.lines) { const L = LY.lines; for (let k = 0; k < L.length; k++) { if (L[k].t <= ct) i = k; else break; } }
        else { const d = au.duration || 0; if (d > 10) { const per = d * .86 / LY.est; if (LY.anchor) i = Math.min(LY.est - 1, Math.max(0, LY.anchor.i + Math.floor((ct - LY.anchor.t) / per))); else { const f = (ct - d * .06) / (d * .86); i = f < 0 ? -1 : Math.min(LY.est - 1, Math.floor(f * LY.est)); } } }
        if (i === LY.ci && !force) return; LY.ci = i; const box = $('mu-lyr'), old = box.querySelector('p.on'); if (old) old.classList.remove('on');
        const il = $('mu-lyi'); if (il) il.classList.toggle('on', i < 0); const el = i >= 0 ? box.querySelector('p[data-i="' + i + '"]') : il; if (el) { el.classList.add('on'); box.scrollTop = el.offsetTop - box.clientHeight / 2 + el.clientHeight / 2; }
    }
    function lyToggle(on) {
        LY.on = on === undefined ? !LY.on : !!on; $('mu-np').classList.toggle('lyr', LY.on); $('mu-lbtn').classList.toggle('on', LY.on);
        if (LY.on) { lyLoad(); lyLoop(); }
    }
    function lyLoop() { if (LY.raf) return; const f = () => { LY.raf = 0; if (!LY.on || au.paused || document.hidden) return; lyTick(); LY.raf = requestAnimationFrame(f); }; LY.raf = requestAnimationFrame(f); }
    au.addEventListener('timeupdate', () => lyTick()); au.addEventListener('playing', lyLoop); au.addEventListener('seeked', () => lyTick(true));
    window.muNp = function (on) { build(); $('mu-np').classList.toggle('open', !!on); awake(); gpuRest(); };
    window.muTab = function (t) { build(); $('mu-q').value = ''; $('mu-qx').style.display = 'none'; ({ disc: discover, fav: favs, rec: recent, pl: playlists, queue: queueView })[t](); };
    window.muQuick = function (q) { muOpen(); $('mu-q').value = q; search(q); };
    document.addEventListener('keydown', e => { const m = $('mu-modal'); if (e.key === 'Escape' && m && m.classList.contains('open')) muClose(); });
    const muBoot = () => { const go = () => { build(); ui(); }; if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 7000 }); else setTimeout(go, 3500); };
    document.addEventListener('DOMContentLoaded', muBoot);
    if (document.readyState !== 'loading') muBoot();
    window.LRMU = { LY, au, cur: () => cur(), lyToggle: (v) => lyToggle(v), lyLoad: () => lyLoad() };
})();
/*MUSIC_END*/
