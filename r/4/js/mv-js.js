
/* ===== Movies: English films and shows to learn from =====
   Categories (Movies, Drama, Series, Cartoons, Anime, Sport) from TMDB with posters and the story, search inside the chosen
   category, a film or show page with cast and similar titles, HD trailers with English subtitles, and the legal way to
   watch the whole film:
   - right here: public-domain classics (Internet Archive) and full films their owners put on YouTube;
   - "Watch the full movie on …" sends the viewer to the best legal service in their country
     (free first, then free with ads, subscription, rent, buy; data by JustWatch through TMDB).
   This product uses the TMDB API but is not endorsed or certified by TMDB. */
(function () {
    'use strict';
    const KEY = 'a7e5ae5f86f0335b59d70e33af2e1c4e', API = 'https://api.themoviedb.org/3', IMG = 'https://image.tmdb.org/t/p/';
    const YT_KEY = '';   // YouTube Data API v3 key (free, from Google Cloud). Empty: the YouTube search stays hidden.
    const $ = (id) => document.getElementById(id);
    const E = (s) => escHtml(s == null ? '' : String(s));
    const GEN = { 28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy', 80: 'Crime', 99: 'Documentary', 18: 'Drama', 10751: 'Family', 14: 'Fantasy', 36: 'History', 27: 'Horror', 10402: 'Music', 9648: 'Mystery', 10749: 'Romance', 878: 'Science fiction', 53: 'Thriller', 10752: 'War', 37: 'Western', 10759: 'Action & adventure', 10762: 'Kids', 10763: 'News', 10764: 'Reality', 10765: 'Sci-fi & fantasy', 10766: 'Soap', 10767: 'Talk', 10768: 'War & politics' };
    const day = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
    const year = (m) => String(m.release_date || m.first_air_date || '').slice(0, 4);
    const P = (p, w) => p ? IMG + (w || 'w342') + p : '';
    const nm = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();

    /* ---------- data ---------- */
    const MEM = new Map();
    async function api(path, params, cacheMin) {
        const qp = new URLSearchParams(Object.assign({ language: 'en-US', include_adult: 'false' }, params || {}));
        const ck = 'mv:' + path + '?' + qp;
        if (MEM.has(ck)) return MEM.get(ck);
        if (cacheMin) { try { const c = JSON.parse(sessionStorage.getItem(ck) || 'null'); if (c && Date.now() - c.t < cacheMin * 6e4) { MEM.set(ck, c.d); return c.d; } } catch (e) { } }
        qp.set('api_key', KEY);
        const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 12000);
        try {
            const r = await fetch(API + path + '?' + qp, { signal: ctl.signal }); if (!r.ok) throw { code: r.status };
            const d = await r.json(); MEM.set(ck, d); if (cacheMin) { try { sessionStorage.setItem(ck, JSON.stringify({ t: Date.now(), d })); } catch (e) { } } return d;
        } finally { clearTimeout(to); }
    }
    function norm(m, mt) { if (!m) return null; const t = mt || m.media_type || (m.title != null ? 'movie' : 'tv'); return Object.assign({}, m, { mt: t, title: m.title || m.name || '', release_date: m.release_date || m.first_air_date || '' }); }
    const good = (m, lang) => m && !m.adult && m.poster_path && (m.mt === 'movie' || m.mt === 'tv') && (!lang || m.original_language === lang);

    /* ---------- categories ---------- */
    const EN = 'en', JA = 'ja';
    const mv = (t, q, extra) => Object.assign({ t, mt: 'movie', p: '/discover/movie', lang: EN, q: Object.assign({ with_original_language: 'en', sort_by: 'popularity.desc', 'vote_count.gte': 300 }, q || {}) }, extra || {});
    const tv = (t, q, extra) => Object.assign({ t, mt: 'tv', p: '/discover/tv', lang: EN, q: Object.assign({ with_original_language: 'en', sort_by: 'popularity.desc', 'vote_count.gte': 200 }, q || {}) }, extra || {});
    const ja = { lang: JA };
    const CATS = {
        movies: { n: 'Movies', ic: 'fa-film', rows: [
            { t: 'Trending this week', mt: 'movie', p: '/trending/movie/week', q: {}, lang: EN },
            { t: 'Free full movies', s: 'Public-domain classics — watch the whole film here', free: 1 },
            mv('New releases', { 'primary_release_date.gte': day(150), 'primary_release_date.lte': day(0), 'vote_count.gte': 30 }),
            mv('Popular'),
            mv('Easy English: animation & family', { with_genres: '16|10751', 'vote_count.gte': 400 }, { s: 'Clear speech, everyday words' }),
            mv('Top rated of all time', { sort_by: 'vote_average.desc', 'vote_count.gte': 6000 }),
            mv('Comedy', { with_genres: '35' }), mv('Adventure', { with_genres: '12' }), mv('Science fiction', { with_genres: '878' }),
            mv('Documentaries', { with_genres: '99', 'vote_count.gte': 80 }, { s: 'Real English about the real world' })] },
        drama: { n: 'Drama', ic: 'fa-masks-theater', rows: [
            mv('Popular drama', { with_genres: '18' }), tv('Drama series', { with_genres: '18' }),
            mv('Award-worthy drama', { with_genres: '18', sort_by: 'vote_average.desc', 'vote_count.gte': 4000 }),
            mv('True stories & history', { with_genres: '18,36', 'vote_count.gte': 200 }), mv('Romantic drama', { with_genres: '18,10749' }),
            mv('Crime drama', { with_genres: '18,80' }), tv('Crime series', { with_genres: '80' }), mv('Family drama', { with_genres: '18,10751', 'vote_count.gte': 150 })] },
        series: { n: 'Series', ic: 'fa-tv', rows: [
            { t: 'Trending series', mt: 'tv', p: '/trending/tv/week', q: {}, lang: EN },
            tv('Popular series'), tv('Top rated series', { sort_by: 'vote_average.desc', 'vote_count.gte': 2000 }),
            tv('Comedy series', { with_genres: '35' }, { s: 'Everyday English, lots of jokes' }), tv('Crime & mystery', { with_genres: '80' }),
            tv('Sci-fi & fantasy', { with_genres: '10765' }), tv('Action & adventure', { with_genres: '10759' }),
            tv('Documentary series', { with_genres: '99', 'vote_count.gte': 50 }), tv('Reality TV', { with_genres: '10764', 'vote_count.gte': 30 })] },
        cartoons: { n: 'Cartoons', ic: 'fa-child-reaching', rows: [
            mv('Popular cartoons', { with_genres: '16' }), mv('Family favourites', { with_genres: '16,10751' }),
            mv('Best animated films', { with_genres: '16', sort_by: 'vote_average.desc', 'vote_count.gte': 3000 }),
            tv('Cartoon series', { with_genres: '16' }), tv('For kids', { with_genres: '10762', 'vote_count.gte': 50 }, { s: 'Simple, clear English' }),
            mv('Funny cartoons', { with_genres: '16,35' }), mv('Adventure cartoons', { with_genres: '16,12' }),
            mv('New animated films', { with_genres: '16', 'primary_release_date.gte': day(400), 'primary_release_date.lte': day(0), 'vote_count.gte': 20 })] },
        anime: { n: 'Anime', ic: 'fa-dragon', ch: { t: 'Official anime channels', s: 'Free episodes and clips from the studios, on YouTube', l: [['Crunchyroll', '@Crunchyroll'], ['Muse Asia', '@MuseAsia'], ['Ani-One Asia', '@AniOneAsia'], ['Toei Animation', '@ToeiAnimation']] }, note: 'Japanese anime. Watch it with English dub or English subtitles.', rows: [
            tv('Popular anime series', { with_original_language: 'ja', with_genres: '16' }, ja),
            tv('Top rated anime', { with_original_language: 'ja', with_genres: '16', sort_by: 'vote_average.desc', 'vote_count.gte': 800 }, ja),
            mv('Anime movies', { with_original_language: 'ja', with_genres: '16', 'vote_count.gte': 200 }, ja),
            mv('Best anime movies', { with_original_language: 'ja', with_genres: '16', sort_by: 'vote_average.desc', 'vote_count.gte': 1000 }, ja),
            tv('New anime', { with_original_language: 'ja', with_genres: '16', 'first_air_date.gte': day(400), 'first_air_date.lte': day(0), 'vote_count.gte': 10 }, ja),
            tv('Action anime', { with_original_language: 'ja', with_genres: '16,10759' }, ja),
            tv('Comedy anime', { with_original_language: 'ja', with_genres: '16,35', 'vote_count.gte': 80 }, ja)] },
        docs: { n: 'Docs', ic: 'fa-earth-americas', rows: [
            mv('Popular documentaries', { with_genres: '99', 'vote_count.gte': 80 }, { s: 'Real English about the real world' }),
            mv('Top rated documentaries', { with_genres: '99', sort_by: 'vote_average.desc', 'vote_count.gte': 500 }),
            tv('Documentary series', { with_genres: '99', 'vote_count.gte': 50 }),
            mv('History', { with_genres: '99,36', 'vote_count.gte': 40 }), mv('Music & artists', { with_genres: '99,10402', 'vote_count.gte': 40 }),
            mv('Crime & true stories', { with_genres: '99,80', 'vote_count.gte': 40 })] },
        sport: { n: 'Sport', ic: 'fa-futbol', ch: { t: 'Live sport & highlights', s: 'Official channels, free on YouTube', l: [['FIFA', '@FIFA'], ['Champions League', '?q=UEFA Champions League highlights'], ['Premier League', '?q=Premier League highlights'], ['NBA', '@NBA'], ['UFC', '@UFC'], ['Formula 1', '@Formula1'], ['Olympics', '@Olympics'], ['Tennis', '?q=ATP Tour highlights']] }, rows: [
            mv('Sports movies', { 'vote_count.gte': 100 }, { kw: 'all' }), mv('Greatest sports films', { sort_by: 'vote_average.desc', 'vote_count.gte': 1500 }, { kw: 'all' }),
            mv('Sports documentaries', { with_genres: '99', 'vote_count.gte': 20 }, { kw: 'all' }), tv('Sports series', { 'vote_count.gte': 20 }, { kw: 'all' }),
            mv('Boxing & fighting', { 'vote_count.gte': 60 }, { kw: 'fight' }), mv('Football', { 'vote_count.gte': 40 }, { kw: 'ball' }), mv('Racing', { 'vote_count.gte': 40 }, { kw: 'race' })] }
    };
    const ORDER = ['movies', 'drama', 'series', 'cartoons', 'anime', 'docs', 'sport'];
    /* sport has no genre on TMDB: its keywords are looked up once and kept */
    const KW = { fight: ['boxing', 'boxer', 'mixed martial arts', 'wrestling', 'kickboxing'], ball: ['soccer', 'american football', 'basketball', 'baseball', 'ice hockey'], race: ['car race', 'formula 1', 'racing', 'cycling', 'marathon'], other: ['sport', 'sports', 'tennis', 'golf', 'surfing', 'olympic games', 'sports team', 'athlete'] };
    let kwP = null;
    function sportKW() {
        if (kwP) return kwP;
        kwP = (async () => {
            try { const c = JSON.parse(localStorage.getItem('mv:kw2') || 'null'); if (c && c.all && c.all.length) return c; } catch (e) { }
            const out = { fight: [], ball: [], race: [], other: [] };
            await Promise.all(Object.keys(KW).map((g) => Promise.all(KW[g].map(async (w) => { try { const r = await api('/search/keyword', { query: w }, 1440); const k = (r.results || []).find((x) => nm(x.name) === nm(w)); if (k) out[g].push(k.id); } catch (e) { } }))));
            out.all = [].concat(out.fight, out.ball, out.race, out.other);
            if (out.all.length) { try { localStorage.setItem('mv:kw2', JSON.stringify(out)); } catch (e) { } } else kwP = null;
            return out;
        })();
        return kwP;
    }
    async function rowParams(R) { const q = Object.assign({}, R.q); if (R.kw) { const k = await sportKW(); const ids = k[R.kw] || []; if (!ids.length) throw { code: 'kw' }; q.with_keywords = ids.join('|'); } return q; }

    /* ---------- state ---------- */
    const S = { c: 'movies', D: {}, q: '', res: null, err: false, free: null, cur: null };
    const DC = (c) => S.D[c || S.c] || (S.D[c || S.c] = { rows: {}, hero: [], hi: 0, started: false });

    /* free films: the public-domain "feature_films" collection of the Internet Archive, matched to TMDB for the poster */
    async function freeList() {
        if (S.free) return S.free;
        try { const c = JSON.parse(localStorage.getItem('mv:free2') || 'null'); if (c && c.d && c.d.length && Date.now() - c.t < 72 * 36e5) return (S.free = c.d); } catch (e) { }   /* kept for 3 days on the device: the row opens at once on the next visit */
        const q = 'collection:(feature_films) AND mediatype:(movies) AND (language:(English) OR language:(eng))';
        const u = 'https://archive.org/advancedsearch.php?q=' + encodeURIComponent(q) + '&fl%5B%5D=identifier&fl%5B%5D=title&fl%5B%5D=year&sort%5B%5D=downloads+desc&rows=40&page=1&output=json';
        const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 12000); let docs = [];
        try { const r = await fetch(u, { signal: ctl.signal }); if (r.ok) docs = ((await r.json()).response || {}).docs || []; } catch (e) { } finally { clearTimeout(to); }
        const out = [], seen = new Set(); let k = 0;
        const work = async () => {
            while (k < docs.length && out.length < 20) {
                const d = docs[k++], t = String(d.title || '').replace(/\s*\((19|20)\d\d\)\s*$/, '').trim(), y = parseInt(d.year, 10) || 0; if (!t) continue;
                try {
                    const r = await api('/search/movie', y ? { query: t, primary_release_year: y } : { query: t }, 720);
                    const m = (r.results || []).map((x) => norm(x, 'movie')).find((x) => good(x, EN) && (!y || Math.abs((parseInt(year(x), 10) || 0) - y) <= 1));
                    if (m && !seen.has(m.id)) { seen.add(m.id); out.push(Object.assign(m, { ia: d.identifier })); }
                } catch (e) { }
            }
        };
        await Promise.all([work(), work(), work(), work()]);
        S.free = out; if (out.length) try { localStorage.setItem('mv:free2', JSON.stringify({ t: Date.now(), d: out })); } catch (e) { }
        return out;
    }
    async function freeFor(m) {
        if (m.ia) return m.ia; if (m.mt !== 'movie') return '';
        const y = parseInt(year(m), 10) || 0; if (!y || y > 1980) return '';
        try {
            const q = 'title:("' + String(m.title).replace(/"/g, '') + '") AND collection:(feature_films)';
            const r = await fetch('https://archive.org/advancedsearch.php?q=' + encodeURIComponent(q) + '&fl%5B%5D=identifier&fl%5B%5D=year&rows=5&output=json');
            const docs = r.ok ? (((await r.json()).response || {}).docs || []) : [];
            const d = docs.find((x) => Math.abs((parseInt(x.year, 10) || y) - y) <= 1); return d ? d.identifier : '';
        } catch (e) { return ''; }
    }

    /* full films their owners put on YouTube: only videos from YouTube content partners (licensed), allowed to embed, long enough */
    const ytDur = (s) => { const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(s || '') || []; return (+m[1] || 0) * 60 + (+m[2] || 0) + (+m[3] || 0) / 60; };
    async function ytGet(path, params) { const r = await fetch('https://www.googleapis.com/youtube/v3/' + path + '?' + new URLSearchParams(Object.assign({}, params, { key: YT_KEY }))); const j = await r.json().catch(() => null); if (!r.ok || !j || j.error) throw { code: r.status }; return j; }
    async function ytFind(d) {
        if (!YT_KEY) return null;
        const ck = 'mv:yt:' + d.mt + d.id;
        try { const c = JSON.parse(localStorage.getItem(ck) || 'null'); if (c && Date.now() - c.t < 14 * 864e5) return c.v; } catch (e) { }
        const tvs = d.mt === 'tv', min = tvs ? 18 : 60, rt = tvs ? 0 : (d.runtime || 0);
        const s = await ytGet('search', { part: 'snippet', type: 'video', maxResults: '12', videoEmbeddable: 'true', videoDuration: tvs ? 'any' : 'long', q: '"' + d.title + '" ' + (tvs ? 'full episode' : 'full movie ' + year(d)) });
        const ids = (s.items || []).map((x) => x.id && x.id.videoId).filter(Boolean); let v = null;
        if (ids.length) {
            const r = await ytGet('videos', { part: 'contentDetails,snippet,status', id: ids.join(',') });
            const want = nm(d.title), me = region(), bad = /\b(trailer|teaser|review|reaction|explained|recap|ending|clip|scene|behind the scenes|interview|making of|soundtrack|ost|fan made|parody|analysis|summary)\b/i;
            const ok = (r.items || []).filter((x) => { const c = x.contentDetails || {}, rr = c.regionRestriction || {}; return c.licensedContent && (!x.status || x.status.embeddable !== false) && ytDur(c.duration) >= min && nm(x.snippet.title).includes(want) && !bad.test(x.snippet.title) && !(rr.allowed && rr.allowed.indexOf(me) < 0) && !(rr.blocked && rr.blocked.indexOf(me) >= 0); });
            if (rt) ok.sort((a, b) => Math.abs(ytDur(a.contentDetails.duration) - rt) - Math.abs(ytDur(b.contentDetails.duration) - rt));
            const x = ok.find((y) => !rt || Math.abs(ytDur(y.contentDetails.duration) - rt) <= 25) || null;
            if (x) v = { id: x.id, ch: x.snippet.channelTitle, min: Math.round(ytDur(x.contentDetails.duration)) };
        }
        try { localStorage.setItem(ck, JSON.stringify({ t: Date.now(), v })); } catch (e) { }
        return v;
    }

    /* where to watch: the country of the viewer (time zone first), the best legal service, and a link that opens it */
    const TZ = { 'Asia/Tashkent': 'UZ', 'Asia/Samarkand': 'UZ', 'Europe/Moscow': 'RU', 'Asia/Almaty': 'KZ', 'Asia/Qyzylorda': 'KZ', 'Asia/Bishkek': 'KG', 'Asia/Dushanbe': 'TJ', 'Asia/Ashgabat': 'TM', 'Asia/Baku': 'AZ', 'Europe/Istanbul': 'TR', 'Asia/Kolkata': 'IN', 'Asia/Calcutta': 'IN', 'Asia/Karachi': 'PK', 'Asia/Dhaka': 'BD', 'Europe/London': 'GB', 'Europe/Berlin': 'DE', 'Europe/Paris': 'FR', 'Europe/Madrid': 'ES', 'Asia/Dubai': 'AE', 'Asia/Riyadh': 'SA', 'Asia/Seoul': 'KR', 'Asia/Tokyo': 'JP' };
    function region() { try { const tz = Intl.DateTimeFormat().resolvedOptions().timeZone; if (TZ[tz]) return TZ[tz]; } catch (e) { } const r = (navigator.language || '').split('-')[1]; return (r && /^[a-z]{2}$/i.test(r) ? r : 'US').toUpperCase(); }
    const country = (r) => { try { return new Intl.DisplayNames(['en'], { type: 'region' }).of(r) || r; } catch (e) { return r; } };
    const SVC = [[/netflix/i, 'https://www.netflix.com/search?q='], [/prime video|amazon/i, 'https://www.primevideo.com/search?phrase='], [/apple tv/i, 'https://tv.apple.com/search?term='], [/google play/i, 'https://play.google.com/store/search?c=movies&q='],
        [/youtube/i, 'https://www.youtube.com/results?search_query='], [/disney/i, 'https://www.disneyplus.com/search?q='], [/^max$|hbo/i, 'https://play.max.com/search?q='], [/hulu/i, 'https://www.hulu.com/search?q='], [/paramount/i, 'https://www.paramountplus.com/search/?q='],
        [/peacock/i, 'https://www.peacocktv.com/search?q='], [/tubi/i, 'https://tubitv.com/search/'], [/pluto/i, 'https://pluto.tv/search/details?query='], [/plex/i, 'https://watch.plex.tv/search?q='], [/crunchyroll/i, 'https://www.crunchyroll.com/search?q='],
        [/mubi/i, 'https://mubi.com/en/search/films?query='], [/rakuten/i, 'https://www.rakuten.tv/search?q='], [/kinopoisk/i, 'https://www.kinopoisk.ru/index.php?kp_query='], [/\bivi\b/i, 'https://www.ivi.ru/search/?q='], [/okko/i, 'https://okko.tv/search/']];
    function svcUrl(p, d, fallback) { const s = SVC.find(([re]) => re.test(p.provider_name || '')); return s ? s[1] + encodeURIComponent(d.title + (/youtube/i.test(p.provider_name) ? ' ' + year(d) : '')) : (fallback || '#'); }
    const KINDS = [['free', 'Free'], ['ads', 'Free with ads'], ['flatrate', 'Subscription'], ['rent', 'Rent'], ['buy', 'Buy']];
    /* countries with no streaming lists: the services that open there (free first, then subscriptions) */
    const GLOBAL_FREE = /plex/i, WORKS_HERE = /netflix|prime video|amazon prime|apple tv|crunchyroll|mubi|kinopoisk|\bivi\b/i;
    const pkey = (n) => String(n || '').toLowerCase().replace(/\s*(standard|basic)?\s*with ads$|\s*amazon channel$|\s*apple tv channel$|\s*kids$/g, '').replace(/^amazon /, '').trim();
    function options(d) {
        const all = (d['watch/providers'] || {}).results || {}, me = region(), here = all[me], out = [], seen = new Set();
        const add = (p, k, t, reg) => { const key = pkey(p.provider_name); if (!key || seen.has(key)) return; seen.add(key); out.push({ n: p.provider_name, logo: P(p.logo_path, 'w92'), url: svcUrl(p, d, (all[reg] || {}).link), k, t }); };
        if (here) { for (const [k, t] of KINDS) for (const p of here[k] || []) add(p, k, t, me); }
        else {
            const regs = ['US', 'GB', 'TR', 'RU', 'AZ', 'DE', 'IN', 'JP'].filter((r) => all[r]);
            for (const r of regs) for (const [k, t] of KINDS.slice(0, 2)) for (const p of all[r][k] || []) if (GLOBAL_FREE.test(p.provider_name)) add(p, k, t, r);
            for (const r of regs) for (const p of all[r].flatrate || []) if (WORKS_HERE.test(p.provider_name)) add(p, 'flatrate', 'Subscription', r);
        }
        const y = year(d), q = d.title + (y ? ' ' + y : '') + (d.mt === 'tv' ? ' series' : ' movie');
        out.push({ n: 'YouTube', yt: 1, url: 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q), k: 'yt', t: 'Search' });
        return { list: out, me, here: !!here, link: (here || all.US || all.GB || {}).link || '' };
    }
    const chip = (o) => `<a class="mv-opt${o.k === 'free' || o.k === 'ads' ? ' fr' : ''}" href="${E(o.url)}" target="_blank" rel="noopener">${o.yt ? '<i class="fa-brands fa-youtube"></i>' : `<img src="${E(o.logo)}" alt="" loading="lazy">`}<span><b>${E(o.n)}</b><small>${E(o.t)}</small></span></a>`;
    function watchInfo(d) {
        const all = (d['watch/providers'] || {}).results || {}, me = region(); let reg = me, w = all[me];
        if (!w) { reg = all.US ? 'US' : all.GB ? 'GB' : Object.keys(all)[0]; w = reg ? all[reg] : null; }
        if (!w) return null;
        let best = null; for (const [k, t] of KINDS) { const p = (w[k] || [])[0]; if (p) { best = { p, k, t }; break; } }
        return { reg, me, w, best, here: reg === me };
    }

    /* ---------- free full films from official YouTube channels (LunaRise movies server) ---------- */
    const FREE_URL = 'https://script.google.com/macros/s/AKfycbwstSzGoMO1o4QPb9xk_b4l_6dJMTRZ4LqL8t1i24Xa3UV-ureBI_bpvl_vNlnosSg0gA/exec';
    let FC = null, fcP = null, fcDone = false;
    const FKIND = { movies: [['movie', 'Free full movies', 'Whole films from their studios · tap and watch'], ['doc', 'Free documentaries', 'Real English about the real world']], drama: [['drama', 'Free drama episodes', 'Full episodes from TV channels, English subtitles']], series: [['drama', 'Free full episodes', 'Series from TV channels, English subtitles'], ['doc', 'Free documentary films', '']], cartoons: [['kids', 'Free cartoons', 'Full episodes from the official channels']], anime: [['anime', 'Free anime episodes', 'From the studios, English subtitles or dub']], docs: [['doc', 'Free documentaries', 'Real English about the real world']], sport: [['sport', 'Full matches & Olympic events', 'From FIFA and the Olympics']] };
    const clean = (t) => String(t || '').replace(/[《》【】]/g, ' ').replace(/#\w+/g, ' ').replace(/\[(english|eng)[^\]]*\]|\((english|eng)[^)]*\)/ig, ' ').replace(/\|?\s*(free\s+)?full\s+(movie|film|episode)s?\b.*$/i, '').replace(/\s*\|\s*$/, '').replace(/\s+/g, ' ').trim();
    function prepCat(j) {
        const me = region(), ch = j.ch || [], out = [];
        for (const x of j.list || []) {
            const [v, t, m, ci, a, b, dt] = x;
            if (a && (' ' + a + ' ').indexOf(' ' + me + ' ') < 0) continue;
            if (b && (' ' + b + ' ').indexOf(' ' + me + ' ') >= 0) continue;
            if (/#shorts|highlight|trailer|teaser|\bpv\b|promo|now available|in cinemas/i.test(t)) continue;
            const c = ch[ci] || ['', ''], ct = clean(String(t).replace(/\s*[|\-–]\s*([^|]+)$/, (w, z) => nm(z) === nm(c[0]) ? '' : w)), ep = /^(.*?)\s*[-–|:]?\s*(?:season\s*(\d+)\s*)?(?:episode|ep\.?)\s*(\d+)/i.exec(ct);
            const yr = (/\b(19[2-9]\d|20[0-4]\d)\b/.exec(t) || [])[1];
            out.push({ v, t: ct || t, m, ch: c[0], k: c[1], d: dt || '', yr: yr ? +yr : (/^(19|20)\d\d/.test(dt || '') ? +String(dt).slice(0, 4) : 0), n: nm(ct.replace(/\(\s*(19|20)\d\d\s*\)/, '')), s: ep ? nm(ep[1].replace(/\(.*?\)/g, '')) : '', se: ep && ep[2] ? +ep[2] : 0, e: ep ? +ep[3] : 0 });
        }
        return out;
    }
    async function freeCat() {
        if (FC) return FC; if (!FREE_URL || FREE_URL.indexOf('__') === 0) return null; if (fcP) return fcP;
        fcP = (async () => {
            const load = async () => { const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 20000); try { const r = await fetch(FREE_URL, { signal: ctl.signal }); if (!r.ok) throw 0; const tx = await r.text(); const j = JSON.parse(tx); if (j && j.list && j.list.length) try { const c = await caches.open('lr-free'); await c.put('/lr-free-cat', new Response(tx, { headers: { 'x-t': String(Date.now()) } })); } catch (e) { } return j; } finally { clearTimeout(to); } };
            let j = null;
            try { const c = await caches.open('lr-free'), r = await c.match('/lr-free-cat'); if (r) { const t = +(r.headers.get('x-t') || 0); j = await r.json(); if (Date.now() - t > 12 * 36e5) load().then((n) => { if (n) FC = prepCat(n); }).catch(() => { }); } } catch (e) { }
            if (!j) { try { j = await load(); } catch (e) { j = null; } }
            FC = j ? prepCat(j) : null; fcP = null; fcDone = true;
            return FC;
        })();
        return fcP;
    }
    /* a title on TMDB -> the same film / the episodes of the same show on the free channels */
    function freeMatch(d) {
        if (!FC || !d || !d.title) return null;
        const want = nm(d.title), y = parseInt(year(d), 10) || 0; if (want.length < 2) return null;
        if (d.mt === 'movie') {
            const rt = d.runtime || 0;
            const c = FC.filter((x) => !x.s && x.k !== 'sport' && x.n === want && (!x.yr || !y || Math.abs(x.yr - y) <= 1) && (!rt || !x.m || Math.abs(x.m - rt) <= 30));
            c.sort((a, b) => (rt && a.m && b.m ? Math.abs(a.m - rt) - Math.abs(b.m - rt) : b.m - a.m));
            return c[0] ? { one: c[0] } : null;
        }
        const eps = FC.filter((x) => x.s && (x.s === want || (want.length > 5 && x.s.indexOf(want + ' ') === 0)));
        if (!eps.length) return null;
        const seen = new Set(), u = eps.filter((x) => { const k = x.se + ':' + x.e; if (seen.has(k)) return false; seen.add(k); return true; });
        u.sort((a, b) => (a.se - b.se) || (a.e - b.e));
        return { eps: u.slice(0, 60) };
    }
    const thumb = (v) => String(v).indexOf('ia:') === 0 ? 'https://archive.org/services/img/' + encodeURIComponent(String(v).slice(3)) : 'https://i.ytimg.com/vi/' + encodeURIComponent(v) + '/mqdefault.jpg';
    const hm = (m) => m >= 60 ? Math.floor(m / 60) + 'h ' + (m % 60) + 'm' : m > 0 ? m + ' min' : '';
    function fcard(x) {
        return `<button type="button" class="mv-fc" onclick="MV.fp('${E(x.v)}')" aria-label="Watch ${E(x.t)}"><span class="mv-ft"><img src="${thumb(x.v)}" alt="" loading="lazy" decoding="async">${x.m > 0 ? `<em>${hm(x.m)}</em>` : ''}<i class="fa-solid fa-play"></i></span><span class="mv-fx"><b>${E(x.t)}</b><small>${E(x.ch)} · free</small></span></button>`;
    }
    function freeRowsHtml(c) {
        const ks = FKIND[c] || []; if (!ks.length || !FREE_URL || FREE_URL.indexOf('__') === 0) return '';
        if (!FC) return `<div id="mv-free-${c}">${!fcDone ? `<section class="mv-row"><div class="mv-rh"><h3><i class="fa-solid fa-circle-play"></i> ${E(ks[0][1])}</h3></div><div class="mv-sc">${'<span class="mv-sk w"></span>'.repeat(5)}</div></section>` : ''}</div>`;
        return `<div id="mv-free-${c}">` + ks.map(([k, t, sub]) => {
            const L = FC.filter((x) => x.k === k); if (!L.length) return '';
            const seed = new Date().toISOString().slice(0, 10) + k, pick = L.slice(0, 400);
            let h = 0; for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
            const sh = pick.map((x, i) => [((h ^ (i * 2654435761)) >>> 0) % 1000, x]).sort((a, b) => a[0] - b[0]).map((p) => p[1]).slice(0, 30);
            return `<section class="mv-row mv-frow"><div class="mv-rh"><h3><i class="fa-solid fa-circle-play"></i> ${E(t)}</h3><button type="button" class="mv-allb" onclick="MV.all('${k}')">See all ${Math.min(L.length, 1000)}<i class="fa-solid fa-chevron-right"></i></button></div><div class="mv-sc">${sh.map(fcard).join('')}</div></section>`;
        }).join('') + '</div>';
    }
    function paintFree() { const c = S.c, el = $('mv-free-' + c); if (el && !S.q) el.outerHTML = freeRowsHtml(c); const r = $('mv-fres'); if (r && S.q) r.outerHTML = freeResHtml(); }
    function freeResHtml() {
        if (!FC || !S.q || S.q.length < 2) return '<div id="mv-fres"></div>';
        const q = nm(S.q), ks = (FKIND[S.c] || []).map((x) => x[0]);
        const L = FC.filter((x) => ks.indexOf(x.k) >= 0 && (x.n.indexOf(q) >= 0)).slice(0, 24);
        return `<div id="mv-fres">${L.length ? `<section class="mv-row mv-frow"><div class="mv-rh"><h3><i class="fa-solid fa-circle-play"></i> Free to watch now</h3><small>${L.length} found</small></div><div class="mv-sc">${L.map(fcard).join('')}</div></section>` : ''}</div>`;
    }

    /* ---------- "See all": up to 500 free videos of one kind ---------- */
    const AL = { k: '', q: '', n: 60, t: '' };
    function allList() {
        if (!FC) return [];
        const q = nm(AL.q);
        let L = FC.filter((x) => x.k === AL.k);
        if (q.length > 1) L = L.filter((x) => x.n.indexOf(q) >= 0 || nm(x.ch).indexOf(q) >= 0);
        return L.slice().sort((a, b) => String(b.d || '').localeCompare(String(a.d || ''))).slice(0, 1000);
    }
    function allPaint() {
        const g = $('mv-ag'); if (!g) return;
        const L = allList(), show = L.slice(0, AL.n);
        g.innerHTML = show.length ? show.map(fcard).join('') : '<p class="mv-ae">Nothing found. Try another word.</p>';
        const c = $('mv-an'); if (c) c.textContent = L.length + ' free';
        const m = $('mv-am'); if (m) { m.style.display = L.length > show.length ? '' : 'none'; m.textContent = 'Show more (' + (L.length - show.length) + ' left)'; }
    }
    function allOpen(k) {
        if ($('mv-all')) return;
        AL.k = k; AL.q = ''; AL.n = 60;
        let t = 'Free videos'; for (const c of Object.keys(FKIND)) for (const f of FKIND[c]) if (f[0] === k) { t = f[1]; break; }
        const p = document.createElement('div'); p.id = 'mv-all'; p.className = 'mv-all';
        p.innerHTML = `<div class="mv-ah"><button type="button" class="mv-ax" onclick="MV.allX()" aria-label="Back"><i class="fa-solid fa-arrow-left"></i></button><h3>${E(t)}</h3><small id="mv-an"></small></div><div class="mv-aq"><i class="fa-solid fa-magnifying-glass"></i><input id="mv-aq" type="search" placeholder="Search these videos" autocomplete="off" oninput="MV.allQ(this.value)"></div><div id="mv-ag" class="mv-ag"></div><button type="button" id="mv-am" class="mv-am" onclick="MV.allM()">Show more</button>`;
        document.body.appendChild(p); document.body.style.overflow = 'hidden';
        allPaint(); requestAnimationFrame(() => p.classList.add('open'));
    }
    function allClose() { const p = $('mv-all'); if (!p) return; p.classList.remove('open'); document.body.style.overflow = ''; setTimeout(() => p.remove(), 200); }

    /* ---------- pieces ---------- */
    const myList = () => { const u = state.user; if (!Array.isArray(u.mvList)) u.mvList = []; return u.mvList; };
    const inList = (d) => myList().some((x) => x.id === d.id && (x.mt || 'movie') === d.mt);
    function card(m, big) {
        const y = year(m), r = m.vote_average ? m.vote_average.toFixed(1) : '', g = (m.genre_ids || []).map((x) => GEN[x]).filter(Boolean)[0];
        return `<button type="button" class="mv-c${big ? ' big' : ''}" onclick="MV.open(${m.id},'${E(m.ia || '')}','${m.mt === 'tv' ? 'tv' : 'movie'}')" aria-label="${E(m.title)}${y ? ' (' + y + ')' : ''}">
            <span class="mv-pf"><img src="${P(m.poster_path, big ? 'w342' : 'w185')}" srcset="${P(m.poster_path, 'w185')} 185w, ${P(m.poster_path, 'w342')} 342w, ${P(m.poster_path, 'w500')} 500w" sizes="${big ? '(min-width:900px) 200px, 45vw' : '140px'}" alt="" loading="lazy" decoding="async">${r ? `<em class="mv-r"><i class="fa-solid fa-star"></i>${r}</em>` : ''}${m.ia ? '<em class="mv-free">FREE</em>' : m.mt === 'tv' ? '<em class="mv-tvb">Series</em>' : ''}</span>
            <span class="mv-ct"><b>${E(m.title)}</b><small>${E(y)}${g ? ' · ' + E(g) : ''}</small>${big && m.overview ? `<span class="mv-ov">${E(m.overview)}</span>` : ''}</span></button>`;
    }
    function rowHtml(R, i) {
        const L = DC().rows[i];
        if (L && !L.length) return '';
        return `<section class="mv-row" id="mv-row-${S.c}-${i}"><div class="mv-rh"><h3>${E(R.t)}</h3>${R.s ? `<small>${E(R.s)}</small>` : ''}</div>
            <div class="mv-sc" role="list">${L ? L.map((m) => card(m)).join('') : '<span class="mv-sk"></span>'.repeat(7)}</div></section>`;
    }
    function heroHtml() {
        const D = DC(), m = D.hero[D.hi]; if (!m) return D.heroNone || S.err ? '' : '<div class="mv-hero sk"></div>';   // no empty placeholder under a failed load
        const g = (m.genre_ids || []).slice(0, 3).map((x) => GEN[x]).filter(Boolean).join(' · ');
        return `<div class="mv-hero" style="--bd:url('${P(m.backdrop_path, 'w1280')}')"><div class="mv-hbg"></div>
            <div class="mv-hc"><span class="mv-tag"><i class="fa-solid ${CATS[S.c].ic}"></i> ${E(CATS[S.c].n)} · #${D.hi + 1}</span><h2>${E(m.title)}</h2>
            <p class="mv-meta">${E(year(m))}${m.vote_average ? ` · <i class="fa-solid fa-star"></i> ${m.vote_average.toFixed(1)}` : ''}${g ? ' · ' + E(g) : ''}</p>
            <p class="mv-hov">${E(m.overview)}</p>
            <div class="mv-hb"><button type="button" class="mv-btn p" onclick="MV.trailer(${m.id},'${m.mt}')"><i class="fa-solid fa-play"></i> Trailer</button><button type="button" class="mv-btn" onclick="MV.open(${m.id},'','${m.mt}')"><i class="fa-solid fa-circle-info"></i> Details</button></div></div>
            <div class="mv-dots">${D.hero.map((x, i) => `<button type="button" class="${i === D.hi ? 'on' : ''}" onclick="MV.hero(${i})" aria-label="Title ${i + 1}"></button>`).join('')}</div></div>`;
    }
    function catsBar() { return `<nav class="mv-cats" aria-label="Categories">${ORDER.map((k) => `<button type="button" class="${S.c === k ? 'on' : ''}" onclick="MV.cat('${k}')" aria-pressed="${S.c === k}"><i class="fa-solid ${CATS[k].ic}"></i><span>${CATS[k].n}</span></button>`).join('')}</nav>`; }
    const root = () => $('mv-root');
    function mineFor(c) {
        return myList().filter((x) => { const xc = x.c || 'movies', xm = x.mt || 'movie'; return xc === c || (c === 'movies' && xm === 'movie' && xc !== 'anime' && xc !== 'cartoons') || (c === 'series' && xm === 'tv' && xc !== 'anime' && xc !== 'cartoons'); });
    }
    function render() {
        const r = root(); if (!r) return;
        const C = CATS[S.c];
        let h = `<div class="mv-top"><div class="mv-ttl"><h2>Movies</h2><p>English films and shows with posters, trailers and the story. Learn while you watch.</p></div>
            <label class="mv-search"><i class="fa-solid fa-magnifying-glass"></i><input id="mv-q" class="lq-raw" type="search" placeholder="Search in ${E(C.n)}…" value="${E(S.q)}" oninput="MV.find(this.value)" enterkeyhint="search" autocomplete="off"><button type="button" class="${S.q ? '' : 'hide'}" onclick="MV.find('');document.getElementById('mv-q').value=''" aria-label="Clear"><i class="fa-solid fa-xmark"></i></button></label></div>` + catsBar();
        if (C.note) h += `<p class="mv-note"><i class="fa-solid fa-closed-captioning"></i> ${E(C.note)}</p>`;
        if (S.err) h += `<div class="mv-err"><i class="fa-solid fa-wifi"></i> Could not load. Check your internet connection. <button type="button" onclick="MV.reload()">Try again</button></div>`;
        if (S.q) h += freeResHtml() + `<div id="mv-res">${resHtml()}</div>`;
        else {
            h += freeRowsHtml(S.c);
            h += heroHtml();
            if (C.ch) h += `<section class="mv-row mv-chs"><div class="mv-rh"><h3><i class="fa-brands fa-youtube"></i> ${E(C.ch.t)}</h3><small>${E(C.ch.s)}</small></div><div class="mv-sc">${C.ch.l.map(([n, u]) => `<a class="mv-chn" href="${E(u[0] === '?' ? 'https://www.youtube.com/results?search_query=' + encodeURIComponent(u.slice(3)) : 'https://www.youtube.com/' + u)}" target="_blank" rel="noopener"><i class="fa-brands fa-youtube"></i><b>${E(n)}</b></a>`).join('')}</div></section>`;
            const mine = mineFor(S.c);
            if (mine.length) h += `<section class="mv-row"><div class="mv-rh"><h3><i class="fa-solid fa-bookmark"></i> My list</h3><small>${mine.length} saved</small></div><div class="mv-sc">${mine.map((x) => card({ id: x.id, mt: x.mt || 'movie', title: x.t, poster_path: x.p, release_date: x.y, vote_average: x.v, ia: x.ia })).join('')}</div></section>`;
            h += C.rows.map(rowHtml).join('');
        }
        const y = scrollY, hadQ = document.activeElement && document.activeElement.id === 'mv-q';
        r.innerHTML = h; try { if (window.MVP) MVP._place(); } catch (e) { } if (hadQ) { const i = $('mv-q'); i.focus(); try { i.setSelectionRange(i.value.length, i.value.length); } catch (e) { } }
        window.scrollTo(0, y);
    }
    function resHtml() {
        if (!S.res) return `<div class="mv-grid">${'<span class="mv-sk big"></span>'.repeat(6)}</div>`;
        if (!S.res.length) return `<div class="mv-empty"><i class="fa-solid fa-film"></i><p>Nothing in ${E(CATS[S.c].n)} for “${E(S.q)}”. Try the original English title, or another category.</p></div>`;
        return `<div class="mv-rh"><h3>${E(CATS[S.c].n)}: “${E(S.q)}”</h3><small>${S.res.length} result${S.res.length === 1 ? '' : 's'}</small></div><div class="mv-grid">${S.res.map((m) => card(m, true)).join('')}</div>`;
    }
    function paintRow(c, i) { if (c !== S.c || S.q) return; const el = $('mv-row-' + c + '-' + i); if (!el) return; const h = rowHtml(CATS[c].rows[i], i); if (h) el.outerHTML = h; else el.remove(); }
    function paintHero(c) { if ((c || S.c) !== S.c || S.q) return; const el = document.querySelector('#mv-root .mv-hero'); if (el) { const h = heroHtml(); if (h) el.outerHTML = h; else el.remove(); } }

    /* ---------- loading ---------- */
    let heroT = 0;
    async function start() {
        const c = S.c, D = DC(c); render();
        if (D.started) return; D.started = true; S.err = false;
        let fails = 0;
        await Promise.all(CATS[c].rows.map(async (R, i) => {
            try {
                let L;
                if (R.free) L = await freeList();
                else {
                    const q = await rowParams(R), d = await api(R.p, q, 180);
                    L = (d.results || []).map((x) => norm(x, R.mt)).filter((x) => good(x, R.lang));
                    if (/trending/.test(R.p) && L.length < 12) { const d2 = await api(R.p, { page: 2 }, 180); L = L.concat((d2.results || []).map((x) => norm(x, R.mt)).filter((x) => good(x, R.lang))); }
                }
                D.rows[i] = L.slice(0, 20);
                if (!D.hero.length && L.some((m) => m.backdrop_path) && (i === 0 || D.rows[0])) { D.hero = L.filter((m) => m.backdrop_path).slice(0, 6); D.hi = 0; paintHero(c); heroLoop(); }
            } catch (e) { if (!R.free) fails++; D.rows[i] = []; }
            paintRow(c, i);
        }));
        if (!D.hero.length) { const L = [].concat(...CATS[c].rows.map((R, i) => D.rows[i] || [])).filter((m) => m.backdrop_path); D.hero = L.slice(0, 6); if (!D.hero.length) D.heroNone = 1; paintHero(c); heroLoop(); }
        if (fails >= CATS[c].rows.filter((R) => !R.free).length) { S.err = true; D.started = false; D.heroNone = 0; if (c === S.c) render(); }
    }
    function heroLoop() { clearInterval(heroT); if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; heroT = setInterval(() => { const v = $('view-movies'), D = DC(); if (!v || v.classList.contains('hidden') || document.hidden || S.q || $('mv-sheet')) return; if (D.hero.length > 1) { D.hi = (D.hi + 1) % D.hero.length; paintHero(); } }, 9000); }
    /* search inside the chosen category */
    const has = (m, g) => (m.genre_ids || []).includes(g);
    const FIT = {
        movies: (m) => m.mt === 'movie' && m.original_language === EN,
        drama: (m) => m.original_language === EN && has(m, 18),
        series: (m) => m.mt === 'tv' && m.original_language === EN,
        cartoons: (m) => m.original_language === EN && (has(m, 16) || has(m, 10762)),
        anime: (m) => m.original_language === JA && has(m, 16),
        sport: (m) => m.original_language === EN
    };
    /* a search in Sport keeps only sports titles: the story mentions a sport, or TMDB tags the title with a sports keyword */
    const SPORT_RE = /\b(sports?|box(ing|er)|football|soccer|basketball|baseball|hockey|tennis|golf|rac(e|es|ing|er)|olympic|athletes?|coach|championship|tournament|wrestl\w*|fighter|mma|ufc|surf\w*|skat\w*|marathon|cycling|cricket|rugby|quarterback|league|world cup|nba|nfl|formula (1|one)|ski(ing)?|swimm\w*|gymnast\w*|karate|kung fu|martial arts?|bowling|chess)\b/i;
    async function sportOnly(list) {
        const k = await sportKW().catch(() => ({ all: [] })), ids = new Set(k.all || []);
        const out = await Promise.all(list.slice(0, 24).map(async (m) => {
            if (SPORT_RE.test(m.overview || '') || SPORT_RE.test(m.title || '')) return m;
            if (!ids.size) return null;
            try { const r = await api('/' + m.mt + '/' + m.id + '/keywords', {}, 1440); return ((r.keywords || r.results || []).some((x) => ids.has(x.id))) ? m : null; } catch (e) { return null; }
        }));
        return out.filter(Boolean);
    }
    let findT = 0, findTok = 0;
    function find(v) {
        S.q = String(v || '').trim(); clearTimeout(findT);
        if (!S.q) { S.res = null; render(); return; }
        S.res = null; if (!$('mv-res')) render(); else $('mv-res').innerHTML = resHtml();
        const b = document.querySelector('.mv-search button'); if (b) b.classList.remove('hide');
        const tok = ++findTok, c = S.c, q = S.q;
        findT = setTimeout(async () => {
            let res = [];
            try {
                const [a, b2] = await Promise.all([api('/search/multi', { query: q, page: 1 }, 30), api('/search/multi', { query: q, page: 2 }, 30).catch(() => ({ results: [] }))]);
                const seen = new Set(); res = (a.results || []).concat(b2.results || []).map((x) => norm(x)).filter((m) => good(m) && FIT[c](m) && !seen.has(m.mt + m.id) && seen.add(m.mt + m.id));
                if (c === 'sport') res = await sportOnly(res);
            } catch (e) { res = []; }
            if (tok !== findTok || c !== S.c) return; S.res = res;
            const el = $('mv-res'); if (el) el.innerHTML = resHtml();
        }, 380);
    }

    /* ---------- the title page ---------- */
    let stack = 0;
    function push(tag) { try { history.pushState({ mv: tag }, ''); stack++; } catch (e) { } }
    function sheet(html) {
        let s = $('mv-sheet'); if (!s) { s = document.createElement('div'); s.id = 'mv-sheet'; s.className = 'mv-sheet'; s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true'); document.body.appendChild(s); push('d'); document.documentElement.classList.add('mv-lock'); requestAnimationFrame(() => s.classList.add('open')); }
        s.innerHTML = html; return s;
    }
    function repaint() { const s = $('mv-sheet'), d = S.cur; if (!s || !d) return; const y = s.scrollTop; sheet(detailHtml(d)); s.scrollTop = y; }
    function closeSheet(fromPop) { const s = $('mv-sheet'); if (!s) return; s.id = ''; s.classList.remove('open'); document.documentElement.classList.remove('mv-lock'); setTimeout(() => s.remove(), 260); S.cur = null; if (!fromPop && history.state && history.state.mv === 'd') { stack--; history.back(); } }
    async function open(id, ia, mt) {
        mt = mt === 'tv' ? 'tv' : 'movie';
        const base = findLocal(id, mt);
        const s = sheet(detailHtml(base ? Object.assign({ _base: 1 }, base, ia ? { ia } : {}) : { id, mt, title: '', _base: 1 })); s.scrollTop = 0;
        S.cur = null; const want = mt + id; S.want = want;
        try {
            const d = norm(await api('/' + mt + '/' + id, { append_to_response: 'videos,credits,similar,recommendations,watch/providers,' + (mt === 'tv' ? 'content_ratings' : 'release_dates'), include_video_language: 'en,null' }, 120), mt);
            if (S.want !== want || !$('mv-sheet')) return;
            if (ia) d.ia = ia; else if (base && base.ia) d.ia = base.ia;
            d.cat = S.c; S.cur = d;
            if (YT_KEY && !d.ia) { try { const c = JSON.parse(localStorage.getItem('mv:yt:' + d.mt + d.id) || 'null'); if (c && Date.now() - c.t < 14 * 864e5) d.yt = c.v || 0; } catch (e) { } }
            if (!d.ia) { const f = freeMatch(d); if (f) d.fy = f; else if (!FC) freeCat().then(() => { if (S.cur === d && !d.ia) { const g = freeMatch(d); if (g) { d.fy = g; repaint(); } } }); }
            repaint();
            if (!d.ia && mt === 'movie') freeFor(d).then((x) => { if (x && S.cur === d) { d.ia = x; repaint(); } });
        } catch (e) { const s2 = $('mv-sheet'); if (s2 && S.want === want) s2.querySelector('.mv-dbody').insertAdjacentHTML('afterbegin', '<div class="mv-err"><i class="fa-solid fa-wifi"></i> Could not load this title. Check your internet.</div>'); }
    }
    function findLocal(id, mt) { const all = [].concat(...Object.values(S.D).map((D) => [].concat(...Object.values(D.rows), D.hero)), S.res || [], S.free || []); return all.find((m) => m && m.id === id && m.mt === mt) || null; }
    function trailerOf(d) { const v = ((d.videos || {}).results || []).filter((x) => x.site === 'YouTube'); return v.find((x) => x.type === 'Trailer' && x.official) || v.find((x) => x.type === 'Trailer') || v.find((x) => x.type === 'Teaser') || v[0] || null; }
    function providersHtml(d, W) {
        const O = options(d), rest = O.list.filter((o) => !d._prim || o.n !== d._prim.n);
        if (rest.length) return `<div class="mv-opts">${rest.map(chip).join('')}</div>${O.here ? '' : `<p class="mv-np">Streaming lists for ${E(country(O.me))} are not published yet: these services open there.</p>`}${O.link ? `<a class="mv-link" href="${E(O.link)}" target="_blank" rel="noopener">All options <i class="fa-solid fa-arrow-up-right-from-square"></i></a>` : ''}`;
        if (!W) return `<p class="mv-np">No streaming information for this title yet.</p>`;
        const grp = KINDS.filter(([k]) => (W.w[k] || []).length);
        return `<p class="mv-reg">${W.here ? 'Where to watch in ' + E(country(W.reg)) : 'Not listed for ' + E(country(W.me)) + ' yet. Options in ' + E(country(W.reg)) + ':'}</p>${grp.map(([k, t]) => `<div class="mv-pg"><span>${t}</span><div>${W.w[k].slice(0, 8).map((p) => `<a href="${E(svcUrl(p, d, W.w.link))}" target="_blank" rel="noopener" title="${E(p.provider_name)}"><img src="${P(p.logo_path, 'w92')}" alt="${E(p.provider_name)}" loading="lazy"></a>`).join('')}</div></div>`).join('')}<a class="mv-link" href="${E(W.w.link || '#')}" target="_blank" rel="noopener">All options <i class="fa-solid fa-arrow-up-right-from-square"></i></a>`;
    }
    function detailHtml(d) {
        const tvs = d.mt === 'tv', y = year(d), tr = d._base ? null : trailerOf(d);
        const rt = tvs ? [d.number_of_seasons ? d.number_of_seasons + ' season' + (d.number_of_seasons > 1 ? 's' : '') : '', (d.episode_run_time || [])[0] ? d.episode_run_time[0] + ' min episodes' : ''].filter(Boolean).join(' · ') : d.runtime ? Math.floor(d.runtime / 60) + 'h ' + (d.runtime % 60) + 'm' : '';
        const genres = (d.genres || (d.genre_ids || []).map((x) => ({ name: GEN[x] }))).map((g) => g.name).filter(Boolean);
        const cast = ((d.credits || {}).cast || []).slice(0, 12), dir = tvs ? (d.created_by || []).map((c) => c.name).slice(0, 2) : ((d.credits || {}).crew || []).filter((c) => c.job === 'Director').map((c) => c.name).slice(0, 2);
        const cert = (() => { try { if (tvs) { const us = (d.content_ratings.results || []).find((x) => x.iso_3166_1 === 'US'); return (us && us.rating) || ''; } const us = (d.release_dates.results || []).find((x) => x.iso_3166_1 === 'US'); return ((us && us.release_dates.find((r) => r.certification)) || {}).certification || ''; } catch (e) { return ''; } })();
        const sim = ((d.recommendations || {}).results || []).concat((d.similar || {}).results || []).map((x) => norm(x, d.mt)).filter((x) => good(x)), seen = new Set(), simU = sim.filter((m) => !seen.has(m.id) && seen.add(m.id)).slice(0, 16);
        const W = d._base ? null : watchInfo(d), saved = inList(d), what = tvs ? 'series' : 'movie';
        let watch = '';
        if (d.ia) watch = `<button type="button" class="mv-btn free big" onclick="MV.full()"><i class="fa-solid fa-circle-play"></i><span>Watch the full movie<small>Free · public domain · plays right here</small></span></button>`;
        else if (d.fy && d.fy.one) watch = `<button type="button" class="mv-btn free big" onclick="MV.fp('${E(d.fy.one.v)}')"><i class="fa-solid fa-circle-play"></i><span>Watch the full movie<small>Free · plays right here · ${E(d.fy.one.ch)} · ${hm(d.fy.one.m)}</small></span></button>`;
        else if (d.fy && d.fy.eps) watch = `<button type="button" class="mv-btn free big" onclick="MV.fp('${E(d.fy.eps[0].v)}')"><i class="fa-solid fa-circle-play"></i><span>Watch ${d.fy.eps[0].se ? 'season ' + d.fy.eps[0].se + ', ' : ''}episode ${d.fy.eps[0].e}<small>Free · plays right here · ${d.fy.eps.length} episode${d.fy.eps.length > 1 ? 's' : ''} from ${E(d.fy.eps[0].ch)}</small></span></button>`;
        else if (d.yt) watch = `<button type="button" class="mv-btn free big" onclick="MV.ytPlay()"><i class="fa-brands fa-youtube"></i><span>Watch the full ${tvs ? 'episode' : 'movie'}<small>Free · from ${E(d.yt.ch)} on YouTube · ${d.yt.min} min</small></span></button>`;
        else if (!d._base) {
            const O = options(d), pr = O.list[0]; d._prim = pr;
            const fr = pr.k === 'free' || pr.k === 'ads';
            watch = pr.yt ? `<a class="mv-btn go big yt" href="${E(pr.url)}" target="_blank" rel="noopener"><i class="fa-brands fa-youtube"></i><span>Watch on YouTube<small>Opens YouTube with this ${what}</small></span><i class="fa-solid fa-arrow-up-right-from-square"></i></a>`
                : `<a class="mv-btn go big${fr ? ' fr' : ''}" href="${E(pr.url)}" target="_blank" rel="noopener"><img src="${E(pr.logo)}" alt=""><span>${fr ? 'Watch free on ' : 'Watch on '}${E(pr.n)}<small>${E(pr.t)} · opens ${E(pr.n)} with this ${what}</small></span><i class="fa-solid fa-arrow-up-right-from-square"></i></a>`;
        }
        const yt = YT_KEY && !d._base && !d.ia && d.yt === undefined ? `<button type="button" class="mv-btn yt" onclick="MV.yt()" ${d.ytBusy ? 'disabled' : ''}><i class="fa-brands fa-youtube"></i> ${d.ytBusy ? 'Looking on YouTube…' : 'Find it free on YouTube'}</button>` : '';
        return `<div class="mv-dhero" style="--bd:url('${P(d.backdrop_path, 'w1280')}')"><div class="mv-hbg"></div><button type="button" class="mv-x" onclick="MV.close()" aria-label="Close"><i class="fa-solid fa-arrow-left"></i></button></div>
            <div class="mv-dbody"><div class="mv-dtop">${d.poster_path ? `<img class="mv-dp" src="${P(d.poster_path, 'w500')}" alt="">` : '<span class="mv-dp sk"></span>'}
              <div class="mv-dti">${tvs ? '<span class="mv-kind"><i class="fa-solid fa-tv"></i> Series</span>' : ''}<h2>${E(d.title || '…')}</h2>${d.tagline ? `<p class="mv-tl">“${E(d.tagline)}”</p>` : ''}
                <p class="mv-meta">${[y, rt, cert].filter(Boolean).map(E).join(' · ')}${d.vote_average ? ` · <i class="fa-solid fa-star"></i> ${d.vote_average.toFixed(1)}<small>/10</small>` : ''}</p>
                <div class="mv-gs">${genres.map((g) => `<span>${E(g)}</span>`).join('')}</div></div></div>
              ${watch ? `<div class="mv-watch">${watch}</div>` : (d._base ? '<span class="mv-btn sk big"></span>' : '')}
              <div class="mv-acts">
                ${tr ? `<button type="button" class="mv-btn p" onclick="MV.play('${E(tr.key)}')"><i class="fa-solid fa-play"></i> Trailer · HD · English subtitles</button>` : ''}${yt}
                <button type="button" class="mv-btn ${saved ? 'on' : ''}" onclick="MV.save()"><i class="fa-${saved ? 'solid' : 'regular'} fa-bookmark"></i> ${saved ? 'In my list' : 'My list'}</button>
                <button type="button" class="mv-btn" onclick="MV.learn()"><i class="fa-solid fa-graduation-cap"></i> Learn words from it</button></div>
              ${d.yt === 0 ? '<p class="mv-np">Its owner has not put a free full version on YouTube.</p>' : ''}
              ${d.fy && d.fy.eps && d.fy.eps.length > 1 ? `<div class="mv-sec"><h4>Free episodes</h4><div class="mv-eps">${d.fy.eps.map((x) => `<button type="button" onclick="MV.fp('${E(x.v)}')"><img src="${thumb(x.v)}" alt="" loading="lazy"><span><b>${x.se ? 'S' + x.se + ' · ' : ''}Episode ${x.e}</b><small>${hm(x.m)}</small></span></button>`).join('')}</div></div>` : ''}
              <div class="mv-sec"><h4>The story</h4><p class="mv-story">${E(d.overview || (d._base ? '' : 'No description yet.'))}</p>${dir.length ? `<p class="mv-dir">${tvs ? 'Created by' : 'Directed by'} <b>${E(dir.join(', '))}</b></p>` : ''}</div>
              ${d._base ? '' : `<div class="mv-sec"><h4>${d.ia || d.yt ? 'Also on' : 'More places to watch'}</h4>${providersHtml(d, W)}${d.ia ? '<p class="mv-np">This film is in the public domain, so you can watch the whole film free with the button above.</p>' : ''}</div>`}
              ${cast.length ? `<div class="mv-sec"><h4>Cast</h4><div class="mv-cast">${cast.map((c) => `<div class="mv-ca">${c.profile_path ? `<img src="${P(c.profile_path, 'w185')}" alt="" loading="lazy">` : '<span class="mv-cai"><i class="fa-solid fa-user"></i></span>'}<b>${E(c.name)}</b><small>${E(c.character || '')}</small></div>`).join('')}</div></div>` : ''}
              ${simU.length ? `<div class="mv-sec"><h4>More like this</h4><div class="mv-sc">${simU.map((m) => card(m)).join('')}</div></div>` : ''}</div>`;
    }
    /* the player: YouTube (trailers and full films from their owners; English subtitles on), Internet Archive films in their best file */
    function player(html) {
        let p = $('mv-play'); if (!p) { p = document.createElement('div'); p.id = 'mv-play'; p.className = 'mv-play'; document.body.appendChild(p); push('p'); }
        p.innerHTML = `<div class="mv-pbg" onclick="MV.stop()"></div><div class="mv-pbox"><button type="button" class="mv-px" onclick="MV.stop()" aria-label="Close"><i class="fa-solid fa-xmark"></i></button>${html}</div>`;
        requestAnimationFrame(() => p.classList.add('open'));
        return p;
    }
    function stop(fromPop) { const p = $('mv-play'); if (!p) return; p.id = ''; p.classList.remove('open'); p.querySelectorAll('video').forEach((v) => { try { v.pause(); } catch (e) { } }); setTimeout(() => p.remove(), 220); if (!fromPop && history.state && history.state.mv === 'p') { stack--; history.back(); } }
    function playYT(key, note) {
        const p = player(`<div class="mv-frame"><iframe src="${CN2.ytSrc(key)}" title="Video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`);
        CN2.begin(p, { k: 'yt', id: key, title: (S.cur && S.cur.title) || '' }); CN2.ready(p);
    }
    /* a free film from the Internet Archive: the sharpest file that still starts at once */
    async function iaSrc(id, lim, last) {
        try {
            const r = await fetch('https://archive.org/metadata/' + encodeURIComponent(id)); const j = await r.json();
            const vids = (j.files || []).filter((f) => /\.mp4$/i.test(f.name) || /mpeg4|h\.264/i.test(f.format || ''));
            vids.sort((a, b) => (+b.size || 0) - (+a.size || 0)); const best = vids.find((f) => (+f.size || 0) < lim) || (last ? vids[vids.length - 1] : vids[0]);
            if (best) return 'https://archive.org/download/' + encodeURIComponent(id) + '/' + best.name.split('/').map(encodeURIComponent).join('/');
        } catch (e) { }
        return '';
    }
    async function playIA(id, title) {
        const p = player(`<div class="mv-frame"><div class="mv-load"><i class="fa-solid fa-circle-notch fa-spin"></i> Opening the film…</div></div>`);
        CN2.begin(p, { k: 'ia', id, title });
        const src = await iaSrc(id, 1.4e9, true); if (!p.isConnected) return;
        CN2.html5(p, { src, poster: thumb('ia:' + id), embed: `<iframe src="https://archive.org/embed/${encodeURIComponent(id)}" title="${E(title)}" allow="autoplay; fullscreen" allowfullscreen></iframe>` });
    }
    async function playFull() {
        const d = S.cur; if (!d || !d.ia) return;
        const p = player(`<div class="mv-frame"><div class="mv-load"><i class="fa-solid fa-circle-notch fa-spin"></i> Opening the film…</div></div>`);
        CN2.begin(p, { k: 'ia', id: d.ia, title: d.title + ' (' + year(d) + ')' });
        const src = await iaSrc(d.ia, 3.5e9, false); if (!p.isConnected) return;
        CN2.html5(p, { src, poster: P(d.backdrop_path, 'w1280'), embed: `<iframe src="https://archive.org/embed/${encodeURIComponent(d.ia)}" title="${E(d.title)}" allow="autoplay; fullscreen" allowfullscreen></iframe>` });
    }
    addEventListener('popstate', () => { const st = history.state && history.state.mv; if ($('mv-play') && st !== 'p') { stop(true); stack = Math.max(0, stack - 1); return; } if ($('mv-sheet') && st !== 'd' && st !== 'p') { closeSheet(true); stack = Math.max(0, stack - 1); } });
    document.addEventListener('keydown', (e) => { if (e.key !== 'Escape') return; if ($('mv-play')) stop(false); else if ($('mv-sheet')) closeSheet(false); else if ($('mv-all')) allClose(); });

    /* ---------- the page ---------- */
    function enter() { if (!root()) return; start(); }
    function leave() { if ($('mv-play')) stop(false); if ($('mv-sheet')) closeSheet(false); if ($('mv-all')) allClose(); }
    const N0 = window.navigateTo;
    if (typeof N0 === 'function') window.navigateTo = function (v) { const r = N0.apply(this, arguments); try { if (v === 'movies') enter(); else leave(); } catch (e) { console.error(e); } return r; };
    window.MV = {
        open, close: () => closeSheet(false), stop: () => stop(false), find,
        cat(k) {
            if (!CATS[k] || k === S.c) return; S.c = k; S.q = ''; S.res = null; S.err = false; try { sessionStorage.setItem('mv:cat', k); } catch (e) { }
            const D = DC(k); if (D.hero.length) heroLoop();
            start();
            const t = document.querySelector('#mv-root .mv-cats'); if (t) { const y = t.getBoundingClientRect().top + scrollY - 80; if (scrollY > y) window.scrollTo(0, Math.max(0, y)); }
        },
        reload() { S.err = false; DC().started = false; start(); },
        hero(i) { DC().hi = i; paintHero(); heroLoop(); },
        async trailer(id, mt) { mt = mt === 'tv' ? 'tv' : 'movie'; try { const d = await api('/' + mt + '/' + id, { append_to_response: 'videos', include_video_language: 'en,null' }, 120); const t = trailerOf(d); if (t) playYT(t.key); else { showToast('No trailer for this title yet'); open(id, '', mt); } } catch (e) { showToast('Could not load the trailer'); } },
        play: (k) => playYT(k), full: playFull,
        async yt() {
            const d = S.cur; if (!d || d.ytBusy) return; d.ytBusy = 1; repaint();
            let v; try { v = await ytFind(d); } catch (e) { v = undefined; }
            d.ytBusy = 0; if (S.cur !== d) return;
            if (v === undefined) { showToast('Could not reach YouTube. Try again later.'); repaint(); return; }
            d.yt = v || 0; repaint(); if (v) MV.ytPlay(); else showToast('No free full version on YouTube');
        },
        all(k) { allOpen(k); },
        allX() { allClose(); },
        allQ(v) { AL.q = v; AL.n = 60; allPaint(); },
        allM() { AL.n += 60; allPaint(); },
        fp(v) { const x = (FC || []).find((y) => y.v === v); if (String(v).indexOf('ia:') === 0) { playIA(String(v).slice(3), x ? x.t : ''); return; } playYT(v, x ? x.t + ' · free from ' + x.ch + ' on YouTube. English subtitles are on when the video has them.' : ''); },
        ytPlay() { const d = S.cur; if (d && d.yt) playYT(d.yt.id, d.title + ', from ' + d.yt.ch + ' on YouTube. English subtitles are on when the video has them.'); },
        save() { const d = S.cur; if (!d) return; const L = myList(), i = L.findIndex((x) => x.id === d.id && (x.mt || 'movie') === d.mt); if (i >= 0) { L.splice(i, 1); showToast('Removed from My list'); } else { L.unshift({ id: d.id, mt: d.mt, c: d.cat || S.c, t: d.title, p: d.poster_path, y: d.release_date, v: d.vote_average, ia: d.ia || '' }); if (L.length > 100) L.length = 100; showToast('🔖 Added to My list'); } pfSave(); repaint(); const v = $('view-movies'); if (!S.q && root() && v && !v.classList.contains('hidden')) render(); },
        learn() { const d = S.cur; if (!d) return; const lv = (state.user && state.user.target) || 'IELTS'; const what = d.mt === 'tv' ? (d.original_language === JA ? 'anime series' : 'TV series') : (d.original_language === JA ? 'anime film' : 'movie'); const msg = `Teach me 12 useful English words and phrases from the ${what} "${d.title}" (${year(d)}). For each: meaning in simple English, translation, and a short example line like the characters might say. Then give 3 questions about the story to practise speaking. My goal: ${lv}.`; closeSheet(false); navigateTo('ai-chat'); setTimeout(() => { try { sendChatMessage(msg); } catch (e) { } }, 450); },
        _api: api, _free: freeList, _kw: sportKW, _region: region, _S: S
    };
    try { const c = sessionStorage.getItem('mv:cat'); if (CATS[c]) S.c = c; } catch (e) { }
    MV._fc = () => FC; MV._fm = freeMatch;
    /* the free list is loaded the first time Movies opens */
    const mvView = document.getElementById('view-movies');
    if (mvView) new MutationObserver(() => { if (!mvView.classList.contains('hidden') && !FC && !fcP) freeCat().then(paintFree); }).observe(mvView, { attributes: true, attributeFilter: ['class'] });
})();
