// The project list: pointing at a row shows its architecture diagram and tools beside it. Opening a row shows the details.
{
  const byId = (id) => document.getElementById(id);
  const list = byId('rows'), preview = byId('preview');
  const small = matchMedia('(max-width: 900px)');

  // Full-colour logos where there is one. AWS services share the AWS logo.
  const LOGOS = {
    Terraform: 'terraform', 'GitHub Actions': 'githubactions', 'Argo CD': 'argocd', Kubernetes: 'kubernetes', Docker: 'docker', Python: 'python',
    SQL: 'postgresql', Prometheus: 'prometheus', Grafana: 'grafana', Jenkins: 'jenkins', Azure: 'azure',
    VPC: 'aws', ALB: 'aws', 'Auto Scaling': 'aws', S3: 'aws', CloudWatch: 'aws', EKS: 'aws', IAM: 'aws', EC2: 'aws', RDS: 'aws',
  };
  const OTHER = { Slack: 'message-square', Kustomize: 'layers' };
  const tool = (t) => `<li>${LOGOS[t] ? `<img src="img/logos/${LOGOS[t]}.svg" alt="" width="20" height="20">` : icon(OTHER[t] || 'box', { size: 20 })}${t}</li>`;

  list.innerHTML = PROJECTS.map((p) => `<li><button type="button" class="row" data-project="${p.id}">
    <span class="r-name"><span class="ink">${p.name}</span></span>
    <span class="r-line"><span class="ink">${p.line}</span></span>
    <span class="r-code"><span class="ink">${p.repo ? 'GitHub' : 'Lab'}</span></span>
    <span class="r-go" aria-hidden="true">${icon('plus', { size: 16 })}</span></button></li>`).join('');
  const rows = [...list.querySelectorAll('.row')];

  let current;
  const show = (id) => {
    if (id === current) return;
    current = id;
    rows.forEach((r) => r.classList.toggle('on', r.dataset.project === id));
    const p = PROJECTS.find((x) => x.id === id);
    if (!p) return;
    preview.innerHTML = `<div class="shot">${drawDiagram(p)}</div><p class="made-with">Made with</p><ul class="tools">${p.tools.map(tool).join('')}</ul>
      <button type="button" class="btn small more" data-details="${id}">More about ${p.name}</button>`;
  };

  // Wide screens: the diagram sits in the empty space on the left. Small screens: it opens under the row.
  const place = () => {
    if (small.matches) {
      show(null);
      preview.hidden = true;
      rows.forEach((r) => r.setAttribute('aria-expanded', 'false'));
    } else {
      byId('beside').append(preview);
      preview.hidden = false;
      rows.forEach((r) => r.removeAttribute('aria-expanded'));
      current = undefined;
      show(PROJECTS[0].id);
    }
  };
  list.addEventListener('pointerover', (e) => {
    const r = e.target.closest('.row');
    if (r && !small.matches && e.pointerType !== 'touch') show(r.dataset.project);
  });
  list.addEventListener('focusin', (e) => {
    const r = e.target.closest('.row');
    if (r && !small.matches) show(r.dataset.project);
  });
  list.addEventListener('click', (e) => {
    const r = e.target.closest('.row');
    if (!r) return;
    const id = r.dataset.project;
    if (!small.matches) {
      // On a tablet the first tap shows the diagram, as pointing would.
      if (e.pointerType === 'touch' && !r.dataset.seen) {
        rows.forEach((x) => delete x.dataset.seen);
        r.dataset.seen = 1;
        show(id);
      } else window.openProject(id);
      return;
    }
    const open = current === id;
    rows.forEach((x) => x.setAttribute('aria-expanded', String(!open && x === r)));
    if (open) { show(null); preview.hidden = true; return; }
    r.after(preview);
    preview.hidden = false;
    show(id);
    // Closing a longer row above can push this one off the screen.
    const top = r.getBoundingClientRect().top;
    if (top < 70) scrollBy({ top: top - 80, behavior: 'instant' });
  });
  preview.addEventListener('click', (e) => {
    const b = e.target.closest('[data-details]');
    if (b) window.openProject(b.dataset.details);
  });
  small.addEventListener('change', place);
  place();

  // ---- Detail window ----
  const dialog = byId('project');
  window.openProject = (id) => {
    const i = PROJECTS.findIndex((p) => p.id === id);
    if (i < 0) return;
    const p = PROJECTS[i], next = PROJECTS[(i + 1) % PROJECTS.length];
    byId('project-body').innerHTML = `
      <div class="p-cover" style="background:${KINDS[p.kind].color}">${drawDiagram(p)}</div>
      <div class="p-text">
        <h2 id="project-title">${p.name}</h2>
        <p class="p-problem">${p.problem}</p>
        <h3>${p.zone === 'lab' ? 'What it does, as tested' : 'How it works'}</h3>
        <ul>${p.facts.map((f) => `<li>${f}</li>`).join('')}</ul>
        ${p.limits ? `<h3>What it doesn't prove</h3><p>${p.limits}</p>` : ''}
        <h3>Made with</h3><p>${p.tools.join(', ')}</p>
        <div class="p-foot">
          ${p.repo ? `<a class="btn" href="${p.repo}" target="_blank" rel="noopener">See the code ${icon('arrow-up-right', { size: 18 })}</a>` : '<p>Built with AI assistance. The code is not public yet.</p>'}
          <button type="button" class="btn ghost" data-project="${next.id}">Next: ${next.name}</button>
        </div>
      </div>`;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    byId('project-body').scrollTop = 0;
  };
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) dialog.close();
    const next = e.target.closest('[data-project]');
    if (next) { window.openProject(next.dataset.project); byId('project-close').focus(); }
  });
  byId('project-close').addEventListener('click', () => dialog.close());

  const wanted = location.hash.slice(1);
  if (PROJECTS.some((p) => p.id === wanted)) window.openProject(wanted);
}
