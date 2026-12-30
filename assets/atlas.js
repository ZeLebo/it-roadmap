(() => {
  'use strict';
  const KEY = 'it-roadmap-v1'; // Existing checkmarks remain valid after redesign.
  const by = id => document.getElementById(id);
  const nodes = [...document.querySelectorAll('.stage-node')];
  const stages = [...document.querySelectorAll('.stage')];
  const checks = [...document.querySelectorAll('.check input')];
  const edges = [...document.querySelectorAll('[data-edge]')];
  let index = 0, storage = true, saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch { storage = false; }
  checks.forEach(c => c.checked = saved[c.id] === true);
  const done = s => [...s.querySelectorAll('input[type=checkbox]')].every(c => c.checked);
  function firstIncomplete() { const n = stages.findIndex(s => !done(s)); return n === -1 ? stages.length - 1 : n; }
  function draw() {
    const completed = stages.map(done), total = completed.filter(Boolean).length;
    by('completed-count').textContent = total;
    by('progress-fill').style.width = `${total / stages.length * 100}%`;
    by('progress-track').setAttribute('aria-valuenow', String(total));
    stages.forEach((stage, i) => {
      const boxes = [...stage.querySelectorAll('input[type=checkbox]')], n = boxes.filter(c => c.checked).length;
      stage.hidden = i !== index;
      stage.classList.toggle('complete', completed[i]);
      stage.querySelector('.status').textContent = completed[i] ? 'Этап пройден' : `${n} из ${boxes.length} навыков`;
      nodes[i].classList.toggle('done', completed[i]);
      nodes[i].setAttribute('aria-label', `${nodes[i].querySelector('strong').textContent}, ${i === index ? 'выбранный этап' : completed[i] ? 'пройдено' : n ? 'начато' : 'впереди'}`);
      if (i === index) nodes[i].setAttribute('aria-current', 'step'); else nodes[i].removeAttribute('aria-current');
    });
    edges.forEach((edge, i) => {
      edge.classList.toggle('done', completed[i]);
      edge.classList.toggle('active', i === index && !completed[i]);
    });
    by('prev').disabled = index === 0;
    by('next').disabled = index === stages.length - 1;
    by('continue').textContent = total === stages.length ? 'Повторить' : 'Продолжить';
    try { if (storage) localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(checks.map(c => [c.id, c.checked])))); } catch { storage = false; }
    by('storage-note').textContent = storage ? 'Прогресс сохранён в этом браузере.' : 'Локальное сохранение недоступно.';
  }
  function open(i, record = true) {
    index = Math.max(0, Math.min(stages.length - 1, i));
    draw();
    by('lesson').scrollTop = 0;
    if (record) { history.replaceState(null, '', `#s${nodes[index].dataset.nav}`); if (matchMedia('(max-width: 1050px)').matches) by('lesson').scrollIntoView({block: 'start'}); }
  }
  nodes.forEach((node, i) => node.addEventListener('click', () => open(i)));
  checks.forEach(c => c.addEventListener('change', draw));
  by('prev').addEventListener('click', () => open(index - 1));
  by('next').addEventListener('click', () => open(index + 1));
  by('continue').addEventListener('click', () => open(firstIncomplete()));
  by('reset').addEventListener('click', () => { if (confirm('Сбросить отметки карты?')) { checks.forEach(c => c.checked = false); open(0); } });
  const readHash = () => { const m = location.hash.match(/^#s(0[0-9])$/); open(m ? Number(m[1]) : firstIncomplete(), false); };
  window.addEventListener('hashchange', readHash);
  readHash();
})();
