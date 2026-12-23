/* Crystal ball: a glowing ring with a stream of light particles swirling inside it.
   Used by the speaking test orb and by Suflyor. Plain canvas 2D, no libraries.
   const ball = CBall.make();  ball.draw(ctx, size, timeSec, energy0to1, [[r,g,b],[r,g,b],[r,g,b]]) */
(function () {
    'use strict';
    const TAU = Math.PI * 2;
    function make(opt) {
        opt = opt || {};
        const N = opt.n || ((navigator.hardwareConcurrency || 4) >= 6 ? 1800 : 1200);
        /* every particle: x, y (unit disk), previous x, y, age, life, colour mix */
        const P = new Float32Array(N * 7);
        let em = Math.random() * TAU, lastT = 0, live = 0;
        function spawn(i, t, ex, ey) {
            const o = i * 7, a = Math.random() * TAU, r = Math.pow(Math.random(), 1.6) * .22;
            const x = ex + Math.cos(a) * r, y = ey + Math.sin(a) * r;
            P[o] = x; P[o + 1] = y; P[o + 2] = x; P[o + 3] = y; P[o + 4] = 0; P[o + 5] = 1.6 + Math.random() * 2.6; P[o + 6] = Math.random();
        }
        /* a slowly changing swirling flow (curl of a sum of waves), so particles make wisps, not noise */
        function flow(x, y, t, out) {
            const k1 = 2.3, k2 = 3.7, k3 = 1.6;
            const dx = Math.cos(y * k1 + t * .55) * k1 * .5 + Math.cos((x + y) * k2 - t * .8) * k2 * .22 + Math.cos(x * k3 - y * k3 + t * .35) * -k3 * .35;
            const dy = -Math.cos(x * k1 - t * .45) * k1 * .5 - Math.cos((x + y) * k2 - t * .8) * k2 * .22 - Math.cos(x * k3 - y * k3 + t * .35) * k3 * .35;
            out[0] = dx; out[1] = dy;
        }
        const v = [0, 0];
        function step(t, dt, e) {
            /* the emitter drifts around inside the ball; the plume follows it */
            em += dt * (.32 + e * .9);
            const er = .32 + .14 * Math.sin(t * .37), ex = Math.cos(em) * er, ey = Math.sin(em * 1.31) * er * .9;
            const sp = .16 + e * .55, swirl = .35 + e * .9;
            const want = Math.round(N * (.55 + .45 * Math.min(1, e * 1.6)));
            if (live < want) live = Math.min(want, live + Math.ceil(N * dt * .9)); else if (live > want) live = Math.max(want, live - Math.ceil(N * dt * .3));
            for (let i = 0; i < N; i++) {
                const o = i * 7;
                if (P[o + 5] === 0) { if (i < live) spawn(i, t, ex, ey); else continue; }
                let x = P[o], y = P[o + 1];
                P[o + 2] = x; P[o + 3] = y;
                flow(x * 1.4, y * 1.4, t, v);
                x += (v[0] * sp + -y * swirl) * dt; y += (v[1] * sp + x * swirl) * dt;
                /* keep them inside: a soft push back from the glass */
                const r = Math.sqrt(x * x + y * y); if (r > .84) { const f = .84 / r; x *= f; y *= f; P[o + 4] = P[o + 5] + 1; }
                P[o] = x; P[o + 1] = y; P[o + 4] += dt;
                if (P[o + 4] > P[o + 5] || (i >= live && Math.random() < dt * 2)) { if (i < live) spawn(i, t, ex, ey); else P[o + 5] = 0; }
            }
        }
        function draw(g, S, t, e, col) {
            e = Math.max(0, Math.min(1, e || 0));
            const dt = lastT ? Math.min(.05, Math.max(0, t - lastT)) : .016; lastT = t;
            if (dt > 0) step(t, dt, e);
            const cx = S / 2, cy = S / 2, R = S * .4 * (1 + .03 * e);
            const c0 = col[0], c1 = col[1], c2 = col[2], rgb = (c, a) => 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a.toFixed(3) + ')';
            g.clearRect(0, 0, S, S);
            /* soft halo outside the ring */
            let gr = g.createRadialGradient(cx, cy, R * .82, cx, cy, S * .5);
            gr.addColorStop(0, rgb(c0, 0)); gr.addColorStop(.25, rgb(c0, .16 + .2 * e)); gr.addColorStop(1, rgb(c0, 0));
            g.fillStyle = gr; g.fillRect(0, 0, S, S);
            /* dark glass inside */
            gr = g.createRadialGradient(cx, cy - R * .2, R * .1, cx, cy, R);
            gr.addColorStop(0, rgb(c1, .07 + .06 * e)); gr.addColorStop(.85, 'rgba(8,4,20,.35)'); gr.addColorStop(1, rgb(c0, .22));
            g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill();
            /* particles: fine glowing grains, added together so dense places glow */
            g.globalCompositeOperation = 'lighter';
            const d = Math.max(1, S / 300), tint = [c1, c2, [255, 236, 255]];
            const B = [[], [], []];
            for (let i = 0; i < N; i++) {
                const o = i * 7; if (P[o + 5] === 0) continue;
                B[P[o + 6] < .45 ? 0 : P[o + 6] < .85 ? 1 : 2].push(o);
            }
            for (let k = 0; k < 3; k++) {
                if (!B[k].length) continue;
                /* a faint wide grain first (the glow), then the sharp grain */
                for (let pass = 0; pass < 2; pass++) {
                    const sz = pass ? d * (k === 2 ? 1 : 1.25) : d * 2.4;
                    g.fillStyle = rgb(tint[k], pass ? (k === 2 ? .8 : .62) * (.7 + .4 * e) : .1 + .08 * e);
                    g.beginPath();
                    for (let j = pass ? 0 : (k % 3); j < B[k].length; j += pass ? 1 : 3) {
                        const o = B[k][j];
                        const life = P[o + 4] / P[o + 5]; if (life > .96 || life < .02) continue;
                        const x = cx + P[o] * R, y = cy + P[o + 1] * R;
                        g.rect(x - sz / 2, y - sz / 2, sz, sz);
                        if (pass && k < 2 && life < .6) { const px = cx + P[o + 2] * R, py = cy + P[o + 3] * R; g.rect((x + px) / 2 - sz / 2, (y + py) / 2 - sz / 2, sz, sz); }
                    }
                    g.fill();
                }
            }
            /* the ring: a soft neon line that glows outwards */
            const pulse = .5 + .5 * Math.sin(t * 2.1);
            for (const [w, a] of [[.085, .05], [.055, .08], [.034, .14]]) { g.lineWidth = S * w * (1 + .3 * e); g.strokeStyle = rgb(c0, a * (1 + .8 * e)); g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke(); }
            g.lineWidth = S * (.016 + .008 * e); g.strokeStyle = rgb(c0, .85);
            g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke();
            g.lineWidth = S * (.03 + .01 * pulse * e); g.strokeStyle = rgb(c0, .12 + .1 * e);
            g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke();
            g.lineWidth = Math.max(1, S * .006); g.strokeStyle = 'rgba(255,236,255,' + (.7 + .3 * e).toFixed(3) + ')';
            g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke();
            /* fuzzy grains around the ring, as in a real glow */
            const a0 = t * (.5 + e * 1.2);
            g.fillStyle = rgb(c0, .35 + .3 * e); g.beginPath();
            for (let i = 0; i < 160; i++) { const a = i / 160 * TAU + Math.sin(i * 12.9898) * .02, w = Math.sin(i * 78.233 + t * 3) * .5 + .5, rr = R + (w - .5) * S * .028; g.rect(cx + Math.cos(a) * rr - d / 2, cy + Math.sin(a) * rr - d / 2, d, d); }
            g.fill();
            g.lineWidth = S * .012; g.strokeStyle = rgb(c2, .3 + .35 * e);
            g.beginPath(); g.arc(cx, cy, R, a0, a0 + 1.1); g.stroke();
            g.globalCompositeOperation = 'source-over';
        }
        return { draw };
    }
    window.CBall = { make };
})();
