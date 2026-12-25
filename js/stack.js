// Experience: scrolling fills in each card, then slides the next one over it.
{
  const stack = document.getElementById('stack'), cards = [...stack.querySelectorAll('.role')];
  const people = document.getElementById('people');
  people.innerHTML = '<i></i>'.repeat(300);
  // The crowd gathers outwards from the first person.
  const crowd = [...people.children].map((el, i) => ({ el, far: Math.hypot(i % 20, Math.floor(i / 20)) })).sort((a, b) => a.far - b.far).map((x) => x.el);
  const clamp = (n) => Math.max(0, Math.min(1, n));

  const parts = cards.map((card) => ({
    card, sheet: card.firstElementChild,
    count: card.querySelector('[data-count]'),
    steps: card.contains(people) ? crowd : [...card.querySelectorAll('.found li, .chain li')],
    p: -1,
  }));
  const fill = (c, p) => {
    if (p === c.p) return;
    c.p = p;
    c.count.textContent = Math.round(c.count.dataset.count * p);
    const n = Math.round(c.steps.length * p);
    c.steps.forEach((el, i) => el.classList.toggle(c.steps === crowd ? 'in' : 'hit', i < n));
  };

  const pinned = () => getComputedStyle(cards[0]).position === 'sticky';
  let queued = false;
  const update = () => {
    queued = false;
    if (!pinned()) { parts.forEach((c) => { fill(c, 1); c.sheet.style.removeProperty('--cover'); }); return; }
    const top = stack.getBoundingClientRect().top, high = cards[0].offsetHeight, unit = high + parseFloat(getComputedStyle(cards[0]).marginBottom), stay = unit - high;
    parts.forEach((c, i) => {
      const y = -(top + i * unit);
      fill(c, clamp((y + high * .3) / (high * .3 + stay * .7)));
      c.sheet.style.setProperty('--cover', i < cards.length - 1 ? clamp((y - stay) / high).toFixed(3) : 0);
    });
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  update();
}
