// "Rob this bank": a simulated break-in. Nothing here touches a real system.
// Each option adds noise. The alarm goes off at 3, so a loud move gets the visitor caught sooner.
{
  const RBI = 'https://rbidocs.rbi.org.in/rdocs/notification/PDFs/410MD1C1DD4C43C9C49ED9033D64902636D9C.PDF';
  const CBUAE = 'https://rulebook.centralbank.ae/en/rulebook/article-6-protection-consumer-data-and-assets';
  const ALARM = 3;

  const WAYS = [
    {
      id: 'port', name: 'Open port', hint: 'Someone left a test server facing the internet.',
      moves: [
        { ask: 'There is a server out there. How do you look at it?', options: [
          { say: 'Check one port, slowly', cmd: 'nmap -T1 -p 22 203.0.113.20', out: '22/tcp open ssh', log: 'One connection to the test server', event: 'VPC Flow Logs', noise: 1, secs: 50 },
          { say: 'Scan every port at once', cmd: 'nmap -p- 203.0.113.20', out: '22/tcp open ssh', log: 'One address tried 65,535 ports', event: 'VPC Flow Logs', noise: 2, secs: 20 },
        ] },
        { ask: 'Port 22 is open. It wants a password.', options: [
          { say: 'Guess three common ones', cmd: 'ssh test@203.0.113.20', out: 'Welcome to test-server', log: 'Login to the test server from a new address', event: 'SSH login', noise: 1, secs: 40, tell: 'You scanned the server, then logged in from the same address.' },
          { say: 'Try ten thousand', cmd: 'hydra -P passwords.txt ssh://203.0.113.20', out: 'Connection refused', log: 'Thousands of failed logins', event: 'GuardDuty: SSHBruteForce', noise: 2, secs: 15, tell: 'Ten thousand guesses is not subtle. GuardDuty knows that pattern.' },
        ] },
        { ask: 'You are inside. The payments database is one hop away.', options: [
          { say: 'Connect to the database', cmd: 'psql -h payments-db', out: 'Connection timed out', log: 'Test server tried to reach the payments database', event: 'VPC Flow Logs: REJECT', noise: 2, secs: 12, tell: 'The database only answers the payments app. A test server has no reason to knock.' },
        ] },
      ],
      fix: 'Remove the open port. Staff connect through Session Manager, which needs no port at all.',
      code: ['-resource "aws_vpc_security_group_ingress_rule" "ssh" {', '-  cidr_ipv4 = "0.0.0.0/0"', '-  from_port = 22', '-  to_port   = 22', '-}'],
      rules: [['India', RBI, 'RBI Directions 2026, paragraph 77', 'layered defences at the network edge, with firewalls set up properly.'], ['UAE', CBUAE, 'Central Bank Standards, 6.2.1', 'control who can reach electronic data.']],
      retry: ['nmap -p 22 203.0.113.20', '22/tcp filtered ssh', 'There is no door here any more.'],
    },
    {
      id: 'key', name: 'Leaked key', hint: 'A developer pushed an access key to a public repo.',
      moves: [
        { ask: 'The key works. What do you do first?', options: [
          { say: 'Ask whose key it is', cmd: 'aws sts get-caller-identity', out: 'user/reports-job', log: 'reports-job used from a new country', event: 'GetCallerIdentity', noise: 1, secs: 30 },
          { say: 'Make yourself an admin', cmd: 'aws iam attach-user-policy --policy-arn …/AdministratorAccess', out: 'AccessDenied', log: 'reports-job tried to become an admin', event: 'AttachUserPolicy: denied', noise: 2, secs: 10 },
        ] },
        { ask: 'It belongs to a job that writes reports. Now what?', options: [
          { say: 'List the storage', cmd: 'aws s3 ls', out: 'nowhere-reports  nowhere-payments', log: 'reports-job listed every bucket', event: 'ListBuckets', noise: 1, secs: 25, tell: 'A reports job never tries to become an admin and then browses the storage.' },
          { say: 'Copy everything', cmd: 'aws s3 sync s3://nowhere-payments .', out: 'AccessDenied: kms:Decrypt', log: 'Hundreds of reads refused in a second', event: 'GetObject: denied', noise: 2, secs: 8, tell: 'Hundreds of refused reads in one second. No report needs that.' },
        ] },
        { ask: 'There it is: nowhere-payments.', options: [
          { say: 'Download the payments', cmd: 'aws s3 cp s3://nowhere-payments/cards.csv .', out: 'AccessDenied: kms:Decrypt', log: 'reports-job reached for card payments', event: 'GetObject: denied', noise: 2, secs: 14, tell: 'The key came from a country it had never been used in, then asked for card payments.' },
        ] },
      ],
      fix: 'Stop using keys that last forever. The pipeline signs in with GitHub and gets access that expires.',
      code: ['-resource "aws_iam_access_key" "reports" {', '-  user = "reports-job"', '-}', '+resource "aws_iam_openid_connect_provider" "github" {', '+  url            = "https://token.actions.githubusercontent.com"', '+  client_id_list = ["sts.amazonaws.com"]', '+}'],
      rules: [['India', RBI, 'RBI Directions 2026, paragraph 107', 'protect credentials and tokens from leaking.'], ['UAE', CBUAE, 'Central Bank Standards, 6.1.2', 'detect unauthorised access to personal data.']],
      retry: ['aws sts get-caller-identity', 'InvalidClientTokenId', 'The key you found opens nothing.'],
    },
    {
      id: 'role', name: 'Weak role', hint: 'You tricked the helpdesk into giving you a login.',
      moves: [
        { ask: 'You are the helpdesk now. Where do you start?', options: [
          { say: 'See what you can do', cmd: 'aws iam list-role-policies --role-name helpdesk', out: 'manage-users', log: 'helpdesk looked up its own permissions', event: 'ListRolePolicies', noise: 1, secs: 35 },
          { say: 'Create a spare admin', cmd: 'aws iam create-user --user-name backup-admin', out: 'Created', log: 'helpdesk created a user at 2 a.m.', event: 'CreateUser', noise: 2, secs: 12 },
        ] },
        { ask: 'This role can edit permissions, even its own.', options: [
          { say: 'Add one small permission', cmd: 'aws iam put-role-policy --role-name helpdesk …', out: 'Done', log: 'helpdesk changed its own permissions', event: 'PutRolePolicy', noise: 1, secs: 30, tell: 'A new user at 2 a.m., then a role that edits itself. Each looks odd. Together they are an attack.' },
          { say: 'Take full admin', cmd: 'aws iam attach-role-policy --policy-arn …/AdministratorAccess', out: 'Done', log: 'helpdesk made itself an admin', event: 'AttachRolePolicy', noise: 2, secs: 9, tell: 'Nobody at a helpdesk becomes an admin at 2 a.m.' },
        ] },
        { ask: 'You gave yourself the payments bucket.', options: [
          { say: 'Open the payments', cmd: 'aws s3 cp s3://nowhere-payments/cards.csv .', out: 'AccessDenied: explicit deny', log: 'helpdesk reached for card payments', event: 'GetObject: denied', noise: 2, secs: 11, tell: 'The bucket refuses everyone except the payments app, whatever their own role says.' },
        ] },
      ],
      fix: 'Give the helpdesk only what it uses, and set a limit it cannot raise by itself.',
      code: [' resource "aws_iam_role" "helpdesk" {', '+  permissions_boundary = aws_iam_policy.helpdesk_limit.arn', ' }', ' data "aws_iam_policy_document" "helpdesk" {', '-  actions = ["iam:*"]', '+  actions = ["iam:GetUser", "iam:ListUsers"]', ' }'],
      rules: [['India', RBI, 'RBI Directions 2026, paragraph 109', 'least privilege, and no one person holding every power.'], ['UAE', CBUAE, 'Central Bank Standards, 6.1.1', 'only authorised staff reach customer data, and each visit is logged.']],
      retry: ['aws iam put-role-policy --role-name helpdesk …', 'AccessDenied', 'The helpdesk can only do helpdesk work.'],
    },
  ];

  const root = document.getElementById('heist');
  const thief = root.querySelector('.thief'), bank = root.querySelector('.bank'), verdict = root.querySelector('.verdict');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const closed = new Set();
  let way, step, noise, secs, past, timer, playing = false;

  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const clock = (s) => `02:${String(14 + Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
  const spell = (s) => (s < 60 ? `${s} seconds` : `${Math.floor(s / 60)} min ${s % 60} s`);
  const see = (n) => root.style.setProperty('--seen', n);
  // During "Show me", focus stays on the way out, and is never taken from the rest of the page.
  const focusOn = (el) => {
    const now = document.activeElement;
    if (playing && now !== document.body && !root.contains(now)) return;
    (playing && thief.querySelector('.back') || el)?.focus({ preventScroll: true });
  };
  const toTop = () => { if (!playing && root.getBoundingClientRect().top < 0) root.scrollIntoView({ behavior: calm.matches ? 'instant' : 'smooth' }); };
  const stop = () => { clearTimeout(timer); playing = false; root.classList.remove('playing'); };
  const later = (fn, ms) => { timer = setTimeout(fn, ms); };

  const drawLog = () => {
    bank.innerHTML = `<h3>What the bank sees</h3>${past.length
      ? `<ol>${past.map((o) => `<li><time>${o.at}</time><b>${esc(o.log)}</b><code>${esc(o.event)}</code></li>`).join('')}</ol>`
      : `<p class="quiet"><time>${clock(0)}</time>A quiet night.</p>`}`;
  };

  const menu = (focus) => {
    stop();
    way = null; past = []; noise = 0; secs = 0;
    see(0);
    root.dataset.state = 'menu';
    verdict.hidden = true;
    thief.inert = bank.inert = false;
    drawLog();
    thief.innerHTML = `<h3>Pick a way in</h3>
      <ul class="ways">${WAYS.map((w) => `<li><button type="button" data-way="${w.id}"${closed.has(w.id) ? ' class="shut"' : ''}><b>${w.name}</b><span>${closed.has(w.id) ? 'You closed this one.' : w.hint}</span></button></li>`).join('')}</ul>
      <button type="button" class="btn line" data-show>${icon('play', { size: 18 })}Show me</button>`;
    if (focus) toTop();
    if (focus) focusOn(thief.querySelector('.ways button:not(.shut)') || thief.querySelector('.ways button'));
  };

  const draw = () => {
    const move = way.moves[step];
    root.dataset.state = 'run';
    thief.innerHTML = `<button type="button" class="back" data-menu>${icon('arrow-left', { size: 18 })}${way.name}</button>
      <div class="shell">${past.map((o) => `<code>$ ${esc(o.cmd)}</code><code class="reply">${esc(o.out)}</code>`).join('') || `<p>${way.hint}</p>`}</div>
      <p class="ask">${move.ask}</p>
      <div class="picks">${move.options.map((o, i) => `<button type="button" class="btn light" data-pick="${i}">${o.say}</button>`).join('')}</div>`;
    focusOn(thief.querySelector('[data-pick]'));
  };

  const caught = (tell) => {
    root.dataset.state = 'caught';
    see(3);
    thief.inert = bank.inert = true;
    verdict.hidden = false;
    verdict.innerHTML = `<div class="shout"><h3 tabindex="-1">Caught.</h3><p>It took ${spell(secs)}. You got nothing.</p></div>
      <div class="why">
        <div><h4>What gave you away</h4><p>${tell}</p></div>
        <div><h4>How I'd close it</h4><p>${way.fix}</p></div>
        <div><h4>The rules behind it</h4><ul>${way.rules.map(([where, url, name, what]) => `<li><b>${where}</b><span><a href="${url}" target="_blank" rel="noopener">${name}</a>: ${what}</span></li>`).join('')}</ul></div>
      </div>
      <pre tabindex="0" aria-label="The change in Terraform">${way.code.map((l) => `<span class="${l[0] === '-' ? 'out' : l[0] === '+' ? 'in' : ''}">${esc(l)}</span>`).join('')}</pre>
      <div class="actions"><button type="button" class="btn light" data-fix>Close it and try again</button><button type="button" class="btn line" data-menu>Another way in</button></div>`;
    toTop();
    const free = !playing || document.activeElement === document.body || root.contains(document.activeElement);
    stop();
    if (free) focusOn(verdict.querySelector('h3'));
  };

  const pick = (o) => {
    secs += o.secs;
    noise += o.noise;
    past.push({ ...o, at: clock(secs) });
    drawLog();
    see(Math.min(noise, 2));
    step++;
    if (noise < ALARM) return draw();
    root.dataset.state = 'alarm';
    thief.querySelector('.picks').innerHTML = '<p class="siren">Something moved.</p>';
    later(() => caught(o.tell), calm.matches ? 0 : 900);
  };

  const start = (id) => {
    way = WAYS.find((w) => w.id === id);
    step = noise = secs = 0; past = [];
    verdict.hidden = true;
    thief.inert = bank.inert = false;
    see(0);
    drawLog();
    draw();
    toTop();
  };

  const retry = () => {
    const [cmd, out, line] = way.retry;
    closed.add(way.id);
    const all = closed.size === WAYS.length;
    root.dataset.state = 'shut';
    verdict.innerHTML = `<div class="shout"><h3 tabindex="-1">${all ? 'All shut.' : 'Shut.'}</h3><p>${line}</p></div>
      <div class="shell"><code>$ ${esc(cmd)}</code><code class="reply">${esc(out)}</code></div>
      ${all ? `<p class="coda">If card data had got out, the paperwork would start too. India's central bank wants a report <a href="${RBI}" target="_blank" rel="noopener">within six hours</a>. The UAE's wants to know <a href="${CBUAE}" target="_blank" rel="noopener">immediately</a>.</p>` : `<p class="coda">${closed.size} of ${WAYS.length} ways in closed.</p>`}
      <div class="actions">${all ? '<a class="btn light" href="#contact">Get in touch</a>' : '<button type="button" class="btn light" data-menu>Try another way in</button>'}<button type="button" class="btn line" data-lab>See the lab behind this</button>${all ? '<button type="button" class="btn line" data-again>Open them all again</button>' : ''}</div>`;
    toTop();
    focusOn(verdict.querySelector('h3'));
  };

  // Plays one attack. Any click inside the game hands control back.
  const show = () => {
    const next = WAYS.find((w) => !closed.has(w.id)) || WAYS[0];
    stop();
    playing = true;
    root.classList.add('playing');
    start(next.id);
    const turn = () => {
      const b = thief.querySelector('[data-pick]');
      b.classList.add('pressed');
      later(() => {
        const o = way.moves[step].options[0];
        pick(o);
        if (noise < ALARM) later(turn, 1900);
      }, 550);
    };
    later(turn, 1900);
  };

  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if ('show' in d) return show();
    if ('lab' in d) return window.openProject('breachlab');
    stop();
    if (d.way) start(d.way);
    else if (d.pick) pick(way.moves[step].options[d.pick]);
    else if ('fix' in d) retry();
    else if ('again' in d) { closed.clear(); menu(true); }
    else if ('menu' in d) menu(true);
  });
  menu();
}
