// Tools as a list of huge words. Pointing at one spills its logos out beside it, and pointing at a logo says what I used it for.
{
  const list = document.getElementById('words');
  const small = matchMedia('(max-width: 900px)');

  // [name, cutout picture or icon, what I used it for]
  const GROUPS = [
    { name: 'Cloud', tools: [
      ['VPC', 'waypoints', 'Public and private subnets, routing and NAT.'],
      ['EC2', 'server', 'App servers that only accept traffic from the load balancer.'],
      ['ALB', 'split', 'Load balancing, with health checks deciding who gets traffic.'],
      ['Auto Scaling', 'scaling', 'Adds servers when average CPU passes 70%.'],
      ['S3', 'cylinder', 'Private, encrypted and versioned buckets. Also where Terraform keeps its state.'],
      ['RDS', 'database', 'PostgreSQL with encryption, private subnets and daily backups.'],
      ['IAM', 'key-round', 'Roles that carry only the access one job needs.'],
      ['EKS', 'layers', 'Managed Kubernetes, built with Terraform.'],
      ['Azure', 'azure.webp', 'The same security guardrails I wrote for AWS, compared side by side.'],
    ] },
    { name: 'DevOps', tools: [
      ['Terraform', 'terraform.webp', 'Builds the infrastructure in most of my projects, with separate state for development and production.'],
      ['Kubernetes', 'kubernetes.webp', 'On EKS, and on local clusters I can break for free.'],
      ['Docker', 'docker.webp', 'Small images that do not run as root.'],
      ['Linux', 'linux.webp', 'Under everything else here. Includes the Advanced Linux course at CDAC India.'],
      ['Python', 'python.webp', 'Automation, security tooling and the logic behind most of the lab projects.'],
      ['Bash', 'bash.webp', 'The glue in every pipeline.'],
      ['SQL', 'postgresql.webp', 'Mostly PostgreSQL.'],
    ] },
    { name: 'Pipelines', tools: [
      ['Git', 'git.webp', 'Every change starts here. With Argo CD, it also decides what runs.'],
      ['GitHub Actions', 'githubactions.webp', 'Plans on pull requests, applies on merge, and scheduled checks.'],
      ['Argo CD', 'argocd.webp', 'Keeps a cluster equal to what is in Git.'],
      ['Jenkins', 'jenkins.webp', 'A pipeline set up entirely from code, with a rollback.'],
    ] },
    { name: 'Observability', tools: [
      ['Prometheus', 'prometheus.webp', 'Measures what customers got, then decides if a release stays.'],
      ['Grafana', 'grafana.webp', 'Dashboards for the drills.'],
      ['CloudWatch', 'activity', 'Alarms on CPU, and logs from the database.'],
    ] },
    { name: 'Security', tools: [
      ['Burp Suite', 'burpsuite.webp', 'Web app testing at Secure Cyber Future, by hand and automated.'],
      ['OWASP Top 10', 'owasp', 'Found 12+ issues from this list in client web apps, including SQL injection, XSS and broken access control.'],
      ['Nuclei', 'radar', 'Vulnerability checks in the recon pipeline I built at DeepCytes Cyber Labs.'],
      ['Subfinder', 'search', 'Finds subdomains. First step of the recon pipeline at DeepCytes.'],
      ['Amass', 'network', 'Maps what a company exposes. Part of the recon pipeline at DeepCytes.'],
      ['Subjack', 'globe', 'Spots subdomains that someone else could take over.'],
    ] },
  ];

  // Each logo lands a little crooked. Fixed numbers, so the scatter always looks the same.
  const TILT = [-8, 6, -4, 9, -7, 5, -10, 7, -5], DROP = [-7, 9, -3, 6, -10, 4, 8, -6, 5];
  const art = (file) => (file.endsWith('.webp') ? `<img src="img/stickers/${file}" alt="">` : `<i>${icon(file, { size: 40 })}</i>`);

  list.innerHTML = GROUPS.map((g, n) => `<li class="word">
    <h3><button type="button" aria-expanded="false" aria-controls="spill-${n}">${g.name}<sup aria-label="${g.tools.length} tools">${g.tools.length}</sup></button></h3>
    <ul class="spill" id="spill-${n}">${g.tools.map(([name, file], i) => `<li style="--i:${i};--tilt:${TILT[i]}deg;--drop:${DROP[i]}"><button type="button" aria-pressed="false">${art(file)}<span>${name}</span></button></li>`).join('')}</ul></li>`).join('');

  const words = [...list.children].map((el, n) => ({ el, button: el.querySelector('h3 button'), spill: el.querySelector('.spill'), tools: GROUPS[n].tools }));
  const tell = document.createElement('div');
  tell.className = 'tell';
  tell.setAttribute('aria-live', 'polite');

  let open = null, told = null;
  const hush = () => {
    told?.setAttribute('aria-pressed', 'false');
    told = null;
    tell.remove();
  };
  const show = (word) => {
    if (word === open) return;
    hush();
    open = word;
    for (const w of words) {
      w.el.classList.toggle('open', w === word);
      w.button.setAttribute('aria-expanded', w === word);
      w.spill.inert = w !== word;
    }
  };
  const say = (word, b) => {
    if (told === b) return;
    hush();
    told = b;
    b.setAttribute('aria-pressed', 'true');
    const [name, , note] = word.tools[[...word.spill.children].indexOf(b.parentElement)];
    const used = PROJECTS.filter((p) => p.tools.includes(name));
    tell.innerHTML = `<p><b>${name}</b> ${note}</p>${used.length ? `<ul aria-label="Projects that use ${name}">${used.map((p) => `<li><button type="button" data-project="${p.id}">${p.name}</button></li>`).join('')}</ul>` : ''}`;
    word.el.append(tell);
    if (small.matches) { tell.style.cssText = ''; return; }
    // Hang the note under its logo, but keep it inside the page.
    const row = word.el.getBoundingClientRect(), box = b.getBoundingClientRect();
    const left = Math.max(0, Math.min(row.width - tell.offsetWidth, box.left + box.width / 2 - row.left - tell.offsetWidth / 2));
    tell.style.cssText = `left:${left}px;top:${word.spill.getBoundingClientRect().bottom - row.top + 10}px`;
  };

  for (const w of words) {
    w.button.addEventListener('click', (e) => {
      // With a mouse the word is already open from hovering. A tap or a key press opens it, and on phones closes it again.
      if (w === open && small.matches && e.detail) show(null);
      else show(w);
    });
    w.button.addEventListener('focus', () => { if (w.button.matches(':focus-visible')) show(w); });
    w.el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !small.matches) show(w); });
    w.el.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !small.matches) hush(); });
    for (const b of w.spill.querySelectorAll('button')) {
      b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') say(w, b); });
      b.addEventListener('focus', () => { if (b.matches(':focus-visible')) say(w, b); });
      b.addEventListener('click', () => { if (told === b && small.matches) hush(); else say(w, b); });
    }
  }
  list.addEventListener('keydown', (e) => { if (e.key === 'Escape') { told?.focus(); hush(); } });
  list.addEventListener('click', (e) => {
    const id = e.target.closest('[data-project]')?.dataset.project;
    if (id) window.openProject(id);
  });
  small.addEventListener('change', hush);

  // The first word opens by itself when the list comes into view, so nobody misses that there is more.
  show(null);
  words.forEach((w) => { w.spill.inert = true; });
  const seen = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return;
    seen.disconnect();
    if (!open) show(words[0]);
  }, { threshold: .3 });
  seen.observe(list);
}
