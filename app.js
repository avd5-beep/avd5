/* Геопорталы — агрегатор (СТАТИЧЕСКАЯ версия для GitHub Pages).
   GitHub Pages не выполняет Python, поэтому:
   - список порталов берётся из локального файла portals.json;
   - порталы открываются в iframe по относительным путям к их index.html;
   - вход/смена названий/загрузка отключены (нужен серверный Python).
*/
(function () {
  let portals = [];
  let currentId = null;

  const els = {
    portals: document.getElementById('portals'),
    empty: document.getElementById('empty'),
    frameWrap: document.getElementById('frame-wrap'),
    frame: document.getElementById('frame'),
    loginLink: document.getElementById('loginLink'),
    adminBtn: document.getElementById('adminBtn'),
    loginModal: document.getElementById('loginModal'),
    admin: document.getElementById('admin'),
  };

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c];
    });
  }

  // ---------- меню ----------
  async function loadPortals() {
    const r = await fetch('data/portals.json');
    const j = await r.json();
    portals = j.portals || [];
    renderMenu();
  }

  function renderMenu() {
    els.portals.innerHTML = '';
    portals.forEach((p, i) => {
      const a = document.createElement('a');
      a.className = 'portal-item' + (p.id === currentId ? ' active' : '');
      a.href = '#';
      a.innerHTML = '<span class="num">' + (i+1) + '</span>' + esc(p.name);
      a.addEventListener('click', (e) => { e.preventDefault(); openPortal(p.id); });
      els.portals.appendChild(a);
    });
  }

  function openPortal(id) {
    currentId = id;
    const p = portals.find(x => x.id === id);
    if (!p) return;
    els.empty.style.display = 'none';
    els.frameWrap.style.display = 'block';
    // относительный путь к index.html внутри папки портала
    els.frame.src = p.dir + '/' + (p.entry || 'index.html');
    renderMenu();
  }

  function showAdminOff() {
    // В GitHub Pages админки нет — показываем сообщение.
    if (els.loginModal) {
      alert('На GitHub Pages админ-панель неактивна: нужен Python-бэкенд.\n\nЗагружайте новые порталы и меняйте названия в Python-версии сайта.');
    }
  }

  // ---------- init ----------
  loadPortals();

  if (els.loginLink) els.loginLink.addEventListener('click', (e) => { e.preventDefault(); showAdminOff(); });
  if (els.adminBtn) els.adminBtn.addEventListener('click', showAdminOff);
})();
