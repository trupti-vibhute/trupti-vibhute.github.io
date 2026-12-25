// Draws a project's architecture diagram as an SVG string.

function drawDiagram(project) {
  const { cols, rows, nodes, edges, groups } = project.diagram;
  const W = 520, H = 360, PAD_X = 14, PAD_Y = 16, BOX = 50;
  const cw = (W - PAD_X * 2) / cols, ch = (H - PAD_Y * 2) / rows;
  const at = {};
  for (const [id, , , c, r] of nodes) at[id] = { x: PAD_X + (c + 0.5) * cw, y: PAD_Y + (r + 0.5) * ch - 6 };

  const half = BOX / 2, gap = 7, labelH = 24;
  const color = KINDS[project.kind].color;
  const mark = `arrow-${project.id}`;

  const boxes = groups.map(([label, c0, r0, c1, r1]) => {
    const x = PAD_X + c0 * cw + 3, y = PAD_Y + r0 * ch + 1;
    const w = (c1 - c0 + 1) * cw - 6, h = (r1 - r0 + 1) * ch - 2;
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="16" fill="#fff" fill-opacity=".6"/>
      <text x="${x + 11}" y="${y + 17}" class="dg-group">${label}</text>`;
  }).join('');

  const lines = edges.map(([a, b, o = {}]) => {
    const p = at[a], q = at[b];
    let d, tx, ty;
    if (o.over) {
      const top = PAD_Y + 2;
      d = `M${p.x} ${p.y - half - 3}V${top + 14}Q${p.x} ${top} ${p.x - 14} ${top}H${q.x + 14}Q${q.x} ${top} ${q.x} ${top + 14}V${q.y - half - gap}`;
    } else if (o.elbow) {
      const s = Math.sign(q.x - p.x);
      d = `M${p.x + s * (half + 3)} ${p.y}H${q.x - s * 16}Q${q.x} ${p.y} ${q.x} ${p.y + 16}V${q.y - half - gap}`;
    } else if (Math.abs(p.y - q.y) < 1) {
      const s = Math.sign(q.x - p.x);
      d = `M${p.x + s * (half + (o.both ? gap : 3))} ${p.y}H${q.x - s * (half + gap)}`;
      tx = (p.x + q.x) / 2; ty = p.y - 8;
    } else if (Math.abs(p.x - q.x) < 1) {
      const down = q.y > p.y;
      const y1 = down ? p.y + half + labelH + (o.both ? 5 : 0) : p.y - half - 3;
      const y2 = down ? q.y - half - gap : q.y + half + labelH + 4;
      d = `M${p.x} ${y1}V${y2}`;
      tx = p.x + 20; ty = (y1 + y2) / 2 + 5;
    } else {
      // Diagonal: leave and arrive at the sides, with a soft curve.
      const s = Math.sign(q.x - p.x);
      const x1 = p.x + s * (half + 3), x2 = q.x - s * (half + gap), m = (x1 + x2) / 2;
      d = `M${x1} ${p.y}C${m} ${p.y} ${m} ${q.y} ${x2} ${q.y}`;
      tx = m - 20; ty = (p.y + q.y) / 2 + 5;
    }
    const text = o.t ? `<text x="${tx}" y="${ty}" class="dg-edge">${o.t}</text>` : '';
    return `<path d="${d}" class="dg-line"${o.d ? ' stroke-dasharray="2 6"' : ''} marker-end="url(#${mark})"${o.both ? ` marker-start="url(#${mark})"` : ''}/>${text}`;
  }).join('');

  const items = nodes.map(([id, label, ic]) => {
    const { x, y } = at[id];
    return `<rect x="${x - half}" y="${y - half + 3}" width="${BOX}" height="${BOX}" rx="14" fill="#17171c" fill-opacity=".16"/>
      <rect x="${x - half}" y="${y - half}" width="${BOX}" height="${BOX}" rx="14" fill="#fff"/>
      ${icon(ic, { x: x - 13, y: y - 13, size: 26, color: '#17171c' })}
      <text x="${x}" y="${y + half + 18}" class="dg-label">${label}</text>`;
  }).join('');

  return `<svg class="diagram" viewBox="0 0 ${W} ${H}" role="img" aria-label="Architecture diagram of ${project.name}: ${nodes.map((n) => n[1]).join(', ')}">
    <defs><marker id="${mark}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M1 1L8 5L1 9" fill="none" stroke="#17171c" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>
    <rect width="${W}" height="${H}" fill="${color}"/>${boxes}${lines}${items}</svg>`;
}
