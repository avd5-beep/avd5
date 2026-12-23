// ============================================================================
//  ДУБАЙ — данные искусственных островов (схематичная демонстрационная модель)
//  Площади, стоимость, прибыль — ПРИМЕРОЧНЫЕ ОЦЕНКИ, не официальные данные.
//  Геометрия схематичная (контуры читаются, но не точная геодезия).
// ============================================================================

// --- оценочные стоимостные параметры ($) ---
var COST = {
  infraCostPerHa: 12e6,   // $/га — намыв + инфраструктура государства
  pricePerHa: 60e6,       // $/га — средняя продажа коммерческой недвижимости
  commercialShare: 0.5,   // доля площади острова под коммерческую недвижимость
  devShare: 0.55,         // доля прибыли застройщика
  stateShare: 0.45        // доля прибыли государства
};

// --- шкала времени ---
var YEAR_MIN = 2001;   // год начала первого острова (Palm Jumeirah)
var YEAR_MAX = 2025;

// ---------- вспомогательная геометрия ----------
function _degKm(lat){ return [1/111.32, 1/(111.32*Math.cos(lat*Math.PI/180))]; }
function _kmLL(center, xKm, yKm){ // x — восток, y — север
  var d = _degKm(center[0]);
  return [center[0] + yKm*d[0], center[1] + xKm*d[1]];
}
function _rot(x,y,deg){
  var r=deg*Math.PI/180, c=Math.cos(r), s=Math.sin(r);
  return [x*c - y*s, x*s + y*c];
}

// ---------- генераторы контуров (схематично) ----------

// Пальма: ствол + веер листьев + полумесяц-волнолом
function palmPolygons(center, Lkm, rotDeg){
  var rings = [];
  var N=13;
  var r0=0.10*Lkm;
  // веер листьев
  for(var k=0;k<N;k++){
    var ang = rotDeg - 150 + k*(300/(N-1));
    var wb=0.12*Lkm, wt=0.02*Lkm;
    var quad = [
      [r0, -wb/2], [Lkm, -wt/2], [Lkm, wt/2], [r0, wb/2]
    ].map(function(pt){ var r=_rot(pt[0],pt[1],ang); return _kmLL(center, r[0], r[1]); });
    rings.push(quad);
  }
  // ствол
  var tw=0.11*Lkm, tl=0.38*Lkm;
  var trunk=[
    [-tl, -tw/2], [-tl, tw/2], [0, tw/2], [0, -tw/2]
  ].map(function(pt){ var r=_rot(pt[0],pt[1],rotDeg); return _kmLL(center, r[0], r[1]); });
  rings.push(trunk);
  // полумесяц-волнолом
  var Rb=Lkm*1.08, bw=0.15*Lkm, a0=rotDeg+35, a1=rotDeg+325, step=(a1-a0)/40;
  var outer=[], inner=[];
  for(var a=a0; a<=a1; a+=step){
    var p1=_rot(Rb+bw/2,0,a); outer.push(_kmLL(center,p1[0],p1[1]));
    var p2=_rot(Rb-bw/2,0,a); inner.push(_kmLL(center,p2[0],p2[1]));
  }
  rings.push(outer.concat(inner.reverse()));
  return rings;
}

// Блоб — вытянутый одиночный остров
function blobPolygon(center, Lkm, kx, ky, rotDeg, pts){
  pts = pts || 14;
  var ring=[];
  for(var i=0;i<pts;i++){
    var a=i/pts*2*Math.PI;
    var x=Math.cos(a)*Lkm*kx, y=Math.sin(a)*Lkm*ky;
    var r=_rot(x,y,rotDeg);
    ring.push(_kmLL(center,r[0],r[1]));
  }
  return ring;
}

// Кластер «Мир»: детерминированный массив блобов с этапом появления
function clusterPolys(center, Lkm, fill, count){
  count = count || 30;
  var polys = [];
  var seed = 12345;
  function rnd(){ seed = (seed*1103515245+12345) & 0x7fffffff; return seed/0x7fffffff; }
  for(var i=0;i<count;i++){
    var ang = rnd()*2*Math.PI;
    var rad = Math.sqrt(rnd())*Lkm*0.82;
    var cx = Math.cos(ang)*rad, cy = Math.sin(ang)*rad;
    var s = 0.08*Lkm + rnd()*0.12*Lkm;
    var cpt = _kmLL(center, cx, cy);
    var ring = blobPolygon(cpt, s, 1.0, 0.7, rnd()*360, 7);
    var a = Math.floor(rnd()*(fill - 2003 + 1));
    polys.push({ ring: ring, appear: 2003 + a });
  }
  return polys;
}

// ---------- реестр островов ----------
// type: palm|blob|cluster; com — год старта коммерческой недвижимости (null = только инфраструктура)
var ISLANDS = [
  {
    id:'palm-jumeirah', name:'Palm Jumeirah', type:'palm',
    start: 2001, fill: 2007, com: 2004, area_ha: 557,
    color:'#2f9e44', center:[25.112, 55.139], scaleKm: 2.6, rot: 35, note:'Первая пальма; компания Nakheel'
  },
  {
    id:'palm-jebel-ali', name:'Palm Jebel Ali', type:'palm',
    start: 2002, fill: 2012, com: 2007, area_ha: 1343,
    color:'#e8590c', center:[25.01, 54.98], scaleKm: 4.6, rot: -15, note:'Большая пальма; работы возобновлены в 2023'
  },
  {
    id:'the-world', name:'The World Islands', type:'cluster',
    start: 2003, fill: 2013, com: 2011, area_ha: 840,
    color:'#1971c2', center:[25.223, 55.16], scaleKm: 4.0, rot: 0, note:'Архипелаг из ~300 островов в форме карты мира'
  },
  {
    id:'palm-deira', name:'Palm Deira', type:'palm',
    start: 2004, fill: 2015, com: null, area_ha: 1200,
    color:'#9c36b5', center:[25.34, 55.28], scaleKm: 3.6, rot: 15, note:'Строительство приостановлено; только намыв'
  },
  {
    id:'bluewaters', name:'Bluewaters Island', type:'blob',
    start: 2013, fill: 2018, com: 2018, area_ha: 55,
    color:'#d04b3a', center:[25.08, 55.135], scaleKm: 1.2, rot: 20, kx:1.4, ky:0.8, note:'Остров с колесом обозрения Ain Dubai'
  },
  {
    id:'creek-harbour', name:'Dubai Creek Harbour (Island District)', type:'blob',
    start: 2016, fill: 2025, com: 2020, area_ha: 200,
    color:'#3a86a8', center:[25.2, 55.33], scaleKm: 2.0, rot: -15, kx:1.6, ky:0.7, note:'Намывные территории вдоль Дубай-Крик'
  }
];
