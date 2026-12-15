/* LunaRise Club end-to-end encryption.
   Messages are encrypted on the sender's device and decrypted only on the devices of the people in the chat.
   The database (and anyone who can read it, including the site owner) only ever sees ciphertext.

   Keys
   - Identity: one ECDH P-256 key pair per account, kept in this device's IndexedDB. The public half is
     published at club/keys/{uid}; the private half never leaves the device except inside a passphrase-
     encrypted backup the user chooses to make.
   - Direct chat: AES-256-GCM key = HKDF-SHA-256(ECDH(my private, peer public), salt = chat id, info = "lr-dm-v1").
     Both sides derive the same key without ever sending it.
   - Group room: every sender makes a random AES-256-GCM "sender key" per room and sends it to each member
     wrapped with the pairwise key above. Members decrypt that sender's messages with it.
   - Every ciphertext is bound (AES-GCM additional data) to its chat id, sender uid and message id, so a
     message cannot be moved to another chat or attributed to another person.
   - Safety code: 60 digits from SHA-256 of both public keys; it changes if either person's key changes,
     and the app warns when a contact's key changes.
   Everything here uses the browser's built-in WebCrypto; nothing is hand-rolled. */
(function (root) {
    'use strict';
    var C = (root.crypto && root.crypto.subtle) ? root.crypto : null;
    var S = C && C.subtle;
    var ENC = new TextEncoder(), DEC = new TextDecoder();
    var VER = 1;
    var ECDH = { name: 'ECDH', namedCurve: 'P-256' };

    function b64(buf) { var b = new Uint8Array(buf), s = ''; for (var i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
    function unb64(str) { str = String(str).replace(/-/g, '+').replace(/_/g, '/'); while (str.length % 4) str += '='; var s = atob(str), b = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; }
    function rnd(n) { var b = new Uint8Array(n); C.getRandomValues(b); return b; }
    function aad(parts) { return ENC.encode(parts.map(function (p) { return String(p == null ? '' : p); }).join('\u0001')); }

    /* ---------- IndexedDB key store ---------- */
    var DBN = 'lr-e2ee', ST = 'k', dbp = null;
    function idb() {
        if (dbp) return dbp;
        dbp = new Promise(function (ok, no) {
            if (!root.indexedDB) return no(new Error('no-idb'));
            var r = root.indexedDB.open(DBN, 1);
            r.onupgradeneeded = function () { r.result.createObjectStore(ST); };
            r.onsuccess = function () { ok(r.result); };
            r.onerror = function () { no(r.error); };
        });
        return dbp;
    }
    function kv(mode, fn) { return idb().then(function (db) { return new Promise(function (ok, no) { var t = db.transaction(ST, mode), s = t.objectStore(ST), out = fn(s); t.oncomplete = function () { ok(out && typeof out === 'object' && 'readyState' in out ? out.result : undefined); }; t.onerror = function () { no(t.error); }; }); }); }
    function get(k) { return kv('readonly', function (s) { return s.get(k); }); }
    function put(k, v) { return kv('readwrite', function (s) { s.put(v, k); }); }
    function del(k) { return kv('readwrite', function (s) { s.delete(k); }); }

    /* ---------- identity ---------- */
    var ME = null; /* { uid, priv: CryptoKey, pub: CryptoKey, jwk: {x,y}, fp } */
    function pubOf(jwk) { return S.importKey('jwk', { kty: 'EC', crv: 'P-256', x: jwk.x, y: jwk.y, ext: true }, ECDH, true, []); }
    function validJwk(j) { return j && typeof j.x === 'string' && typeof j.y === 'string' && j.x.length >= 42 && j.x.length <= 44 && j.y.length >= 42 && j.y.length <= 44; }
    function fpOf(jwk) { return S.digest('SHA-256', ENC.encode('lr-fp|' + jwk.x + '|' + jwk.y)).then(function (h) { return b64(h).slice(0, 16); }); }

    /* load this account's key pair, or make one. The private key is kept extractable only so the user can
       make a passphrase-encrypted backup; it is never written anywhere in clear. */
    function identity(uid) {
        if (!S) return Promise.reject(new Error('no-webcrypto'));
        if (ME && ME.uid === uid) return Promise.resolve(ME);
        return get('id:' + uid).then(function (rec) {
            if (rec && rec.priv && rec.jwk) return rec;
            return S.generateKey(ECDH, true, ['deriveBits']).then(function (kp) {
                return S.exportKey('jwk', kp.publicKey).then(function (j) {
                    var r = { priv: kp.privateKey, jwk: { x: j.x, y: j.y }, t: Date.now() };
                    return put('id:' + uid, r).then(function () { r.fresh = true; return r; });
                });
            });
        }).then(function (rec) {
            return fpOf(rec.jwk).then(function (fp) { ME = { uid: uid, priv: rec.priv, jwk: rec.jwk, fp: fp, fresh: !!rec.fresh }; return ME; });
        });
    }
    /* what to publish at club/keys/{uid} */
    function publicRecord() { if (!ME) throw new Error('no-identity'); return { v: VER, x: ME.jwk.x, y: ME.jwk.y, fp: ME.fp, t: Date.now() }; }

    /* ---------- pairwise keys ---------- */
    var pairCache = {};
    function pairKey(peerUid, peerJwk, chatId) {
        if (!ME) return Promise.reject(new Error('no-identity'));
        if (!validJwk(peerJwk)) return Promise.reject(new Error('bad-peer-key'));
        var ck = chatId + '|' + peerUid + '|' + peerJwk.x + peerJwk.y;
        if (pairCache[ck]) return pairCache[ck];
        var p = pubOf(peerJwk).then(function (pk) {
            return S.deriveBits({ name: 'ECDH', public: pk }, ME.priv, 256);
        }).then(function (bits) {
            return S.importKey('raw', bits, 'HKDF', false, ['deriveKey']);
        }).then(function (ikm) {
            return S.deriveKey({ name: 'HKDF', hash: 'SHA-256', salt: ENC.encode('lr-salt|' + chatId), info: ENC.encode('lr-dm-v' + VER) }, ikm, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
        });
        p.catch(function () { delete pairCache[ck]; });
        pairCache[ck] = p;
        return p;
    }

    /* ---------- seal / open ---------- */
    /* payload: any JSON value (text, reply info, attachments meta …). Returns {e:1,v,iv,c} for the database. */
    function seal(key, payload, ctx) {
        var iv = rnd(12);
        return S.encrypt({ name: 'AES-GCM', iv: iv, additionalData: aad([VER, ctx.chat, ctx.from, ctx.id]) }, key, ENC.encode(JSON.stringify(payload)))
            .then(function (ct) { return { e: 1, v: VER, iv: b64(iv), c: b64(ct) }; });
    }
    function open(key, box, ctx) {
        if (!box || box.e !== 1 || typeof box.iv !== 'string' || typeof box.c !== 'string') return Promise.reject(new Error('not-sealed'));
        if (box.c.length > 200000) return Promise.reject(new Error('too-big'));
        return S.decrypt({ name: 'AES-GCM', iv: unb64(box.iv), additionalData: aad([box.v, ctx.chat, ctx.from, ctx.id]) }, key, unb64(box.c))
            .then(function (pt) { return JSON.parse(DEC.decode(pt)); });
    }

    /* raw bytes (photos, video, files, voice) in chunks: only 1.33x on the wire instead of JSON-in-base64 */
    function sealBytes(key, bytes, ctx) {
        var iv = rnd(12);
        return S.encrypt({ name: 'AES-GCM', iv: iv, additionalData: aad([VER, ctx.chat, ctx.from, ctx.id]) }, key, bytes)
            .then(function (ct) { return { e: 1, v: VER, iv: b64(iv), c: b64(ct) }; });
    }
    function openBytes(key, box, ctx) {
        if (!box || box.e !== 1 || typeof box.iv !== 'string' || typeof box.c !== 'string') return Promise.reject(new Error('not-sealed'));
        return S.decrypt({ name: 'AES-GCM', iv: unb64(box.iv), additionalData: aad([box.v, ctx.chat, ctx.from, ctx.id]) }, key, unb64(box.c));
    }

    /* ---------- group sender keys ---------- */
    function newSenderKey() { return S.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']); }
    /* wrap my sender key for one member, using our pairwise key for this room */
    function wrapFor(senderKey, pk, ctx) {
        return S.exportKey('raw', senderKey).then(function (raw) { return seal(pk, { k: b64(raw) }, ctx); });
    }
    /* ext: true when a member may hand the key on (private voice rooms: any member can invite) */
    function unwrap(box, pk, ctx, ext) {
        return open(pk, box, ctx).then(function (o) {
            if (!o || typeof o.k !== 'string') throw new Error('bad-wrap');
            return S.importKey('raw', unb64(o.k), { name: 'AES-GCM' }, !!ext, ['encrypt', 'decrypt']);
        });
    }

    /* ---------- safety code ---------- */
    function safetyCode(a, b) {
        var ks = [a.x + a.y, b.x + b.y].sort();
        return S.digest('SHA-256', ENC.encode('lr-safety|' + ks[0] + '|' + ks[1])).then(function (h) {
            var d = new Uint8Array(h), out = '';
            for (var i = 0; i < 12; i++) { var n = ((d[i * 2] << 8) | d[i * 2 + 1]) % 100000; out += ('00000' + n).slice(-5) + (i % 4 === 3 ? '\n' : ' '); }
            return out.trim();
        });
    }

    /* ---------- trust on first use: remember each contact's key, report changes ---------- */
    function checkPeer(peerUid, jwk) {
        return fpOf(jwk).then(function (fp) {
            return get('peer:' + peerUid).then(function (old) {
                if (!old) return put('peer:' + peerUid, { fp: fp, t: Date.now() }).then(function () { return { fp: fp, state: 'new' }; });
                /* a changed key stays "changed" (across reloads) until the user checks it and accepts it */
                if (old.fp === fp) return { fp: fp, state: old.ch ? 'changed' : old.ok ? 'verified' : 'known', was: old.was };
                return put('peer:' + peerUid, { fp: fp, t: Date.now(), was: old.ch ? old.was : old.fp, ch: 1 }).then(function () { return { fp: fp, state: 'changed', was: old.fp }; });
            });
        });
    }
    function markVerified(peerUid) { return get('peer:' + peerUid).then(function (r) { if (r) { r.ok = true; delete r.ch; delete r.was; return put('peer:' + peerUid, r); } }); }

    /* ---------- passphrase backup (optional) ---------- */
    var KDF_IT = 600000;
    function passKey(pass, salt) {
        return S.importKey('raw', ENC.encode(pass), 'PBKDF2', false, ['deriveKey']).then(function (b) {
            return S.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: salt, iterations: KDF_IT }, b, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
        });
    }
    function backup(pass) {
        if (!ME) return Promise.reject(new Error('no-identity'));
        if (!pass || pass.length < 12 || new Set(pass).size < 6) return Promise.reject(new Error('weak-pass'));
        var salt = rnd(16), iv = rnd(12);
        return Promise.all([S.exportKey('jwk', ME.priv), passKey(pass, salt)]).then(function (r) {
            return S.encrypt({ name: 'AES-GCM', iv: iv, additionalData: ENC.encode('lr-backup|' + ME.uid) }, r[1], ENC.encode(JSON.stringify(r[0])));
        }).then(function (ct) { return { v: VER, it: KDF_IT, s: b64(salt), iv: b64(iv), c: b64(ct), fp: ME.fp, t: Date.now() }; });
    }
    function restore(uid, pass, blob) {
        return passKey(pass, unb64(blob.s)).then(function (k) {
            return S.decrypt({ name: 'AES-GCM', iv: unb64(blob.iv), additionalData: ENC.encode('lr-backup|' + uid) }, k, unb64(blob.c));
        }).then(function (pt) {
            var j = JSON.parse(DEC.decode(pt));
            return S.importKey('jwk', j, ECDH, true, ['deriveBits']).then(function (priv) {
                var rec = { priv: priv, jwk: { x: j.x, y: j.y }, t: Date.now() };
                return put('id:' + uid, rec).then(function () { ME = null; pairCache = {}; return identity(uid); });
            });
        }, function () { throw new Error('wrong-pass'); });
    }

    function forget(uid) { ME = null; pairCache = {}; return del('id:' + uid); }

    root.LRE2E = {
        ok: !!S, VER: VER,
        identity: identity, publicRecord: publicRecord, pairKey: pairKey, seal: seal, open: open, sealBytes: sealBytes, openBytes: openBytes,
        newSenderKey: newSenderKey, wrapFor: wrapFor, unwrap: unwrap,
        safetyCode: safetyCode, checkPeer: checkPeer, markVerified: markVerified,
        backup: backup, restore: restore, forget: forget, validJwk: validJwk,
        _b64: b64, _unb64: unb64, _store: { get: get, put: put, del: del }
    };
})(typeof window !== 'undefined' ? window : globalThis);
