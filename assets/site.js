{
  document.documentElement.classList.add('js');

  // mobile menu
  const mt = document.querySelector('.mt'), nav = document.querySelector('header nav');
  if (mt && nav) {
    mt.addEventListener('click', () => {
      const on = nav.classList.toggle('on');
      mt.setAttribute('aria-expanded', on);
    });
    nav.addEventListener('click', e => { if (e.target.closest('a')) nav.classList.remove('on'); });
  }

  // reveal on scroll
  const items = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.12 });
    items.forEach(el => io.observe(el));
  } else items.forEach(el => el.classList.add('in'));

  // topographic contour lines behind dark heroes
  const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  document.querySelectorAll('svg.topo').forEach((svg, n) => {
    const r = rnd(97 + n * 13);
    const centers = [[1250, 420], [120, 680], [640, 120]];
    let d = '';
    centers.forEach(([cx, cy], ci) => {
      const ph = [r() * 6.28, r() * 6.28, r() * 6.28];
      for (let k = 1; k <= 16; k++) {
        const base = 22 * k + ci * 4;
        let p = '';
        for (let i = 0; i <= 72; i++) {
          const a = i / 72 * Math.PI * 2;
          const w = 1 + 0.18 * Math.sin(3 * a + ph[0] + k * 0.15) + 0.1 * Math.sin(5 * a + ph[1]) + 0.06 * Math.sin(2 * a + ph[2] + k * 0.3);
          const x = cx + Math.cos(a) * base * w * 1.25, y = cy + Math.sin(a) * base * w;
          p += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
        }
        d += p + 'Z';
      }
    });
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', d);
    svg.appendChild(path);
  });

  // project filters
  const fbar = document.querySelector('.filters');
  if (fbar) {
    fbar.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      fbar.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
      const s = b.dataset.f;
      document.querySelectorAll('.pgrid .pc').forEach(c => { c.hidden = s !== 'all' && c.dataset.s !== s; });
    });
  }

  // lightbox for project photos
  const lb = document.querySelector('.lb');
  if (lb) {
    const im = lb.querySelector('img');
    document.querySelectorAll('.gal button').forEach(b => b.addEventListener('click', () => {
      const i = b.querySelector('img'); im.src = i.src; im.alt = i.alt; lb.classList.add('on');
    }));
    lb.addEventListener('click', () => lb.classList.remove('on'));
    addEventListener('keydown', e => { if (e.key === 'Escape') lb.classList.remove('on'); });
  }

  // contact form: opens the visitor's email app with the message filled in
  const f = document.getElementById('cform');
  if (f) f.addEventListener('submit', e => {
    e.preventDefault();
    const v = id => (document.getElementById(id).value || '').trim();
    const note = document.getElementById('fnote');
    if (!v('f-name') || !v('f-email') || !v('f-msg')) { note.hidden = false; note.textContent = f.dataset.req; return; }
    const body = v('f-msg') + '\n\n' + v('f-name') + (v('f-company') ? ', ' + v('f-company') : '') + '\n' + v('f-email');
    location.href = 'mailto:Info@ekc.net?subject=' + encodeURIComponent(f.dataset.subj + ' – ' + v('f-name')) + '&body=' + encodeURIComponent(body);
    note.hidden = false; note.textContent = f.dataset.ok;
  });
}
