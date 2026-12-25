// Every project on the board. Facts come from each project's README or from my resume.
//
// diagram: cols/rows set the grid. nodes are [id, label, icon, column, row].
// edges are [from, to, options]: d = dashed, t = small label, elbow = across then down, over = routed above, both = arrows at both ends.
// groups are [label, first column, first row, last column, last row].

const KINDS = {
  infra: { name: 'Infrastructure', color: '#d8cffd', solid: '#a48fff' },
  run: { name: 'Delivery and Kubernetes', color: '#cbdffc', solid: '#6ba6ff' },
  secure: { name: 'Security', color: '#ffd0da', solid: '#ff8aa0' },
  care: { name: 'Reliability', color: '#ffdfb5', solid: '#ffa94d' },
};

const GH = 'https://github.com/trupti-vibhute/';

const PROJECTS = [
  {
    id: 'drift', name: 'Drift detection', kind: 'infra', zone: 'aws',
    line: 'Finds changes made by hand on AWS and undoes them.',
    problem: 'Someone changes a setting in the AWS console and tells nobody. The code no longer describes what is running, and the next deployment can break.',
    facts: [
      'A scheduled GitHub Actions workflow compares AWS with the Terraform code.',
      'When they differ it opens or updates an issue with the plan, applies the fix, sends a Slack message and closes the issue once both match.',
      'Every pull request gets the plan as a comment. Development and production keep separate state, and destroying anything needs a typed confirmation.',
    ],
    tools: ['Terraform', 'GitHub Actions', 'VPC', 'ALB', 'Auto Scaling', 'S3', 'CloudWatch', 'Slack'],
    repo: GH + 'drift-detection-and-remediation-using-github-actions-and-terraform',
    diagram: {
      cols: 5, rows: 2, groups: [['AWS', 0, 1, 4, 1]],
      nodes: [
        ['clock', 'Schedule', 'clock', 0, 0], ['gh', 'Workflow', 'githubactions', 1, 0], ['tf', 'Terraform plan', 'terraform', 2, 0],
        ['issue', 'Opens issue', 'circle-dot', 3, 0], ['slack', 'Slack alert', 'message-square', 4, 0],
        ['s3', 'S3 bucket', 'cylinder', 0, 1], ['alb', 'Load balancer', 'split', 1, 1], ['asg', 'App servers', 'server', 2, 1], ['cw', 'CloudWatch', 'activity', 3, 1], ['sg', 'Security group', 'shield', 4, 1],
      ],
      edges: [['clock', 'gh'], ['gh', 'tf'], ['tf', 'issue'], ['issue', 'slack'], ['tf', 'asg', { both: 1 }], ['alb', 'asg'], ['asg', 'cw']],
    },
  },
  {
    id: 'gitops', name: 'GitOps on EKS', kind: 'run', zone: 'aws',
    line: 'Git decides what runs. The cluster follows.',
    problem: 'When people deploy by typing commands, nobody can say for sure what is running or who changed it.',
    facts: [
      'Terraform builds the Amazon EKS cluster in private subnets and installs Argo CD.',
      'Argo CD deploys a frontend, a backend and PostgreSQL from Git, removes what Git no longer lists, and reverts changes made by hand.',
      'The storage driver gets its AWS access through its own IAM role, so the nodes hold no credentials for it.',
    ],
    tools: ['EKS', 'Kubernetes', 'Argo CD', 'Terraform', 'Kustomize', 'IAM', 'SQL'],
    repo: GH + 'end-to-end-gitops-terraform-argocd',
    diagram: {
      cols: 5, rows: 2, groups: [['EKS cluster', 1, 0, 4, 1]],
      nodes: [
        ['git', 'Git repo', 'git', 0, 0], ['argo', 'Argo CD', 'argo', 1, 0], ['fe', 'Frontend', 'panels-top-left', 2, 0], ['be', 'Backend', 'braces', 3, 0], ['db', 'PostgreSQL', 'postgresql', 4, 0],
        ['tf', 'Terraform', 'terraform', 0, 1], ['k8s', 'Private nodes', 'kubernetes', 1, 1], ['irsa', 'IAM role', 'key-round', 3, 1], ['ebs', 'EBS volume', 'hard-drive', 4, 1],
      ],
      edges: [['git', 'argo'], ['argo', 'fe'], ['fe', 'be'], ['be', 'db'], ['tf', 'k8s'], ['irsa', 'ebs'], ['db', 'ebs']],
    },
  },
  {
    id: 'three-tier', name: 'AWS 3-tier architecture', kind: 'infra', zone: 'aws',
    line: 'A web app layout where the database never meets the internet.',
    problem: 'The simplest setup puts everything on one server. If that server fails or gets broken into, everything goes with it.',
    facts: [
      'Reusable Terraform modules build public and private subnets across several availability zones.',
      'Each tier only accepts traffic from the tier in front of it.',
      'PostgreSQL is encrypted, sits in private subnets, and has automatic daily backups kept for 7 days.',
    ],
    tools: ['Terraform', 'VPC', 'ALB', 'Auto Scaling', 'EC2', 'RDS', 'SQL'],
    repo: GH + '3-tier-architecture-aws-terraform',
    diagram: {
      cols: 4, rows: 2, groups: [['Public', 1, 0, 1, 1], ['Private app', 2, 0, 2, 1], ['Private data', 3, 0, 3, 1]],
      nodes: [
        ['users', 'Visitors', 'users', 0, 0], ['alb', 'Load balancer', 'split', 1, 0], ['asg', 'App servers', 'server', 2, 0], ['rds', 'PostgreSQL', 'postgresql', 3, 0],
        ['tf', 'Terraform', 'terraform', 0, 1], ['nat', 'NAT gateway', 'waypoints', 1, 1], ['scale', 'Auto scaling', 'scaling', 2, 1], ['bak', '7-day backups', 'history', 3, 1],
      ],
      edges: [['users', 'alb'], ['alb', 'asg'], ['asg', 'rds'], ['asg', 'scale'], ['scale', 'nat'], ['rds', 'bak']],
    },
  },
  {
    id: 'securepay', name: 'SecurePay', kind: 'secure', zone: 'lab', big: true,
    line: 'A payments API that charges once, even when asked twice.',
    problem: "A customer's phone loses signal and the app sends the same payment twice. They must pay once, and the next release must not break that.",
    facts: [
      '12 identical requests at the same moment create 1 payment. Without the database rule, they created up to 12.',
      'Replacing every pod lost 0 of 800 payments.',
      'A bad release that passed all 65 tests was detected in 57 seconds and rolled back by a script. Everything was restored after 78.',
    ],
    limits: 'The AWS design passes 12 offline Terraform tests and has never been deployed.',
    tools: ['Kubernetes', 'Argo CD', 'Terraform', 'GitHub Actions', 'Docker', 'Python', 'SQL', 'Prometheus', 'Grafana'],
    diagram: {
      cols: 5, rows: 3, groups: [['Kubernetes', 1, 0, 3, 1]],
      nodes: [
        ['shop', 'Shop', 'store', 0, 0], ['gw', 'Gateway', 'envoyproxy', 1, 0], ['api', 'API', 'fastapi', 2, 0], ['db', 'PostgreSQL', 'postgresql', 4, 0],
        ['kyv', 'Kyverno', 'shield-check', 1, 1], ['argo', 'Argo CD', 'argo', 2, 1], ['prom', 'Prometheus', 'prometheus', 3, 1],
        ['pr', 'Pull request', 'git-pull-request', 0, 2], ['gh', 'Test and scan', 'githubactions', 1, 2], ['git', 'Git', 'git', 2, 2], ['graf', 'Grafana', 'grafana', 4, 1],
      ],
      edges: [['shop', 'gw'], ['gw', 'api'], ['api', 'db'], ['argo', 'api'], ['prom', 'graf'], ['pr', 'gh'], ['gh', 'git', { d: 1 }], ['git', 'argo'], ['api', 'prom', { d: 1 }]],
    },
  },
  {
    id: 'breachlab', name: 'BreachLab', kind: 'secure', zone: 'lab',
    line: 'Replays 20 cloud attacks and counts what gets past.',
    problem: 'A stolen cloud key is used at 2 a.m. Someone has to notice, contain it and report it in time.',
    facts: [
      '20 simulated attacks are hidden in two weeks of made-up activity, 3,900 events.',
      'The rules caught 2 of 4 stolen keys, 3 of 4 attempts to switch off logging and 2 of 4 bulk reads of secrets. Two more attack types have no rule yet.',
      'Containment disables the key at once, and asks a person before blocking the user completely.',
    ],
    limits: 'These are not accuracy figures. The attacks and the rules have the same author, and the data is synthetic.',
    tools: ['Python', 'Terraform', 'IAM', 'GitHub Actions'],
    diagram: {
      cols: 5, rows: 2, groups: [],
      nodes: [
        ['normal', 'Normal activity', 'users', 0, 0], ['events', 'Cloud events', 'scroll-text', 1, 0], ['engine', 'Rule engine', 'cog', 2, 0], ['alerts', 'Alerts', 'bell-ring', 3, 0], ['contain', 'Disable key', 'key-round', 4, 0],
        ['attacks', '20 attacks', 'bug', 0, 1], ['rules', 'Sigma rules', 'file-code', 2, 1], ['score', 'Score card', 'clipboard-check', 3, 1], ['person', 'A person', 'user-check', 4, 1],
      ],
      edges: [['normal', 'events'], ['attacks', 'events'], ['events', 'engine'], ['rules', 'engine'], ['engine', 'alerts'], ['alerts', 'score'], ['alerts', 'contain'], ['person', 'contain', { d: 1 }]],
    },
  },
  {
    id: 'agentgate', name: 'AgentGate', kind: 'secure', zone: 'lab',
    line: 'Assumes the AI has been tricked, and limits what it can do.',
    problem: 'An AI support agent reads text written by strangers. If one of them hides an instruction in a message, the model may follow it.',
    facts: [
      'With the gateway off, 19 of 20 attacks worked. With it on, 2 of 20 did.',
      'It has a cost: 3 of 14 normal requests were wrongly blocked.',
      'Money moved without a human approving it in 10 of 34 runs with the gateway off, and in none with it on.',
    ],
    limits: 'Measured against a mock model that obeys everything it reads. The attacks were written alongside the gateway, so this is a regression test, not a security rating.',
    tools: ['Python', 'Docker', 'GitHub Actions'],
    diagram: {
      cols: 5, rows: 2, groups: [['Untrusted', 1, 0, 1, 0]],
      nodes: [
        ['worker', 'Support worker', 'headset', 0, 0], ['agent', 'AI agent', 'bot', 1, 0], ['gate', 'Gateway', 'shield', 2, 0], ['pay', 'Payments', 'credit-card', 4, 0],
        ['cust', 'Customer text', 'message-square-warning', 0, 1], ['opa', 'Policy (OPA)', 'scale', 2, 1], ['queue', 'Refund queue', 'inbox', 3, 1], ['person', 'Approver', 'user-check', 4, 1],
      ],
      edges: [['worker', 'agent'], ['cust', 'agent', { d: 1 }], ['agent', 'gate'], ['gate', 'opa', { both: 1 }], ['gate', 'pay'], ['gate', 'queue'], ['queue', 'person'], ['person', 'pay']],
    },
  },
  {
    id: 'pipelinekit', name: 'PipelineKit', kind: 'run', zone: 'lab',
    line: 'Shared pipelines that only sign what passed every check.',
    problem: 'Every repo copies its security checks from the last one, and a hacked scanner can steal whatever the pipeline can reach.',
    facts: [
      'The job that can sign never checks out the code and never runs a scanner.',
      'A check that crashed or scanned nothing counts as a failure, never as clean.',
      'Bad samples prove each check works, including a database port open to the internet that the built-in rule missed.',
    ],
    limits: 'Run on a local machine and a local emulator. It has not run on GitHub yet.',
    tools: ['GitHub Actions', 'Docker', 'Python', 'Terraform'],
    diagram: {
      cols: 5, rows: 3, groups: [['Can only read', 1, 0, 2, 2], ['Can sign', 3, 1, 3, 1]],
      nodes: [
        ['code', 'Your code', 'git-branch', 0, 1], ['test', 'Lint and test', 'flask-conical', 1, 0], ['scan', 'Scan source', 'scan-search', 1, 1], ['build', 'Build image', 'docker', 1, 2],
        ['image', 'Scan image', 'package-search', 2, 2], ['sign', 'Publish, sign', 'signature', 3, 1], ['verify', 'Verify', 'badge-check', 4, 1],
      ],
      edges: [['code', 'test'], ['code', 'scan'], ['code', 'build'], ['build', 'image'], ['test', 'sign'], ['scan', 'sign'], ['image', 'sign'], ['sign', 'verify']],
    },
  },
  {
    id: 'landingzone', name: 'LandingZone', kind: 'infra', zone: 'lab',
    line: 'The same three guardrails on AWS and Azure.',
    problem: 'One administrator in one account can switch off logging, work in the wrong country or make storage public.',
    facts: [
      'Terraform sets the rules at the top of each cloud, and every account inside inherits them.',
      '30 test requests are tried against every AWS folder. Ten of them must keep working.',
      'When a change opens a hole, the pull request says what someone could now do, in plain words.',
    ],
    limits: 'Tested offline against a pretend AWS and Azure. Never enforced in a real cloud.',
    tools: ['Terraform', 'Azure', 'IAM', 'S3', 'GitHub Actions', 'Python'],
    diagram: {
      cols: 5, rows: 3, groups: [['Three guardrails', 0, 2, 4, 2]],
      nodes: [
        ['tf', 'Terraform', 'terraform', 2, 0], ['aws', 'AWS', 'cloud', 1, 1], ['az', 'Azure', 'cloud', 3, 1],
        ['log', 'Logging on', 'scroll-text', 1, 2], ['reg', 'Set regions', 'map-pin', 2, 2], ['pub', 'Private storage', 'lock', 3, 2],
      ],
      edges: [['tf', 'aws', { elbow: 1 }], ['tf', 'az', { elbow: 1 }], ['aws', 'log'], ['aws', 'reg'], ['az', 'reg'], ['az', 'pub']],
    },
  },
  {
    id: 'releaseguard', name: 'ReleaseGuard', kind: 'care', zone: 'lab',
    line: 'Tries a release on 10% of traffic and backs out if it hurts.',
    problem: 'A bad release reaches every customer before anyone looks at a graph.',
    facts: [
      'A release that failed 10% of payments was rolled back in 20.5 to 21.7 seconds, five times out of five.',
      'In those runs, 5 to 15 of about 1,550 payments failed.',
      'With too little traffic to judge, it held at 10% and waited.',
    ],
    limits: 'Planned drills on one local machine, using a small stand-in payments app. Not production numbers.',
    tools: ['Kubernetes', 'Argo CD', 'Prometheus', 'Grafana', 'Python', 'Docker'],
    diagram: {
      cols: 5, rows: 3, groups: [],
      nodes: [
        ['cust', 'k6 load test', 'k6', 0, 1], ['tr', 'Traefik', 'traefikproxy', 1, 1], ['old', 'Old release', 'server', 2, 0], ['new', 'New release', 'rocket', 2, 2],
        ['prom', 'Prometheus', 'prometheus', 3, 1], ['argo', 'Argo Rollouts', 'argo', 4, 1],
      ],
      edges: [['cust', 'tr'], ['tr', 'old', { t: '90%' }], ['tr', 'new', { t: '10%' }], ['tr', 'prom', { d: 1 }], ['prom', 'argo'], ['argo', 'tr', { over: 1 }]],
    },
  },
  {
    id: 'accesslens', name: 'AccessLens', kind: 'secure', zone: 'lab',
    line: 'Explains which app can reach which secret, and how.',
    problem: "An app's access is split between Kubernetes and AWS. Each side can look fine alone while the two together open a path to the database password.",
    facts: [
      'It reads both sides from files, joins them, and writes every path as one sentence.',
      'On SecurePay it found that a helper app could read both database passwords and every other Kubernetes secret.',
      'It gave no wrong yes or no in 60,000 random policy checks against a separate simulator.',
    ],
    limits: 'Works on files only. It has never been used on a real AWS account or a live cluster.',
    tools: ['Python', 'Kubernetes', 'IAM', 'Terraform'],
    diagram: {
      cols: 5, rows: 2, groups: [['Kubernetes', 0, 0, 1, 1], ['AWS', 2, 0, 4, 0]],
      nodes: [
        ['app', 'App', 'box', 0, 0], ['sa', 'Identity', 'id-card', 1, 0], ['role', 'AWS role', 'key-round', 2, 0], ['pol', 'IAM policy', 'file-code', 3, 0], ['data', 'Secrets', 'database', 4, 0],
        ['rbac', 'Other pods', 'kubernetes', 1, 1], ['out', 'One sentence', 'route', 4, 1],
      ],
      edges: [['app', 'sa'], ['sa', 'role'], ['role', 'pol'], ['pol', 'data'], ['sa', 'rbac'], ['rbac', 'role', { d: 1 }], ['data', 'out', { d: 1 }]],
    },
  },
  {
    id: 'rebuilddrill', name: 'RebuildDrill', kind: 'care', zone: 'lab',
    line: 'Destroys the cluster, rebuilds it, then checks every row.',
    problem: 'The company has backups, but nobody has ever restored one.',
    facts: [
      'Three drills, three passes. The API worked again 91.9 to 104.0 seconds after the cluster was destroyed.',
      'The only payments missing were the 25 made after the backup, each time.',
      'Four damaged copies of the backup were refused, as they should be.',
    ],
    limits: 'A small database on one machine with images already downloaded. A real recovery would take longer.',
    tools: ['Kubernetes', 'Argo CD', 'SQL', 'Python', 'Docker', 'GitHub Actions'],
    diagram: {
      cols: 5, rows: 2, groups: [['Cluster, destroyed on purpose', 1, 0, 3, 1]],
      nodes: [
        ['git', 'Git', 'git', 0, 0], ['argo', 'Argo CD', 'argo', 1, 0], ['api', 'API', 'fastapi', 3, 0], ['rec', 'Receipts', 'receipt', 4, 0],
        ['bak', 'Sealed backup', 'archive-restore', 0, 1], ['db', 'PostgreSQL', 'postgresql', 1, 1],
      ],
      edges: [['git', 'argo'], ['argo', 'api'], ['argo', 'db'], ['bak', 'db', { both: 1 }], ['api', 'db'], ['rec', 'api', { d: 1 }]],
    },
  },
  {
    id: 'patchpilot', name: 'PatchPilot', kind: 'secure', zone: 'lab',
    line: 'Turns 1,245 scanner findings into 11 things to do.',
    problem: 'A scan reports hundreds of flaws and the team can fix five today.',
    facts: [
      'An nginx image from 2022 had 1,245 findings. 25 needed fixing now, in 11 actions.',
      'Nine of those 25 were rated medium or low, so sorting by severity would have missed them.',
      'Accepted risks need a named owner, a reason and an end date.',
    ],
    limits: 'It sees that a package is installed, not whether your app uses the flawed part.',
    tools: ['Python', 'Docker', 'GitHub Actions'],
    diagram: {
      cols: 5, rows: 3, groups: [],
      nodes: [
        ['img', 'Image', 'docker', 0, 1], ['tr', 'Trivy scan', 'trivy', 1, 1], ['pp', 'Seven rules', 'list-filter', 2, 1], ['kev', 'CISA list', 'landmark', 2, 0], ['epss', 'EPSS scores', 'percent', 2, 2],
        ['fix', 'Fix now', 'flame', 4, 0], ['sch', 'Schedule', 'calendar-days', 4, 1], ['acc', 'Accept, signed', 'user-check', 4, 2],
      ],
      edges: [['img', 'tr'], ['tr', 'pp'], ['kev', 'pp'], ['epss', 'pp'], ['pp', 'fix'], ['pp', 'sch'], ['pp', 'acc']],
    },
  },
  {
    id: 'proofpack', name: 'ProofPack', kind: 'secure', zone: 'lab',
    line: 'Audit evidence that shows when someone edited it.',
    problem: "An auditor doesn't ask whether you scan for secrets. They ask you to show them.",
    facts: [
      'It checked 8 controls in 4 of my projects: 14 passes, 15 gaps and 3 that do not apply.',
      'Every file is chained to the one before it, so an edit, a deletion or a new order breaks the chain.',
      'An empty result counts as a gap, not a pass.',
    ],
    limits: 'It collects evidence. It does not make anything compliant or certified.',
    tools: ['Python', 'GitHub Actions'],
    diagram: {
      cols: 5, rows: 2, groups: [],
      nodes: [
        ['tests', 'Test results', 'flask-conical', 0, 0], ['gh', 'GitHub records', 'github', 0, 1], ['col', 'Collect', 'folder-input', 1, 0.5], ['chain', 'Hash chain', 'link', 2, 0.5],
        ['sign', 'Sign', 'signature', 3, 0.5], ['rep', 'Gaps first', 'file-check', 4, 0.5],
      ],
      edges: [['tests', 'col'], ['gh', 'col'], ['col', 'chain'], ['chain', 'sign'], ['sign', 'rep']],
    },
  },
  {
    id: 'safeship', name: 'SafeShip', kind: 'run', zone: 'lab',
    line: 'A Jenkins pipeline that undoes its own bad releases.',
    problem: 'A new version starts, looks healthy and gives wrong answers. By the time someone notices, customers have been charged the wrong fee.',
    facts: [
      'A version that never became ready was rolled back with 0 of 1,671 requests failing.',
      'A version that charged the wrong fee was caught by the smoke test, after 221 of 777 answers were wrong over 13.6 seconds.',
      'Jenkins is set up entirely from code, with all 67 plugins pinned.',
    ],
    limits: 'Single runs on one machine, not averages. The smoke test runs after traffic has moved, which is why some answers were wrong.',
    tools: ['Jenkins', 'Terraform', 'Kubernetes', 'Docker', 'Prometheus', 'Grafana', 'Python'],
    diagram: {
      cols: 5, rows: 3, groups: [],
      nodes: [
        ['chk', 'Checks', 'list-checks', 0, 0], ['test', 'Test', 'flask-conical', 1, 0], ['build', 'Build', 'docker', 2, 0], ['scan', 'Scan', 'trivy', 3, 0], ['dep', 'Deploy', 'terraform', 4, 0],
        ['jen', 'Jenkins', 'jenkins', 0, 1], ['ok', 'Healthy?', 'heart-pulse', 4, 1], ['good', 'Last good', 'bookmark-check', 2, 1], ['undo', 'Roll back', 'undo-2', 4, 2], ['fail', 'Fail the build', 'circle-x', 2, 2],
      ],
      edges: [['jen', 'chk'], ['chk', 'test'], ['test', 'build'], ['build', 'scan'], ['scan', 'dep'], ['dep', 'ok'], ['ok', 'good', { t: 'yes' }], ['ok', 'undo', { t: 'no' }], ['undo', 'fail']],
    },
  },
];

// Lines between projects. Only where one really reads or contains the other.
const LINKS = [
  ['accesslens', 'securepay', 'read its files'],
  ['patchpilot', 'securepay', 'ranked its scan'],
  ['proofpack', 'securepay', 'collected its evidence'],
  ['rebuilddrill', 'securepay', 'rebuilds its API'],
];
