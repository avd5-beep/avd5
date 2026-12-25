/* Лигренок — фото талисмана по городам мира.
   Полная логика: данные городов из data/cities.json, фото из data/photos/<city>/;
   загрузка фото админом через POST /api/upload (Python-бэкенд).
   На GitHub Pages (статике) работает просмотр, загрузка — на бэкенде. */
(function(){
  'use strict';

  // ---- константы ----
  var MAP_CENTER = [30, 20];
  var MAP_ZOOM = 2;

  // ---- элементы ----
  var map = L.map('map', {zoomControl:true}).setView(MAP_CENTER, MAP_ZOOM);
  map.setMaxZoom(18);
  L.control.zoom({position:'topright'}).addTo(map);

  var cities = [];
  var cityMarkers = {};   // id -> marker
  var cityPhotos = {};    // id -> [url,...]
  var currentCity = null; // id, для контекстного меню
  var galIndex = 0;
  var galCity = null;

  // ---- базовые слои (подложка) ----
  var OSMTiles = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19, subdomains:'abc', attribution:'© OpenStreetMap contributors'
  }).addTo(map);

  // ---- SVG-иконка «мордочка лигра» ----
  var LIGRENOK_SVG = '<svg viewBox="0 0 64 64" width="34" height="34" xmlns="http://www.w3.org/2000/svg">' +
    '<circle cx="32" cy="32" r="30" fill="#f0a626" stroke="#8a5a00" stroke-width="2"/>' +
    '<circle cx="20" cy="26" r="5" fill="#fff"/><circle cx="21.5" cy="26.5" r="2.4" fill="#222"/>' +
    '<circle cx="44" cy="26" r="5" fill="#fff"/><circle cx="42.5" cy="26.5" r="2.4" fill="#222"/>' +
    '<path d="M24 40 Q32 48 40 40" stroke="#7a4c00" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    '<path d="M10 18 L22 10 L16 22 Z" fill="#d98a12"/>' +
    '<path d="M54 18 L42 10 L48 22 Z" fill="#d98a12"/>' +
    '<circle cx="14" cy="22" r="1.6" fill="#3a2400"/><circle cx="50" cy="22" r="1.6" fill="#3a2400"/>' +
    '</svg>';
  function ligrenokIcon(){
    return L.divIcon({ className:'', html: LIGRENOK_SVG, iconSize:[34,34], iconAnchor:[17,17], popupAnchor:[0,-16] });
  }

  // ---- helpers ----
  function esc(s){ return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function toast(msg, ms){
    var t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toast._h); toast._h = setTimeout(function(){ t.classList.remove('show'); }, ms||2600);
  }

  // ---- данные фото города ----
  function photoBase(cityId){ return 'data/photos/' + cityId; }

  function loadCityPhotos(city, cb){
    // Ожидаем JSON-манифест города: { files: ["name1.jpg",...] }
    fetch(photoBase(city.id) + '/manifest.json')
      .then(r => { if(!r.ok) throw new Error('no manifest'); return r.json(); })
      .then(j => cb((j.files||[]).map(f => photoBase(city.id) + '/' + f)))
      .catch(() => cb([]));
  }

  // ---- загрузка городов и отрисовка ----
  function renderCity(city){
    var m = L.marker([city.lat, city.lon], {
      icon: ligrenokIcon(),
      title: city.name
    });
    var label = L.marker([city.lat, city.lon + 0.32], {
      icon: L.divIcon({ className:'', html:'<div class="city-label">'+esc(city.name)+'</div>', iconSize:[0,0] }),
      interactive:false
    });
    m.addTo(map);
    label.addTo(map);

    // клик — галерея (если есть фото)
    m.on('click', function(){ openGallery(city.id); });
    // ПКМ — контекстное меню
    m.on('contextmenu', function(e){
      L.DomEvent.stop(e.originalEvent);
      showCtxMenu(city.id, e.latlng, e.originalEvent);
    });

    cityMarkers[city.id] = { marker:m, label:label, hasPhoto:false };
    loadCityPhotos(city, function(urls){
      cityPhotos[city.id] = urls;
      if(urls.length){
        var lbl = label.getElement ? label.getElement() : null;
        var lblEl = document.querySelector('.city-label');
        // обновить класс подписи — по id сложно через divIcon; храним флаг
        cityMarkers[city.id].hasPhoto = true;
        // добавим маленькое превью-фото рядом (миниатюра)
        var thumb = L.marker([city.lat, city.lon + 0.32], {
          icon: L.divIcon({ className:'', html:'<img src="'+urls[0]+'" style="width:30px;height:30px;object-fit:cover;border-radius:6px;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.6)">', iconSize:[30,30], iconAnchor:[0,0] }),
          interactive:false
        });
        thumb.addTo(map);
      }
    });
  }

  function renderAll(){
    cities.forEach(renderCity);
  }

  // ---- контекстное меню ----
  var ctxMenu = document.getElementById('ctxMenu');
  var ctxCityEl = document.getElementById('ctxCity');
  function hideCtx(){ ctxMenu.classList.remove('show'); }
  function showCtxMenu(cityId, latlng, ev){
    currentCity = cityId;
    var c = cities.find(x => x.id === cityId);
    ctxCityEl.textContent = c ? c.name : 'Город';
    var has = !!(cityPhotos[cityId] && cityPhotos[cityId].length);
    document.getElementById('ctxView').disabled = !has;
    // позиционируем в точке мыши
    ctxMenu.style.left = ev.clientX + 'px';
    ctxMenu.style.top = ev.clientY + 'px';
    ctxMenu.classList.add('show');
  }
  // закрыть по клику вне
  document.addEventListener('click', function(e){
    if(!ctxMenu.contains(e.target)) hideCtx();
  });
  document.addEventListener('contextmenu', function(e){
    if(!ctxMenu.contains(e.target)) hideCtx();
  });

  document.getElementById('ctxUpload').addEventListener('click', function(){
    hideCtx();
    if(!isAdmin()){ toast('Требуется вход администратора'); openLogin(); return; }
    uploadPhoto(currentCity);
  });
  document.getElementById('ctxView').addEventListener('click', function(){
    hideCtx(); openGallery(currentCity);
  });

  // ---- авторизация ----
  var isAdminState = false;
  function isAdmin(){ return isAdminState; }
  function refreshAdminUI(){
    document.getElementById('adminPanel').style.display = isAdminState ? 'flex' : 'none';
    document.getElementById('loginBtn').style.display = isAdminState ? 'none' : 'inline-block';
  }
  function openLogin(){ document.getElementById('loginModal').classList.add('show'); }
  document.getElementById('loginBtn').addEventListener('click', openLogin);
  document.getElementById('cancelBtn').addEventListener('click', function(){ document.getElementById('loginModal').classList.remove('show'); });
  function doLogin(){
    var u = document.getElementById('loginUser').value.trim();
    var p = document.getElementById('loginPass').value;
    fetch('/api/login', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({user:u, pass:p}) })
      .then(r => r.json())
      .then(j => {
        if(j.ok){ isAdminState = true; refreshAdminUI(); document.getElementById('loginModal').classList.remove('show'); toast('Добро пожаловать, '+u); }
        else { var e=document.getElementById('loginErr'); e.textContent = j.error || 'Неверные данные'; e.style.display='block'; }
      })
      .catch(function(){ var e=document.getElementById('loginErr'); e.textContent='Сервер недоступен'; e.style.display='block'; });
  }
  document.getElementById('loginBtn2').addEventListener('click', doLogin);
  document.getElementById('loginPass').addEventListener('keydown', function(e){ if(e.key==='Enter') doLogin(); });
  document.getElementById('logoutBtn').addEventListener('click', function(){
    isAdminState=false; refreshAdminUI();
    fetch('/api/logout',{method:'POST'}).catch(function(){});
  });

  // ---- загрузка фото ----
  function uploadPhoto(cityId){
    // file input динамически
    var inp = document.createElement('input');
    inp.type='file'; inp.accept='image/*'; inp.multiple=false;
    inp.onchange = function(){
      var f = inp.files[0];
      if(!f) return;
      var fd = new FormData();
      fd.append('city', cityId);
      fd.append('photo', f);
      toast('Загружаю…', 1200);
      fetch('/api/upload', { method:'POST', body: fd })
        .then(r => r.json())
        .then(j => {
          if(j.ok){ toast('Фото сохранено'); refreshCityPhotos(cityId); }
          else toast(j.error || 'Ошибка загрузки');
        })
        .catch(function(){ toast('Сервер недоступен'); });
    };
    inp.click();
  }

  function refreshCityPhotos(cityId){
    var c = cities.find(x => x.id === cityId);
    if(!c) return;
    loadCityPhotos(c, function(urls){
      cityPhotos[cityId] = urls;
      // обновить превью при необходимости
      if(urls.length && cityMarkers[cityId]){
        cityMarkers[cityId].hasPhoto = true;
      }
    });
  }

  // ---- галерея ----
  function openGallery(cityId){
    var urls = cityPhotos[cityId] || [];
    if(!urls.length){ toast('Фото пока нет'); return; }
    galCity = cityId; galIndex = 0;
    var c = cities.find(x => x.id === cityId);
    document.getElementById('galTitle').textContent = c ? c.name : cityId;
    document.getElementById('gallery').classList.add('show');
    showGalImage();
  }
  function showGalImage(){
    var urls = cityPhotos[galCity] || [];
    if(!urls.length) return;
    document.getElementById('galImg').src = urls[galIndex];
    document.getElementById('galCount').textContent = (galIndex+1) + ' / ' + urls.length;
    document.getElementById('galPrev').disabled = galIndex <= 0;
    document.getElementById('galNext').disabled = galIndex >= urls.length-1;
  }
  document.getElementById('galPrev').addEventListener('click', function(){ if(galIndex>0){galIndex--; showGalImage();} });
  document.getElementById('galNext').addEventListener('click', function(){ var u=cityPhotos[galCity]||[]; if(galIndex<u.length-1){galIndex++; showGalImage();} });
  document.getElementById('galClose').addEventListener('click', function(){ document.getElementById('gallery').classList.remove('show'); });
  document.getElementById('gallery').addEventListener('click', function(e){ if(e.target===this) this.classList.remove('show'); });
  // клик по фото — увеличить (полноэкранно уже; повторный клик — закрыть либо увеличить масштаб)
  document.getElementById('galImg').addEventListener('click', function(){ this.classList.toggle('big'); });

  // ---- инициализация ----
  // Пробуем бэкенд API (с фото), иначе — статический cities.json.
  fetch('/api/cities')
    .then(r => { if(!r.ok) throw new Error('no api'); return r.json(); })
    .then(j => { cities = (j.cities || []); renderAll(); })
    .catch(function(){
      // статическая версия (GitHub Pages)
      fetch('data/cities.json')
        .then(r => r.json())
        .then(j => { cities = (j.cities || []); renderAll(); })
        .catch(function(){ toast('Не удалось загрузить города'); });
    });

  refreshAdminUI();
})();
