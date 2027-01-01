// Hero animation (grinding and EDM, drag to rotate), living background and mouse sparks.
(() => {
const still = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = v => Math.max(0, Math.min(1, v));

/* ---------- tiny 3D on SVG: y is up ---------- */
const stage = document.getElementById("stage"), tabs = [...document.querySelectorAll(".scenes button")];
const orbit = {turn: 0, tilt: 0};
const cam = {a: 0, b: 0, cy: 150};
const look = (a, b, cy) => { cam.a = a + orbit.turn; cam.b = Math.max(.15, Math.min(1.3, b + orbit.tilt)); cam.cy = cy; };
const rot = (x, y, z) => { const c = Math.cos(cam.a), s = Math.sin(cam.a), X = x*c + z*s, Z = z*c - x*s, d = Math.cos(cam.b), e = Math.sin(cam.b); return [X, y*d - Z*e, y*e + Z*d]; };
const P = (x, y, z) => { const r = rot(x, y, z); return [160 + r[0], cam.cy - r[1]]; };
const depth = q => rot(...q)[2];
const pts = v => v.map(q => P(...q).map(n => n.toFixed(1)).join(",")).join(" ");
const face = (v, n, c) => { const r = rot(...n); if (r[2] <= .001) return ""; const l = .55 + .5*Math.max(0, -.4*r[0] + .6*r[1] + .7*r[2]);
  const col = `rgb(${c.map(k => Math.min(255, Math.round(k*l)))})`; return `<polygon points="${pts(v)}" fill="${col}" stroke="${col}" stroke-width=".6" stroke-linejoin="round"/>`; };
const block = (a, b, c, d, e, f, col) => face([[a,d,e],[b,d,e],[b,d,f],[a,d,f]], [0,1,0], col) + face([[a,c,e],[b,c,e],[b,c,f],[a,c,f]], [0,-1,0], col)
  + face([[a,c,f],[b,c,f],[b,d,f],[a,d,f]], [0,0,1], col) + face([[a,c,e],[b,c,e],[b,d,e],[a,d,e]], [0,0,-1], col)
  + face([[b,c,e],[b,c,f],[b,d,f],[b,d,e]], [1,0,0], col) + face([[a,c,e],[a,c,f],[a,d,f],[a,d,e]], [-1,0,0], col);
// cylinder along an axis (0 = x, 1 = y, 2 = z), starting at p
const cyl = (ax, p, r, len, col, N = 28) => {
  const at = (i, t) => { const g = i*2*Math.PI/N, q = [...p]; q[ax] += t; q[(ax+1)%3] += Math.cos(g)*r; q[(ax+2)%3] += Math.sin(g)*r; return q; };
  let out = "";
  for (let i = 0; i < N; i++) { const g = (i+.5)*2*Math.PI/N, n = [0,0,0]; n[(ax+1)%3] = Math.cos(g); n[(ax+2)%3] = Math.sin(g); out += face([at(i,0), at(i+1,0), at(i+1,len), at(i,len)], n, col); }
  const u = [0,0,0]; u[ax] = 1;
  const ring = t => [...Array(N).keys()].map(i => at(i, t));
  return out + face(ring(len), u, col) + face(ring(0), u.map(v => -v), col);
};
const path = (v, w, c, x = "") => `<path d="M${v.map(q => P(...q).map(n => n.toFixed(1)).join(" ")).join("L")}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const label = t => `<text x="14" y="288" font-size="12.5" fill="#162231">${t}</text>`;
const STEEL = [188,196,206], DARK = [62,74,92], WHEEL = [206,140,92], HUB = [120,132,150], BRASS = [230,180,70], TABLE = [96,112,134];

// wheel with spinning marks on its front face; axis along z, centred at (x, y)
const wheel = (x, y, r, a) => {
  let s = cyl(2, [x,y,-14], r, 28, WHEEL) + cyl(2, [x,y,-18], r*.34, 36, HUB, 20);
  if (rot(0,0,1)[2] > 0) for (let i = 0; i < 6; i++) { const g = a + i*Math.PI/3;
    s += path([[x+Math.cos(g)*r*.46, y+Math.sin(g)*r*.46, 19], [x+Math.cos(g+.35)*r*.86, y+Math.sin(g+.35)*r*.86, 15]], 2.4, "#8a4f25"); }
  return s;
};
// hot chips thrown from (x, y, z) towards -x
const sparks = (x, y, z, t, n = 22, down = false) => { let s = "";
  for (let i = 0; i < n; i++) { const k = (t*2.6 + i*.618) % 1, v = 40 + (i*37) % 55, up = 8 + (i*23) % 40, side = ((i*53) % 31) - 15;
    const at = q => down ? [x + side*q*1.5, y - v*q*1.2 - 20*q*q, z + up*q*.7] : [x - v*q*1.6, y + up*q*1.4 - 34*q*q, z + side*q];
    s += path([at(k), at(Math.min(1, k+.09))], 2.4*(1-k) + .6, i%3 ? "#ff8a1a" : "#ffc233"); }
  return s; };
// MQL nozzle aimed at (x, y, z) with a fine oil mist
const nozzle = (x, y, z, t) => { const tip = [x+34, y+16, z];
  let s = path([[x+100, y+52, z], [x+62, y+40, z], tip], 7, "#3e4a5c") + path([[x+44, y+24, z], tip], 10, "#e6b446");
  for (let i = 0; i < 26; i++) { const k = (t*1.9 + i*.381) % 1, g = i*2.4, sp = 13*k;
    const q = [tip[0] + (x-tip[0])*k + Math.cos(g)*sp*.4, tip[1] + (y-tip[1])*k + Math.sin(g)*sp, z + Math.cos(g*1.7)*sp], [u,v] = P(...q);
    s += `<circle cx="${u.toFixed(1)}" cy="${v.toFixed(1)}" r="${(.8 + 2*k).toFixed(1)}" fill="#3aa0e0" opacity="${(.85 - .55*k).toFixed(2)}"/>`; }
  return s; };

const scenes = [
  // surface grinding with minimum quantity lubrication
  (p, t) => { look(-.42, .42, 178);
    const x = -70 + 140*(1 - Math.abs(2*((p*2) % 1) - 1)); // table reciprocates under the wheel
    let s = block(-140,140,-66,-46,-55,55,DARK) + block(x-84,x+84,-46,-30,-38,38,TABLE) + block(x-72,x+72,-30,0,-26,26,STEEL);
    s += path([[x-72,.5,26],[x+72,.5,26]], 1.5, "#fff");
    s += wheel(0, 54, 54, -t*9) + block(-9,9,54,118,-36,-18,DARK) + block(-34,34,112,128,-40,18,DARK);
    s += nozzle(6, 4, 8, t) + sparks(-4, 2, 6, t);
    return s + label("MQL surface grinding · oil mist at the contact zone"); },
  // cylindrical grinding
  (p, t) => { look(-.5, .36, 162);
    const z = -34 + 68*(1 - Math.abs(2*((p*2) % 1) - 1)); // wheel traverses along the work
    let work = cyl(0, [-128,0,0], 30, 26, DARK) + cyl(0, [-102,0,0], 24, 176, STEEL) + cyl(0, [74,0,0], 9, 24, HUB) + block(98,128,-14,14,-14,14,DARK);
    for (let i = 0; i < 3; i++) { const g = t*5 + i*2.094; if (depth([0,Math.cos(g),Math.sin(g)]) > 0) work += path([[-98,24*Math.cos(g),24*Math.sin(g)],[70,24*Math.cos(g),24*Math.sin(g)]], 1.2, "#7b8794"); }
    // wheel axis is parallel to the work axis, as on a cylindrical grinder
    const x = z*1.7, grind = cyl(0, [x-11,0,-74], 50, 22, WHEEL) + cyl(0, [x-15,0,-74], 17, 30, HUB, 20);
    const side = rot(1,0,0)[2] > 0 ? 15.5 : -15.5;
    let marks = ""; for (let i = 0; i < 6; i++) { const g = t*9 + i*Math.PI/3; marks += path([[x+side,Math.cos(g)*22,-74+Math.sin(g)*22],[x+side,Math.cos(g+.35)*43,-74+Math.sin(g+.35)*43]], 2.4, "#8a4f25"); }
    const parts = [[depth([x,0,-74]), grind + marks], [depth([0,0,0]), work]].sort((a,b) => a[0]-b[0]).map(q => q[1]).join("");
    return block(-140,140,-78,-62,-70,44,TABLE) + block(-128,-102,-62,-22,-16,16,TABLE) + block(100,126,-62,-14,-16,16,TABLE) + parts
      + sparks(x, -2, -24, t, 16, true) + label("Cylindrical grinding · traverse pass"); },
  // cylindrical wire electrical discharge turning
  (p, t) => { look(-.34, .34, 158);
    const c = clamp(p/.92), X = -50 + 120*c, on = c < 1;
    let s = block(-140,140,-96,-80,-40,40,DARK) + cyl(0, [-130,0,0], 38, 30, DARK) + cyl(0, [-100,0,0], 30, 50, STEEL);
    s += cyl(0, [-50,0,0], 17, X+50, [226,150,90]) + cyl(0, [X,0,0], 30, 80-X, STEEL);
    for (let i = 0; i < 3; i++) { const g = t*6 + i*2.094; if (depth([0,Math.cos(g),Math.sin(g)]) > 0) s += path([[-98,30*Math.cos(g),30*Math.sin(g)],[-54,30*Math.cos(g),30*Math.sin(g)]], 1.4, "#7b8794"); }
    const wx = X, wz = 20;
    s += block(wx-10,wx+26,66,90,wz-12,wz+12,TABLE) + block(wx-10,wx+26,-80,-58,wz-12,wz+12,TABLE) + cyl(2, [wx,62,wz-6], 11, 12, BRASS, 18) + cyl(2, [wx,-54,wz-6], 11, 12, BRASS, 18);
    s += path([[wx,66,wz],[wx,-58,wz]], 2.2, "#b8860b", `stroke-dasharray="8 3" stroke-dashoffset="${(-t*60).toFixed(1)}"`);
    if (on) for (let i = 0; i < 12; i++) { const g = i*2.1 + t*23, l = 4 + ((t*5 + i*.37) % 1)*16;
      s += path([[wx, Math.sin(g)*6, wz], [wx + Math.cos(g)*l, Math.sin(g)*6 + Math.sin(g*1.7)*l, wz + 5]], 1.6, i%2 ? "#2aa8ff" : "#ffb21a"); }
    return s + label(on ? "Wire electrical discharge turning (CWEDT)" : "Profile turned"); },
  // hot turning with MQL: the flame preheats the bar just ahead of the tool
  (p, t) => { look(-.45, .4, 150);
    const c = clamp(p/.92), X = 72 - 118*c, on = c < 1;
    let s = block(-140,140,-96,-80,-40,40,DARK) + block(-136,-108,-80,-30,-22,22,TABLE) + cyl(0, [-130,0,0], 42, 30, DARK);
    s += cyl(0, [-100,0,0], 32, X+100, STEEL) + cyl(0, [X,0,0], 25, 94-X, [226,150,90]);
    for (let i = 0; i < 3; i++) { const g = t*6 + i*2.094; if (depth([0,Math.cos(g),Math.sin(g)]) > 0) s += path([[-98,32*Math.cos(g),32*Math.sin(g)],[X-2,32*Math.cos(g),32*Math.sin(g)]], 1.3, "#7b8794"); }
    // heating torch above the uncut side
    const hx = X - 24;
    if (on) for (let i = 0; i < 14; i++) { const k = (t*3 + i*.618) % 1, [u,v] = P(hx + ((i*29)%17 - 8)*k, 62 - 30*k, ((i*41)%13 - 6)*k);
      s += `<circle cx="${u.toFixed(1)}" cy="${v.toFixed(1)}" r="${(4.5 - 3*k).toFixed(1)}" fill="${k < .4 ? "#ffc233" : "#ff5a1a"}" opacity="${(.9 - .6*k).toFixed(2)}"/>`; }
    s += cyl(1, [hx,62,0], 7, 24, BRASS, 14) + cyl(1, [hx,86,0], 11, 20, DARK, 14);
    // tool holder, insert, curling chip and oil mist
    s += block(X-9,X+9,-12,3,34,86,HUB) + block(X-6,X+6,-7,3,25,34,BRASS);
    if (on) { const chip = []; for (let i = 0; i <= 26; i++) { const g = i*.55 - t*14, r = 3 + i*.28; chip.push([X+6+i*1.3 + Math.cos(g)*r, -6 - i*i*.07 + Math.sin(g)*r, 31]); }
      s += path(chip, 2, "#3e6f9e") + nozzle(X, 4, 30, t); }
    return s + label(on ? "Hot turning with MQL · preheated workpiece" : "Turning pass complete"); },
  // near-dry EDM with a rotating tool electrode
  (p, t) => { look(-.5, .55, 168);
    const c = clamp(p/.9), on = c < 1, y = 10 - 9*c, a = t*8;
    let s = block(-120,120,-76,-58,-60,60,DARK) + block(-76,76,-58,0,-42,42,STEEL);
    const hole = []; for (let i = 0; i <= 28; i++) hole.push([18*Math.cos(i*Math.PI/14), .5, 18*Math.sin(i*Math.PI/14)]);
    s += `<polygon points="${pts(hole)}" fill="#3a2418" opacity="${(.35 + .65*c).toFixed(2)}"/>`;
    s += cyl(1, [0,y,0], 13, 66, BRASS, 20) + cyl(1, [0,y+66,0], 24, 22, HUB) + cyl(1, [0,y+88,0], 32, 30, TABLE);
    for (let i = 0; i < 3; i++) { const g = a + i*2.094; if (depth([Math.cos(g),0,Math.sin(g)]) > 0) s += path([[13*Math.cos(g),y+4,13*Math.sin(g)],[13*Math.cos(g+.7),y+62,13*Math.sin(g+.7)]], 1.6, "#8a6414"); }
    if (on) { for (let i = 0; i < 14; i++) { const g = i*2.3 + t*19, l = 5 + ((t*4 + i*.43) % 1)*22, h = 2 + ((i*37)%11);
        s += path([[14*Math.cos(g),2,14*Math.sin(g)], [(14+l)*Math.cos(g),2+h,(14+l)*Math.sin(g)]], 1.7, i%2 ? "#2aa8ff" : "#ffb21a"); }
      s += nozzle(14, 2, 8, t); }
    return s + label("Near-dry EDM · rotating tool electrode"); }
];

if (stage) {
  let scene = 0, t0 = performance.now(), drag = null, held = 0, seen = true;
  const pick = i => { scene = i; t0 = performance.now(); orbit.turn = orbit.tilt = held = 0; tabs.forEach((b,k) => b.setAttribute("aria-pressed", k === i)); };
  tabs.forEach((b,i) => b.onclick = () => pick(i));
  stage.addEventListener("pointerdown", e => { drag = [e.clientX, e.clientY]; stage.setPointerCapture(e.pointerId); });
  stage.addEventListener("pointermove", e => { if (!drag) return; orbit.turn -= (e.clientX - drag[0])*.02; orbit.tilt = Math.max(-.3, Math.min(.7, orbit.tilt + (e.clientY - drag[1])*.004)); drag = [e.clientX, e.clientY]; draw(performance.now()); });
  for (const n of ["pointerup","pointercancel","lostpointercapture"]) stage.addEventListener(n, () => { if (drag) { drag = null; held = performance.now(); } });
  const draw = now => { let e = now - t0;
    if (drag || (held && now - held < 5000)) { t0 = now - Math.min(e, 5000); e = now - t0; }
    if (e > 8000 && !still.matches) { pick((scene+1) % scenes.length); e = 0; }
    stage.innerHTML = scenes[scene](still.matches ? .6 : clamp(e/7000), still.matches ? 1 : now/1000); };
  new IntersectionObserver(es => seen = es[0].isIntersecting).observe(stage);
  pick(0);
  const loop = now => { if (seen && !still.matches) draw(now); requestAnimationFrame(loop); };
  draw(performance.now()); requestAnimationFrame(loop);
}

/* ---------- background: dot grid and slowly turning wheels; mouse: grinding sparks ---------- */
const layer = cls => { const c = document.createElement("canvas"); c.className = cls; c.setAttribute("aria-hidden", "true"); document.body.prepend(c); return [c, c.getContext("2d")]; };
const [bg, b] = layer("fx-bg"), [fg, f] = layer("fx-fg");
const GAP = 30; let W, H, dots = [], bits = [], mx = -999, my = -999;
const size = () => { const r = devicePixelRatio || 1; W = innerWidth; H = innerHeight;
  for (const [c,x] of [[bg,b],[fg,f]]) { c.width = W*r; c.height = H*r; x.setTransform(r,0,0,r,0,0); }
  dots = []; for (let y = GAP/2; y < H; y += GAP) for (let x = GAP/2; x < W; x += GAP) dots.push({x, y, ox: 0, oy: 0}); };
const ring = (x, y, r, a) => { b.save(); b.translate(x,y); b.rotate(a); b.strokeStyle = "rgba(29,78,121,.13)"; b.lineWidth = 2;
  for (const k of [1,.72,.24]) { b.beginPath(); b.arc(0,0,r*k,0,7); b.stroke(); }
  for (let i = 0; i < 36; i++) { b.rotate(Math.PI/18); b.beginPath(); b.moveTo(r*.86,0); b.lineTo(r,r*.07); b.stroke(); }
  for (let i = 0; i < 6; i++) { b.rotate(Math.PI/3); b.beginPath(); b.moveTo(r*.24,0); b.lineTo(r*.72,0); b.stroke(); }
  b.restore(); };
const frame = now => {
  const a = still.matches ? 0 : now/9000 + scrollY/500;
  b.clearRect(0,0,W,H);
  ring(W, H*.3, Math.min(230, W*.35), a); ring(0, H*.85, Math.min(170, W*.28), -a*1.4);
  for (const d of dots) { let tx = 0, ty = 0;
    if (!still.matches) { const dx = d.x-mx, dy = d.y-my, l = Math.hypot(dx,dy); if (l < 120 && l > 0) { const k = (120-l)*.35; tx = dx/l*k; ty = dy/l*k; } }
    d.ox += (tx-d.ox)*.12; d.oy += (ty-d.oy)*.12;
    b.fillStyle = Math.hypot(d.ox,d.oy) > 3 ? "rgba(240,122,26,.8)" : "rgba(29,78,121,.2)";
    b.beginPath(); b.arc(d.x+d.ox, d.y+d.oy, 1.5, 0, 7); b.fill(); }
  f.clearRect(0,0,W,H);
  bits = bits.filter(s => (s.life -= .035) > 0);
  for (const s of bits) { s.vy += .22; const x = s.x, y = s.y; s.x += s.vx; s.y += s.vy;
    f.strokeStyle = `rgba(255,${s.g},20,${s.life})`; f.lineWidth = 2*s.life; f.beginPath(); f.moveTo(x,y); f.lineTo(s.x,s.y); f.stroke(); }
  requestAnimationFrame(frame);
};
addEventListener("pointermove", e => { const speed = Math.hypot(e.clientX-mx, e.clientY-my); mx = e.clientX; my = e.clientY;
  if (still.matches || e.pointerType !== "mouse" || speed < 4) return;
  for (let i = 0; i < 3; i++) bits.push({x: mx, y: my, vx: (Math.random()-.5)*6, vy: -Math.random()*4, life: 1, g: 110 + Math.random()*110|0}); });
addEventListener("pointerdown", e => { if (still.matches) return;
  for (let i = 0; i < 26; i++) { const g = Math.random()*7, v = 2 + Math.random()*6; bits.push({x: e.clientX, y: e.clientY, vx: Math.cos(g)*v, vy: Math.sin(g)*v, life: 1, g: 110 + Math.random()*110|0}); } });
document.documentElement.addEventListener("mouseleave", () => { mx = my = -999; });
addEventListener("resize", size);
size(); requestAnimationFrame(frame);
})();
