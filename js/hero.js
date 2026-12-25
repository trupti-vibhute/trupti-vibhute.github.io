// The landing: a line about me that keeps changing, and tool logos that float, drop and then drift along the floor.
{
  const byId = (id) => document.getElementById(id);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let paused = false;

  // ---- The changing line ----
  // [words before the logo, logo, words after it]
  const LINES = [
    ['build', 'terraform', 'cloud infrastructure.'],
    ['run', 'kubernetes', 'Kubernetes clusters.'],
    ['test', 'burpsuite', 'web apps for holes.'],
    ['ship with', 'githubactions', 'GitHub Actions.'],
    ['automate with', 'python', 'Python.'],
    ['lead', 'aws', '300+ cloud students.'],
  ];
  const EVERY = 1000;
  const turn = byId('turn');
  const lines = LINES.map(([before, logo, after], i) => {
    const el = document.createElement('span');
    el.className = `turn-line${i ? '' : ' on'}`;
    el.innerHTML = `${before} <span class="keep"><img src="img/stickers/${logo}.webp" alt=""> ${after.split(' ')[0]}</span> ${after.split(' ').slice(1).join(' ')}`;
    turn.append(el);
    return el;
  });
  let line = 0, since = 0;
  const nextLine = () => {
    lines.forEach((l) => l.classList.remove('off'));
    lines[line].classList.replace('on', 'off');
    line = (line + 1) % lines.length;
    lines[line].classList.add('on');
  };

  // ---- The logos ----
  const NAMES = ['aws', 'docker', 'terraform', 'grafana', 'kubernetes', 'python', 'argocd', 'git', 'jenkins', 'azure', 'postgresql', 'githubactions', 'linux', 'prometheus', 'bash', 'burpsuite'];
  const stage = byId('stage'), sky = byId('sky');
  const N = NAMES.length;
  const logos = NAMES.map((name, i) => {
    const el = new Image();
    el.src = `img/stickers/${name}.webp`;
    el.alt = '';
    el.className = 'logo-cut';
    sky.append(el);
    return { el, i, x: 0, y: 0, a: 0, vy: 0, px: 0, py: 0, state: 'float', wait: 0, slot: i, w: 0, h: 0, lean: Math.sin(i * 7.3) * 0.16 };
  });

  let W = 0, H = 0, SIZE = 0, GAP = 0, LOOP = 0, FLOOR = 0, narrow = false;
  let orbit = -0.35, drift = 0, down = false;
  const mouse = { x: -999, y: -999 };

  const measure = () => {
    W = stage.clientWidth;
    H = stage.clientHeight;
    narrow = W < 760;
    SIZE = narrow ? 58 : Math.max(66, Math.min(112, W * 0.068, H * 0.125));
    GAP = Math.max(SIZE * 1.5, (W + SIZE * 2) / (N - 1));
    LOOP = GAP * N;
    FLOOR = H - (narrow ? 26 : 34);
    for (const l of logos) {
      const r = (l.el.naturalWidth || 1) / (l.el.naturalHeight || 1);
      l.w = r > 1 ? SIZE * Math.min(1.2, r) : SIZE * r;
      l.h = l.w / r;
      l.el.style.width = `${l.w}px`;
      l.el.style.height = `${l.h}px`;
    }
  };

  // Where a logo floats: around the words on a wide screen, above and below them on a phone.
  const home = (l, t) => {
    const bobX = Math.sin(t * 0.7 + l.i * 1.9) * 7, bobY = Math.cos(t * 0.9 + l.i * 2.3) * 9;
    if (narrow) {
      const row = Math.floor(l.i / 4), col = l.i % 4;
      const y = [0.155, 0.255, 0.755, 0.86][row];
      return [W * (0.14 + col * 0.24) + (row % 2 ? 14 : -10) + bobX * 0.6, H * y + Math.sin(l.i * 5) * 12 + bobY * 0.6];
    }
    const a = orbit + (l.i / N) * Math.PI * 2;
    const far = 1 + Math.sin(l.i * 4.7) * 0.035;
    return [W / 2 + Math.cos(a) * W * 0.425 * far + bobX, H * 0.525 + Math.sin(a) * H * 0.385 * far + bobY];
  };
  const slotX = (l) => (((l.slot * GAP + drift) % LOOP) + LOOP) % LOOP - GAP / 2;

  const put = (l) => { l.el.style.transform = `translate(${(l.x - l.w / 2).toFixed(1)}px, ${(l.y - l.h / 2).toFixed(1)}px) rotate(${l.a.toFixed(3)}rad)`; };

  const drop = () => {
    down = true;
    stage.classList.add('landed');
    // Each logo takes the place on the floor nearest to where it is now.
    const free = logos.map((_, s) => ({ s, x: slotX({ slot: s }) })).sort((p, q) => p.x - q.x);
    [...logos].sort((p, q) => p.x - q.x).forEach((l, k) => {
      l.slot = free[k].s;
      l.state = 'fall';
      l.wait = 0.04 + ((l.i * 7) % N) * 0.028;
      l.vy = -120;
      l.off = l.x - slotX(l);
    });
  };
  const lift = () => {
    down = false;
    stage.classList.remove('landed');
    logos.forEach((l) => { l.state = 'float'; });
  };

  const step = (l, t, dt) => {
    if (l.state === 'float') {
      const [hx, hy] = home(l, t);
      // Logos lean away from the pointer.
      const dx = hx - mouse.x, dy = hy - mouse.y, d = Math.hypot(dx, dy);
      const push = d < 170 && d > 0 ? (1 - d / 170) * 34 : 0;
      const k = 1 - Math.exp(-dt * 5);
      l.x += (hx + (dx / (d || 1)) * push - l.x) * k;
      l.y += (hy + (dy / (d || 1)) * push - l.y) * k;
      l.a += (l.lean + Math.sin(t * 0.6 + l.i) * 0.05 - l.a) * k;
      return;
    }
    const goal = slotX(l), ground = FLOOR - l.h / 2;
    if (l.state === 'fall') {
      if ((l.wait -= dt) > 0) return;
      l.vy += 3600 * dt;
      l.y += l.vy * dt;
      // The distance to its place on the moving floor shrinks to nothing.
      l.off *= Math.exp(-dt * 5);
      l.x = goal + l.off;
      l.a += (0 - l.a) * (1 - Math.exp(-dt * 6));
      if (l.y >= ground) {
        l.y = ground;
        l.vy *= -0.36;
        if (Math.abs(l.vy) < 130) {
          l.vy = 0;
          if (Math.abs(l.off) < 1) l.state = 'belt';
        }
      }
    } else {
      l.x = goal;
      l.y = ground;
      l.a = 0;
    }
  };

  let last = 0, clock = 0;
  const tick = (now) => {
    requestAnimationFrame(tick);
    const dt = Math.min(0.033, (now - last) / 1000 || 0);
    last = now;
    if (stage.getBoundingClientRect().bottom < 0) return;
    const want = scrollY > innerHeight * 0.05;
    if (want !== down) (want ? drop : lift)();
    if (paused && logos.every((l) => l.state === 'belt' || !down)) return;
    if (!paused) {
      clock += dt;
      orbit += dt * 0.035;
      drift -= dt * (narrow ? 38 : 58);
      if ((since += dt * 1000) > EVERY) { since = 0; nextLine(); }
    }
    for (const l of logos) { step(l, clock, dt); put(l); }
  };

  const begin = () => {
    measure();
    for (const l of logos) { [l.x, l.y] = home(l, 0); l.a = l.lean; put(l); }
    stage.classList.add('ready');
    if (!still) requestAnimationFrame(tick);
  };
  Promise.all(logos.map((l) => l.el.decode().catch(() => {}))).then(begin);
  addEventListener('resize', () => {
    measure();
    if (still) for (const l of logos) { [l.x, l.y] = home(l, 0); put(l); }
  });
  stage.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = stage.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
  });
  stage.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });

  const pause = byId('pause');
  const label = () => {
    pause.innerHTML = paused ? '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2l10 6-10 6z" fill="currentColor"/></svg>' : '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 2h4v12H3zM9 2h4v12H9z" fill="currentColor"/></svg>';
    pause.setAttribute('aria-label', paused ? 'Play the animation' : 'Pause the animation');
  };
  pause.addEventListener('click', () => { paused = !paused; label(); });
  if (still) pause.hidden = true;
  label();
}
