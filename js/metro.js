// Tools as a train map. Five lines, one stop per tool, and a train that rides the real track between them.
{
  const byId = (id) => document.getElementById(id);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const map = byId('map'), board = byId('board'), live = byId('board-live');

  // Each stop: name, icon or logo file, where it sits on the wide map [x, y, label side], where it sits on the tall map [column, row], and what I used it for.
  // On the wide map x is a share of the width and y is in pixels.
  const LINES = [
    { id: 'cloud', name: 'Cloud', color: '#1f62e6', on: '#fff',
      wide: [[.06, 110], [.79, 110], [.935, 265], [.935, 300]], pill: [.06, 110], tall: [[0, -.8], [0, 8]], tallPill: [0, -.8],
      stops: [
        ['Azure', 'azure.svg', [.15, 110, 'above'], [0, 0], 'The same security guardrails I wrote for AWS, compared side by side.'],
        ['S3', 'cylinder', [.245, 110, 'above'], [0, 1], 'Private, encrypted and versioned buckets. Also where Terraform keeps its state.'],
        ['IAM', 'key-round', [.34, 110, 'above'], [0, 2], 'Roles that carry only the access one job needs.'],
        ['RDS', 'database', [.435, 110, 'above'], [0, 3], 'PostgreSQL with encryption, private subnets and daily backups.'],
        ['VPC', 'waypoints', [.53, 110, 'above'], [0, 4], 'Public and private subnets, routing and NAT.'],
        ['EC2', 'server', [.625, 110, 'above'], [0, 5], 'App servers that only accept traffic from the load balancer.'],
        ['EKS', 'layers', [.72, 110, 'above'], [0, 6], 'Managed Kubernetes, built with Terraform.'],
        ['ALB', 'split', [.862, 187, 'right'], [0, 7], 'Load balancing, with health checks deciding who gets traffic.'],
        ['Auto Scaling', 'scaling', [.935, 300, 'left'], [0, 8], 'Adds servers when average CPU passes 70%.'],
      ] },
    { id: 'devops', name: 'DevOps', color: '#6a3df2', on: '#fff',
      wide: [[.06, 250], [.72, 250]], pill: [.06, 250], tall: [[1, -.8], [1, 6]], tallPill: [1, -.8],
      stops: [
        ['Linux', 'linux.svg', [.15, 250, 'below'], [1, 0], 'Under everything else here. Includes the Advanced Linux course at CDAC India.'],
        ['Bash', 'bash.svg', [.245, 250, 'below'], [1, 1], 'The glue in every pipeline.'],
        ['Python', 'python.svg', [.34, 250, 'above'], [1, 2], 'Automation, security tooling and the logic behind most of the lab projects.'],
        ['SQL', 'postgresql.svg', [.435, 250, 'below'], [1, 3], 'Mostly PostgreSQL.'],
        ['Terraform', 'terraform.svg', [.53, 250, 'below'], [1, 4], 'Builds the infrastructure in most of my projects, with separate state for development and production.'],
        ['Docker', 'docker.svg', [.625, 250, 'below'], [1, 5], 'Small images that do not run as root.'],
        ['Kubernetes', 'kubernetes.svg', [.72, 250, 'right'], [1, 6], 'On EKS, and on local clusters I can break for free.'],
      ] },
    { id: 'pipelines', name: 'Pipelines', color: '#ff9130', on: '#17171c',
      wide: [[.268, 420], [.72, 420], [.72, 250]], pill: [.268, 420], tall: [[2, 2.42], [2, 6], [1, 6]], tallPill: [2, 2.42],
      stops: [
        ['Git', 'git.svg', [.345, 420, 'below'], [2, 3], 'Every change starts here. With Argo CD, it also decides what runs.'],
        ['GitHub Actions', 'githubactions.svg', [.455, 420, 'below'], [2, 4], 'Plans on pull requests, applies on merge, and scheduled checks.'],
        ['Jenkins', 'jenkins.svg', [.565, 420, 'below'], [2, 5], 'A pipeline set up entirely from code, with a rollback.'],
        ['Argo CD', 'argocd.svg', [.72, 350, 'right'], [2, 6], 'Keeps a cluster equal to what is in Git.'],
      ] },
    { id: 'observability', name: 'Observability', color: '#2fbf71', on: '#17171c',
      wide: [[.74, 570], [.935, 570], [.935, 300]], pill: [.74, 570], tall: [[3, 8.92], [3, 8.01], [2.99, 8], [0, 8]], tallPill: [2.75, 8.92],
      stops: [
        ['Grafana', 'grafana.svg', [.835, 570, 'below'], [3, 8], 'Dashboards for the drills.'],
        ['Prometheus', 'prometheus.svg', [.935, 495, 'left'], [2, 8], 'Measures what customers got, then decides if a release stays.'],
        ['CloudWatch', 'activity', [.935, 398, 'left'], [1, 8], 'Alarms on CPU, and logs from the database.'],
      ] },
    { id: 'security', name: 'Security', color: '#e0245e', on: '#fff',
      wide: [[.34, 250], [.15, 400], [.15, 570], [.637, 570]], pill: [.637, 570], tall: [[3, 1.28], [3, 7]], tallPill: [3, 1.28],
      stops: [
        ['Subfinder', 'search', [.15, 440, 'left'], [3, 2], 'Finds subdomains. First step of the recon pipeline at DeepCytes.'],
        ['Amass', 'network', [.21, 570, 'below'], [3, 3], 'Maps what a company exposes. Part of the recon pipeline at DeepCytes.'],
        ['Subjack', 'globe', [.295, 570, 'below'], [3, 4], 'Spots subdomains that someone else could take over.'],
        ['Nuclei', 'radar', [.38, 570, 'below'], [3, 5], 'Vulnerability checks in the recon pipeline I built at DeepCytes Cyber Labs.'],
        ['OWASP Top 10', 'owasp', [.472, 570, 'below'], [3, 6], 'Found 12+ issues from this list in client web apps, including SQL injection, XSS and broken access control.'],
        ['Burp Suite', 'burpsuite.svg', [.562, 570, 'below'], [3, 7], 'Web app testing at Secure Cyber Future, by hand and automated.'],
      ] },
  ];
  // Walkways between stops that belong together.
  const WALKS = [['RDS', 'SQL'], ['EKS', 'Kubernetes'], ['Python', 'Subfinder', 'tall']];
  const WIDE = 980, WIDE_HEIGHT = 640, TOP = 96;

  const art = (file, size) => (file.endsWith('.svg') ? `<img src="img/logos/${file}" alt="" draggable="false">` : icon(file, { size }));
  const stops = LINES.flatMap((line) => line.stops.map(([name, file, wide, tall, note], i) => ({ name, file, wide, tall, note, line, i })));
  const find = (name) => stops.find((s) => s.name === name);

  // ---- The map ----
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'tracks');
  svg.setAttribute('aria-hidden', 'true');
  map.append(svg);
  for (const l of LINES) {
    l.el = document.createElement('button');
    l.el.type = 'button';
    l.el.className = 'line-name';
    l.el.textContent = l.name;
    l.el.setAttribute('aria-pressed', 'false');
    l.el.style.cssText = `--c:${l.color};--on:${l.on}`;
    l.el.addEventListener('click', () => pickLine(l));
    map.append(l.el);
    for (const s of stops.filter((x) => x.line === l)) {
      s.el = document.createElement('button');
      s.el.type = 'button';
      s.el.className = 'stop';
      s.el.style.setProperty('--c', l.color);
      s.el.innerHTML = `<i>${art(s.file, 26)}</i><span>${s.name}</span>`;
      map.append(s.el);
    }
  }

  // The track is sampled into points a few pixels apart, so the train can find its way across lines.
  let nodes = [], W = 0, ROW = 86;
  const STEP = 5;
  const rounded = (pts, bend) => {
    let d = `M${pts[0]}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]];
      const near = (p) => { const n = Math.hypot(p[0] - b[0], p[1] - b[1]), r = Math.min(bend, n / 2); return [b[0] + (p[0] - b[0]) * r / n, b[1] + (p[1] - b[1]) * r / n]; };
      d += `L${near(a)}Q${b} ${near(c)}`;
    }
    return `${d}L${pts.at(-1)}`;
  };
  const layout = () => {
    W = map.clientWidth;
    const wide = W >= WIDE;
    ROW = W < 560 ? 86 : 98;
    const at = ([x, y]) => (wide ? [x * W, y] : [(x + .5) * W / 4, TOP + y * ROW]);
    map.classList.toggle('tall', !wide);
    map.style.height = `${wide ? WIDE_HEIGHT : TOP + ROW * 9.4}px`;
    for (const s of stops) {
      [s.x, s.y] = at(wide ? s.wide : s.tall);
      s.el.style.transform = `translate(${s.x}px, ${s.y}px)`;
      s.el.lastElementChild.className = wide ? s.wide[2] : 'below';
    }
    let html = '';
    for (const l of LINES) {
      const [x, y] = at(wide ? l.pill : l.tallPill);
      l.el.style.left = `${x}px`;
      l.el.style.top = `${y}px`;
      html += `<path class="track" data-line="${l.id}" style="--c:${l.color}" d="${rounded((wide ? l.wide : l.tall).map(at), wide ? 44 : 12)}"/>`;
    }
    for (const [a, b] of WALKS.filter((w) => !w[2] || !wide).map((w) => w.map(find))) html += `<path class="walk" d="M${a.x},${a.y}L${b.x},${b.y}"/><path class="walk in" data-walk d="M${a.x},${a.y}L${b.x},${b.y}"/>`;
    svg.innerHTML = `${html}<g id="train">${'<g class="car"><rect x="-15" y="-11" width="30" height="22" rx="7"/><path d="M-7 0H7"/></g>'.repeat(3)}</g>`;

    nodes = [];
    for (const path of svg.querySelectorAll('.track, [data-walk]')) {
      const n = Math.max(2, Math.round(path.getTotalLength() / STEP)), first = nodes.length;
      for (let i = 0; i <= n; i++) {
        const p = path.getPointAtLength(path.getTotalLength() * i / n), k = nodes.length;
        nodes.push({ x: p.x, y: p.y, path, to: i ? [k - 1] : [] });
        if (i) nodes[k - 1].to.push(k);
      }
      // Join this track to the ones already laid, wherever they touch.
      for (let a = first; a < nodes.length; a++) for (let b = 0; b < first; b++) {
        if (Math.abs(nodes[a].x - nodes[b].x) < 4 && Math.abs(nodes[a].y - nodes[b].y) < 4) { nodes[a].to.push(b); nodes[b].to.push(a); }
      }
    }
    for (const s of stops) s.node = nearest(s.x, s.y, s.line.id);
    dim();
  };
  const nearest = (x, y, line) => {
    let best = 0, far = Infinity;
    nodes.forEach((n, i) => {
      const d = (n.x - x) ** 2 + (n.y - y) ** 2;
      if (d < far && (!line || n.path.dataset.line === line)) { far = d; best = i; }
    });
    return best;
  };
  const route = (from, to) => {
    const back = new Map([[from, -1]]), queue = [from];
    for (let q = 0; q < queue.length && !back.has(to); q++) for (const n of nodes[queue[q]].to) if (!back.has(n)) { back.set(n, queue[q]); queue.push(n); }
    const path = [];
    for (let n = back.has(to) ? to : from; n !== -1; n = back.get(n)) path.unshift(n);
    return path;
  };

  // ---- The train ----
  // `trail` is where the front has been, newest first. The cars sit on it, so they bend with the track.
  const GAP = 33, LENGTH = GAP * 2 + 16;
  let trail = [], path = [], speed = 0, raf = 0, last = 0, arrived = null;
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const along = (d) => {
    for (let i = 1; i < trail.length; i++) {
      const s = dist(trail[i - 1], trail[i]);
      if (d <= s && s) return { x: trail[i - 1].x + (trail[i].x - trail[i - 1].x) * d / s, y: trail[i - 1].y + (trail[i].y - trail[i - 1].y) * d / s };
      d -= s;
    }
    return trail.at(-1);
  };
  const trim = () => {
    let d = 0;
    for (let i = 1; i < trail.length; i++) { d += dist(trail[i - 1], trail[i]); if (d > LENGTH) { trail.length = i + 1; return; } }
  };
  const draw = () => {
    svg.querySelectorAll('.car').forEach((car, i) => {
      const p = along(i * GAP), a = along(Math.max(0, i * GAP - 9)), b = along(i * GAP + 9);
      car.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${Math.atan2(a.y - b.y, a.x - b.x) * 180 / Math.PI})`);
    });
  };
  const park = (s) => {
    cancelAnimationFrame(raf);
    raf = speed = 0;
    path = [];
    // Stand on the track before this stop, or after it at the start of a line.
    const side = nodes[s.node - 1]?.path === nodes[s.node].path && nodes[s.node - 20]?.path === nodes[s.node].path ? -1 : 1;
    trail = Array.from({ length: 20 }, (_, i) => nodes[s.node + side * i]).filter((n) => n && n.path === nodes[s.node].path).map(({ x, y }) => ({ x, y }));
    draw();
  };
  const frame = (now) => {
    const dt = Math.min(.04, (now - last) / 1000);
    last = now;
    let left = 0, prev = trail[0];
    for (const n of path) { left += dist(prev, nodes[n]); prev = nodes[n]; }
    speed = Math.min(speed + 2600 * dt, 1050, Math.sqrt(2 * 2400 * left) + 20);
    let go = speed * dt;
    while (go > 0 && path.length) {
      const n = nodes[path[0]], d = dist(trail[0], n);
      if (d <= go) { trail.unshift({ x: n.x, y: n.y }); path.shift(); go -= d; } else {
        trail.unshift({ x: trail[0].x + (n.x - trail[0].x) * go / d, y: trail[0].y + (n.y - trail[0].y) * go / d });
        go = 0;
      }
    }
    trim();
    draw();
    if (path.length) { raf = requestAnimationFrame(frame); return; }
    raf = speed = 0;
    const done = arrived;
    arrived = null;
    done?.();
  };
  const ride = (node, done) => {
    if (still) { const s = stops.find((x) => x.node === node); if (s) park(s); done?.(); return; }
    arrived = done;
    path = route(nearest(trail[0].x, trail[0].y), node);
    // Going back the way it came: the rear of the train becomes the front.
    const next = nodes[path[Math.min(4, path.length - 1)]], tail = along(12);
    if (path.length > 1 && (next.x - trail[0].x) * (tail.x - trail[0].x) + (next.y - trail[0].y) * (tail.y - trail[0].y) > 0) {
      trail.reverse();
      speed = 0;
      path = route(nearest(trail[0].x, trail[0].y), node);
    }
    if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
  };

  // ---- The board ----
  let here, flips;
  const ABC = 'ABCDEFGHIKLMNOPRSTUVWXYZ';
  const show = (s, quiet) => {
    here = s;
    for (const o of stops) { o.el.setAttribute('aria-pressed', o === s); o.el.tabIndex = o === s ? 0 : -1; }
    const used = PROJECTS.filter((p) => p.tools.includes(s.name));
    board.style.cssText = `--c:${s.line.color};--on:${s.line.on}`;
    board.innerHTML = `<div class="sign">${art(s.file, 54)}</div>
      <div><span class="on-line">${s.line.name}</span><h3 aria-label="${s.name}"></h3><p class="note">${s.note}</p></div>
      <div class="used">${used.length ? `<p>See it in</p><ul>${used.map((p) => `<li><button type="button" data-project="${p.id}">${p.name}</button></li>`).join('')}</ul>` : ''}</div>`;
    if (!quiet) live.textContent = `${s.name}, ${s.line.name}. ${s.note}`;
    // The name flips into place letter by letter, like a station board.
    const h = board.querySelector('h3');
    clearInterval(flips);
    let t = still || quiet ? 99 : 0;
    const paint = () => {
      h.innerHTML = [...s.name].map((c, i) => (c === ' ' ? ' ' : t > i * .7 + 3 ? `<b>${c}</b>` : `<b class="flip">${ABC[Math.floor(Math.random() * ABC.length)].toLowerCase()}</b>`)).join('');
      if (t++ > s.name.length * .7 + 3) clearInterval(flips);
    };
    paint();
    if (t < 99) flips = setInterval(paint, 38);
  };
  board.addEventListener('click', (e) => {
    const id = e.target.closest('[data-project]')?.dataset.project;
    if (id) window.openProject(id);
  });

  // ---- Choosing where to go ----
  let lit = null, tour = 0;
  const rides = byId('rides');
  rides.innerHTML = PROJECTS.map((p) => `<li><button type="button" data-ride="${p.id}" aria-pressed="false">${p.name}</button></li>`).join('');
  const dim = () => {
    map.classList.toggle('some', !!lit);
    for (const s of stops) s.el.classList.toggle('out', !!lit && !lit.has(s));
    const lines = new Set(lit && [...lit].map((s) => s.line));
    for (const l of LINES) {
      l.el.classList.toggle('out', !!lit && !lines.has(l));
      svg.querySelector(`[data-line="${l.id}"]`).classList.toggle('out', !!lit && !lines.has(l));
    }
  };
  const light = (set, pressed) => {
    clearTimeout(tour);
    lit = set;
    for (const b of [...rides.querySelectorAll('button'), ...LINES.map((l) => l.el)]) b.setAttribute('aria-pressed', b === pressed);
    dim();
  };
  const go = (s, done, quiet) => { show(s, quiet); ride(s.node, done); };
  const pick = (s) => { light(lit?.has(s) ? lit : null, lit?.has(s) ? document.querySelector('.line-name[aria-pressed="true"], #rides [aria-pressed="true"]') : null); go(s); };
  const pickLine = (l) => {
    if (l.el.getAttribute('aria-pressed') === 'true') { light(null); return; }
    const own = stops.filter((s) => s.line === l);
    light(new Set(own), l.el);
    go(own[0]);
  };
  rides.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.getAttribute('aria-pressed') === 'true') { light(null); return; }
    const p = PROJECTS.find((x) => x.id === b.dataset.ride), left = p.tools.map(find).filter(Boolean), all = left.map((s) => s.name);
    light(new Set(left), b);
    live.textContent = `${p.name} uses ${all.join(', ')}.`;
    if (still) { go(left[0], null, true); return; }
    const next = () => { const s = left.shift(); go(s, () => { if (left.length) tour = setTimeout(next, 620); }, false); live.textContent = `${p.name} uses ${all.join(', ')}.`; };
    next();
  });

  // Click a stop, or drag the train along the track.
  let drag = null, moved = false;
  for (const s of stops) {
    s.el.addEventListener('click', () => { if (!moved) pick(s); moved = false; });
    s.el.addEventListener('pointerdown', (e) => { moved = false; if (s === here && !e.button && !still) { drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; } });
    s.el.addEventListener('keydown', (e) => {
      const same = stops.filter((o) => o.line === s.line), by = { ArrowRight: 1, ArrowLeft: -1 }[e.key], turn = { ArrowDown: 1, ArrowUp: -1 }[e.key];
      if (!by && !turn) return;
      e.preventDefault();
      const l = LINES[(LINES.indexOf(s.line) + (turn || 0) + LINES.length) % LINES.length];
      const to = by ? same[(s.i + by + same.length) % same.length] : stops.find((o) => o.line === l);
      pick(to);
      to.el.focus({ preventScroll: false });
    });
  }
  addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
    if (!moved) { moved = true; light(null); map.classList.add('riding'); }
    const r = map.getBoundingClientRect(), n = nearest(e.clientX - r.left, e.clientY - r.top);
    if (n === drag.node) return;
    drag.node = n;
    ride(n);
    const close = stops.reduce((a, b) => (dist(a, nodes[n]) < dist(b, nodes[n]) ? a : b));
    if (close !== here) show(close, true);
  });
  const drop = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    drag = null;
    map.classList.remove('riding');
    if (moved) { go(here); setTimeout(() => { moved = false; }); }
  };
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);

  layout();
  show(find('Linux'), true);
  park(here);
  let lastW = W;
  new ResizeObserver(() => {
    if (map.clientWidth === lastW) return;
    lastW = map.clientWidth;
    clearTimeout(tour);
    layout();
    park(here);
  }).observe(map);
  // The first time the map is seen, the train sets off, so it is clear that it moves.
  const seen = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    seen.disconnect();
    if (here.name === 'Linux' && !still) go(find('Terraform'), null, false);
  }, { threshold: .45 });
  seen.observe(map);
}
