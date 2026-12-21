{
  const root = document.documentElement;
  root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // phone menu
  const mt = document.querySelector('.mt'), nav = document.getElementById('sheets');
  if (mt && nav) mt.addEventListener('click', () => {
    const on = nav.classList.toggle('on');
    mt.setAttribute('aria-expanded', on);
  });

  // page-to-page: slide the sheet out before going to the next one
  const go = href => {
    if (reduce) { location.href = href; return; }
    root.classList.add('leave');
    setTimeout(() => { location.href = href; }, 200);
  };
  addEventListener('pageshow', () => root.classList.remove('leave'));
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target) return;
    const href = a.getAttribute('href');
    if (/^(https?:|mailto:|tel:|#)/.test(href)) return;
    e.preventDefault(); go(a.href);
  });

  // keyboard arrows and swipes move between pages
  const rtl = root.dir === 'rtl';
  const nextA = document.querySelector('.pager a.next'), prevA = document.querySelector('.pager a.prev');
  addEventListener('keydown', e => {
    if (e.target.closest('input,textarea,select,button') || e.altKey || e.metaKey || e.ctrlKey) return;
    if (document.querySelector('.lb.on')) return;
    const fwd = rtl ? 'ArrowLeft' : 'ArrowRight', back = rtl ? 'ArrowRight' : 'ArrowLeft';
    if (e.key === fwd && nextA) go(nextA.href);
    if (e.key === back && prevA) go(prevA.href);
  });
  let sx = null, sy = null;
  addEventListener('touchstart', e => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; }, { passive: true });
  addEventListener('touchend', e => {
    if (sx === null) return;
    const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy; sx = null;
    if (Math.abs(dx) < 90 || Math.abs(dx) < Math.abs(dy) * 2) return;
    if (e.target.closest('.filters,form,.gal')) return;
    const toNext = rtl ? dx > 0 : dx < 0;
    const a = toNext ? nextA : prevA; if (a) go(a.href);
  }, { passive: true });

  // project filters
  const fbar = document.querySelector('.filters');
  if (fbar) fbar.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    fbar.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    const s = b.dataset.f;
    document.querySelectorAll('.pgrid .pc').forEach(c => { c.hidden = s !== 'all' && c.dataset.s !== s; });
  });

  // photo lightbox
  const lb = document.querySelector('.lb');
  if (lb) {
    const im = lb.querySelector('img');
    document.querySelectorAll('.gal button').forEach(b => b.addEventListener('click', () => {
      const i = b.querySelector('img'); im.src = i.src; im.alt = i.alt; lb.classList.add('on');
    }));
    lb.addEventListener('click', () => lb.classList.remove('on'));
    addEventListener('keydown', e => { if (e.key === 'Escape') lb.classList.remove('on'); });
  }

  // contact form: sends the message to info@ekc-egypt.com through FormSubmit; if that fails, opens the visitor's email app instead
  const f = document.getElementById('cform');
  if (f) f.addEventListener('submit', async e => {
    e.preventDefault();
    const v = id => (document.getElementById(id).value || '').trim();
    const note = document.getElementById('fnote'), btn = f.querySelector('button[type=submit]');
    const say = m => { note.hidden = false; note.textContent = m; };
    if (!v('f-name') || !v('f-email') || !v('f-msg')) { say(f.dataset.req); return; }
    if (f.querySelector('.hp') && f.querySelector('.hp').value) return;
    const subject = f.dataset.subj + ' – ' + v('f-name');
    btn.disabled = true; say(f.dataset.wait);
    try {
      const r = await fetch('https://formsubmit.co/ajax/info@ekc-egypt.com', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name: v('f-name'), company: v('f-company'), email: v('f-email'), message: v('f-msg'), _subject: subject, _replyto: v('f-email'), _template: 'table', _captcha: 'false' })
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || String(j.success) === 'false') throw new Error(j.message || r.status);
      say(f.dataset.ok); f.reset();
    } catch (err) {
      say(f.dataset.fail);
      const body = v('f-msg') + '\n\n' + v('f-name') + (v('f-company') ? ', ' + v('f-company') : '') + '\n' + v('f-email');
      location.href = 'mailto:info@ekc-egypt.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    } finally { btn.disabled = false; }
  });
}

// photo panels on the home page (option D): the open panel moves on every few seconds, and a hover or focus opens a panel
{
  const acc = document.querySelector('.acc');
  if (acc) {
    const ps = [...acc.querySelectorAll('.ap')];
    let i = 0, hold = false, t;
    const open = n => { ps.forEach((p, k) => p.classList.toggle('on', k === n)); i = n; };
    const tick = () => { clearTimeout(t); if (!matchMedia('(prefers-reduced-motion: reduce)').matches) t = setTimeout(() => { if (!hold) open((i + 1) % ps.length); tick(); }, 6000); };
    ps.forEach((p, k) => {
      p.addEventListener('mouseenter', () => { hold = true; open(k); });
      p.addEventListener('focus', () => { hold = true; open(k); });
      p.addEventListener('click', e => { if (!p.classList.contains('on')) { e.preventDefault(); e.stopPropagation(); open(k); } }, true);
    });
    acc.addEventListener('mouseleave', () => { hold = false; tick(); });
    tick();
  }
}
