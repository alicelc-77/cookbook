// A short tick in the hand. Android vibrates. An iPhone gives websites nothing for it, and since iOS 26.5 a click from a script
// on a switch is silent too. What still ticks is a real finger that starts on a switch of the system and passes its middle. So an
// invisible switch lies over the top of the home page, and when something should be felt it jumps to the other side of the finger.
// How that works was found out by haptick (github.com/jcruzfff/haptick), MIT License, Copyright (c) 2026 Jonathan Cruz: "Permission
// is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the
// "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge,
// publish, distribute, sublicense, and/or sell copies of the Software [...] THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND."
const hand = (() => {
  const shakes = typeof navigator.vibrate === "function", ios = !shakes && matchMedia("(any-pointer:coarse)").matches && ("switch" in HTMLInputElement.prototype || /iPhone/.test(navigator.userAgent));
  let box = null, now = null; const READY = 260, GAP = 2; // the system follows the finger from 0.2 s on, and one tick needs two moves
  const aside = (left) => { box.style.transform = `translateX(${left ? -1e4 : 1e4}px)`; };
  function next() {
    if (!now.want || performance.now() < now.from || now.moves < GAP) return false;
    now.want--; now.moves = 0; now.away = true; aside(!now.on); now.on = !now.on; return true;
  }
  if (ios) {
    box = document.createElement("input"); box.type = "checkbox"; box.setAttribute("switch", ""); box.id = "feel"; box.tabIndex = -1; box.setAttribute("aria-hidden", "true"); document.body.append(box);
    const end = () => { now = null; box.style.transform = ""; }; let at = null;
    box.addEventListener("pointerdown", (e) => { end(); now = { on: box.checked, from: performance.now() + READY, want: 0, moves: 9, away: false }; at = { x: e.clientX, y: e.clientY }; });
    addEventListener("pointermove", (e) => { if (!now) return; if (at && Math.hypot(e.clientX - at.x, e.clientY - at.y) > 10) at = null; now.moves++; if (!next() && !now.away && performance.now() >= now.from) { now.away = true; aside(now.on); } }, { capture: true, passive: true });
    for (const k of ["pointerup", "pointercancel"]) addEventListener(k, end, true);
    box.addEventListener("click", (e) => { // a tap is meant for what lies under the switch
      e.stopPropagation(); if (!at) return; const { x, y } = at; at = null; box.style.visibility = "hidden"; const to = document.elementFromPoint(x, y); box.style.visibility = ""; const on = to?.closest("input, a, button, label"); if (!on) return; if (on.matches("input, label")) (on.control || on).focus(); else on.click();
    });
  }
  return { box, tick(ms = 10, n = 1) { if (shakes) { try { navigator.vibrate(ms); } catch {} } else if (now) { now.want = Math.max(now.want, n); next(); } } };
})();

// Movement. A phone can ask for less of it, and then only what follows the finger moves. In Cook Book that can be overruled:
// the rules about it in the styles are then rewritten, because a page can't change the setting of the phone.
const motion = (() => {
  const asks = matchMedia("(prefers-reduced-motion:reduce)"), was = new Map(); let on = false;
  const each = (rules, fn) => { for (const r of rules) { if (r.media && /prefers-reduced-motion/.test(was.get(r) || r.media.mediaText)) fn(r); if (r.cssRules) each(r.cssRules, fn); } };
  return {
    get asked() { return asks.matches; }, get less() { return asks.matches && !on; },
    set(next) {
      if (next === on) return; on = next; if (!asks.matches) return;
      for (const s of document.styleSheets) { let rules = null; try { rules = s.cssRules; } catch {} if (rules) each(rules, (r) => { if (!was.has(r)) was.set(r, r.media.mediaText); r.media.mediaText = on ? was.get(r).replace(/\(prefers-reduced-motion:\s*reduce\)/g, "(max-width:0px)").replace(/\(prefers-reduced-motion:\s*no-preference\)/g, "(min-width:0px)") : was.get(r); }); }
    },
  };
})();

// The characters of the avatars, drawn here with their eyes on the page below them.
const SKIN = { purple: "#5C2FCD", violet: "#7D58D9", lime: "#BBFF00", orange: "#FF6200", green: "#589924", rose: "#835462", brown: "#762D00", black: "#1B1215" };
const EYES = { // of each shape: the two eyes, the pupils in them, and the frame
  tall: [[54.4, 35.1], 48.4, 7.6, 16.7, 5.6, 8.6, 5.6, [14.79, 16.2, 64.43, 61.17]], small: [[54.5, 35.4], 40.8, 8.5, 7.1, 5, 4.2, 2.6, [14.79, 16.2, 64.43, 61.17]],
  round: [[67.5, 37.5], 47.2, 13.5, 13.5, 8.8, 8.8, 4.2, [22.97, 19, 59.03, 58]], side: [[58.9, 32.1], 40, 12.1, 6.3, 4.4, 4.1, 2, [19, 19, 63, 58]],
};
function figure(name, aside = 0, below = 1) { // where they look: -1 to 1, to the right and down
  if (name === "rainbow") return STAR(aside, below);
  const [shape, colour] = name.split("-"), [xs, y, rx, ry, px, py, down] = EYES[shape];
  const skin = shape === "tall" || shape === "small" ? "M40.64 20.35c3.2-4.2 9.52-4.2 12.72 0l14.18 18.61c.42.54.76 1.14 1.02 1.77l9.03 21.58c2.04 4.88-1.12 10.35-6.36 11.03l-23.21 2.97c-.68.09-1.36.09-2.04 0l-23.21-2.97c-5.24-.68-8.4-6.15-6.36-11.03l9.03-21.58c.26-.63.6-1.23 1.02-1.77Z" : "M25 48a28 28 0 1 1 56 0a28 28 0 1 1-56 0Z";
  return `<path fill="${SKIN[colour]}" d="${skin}"/><g class="eyes" style="transform-origin:0 ${y}px">${xs.map((x) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff"/><ellipse cx="${x + aside * (rx - px)}" cy="${y + below * down}" rx="${px}" ry="${py}"/>`).join("")}</g>`;
}
const STAR = (aside, below) => `<defs><linearGradient id="rain" x1="45" y1="7" x2="60" y2="78" gradientUnits="userSpaceOnUse"><stop offset=".04" stop-color="#762D00"/><stop offset=".27" stop-color="#FF6200"/><stop offset=".43" stop-color="#BBFF00"/><stop offset=".57" stop-color="#589924"/><stop offset=".77" stop-color="#5C2FCD"/><stop offset=".9" stop-color="#835462"/></linearGradient></defs><g transform="translate(5.5 5.6) scale(.92)"><path fill="url(#rain)" d="M34.08 14.75c5.43-7.34 16.41-7.34 21.84 0l3.04 4.09a14 14 0 0 0 6.6 4.8l4.84 1.62c8.65 2.9 12.05 13.34 6.75 20.78l-2.96 4.15a14 14 0 0 0-2.52 7.77l-.05 5.1c-.08 9.13-8.97 15.58-17.68 12.84l-4.86-1.54a14 14 0 0 0-8.16 0l-4.86 1.54c-8.71 2.74-17.6-3.71-17.68-12.84l-.05-5.1a14 14 0 0 0-2.52-7.77l-2.96-4.15c-5.3-7.44-1.9-17.88 6.75-20.78l4.84-1.62a14 14 0 0 0 6.6-4.8Z"/>${[36, 54].map((x) => `<ellipse cx="${x}" cy="42" rx="7.3" ry="15.9" fill="#fff"/><ellipse cx="${x + aside * 2.1}" cy="${42 + below * 4}" rx="5.2" ry="11.3"/>`).join("")}</g>`;
// Two of them at one stove: they look at each other and give a high five. On black, so the black one is a little lighter here.
const highFive = (a, b) => {
  const one = (name, side) => {
    const mid = { tall: 47, small: 47, round: 53, side: 53, rainbow: 47 }[name.split("-")[0]], skin = name === "rainbow" ? "#7D58D9" : onBlack(SKIN[name.split("-")[1]]);
    return `<g transform="${side ? "translate(400 0) scale(-1 1)" : ""}"><g class="who1"><g class="arm"><path d="M128 176C158 164 176 132 184 92" fill="none" stroke="${skin}" stroke-width="21" stroke-linecap="round"/><g fill="none" stroke="${skin}" stroke-linecap="round" transform="translate(185 78) rotate(6)"><path stroke-width="25" d="M0 1V-5"/><path stroke-width="8.5" d="M-8-12L-12-29M-1-14L-1-35M7-12L9-31"/><path stroke-width="8.5" d="M-8 2L-22-8"/></g></g><g transform="translate(96 ${name === "rainbow" ? 74 : 76}) rotate(5) scale(2.15) translate(${-mid} -16)">${onBlack(figure(name, .95, -.2))}</g></g></g>`;
  };
  return `<svg class="five" viewBox="0 0 400 200" aria-hidden="true">${one(b, 1)}${one(a, 0)}<g class="spark" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"><path d="M200 27V9M172 32L161 17M228 32L239 17"/></g></svg>`;
};
const frameOf = (name) => (name === "rainbow" ? [14.79, 9, 64.43, 68] : EYES[name.split("-")[0]][7]);
const looking = (name, aside, below) => `<svg viewBox="${frameOf(name).join(" ")}">${figure(name, aside, below)}</svg>`, lookingDown = (name) => looking(name, 0, 1);
const onBlack = (svg) => svg.replaceAll(SKIN.black, "#4B3B41");

// What happens above the page while it is pulled down. The characters drip from the top edge like thick paint: they hang on a
// neck that gets thinner, snap off when the pull has caught, and drop onto the page. Everything is on springs, so it keeps
// moving when the finger doesn't. "full" is how far down the page is when they snap off, "moved" tells the page where to be.
const drips = (host, full, moved) => {
  const WIDE = 76, APART = 58, RANK = [2, 1, 0, 1, 2], LEAN = [7, 3, 0, -3, -7], cut = (x, a, b) => Math.min(b, Math.max(a, x)), n1 = (x) => x.toFixed(1);
  let all = [], d = 0, dv = 0, held = false, caught = false, since = 0, frame = 0, last = 0, over = null;
  function draw(p, i, now, dt) {
    const t = cut(d / full, 0, 1), grown = p.off ? 1 : .35 + .65 * cut(d / (full * .55), 0, 1), R = WIDE / 2;
    if (caught && !p.off && now - since > RANK[i] * 38) { p.off = now; p.stub = p.y * .5; p.sv = -260; p.v += 160; }
    if (!caught && p.off) { p.off = 0; p.v = -120; }
    const wait = p.off && now - p.off > 420 && !motion.less ? Math.abs(Math.sin((now - p.off) / 190 + i * 1.3)) * 6 : 0;
    const to = p.off ? d - p.tall / 2 + 7 - wait : -R * grown + t * (full * .6 + R) - RANK[i] * 5 * t, [k, c] = p.off ? [560, 19] : [460, 27];
    for (let s = 0; s < 4; s++) { p.v += ((to - p.y) * k - p.v * c) * dt / 4; p.y += p.v * dt / 4; p.sv += (-p.stub * 380 - p.sv * 15) * dt / 4; p.stub += p.sv * dt / 4; }
    const push = cut(p.v / 1500, -.2, .24), x = p.x, open = p.off ? (now - p.off < 110 ? .12 : 1) : cut((t - .3) / .4, .06, 1);
    p.body.setAttribute("transform", `translate(${n1(x)} ${n1(p.y)}) rotate(${p.off ? LEAN[i] : LEAN[i] * .4}) scale(${(grown * p.scale * (1 - push * .7)).toFixed(3)} ${(grown * p.scale * (1 + push)).toFixed(3)}) translate(${p.mid})`);
    p.eyes.style.transform = `scaleY(${open})`;
    if (p.off) { const h = Math.max(0, p.stub), a = 24 * cut(h / 22, 0, 1); p.neck.setAttribute("d", h > .5 ? `M${n1(x - a)} 0C${n1(x - a * .4)} 0 ${n1(x - 5)} ${n1(h * .5)} ${n1(x)} ${n1(h)}C${n1(x + 5)} ${n1(h * .5)} ${n1(x + a * .4)} 0 ${n1(x + a)} 0Z` : ""); return; }
    const end = p.y - R * .3 * grown, a = 34 - 12 * t, b = 3 + 19 * (1 - t) ** 1.2, w = p.arm * grown, m = end * .55; // the neck: wide at the edge, thin in the middle, and into the shoulders
    p.neck.setAttribute("d", end > 1 ? `M${n1(x - a)} 0C${n1(x - b)} 0 ${n1(x - b)} ${n1(m * .5)} ${n1(x - b)} ${n1(m)}C${n1(x - b)} ${n1(m + (end - m) * .6)} ${n1(x - w)} ${n1(m + (end - m) * .6)} ${n1(x - w)} ${n1(end)}L${n1(x + w)} ${n1(end)}C${n1(x + w)} ${n1(m + (end - m) * .6)} ${n1(x + b)} ${n1(m + (end - m) * .6)} ${n1(x + b)} ${n1(m)}C${n1(x + b)} ${n1(m * .5)} ${n1(x + b)} 0 ${n1(x + a)} 0Z` : "");
  }
  function go(now) {
    const dt = Math.min(.034, (now - last) / 1000 || .016); last = now;
    if (!held) { for (let s = 0; s < 4; s++) { dv += (-d * 300 - dv * 26) * dt / 4; d += dv * dt / 4; } if (Math.abs(d) < .4 && Math.abs(dv) < 8) { const f = over; api.stop(); return f?.(); } moved(d); }
    all.forEach((p, i) => draw(p, i, now, dt)); frame = requestAnimationFrame(go);
  }
  const api = {
    start(names) {
      api.stop(); held = true; const mid = innerWidth / 2;
      host.innerHTML = `<svg width="100%" height="340">${names.map((n) => `<path fill="${SKIN[n.split("-")[1]]}"/>`).join("")}${[0, 4, 1, 3, 2].map((i) => `<g data-i="${i}">${figure(names[i])}</g>`).join("")}</svg>`;
      const necks = host.querySelectorAll("svg>path"); all = names.map((n, i) => { const shape = n.split("-")[0], [bx, by, bw, bh] = EYES[shape][7], body = host.querySelector(`[data-i="${i}"]`), scale = WIDE / bw; return { x: mid + (i - 2) * APART, y: -30, v: 0, off: 0, stub: 0, sv: 0, scale, tall: bh * scale, mid: `${-(bx + bw / 2)} ${-(by + bh / 2)}`, arm: shape === "round" || shape === "side" ? 30 : 15, body, eyes: body.querySelector(".eyes"), neck: necks[i] }; });
      last = performance.now(); frame = requestAnimationFrame(go);
    },
    to(y, yes) { d = y; dv = 0; if (yes !== caught) { caught = yes; since = performance.now(); } },
    let(done) { held = false; caught = false; over = done; }, // back up, and everything with it
    stop() { cancelAnimationFrame(frame); all = []; d = dv = 0; held = caught = false; over = null; host.innerHTML = ""; },
  };
  return api;
};

// The same paint in the footer, past the end of a page. Its characters stay where they are, but their feet stick to the bottom
// edge of the screen: they lag behind, hang on a neck that gets thinner, and spring back up when it snaps.
const sticky = (host, full, moved) => {
  const cut = (x, a, b) => Math.min(b, Math.max(a, x)), n1 = (x) => x.toFixed(1); let all = [], d = 0, dv = 0, held = false, caught = false, since = 0, frame = 0, last = 0, over = null;
  function draw(p, i, now, dt) {
    const t = cut(d / full, 0, 1); if (caught && !p.off && now - since > i * 55) { p.off = now; p.stub = p.end * .5; p.sv = -260; p.v -= 420; } if (!caught && p.off && d < full * .5) p.off = 0;
    const to = p.off ? 0 : t * p.w * .42, [k, c] = p.off ? [330, 11] : [420, 30];
    for (let s = 0; s < 4; s++) { p.v += ((to - p.y) * k - p.v * c) * dt / 4; p.y += p.v * dt / 4; p.sv += (-p.stub * 380 - p.sv * 15) * dt / 4; p.stub += p.sv * dt / 4; }
    if (d < 2) p.y *= .6; const tall = cut((p.off ? 0 : t * .1) + Math.abs(p.v) / 3600, 0, .18);
    p.img.style.transform = `translateY(${n1(p.y)}px) scale(${(1 - tall * .6).toFixed(3)},${(1 + tall).toFixed(3)})`;
    const { x } = p, w = p.wide; let path = "";
    if (p.off) { const h = Math.max(0, p.stub), a = w * .8 * cut(h / 22, 0, 1); if (h > .5) path = `M${n1(x - a)} 0C${n1(x - a * .4)} 0 ${n1(x - 5)} ${n1(h * .5)} ${n1(x)} ${n1(h)}C${n1(x + 5)} ${n1(h * .5)} ${n1(x + a * .4)} 0 ${n1(x + a)} 0Z`; } else {
      const end = p.end = Math.min(d, d - p.under - p.y + (p.flat ? 12 : 21)), a = w * (1.15 - .25 * t), b = 3 + (w - 3) * (1 - t) ** 1.2, m = end * .5; // wide at the edge, thin in the middle, and into the feet
      if (end > 1) path = `M${n1(x - a)} 0C${n1(x - b)} 0 ${n1(x - b)} ${n1(m * .5)} ${n1(x - b)} ${n1(m)}C${n1(x - b)} ${n1(m + (end - m) * .6)} ${n1(x - w)} ${n1(m + (end - m) * .6)} ${n1(x - w)} ${n1(end)}L${n1(x + w)} ${n1(end)}C${n1(x + w)} ${n1(m + (end - m) * .6)} ${n1(x + b)} ${n1(m + (end - m) * .6)} ${n1(x + b)} ${n1(m)}C${n1(x + b)} ${n1(m * .5)} ${n1(x + b)} 0 ${n1(x + a)} 0Z`;
    }
    p.neck.setAttribute("d", path);
  }
  function go(now) {
    const dt = Math.min(.034, (now - last) / 1000 || .016); last = now;
    if (!held) { for (let s = 0; s < 4; s++) { dv += (-d * 300 - dv * 30) * dt / 4; d += dv * dt / 4; } if (d < .4 && Math.abs(dv) < 60) d = dv = 0; if (!d && all.every((p) => Math.abs(p.y) < .4 && Math.abs(p.v) < 12)) { const f = over; api.stop(); return f?.(); } d = Math.max(0, d); moved(d); }
    all.forEach((p, i) => draw(p, i, now, dt)); frame = requestAnimationFrame(go);
  }
  const api = {
    start(imgs, floor) { // floor: where the footer ends
      api.stop(); held = true; const box = imgs.map((img) => img.getBoundingClientRect());
      host.innerHTML = `<svg width="100%" height="340"><g transform="translate(0 340) scale(1 -1)">${imgs.map((img) => `<path fill="${SKIN[img.dataset.skin]}"/>`).join("")}</g></svg>`; const necks = host.querySelectorAll("path");
      all = imgs.map((img, i) => ({ img, x: box[i].left + box[i].width / 2, w: box[i].width, wide: box[i].width * (img.dataset.flat ? .34 : .23), flat: img.dataset.flat, under: box[i].bottom - floor, y: 0, v: 0, off: 0, stub: 0, sv: 0, end: 0, neck: necks[i] })); last = performance.now(); frame = requestAnimationFrame(go);
    },
    to(y, yes) { d = y; dv = 0; if (yes !== caught) { caught = yes; since = performance.now(); } },
    let(done) { held = false; over = done; },
    stop() { cancelAnimationFrame(frame); for (const p of all) p.img.style.transform = ""; all = []; d = dv = 0; held = caught = false; over = null; host.innerHTML = ""; },
  };
  return api;
};
