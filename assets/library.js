(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const get = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const put = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
  const position = document.body.dataset.position || 'tlt-chhayabritta-01-p';
  const old = el('oldmark');
  if (old) {
    const refresh = () => { old.hidden = el('resume').hidden; };
    refresh();
    new MutationObserver(refresh).observe(el('resume'), { attributes: true });
    old.onclick = event => { event.preventDefault(); el('resume').click(); };
  }
  const mark = el('newmark');
  if (mark) {
    const original = mark.getAttribute('href');
    const refresh = () => {
      const last = get('tlt-chhayabritta-last');
      const id = ['02','03'].includes(last) ? last : '01';
      mark.href = original.replace('01/#resume', id + '/#resume');
      mark.hidden = get('tlt-chhayabritta-' + id + '-p') === null;
    };
    refresh();
    addEventListener('pageshow', refresh);
    addEventListener('storage', refresh);
  }
  if (!document.body.classList.contains('novel')) return;
  const night = () => document.body.classList.contains('dark');
  document.body.classList.toggle('dark', get('reader-night') === '1');
  const prose = el('prose');
  if (!prose) return;
  const paragraphs = [...prose.querySelectorAll('p')];
  const bar = document.querySelector('.tools');
  const progress = document.querySelector('progress');
  const offset = () => bar.offsetHeight + 16;
  const current = () => {
    const y = offset();
    const index = paragraphs.findIndex(p => p.getBoundingClientRect().bottom > y);
    return index < 0 ? paragraphs.length - 1 : index;
  };
  const jump = index => {
    if (paragraphs[index]) scrollBy(0, paragraphs[index].getBoundingClientRect().top - offset());
  };
  const update = () => {
    const box = prose.getBoundingClientRect();
    progress.value = Math.min(1, Math.max(0, (offset() - box.top) / Math.max(1, box.height - innerHeight + offset())));
  };
  let size = Number(get('reader-size')) || 21;
  function resize(delta) {
    const keep = prose.getBoundingClientRect().top <= offset();
    const idx = current();
    size = Math.min(34, Math.max(16, size + delta));
    prose.style.setProperty('--size', size + 'px');
    if (delta) put('reader-size', size);
    if (keep) jump(idx);
    update();
  }
  resize(0);
  el('sm').onclick = () => resize(-2);
  el('lg').onclick = () => resize(2);
  const label = () => { el('mode').textContent = night() ? 'দিন' : 'রাত'; };
  label();
  el('mode').onclick = () => {
    document.body.classList.toggle('dark');
    put('reader-night', night() ? '1' : '0');
    label();
  };
  const saved = get(position);
  const resume = el('resumeBook');
  resume.hidden = saved === null || !paragraphs[Number(saved)];
  const restore = () => { jump(Number(saved)); resume.hidden = true; };
  resume.onclick = restore;
  let timer;
  function remember() {
    if (prose.getBoundingClientRect().top <= offset() + 1) {
      put(position, current());
      if (document.body.dataset.chapter) put('tlt-chhayabritta-last', document.body.dataset.chapter);
    }
  }
  addEventListener('scroll', () => {
    update();
    clearTimeout(timer);
    timer = setTimeout(remember, 200);
  }, {passive:true});
  addEventListener('pagehide', remember);
  addEventListener('resize', update);
  document.fonts.ready.then(() => {
    if (location.hash === '#resume' && !resume.hidden) restore();
    update();
  });
})();
