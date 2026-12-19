/* Геопорталы — мобильная (_smart) версия агрегатора.
   Меню выбора порталов сворачивается в серый квадратик со стрелкой;
   порталы открываются в iframe на весь экран. */
(function () {
  let portals = [];
  let currentId = null;

  const els = {
    toggle: document.getElementById('menu-toggle'),
    panel: document.getElementById('menu-panel'),
    scrim: document.getElementById('scrim'),
    portals: document.getElementById('portals'),
    frame: document.getElementById('frame'),
  };

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c];
    });
  }

  function openMenu() {
    els.panel.classList.add('show');
    els.scrim.classList.add('show');
    els.toggle.classList.add('open');
  }
  function closeMenu() {
    els.panel.classList.remove('show');
    els.scrim.classList.remove('show');
    els.toggle.classList.remove('open');
  }
  function toggleMenu() {
    if (els.panel.classList.contains('show')) closeMenu(); else openMenu();
  }

  els.toggle.addEventListener('click', toggleMenu);
  els.scrim.addEventListener('click', closeMenu);

  async function loadPortals() {
    const r = await fetch('data/portals.json');
    const j = await r.json();
    portals = j.portals || [];
    renderMenu();
    if (portals.length) openPortal(portals[0].id); // первый портал сразу
  }

  function renderMenu() {
    els.portals.innerHTML = '';
    portals.forEach((p, i) => {
      const a = document.createElement('a');
      a.className = 'portal-item' + (p.id === currentId ? ' active' : '');
      a.href = '#';
      a.innerHTML = '<span class="num">' + (i+1) + '</span><span class="name">' + esc(p.name) + '</span>';
      a.addEventListener('click', (e) => {
        e.preventDefault();
        openPortal(p.id);
        closeMenu();
      });
      els.portals.appendChild(a);
    });
  }

  function openPortal(id) {
    currentId = id;
    const p = portals.find(x => x.id === id);
    if (!p) return;
    // dir — относительный путь к папке портала из каталога /site_smart
    els.frame.src = p.dir + '/' + (p.entry || 'index.html');
    renderMenu();
  }

  loadPortals();
})();
