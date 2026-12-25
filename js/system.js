// Tools as one live system. Code flows through the pipelines into the cloud, observability watches it and security tests it.
{
  const byId = (id) => document.getElementById(id);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const map = byId('map'), board = byId('board'), live = byId('board-live');

  // Two layouts. Wide positions are pixels on a drawing 1296 wide. Tall ones use thousandths of the width across, and pixels down.
  const WIDE = 980, FULL = 1296, HEIGHT = { wide: 668, tall: 1200 };

  // Zones: [x, y, width, height] in each layout, and what the group is for.
  // Tools: name, icon or logo file, [x, y] wide, [x, y] tall, what I used it for.
  const ZONES = [
    { id: 'devops', name: 'DevOps', color: '#d8cffd', wide: [0, 0, 214, 462], tall: [0, 0, 1000, 214], note: 'What I write. All of it goes into Git.', tools: [
      ['Python', 'python.svg', [180, 74], [125, 72], 'Automation, security tooling and the logic behind most of the lab projects.'],
      ['Bash', 'bash.svg', [180, 132], [375, 72], 'The glue in every pipeline.'],
      ['SQL', 'postgresql.svg', [180, 190], [625, 72], 'Mostly PostgreSQL.'],
      ['Docker', 'docker.svg', [180, 248], [875, 72], 'Small images that do not run as root.'],
      ['Kubernetes', 'kubernetes.svg', [180, 306], [125, 154], 'On EKS, and on local clusters I can break for free.'],
      ['Terraform', 'terraform.svg', [180, 364], [375, 154], 'Builds the infrastructure in most of my projects, with separate state for development and production.'],
      ['Linux', 'linux.svg', [180, 422], [625, 154], 'Under everything else here. Includes the Advanced Linux course at CDAC India.'],
    ] },
    { id: 'pipelines', name: 'Pipelines', color: '#ffdfb5', wide: [292, 0, 306, 462], tall: [0, 246, 1000, 214], note: 'What checks a change, then ships it.', tools: [
      ['Git', 'git.svg', [350, 248], [200, 318], 'Every change starts here. With Argo CD, it also decides what runs.'],
      ['GitHub Actions', 'githubactions.svg', [525, 190], [500, 318], 'Plans on pull requests, applies on merge, and scheduled checks.'],
      ['Argo CD', 'argocd.svg', [525, 295], [800, 318], 'Keeps a cluster equal to what is in Git.'],
      ['Jenkins', 'jenkins.svg', [525, 400], [200, 400], 'A pipeline set up entirely from code, with a rollback.'],
    ] },
    { id: 'cloud', name: 'Cloud', color: '#cbdffc', wide: [682, 0, 614, 462], tall: [0, 504, 1000, 298], note: 'Where it runs. Mostly AWS, with the same guardrails repeated on Azure.', tools: [
      ['S3', 'cylinder', [772, 84], [125, 660], 'Private, encrypted and versioned buckets. Also where Terraform keeps its state.'],
      ['Azure', 'azure.svg', [912, 84], [375, 660], 'The same security guardrails I wrote for AWS, compared side by side.'],
      ['VPC', 'waypoints', [772, 190], [125, 578], 'Public and private subnets, routing and NAT.'],
      ['ALB', 'split', [912, 190], [375, 578], 'Load balancing, with health checks deciding who gets traffic.'],
      ['Auto Scaling', 'scaling', [1052, 190], [625, 578], 'Adds servers when average CPU passes 70%.'],
      ['EC2', 'server', [1192, 190], [875, 578], 'App servers that only accept traffic from the load balancer.'],
      ['EKS', 'layers', [912, 295], [625, 660], 'Managed Kubernetes, built with Terraform.'],
      ['RDS', 'database', [1192, 295], [875, 660], 'PostgreSQL with encryption, private subnets and daily backups.'],
      ['IAM', 'key-round', [912, 400], [625, 742], 'Roles that carry only the access one job needs.'],
    ] },
    { id: 'observability', name: 'Observability', color: '#bfeccf', wide: [682, 512, 614, 156], tall: [0, 834, 1000, 132], note: 'What tells me whether it worked.', tools: [
      ['Grafana', 'grafana.svg', [772, 592], [200, 906], 'Dashboards for the drills.'],
      ['Prometheus', 'prometheus.svg', [912, 592], [500, 906], 'Measures what customers got, then decides if a release stays.'],
      ['CloudWatch', 'activity', [1052, 592], [800, 906], 'Alarms on CPU, and logs from the database.'],
    ] },
    { id: 'security', name: 'Security', color: '#ffd0da', wide: [0, 512, 598, 156], tall: [0, 986, 1000, 214], note: 'What I test with, from my VAPT and red team work.', tools: [
      ['Subfinder', 'search', [54, 592], [200, 1058], 'Finds subdomains. First step of the recon pipeline at DeepCytes.'],
      ['Amass', 'network', [150, 592], [500, 1058], 'Maps what a company exposes. Part of the recon pipeline at DeepCytes.'],
      ['Subjack', 'globe', [246, 592], [800, 1058], 'Spots subdomains that someone else could take over.'],
      ['Nuclei', 'radar', [342, 592], [200, 1140], 'Vulnerability checks in the recon pipeline I built at DeepCytes Cyber Labs.'],
      ['OWASP Top 10', 'owasp', [440, 592], [500, 1140], 'Found 12+ issues from this list in client web apps, including SQL injection, XSS and broken access control.'],
      ['Burp Suite', 'burpsuite.svg', [540, 592], [800, 1140], 'Web app testing at Secure Cyber Future, by hand and automated.'],
    ] },
  ];

  // Wires: from, to, which flows use it (a app, i infrastructure, s security), then the route in each layout.
  // A route reads: side to leave by, turns at x or y, side to arrive at. No route means the wire is not drawn in that layout.
  const WIRES = [
    ['Python', 'Git', 'a', 'r x252 l', 'r x250 y230 x22 l'], ['Bash', 'Git', 'i', 'r x252 l', 'r x500 y230 x22 l'], ['SQL', 'Git', 'a', 'r x252 l', 'r x750 y230 x22 l'],
    ['Docker', 'Git', 'a', 'r l', 'r x988 y230 x22 l'], ['Kubernetes', 'Git', 'a', 'r x252 l', 'r x250 y230 x22 l'], ['Terraform', 'Git', 'i', 'r x252 l', 'r x500 y230 x22 l'],
    ['Linux', 'Git', 'ai', 'r x252 l', 'r x750 y230 x22 l'],
    ['Git', 'GitHub Actions', 'ai', 'r x440 l', 'r l'], ['Git', 'Jenkins', 'a', 'r x440 l', 'b t'],
    ['GitHub Actions', 'Argo CD', 'a', 'b t', 'r l'], ['Argo CD', 'EKS', 'a', 'r l', 'b y482 x750 r'], ['Jenkins', 'EKS', 'a', 'r x660 l', 'r x350 y482 x750 r'],
    ['GitHub Actions', 'VPC', 'i', 'r l', 'b y482 x18 l'], ['GitHub Actions', 'S3', 'i', 'r x640 l', 'b y482 x18 l'], ['GitHub Actions', 'Azure', 'i', 'r x640 y45 t', 'b y482 x250 l'],
    ['VPC', 'ALB', 'i', 'r l', 'r l'], ['ALB', 'Auto Scaling', 'i', 'r l', 'r l'], ['Auto Scaling', 'EC2', 'i', 'r l', 'r l'], ['EC2', 'RDS', 'i', 'b t', 'b t'],
    ['IAM', 'EKS', 'a', 't b', 't b'], ['EKS', 'Prometheus', 'a', 'r x982 r', 'l x500 t'], ['Prometheus', 'Grafana', 'a', 'l r', 'l r'],
    ['EC2', 'CloudWatch', 'i', 'r x1268 r', 'r x985 r'], ['CloudWatch', 'Auto Scaling', 'i', 't b', null],
    ['Subfinder', 'Amass', 's', 'r l', 'r l'], ['Amass', 'Subjack', 's', 'r l', 'r l'], ['Subjack', 'Nuclei', 's', 'r l', 'b y1100 t'],
    ['Nuclei', 'OWASP Top 10', 's', 'r l', 'r l'], ['OWASP Top 10', 'Burp Suite', 's', 'r l', 'r l'], ['Burp Suite', 'ALB', 's', 'r x622 y243 b', 'r x966 y494 t'],
  ].map(([from, to, flows, wide, tall]) => ({ from, to, flows, wide, tall }));

  const art = (file) => (file.endsWith('.svg') ? `<img src="img/logos/${file}" alt="" draggable="false">` : icon(file, { size: 26 }));
  const tools = ZONES.flatMap((zone) => zone.tools.map(([name, file, wide, tall, note], i) => ({ name, file, wide, tall, note, zone, i })));
  const find = (name) => tools.find((t) => t.name === name);
  for (const w of WIRES) { w.from = find(w.from); w.to = find(w.to); }

  // ---- Drawing ----
  const NS = 'http://www.w3.org/2000/svg';
  for (const z of ZONES) {
    z.el = document.createElement('div');
    z.el.className = 'zone';
    z.el.style.setProperty('--c', z.color);
    z.el.innerHTML = `<button type="button" aria-pressed="false">${z.name}</button>`;
    z.button = z.el.firstElementChild;
    map.append(z.el);
  }
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'wires');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `<defs><marker id="tip" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z"/></marker></defs><g id="lines"></g><g id="dots"></g>`;
  map.append(svg);
  for (const w of WIRES) {
    w.path = document.createElementNS(NS, 'path');
    w.path.setAttribute('class', 'wire');
    w.path.setAttribute('marker-end', 'url(#tip)');
    svg.querySelector('#lines').append(w.path);
  }
  for (const t of tools) {
    t.el = document.createElement('button');
    t.el.type = 'button';
    t.el.className = 'node';
    t.el.style.setProperty('--c', t.zone.color);
    t.el.innerHTML = `<i>${art(t.file)}</i><span>${t.name}</span>`;
    t.el.setAttribute('aria-pressed', 'false');
    t.el.tabIndex = t === tools[0] ? 0 : -1;
    map.append(t.el);
  }

  const rounded = (pts) => {
    let d = `M${pts[0]}`;
    for (let i = 1; i < pts.length - 1; i++) {
      const [a, b, c] = [pts[i - 1], pts[i], pts[i + 1]];
      const near = (p) => { const n = Math.hypot(p[0] - b[0], p[1] - b[1]), r = Math.min(12, n / 2); return [b[0] + (p[0] - b[0]) * r / n, b[1] + (p[1] - b[1]) * r / n]; };
      d += `L${near(a)}Q${b} ${near(c)}`;
    }
    return `${d}L${pts.at(-1)}`;
  };
  let wide = true, W = 0;
  const layout = () => {
    W = map.clientWidth;
    wide = W >= WIDE;
    const kind = wide ? 'wide' : 'tall', sx = W / (wide ? FULL : 1000), half = wide || W > 560 ? 26 : 23;
    map.classList.toggle('tall', !wide);
    map.style.height = `${HEIGHT[kind]}px`;
    for (const z of ZONES) {
      const [x, y, w, h] = z[kind];
      Object.assign(z.el.style, { left: `${x * sx}px`, top: `${y}px`, width: `${w * sx}px`, height: `${h}px` });
    }
    for (const t of tools) {
      t.x = t[kind][0] * sx;
      t.y = t[kind][1];
      t.el.style.transform = `translate(${t.x}px, ${t.y}px)`;
      t.el.classList.toggle('aside', wide && t.zone.id === 'devops');
    }
    for (const w of WIRES) {
      w.on = !!w[kind];
      w.path.style.display = w.on ? '' : 'none';
      if (!w.on) continue;
      const steps = w[kind].split(' '), out = steps.shift(), into = steps.pop();
      const port = (t, side, gap) => [t.x + ({ l: -1, r: 1 }[side] || 0) * (half + gap), t.y + ({ t: -1, b: 1 }[side] || 0) * (half + gap)];
      const pts = [port(w.from, out, 0)], end = port(w.to, into, into === 'b' ? 24 : 2); // below its label, if it comes from underneath
      for (const s of steps) { const v = Number(s.slice(1)), p = pts.at(-1); pts.push(s[0] === 'x' ? [v * sx, p[1]] : [p[0], v]); }
      const p = pts.at(-1);
      pts.push('lr'.includes(into) ? [p[0], end[1]] : [end[0], p[1]], end);
      w.path.setAttribute('d', rounded(pts.filter((q, i) => !i || Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) > .5)));
      w.length = w.path.getTotalLength();
    }
  };

  // ---- What is lit ----
  // A tool lights everything before it and after it in the flows it belongs to.
  const pathOf = (tool) => {
    const lit = new Set([tool]), wires = new Set();
    const mine = new Set(WIRES.filter((w) => w.from === tool || w.to === tool).flatMap((w) => [...w.flows]));
    for (const flow of mine) for (const [near, far] of [['from', 'to'], ['to', 'from']]) {
      const seen = new Set([tool]), queue = [tool];
      while (queue.length) {
        const t = queue.pop();
        for (const w of WIRES) if (w[near] === t && w.flows.includes(flow)) {
          wires.add(w);
          lit.add(w[far]);
          if (!seen.has(w[far])) { seen.add(w[far]); queue.push(w[far]); }
        }
      }
    }
    return { lit, wires };
  };
  const setOf = (list) => { const lit = new Set(list); return { lit, wires: new Set(WIRES.filter((w) => lit.has(w.from) && lit.has(w.to))) }; };

  let now = null, pinned = null;
  const paint = (view) => {
    now = view;
    const { lit, wires } = view.set || {};
    map.classList.toggle('some', !!lit);
    for (const t of tools) { t.el.classList.toggle('lit', !!lit?.has(t)); t.el.classList.toggle('here', view.tool === t); t.el.setAttribute('aria-pressed', pinned?.tool === t); }
    for (const w of WIRES) w.path.classList.toggle('lit', !!wires?.has(w));
    for (const z of ZONES) { z.el.classList.toggle('lit', !!lit && z === view.zone); z.button.setAttribute('aria-pressed', pinned?.zone === z); }
    rides.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', pinned?.project?.id === b.dataset.ride));
    board.style.setProperty('--c', view.color || '#fff');
    board.innerHTML = `<div class="sign">${view.art}</div><div><span class="on-line">${view.tag}</span><h3>${view.title}</h3><p class="note">${view.note}</p></div><div class="used">${view.side || ''}</div>`;
    clearDots();
    if (view.set) for (let i = 0; i < 3; i++) setTimeout(() => { if (now === view) send(); }, i * 160);
  };
  const HOME = { tag: 'How they fit together', title: 'One system', note: 'Code goes through pipelines into the cloud. Observability watches it, and security tests it. This is how my tools connect, not one deployed system.',
    art: icon('waypoints', { size: 54 }), side: '<p>Pick any tool to trace its path.</p>' };
  const links = (list) => (list.length ? `<p>See it in</p><ul>${list.map((p) => `<li><button type="button" data-project="${p.id}">${p.name}</button></li>`).join('')}</ul>` : '');
  const toolView = (t) => ({ tool: t, set: pathOf(t), color: t.zone.color, tag: t.zone.name, title: t.name, note: t.note, art: art(t.file), side: links(PROJECTS.filter((p) => p.tools.includes(t.name))) });
  const zoneView = (z) => { const own = tools.filter((t) => t.zone === z); return { zone: z, set: setOf(own), color: z.color, tag: `${own.length} tools`, title: z.name, note: z.note, art: art(own[0].file) }; };
  const projectView = (p) => {
    // Every project lives in Git, so it is always part of the picture.
    const own = [...new Set([...p.tools, 'Git'])].map(find).filter(Boolean);
    return { project: p, set: setOf(own), color: KINDS[p.kind].color, tag: `${own.length} of these tools`, title: p.name, note: p.line, art: art(own[0].file), side: `<p>Want the details?</p><ul><li><button type="button" data-project="${p.id}">Open ${p.name}</button></li></ul>` };
  };
  const pin = (view) => {
    pinned = view;
    paint(view || HOME);
    live.textContent = view ? `${view.title}. ${view.note} Lit: ${[...view.set.lit].map((t) => t.name).join(', ')}.` : 'Showing the whole system.';
  };

  // ---- Traffic ----
  // A dot leaves the start of a flow and picks its way along the wires. Each tool it reaches gives a small bounce.
  const dots = svg.querySelector('#dots');
  let moving = [], raf = 0, last = 0, next = 0, visible = false;
  const clearDots = () => { moving = []; dots.innerHTML = ''; };
  const open = (w) => w.on && (!now?.set || now.set.wires.has(w));
  const send = () => {
    if (still || !visible || moving.length > 9) return;
    const usable = WIRES.filter(open);
    const starts = usable.filter((w) => !usable.some((o) => o.to === w.from));
    const from = (starts.length ? starts : usable)[Math.floor(Math.random() * (starts.length || usable.length))];
    if (!from) return;
    const flow = from.flows[Math.floor(Math.random() * from.flows.length)], el = document.createElementNS(NS, 'circle');
    el.setAttribute('r', 5.5);
    dots.append(el);
    moving.push({ el, wire: from, at: 0, flow, hops: 0 });
  };
  const arrive = (t) => t.el.firstElementChild.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }, { transform: 'scale(1)' }], { duration: 340, easing: 'ease-out' });
  const tick = (time) => {
    const dt = Math.min(.05, (time - last) / 1000);
    last = time;
    if (time > next) { send(); next = time + (now?.set ? 520 : 900); }
    for (const m of [...moving]) {
      m.at += dt * (wide ? 300 : 230);
      if (m.at >= m.wire.length) {
        arrive(m.wire.to);
        const ways = WIRES.filter((w) => w.from === m.wire.to && open(w) && w.flows.includes(m.flow));
        // The scaling loop could go round for ever, so a dot stops after a while.
        if (!ways.length || ++m.hops > 9) { m.el.remove(); moving.splice(moving.indexOf(m), 1); continue; }
        m.wire = ways[Math.floor(Math.random() * ways.length)];
        m.at = 0;
      }
      const p = m.wire.path.getPointAtLength(m.at);
      m.el.setAttribute('cx', p.x);
      m.el.setAttribute('cy', p.y);
    }
    raf = requestAnimationFrame(tick);
  };

  // ---- Controls ----
  const rides = byId('rides');
  rides.innerHTML = PROJECTS.map((p) => `<li><button type="button" data-ride="${p.id}" aria-pressed="false">${p.name}</button></li>`).join('');
  rides.addEventListener('click', (e) => {
    const id = e.target.closest('button')?.dataset.ride;
    if (id) pin(pinned?.project?.id === id ? null : projectView(PROJECTS.find((p) => p.id === id)));
  });
  for (const z of ZONES) z.button.addEventListener('click', () => pin(pinned?.zone === z ? null : zoneView(z)));
  let leaving = 0;
  for (const t of tools) {
    t.el.addEventListener('click', () => { tools.forEach((o) => { o.el.tabIndex = o === t ? 0 : -1; }); pin(pinned?.tool === t ? null : toolView(t)); });
    t.el.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse') return; clearTimeout(leaving); if (now?.tool !== t) paint(toolView(t)); });
    t.el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { clearTimeout(leaving); leaving = setTimeout(() => paint(pinned || HOME), 260); } });
    t.el.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (e.key === 'Escape') { pin(null); return; }
      if (!step) return;
      e.preventDefault();
      const to = tools[(tools.indexOf(t) + step + tools.length) % tools.length];
      tools.forEach((o) => { o.el.tabIndex = o === to ? 0 : -1; });
      to.el.focus();
      pin(toolView(to));
    });
  }
  // Moving from a tool up to the board keeps its links there to press.
  board.addEventListener('pointerenter', () => clearTimeout(leaving));
  board.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && now !== (pinned || HOME)) leaving = setTimeout(() => paint(pinned || HOME), 260); });
  board.addEventListener('click', (e) => {
    const id = e.target.closest('[data-project]')?.dataset.project;
    if (id) window.openProject(id);
  });

  layout();
  paint(HOME);
  new ResizeObserver(() => { if (map.clientWidth !== W) { clearDots(); layout(); } }).observe(map);
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    cancelAnimationFrame(raf);
    if (visible && !still) { last = performance.now(); raf = requestAnimationFrame(tick); }
  }).observe(map);
}
