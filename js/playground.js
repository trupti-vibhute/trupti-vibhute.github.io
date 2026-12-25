// Four small toys.
{
  const byId = (id) => document.getElementById(id);

  // ---- Toy: hold to apply ----
  {
    const btn = byId('apply'), out = byId('apply-out'), status = byId('apply-status');
    const plan = ['aws_vpc.main', 'aws_subnet.private', 'aws_lb.web', 'aws_db_instance.data'];
    out.innerHTML = plan.map((r) => `<li><span>+</span> ${r}</li>`).join('');
    let started = 0, raf, done = false;
    const paint = (p) => {
      btn.style.setProperty('--p', p);
      [...out.children].forEach((li, i) => li.classList.toggle('made', p >= (i + 1) / plan.length));
    };
    const tick = (now) => {
      const p = Math.min(1, (now - started) / 1800);
      paint(p);
      if (p < 1) { raf = requestAnimationFrame(tick); return; }
      done = true;
      started = 0;
      status.textContent = 'Apply complete. 4 added, 0 changed, 0 destroyed.';
      btn.firstElementChild.textContent = 'Start again';
    };
    const press = () => {
      if (started) return;
      if (done) {
        done = false;
        paint(0);
        btn.firstElementChild.textContent = 'Hold to apply';
        status.textContent = 'Plan: 4 to add, 0 to change, 0 to destroy.';
        return;
      }
      status.textContent = 'Applying. Keep holding.';
      started = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const release = () => {
      if (!started) return;
      cancelAnimationFrame(raf);
      started = 0;
      paint(0);
      status.textContent = 'You let go. Nothing was changed.';
    };
    btn.addEventListener('pointerdown', (e) => { if (!e.button) press(); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((n) => btn.addEventListener(n, release));
    btn.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); press(); } });
    btn.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') release(); });
    btn.addEventListener('blur', release);
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  // ---- Toy: delete a pod ----
  {
    const yard = byId('pods'), status = byId('pods-status');
    const WANT = 6;
    let killed = 0;
    const name = () => Array.from({ length: 4 }, () => 'bcdfghjklmnpqrstvwxz2456789'[Math.floor(Math.random() * 27)]).join('');
    const count = () => yard.querySelectorAll('.pod:not(.gone):not(.new)').length;
    const report = () => {
      const n = count();
      status.textContent = n < WANT ? `${n} of ${WANT} running. Kubernetes is starting another.` : `${WANT} of ${WANT} running. ${killed ? `You deleted ${killed}. It replaced ${killed}.` : 'Delete one.'}`;
    };
    const pod = (fresh) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'pod';
      const id = name();
      el.setAttribute('aria-label', `Delete pod web-${id}`);
      el.innerHTML = `${icon('box', { size: 26 })}<span>${id}</span>`;
      if (fresh) { el.classList.add('new'); setTimeout(() => { el.classList.remove('new'); report(); }, 900); }
      el.addEventListener('click', () => {
        if (el.classList.contains('gone') || el.classList.contains('new')) return;
        el.classList.add('gone');
        killed++;
        report();
        setTimeout(() => {
          const next = pod(true), focused = document.activeElement === el;
          el.replaceWith(next);
          if (focused) next.focus();
        }, 700);
      });
      return el;
    };
    yard.append(...Array.from({ length: WANT }, () => pod(false)));
    report();
  }

  // ---- Toy: someone else's invoice ----
  {
    const num = byId('inv-id'), fix = byId('inv-fix'), out = byId('inv-out'), status = byId('inv-status');
    const MINE = 1042;
    const others = [['Asha Menon', '₹18,400', 'Dental surgery'], ['Farid Khan', '₹2,150', 'Eye test'], ['Neha Joshi', '₹64,900', 'Hospital stay'], ['Rohan Das', '₹940', 'Blood test']];
    const draw = () => {
      const id = Number(num.value), mine = id === MINE;
      const [who, sum, what] = mine ? ['You', '₹1,200', 'General check-up'] : others[Math.abs(id) % others.length];
      const blocked = fix.checked && !mine;
      out.classList.toggle('leak', !mine && !blocked);
      out.innerHTML = blocked
        ? `${icon('lock', { size: 30 })}<p><b>404 Not found</b></p>`
        : `<p><b>Invoice ${id}</b><span>${sum}</span></p><p>${who}<span>${what}</span></p>`;
      status.textContent = mine ? 'This one is yours. Now change the number.'
        : blocked ? 'The server checked who owns it, and said nothing more.'
          : `That is ${who}'s invoice. The server never asked if it was yours.`;
    };
    byId('inv-down').addEventListener('click', () => { num.value = Math.max(1, Number(num.value) - 1); draw(); });
    byId('inv-up').addEventListener('click', () => { num.value = Math.min(9999, Number(num.value) + 1); draw(); });
    num.addEventListener('input', () => { if (/^\d{1,4}$/.test(num.value)) draw(); });
    num.addEventListener('change', () => { if (!/^\d{1,4}$/.test(num.value)) { num.value = MINE; draw(); } });
    fix.addEventListener('change', draw);
    draw();
  }

  // ---- Toy: least privilege ----
  {
    const list = byId('perms'), status = byId('perms-status'), again = byId('perms-reset');
    const PERMS = [['s3:GetObject', 'read the photos'], ['s3:DeleteBucket'], ['kms:Decrypt', 'unlock the photos'], ['iam:CreateUser'], ['ec2:TerminateInstances']];
    const draw = () => {
      const has = (n) => list.querySelector(`[data-p="${n}"]`).getAttribute('aria-pressed') === 'true';
      const broken = PERMS.find(([n, need]) => need && !has(n));
      const extra = PERMS.filter(([n, need]) => !need && has(n)).length;
      list.classList.toggle('won', !broken && !extra);
      status.textContent = broken ? `The app broke. It can't ${broken[1]}.`
        : extra ? `The app works, and so could a thief. ${extra} permission${extra > 1 ? 's' : ''} it doesn't need.`
          : 'That is least privilege. A stolen key can now do very little.';
    };
    list.innerHTML = PERMS.map(([n]) => `<li><button type="button" data-p="${n}" aria-pressed="true">${n}</button></li>`).join('');
    list.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
      draw();
    });
    again.addEventListener('click', () => { list.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', 'true')); draw(); });
    draw();
  }
}
