/* CERAMIC OF CAR — Price Calculator, Blueprint CAD, Price Matrix, Cases, Slider & Modal */
(function (global) {
  'use strict';
  const App = (global.CeramicApp = global.CeramicApp || {});

  App.BODY_CLASSES = {
    sedan:     { id: 'sedan',     label: 'Седан / Хэтчбек',   short: 'Седан',       multiplier: 1.0,  blueprint: 'sedan',     len: '~4 885 мм' },
    crossover: { id: 'crossover', label: 'Кроссовер',         short: 'Кроссовер',   multiplier: 1.15, blueprint: 'crossover', len: '~4 950 мм' },
    suv:       { id: 'suv',       label: 'Внедорожник (SUV)', short: 'Внедорожник', multiplier: 1.32, blueprint: 'suv',       len: '~5 218 мм' },
    xl:        { id: 'xl',        label: 'Минивэн / XL',      short: 'Минивэн XL',  multiplier: 1.42, blueprint: 'suv',       len: '~5 380 мм' }
  };

  App.FILM_TIERS = {
    standard: { id: 'standard', name: 'Standard TPU',        spec: '185 мкм · 3 года', subtitle: 'Базовая защита от сколов',          multiplier: 0.85, warranty: '3 года' },
    premium:  { id: 'premium',  name: 'SunTek Ultra / STEK', spec: '200 мкм · 5 лет',  subtitle: 'Выбор студии · самовосстановление', multiplier: 1.0,  warranty: '5 лет' },
    pro:      { id: 'pro',      name: 'SunTek Reaction Pro', spec: '210 мкм · 7 лет',  subtitle: 'Встроенный гидрофоб + макс. глянец', multiplier: 1.14, warranty: '7 лет' }
  };

  App.PAINT_CONDITIONS = {
    new:   { id: 'new',   name: 'Новое авто',        subtitle: 'Из салона · подготовка включена',    basePrice: 0,     extraDays: 0 },
    used:  { id: 'used',  name: 'С пробегом',        subtitle: 'Легкая «паутинка» · 1 этап полировки', basePrice: 45000, extraDays: 1 },
    heavy: { id: 'heavy', name: 'Глубокая коррекция', subtitle: 'Царапины и матовость · 2–3 этапа',   basePrice: 90000, extraDays: 1 }
  };

  App.PPF_ZONES = [
    { id: 'hood',       name: 'Капот',                    basePrice: 120000, risk: true,  front: true,  hotspot: true },
    { id: 'bumper',     name: 'Передний бампер',          basePrice: 115000, risk: true,  front: true,  hotspot: true },
    { id: 'headlights', name: 'Фары',                     basePrice: 35000,  risk: true,  front: true,  hotspot: true },
    { id: 'fenders',    name: 'Передние крылья',          basePrice: 95000,  risk: true,  front: false, hotspot: true },
    { id: 'pillars',    name: 'Стойки и полоса крыши',    basePrice: 45000,  risk: true,  front: false, hotspot: false },
    { id: 'mirrors',    name: 'Зеркала',                  basePrice: 25000,  risk: true,  front: false, hotspot: false },
    { id: 'sills',      name: 'Пороги и зоны под ручками', basePrice: 40000, risk: true,  front: false, hotspot: true },
    { id: 'full_body',  name: 'Полный кузов',             basePrice: 1150000, risk: false, front: false, hotspot: false }
  ];

  App.RISK_ZONE_IDS  = App.PPF_ZONES.filter(z => z.risk).map(z => z.id);
  App.FRONT_ZONE_IDS = App.PPF_ZONES.filter(z => z.front).map(z => z.id);
  App.ALL_ZONE_IDS   = App.PPF_ZONES.map(z => z.id);

  App.DETAILING_SERVICES = [
    { id: 'risk_zones',      cat: 'ppf',      title: 'Оклейка зон риска полиуретаном',     subtitle: 'Капот, бампер, фары, крылья, стойки, зеркала, пороги', basePrice: 380000,  usesFilm: true,  days: 2 },
    { id: 'full_ppf',        cat: 'ppf',      title: 'Полная оклейка кузова в бронепленку', subtitle: 'Глянцевый полиуретан с подворотом краев',              basePrice: 1150000, usesFilm: true,  days: 5 },
    { id: 'satin_ppf',       cat: 'ppf',      title: 'Матовая бронепленка Satin PPF',      subtitle: 'Полная оклейка кузова в сатин',                        basePrice: 1250000, usesFilm: true,  days: 5 },
    { id: 'polish_ceramic',  cat: 'care',     title: 'Полировка + 2 слоя керамики 9H',     subtitle: 'Восстановление глянца + стойкий гидрофоб',             basePrice: 180000,  usesFilm: false, days: 2 },
    { id: 'antidogd',        cat: 'care',     title: 'Антидождь всех стекол (12 мес.)',    subtitle: 'Гидрофобное покрытие лобового и боковых стекол',       basePrice: 25000,   usesFilm: false, days: 1 },
    { id: 'interior_ppf',    cat: 'interior', title: 'Защита глянца салона и экранов PPF', subtitle: 'Центральная консоль, мультимедиа, вставки дверей',     basePrice: 45000,   usesFilm: false, days: 1 },
    { id: 'interior_detail', cat: 'interior', title: 'Детейлинг-химчистка + кожа',         subtitle: 'Химия Koch + матовая консервация кожи',                basePrice: 75000,   usesFilm: false, days: 1 },
    { id: 'arches_sound',    cat: 'care',     title: 'Шумоизоляция и антигравий арок',     subtitle: 'Снижение гула шин и защита от реагентов',              basePrice: 95000,   usesFilm: false, days: 1 }
  ];

  App.ALMATY_CARS = [
    { make: 'Toyota', model: 'Camry 75', bodyClass: 'sedan' }, { make: 'Toyota', model: 'Camry 80', bodyClass: 'sedan' },
    { make: 'Toyota', model: 'Land Cruiser 300', bodyClass: 'suv' }, { make: 'Toyota', model: 'Land Cruiser Prado 250', bodyClass: 'suv' },
    { make: 'Zeekr', model: '001', bodyClass: 'crossover' }, { make: 'Zeekr', model: '009', bodyClass: 'xl' },
    { make: 'LiXiang', model: 'L7', bodyClass: 'crossover' }, { make: 'LiXiang', model: 'L9', bodyClass: 'suv' },
    { make: 'Lexus', model: 'LX 600', bodyClass: 'suv' }, { make: 'Lexus', model: 'RX 350', bodyClass: 'crossover' },
    { make: 'BMW', model: 'X5 G05', bodyClass: 'crossover' }, { make: 'BMW', model: 'M4 G82', bodyClass: 'sedan' },
    { make: 'Mercedes-Benz', model: 'G-Class W463', bodyClass: 'suv' }, { make: 'Mercedes-Benz', model: 'V-Class', bodyClass: 'xl' },
    { make: 'Porsche', model: 'Cayenne', bodyClass: 'crossover' }, { make: 'Hyundai', model: 'Palisade', bodyClass: 'suv' },
    { make: 'Kia', model: 'K5', bodyClass: 'sedan' }, { make: 'Kia', model: 'Carnival', bodyClass: 'xl' },
    { make: 'Geely', model: 'Monjaro', bodyClass: 'crossover' }, { make: 'Tank', model: '500', bodyClass: 'suv' }
  ];

  App.CASES = [
    { id: 'camry75', car: 'Toyota Camry 75', bodyClass: 'sedan', filmTier: 'pro', paintCondition: 'new', colorHex: '#121418', colorName: 'Черный обсидиан', finish: 'gloss', zones: App.RISK_ZONE_IDS, services: ['risk_zones', 'polish_ceramic'], film: 'SunTek Reaction 210 мкм', workLabel: 'Зоны риска + Керамика 9H', duration: '2 дня', warranty: '7 лет', budget: 585000 },
    { id: 'zeekr001', car: 'Zeekr 001', bodyClass: 'crossover', filmTier: 'premium', paintCondition: 'new', colorHex: '#0D3E30', colorName: 'Изумруд', finish: 'satin', zones: App.ALL_ZONE_IDS, services: ['satin_ppf'], film: 'STEK DYNOmatt 200 мкм', workLabel: 'Полная оклейка Satin PPF', duration: '5 дней', warranty: '5 лет', budget: 1440000 },
    { id: 'lixiangL9', car: 'LiXiang L9', bodyClass: 'suv', filmTier: 'premium', paintCondition: 'new', colorHex: '#383E47', colorName: 'Графит титан', finish: 'gloss', zones: App.ALL_ZONE_IDS, services: ['full_ppf', 'polish_ceramic'], film: 'SunTek Ultra 200 мкм', workLabel: 'Полная бронепленка + 9H', duration: '5 дней', warranty: '5 лет', budget: 1670000 },
    { id: 'lc300', car: 'Toyota Land Cruiser 300', bodyClass: 'suv', filmTier: 'premium', paintCondition: 'used', colorHex: '#ECEEF2', colorName: 'Белый перламутр', finish: 'gloss', zones: App.RISK_ZONE_IDS, services: ['risk_zones', 'polish_ceramic', 'interior_detail'], film: 'STEK DYNOshield 200 мкм', workLabel: 'Зоны риска + 9H + Салон', duration: '3 дня', warranty: '5 лет', budget: 855000 }
  ];

  App.state = {
    carName: 'Toyota Camry 75', bodyClass: 'sedan', filmTier: 'premium', paintCondition: 'new',
    finish: 'gloss', paintColor: '#121418', paintName: 'Черный обсидиан',
    selectedZones: new Set(App.RISK_ZONE_IDS), selectedServices: new Set(['risk_zones']),
    activeHotspotId: null, bookingSlot: 'Сегодня'
  };

  const round5k = n => Math.round(n / 5000) * 5000;
  const fmt = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00A0');
  const zonePrice = (id, cls = App.state.bodyClass) => {
    const z = App.PPF_ZONES.find(x => x.id === id);
    return z ? round5k(z.basePrice * App.BODY_CLASSES[cls].multiplier * App.FILM_TIERS[App.state.filmTier].multiplier) : 0;
  };
  const svcPrice = (id, cls = App.state.bodyClass) => {
    const s = App.DETAILING_SERVICES.find(x => x.id === id);
    return s ? round5k(s.basePrice * App.BODY_CLASSES[cls].multiplier * (s.usesFilm ? App.FILM_TIERS[App.state.filmTier].multiplier : 1)) : 0;
  };
  const condPrice = (id = App.state.paintCondition, cls = App.state.bodyClass) => {
    const c = App.PAINT_CONDITIONS[id];
    return c && c.basePrice ? round5k(c.basePrice * App.BODY_CLASSES[cls].multiplier) : 0;
  };

  let toastTimer = null;
  const showToast = msg => {
    const el = document.getElementById('studioToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2300);
  };

  const formatKzPhone = raw => {
    let d = raw.replace(/\D/g, '');
    if (!d) return '';
    if (d.startsWith('8')) d = '7' + d.slice(1);
    if (!d.startsWith('7')) d = '7' + d;
    d = d.slice(0, 11);
    let out = '+7';
    if (d.slice(1, 4)) out += ' (' + d.slice(1, 4);
    if (d.slice(1, 4).length === 3) out += ')';
    if (d.slice(4, 7)) out += ' ' + d.slice(4, 7);
    if (d.slice(7, 9)) out += '-' + d.slice(7, 9);
    if (d.slice(9, 11)) out += '-' + d.slice(9, 11);
    return out;
  };
  const isKzPhoneValid = v => { const d = v.replace(/\D/g, ''); return d.length === 11 && d.startsWith('77'); };

  function computeEstimate() {
    const st = App.state, tier = App.FILM_TIERS[st.filmTier], items = [];
    let subtotal = 0, days = 0, pkgSave = 0, groups = 0;

    const fullSatin = st.selectedServices.has('satin_ppf');
    const fullGloss = st.selectedServices.has('full_ppf') || (st.selectedZones.has('full_body') && !fullSatin);
    const riskPkg = !fullSatin && !fullGloss && (st.selectedServices.has('risk_zones') || App.RISK_ZONE_IDS.every(id => st.selectedZones.has(id)));

    if (fullSatin) {
      const p = svcPrice('satin_ppf'); items.push({ label: `Полная оклейка Satin PPF (${tier.name})`, price: p }); subtotal += p; days = 5; groups++;
    } else if (fullGloss) {
      const p = svcPrice('full_ppf'); items.push({ label: `Полная бронепленка (${tier.name})`, price: p }); subtotal += p; days = 5; groups++;
    } else if (riskPkg) {
      const p = svcPrice('risk_zones');
      const sumInd = App.RISK_ZONE_IDS.reduce((a, id) => a + zonePrice(id), 0);
      pkgSave = Math.max(0, sumInd - p);
      items.push({ label: `Пакет «Зоны риска» (7 зон · ${tier.name})`, price: p }); subtotal += p; days = 2; groups++;
    } else {
      const sel = App.PPF_ZONES.filter(z => z.id !== 'full_body' && st.selectedZones.has(z.id));
      if (sel.length) { groups++; sel.forEach(z => { const p = zonePrice(z.id); items.push({ label: `Бронепленка: ${z.name}`, price: p }); subtotal += p; days = Math.max(days, 1); }); }
    }

    App.DETAILING_SERVICES.filter(s => s.cat !== 'ppf').forEach(s => {
      if (st.selectedServices.has(s.id)) {
        const p = svcPrice(s.id); items.push({ label: s.title, price: p }); subtotal += p; days = Math.max(days, days ? days + (s.days > 1 ? 1 : 0) : s.days); groups++;
      }
    });

    const cond = App.PAINT_CONDITIONS[st.paintCondition];
    if (cond.basePrice > 0 && subtotal > 0) {
      let cp = condPrice(cond.id);
      if (st.selectedServices.has('polish_ceramic')) cp = round5k(cp * 0.5);
      items.push({ label: `Подготовка ЛКП: ${cond.name}`, price: cp }); subtotal += cp; days += cond.extraDays;
    }

    const bundleDisc = groups >= 2 && subtotal > 0 ? round5k(subtotal * 0.05) : 0;
    const total = Math.max(0, subtotal - bundleDisc);
    const maxTotal = total ? round5k(total * 1.1) : 0;
    const daysLabel = !days ? 'Выберите позиции' : days === 1 ? '1\u00A0день' : days <= 4 ? `${days}\u00A0дня` : `${days}–${days + 1}\u00A0дней`;
    return { items, total, maxTotal, bundleDisc, pkgSave, monthly12: total ? Math.round(total / 12) : 0, daysLabel, warranty: tier.warranty };
  }

  function renderBlueprint() {
    const c = document.getElementById('blueprintSvgContainer');
    const cls = App.BODY_CLASSES[App.state.bodyClass];
    document.getElementById('blueprintTitle').textContent = `Силуэт: ${cls.label} — кликните по деталям`;
    c.innerHTML = `<svg viewBox="0 0 760 220" style="width:100%;height:auto;user-select:none;" role="img" aria-label="Схема зон PPF">
      <g transform="translate(16,10)">
        <text x="4" y="12" fill="#9898A3" font-family="JetBrains Mono, monospace" font-size="10">ВИД СВЕРХУ · ${cls.short.toUpperCase()} (${cls.len} · ${cls.multiplier}×)</text>
        <g class="ppf-zone" data-zone="full_body" tabindex="0" role="button"><path class="zone-shape" d="M 150 48 L 364 48 C 390 50 400 66 400 108 C 400 150 390 166 364 168 L 150 168 Z"/></g>
        <g class="ppf-zone" data-zone="fenders" tabindex="0" role="button"><path class="zone-shape" d="M 50 52 C 80 46 116 46 150 48 L 150 68 L 60 70 Z"/><path class="zone-shape" d="M 50 164 C 80 170 116 170 150 168 L 150 148 L 60 146 Z"/></g>
        <g class="ppf-zone" data-zone="hood" tabindex="0" role="button"><path class="zone-shape" d="M 54 70 L 152 68 L 152 148 L 54 146 C 46 128 46 88 54 70 Z"/></g>
        <g class="ppf-zone" data-zone="bumper" tabindex="0" role="button"><path class="zone-shape" d="M 50 52 C 24 60 16 82 16 108 C 16 134 24 156 50 164 L 56 146 C 46 128 46 88 56 70 Z"/></g>
        <g class="ppf-zone" data-zone="headlights" tabindex="0" role="button"><rect class="zone-shape" x="28" y="60" width="32" height="14" rx="5"/><rect class="zone-shape" x="28" y="142" width="32" height="14" rx="5"/></g>
        <g class="ppf-zone" data-zone="pillars" tabindex="0" role="button"><rect class="zone-shape" x="150" y="56" width="52" height="11" rx="2"/><rect class="zone-shape" x="150" y="149" width="52" height="11" rx="2"/><rect class="zone-shape" x="190" y="68" width="16" height="80" rx="3"/></g>
        <g class="ppf-zone" data-zone="mirrors" tabindex="0" role="button"><rect class="zone-shape" x="162" y="34" width="20" height="13" rx="4"/><rect class="zone-shape" x="162" y="169" width="20" height="13" rx="4"/></g>
        <g class="ppf-zone" data-zone="sills" tabindex="0" role="button"><rect class="zone-shape" x="152" y="40" width="150" height="8" rx="3"/><rect class="zone-shape" x="152" y="168" width="150" height="8" rx="3"/></g>
      </g>
      <line x1="438" y1="18" x2="438" y2="200" stroke="rgba(255,255,255,0.08)" stroke-dasharray="4 4"/>
      <g transform="translate(454,18)">
        <text x="4" y="6" fill="#9898A3" font-family="JetBrains Mono, monospace" font-size="10">ПРОФИЛЬ · КЛИКНИТЕ ПО ЗОНЕ</text>
        <g class="ppf-zone" data-zone="full_body" tabindex="0" role="button"><path class="zone-shape" d="M 96 86 L 138 48 L 266 48 L 288 86 L 286 124 L 94 124 Z"/></g>
        <g class="ppf-zone" data-zone="fenders" tabindex="0" role="button"><path class="zone-shape" d="M 28 86 L 96 86 L 94 124 L 24 124 Z"/></g>
        <g class="ppf-zone" data-zone="hood" tabindex="0" role="button"><path class="zone-shape" d="M 24 84 L 98 80 L 96 88 L 24 90 Z"/></g>
        <g class="ppf-zone" data-zone="bumper" tabindex="0" role="button"><path class="zone-shape" d="M 26 86 C 12 92 10 110 14 124 L 32 124 L 30 88 Z"/></g>
        <g class="ppf-zone" data-zone="headlights" tabindex="0" role="button"><rect class="zone-shape" x="14" y="92" width="20" height="10" rx="3"/></g>
        <g class="ppf-zone" data-zone="pillars" tabindex="0" role="button"><path class="zone-shape" d="M 96 84 L 136 48 L 144 50 L 104 86 Z"/></g>
        <g class="ppf-zone" data-zone="mirrors" tabindex="0" role="button"><rect class="zone-shape" x="112" y="74" width="15" height="10" rx="4"/></g>
        <g class="ppf-zone" data-zone="sills" tabindex="0" role="button"><rect class="zone-shape" x="92" y="118" width="124" height="9" rx="3"/></g>
        <circle cx="62" cy="126" r="21" fill="#0B0B0D" stroke="rgba(255,255,255,0.36)" stroke-width="1.5"/>
        <circle cx="242" cy="126" r="21" fill="#0B0B0D" stroke="rgba(255,255,255,0.36)" stroke-width="1.5"/>
      </g>
    </svg>`;

    c.querySelectorAll('.ppf-zone').forEach(el => {
      const zId = el.dataset.zone;
      el.addEventListener('mouseenter', () => {
        const z = App.PPF_ZONES.find(x => x.id === zId);
        document.getElementById('zoneHudName').textContent = z.name;
        document.getElementById('zoneHudPrice').textContent = `${fmt(zonePrice(zId))}\u00A0₸`;
      });
      el.addEventListener('click', () => toggleZone(zId));
    });
  }

  function syncAll() {
    const st = App.state, fullOn = st.selectedZones.has('full_body');
    document.querySelectorAll('.ppf-zone').forEach(el => el.classList.toggle('is-active', fullOn || st.selectedZones.has(el.dataset.zone)));

    document.getElementById('filmTierGrid').innerHTML = Object.values(App.FILM_TIERS).map(t =>
      `<button type="button" data-film-tier="${t.id}" class="select-card ${st.filmTier === t.id ? 'is-active' : ''}">
        <div class="select-card-top"><span class="select-card-title">${t.name}</span><span class="select-card-tag">${t.multiplier}×</span></div>
        <span class="font-mono-num" style="font-size:11px;color:var(--ink-secondary);">${t.spec}</span>
        <span class="select-card-sub">${t.subtitle}</span>
      </button>`).join('');
    document.querySelectorAll('[data-film-tier]').forEach(b => b.addEventListener('click', () => { st.filmTier = b.dataset.filmTier; syncAll(); }));

    document.getElementById('paintCondGrid').innerHTML = Object.values(App.PAINT_CONDITIONS).map(c => {
      const p = condPrice(c.id);
      return `<button type="button" data-paint-cond="${c.id}" class="select-card ${st.paintCondition === c.id ? 'is-active' : ''}">
        <div class="select-card-top"><span class="select-card-title">${c.name}</span><span class="select-card-tag">${p ? '+' + fmt(p) + '\u00A0₸' : 'Включено'}</span></div>
        <span class="select-card-sub">${c.subtitle}</span>
      </button>`;
    }).join('');
    document.querySelectorAll('[data-paint-cond]').forEach(b => b.addEventListener('click', () => { st.paintCondition = b.dataset.paintCond; syncAll(); }));

    document.getElementById('zoneChipsGrid').innerHTML = App.PPF_ZONES.map(z =>
      `<button type="button" data-chip-zone="${z.id}" class="zone-chip ${fullOn || st.selectedZones.has(z.id) ? 'is-active' : ''}">${z.name}</button>`).join('');
    document.querySelectorAll('[data-chip-zone]').forEach(b => b.addEventListener('click', () => toggleZone(b.dataset.chipZone)));

    document.getElementById('servicesList').innerHTML = App.DETAILING_SERVICES.map(s => {
      const on = st.selectedServices.has(s.id);
      return `<button type="button" data-service-id="${s.id}" class="service-card ${on ? 'is-active' : ''}">
        <span class="service-check">${on ? '✓' : ''}</span>
        <span class="service-body"><span class="service-title">${s.title}</span><span class="service-sub">${s.subtitle}</span><span class="service-price font-mono-num">от ${fmt(svcPrice(s.id))}\u00A0₸</span></span>
      </button>`;
    }).join('');
    document.querySelectorAll('[data-service-id]').forEach(b => b.addEventListener('click', () => toggleService(b.dataset.serviceId)));

    // Price Matrix Table
    const classes = Object.values(App.BODY_CLASSES), tier = App.FILM_TIERS[st.filmTier];
    document.getElementById('matrixTierNote').textContent = `Линейка пленки: ${tier.name} (${tier.spec})`;
    document.querySelectorAll('#priceMatrixHead th[data-col-class]').forEach(th => th.classList.toggle('is-col-active', th.dataset.colClass === st.bodyClass));
    const rows = ['<tr class="price-cat-row"><td colspan="6">Пакеты и услуги детейлинга</td></tr>'];
    App.DETAILING_SERVICES.forEach(s => {
      const on = st.selectedServices.has(s.id);
      rows.push(`<tr><td><div style="font-weight:500;">${s.title}</div><div style="font-size:11px;color:var(--muted);">${s.subtitle}</div></td>` +
        classes.map(c => `<td class="font-mono-num ${c.id === st.bodyClass ? 'is-col-active' : ''}">${fmt(svcPrice(s.id, c.id))}\u00A0₸</td>`).join('') +
        `<td style="text-align:right;"><button type="button" data-ms="${s.id}" class="btn btn-sm ${on ? 'btn-primary' : 'btn-secondary'}">${on ? 'В расчете' : '+ Добавить'}</button></td></tr>`);
    });
    rows.push('<tr class="price-cat-row"><td colspan="6">Поэлементная оклейка полиуретаном (PPF)</td></tr>');
    App.PPF_ZONES.filter(z => z.id !== 'full_body').forEach(z => {
      const on = fullOn || st.selectedZones.has(z.id);
      rows.push(`<tr><td>${z.name}</td>` +
        classes.map(c => `<td class="font-mono-num ${c.id === st.bodyClass ? 'is-col-active' : ''}">${fmt(zonePrice(z.id, c.id))}\u00A0₸</td>`).join('') +
        `<td style="text-align:right;"><button type="button" data-mz="${z.id}" class="btn btn-sm ${on ? 'btn-primary' : 'btn-secondary'}">${on ? 'В расчете' : '+ Добавить'}</button></td></tr>`);
    });
    const tbody = document.getElementById('priceMatrixBody');
    tbody.innerHTML = rows.join('');
    tbody.querySelectorAll('[data-ms]').forEach(b => b.addEventListener('click', () => toggleService(b.dataset.ms)));
    tbody.querySelectorAll('[data-mz]').forEach(b => b.addEventListener('click', () => toggleZone(b.dataset.mz)));

    // Receipt update
    const est = computeEstimate();
    document.getElementById('activeCarPill').textContent = st.carName;
    document.getElementById('estCarBadge').textContent = st.carName;
    document.getElementById('estClassBadge').textContent = App.BODY_CLASSES[st.bodyClass].label;
    document.getElementById('estFilmBadge').textContent = tier.name;
    document.getElementById('estFinishBadge').textContent = st.finish === 'satin' ? 'Satin PPF · Матовый' : 'Керамика 9H · Глянец';
    document.getElementById('estDuration').textContent = `Срок: ${est.daysLabel}`;
    document.getElementById('estWarranty').textContent = est.warranty;
    document.getElementById('estMonthly').textContent = est.monthly12 ? `≈\u00A0${fmt(est.monthly12)}\u00A0₸ / мес` : '—';
    document.getElementById('estPriceMin').textContent = fmt(est.total);
    document.getElementById('estPriceMaxWrap').classList.toggle('hidden', !est.total);
    document.getElementById('estPriceMax').textContent = fmt(est.maxTotal);

    const bd = document.getElementById('estBreakdown');
    bd.innerHTML = est.items.length
      ? est.items.map(i => `<div class="breakdown-row"><span style="color:var(--muted);">${i.label}</span><span class="font-mono-num">${fmt(i.price)}\u00A0₸</span></div>`).join('') +
        (est.bundleDisc ? `<div class="breakdown-row breakdown-row-savings"><span>Скидка за комплекс (−5%)</span><span class="font-mono-num">−${fmt(est.bundleDisc)}\u00A0₸</span></div>` : '') +
        (!est.bundleDisc && est.pkgSave ? `<div class="breakdown-row breakdown-row-savings"><span>Выгода пакета «Зоны риска»</span><span class="font-mono-num">−${fmt(est.pkgSave)}\u00A0₸</span></div>` : '')
      : '<div style="color:var(--muted);">Выберите зоны на схеме или услуги для расчета.</div>';

    const waMsg = `Здравствуйте, CERAMIC OF CAR! Расчет с сайта:\nАвто: ${st.carName} (${App.BODY_CLASSES[st.bodyClass].label})\nПленка: ${tier.name} (${tier.spec})\nСостояние ЛКП: ${App.PAINT_CONDITIONS[st.paintCondition].name}\nСмета:\n${est.items.map(i => `• ${i.label} — ${fmt(i.price)} ₸`).join('\n') || '• Нужна консультация'}\nИтого: от ${fmt(est.total)} до ${fmt(est.maxTotal)} ₸ (${est.daysLabel})`;
    document.getElementById('waPreviewText').textContent = waMsg;
    document.getElementById('waSubmitLink').href = `https://wa.me/77078738112?text=${encodeURIComponent(waMsg)}`;
    if (App.threeStage) App.threeStage.syncHotspots();
  }

  function toggleZone(zId) {
    const st = App.state;
    if (zId === 'full_body') {
      if (st.selectedZones.has('full_body')) { st.selectedZones.clear(); st.selectedServices.delete('full_ppf'); st.selectedServices.delete('satin_ppf'); }
      else { App.ALL_ZONE_IDS.forEach(i => st.selectedZones.add(i)); st.selectedServices.delete('risk_zones'); st.selectedServices.add('full_ppf'); }
    } else {
      if (st.selectedZones.has('full_body')) { st.selectedZones.delete('full_body'); st.selectedServices.delete('full_ppf'); st.selectedServices.delete('satin_ppf'); }
      st.selectedZones.has(zId) ? st.selectedZones.delete(zId) : st.selectedZones.add(zId);
      App.RISK_ZONE_IDS.every(i => st.selectedZones.has(i)) ? st.selectedServices.add('risk_zones') : st.selectedServices.delete('risk_zones');
    }
    syncAll();
  }

  function toggleService(sId) {
    const st = App.state, on = !st.selectedServices.has(sId);
    if (on) {
      st.selectedServices.add(sId);
      if (sId === 'risk_zones') { st.selectedServices.delete('full_ppf'); st.selectedServices.delete('satin_ppf'); st.selectedZones = new Set(App.RISK_ZONE_IDS); }
      if (sId === 'full_ppf') { st.selectedServices.delete('risk_zones'); st.selectedServices.delete('satin_ppf'); st.selectedZones = new Set(App.ALL_ZONE_IDS); setFinish('gloss'); }
      if (sId === 'satin_ppf') { st.selectedServices.delete('risk_zones'); st.selectedServices.delete('full_ppf'); st.selectedZones = new Set(App.ALL_ZONE_IDS); setFinish('satin'); }
    } else {
      st.selectedServices.delete(sId);
      if (sId === 'risk_zones') App.RISK_ZONE_IDS.forEach(i => st.selectedZones.delete(i));
      if (sId === 'full_ppf' || sId === 'satin_ppf') st.selectedZones.clear();
    }
    syncAll();
  }

  function setFinish(mode) {
    App.state.finish = mode;
    document.querySelectorAll('.finish-toggle-btn').forEach(b => b.classList.toggle('is-active', b.dataset.finish === mode));
    if (App.threeStage) App.threeStage.applyFinish();
    syncAll();
  }

  function setBodyClass(cls) {
    App.state.bodyClass = cls;
    document.querySelectorAll('.class-btn').forEach(b => b.classList.toggle('is-active', b.dataset.bodyClass === cls));
    renderBlueprint();
    syncAll();
  }

  function switchTab(tab) {
    document.getElementById('calcBuilderView').classList.toggle('hidden', tab !== 'builder');
    document.getElementById('calcMatrixView').classList.toggle('hidden', tab !== 'matrix');
    document.querySelectorAll('[data-calc-tab]').forEach(b => b.classList.toggle('is-active', b.dataset.calcTab === tab));
  }

  function initBeforeAfter() {
    const box = document.getElementById('baContainer'), cv = document.getElementById('baCanvas'), div = document.getElementById('baDivider');
    if (!box || !cv) return;
    const ctx = cv.getContext('2d'); let ratio = 0.5, drag = false;
    const draw = () => {
      const r = box.getBoundingClientRect(), w = Math.max(1, r.width), h = Math.max(1, r.height), dpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const sx = w * ratio;
      // Before side
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, sx, h); ctx.clip();
      ctx.fillStyle = '#18191D'; ctx.fillRect(0, 0, w, h);
      const g1 = ctx.createRadialGradient(w * 0.34, h * 0.48, 4, w * 0.34, h * 0.48, Math.min(w, h) * 0.58);
      g1.addColorStop(0, 'rgba(255,245,220,0.92)'); g1.addColorStop(0.35, 'rgba(215,198,172,0.16)'); g1.addColorStop(1, 'transparent');
      ctx.fillStyle = g1; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 85; i++) {
        ctx.beginPath(); ctx.arc(w * 0.34, h * 0.48, 18 + (i * 2.7), i * 0.7, i * 0.7 + 0.55);
        ctx.strokeStyle = 'rgba(255,242,214,0.22)'; ctx.lineWidth = 0.9; ctx.stroke();
      }
      ctx.restore();
      // After side
      ctx.save(); ctx.beginPath(); ctx.rect(sx, 0, w - sx, h); ctx.clip();
      ctx.fillStyle = '#07080A'; ctx.fillRect(0, 0, w, h);
      const g2 = ctx.createRadialGradient(w * 0.67, h * 0.48, 2, w * 0.67, h * 0.48, Math.min(w, h) * 0.22);
      g2.addColorStop(0, '#FFF'); g2.addColorStop(0.28, 'rgba(220,235,255,0.4)'); g2.addColorStop(1, 'transparent');
      ctx.fillStyle = g2; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 48; i++) {
        const x = ((i * 73) % 92 + 4) / 100 * w, y = ((i * 41) % 82 + 9) / 100 * h, rad = 3 + (i % 5) * 1.4;
        ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(210,230,255,0.28)'; ctx.fill();
      }
      ctx.restore();
      div.style.left = (ratio * 100).toFixed(2) + '%';
    };
    box.addEventListener('pointerdown', e => { drag = true; box.setPointerCapture(e.pointerId); ratio = Math.min(0.96, Math.max(0.04, (e.clientX - box.getBoundingClientRect().left) / box.clientWidth)); draw(); });
    box.addEventListener('pointermove', e => { if (!drag) return; ratio = Math.min(0.96, Math.max(0.04, (e.clientX - box.getBoundingClientRect().left) / box.clientWidth)); draw(); });
    box.addEventListener('pointerup', () => { drag = false; });
    new ResizeObserver(draw).observe(box); draw();
  }

  function renderCases() {
    const grid = document.getElementById('casesGrid');
    grid.innerHTML = App.CASES.map(c =>
      `<article class="card-outer case-card">
        <div>
          <div class="blueprint-grid media-frame" style="padding:12px;">
            <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--muted);">
              <span class="font-mono-num">${App.BODY_CLASSES[c.bodyClass].short}</span>
              <span class="font-mono-num" style="color:${c.finish === 'satin' ? 'var(--accent)' : 'var(--ink)'};">${c.finish === 'satin' ? 'SATIN PPF' : 'GLOSS 9H'}</span>
            </div>
            <div style="margin-top:10px;display:flex;align-items:center;gap:8px;font-size:11px;color:var(--muted);">
              <span style="width:10px;height:10px;border-radius:9999px;background:${c.colorHex};border:1px solid rgba(255,255,255,0.25);"></span>${c.colorName}
            </div>
          </div>
          <div style="margin-top:12px;padding-inline:4px;">
            <h3 class="case-title">${c.car}</h3>
            <div class="case-work">${c.workLabel}</div>
            <dl class="case-specs">
              <div class="case-spec-row"><dt>Материал</dt><dd class="font-mono-num">${c.film}</dd></div>
              <div class="case-spec-row"><dt>Срок / Гарантия</dt><dd class="font-mono-num">${c.duration} · ${c.warranty}</dd></div>
              <div class="case-spec-row"><dt>Бюджет</dt><dd class="font-mono-num" style="font-weight:600;">${fmt(c.budget)}\u00A0<span style="color:var(--accent);">₸</span></dd></div>
            </dl>
          </div>
        </div>
        <button type="button" data-apply-case="${c.id}" class="btn btn-secondary btn-md btn-full">Примерить пакет в\u00A0калькуляторе</button>
      </article>`).join('');
    grid.querySelectorAll('[data-apply-case]').forEach(b => b.addEventListener('click', () => {
      const c = App.CASES.find(x => x.id === b.dataset.applyCase);
      App.state.carName = c.car; App.state.filmTier = c.filmTier; App.state.paintCondition = c.paintCondition;
      App.state.selectedZones = new Set(c.zones); App.state.selectedServices = new Set(c.services);
      App.state.paintColor = c.colorHex; App.state.paintName = c.colorName;
      document.getElementById('carSearchInput').value = c.car;
      switchTab('builder'); setFinish(c.finish); setBodyClass(c.bodyClass);
      document.getElementById('configurator').scrollIntoView({ behavior: 'smooth' });
      showToast(`Загружен кейс «${c.car}»`);
    }));
  }

  App.calc = { toggleZone, syncAll, fmt, zonePrice, showToast };

  document.addEventListener('DOMContentLoaded', () => {
    renderBlueprint(); renderCases(); syncAll(); initBeforeAfter();

    document.querySelectorAll('.class-btn').forEach(b => b.addEventListener('click', () => setBodyClass(b.dataset.bodyClass)));
    document.querySelectorAll('[data-calc-tab]').forEach(b => b.addEventListener('click', () => switchTab(b.dataset.calcTab)));
    document.querySelectorAll('[data-open-matrix]').forEach(a => a.addEventListener('click', () => switchTab('matrix')));
    document.querySelectorAll('.finish-toggle-btn').forEach(b => b.addEventListener('click', () => setFinish(b.dataset.finish)));
    document.querySelectorAll('.paint-swatch').forEach(b => b.addEventListener('click', () => {
      App.state.paintColor = b.dataset.color; App.state.paintName = b.dataset.colorName;
      document.getElementById('activePaintName').textContent = b.dataset.colorName;
      document.querySelectorAll('.paint-swatch').forEach(x => x.classList.toggle('is-active', x === b));
      if (App.threeStage) App.threeStage.applyFinish();
      syncAll();
    }));

    document.getElementById('presetFrontBtn').addEventListener('click', () => { App.state.selectedZones = new Set(App.FRONT_ZONE_IDS); App.state.selectedServices.delete('risk_zones'); App.state.selectedServices.delete('full_ppf'); syncAll(); });
    document.getElementById('presetRiskBtn').addEventListener('click', () => { App.state.selectedZones = new Set(App.RISK_ZONE_IDS); App.state.selectedServices.delete('full_ppf'); App.state.selectedServices.add('risk_zones'); syncAll(); });
    document.getElementById('presetFullBtn').addEventListener('click', () => { App.state.selectedZones = new Set(App.ALL_ZONE_IDS); App.state.selectedServices.delete('risk_zones'); App.state.selectedServices.add('full_ppf'); syncAll(); });
    document.getElementById('presetClearBtn').addEventListener('click', () => { App.state.selectedZones.clear(); App.state.selectedServices.delete('risk_zones'); App.state.selectedServices.delete('full_ppf'); App.state.selectedServices.delete('satin_ppf'); syncAll(); });

    // Car Search
    const sInp = document.getElementById('carSearchInput'), dd = document.getElementById('carDropdown'), clr = document.getElementById('clearCarSearch');
    const renderDD = q => {
      const list = App.ALMATY_CARS.filter(c => `${c.make} ${c.model}`.toLowerCase().includes(q.toLowerCase())).slice(0, 10);
      dd.innerHTML = list.map(c => `<button type="button" class="ac-option" data-n="${c.make} ${c.model}" data-c="${c.bodyClass}"><span>${c.make} <strong>${c.model}</strong></span><span class="font-mono-num" style="font-size:11px;color:var(--muted);">${App.BODY_CLASSES[c.bodyClass].short}</span></button>`).join('') || '<div style="padding:10px;font-size:12px;color:var(--muted);">Введите любое название авто и выберите класс кузова ниже</div>';
      dd.classList.remove('hidden');
      dd.querySelectorAll('[data-n]').forEach(b => b.addEventListener('click', () => { App.state.carName = b.dataset.n; sInp.value = b.dataset.n; clr.classList.remove('hidden'); dd.classList.add('hidden'); setBodyClass(b.dataset.c); }));
    };
    sInp.addEventListener('focus', () => renderDD(sInp.value));
    sInp.addEventListener('input', () => { clr.classList.toggle('hidden', !sInp.value); if (sInp.value.trim().length > 1) { App.state.carName = sInp.value.trim(); syncAll(); } renderDD(sInp.value); });
    clr.addEventListener('click', () => { sInp.value = ''; clr.classList.add('hidden'); renderDD(''); });
    document.addEventListener('click', e => { if (!sInp.contains(e.target) && !dd.contains(e.target)) dd.classList.add('hidden'); });

    // Copy, Print, Phone Mask, Lock Price & Modal
    document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', () => { navigator.clipboard?.writeText(b.dataset.copy); showToast('Скопировано в буфер'); }));
    document.getElementById('copyWaTextBtn').addEventListener('click', () => { navigator.clipboard?.writeText(document.getElementById('waPreviewText').textContent); showToast('Текст заявки скопирован'); });
    document.getElementById('printEstimateBtn').addEventListener('click', () => window.print());

    const cp = document.getElementById('calcPhoneInput'), ce = document.getElementById('calcPhoneError');
    cp.addEventListener('input', () => { cp.value = formatKzPhone(cp.value); ce.classList.add('hidden'); });
    document.getElementById('lockPriceBtn').addEventListener('click', () => {
      if (!isKzPhoneValid(cp.value)) { ce.classList.remove('hidden'); cp.focus(); return; }
      const est = computeEstimate(), code = 'CC-' + Math.floor(1000 + Math.random() * 9000);
      document.getElementById('calcSuccessCode').textContent = `Расчет #${code} зафиксирован на 7 дней`;
      document.getElementById('calcSuccessDesc').textContent = `Авто: ${App.state.carName} · от ${fmt(est.total)}\u00A0₸. Свяжемся по номеру ${cp.value}.`;
      document.getElementById('calcSuccessBanner').classList.remove('hidden');
    });

    const mBtn = document.getElementById('mobileMenuBtn'), mDrw = document.getElementById('mobileDrawer');
    mBtn.addEventListener('click', () => { const open = !mDrw.classList.contains('hidden'); mDrw.classList.toggle('hidden', open); mBtn.setAttribute('aria-expanded', String(!open)); });
    mDrw.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mDrw.classList.add('hidden')));

    const modal = document.getElementById('bookingModal'), mp = document.getElementById('modalPhoneInput'), me = document.getElementById('modalPhoneError');
    mp.addEventListener('input', () => { mp.value = formatKzPhone(mp.value); me.classList.add('hidden'); });
    const closeM = () => { modal.classList.remove('is-open'); modal.setAttribute('aria-hidden', 'true'); document.body.style.overflow = ''; };
    document.querySelectorAll('[data-open-booking]').forEach(b => b.addEventListener('click', () => {
      document.getElementById('modalCarInput').value = App.state.carName;
      const est = computeEstimate();
      document.getElementById('modalSummaryBox').textContent = `${App.BODY_CLASSES[App.state.bodyClass].short} · ${App.FILM_TIERS[App.state.filmTier].name} · от ${fmt(est.total)}\u00A0₸`;
      modal.classList.add('is-open'); modal.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden';
    }));
    document.getElementById('closeBookingModal').addEventListener('click', closeM);
    modal.addEventListener('click', e => { if (e.target === modal) closeM(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('is-open')) closeM(); });
    document.querySelectorAll('.slot-btn').forEach(b => b.addEventListener('click', () => { App.state.bookingSlot = b.dataset.slot; document.querySelectorAll('.slot-btn').forEach(x => x.classList.toggle('is-active', x === b)); }));
    document.getElementById('bookingForm').addEventListener('submit', e => {
      e.preventDefault();
      if (!isKzPhoneValid(mp.value)) { me.classList.remove('hidden'); mp.focus(); return; }
      const car = document.getElementById('modalCarInput').value.trim() || App.state.carName;
      document.getElementById('modalSuccessText').textContent = `Ждем ${car} (${App.state.bookingSlot.toLowerCase()}) по адресу ул. Москвина, 25А.`;
      document.getElementById('modalWaHandoff').href = `https://wa.me/77078738112?text=${encodeURIComponent(`Здравствуйте! Запись (${App.state.bookingSlot}): ${car}, тел: ${mp.value}`)}`;
      document.getElementById('modalSuccessBox').classList.remove('hidden');
    });
  });
})(window);