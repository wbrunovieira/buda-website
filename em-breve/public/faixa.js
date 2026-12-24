// The belt is a string under tension. The letters land on it and ride it,
// and the visitor can pull it.
(async () => {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = document.documentElement;
  if (still) return root.classList.remove("js");

  const $ = (s) => document.querySelector(s);
  const tie = $(".tie"), art = $(".belt"), canvas = $("canvas"), grip = $(".grip");
  const ctx = canvas.getContext("2d");
  const load = async (src) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    return img;
  };
  let cloth, endL, endR, knot;
  try {
    [cloth, endL, endR, knot] = await Promise.all(
      ["faixa-reta", "rodape-ponta-e", "rodape-ponta-d", "no-faixa"].map((n) => load(`${n}.webp`)),
    );
    await document.fonts.ready;
  } catch {
    return root.classList.remove("js");
  }

  const N = 121, STEP = 1 / 240;
  const y = new Float32Array(N), v = new Float32Array(N);
  const tails = [{ a: 0, w: 0, side: 1 }, { a: 0, w: 0, side: -1 }];
  const letters = [...document.querySelectorAll(".name span")].map((el) => ({ el, y: 0, v: 0, landed: false }));
  let W, H, s, dpr, baseline, limit, strip, half;

  const measure = () => {
    for (const l of letters) l.el.style.transform = "none";
    const box = tie.getBoundingClientRect(), belt = art.getBoundingClientRect();
    W = box.width;
    s = belt.width / 1200;
    limit = Math.min(110, W * 0.1);
    const above = 100 * s + limit;
    H = above + 190 * s + limit;
    baseline = above;
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    const line = belt.top - box.top + 60 * s;
    canvas.style.cssText = `top:${line - above}px;height:${H}px`;
    grip.style.cssText = `top:${line - 45 * s - 14}px;height:${90 * s + 28}px`;
    $(".hint").style.top = `${line + 45 * s + 10}px`;
    // The straight belt, drawn once at screen size and then cut in columns.
    strip = document.createElement("canvas");
    half = Math.round(640 * s * dpr);
    strip.width = half * 2;
    strip.height = Math.ceil(110 * s * dpr);
    const c = strip.getContext("2d");
    c.drawImage(cloth, 0, 0, half, strip.height);
    c.drawImage(cloth, half, 0, half, strip.height);
    const top = Math.min(...letters.map((l) => l.el.getBoundingClientRect().top));
    const rows = [...new Set(letters.map((l) => Math.round(l.el.getBoundingClientRect().top)))].sort((a, b) => b - a);
    letters.forEach((l, i) => {
      const r = l.el.getBoundingClientRect();
      l.x = r.left - box.left + r.width / 2;
      l.width = r.width;
      l.above = -(r.bottom + scrollY + 40);
      if (!l.landed) l.y = l.above;
      l.at = 1.25 + (rows.indexOf(Math.round(r.top)) * 2 + (rows.length > 1 ? i % 2 : i)) * 0.13;
    });
  };

  const at = (x) => {
    const f = Math.max(0, Math.min(N - 1.001, (x / W) * (N - 1))), i = f | 0;
    return y[i] + (y[i + 1] - y[i]) * (f - i);
  };
  const hit = (x, width, speed) => {
    for (let i = 1; i < N - 1; i++) {
      const d = ((i / (N - 1)) * W - x) / (width * 0.5);
      v[i] += speed * Math.exp(-d * d);
    }
  };

  let pull = null, time = 0, tied = false;
  const step = () => {
    time += STEP;
    const k = (1.5 * (N - 1)) ** 2, mid = (N - 1) / 2, before = v[mid];
    for (let i = 1; i < N - 1; i++) {
      const bend = y[i - 1] + y[i + 1] - 2 * y[i];
      const drag = v[i - 1] + v[i + 1] - 2 * v[i];
      v[i] += (k * bend - 30 * y[i] - 2.4 * v[i] + 14 * drag) * STEP;
    }
    for (let i = 1; i < N - 1; i++) y[i] = Math.max(-limit, Math.min(limit, y[i] + v[i] * STEP));
    if (pull) {
      const i = Math.max(4, Math.min(N - 5, Math.round((pull.x / W) * (N - 1))));
      const next = y[i] + (pull.y - y[i]) * 0.12;
      for (let j = i - 2; j <= i + 2; j++) { y[j] = next; v[j] = 0; }
    }
    const jolt = v[mid] - before;
    for (const t of tails) {
      t.w += (-70 * t.a - 4.5 * t.w) * STEP + t.side * jolt * 0.006;
      t.a = Math.max(-0.5, Math.min(0.5, t.a + t.w * STEP));
    }
    if (!tied && time > 1.05) { tied = true; hit(W / 2, 160 * s, 260 * s); }
    for (const l of letters) {
      if (l.landed) {
        l.v += (700 * (at(l.x) - l.y) - 24 * l.v) * STEP;
        l.y += l.v * STEP;
      } else if (time > l.at) {
        l.v += 5200 * STEP;
        l.y += l.v * STEP;
        if (l.y >= at(l.x)) {
          l.landed = true;
          hit(l.x, l.width, Math.min(l.v, 1500) * 0.42 * Math.min(1, s + 0.2));
          l.v *= 0.25;
        }
      }
    }
  };

  const out = (t) => 1 - (1 - Math.max(0, Math.min(1, t))) ** 4;
  const pop = (t) => {
    t = Math.max(0, Math.min(1, t)) - 1;
    return 1 + 2.4 * t * t * t + 1.4 * t * t;
  };
  const part = (img, w, h, scale, angle) => {
    if (scale <= 0) return;
    ctx.save();
    ctx.translate(W / 2, baseline + at(W / 2));
    ctx.rotate(angle + (at(W / 2 + 40 * s) - at(W / 2 - 40 * s)) / (80 * s) * 0.6);
    ctx.scale(scale * s, scale * s);
    ctx.drawImage(img, -150, -90, w, h);
    ctx.restore();
  };
  const draw = () => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const gap = Math.round((1 - out((time - 0.15) / 0.85)) * (W / 2 + 20) * dpr);
    const cx = Math.round(canvas.width / 2), cut = canvas.width < 1200 ? 1 : Math.round(2 * dpr);
    const top = (baseline - 45 * s) * dpr;
    for (let x = 0; x < canvas.width; x += cut) {
      const left = x < cx, from = left ? x - cx + half + gap : x - cx + half - gap;
      if (left ? from >= half : from < half) continue;
      const w = Math.min(cut, strip.width - from);
      if (from < 0 || w <= 0) continue;
      ctx.drawImage(strip, from, 0, w, strip.height, x, top + at((x + cut / 2) / dpr) * dpr, w, strip.height);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const p = pop((time - 0.95) / 0.5), q = pop((time - 1.05) / 0.5);
    if (time > 0.95) part(endL, 360, 260, p, tails[0].a + (1 - p) * 0.8);
    if (time > 1.05) part(endR, 360, 260, q, tails[1].a - (1 - q) * 0.8);
    if (time > 0.95) part(knot, 340, 340, p, 0);
    for (const l of letters) {
      const tilt = l.landed ? (at(l.x + l.width / 2) - at(l.x - l.width / 2)) / l.width : 0;
      l.el.style.transform = `translateY(${l.y.toFixed(2)}px) rotate(${(tilt * 0.7).toFixed(4)}rad)`;
    }
  };

  let last = 0, spare = 0, running = false;
  const moving = () => {
    if (pull || time < 2.4) return true;
    for (let i = 0; i < N; i++) if (Math.abs(y[i]) > 0.08 || Math.abs(v[i]) > 1.5) return true;
    return tails.some((t) => Math.abs(t.a) > 0.002 || Math.abs(t.w) > 0.02);
  };
  const frame = (now) => {
    spare += Math.min(0.05, (now - last) / 1000);
    last = now;
    while (spare >= STEP) { step(); spare -= STEP; }
    draw();
    running = moving();
    if (running) requestAnimationFrame(frame);
  };
  const wake = () => {
    if (running) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  };

  const place = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top - baseline };
  };
  grip.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    grip.setPointerCapture(e.pointerId);
    const p = place(e);
    pull = { x: p.x, y: at(p.x), from: p.y - at(p.x) };
    root.classList.add("pulled", "pulling");
    wake();
  });
  grip.addEventListener("pointermove", (e) => {
    if (!pull) return;
    const p = place(e), d = p.y - pull.from;
    pull.x = p.x;
    pull.y = limit * Math.tanh(d / limit);
  });
  const release = () => {
    pull = null;
    root.classList.remove("pulling");
  };
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) grip.addEventListener(type, release);
  // A mouse that only crosses the belt brushes it.
  let brush = null;
  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || pull) return (brush = null);
    const p = place(e), side = Math.sign(p.y - at(p.x));
    if (brush && side && brush.side && side !== brush.side) {
      hit(p.x, 90 * s, Math.max(-420, Math.min(420, (p.y - brush.y) * 9)));
      wake();
    }
    brush = { side, y: p.y };
  });

  let width = innerWidth, height = innerHeight;
  addEventListener("resize", () => {
    // Phone browser bars change only the height a little; layout uses svh.
    if (innerWidth === width && Math.abs(innerHeight - height) < 120) return;
    width = innerWidth;
    height = innerHeight;
    measure();
    draw();
    wake();
  });
  measure();
  draw();
  root.classList.add("ready");
  wake();
})();
