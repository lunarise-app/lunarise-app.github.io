/* Parallel Universe, Airport stage: renderer, scene, lights and the main loop.
   Exposes window.PUAir.start(host, opts) and .stop(). Game logic (player, crowd, talk) plugs in through `S.tick`. */
import {
    WebGLRenderer, Scene, PerspectiveCamera, HemisphereLight, DirectionalLight, SRGBColorSpace, ACESFilmicToneMapping, PCFSoftShadowMap,
    PMREMGenerator, Color, Fog, Mesh, SphereGeometry, ShaderMaterial, BackSide, Vector3, Clock
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildAirport, buildTaxi, buildSuitcase } from './world.js';
import { makeLoader } from './people.js';

function sky() {
    return new Mesh(new SphereGeometry(400, 32, 16), new ShaderMaterial({
        side: BackSide, depthWrite: false, uniforms: {},
        vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: 'varying vec3 v;void main(){float h=max(v.y,0.);vec3 top=vec3(.23,.48,.86),hz=vec3(.78,.87,.95);vec3 c=mix(hz,top,pow(h,.55));c=mix(c,vec3(.62,.64,.66),smoothstep(0.,-.08,v.y));gl_FragColor=vec4(c,1.);}'
    }));
}

export function quality() {
    const q = +(new URLSearchParams(location.search).get('q') || localStorage.getItem('pu_q') || 0);
    if (q) return q;
    const lite = localStorage.getItem('lunarise_lite') === '1', mem = navigator.deviceMemory || 4, cores = navigator.hardwareConcurrency || 4;
    return lite || mem <= 2 || cores <= 4 ? 1 : (mem >= 8 && cores >= 8 ? 3 : 2);
}

export function createStage(host, opts) {
    opts = opts || {};
    const Q = opts.q || quality();
    const r = new WebGLRenderer({ antialias: Q > 1, powerPreference: 'high-performance' });
    /* never below 1: fewer pixels than the screen makes everything look blurred */
    r.setPixelRatio(Math.min(devicePixelRatio, Q >= 3 ? 2 : Q === 2 ? 1.5 : 1.25));
    r.outputColorSpace = SRGBColorSpace; r.toneMapping = ACESFilmicToneMapping; r.toneMappingExposure = .9;
    r.shadowMap.enabled = Q > 1; r.shadowMap.type = PCFSoftShadowMap;
    r.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none';
    host.appendChild(r.domElement);

    const sc = new Scene();
    const pm = new PMREMGenerator(r); sc.environment = pm.fromScene(new RoomEnvironment(), .03).texture; sc.environmentIntensity = .55;
    sc.add(sky());
    sc.fog = new Fog(0xc9d8e6, 90, 380);
    const hemi = new HemisphereLight(0xeaf2ff, 0x6f665a, .85); sc.add(hemi);
    const sun = new DirectionalLight(0xfff1dc, 2.6); sun.position.set(-40, 70, -30); sun.target.position.set(0, 0, 30);
    if (Q > 1) {
        sun.castShadow = true; const s = Q >= 3 ? 4096 : 2048; sun.shadow.mapSize.set(s, s); r.shadowMap.autoUpdate = false;
        const c = sun.shadow.camera; c.left = -60; c.right = 60; c.top = 70; c.bottom = -70; c.near = 10; c.far = 220; sun.shadow.bias = -.0004; sun.shadow.normalBias = .03;
    }
    sc.add(sun, sun.target);

    const cam = new PerspectiveCamera(55, 1, .1, 600);
    makeLoader(r, opts.base || '/');

    const W = buildAirport(Q); sc.add(W.group);
    const taxis = [];
    [[-30, -19.5], [-12, -19.5], [9, -19.5]].forEach(([x, z], i) => { const t = buildTaxi(); t.position.set(x, -.15, z); sc.add(t); taxis.push(t); });
    const bags = [];
    [[-14.2, 37.3, 0x2b4c7e], [-13.4, 41.9, 0xb33a3a], [17.6, 33, 0x333333]].forEach(([x, z, c]) => { const b = buildSuitcase(c); b.position.set(x, 0, z); b.rotation.y = .3; sc.add(b); bags.push(b); });

    const S = { r, sc, cam, W, Q, sun, taxis, tick: null, running: true, t: 0, far: Q === 1 ? 32 : Q === 2 ? 42 : 60 };
    const resize = () => { const w = host.clientWidth || innerWidth, h = host.clientHeight || innerHeight; r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
    resize(); S.resize = resize; addEventListener('resize', resize);

    /* the board clock follows the game clock */
    let lastMin = -1;
    const clock = new Clock();
    S.loop = () => {
        if (!S.running) return;
        const raw = clock.getDelta(), dt = Math.min(.05, raw); S.t += dt;
        /* adaptive quality: if frames are slow for a few seconds, render fewer pixels, then drop shadows */
        if (!S.noAdapt && !document.hidden) {
            S.fa = (S.fa || 0) + raw; S.fn = (S.fn || 0) + 1;
            if (S.fa > 3) {
                const ms = S.fa / S.fn * 1000; S.fa = S.fn = 0;
                if (ms > 38) {
                    /* shadows go first (they cost the most), then pixels, never below 1 per screen pixel */
                    const pr = r.getPixelRatio();
                    if (r.shadowMap.enabled) { r.shadowMap.enabled = false; sun.castShadow = false; sc.traverse(o => { if (o.material) o.material.needsUpdate = true; }); }
                    else if (pr > 1.01) { r.setPixelRatio(Math.max(1, pr * .8)); resize(); }
                    else if (S.far > 22) S.far -= 8;
                }
            }
        }
        if (S.tick) try { S.tick(dt); } catch (e) { if (!S.err) { S.err = 1; console.error(e); } }
        /* doors slide open when someone is near */
        const who = S.nearDoors ? S.nearDoors() : [];
        W.live.doors.forEach(d => {
            const near = who.some(p => Math.abs(p.x - d.x) < 2.5 && Math.abs(p.z - HALLZ) < 3.5);
            d.open += ((near ? 1 : 0) - d.open) * Math.min(1, dt * 5);
            d.a.position.x = d.x - 1 - d.open * 1.9; d.b.position.x = d.x + 1 + d.open * 1.9;
        });
        const m = Math.floor(S.gameMinutes ? S.gameMinutes() : 13 * 60 + 42);
        if (m !== lastMin) { lastMin = m; const hh = String(Math.floor(m / 60) % 24).padStart(2, '0'), mm = String(m % 60).padStart(2, '0'); const B = W.live.board; import_draw(B.g, hh + ':' + mm); B.tex.needsUpdate = true; }
        /* the sun's shadow map is redrawn every other frame: people move slowly, nobody sees the difference */
        if (r.shadowMap.enabled) r.shadowMap.needsUpdate = (S.fr = (S.fr || 0) + 1) % 2 === 0 || S.fr < 4;
        r.render(sc, cam);
        S.raf = requestAnimationFrame(S.loop);
    };
    S.stop = () => { S.running = false; cancelAnimationFrame(S.raf); removeEventListener('resize', resize); r.dispose(); r.domElement.remove(); };
    return S;
}
import { drawBoard, HALL } from './world.js';
const HALLZ = HALL.z0;
function import_draw(g, now) { drawBoard(g, 1600, 900, now); }

