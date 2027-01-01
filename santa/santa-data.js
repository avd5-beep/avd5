// ============================================================
//  РЕЗИДЕНЦИИ ДЕДОВ МОРОЗОВ — данные геопортала
//  Новогодние / рождественские персонажи разных стран мира.
//  Координаты — столица государства (WGS84, EPSG:4326).
//  Аватарка (emoji-иконка) рисуется рядом со столицей.
//  ЛКМ по аватарке — краткая информация о персонаже.
// ============================================================

window.SANTAS = window.SANTAS || {};

// Вид карты по умолчанию
SANTAS.CENTER = [28, 22];
SANTAS.ZOOM = 2;

// Континенты (для фильтра-слоёв и цветовых групп)
SANTAS.CONTINENTS = [
  { id:'europe', name:'Европа',   color:'#3a86c8' },
  { id:'asia',   name:'Азия',     color:'#e67e22' },
  { id:'amer',   name:'Америка',  color:'#27ae60' },
  { id:'africa', name:'Африка',   color:'#c0392b' },
  { id:'oceania',name:'Океания',  color:'#8e44ad' },
];

// ---- Персонажи ----------------
// { id, name, country, capital, lat, lon, residence, emoji, color, continent, desc }
SANTAS.CHARACTERS = [
  // ---------- ЕВРОПА ----------
  { id:'dedmoroz', name:'Дед Мороз', country:'Россия', capital:'Москва', lat:55.75, lon:37.62, residence:'Великий Устюг', emoji:'🎅', color:'#3a86c8', continent:'europe',
    desc:'Славянский волшебник с белой бородой и посохом, приносит подарки под Новый год. Резиденция — Великий Устюг.' },
  { id:'dziedmaroz', name:'Дзед Мароз', country:'Беларусь', capital:'Минск', lat:53.90, lon:27.56, residence:'Беловежская пуща', emoji:'🎅', color:'#3a86c8', continent:'europe',
    desc:'Белорусский Дед Мороз. Живёт в Беловежской пуще, разъезжает на санях с внучкой Снегурочкой.' },
  { id:'didmaroz', name:'Дід Мороз', country:'Украина', capital:'Киев', lat:50.45, lon:30.52, residence:'—', emoji:'🎅', color:'#3a86c8', continent:'europe',
    desc:'Украинский Дед Мороз. В стране также отмечают праздник Святого Николая (19), подарки приносит Святой Миколай.' },
  { id:'joulupukki', name:'Йоулупукки', country:'Финляндия', capital:'Хельсинки', lat:60.17, lon:24.94, residence:'Лапландия (Рованиеми)', emoji:'🎅', color:'#3a86c8', continent:'europe',
    desc:'Финский Санта (Joulupukki) из Лапландии. Подарки приносит ночью, живёт на горе Корватунтури.' },
  { id:'jultomten', name:'Юльтомтен', country:'Швеция', capital:'Стокгольм', lat:59.33, lon:18.07, residence:'—', emoji:'🎅', color:'#3a86c8', continent:'europe',
    desc:'Шведский рождественский гном (Jultomten) с красным колпаком. Ходит из дома в дом и оставляет подарки.' },
  { id:'julenissen', name:'Юлениссен', country:'Норвегия', capital:'Осло', lat:59.91, lon:10.75, residence:'—', emoji:'🎅', color:'#3a86c8', continent:'europe',
    desc:'Норвежский Санта (Julenissen). По легенде живёт в горах, приносит подарки в чулок.' },
  { id:'julemanden', name:'Юлеманден', country:'Дания', capital:'Копенгаген', lat:55.68, lon:12.57, residence:'Гренландия', emoji:'🎅', color:'#3a86c8', continent:'europe',
    desc:'Датский Санта (Julemanden). Датчане верят, что он живёт в Гренландии.' },
  { id:'jolasveinar', name:'Йоласвейнары', country:'Исландия', capital:'Рейкьявик', lat:64.15, lon:-21.94, residence:'—', emoji:'🧝', color:'#3a86c8', continent:'europe',
    desc:'Исландские Йольские парни (13 троллей-гномов), по очереди приносят подарки перед Рождеством.' },
  { id:'weihnachtsmann', name:'Вайнахтсман', country:'Германия', capital:'Берлин', lat:52.52, lon:13.40, residence:'—', emoji:'🎅', color:'#3a86c8', continent:'europe',
    desc:'Немецкий Дед Мороз (Weihnachtsmann); подарки также приносит Святой Николай 6 декабря.' },
  { id:'sinterklaas_nl', name:'Синтерклаас', country:'Нидерланды', capital:'Амстердам', lat:52.37, lon:4.90, residence:'—', emoji:'🌍', color:'#3a86c8', continent:'europe',
    desc:'Синтерклаас приезжает на пароходе, раздаёт подарки детям 5 декабря. Помощники — Zwarte Piet.' },
  { id:'perenoel', name:'Пер-Ноэль', country:'Франция', capital:'Париж', lat:48.86, lon:2.35, residence:'—', emoji:'🎅', color:'#3a86c8', continent:'europe',
    desc:'Французский Дед Мороз (Père Noël). Подарки кладёт в обувь у камина; спутник — Пьер Ноэль.' },
  { id:'babbo', name:'Баббо Натале', country:'Италия', capital:'Рим', lat:41.90, lon:12.50, residence:'—', emoji:'🎅', color:'#3a86c8', continent:'europe',
    desc:'Итальянский Санта (Babbo Natale). Подарки также приносит Ла Бефана (6 января) и Святой Николай.' },
  { id:'agiosvasilis', name:'Агиос Василис', country:'Греция', capital:'Афины', lat:37.98, lon:23.73, residence:'—', emoji:'🎅', color:'#3a86c8', continent:'europe',
    desc:'Греческий Дед Мороз (Святой Василий). Подарки приносит 1 января, покровитель нищих.' },
  { id:'svientimikolaj', name:'Св. Миколай', country:'Польша', capital:'Варшава', lat:52.23, lon:21.01, residence:'—', emoji:'🎅', color:'#3a86c8', continent:'europe',
    desc:'Польский Святой Миколай (Święty Mikołaj) приносит подарки 6 декабря, встречается с Гвяздором.' },
  { id:'jezisek', name:'Ежишек', country:'Чехия', capital:'Прага', lat:50.08, lon:14.44, residence:'—', emoji:'👶', color:'#3a86c8', continent:'europe',
    desc:'Чешский «Младенец Иисус» (Ježíšek), который сам кладёт подарки под ёлку в Сочельник.' },
  { id:'mikulas', name:'Микулаш', country:'Венгрия', capital:'Будапешт', lat:47.50, lon:19.04, residence:'—', emoji:'🎅', color:'#3a86c8', continent:'europe',
    desc:'Венгерский Святой Микулаш приносит подарки 6 декабря; 24 числа их дарит Санта.' },
  { id:'moscraciun', name:'Мош Крэчун', country:'Румыния', capital:'Бухарест', lat:44.43, lon:26.10, residence:'—', emoji:'🎅', color:'#3a86c8', continent:'europe',
    desc:'Румынский Дед Мороз (Moș Crăciun). Приносит подарки 25 декабря через окно.' },
  { id:'dyadokolda', name:'Дядо Коледа', country:'Болгария', capital:'София', lat:42.70, lon:23.32, residence:'—', emoji:'🎅', color:'#3a86c8', continent:'europe',
    desc:'Болгарский Дед Мороз (Дядо Коледа) — приносит подарки под Новый год и Рождество.' },
  { id:'dedamraz', name:'Деда Мраз', country:'Сербия', capital:'Белград', lat:44.79, lon:20.45, residence:'—', emoji:'🎅', color:'#3a86c8', continent:'europe',
    desc:'Сербский Дед Мороз (Деда Мраз). Подарки приносит в Божич (Рождество) и Новый год.' },
  { id:'dedamraz_hr', name:'Дед Мраз', country:'Хорватия', capital:'Загреб', lat:45.81, lon:15.98, residence:'—', emoji:'🎅', color:'#3a86c8', continent:'europe',
    desc:'Хорватский Дед Мраз (Djed Mraz). Ближе к Синтерклаасу, приносит подарки 6 декабря.' },
  { id:'kaledusenelis', name:'Калёду Сянялис', country:'Литва', capital:'Вильнюс', lat:54.69, lon:25.28, residence:'—', emoji:'🎅', color:'#3a86c8', continent:'europe',
    desc:'Литовский рождественский дед (Kalėdų Senelis). Подарки приносит в Калёду.' },
  { id:'ziemasvetku', name:'Зимасвэтку вецитис', country:'Латвия', capital:'Рига', lat:56.95, lon:24.11, residence:'—', emoji:'🎅', color:'#3a86c8', continent:'europe',
    desc:'Латвийский рождественский дед (Ziemassvētku vecītis). Приносит подарки в рождественский сочельник.' },
  { id:'jouluvana', name:'Йыулувана', country:'Эстония', capital:'Таллин', lat:59.44, lon:24.75, residence:'—', emoji:'🎅', color:'#3a86c8', continent:'europe',
    desc:'Эстонский рождественский дед (Jõuluvana). Подарки приносит в Йылу (Рождество).' },

  // ---------- АЗИЯ ----------
  { id:'ayazata', name:'Аяз Ата', country:'Казахстан', capital:'Астана', lat:51.17, lon:71.43, residence:'—', emoji:'🎅', color:'#e67e22', continent:'asia',
    desc:'Казахстанский Дед Мороз (Аяз Ата, «Мороз-дед»). Приносит подарки на Новый год, как и в СССР.' },
  { id:'korbobo', name:'Кор Бобо', country:'Узбекистан', capital:'Ташкент', lat:41.31, lon:69.24, residence:'—', emoji:'🎅', color:'#e67e22', continent:'asia',
    desc:'Узбекский Дед Мороз (Кор Бобо). Приезжает в национальной одежде, к нему присоединяется Кор-Киз.' },
  { id:'qarbaba', name:'Гара Баба', country:'Азербайджан', capital:'Баку', lat:40.41, lon:49.87, residence:'—', emoji:'🎅', color:'#e67e22', continent:'asia',
    desc:'Азербайджанский Дед Мороз (Qar Baba). Приносит подарки на Новый год.' },
  { id:'ujinuvgun', name:'Увлин Увгун', country:'Монголия', capital:'Улан-Батор', lat:47.89, lon:106.91, residence:'—', emoji:'🎅', color:'#e67e22', continent:'asia',
    desc:'Монгольский Дед Мороз (Увлин Увгун). Помощница — Зазан Охин (Снегурочка).' },
  { id:'shgd', name:'Шэн Дань Лао Жэнь', country:'Китай', capital:'Пекин', lat:39.90, lon:116.40, residence:'—', emoji:'🎅', color:'#e67e22', continent:'asia',
    desc:'Китайский Дед Мороз (圣诞老人). Подарки — под Новый год, также отмечают праздник Праздник весны.' },
  { id:'santa_jp', name:'Санта (Одзи-сан)', country:'Япония', capital:'Токио', lat:35.68, lon:139.69, residence:'—', emoji:'🎅', color:'#e67e22', continent:'asia',
    desc:'Японский Санта (聖夜 / Одзи-сан). Его офис — в Северном Полюсе, подарки приносит ночью.' },
  { id:'santa_kr', name:'Санта', country:'Южная Корея', capital:'Сеул', lat:37.57, lon:126.98, residence:'—', emoji:'🎅', color:'#e67e22', continent:'asia',
    desc:'Корейский Санта (산타). Всё чаще приносит подарки на Рождество, особенно в городах.' },
  { id:'thovlis', name:'Товлис Бабуа', country:'Грузия', capital:'Тбилиси', lat:41.72, lon:44.79, residence:'—', emoji:'🎅', color:'#e67e22', continent:'asia',
    desc:'Грузинский Дед Мороз (Товлис Бабуа, «Снежный дед»). Приносит подарки на Новый год.' },
  { id:'dzmerpap', name:'Дзмер Пап', country:'Армения', capital:'Ереван', lat:40.18, lon:44.51, residence:'—', emoji:'🎅', color:'#e67e22', continent:'asia',
    desc:'Армянский Дед Мороз (Ձմեռ Պապ). Приносит подарки на Новый год и Рождество.' },
  { id:'noelbaba', name:'Ноэль Баба', country:'Турция', capital:'Анкара', lat:39.93, lon:32.86, residence:'Мира (Демре)', emoji:'🎅', color:'#e67e22', continent:'asia',
    desc:'Турецкий «Ноэль Баба» — прообраз Санты. Святой Николай из Миры дарит подарки 6 декабря.' },

  // ---------- АМЕРИКА ----------
  { id:'santa_us', name:'Санта-Клаус', country:'США', capital:'Вашингтон', lat:38.91, lon:-77.04, residence:'Северный полюс', emoji:'🎅', color:'#27ae60', continent:'amer',
    desc:'Американский Санта-Клаус. По легенде живёт на Северном полюсе, приносит подарки в рождественскую ночь.' },
  { id:'santa_ca', name:'Санта-Клаус', country:'Канада', capital:'Оттава', lat:45.42, lon:-75.70, residence:'—', emoji:'🎅', color:'#27ae60', continent:'amer',
    desc:'Канадский Санта-Клаус. Почта Canada Post имеет специальные ящики для писем Санте.' },
  { id:'papainoel_mx', name:'Санта-Клаус', country:'Мексика', capital:'Мехико', lat:19.43, lon:-99.13, residence:'—', emoji:'🎅', color:'#27ae60', continent:'amer',
    desc:'Мексиканский Санта-Клаус. Подарки чаще приносит в Рождество, впереди — волхвы (Рейес Магос).' },
  { id:'viejitopascuero', name:'Вьехито Паскуэро', country:'Чили', capital:'Сантьяго', lat:-33.45, lon:-70.67, residence:'—', emoji:'🎅', color:'#27ae60', continent:'amer',
    desc:'Чилийский «Рождественский дед» (Viejito Pascuero). Подарки приносит ночью 24 декабря.' },
  { id:'papa_noel_ar', name:'Папа Ноэль', country:'Аргентина', capital:'Буэнос-Айрес', lat:-34.60, lon:-58.38, residence:'—', emoji:'🎅', color:'#27ae60', continent:'amer',
    desc:'Аргентинский Папа Ноэль. Приносит подарки в тёплое рождество, часто в шортах.' },
  { id:'papainoel_co', name:'Папа Ноэль', country:'Колумбия', capital:'Богота', lat:4.71, lon:-74.07, residence:'—', emoji:'🎅', color:'#27ae60', continent:'amer',
    desc:'Колумбийский «Папа Ноэль» — аналог Санты. Подарки приносит в рождественскую ночь.' },
  { id:'papainoel_br', name:'Папай Ноэль', country:'Бразилия', capital:'Бразилиа', lat:-15.79, lon:-47.88, residence:'—', emoji:'🎅', color:'#27ae60', continent:'amer',
    desc:'Бразильский Санта (Papai Noel). В жаркое Рождество ходит в рубашке, иногда на сёрфе.' },

  // ---------- АФРИКА ----------
  { id:'babanoel_eg', name:'Баба Ноэль', country:'Египет', capital:'Каир', lat:30.04, lon:31.24, residence:'—', emoji:'🎅', color:'#c0392b', continent:'africa',
    desc:'Египетский Баба Ноэль. Подарки приносит на коптское Рождество 7 января.' },
  { id:'santa_za', name:'Санта-Клаус', country:'ЮАР', capital:'Претория', lat:-25.75, lon:28.19, residence:'—', emoji:'🎅', color:'#c0392b', continent:'africa',
    desc:'Южноафриканский Санта-Клаус. Лето в Рождество, поэтому он приезжает в коротких шортах.' },

  // ---------- ОКЕАНИЯ ----------
  { id:'santa_au', name:'Санта-Клаус', country:'Австралия', capital:'Канберра', lat:-35.28, lon:149.13, residence:'—', emoji:'🎅', color:'#8e44ad', continent:'oceania',
    desc:'Австралийский Санта-Клаус. В летнее Рождество его часто рисуют в шортах, на доске для сёрфа.' },
  { id:'santa_nz', name:'Санта-Клаус', country:'Новая Зеландия', capital:'Веллингтон', lat:-41.29, lon:174.78, residence:'—', emoji:'🎅', color:'#8e44ad', continent:'oceania',
    desc:'Новозеландский Санта-Клаус. В тёплое летнее Рождество катается на сёрфе.' },
];
