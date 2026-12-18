// =========================================================
// AUDIO & VOICE ENGINE
// =========================================================
let soundEnabled = true;
let audioCtx = null;
let hasSpokenWelcome = false;

function getAudioContext() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return audioCtx;
}

function toggleSoundSystem() {
  soundEnabled = !soundEnabled;
  const html = soundEnabled
    ? '<i class="fa-solid fa-volume-high"></i>'
    : '<i class="fa-solid fa-volume-xmark text-slate-400"></i>';
  if (document.getElementById('gateway-sound-btn')) document.getElementById('gateway-sound-btn').innerHTML = html;
  if (document.getElementById('header-sound-btn')) document.getElementById('header-sound-btn').innerHTML = html;
  if (soundEnabled) playWaterDropSound();
  showToast(soundEnabled ? 'تم تفعيل المؤثرات الصوتية' : 'تم كتم المؤثرات الصوتية');
}

function speakWelcomeAbuZneima(force = false) {
  if (!soundEnabled || (hasSpokenWelcome && !force)) return;
  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance('مرحباً بك في يلا سينا أبوزنيمة');
      u.lang = 'ar-EG';
      u.onstart = () => { hasSpokenWelcome = true; };
      window.speechSynthesis.speak(u);
      if (window.speechSynthesis.speaking) hasSpokenWelcome = true;
    } catch (e) {}
  }
}

function setupWelcomeAutoplay() {
  speakWelcomeAbuZneima(false);
  const triggerOnce = () => {
    if (!hasSpokenWelcome) speakWelcomeAbuZneima(false);
    ['pointerdown', 'touchstart', 'click', 'keydown', 'scroll'].forEach(ev => {
      document.removeEventListener(ev, triggerOnce, true);
    });
  };
  ['pointerdown', 'touchstart', 'click', 'keydown', 'scroll'].forEach(ev => {
    document.addEventListener(ev, triggerOnce, { capture: true, passive: true });
  });
}

function playStarSparkleSound() {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  [1046.5, 1318.5, 1568.0, 2093.0].forEach((freq, i) => {
    const t = ctx.currentTime + i * 0.065;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.exponentialRampToValueAtTime(0.1, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.32);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.35);
  });
  const icons = ['✨', '⭐', '🌟'];
  for (let i = 0; i < 10; i++) {
    const el = document.createElement('span');
    el.className = 'sparkle-particle text-xl';
    el.textContent = icons[i % icons.length];
    el.style.left = `${20 + Math.random() * 60}vw`;
    el.style.top = `${25 + Math.random() * 40}vh`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 900);
  }
}

function playWaterDropSound() {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(420, now);
  osc.frequency.exponentialRampToValueAtTime(1180, now + 0.13);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.15, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.17);
}

function playOrderSuccessCheckSound() {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  [[659.25, 0, 0.15], [880.0, 0.12, 0.4]].forEach(([f, d, dur]) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, now + d);
    gain.gain.setValueAtTime(0.001, now + d);
    gain.gain.exponentialRampToValueAtTime(0.14, now + d + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + d + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + d);
    osc.stop(now + d + dur + 0.02);
  });
}

function playErrorBuzzSound() {
  if (!soundEnabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(160, now);
  gain.gain.setValueAtTime(0.07, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.24);
}

// =========================================================
// CONSTANTS, HELPERS & SEED DATA
// =========================================================
const ZONE_FEES = { hai1: 40, hai2: 30, industrial: 35, company_housing: 40, kilo9: 90, abu_rodeis: 100, tahel: 100 };
const ZONE_NAMES = { hai1: 'الحي الأول', hai2: 'الحي الثاني', industrial: 'المنطقة الصناعية', company_housing: 'مساكن الشركة', kilo9: 'كيلو 9', abu_rodeis: 'أبو رديس', tahel: 'تال' };
const CASH_ALLOWED_ZONES = ['hai1', 'hai2', 'company_housing'];
const HAI_SPLIT_LAT = 29.0480;
const COVERAGE_BOUNDS = { minLat: 28.95, maxLat: 29.15, minLng: 33.10, maxLng: 33.35 };
const ZONE_POLYGONS = {
  hai1: [
    [33.123880, 29.044112],
    [33.123814, 29.046604],
    [33.121087, 29.055599],
    [33.116207, 29.056444],
    [33.114459, 29.054051],
    [33.119520, 29.051835]
  ],
  industrial: [
    [33.114321, 29.054176],
    [33.109269, 29.056127],
    [33.110333, 29.057035],
    [33.113688, 29.057624]
  ],
  company_housing: [
    [33.096661, 29.048020],
    [33.118622, 29.039431],
    [33.122600, 29.044795],
    [33.120586, 29.049278],
    [33.099526, 29.051186]
  ],
  abu_rodeis: [
    [33.165649, 28.973960],
    [33.162558, 28.884420],
    [33.204947, 28.875729],
    [33.211728, 28.970614]
  ],
  kilo9: [
    [33.183195, 28.993745],
    [33.179530, 28.980412],
    [33.211941, 28.983098],
    [33.198557, 29.000179]
  ],
  tahel: [
    [33.061369, 29.166435],
    [33.091804, 29.152805],
    [33.103446, 29.156785],
    [33.075933, 29.181309]
  ]
};

function isPointInPolygon(lat, lng, polygonLngLat) {
  if (!Array.isArray(polygonLngLat) || polygonLngLat.length < 3) return false;
  let inside = false;
  for (let i = 0, j = polygonLngLat.length - 1; i < polygonLngLat.length; j = i++) {
    const xi = polygonLngLat[i][0], yi = polygonLngLat[i][1];
    const xj = polygonLngLat[j][0], yj = polygonLngLat[j][1];
    const intersect = ((yi > lat) !== (yj > lat)) &&
      (lng < ((xj - xi) * (lat - yi)) / ((yj - yi) || 1e-12) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

function haversineDistanceMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function findNearestZone(lat, lng) {
  let bestZone = 'hai1';
  let minDist = Infinity;
  Object.entries(ZONE_POLYGONS).forEach(([zoneKey, poly]) => {
    const avgLat = poly.reduce((s, p) => s + p[1], 0) / poly.length;
    const avgLng = poly.reduce((s, p) => s + p[0], 0) / poly.length;
    const d = haversineDistanceMeters(lat, lng, avgLat, avgLng);
    if (d < minDist) {
      minDist = d;
      bestZone = zoneKey;
    }
  });
  return { zone: bestZone, distanceMeters: Math.round(minDist) };
}

const ORDER_LIFECYCLE_STEPS = ['pending', 'preparing', 'ready', 'in_delivery', 'delivered'];
const ORDER_STATUS_LABELS = {
  pending: 'جديد / بانتظار تأكيد التاجر',
  preparing: 'قيد التجهيز',
  ready: 'جاهز للاستلام / بانتظار مندوب',
  in_delivery: 'جاري التوصيل',
  delivered: 'تم التوصيل',
  cancelled: 'ملغي',
  rejected: 'مرفوض'
};
const ALLOWED_ORDER_TRANSITIONS = {
  pending: ['preparing', 'rejected', 'cancelled'],
  preparing: ['ready', 'rejected', 'cancelled'],
  ready: ['in_delivery', 'cancelled'],
  in_delivery: ['delivered', 'cancelled'],
  delivered: [],
  rejected: [],
  cancelled: []
};
const RECEIPT_STATUS_META = {
  not_required: { label: 'دفع عند الاستلام (لا يتطلب إيصال)', cls: 'bg-slate-100 text-slate-700' },
  pending_review: { label: 'إيصال قيد المراجعة', cls: 'bg-amber-100 text-amber-900 border border-amber-300' },
  approved: { label: 'إيصال مقبول ومطابق', cls: 'bg-emerald-100 text-emerald-800 border border-emerald-300' },
  rejected: { label: 'إيصال مرفوض', cls: 'bg-red-100 text-red-800 border border-red-300' }
};

function canTransitionOrder(fromStatus, toStatus) {
  return (ALLOWED_ORDER_TRANSITIONS[fromStatus] || []).includes(toStatus);
}

function appendOrderHistory(order, status, actor, note = '') {
  if (!order) return;
  if (!Array.isArray(order.statusHistory)) order.statusHistory = [];
  order.statusHistory.push({
    status,
    label: ORDER_STATUS_LABELS[status] || status,
    actor,
    note,
    at: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
  });
}

function checkCoverageZone(lat, lng) {
  if (lat === null || lng === null || Number.isNaN(lat) || Number.isNaN(lng)) {
    return { inCoverage: true, zone: selectedZone || 'hai2' };
  }
  for (const [zoneKey, poly] of Object.entries(ZONE_POLYGONS)) {
    if (isPointInPolygon(lat, lng, poly)) {
      return { inCoverage: true, zone: zoneKey };
    }
  }
  const inside = lat >= COVERAGE_BOUNDS.minLat && lat <= COVERAGE_BOUNDS.maxLat &&
                 lng >= COVERAGE_BOUNDS.minLng && lng <= COVERAGE_BOUNDS.maxLng;
  if (!inside) {
    return { inCoverage: false, zone: null };
  }
  const nearest = findNearestZone(lat, lng);
  return { inCoverage: true, zone: nearest.zone };
}

function computeReceiptFingerprint(dataUrl) {
  if (!dataUrl || typeof dataUrl !== 'string') return '';
  let hash = 5381;
  const step = Math.max(1, Math.floor(dataUrl.length / 400));
  for (let i = 0; i < dataUrl.length; i += step) {
    hash = ((hash << 5) + hash) + dataUrl.charCodeAt(i);
    hash |= 0;
  }
  return `rcpt_${dataUrl.length}_${Math.abs(hash)}`;
}

function parseArabicTimeToMinutes(timeStr) {
  if (!timeStr || typeof timeStr !== 'string') return null;
  const match = timeStr.trim().match(/^(\d{1,2})(?::(\d{1,2}))?\s*(ص|م|am|pm)?$/i);
  if (!match) return null;
  let hour = parseInt(match[1], 10);
  const minute = match[2] ? parseInt(match[2], 10) : 0;
  const period = (match[3] || '').toLowerCase();
  if (minute < 0 || minute > 59) return null;
  if (period === 'م' || period === 'pm') {
    if (hour < 12) hour += 12;
  } else if (period === 'ص' || period === 'am') {
    if (hour === 12) hour = 0;
  } else if (hour === 24) {
    hour = 0;
  }
  if (hour < 0 || hour > 23) return null;
  return hour * 60 + minute;
}

function getStoreScheduleStatus(store, nowDate = new Date()) {
  if (!store) return { isOpen: false, reason: 'المحل غير متاح' };
  if (store.manualOpenState === 'closed') return { isOpen: false, reason: 'مغلق يدوياً من صاحب المتجر حالياً' };
  if (store.manualOpenState === 'open') return { isOpen: true, reason: 'مفتوح يدوياً من صاحب المتجر الآن' };

  const openMins = parseArabicTimeToMinutes(store.openTime || '08:00 ص');
  const closeMins = parseArabicTimeToMinutes(store.closeTime || '12:00 ص');
  if (openMins === null || closeMins === null) return { isOpen: true, reason: 'ضمن مواعيد العمل' };

  const curMins = nowDate.getHours() * 60 + nowDate.getMinutes();
  if (openMins === closeMins) return { isOpen: true, reason: 'مفتوح 24 ساعة' };

  const within = openMins < closeMins
    ? (curMins >= openMins && curMins <= closeMins)
    : (curMins >= openMins || curMins <= closeMins);

  return {
    isOpen: within,
    reason: within
      ? `مفتوح (${store.openTime} - ${store.closeTime})`
      : `مغلق حالياً — خارج مواعيد العمل (${store.openTime} - ${store.closeTime})`
  };
}

function isStoreOrderableNow(store) {
  if (!store) return { ok: false, message: 'المحل غير موجود' };
  const sched = getStoreScheduleStatus(store);
  if (!sched.isOpen) {
    return {
      ok: false,
      message: `⛔ عذراً، (${store.name}) مغلق حالياً أو خارج مواعيد العمل (${store.openTime || '08:00 ص'} - ${store.closeTime || '12:00 ص'}) ولا يمكن استقبال طلبات الآن.`
    };
  }
  return { ok: true, message: '' };
}

function getStoreAverageRating(storeId) {
  const list = (db.reviews || []).filter(r => r.targetType === 'store' && r.targetId === storeId);
  if (!list.length) return { avg: 0, count: 0 };
  const sum = list.reduce((acc, r) => acc + (Number(r.rating) || 0), 0);
  return { avg: Number((sum / list.length).toFixed(1)), count: list.length };
}

function getDriverAverageRating(driverId) {
  const list = (db.reviews || []).filter(r => r.targetType === 'driver' && r.targetId === driverId);
  if (!list.length) return { avg: 0, count: 0 };
  const sum = list.reduce((acc, r) => acc + (Number(r.rating) || 0), 0);
  return { avg: Number((sum / list.length).toFixed(1)), count: list.length };
}

function renderStarsText(rating) {
  const r = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
  return '★'.repeat(r) + '☆'.repeat(5 - r);
}

const computeStore2PctCommission = (subtotal) => Number((Math.max(0, subtotal || 0) * 0.02).toFixed(2));
const computeCustomer3PctServiceFee = (subtotal) => Number((Math.max(0, subtotal || 0) * 0.03).toFixed(2));
const isValidEgyptianPhone = (phone) => /^\d{11}$/.test((phone || '').trim());

function escapeHTML(str = '') {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function validateAndReadMedia(file, allowedTypes, maxBytes, onSuccess) {
  if (!file) return;
  const isAllowed = allowedTypes.some(t =>
    file.type === t || (t.endsWith('/*') && file.type.startsWith(t.slice(0, -1)))
  );
  if (!isAllowed) {
    playErrorBuzzSound();
    showToast('نوع الملف غير مدعوم!', 'error');
    return;
  }
  if (file.size > maxBytes) {
    playErrorBuzzSound();
    showToast(`حجم الملف كبير جداً (الحد الأقصى ${Math.round(maxBytes / 1024)} KB)`, 'error');
    return;
  }
  const reader = new FileReader();
  reader.onload = () => onSuccess(reader.result);
  reader.readAsDataURL(file);
}

const INITIAL_STORES = [
  {
    id: "store_1",
    name: "مطعم المدينة المنورة",
    description: "مشويات وطواجن وسندوتشات طازجة في أبو زنيمة",
    category: "مطاعم",
    zone: "hai1",
    icon: "🥙",
    imageUrl: "images/logo/mm.png",
    username: "madina_store",
    password: "store1",
    online: false,
    openTime: "08:00 ص",
    closeTime: "12:00 ص",
    vodafoneCash: "01011112222",
    instapay: "01011112222",
    whatsapp: "01011112222",
    address: "الحي الأول - أبو زنيمة",
    products: [
      { id: "p1", name: "وجبة مشويات مشكل (نصف كيلو)", price: 180, stock: 25, section: "مشويات", emoji: "🍗", desc: "كفتة وشيش طاووق مع أرز" },
      { id: "p2", name: "طاجن بامية باللحمة البلدي", price: 130, stock: 18, section: "طواجن", emoji: "🍲", desc: "طاجن فرن سخن" },
      { id: "p3", name: "سندوتش فول مدمس", price: 10, stock: 60, section: "سندوتشات", emoji: "🥙", desc: "خبز بلدي طازج" }
    ]
  },
  {
    id: "store_zizo",
    name: "مطعم زيزو",
    description: "كريب، بيتزا، عيش سوري، سندوتشات، حواوشي، وجبات، ريزو وفرايز — طلبات: 01553534434 | كاش: 01055378947",
    category: "مطاعم",
    zone: "hai1",
    icon: "🌯",
    imageUrl: "images/logo/zz.png",
    username: "zizo_restaurant",
    password: "store2",
    online: false,
    openTime: "12:00 م",
    closeTime: "02:00 ص",
    vodafoneCash: "01055378947",
    instapay: "01055378947",
    whatsapp: "01553534434",
    address: "أبو زنيمة - خدمة توصيل سريعة 01143014832",
    products: [
      { id: "z1", name: "ريزو بانيه", price: 60, stock: 40, section: "ريزو", emoji: "🍚", desc: "أرز ريزو مع قطع بانيه" },
      { id: "z2", name: "ريزو كبدة", price: 60, stock: 40, section: "ريزو", emoji: "🍚", desc: "أرز ريزو مع كبدة" },
      { id: "z3", name: "ريزو سجق", price: 60, stock: 40, section: "ريزو", emoji: "🍚", desc: "أرز ريزو مع سجق" },
      { id: "z4", name: "ريزو كفتة", price: 80, stock: 40, section: "ريزو", emoji: "🍚", desc: "أرز ريزو مع كفتة" },
      { id: "z5", name: "ريزو شيش / شاورما", price: 80, stock: 40, section: "ريزو", emoji: "🍚", desc: "أرز ريزو مع شيش طاووق أو شاورما" },
      { id: "z6", name: "فرايز سادة (صغير)", price: 20, stock: 50, section: "فرايز", emoji: "🍟", desc: "بطاطس مقلية سادة - حجم صغير" },
      { id: "z7", name: "فرايز سادة (وسط)", price: 30, stock: 50, section: "فرايز", emoji: "🍟", desc: "بطاطس مقلية سادة - حجم وسط" },
      { id: "z8", name: "فرايز سادة (كبير)", price: 50, stock: 50, section: "فرايز", emoji: "🍟", desc: "بطاطس مقلية سادة - حجم كبير" },
      { id: "z9", name: "فرايز صوصات (صغير)", price: 30, stock: 50, section: "فرايز", emoji: "🍟", desc: "بطاطس مقلية مع صوصات - حجم صغير" },
      { id: "z10", name: "فرايز صوصات (كبير)", price: 50, stock: 50, section: "فرايز", emoji: "🍟", desc: "بطاطس مقلية مع صوصات - حجم كبير" },
      { id: "z11", name: "تشيكن فرايز (صغير)", price: 50, stock: 40, section: "فرايز", emoji: "🍟", desc: "بطاطس مقلية مع قطع دجاج - حجم صغير" },
      { id: "z12", name: "تشيكن فرايز (وسط)", price: 65, stock: 40, section: "فرايز", emoji: "🍟", desc: "بطاطس مقلية مع قطع دجاج - حجم وسط" },
      { id: "z13", name: "تشيكن فرايز (كبير)", price: 90, stock: 40, section: "فرايز", emoji: "🍟", desc: "بطاطس مقلية مع قطع دجاج - حجم كبير" },
      { id: "z14", name: "كريب بانيه", price: 80, stock: 35, section: "كريب فراخ", emoji: "🌯", desc: "قطع بانيه + موزاريلا + فلفل + زيتون + كاتشب" },
      { id: "z15", name: "كريب ستربس", price: 100, stock: 35, section: "كريب فراخ", emoji: "🌯", desc: "ستربس كريسبي + موزاريلا + فلفل + زيتون + كاتشب" },
      { id: "z16", name: "كريب شاورما فراخ", price: 110, stock: 35, section: "كريب فراخ", emoji: "🌯", desc: "شاورما فراخ + موزاريلا + فلفل + زيتون + كاتشب" },
      { id: "z17", name: "كريب شيش طاووق", price: 110, stock: 35, section: "كريب فراخ", emoji: "🌯", desc: "قطع شيش متبلة + موزاريلا + فلفل + زيتون + كاتشب" },
      { id: "z18", name: "كريب مكس فراخ", price: 120, stock: 35, section: "كريب فراخ", emoji: "🌯", desc: "قطع بانيه + شاورما + ستربس + موزاريلا + فلفل + زيتون" },
      { id: "z19", name: "كريب سجق", price: 85, stock: 35, section: "كريب لحوم", emoji: "🥩", desc: "سجق بلدي + موزاريلا + فلفل + زيتون + كاتشب" },
      { id: "z20", name: "كريب برجر", price: 90, stock: 35, section: "كريب لحوم", emoji: "🥩", desc: "برجر مشوي + موزاريلا + فلفل + زيتون + كاتشب" },
      { id: "z21", name: "كريب سوسيس", price: 85, stock: 35, section: "كريب لحوم", emoji: "🥩", desc: "قطع سوسيس + موزاريلا + فلفل + زيتون + كاتشب" },
      { id: "z22", name: "كريب كفته", price: 90, stock: 35, section: "كريب لحوم", emoji: "🥩", desc: "كفتة فحم + موزاريلا + فلفل + زيتون + كاتشب" },
      { id: "z23", name: "كريب كبده", price: 90, stock: 35, section: "كريب لحوم", emoji: "🥩", desc: "كبدة إسكندراني + موزاريلا + فلفل + زيتون + كاتشب" },
      { id: "z24", name: "كريب مكس لحوم", price: 120, stock: 35, section: "كريب لحوم", emoji: "🥩", desc: "سجق + سوسيس + كفتة + موزاريلا + فلفل + زيتون" },
      { id: "z25", name: "كريب بطاطس", price: 70, stock: 40, section: "كريب بطاطس", emoji: "🥔", desc: "بطاطس + زيتون + فلفل + موزاريلا + كاتشب" },
      { id: "z26", name: "كريب بطاطس رومي", price: 80, stock: 40, section: "كريب بطاطس", emoji: "🥔", desc: "بطاطس + زيتون + فلفل + رومي + صوص تكساس" },
      { id: "z27", name: "كريب بطاطس شيدر", price: 80, stock: 40, section: "كريب بطاطس", emoji: "🥔", desc: "بطاطس + زيتون + فلفل + شيدر + صوص خريف" },
      { id: "z28", name: "كريب كرانشيتو", price: 100, stock: 30, section: "كريب مكسات", emoji: "🔥", desc: "بانيه + استربس + بطاطس + فلفل + زيتون + موزاريلا + رومي" },
      { id: "z29", name: "كريب الصاروخ", price: 110, stock: 30, section: "كريب مكسات", emoji: "🔥", desc: "بانيه + سوسيس + كفتة + بطاطس + فلفل + زيتون + موزاريلا + تكساس" },
      { id: "z30", name: "كريب ليفل الوحش", price: 120, stock: 30, section: "كريب مكسات", emoji: "🔥", desc: "شاورما + بانيه + استربس + بطاطس + فلفل + زيتون + موزاريلا + شيدر" },
      { id: "z31", name: "كريب قنبله", price: 120, stock: 30, section: "كريب مكسات", emoji: "🔥", desc: "كفتة + بانيه + استربس + بطاطس + فلفل + زيتون + موزاريلا + رانش" },
      { id: "z32", name: "كريب الماجيك", price: 120, stock: 30, section: "كريب مكسات", emoji: "🔥", desc: "شيش + استربس + بطاطس + شيدر + فلفل + زيتون + موزاريلا + رومي" },
      { id: "z33", name: "كريب ماجنم", price: 120, stock: 30, section: "كريب مكسات", emoji: "🔥", desc: "كفتة + برجر + بطاطس + تركي مدخن + فلفل + زيتون + موزاريلا + رومي" },
      { id: "z34", name: "كريب مكس ميامي", price: 110, stock: 30, section: "كريب مكسات", emoji: "🔥", desc: "سوسيس + برجر + بطاطس + سجق + فلفل + زيتون + موزاريلا + رومي" },
      { id: "z35", name: "كريب مكساتك", price: 130, stock: 30, section: "كريب مكسات", emoji: "🔥", desc: "اعمل المكس اللي نفسك فيه + كل الإضافات اللي تعجبك" },
      { id: "z36", name: "بيتزا بانيه (وسط)", price: 120, stock: 25, section: "بيتزا", emoji: "🍕", desc: "بيتزا حجم وسط" },
      { id: "z37", name: "بيتزا ستربس (وسط)", price: 130, stock: 25, section: "بيتزا", emoji: "🍕", desc: "بيتزا حجم وسط" },
      { id: "z38", name: "بيتزا شاورما فراخ (وسط)", price: 130, stock: 25, section: "بيتزا", emoji: "🍕", desc: "بيتزا حجم وسط" },
      { id: "z39", name: "بيتزا مكس جبن (وسط)", price: 120, stock: 25, section: "بيتزا", emoji: "🍕", desc: "بيتزا حجم وسط" },
      { id: "z40", name: "بيتزا سجق (وسط)", price: 120, stock: 25, section: "بيتزا", emoji: "🍕", desc: "بيتزا حجم وسط" },
      { id: "z41", name: "بيتزا مفروم (وسط)", price: 130, stock: 25, section: "بيتزا", emoji: "🍕", desc: "بيتزا حجم وسط" },
      { id: "z42", name: "بيتزا سوسيس (وسط)", price: 120, stock: 25, section: "بيتزا", emoji: "🍕", desc: "بيتزا حجم وسط" },
      { id: "z43", name: "بيتزا بسطرمه (وسط)", price: 130, stock: 25, section: "بيتزا", emoji: "🍕", desc: "بيتزا حجم وسط" },
      { id: "z44", name: "بيتزا مكس فراخ (وسط)", price: 130, stock: 25, section: "بيتزا", emoji: "🍕", desc: "بيتزا حجم وسط" },
      { id: "z45", name: "بيتزا مكس لحوم (وسط)", price: 130, stock: 25, section: "بيتزا", emoji: "🍕", desc: "بيتزا حجم وسط" },
      { id: "z46", name: "عيش سوري بطاطس", price: 50, stock: 40, section: "عيش سوري", emoji: "🥙", desc: "عيش سوري + تومية + بطاطس + كاتشب + تكساس" },
      { id: "z47", name: "عيش سوري بطاطس جبن", price: 60, stock: 40, section: "عيش سوري", emoji: "🥙", desc: "عيش سوري + تومية + بطاطس + كاتشب + تكساس" },
      { id: "z48", name: "عيش سوري سجق", price: 60, stock: 40, section: "عيش سوري", emoji: "🥙", desc: "عيش سوري + تومية + بطاطس + كاتشب + تكساس" },
      { id: "z49", name: "عيش سوري سوسيس", price: 60, stock: 40, section: "عيش سوري", emoji: "🥙", desc: "عيش سوري + تومية + بطاطس + كاتشب + تكساس" },
      { id: "z50", name: "عيش سوري كبده", price: 70, stock: 40, section: "عيش سوري", emoji: "🥙", desc: "عيش سوري + تومية + بطاطس + كاتشب + تكساس" },
      { id: "z51", name: "عيش سوري كفته", price: 70, stock: 40, section: "عيش سوري", emoji: "🥙", desc: "عيش سوري + تومية + بطاطس + كاتشب + تكساس" },
      { id: "z52", name: "عيش سوري بانيه", price: 70, stock: 40, section: "عيش سوري", emoji: "🥙", desc: "عيش سوري + تومية + بطاطس + كاتشب + تكساس" },
      { id: "z53", name: "عيش سوري ستربس", price: 90, stock: 40, section: "عيش سوري", emoji: "🥙", desc: "عيش سوري + تومية + بطاطس + كاتشب + تكساس" },
      { id: "z54", name: "عيش سوري شاورما فراخ", price: 90, stock: 40, section: "عيش سوري", emoji: "🥙", desc: "عيش سوري + تومية + بطاطس + كاتشب + تكساس" },
      { id: "z55", name: "سندوتش كبده", price: 30, stock: 50, section: "سندوتشات", emoji: "🥖", desc: "سندوتش طازج" },
      { id: "z56", name: "سندوتش سجق", price: 30, stock: 50, section: "سندوتشات", emoji: "🥖", desc: "سندوتش طازج" },
      { id: "z57", name: "سندوتش كفته", price: 40, stock: 50, section: "سندوتشات", emoji: "🥖", desc: "سندوتش طازج" },
      { id: "z58", name: "سندوتش سوسيس", price: 35, stock: 50, section: "سندوتشات", emoji: "🥖", desc: "سندوتش طازج" },
      { id: "z59", name: "سندوتش بانيه", price: 40, stock: 50, section: "سندوتشات", emoji: "🥖", desc: "سندوتش طازج" },
      { id: "z60", name: "سندوتش استربس", price: 50, stock: 50, section: "سندوتشات", emoji: "🥖", desc: "سندوتش طازج" },
      { id: "z61", name: "سندوتش شاورما فراخ", price: 50, stock: 50, section: "سندوتشات", emoji: "🥖", desc: "سندوتش طازج" },
      { id: "z62", name: "سندوتش بطاطس", price: 25, stock: 50, section: "سندوتشات", emoji: "🥖", desc: "سندوتش طازج" },
      { id: "z63", name: "سندوتش بطاطس مكس جبن", price: 30, stock: 50, section: "سندوتشات", emoji: "🥖", desc: "سندوتش طازج" },
      { id: "z64", name: "حواوشي", price: 30, stock: 40, section: "حواوشي", emoji: "🫓", desc: "حواوشي سادة" },
      { id: "z65", name: "حواوشي جبن", price: 40, stock: 40, section: "حواوشي", emoji: "🫓", desc: "حواوشي بالجبن" },
      { id: "z66", name: "حواوشي سجق", price: 40, stock: 40, section: "حواوشي", emoji: "🫓", desc: "حواوشي بالسجق" },
      { id: "z67", name: "وجبه كفته", price: 150, stock: 25, section: "وجبات", emoji: "🍱", desc: "4 قطع كفتة + أرز بسمتي + تومية + بطاطس + مخلل + عيش" },
      { id: "z68", name: "وجبه فراخ مشوي", price: 130, stock: 25, section: "وجبات", emoji: "🍱", desc: "ربع فراخ مشوي + أرز بسمتي + تومية + بطاطس + مخلل + عيش" },
      { id: "z69", name: "وجبه سجق", price: 120, stock: 25, section: "وجبات", emoji: "🍱", desc: "ربع سجق جريل + أرز بسمتي + تومية + بطاطس + مخلل + عيش" },
      { id: "z70", name: "وجبه كبده", price: 130, stock: 25, section: "وجبات", emoji: "🍱", desc: "كبدة إسكندراني + أرز بسمتي + تومية + بطاطس + مخلل + عيش" },
      { id: "z71", name: "وجبه ستربس", price: 130, stock: 25, section: "وجبات", emoji: "🍱", desc: "3 قطع ستربس + أرز بسمتي + تومية + بطاطس + مخلل + عيش" },
      { id: "z72", name: "وجبه بانيه", price: 110, stock: 25, section: "وجبات", emoji: "🍱", desc: "3 قطع بانيه + أرز بسمتي + تومية + بطاطس + مخلل + عيش" },
      { id: "z73", name: "وجبه فراخ بروست", price: 140, stock: 25, section: "وجبات", emoji: "🍱", desc: "قطعتين بروست + أرز بسمتي + تومية + بطاطس + مخلل + عيش" },
      { id: "z74", name: "وجبه مشكل فراخ", price: 150, stock: 25, section: "وجبات", emoji: "🍱", desc: "1 بروست + 1 ستربس + شيش + أرز بسمتي + تومية + بطاطس + مخلل + عيش" },
      { id: "z75", name: "وجبه مشكل لحوم", price: 160, stock: 25, section: "وجبات", emoji: "🍱", desc: "2 كفتة + 2 سجق + 1 برجر + أرز بسمتي + تومية + بطاطس + مخلل + عيش" }
    ]
  },
  {
    id: "store_3",
    name: "سوبر ماركت السلام الشامل",
    description: "سوبر ماركت كبير بأقسام متعددة: ألبان، مخبوزات، بقالة، ومشروبات",
    category: "سوبر ماركت",
    zone: "hai1",
    icon: "🏪",
    imageUrl: "",
    username: "salam_market",
    password: "store3",
    online: false,
    openTime: "07:30 ص",
    closeTime: "12:30 ص",
    vodafoneCash: "01033334444",
    instapay: "01033334444",
    whatsapp: "01033334444",
    address: "الحي الأول - أبو زنيمة",
    products: [
      { id: "p17", name: "زيت ذرة نقي 1 لتر", price: 95, stock: 28, section: "بقالة وجافة", emoji: "🫗", desc: "زيت نقي للقلي والطهي" },
      { id: "p18", name: "مكرونة متنوعة (1 كجم)", price: 32, stock: 55, section: "بقالة وجافة", emoji: "🍝", desc: "أقلام أو خواتم" },
      { id: "p19", name: "زبادي طبيعي (6 أكواب)", price: 36, stock: 40, section: "ألبان وأجبان", emoji: "🥣", desc: "طازج يومياً" },
      { id: "p20", name: "بيبسي كانز (6 علب)", price: 60, stock: 50, section: "مشروبات ومياه", emoji: "🥤", desc: "مثلج" }
    ]
  },
  {
    id: "store_fairouz",
    name: "معصرة الفيروز",
    description: "قصب ومنعشات، عصائر فريش وبلبن، سبيشيال وسلطة فواكه طازجة في أبو زنيمة",
    category: "كافيهات",
    zone: "hai1",
    icon: "🥤",
    imageUrl: "images/logo/mf.png",
    username: "fairouz_juice",
    password: "store4",
    online: false,
    openTime: "10:00 ص",
    closeTime: "01:00 ص",
    vodafoneCash: "01044445555",
    instapay: "01044445555",
    whatsapp: "01044445555",
    address: "أبو زنيمة",
    products: [
      // ================= قسم 1: قصب ومنعشات =================
      { id: "fz_qasab_s", name: "قصب (صغير)", price: 10, stock: 50, section: "قصب ومنعشات" },
      { id: "fz_qasab_m", name: "قصب (وسط)", price: 20, stock: 50, section: "قصب ومنعشات" },
      { id: "fz_qasab_l", name: "قصب (كبير)", price: 30, stock: 50, section: "قصب ومنعشات" },

      { id: "fz_tamar_s", name: "تمر هندي (صغير)", price: 10, stock: 50, section: "قصب ومنعشات" },
      { id: "fz_tamar_m", name: "تمر هندي (وسط)", price: 20, stock: 50, section: "قصب ومنعشات" },
      { id: "fz_tamar_l", name: "تمر هندي (كبير)", price: 30, stock: 50, section: "قصب ومنعشات" },

      { id: "fz_sobia_s", name: "سوبيا (صغير)", price: 10, stock: 50, section: "قصب ومنعشات" },
      { id: "fz_sobia_m", name: "سوبيا (وسط)", price: 20, stock: 50, section: "قصب ومنعشات" },
      { id: "fz_sobia_l", name: "سوبيا (كبير)", price: 30, stock: 50, section: "قصب ومنعشات" },

      { id: "fz_enab_s", name: "عناب (صغير)", price: 10, stock: 50, section: "قصب ومنعشات" },
      { id: "fz_enab_m", name: "عناب (وسط)", price: 20, stock: 50, section: "قصب ومنعشات" },
      { id: "fz_enab_l", name: "عناب (كبير)", price: 30, stock: 50, section: "قصب ومنعشات" },

      { id: "fz_lemon_s", name: "ليمون نعناع (صغير)", price: 15, stock: 50, section: "قصب ومنعشات" },
      { id: "fz_lemon_m", name: "ليمون نعناع (وسط)", price: 20, stock: 50, section: "قصب ومنعشات" },
      { id: "fz_lemon_l", name: "ليمون نعناع (كبير)", price: 30, stock: 50, section: "قصب ومنعشات" },

      { id: "fz_orange_s", name: "برتقال (صغير)", price: 15, stock: 50, section: "قصب ومنعشات" },
      { id: "fz_orange_m", name: "برتقال (وسط)", price: 20, stock: 50, section: "قصب ومنعشات" },
      { id: "fz_orange_l", name: "برتقال (كبير)", price: 30, stock: 50, section: "قصب ومنعشات" },

      // ================= قسم 2: عصائر فريش وبلبن =================
      { id: "fz_mango_s", name: "مانجو (صغير)", price: 35, stock: 50, section: "عصائر فريش وبلبن" },
      { id: "fz_mango_m", name: "مانجو (وسط)", price: 40, stock: 50, section: "عصائر فريش وبلبن" },
      { id: "fz_mango_l", name: "مانجو (كبير)", price: 50, stock: 50, section: "عصائر فريش وبلبن" },

      { id: "fz_banana_s", name: "موز بلبن (صغير)", price: 35, stock: 50, section: "عصائر فريش وبلبن" },
      { id: "fz_banana_m", name: "موز بلبن (وسط)", price: 40, stock: 50, section: "عصائر فريش وبلبن" },
      { id: "fz_banana_l", name: "موز بلبن (كبير)", price: 50, stock: 50, section: "عصائر فريش وبلبن" },

      { id: "fz_guava_s", name: "جوافة بلبن (صغير)", price: 35, stock: 50, section: "عصائر فريش وبلبن" },
      { id: "fz_guava_m", name: "جوافة بلبن (وسط)", price: 40, stock: 50, section: "عصائر فريش وبلبن" },
      { id: "fz_guava_l", name: "جوافة بلبن (كبير)", price: 50, stock: 50, section: "عصائر فريش وبلبن" },

      { id: "fz_straw_s", name: "فراولة بلبن (صغير)", price: 35, stock: 50, section: "عصائر فريش وبلبن" },
      { id: "fz_straw_m", name: "فراولة بلبن (وسط)", price: 40, stock: 50, section: "عصائر فريش وبلبن" },
      { id: "fz_straw_l", name: "فراولة بلبن (كبير)", price: 50, stock: 50, section: "عصائر فريش وبلبن" },

      { id: "fz_prickly_s", name: "تين شوكي (صغير)", price: 35, stock: 50, section: "عصائر فريش وبلبن" },
      { id: "fz_prickly_m", name: "تين شوكي (وسط)", price: 40, stock: 50, section: "عصائر فريش وبلبن" },
      { id: "fz_prickly_l", name: "تين شوكي (كبير)", price: 50, stock: 50, section: "عصائر فريش وبلبن" },

      // ================= قسم 3: سبيشيال وسلطة فواكه =================
      { id: "fz_oreo_m", name: "أوريو (وسط)", price: 40, stock: 50, section: "سبيشيال وسلطة فواكه" },
      { id: "fz_oreo_l", name: "أوريو (كبير)", price: 50, stock: 50, section: "سبيشيال وسلطة فواكه" },

      { id: "fz_avocado_s", name: "أفوكادو (صغير)", price: 65, stock: 50, section: "سبيشيال وسلطة فواكه" },
      { id: "fz_avocado_m", name: "أفوكادو (وسط)", price: 75, stock: 50, section: "سبيشيال وسلطة فواكه" },
      { id: "fz_avocado_l", name: "أفوكادو (كبير)", price: 100, stock: 50, section: "سبيشيال وسلطة فواكه" },

      { id: "fz_dates_s", name: "بلح باللبن (صغير)", price: 35, stock: 50, section: "سبيشيال وسلطة فواكه" },
      { id: "fz_dates_m", name: "بلح باللبن (وسط)", price: 45, stock: 50, section: "سبيشيال وسلطة فواكه" },
      { id: "fz_dates_l", name: "بلح باللبن (كبير)", price: 50, stock: 50, section: "سبيشيال وسلطة فواكه" },

      { id: "fz_kiwi_s", name: "كيوي (صغير)", price: 35, stock: 50, section: "سبيشيال وسلطة فواكه" },
      { id: "fz_kiwi_m", name: "كيوي (وسط)", price: 45, stock: 50, section: "سبيشيال وسلطة فواكه" },
      { id: "fz_kiwi_l", name: "كيوي (كبير)", price: 50, stock: 50, section: "سبيشيال وسلطة فواكه" },

      { id: "fz_cocktail_s", name: "كوكتيل (صغير)", price: 30, stock: 50, section: "سبيشيال وسلطة فواكه" },
      { id: "fz_cocktail_m", name: "كوكتيل (وسط)", price: 40, stock: 50, section: "سبيشيال وسلطة فواكه" },
      { id: "fz_cocktail_l", name: "كوكتيل (كبير)", price: 50, stock: 50, section: "سبيشيال وسلطة فواكه" },

      { id: "fz_pomegranate_s", name: "رمان (صغير)", price: 25, stock: 50, section: "سبيشيال وسلطة فواكه" },
      { id: "fz_pomegranate_m", name: "رمان (وسط)", price: 35, stock: 50, section: "سبيشيال وسلطة فواكه" },
      { id: "fz_pomegranate_l", name: "رمان (كبير)", price: 45, stock: 50, section: "سبيشيال وسلطة فواكه" },

      { id: "fz_fruit_salad_m", name: "سلطة فواكه (وسط)", price: 55, stock: 50, section: "سبيشيال وسلطة فواكه" },
      { id: "fz_fruit_salad_l", name: "سلطة فواكه (كبير)", price: 70, stock: 50, section: "سبيشيال وسلطة فواكه" }
    ]
  }
];

const INITIAL_DRIVERS = [
  { id: "driver_1", name: "أحمد علي (طيار 1)", phone: "01012345678", vehicle: "موتوسيكل", password: "driver1", online: false, earnings: 0 },
  { id: "driver_2", name: "محمود السناوي (طيار 2)", phone: "01198765432", vehicle: "فيسبا", password: "driver2", online: false, earnings: 0 }
];

const DEFAULT_AD_SETTINGS = {
  publisherId: "ca-pub-XXXXXXXXXXXXXXXX",
  storeAdsCount: 2,
  googleAdsCount: 3,
  storeAds: [
    {
      id: "ad_1",
      storeId: "store_1",
      title: "أقوى مشويات وطواجن في أبو زنيمة — اطلبها سخنة لحد بابك",
      badge: "إعلان محل مميز",
      ctaText: "اطلب من المحل الآن",
      mediaType: "image",
      mediaSrc: "",
      mediaUrl: "",
      storeImageUrl: "",
      published: true,
      slotCode: ""
    },
    {
      id: "ad_2",
      storeId: "store_zizo",
      title: "طعم مختلف وتجربة متكاملة من مطعم زيزو — كريب وبيتزا وريزو وفرايز",
      badge: "إعلان مطعم",
      ctaText: "اطلب من مطعم زيزو",
      mediaType: "image",
      mediaSrc: "",
      mediaUrl: "",
      storeImageUrl: "",
      published: true,
      slotCode: ""
    }
  ]
};

let db = {
  adminPassword: "admin2026",
  stores: [],
  drivers: [],
  orders: [],
  joinRequests: [],
  users: [],
  chatMessages: [],
  reviews: [],
  adSettings: JSON.parse(JSON.stringify(DEFAULT_AD_SETTINGS))
};

let authSession = { role: 'customer', entityId: null };
let activeRole = 'customer';
let currentSelectedStoreId = 'store_1';
let currentSelectedDriverId = 'driver_1';
let activeModalStore = null;
let activeSupermarketId = null;
let activeSupermarketSection = 'الكل';
let currentCategoryFilter = 'all';
let selectedChatStoreId = null;
let adminPeriodFilter = 'all';
let adminEntityFilter = 'all';

let unifiedCart = [];
let selectedZone = 'hai2';
let pendingReceiptDataUrl = "";
let pendingStoreImageDataUrl = "";
let pendingPhoneMismatchOrder = null;
let commissionChartInstance = null;
let lastDbRaw = null;
let syncChannel = null;

const DB_KEY = 'abuzneima_v8_fairouz_db';
const SESSION_KEY = 'abuzneima_v8_session';

function renderBrandLogos() {
  document.querySelectorAll('[data-yalla-logo]').forEach(el => {
    const sizeCls = el.getAttribute('data-yalla-logo') || 'w-9 h-9';
    el.outerHTML = `<svg viewBox="0 0 120 120" class="${sizeCls} rounded-full shrink-0" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="شعار يلا سينا">
      <circle cx="60" cy="60" r="56" fill="#0f172a" stroke="#f97316" stroke-width="4" />
      <circle cx="60" cy="60" r="48" fill="none" stroke="#fbbf24" stroke-width="2" stroke-dasharray="4 2.5" />
      <text x="60" y="55" text-anchor="middle" fill="#fbbf24" font-family="Cairo, Tahoma, Arial, sans-serif" font-size="22" font-weight="900">يلا</text>
      <text x="60" y="82" text-anchor="middle" fill="#ffffff" font-family="Cairo, Tahoma, Arial, sans-serif" font-size="23" font-weight="900">سينا</text>
    </svg>`;
  });
}

function normalizeDbState() {
  if (!db || typeof db !== 'object') db = {};
  if (!db.adminPassword) db.adminPassword = "admin2026";
  if (!Array.isArray(db.stores)) db.stores = JSON.parse(JSON.stringify(INITIAL_STORES));
  if (!Array.isArray(db.drivers)) db.drivers = JSON.parse(JSON.stringify(INITIAL_DRIVERS));
  if (!Array.isArray(db.orders)) db.orders = [];
  if (!Array.isArray(db.joinRequests)) db.joinRequests = [];
  if (!Array.isArray(db.users)) db.users = [];
  if (!Array.isArray(db.chatMessages)) db.chatMessages = [];
  if (!Array.isArray(db.reviews)) db.reviews = [];
  if (!db.adSettings || typeof db.adSettings !== 'object') {
    db.adSettings = JSON.parse(JSON.stringify(DEFAULT_AD_SETTINGS));
  } else {
    if (!db.adSettings.publisherId) db.adSettings.publisherId = DEFAULT_AD_SETTINGS.publisherId;
    if (typeof db.adSettings.storeAdsCount !== 'number') db.adSettings.storeAdsCount = DEFAULT_AD_SETTINGS.storeAdsCount;
    if (typeof db.adSettings.googleAdsCount !== 'number') db.adSettings.googleAdsCount = DEFAULT_AD_SETTINGS.googleAdsCount;
    if (!Array.isArray(db.adSettings.storeAds)) db.adSettings.storeAds = JSON.parse(JSON.stringify(DEFAULT_AD_SETTINGS.storeAds));
  }
}

function persistSession() {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify({
      authSession,
      activeRole,
      currentSelectedStoreId,
      currentSelectedDriverId,
      entered: true
    }));
  } catch (e) {}
}

function restoreSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return false;
    const saved = JSON.parse(raw);
    if (!saved || !saved.entered) return false;

    if (saved.currentSelectedStoreId && db.stores.some(s => s.id === saved.currentSelectedStoreId)) {
      currentSelectedStoreId = saved.currentSelectedStoreId;
    }
    if (saved.currentSelectedDriverId && db.drivers.some(d => d.id === saved.currentSelectedDriverId)) {
      currentSelectedDriverId = saved.currentSelectedDriverId;
    }

    const role = saved.authSession?.role || 'customer';
    if (role === 'admin') {
      authSession = { role: 'admin', entityId: null };
    } else if (role === 'merchant' && db.stores.some(s => s.id === saved.authSession?.entityId)) {
      authSession = { role: 'merchant', entityId: saved.authSession.entityId };
      currentSelectedStoreId = saved.authSession.entityId;
      const st = db.stores.find(s => s.id === currentSelectedStoreId);
      if (st) st.online = true;
    } else if (role === 'driver' && db.drivers.some(d => d.id === saved.authSession?.entityId)) {
      authSession = { role: 'driver', entityId: saved.authSession.entityId };
      currentSelectedDriverId = saved.authSession.entityId;
      const dr = db.drivers.find(d => d.id === currentSelectedDriverId);
      if (dr) dr.online = true;
    } else {
      authSession = { role: 'customer', entityId: null };
    }

    const targetRole = ['customer', 'merchant', 'driver', 'admin'].includes(saved.activeRole)
      ? saved.activeRole
      : authSession.role;
    document.getElementById('auth-gateway').classList.add('hidden');
    switchRole(targetRole, true);
    return true;
  } catch (e) {
    return false;
  }
}

function applyExternalDbUpdate(rawStr) {
  if (!rawStr || rawStr === lastDbRaw) return;
  try {
    const prevOrderIds = new Set((db.orders || []).map(o => o.id));
    db = JSON.parse(rawStr);
    lastDbRaw = rawStr;
    normalizeDbState();
    onLoginRoleChange();
    renderAllViews();

    const addedOrders = db.orders.filter(o => !prevOrderIds.has(o.id));
    if (addedOrders.length > 0) {
      const newest = addedOrders[0];
      const isRelevant =
        activeRole === 'admin' ||
        activeRole === 'driver' ||
        (activeRole === 'merchant' && (Array.isArray(newest.storeIds) ? newest.storeIds.includes(currentSelectedStoreId) : newest.storeId === currentSelectedStoreId));
      if (isRelevant) {
        playOrderSuccessCheckSound();
        showToast(`🔔 وصل أوردر جديد فوراً #${newest.id} (${newest.storeName})`);
      }
    }
  } catch (e) {}
}

function setupRealtimeSync() {
  lastDbRaw = localStorage.getItem(DB_KEY);
  window.addEventListener('storage', (ev) => {
    if (ev.key === DB_KEY && ev.newValue) applyExternalDbUpdate(ev.newValue);
  });

  if ('BroadcastChannel' in window) {
    try {
      syncChannel = new BroadcastChannel('abuzneima_v7_sync');
      syncChannel.onmessage = (ev) => {
        if (ev.data && ev.data.type === 'db_updated') {
          applyExternalDbUpdate(localStorage.getItem(DB_KEY));
        }
      };
    } catch (e) {}
  }

  setInterval(() => {
    const currentRaw = localStorage.getItem(DB_KEY);
    if (currentRaw && currentRaw !== lastDbRaw) applyExternalDbUpdate(currentRaw);
  }, 1000);
}

function updateYallaClock() {
  const clockEl = document.getElementById('clock');
  const dateEl = document.getElementById('date');
  if (!clockEl || !dateEl) return;
  const now = new Date();
  let hours = now.getHours();
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  clockEl.innerText = `${String(hours).padStart(2, '0')}:${minutes}:${seconds} ${ampm}`;
  dateEl.innerText = `📅 ${now.toLocaleDateString('ar-EG', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}`;
}

window.onload = function() {
  renderBrandLogos();
  loadState();
  onLoginRoleChange();
  restoreSession();
  renderAllViews();
  setupRealtimeSync();
  setupWelcomeAutoplay();
  updateYallaClock();
  setInterval(updateYallaClock, 1000);
};

function loadState() {
  const saved = localStorage.getItem(DB_KEY);
  if (saved) {
    try {
      db = JSON.parse(saved);
    } catch (e) {
      seedDB();
    }
  } else {
    seedDB();
  }
  normalizeDbState();
  currentSelectedStoreId = db.stores[0]?.id || 'store_1';
  currentSelectedDriverId = db.drivers[0]?.id || 'driver_1';
}

function seedDB() {
  db = {
    adminPassword: "admin2026",
    stores: JSON.parse(JSON.stringify(INITIAL_STORES)),
    drivers: JSON.parse(JSON.stringify(INITIAL_DRIVERS)),
    orders: [],
    joinRequests: [],
    users: [],
    chatMessages: [],
    reviews: [],
    adSettings: JSON.parse(JSON.stringify(DEFAULT_AD_SETTINGS))
  };
  saveState();
}

function saveState() {
  const serialized = JSON.stringify(db);
  try {
    localStorage.setItem(DB_KEY, serialized);
    lastDbRaw = serialized;
  } catch (e) {
    playErrorBuzzSound();
    showToast('تعذر حفظ البيانات: مساحة التخزين في المتصفح ممتلئة (قلل حجم الصور أو الفيديوهات المرفوعة).', 'error');
    return false;
  }
  if (syncChannel) {
    try { syncChannel.postMessage({ type: 'db_updated', ts: Date.now() }); } catch (e) {}
  }
  renderAllViews();
  return true;
}

// =========================================================
// AUTH & ROLE SWITCHING
// =========================================================
function openAuthGateway(preselectRole = null, clearSavedSession = false) {
  if (clearSavedSession) {
    try { localStorage.removeItem(SESSION_KEY); } catch (e) {}
  }
  document.getElementById('login-error-msg').classList.add('hidden');
  document.getElementById('login-password-input').value = '';
  if (preselectRole && ['merchant', 'driver', 'admin'].includes(preselectRole)) {
    document.getElementById('login-role-select').value = preselectRole;
  }
  onLoginRoleChange();
  document.getElementById('auth-gateway').classList.remove('hidden');
}

function onLoginRoleChange() {
  const role = document.getElementById('login-role-select').value;
  const wrapper = document.getElementById('login-entity-wrapper');
  const label = document.getElementById('login-entity-label');
  const select = document.getElementById('login-entity-select');
  if (role === 'admin') {
    wrapper.classList.add('hidden');
  } else if (role === 'merchant') {
    wrapper.classList.remove('hidden');
    label.innerText = 'اختر المحل';
    select.innerHTML = db.stores.map(s => `<option value="${s.id}">${s.icon || '🏪'} ${escapeHTML(s.name)} (${escapeHTML(s.username)})</option>`).join('');
  } else {
    wrapper.classList.remove('hidden');
    label.innerText = 'اختر الطيار';
    select.innerHTML = db.drivers.map(d => `<option value="${d.id}">🏍️ ${escapeHTML(d.name)}</option>`).join('');
  }
}

function enterAsGuest() {
  authSession = { role: 'customer', entityId: null };
  persistSession();
  document.getElementById('auth-gateway').classList.add('hidden');
  switchRole('customer');
  playStarSparkleSound();
  showToast('مرحباً بك في أبوزنيمة! أضف أصنافك من أي محل إلى السلة الموحدة');
}

function handleRoleLogin(e) {
  e.preventDefault();
  const role = document.getElementById('login-role-select').value;
  const entityId = document.getElementById('login-entity-select').value;
  const pass = document.getElementById('login-password-input').value.trim();
  const errEl = document.getElementById('login-error-msg');

  if (role === 'admin') {
    if (pass === db.adminPassword) {
      authSession = { role: 'admin', entityId: null };
      persistSession();
      document.getElementById('auth-gateway').classList.add('hidden');
      switchRole('admin');
      playStarSparkleSound();
      showToast('تم تسجيل الدخول كأدمن ✨');
    } else {
      playErrorBuzzSound();
      errEl.innerText = 'كلمة مرور الأدمن غير صحيحة!';
      errEl.classList.remove('hidden');
    }
    return;
  }

  if (role === 'merchant') {
    const store = db.stores.find(s => s.id === entityId);
    if (store && pass === store.password) {
      store.online = true;
      authSession = { role: 'merchant', entityId: store.id };
      currentSelectedStoreId = store.id;
      persistSession();
      saveState();
      document.getElementById('auth-gateway').classList.add('hidden');
      switchRole('merchant');
      playStarSparkleSound();
      showToast(`تم تسجيل دخول ${store.name} — الحالة: متصل 🟢`);
    } else {
      playErrorBuzzSound();
      errEl.innerText = 'كلمة المرور الخاصة بالمحل غير صحيحة!';
      errEl.classList.remove('hidden');
    }
    return;
  }

  if (role === 'driver') {
    const driver = db.drivers.find(d => d.id === entityId);
    if (driver && pass === driver.password) {
      driver.online = true;
      authSession = { role: 'driver', entityId: driver.id };
      currentSelectedDriverId = driver.id;
      persistSession();
      saveState();
      document.getElementById('auth-gateway').classList.add('hidden');
      switchRole('driver');
      playStarSparkleSound();
      showToast(`تم تسجيل دخول ${driver.name} — الحالة: متصل 🟢`);
    } else {
      playErrorBuzzSound();
      errEl.innerText = 'كلمة المرور الخاصة بالطيار غير صحيحة!';
      errEl.classList.remove('hidden');
    }
  }
}

function requestRoleSwitch(targetRole) {
  if (targetRole === 'customer' || authSession.role === targetRole) {
    switchRole(targetRole);
    return;
  }
  openAuthGateway(targetRole);
}

function switchRole(role, skipPersist = false) {
  activeRole = role;
  if (!skipPersist) persistSession();
  document.querySelectorAll('.role-view').forEach(el => el.classList.add('hidden'));
  document.getElementById(`view-${role}`).classList.remove('hidden');
  document.querySelectorAll('.role-btn').forEach(btn => {
    btn.className = "role-btn text-xs font-bold px-3 py-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-700 transition-all flex items-center gap-1.5";
  });
  const activeBtn = document.getElementById(`btn-role-${role}`);
  if (activeBtn) {
    activeBtn.className = "role-btn text-xs font-bold px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 bg-brand-500 text-white shadow";
  }
  renderAllViews();
}

function updateOnlineDotsInHeader() {
  const mDot = document.getElementById('header-merchant-dot');
  const dDot = document.getElementById('header-driver-dot');
  const currentStore = db.stores.find(s => s.id === currentSelectedStoreId);
  const currentDriver = db.drivers.find(d => d.id === currentSelectedDriverId);
  if (mDot) mDot.className = `w-2 h-2 rounded-full inline-block ${currentStore?.online ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-slate-500'}`;
  if (dDot) dDot.className = `w-2 h-2 rounded-full inline-block ${currentDriver?.online ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]' : 'bg-slate-500'}`;
}

// =========================================================
// CUSTOMER VIEW, GROUPED MENU BOXES, SUPERMARKETS & UNIFIED CART
// =========================================================
function filterStores(category, ev) {
  currentCategoryFilter = category;
  document.querySelectorAll('.cat-filter-btn').forEach(btn => {
    btn.className = "cat-filter-btn px-4 py-1.5 rounded-xl text-xs font-bold bg-white text-slate-600 border border-slate-200 hover:bg-slate-50";
  });
  if (ev && ev.target) ev.target.className = "cat-filter-btn px-4 py-1.5 rounded-xl text-xs font-bold bg-brand-500 text-white shadow";
  renderCustomerStores();
}

function renderStoreAvatar(store, cls = "w-14 h-14 text-3xl") {
  if (store?.imageUrl) {
    return `<img src="${store.imageUrl}" alt="${escapeHTML(store.name)}" class="${cls} object-cover rounded-2xl border border-slate-200 shrink-0" />`;
  }
  return `<span class="${cls} bg-amber-50 rounded-2xl flex items-center justify-center shrink-0">${store?.icon || '🏪'}</span>`;
}

function renderCustomerStores() {
  const container = document.getElementById('customer-stores-grid');
  const q = (document.getElementById('user-search')?.value || '').toLowerCase().trim();
  const filtered = db.stores.filter(s =>
    (currentCategoryFilter === 'all' || s.category === currentCategoryFilter) &&
    (s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q) || (s.description || '').toLowerCase().includes(q))
  );

  if (filtered.length === 0) {
    container.innerHTML = '<div class="col-span-full py-10 text-center text-slate-400 bg-white rounded-2xl border border-dashed">لا توجد محلات مطابقة</div>';
    return;
  }

  container.innerHTML = filtered.map(store => {
    const isSupermarket = store.category === 'سوبر ماركت';
    const sched = getStoreScheduleStatus(store);
    const rat = getStoreAverageRating(store.id);
    const onlinePill = store.online
      ? `<span class="inline-flex items-center gap-1 text-[11px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full"><span class="w-2 h-2 rounded-full bg-emerald-500"></span> متصل</span>`
      : `<span class="inline-flex items-center gap-1 text-[11px] font-bold bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full"><span class="w-2 h-2 rounded-full bg-slate-400"></span> غير متصل</span>`;
    const schedPill = sched.isOpen
      ? `<span class="text-[10px] font-extrabold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">مفتوح</span>`
      : `<span class="text-[10px] font-extrabold bg-red-100 text-red-700 px-2 py-0.5 rounded-full">مغلق / خارج المواعيد</span>`;
    const ratingText = rat.count > 0 ? `⭐ ${rat.avg} (${rat.count})` : '☆ لا توجد تقييمات';

    return `
      <div class="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4">
        <div>
          <div class="flex items-center gap-3">
            ${renderStoreAvatar(store)}
            <div>
              <h4 class="font-bold text-base text-slate-800">${escapeHTML(store.name)}</h4>
              <div class="flex items-center gap-1.5 mt-1 flex-wrap">
                <span class="text-[11px] font-semibold text-brand-600 bg-brand-50 px-2 py-0.5 rounded-md">${escapeHTML(store.category)}</span>
                ${onlinePill}
              </div>
            </div>
          </div>
          <p class="text-xs text-slate-500 mt-2.5">${escapeHTML(store.description || '')}</p>
          <div class="mt-2.5 text-[11px] text-slate-600 bg-slate-50 p-2 rounded-xl space-y-1 font-semibold">
            <div class="flex items-center justify-between gap-1">
              <span>🕒 ${escapeHTML(store.openTime || '08:00 ص')} - ${escapeHTML(store.closeTime || '12:00 ص')}</span>
              ${schedPill}
            </div>
            <div class="flex items-center justify-between text-[10px] text-slate-500">
              <span>الأصناف: <strong>${store.products.length}</strong></span>
              <span class="font-extrabold text-amber-700">${ratingText}</span>
            </div>
          </div>
        </div>

        <div class="flex gap-2">
          <button onclick="openStoreMenuModal('${store.id}')" class="flex-1 bg-slate-900 hover:bg-brand-600 text-white font-bold text-xs py-2.5 rounded-xl transition-all shadow">
            <i class="fa-solid fa-basket-shopping ml-1"></i> استعراض الأصناف
          </button>
          ${isSupermarket ? `
            <button onclick="openSupermarketHubModal('${store.id}')" class="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-3 py-2.5 rounded-xl shadow">
              صفحة السوبر ماركت
            </button>
          ` : ''}
        </div>
      </div>
    `;
  }).join('');
}

// نظام عرض أقسام ومربعات الأحجام لجميع المحلات
function renderGroupedStoreMenu(storeId, storeProducts) {
  const sectionsMap = {};

  storeProducts.forEach(prod => {
    const sec = prod.section || 'عام';
    if (!sectionsMap[sec]) {
      sectionsMap[sec] = {
        emoji: prod.emoji || '🍽️',
        cards: {}
      };
    }

    const match = String(prod.name || '').match(/^(.*?)\s*\((.*?)\)$/);
    const baseName = match ? match[1].trim() : String(prod.name || '').trim();
    const sizeLabel = match ? match[2].trim() : 'عادي';

    if (!sectionsMap[sec].cards[baseName]) {
      sectionsMap[sec].cards[baseName] = {
        baseName,
        emoji: prod.emoji || sectionsMap[sec].emoji || '🛍️',
        desc: prod.desc || '',
        variants: []
      };
    }

    sectionsMap[sec].cards[baseName].variants.push({
      ...prod,
      sizeLabel
    });
  });

  return Object.entries(sectionsMap).map(([sec, secData], idx) => {
    const cardList = Object.values(secData.cards);
    const totalVariants = cardList.reduce((sum, c) => sum + c.variants.length, 0);

    return `
      <details ${idx === 0 ? 'open' : ''} class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
        <summary class="cursor-pointer select-none bg-slate-50 hover:bg-brand-50 px-4 py-3 flex items-center justify-between gap-2 transition-colors">
          <div class="flex items-center gap-2.5">
            <span class="w-9 h-9 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center text-lg shrink-0">${secData.emoji}</span>
            <div>
              <span class="font-extrabold text-sm text-slate-900 block">${escapeHTML(sec)}</span>
              <span class="text-[11px] text-slate-500 font-semibold">${cardList.length} صنف (${totalVariants} خيار)</span>
            </div>
          </div>
          <i class="fa-solid fa-chevron-down text-xs text-slate-400"></i>
        </summary>

        <div class="p-3 grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-slate-100 bg-slate-50/40">
          ${cardList.map(card => {
            const hasMultipleSizes = card.variants.length > 1 || (card.variants[0] && card.variants[0].sizeLabel !== 'عادي');
            const colsClass = card.variants.length === 1
              ? 'grid-cols-1'
              : (card.variants.length === 2 ? 'grid-cols-2' : 'grid-cols-3');

            return `
              <div class="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between gap-2.5">
                <div class="flex items-start justify-between gap-2">
                  <div class="flex items-center gap-2">
                    <span class="text-xl shrink-0">${card.emoji}</span>
                    <div>
                      <h5 class="font-extrabold text-xs sm:text-sm text-slate-900">${escapeHTML(card.baseName)}</h5>
                      ${card.desc ? `<p class="text-[11px] text-slate-500 leading-snug mt-0.5">${escapeHTML(card.desc)}</p>` : ''}
                    </div>
                  </div>
                </div>

                <div class="grid ${colsClass} gap-1.5 pt-1">
                  ${card.variants.map(v => {
                    const stockNum = Number(v.stock ?? 20);
                    const isOut = v.active === false || stockNum <= 0;
                    return `
                      <button type="button"
                        ${isOut ? 'disabled' : `onclick="addToUnifiedCart('${storeId}', '${v.id}')"`}
                        class="${isOut
                          ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                          : 'bg-amber-50/70 hover:bg-brand-500 text-slate-900 hover:text-white border-amber-200 hover:border-brand-500'} border rounded-xl p-2 text-center transition-all flex flex-col items-center justify-center gap-0.5">
                        ${hasMultipleSizes ? `<span class="text-[10px] font-bold opacity-85">${escapeHTML(v.sizeLabel)}</span>` : `<span class="text-[10px] font-bold opacity-75">أضف للسلة</span>`}
                        <strong class="text-xs font-black">${v.price} ج.م</strong>
                        <span class="text-[9px] opacity-75">${isOut ? 'غير متاح' : `متاح: ${stockNum}`}</span>
                      </button>
                    `;
                  }).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </details>
    `;
  }).join('');
}

function openStoreMenuModal(storeId) {
  activeModalStore = db.stores.find(s => s.id === storeId);
  if (!activeModalStore) return;
  document.getElementById('menu-modal-avatar').innerHTML = renderStoreAvatar(activeModalStore, 'w-11 h-11 text-2xl');
  document.getElementById('menu-modal-title').innerText = activeModalStore.name;
  document.getElementById('menu-modal-desc').innerText = `${activeModalStore.category} • ${activeModalStore.description || ''}`;
  const pill = document.getElementById('menu-modal-online-pill');
  pill.innerText = activeModalStore.online ? '🟢 متصل الآن' : '⚪ غير متصل';
  pill.className = `text-[11px] px-2 py-0.5 rounded-full font-bold ${activeModalStore.online ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-700 text-slate-400'}`;

  const prods = activeModalStore.products || [];
  if (prods.length === 0) {
    document.getElementById('menu-modal-products').innerHTML = '<p class="text-xs text-slate-400 text-center py-6">لا توجد أصناف حالياً</p>';
  } else {
    document.getElementById('menu-modal-products').innerHTML = renderGroupedStoreMenu(activeModalStore.id, prods);
  }

  updateModalCartBadge();
  document.getElementById('modal-store-menu').classList.remove('hidden');
}

function openSupermarketHubModal(preselectId = null) {
  const markets = db.stores.filter(s => s.category === 'سوبر ماركت');
  if (markets.length === 0) {
    showToast('لا توجد محلات سوبر ماركت مسجلة حالياً', 'error');
    return;
  }
  activeSupermarketId = preselectId && markets.some(m => m.id === preselectId) ? preselectId : markets[0].id;
  activeSupermarketSection = 'الكل';
  renderSupermarketHub(markets);
  document.getElementById('modal-supermarket-hub').classList.remove('hidden');
}

function renderSupermarketHub(markets = null) {
  const list = markets || db.stores.filter(s => s.category === 'سوبر ماركت');
  document.getElementById('supermarket-tabs').innerHTML = list.map(m => `
    <button onclick="activeSupermarketId='${m.id}'; activeSupermarketSection='الكل'; renderSupermarketHub();" class="px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 ${m.id === activeSupermarketId ? 'bg-blue-700 text-white shadow' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}">
      <span>${m.icon || '🛒'}</span>
      <span>${escapeHTML(m.name)}</span>
      <span class="w-2 h-2 rounded-full ${m.online ? 'bg-emerald-400' : 'bg-slate-400'}"></span>
    </button>
  `).join('');

  const market = list.find(m => m.id === activeSupermarketId) || list[0];
  const sections = ['الكل', ...new Set((market.products || []).map(p => p.section || 'عام'))];
  const items = (market.products || []).filter(p => activeSupermarketSection === 'الكل' || (p.section || 'عام') === activeSupermarketSection);

  document.getElementById('supermarket-active-page').innerHTML = `
    <div class="bg-blue-50/70 border border-blue-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h4 class="font-black text-base text-blue-950">${escapeHTML(market.name)} — صفحة المنتجات الكاملة</h4>
        <p class="text-xs text-blue-800">${escapeHTML(market.description || '')} • المواعيد: ${escapeHTML(market.openTime || '08:00 ص')} - ${escapeHTML(market.closeTime || '12:00 ص')}</p>
      </div>
      <div class="flex gap-1.5 flex-wrap">
        ${sections.map(sec => `
          <button onclick="activeSupermarketSection='${sec}'; renderSupermarketHub();" class="px-3 py-1.5 rounded-xl text-xs font-bold ${sec === activeSupermarketSection ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 border border-blue-200'}">${escapeHTML(sec)}</button>
        `).join('')}
      </div>
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      ${items.map(prod => `
        <div class="bg-white border border-slate-200 rounded-2xl p-3.5 flex flex-col justify-between space-y-2.5 shadow-sm">
          <div class="flex items-start gap-2.5">
            <span class="text-2xl">${prod.emoji || '🛒'}</span>
            <div>
              <span class="text-[10px] font-bold bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md">${escapeHTML(prod.section || 'عام')}</span>
              <h5 class="font-bold text-xs text-slate-800 mt-1">${escapeHTML(prod.name)}</h5>
              <p class="text-[11px] text-slate-500">${escapeHTML(prod.desc || '')}</p>
            </div>
          </div>
          <div class="flex items-center justify-between pt-1 border-t border-slate-100">
            <span class="text-xs font-black text-brand-600">${prod.price} ج.م <span class="text-[10px] text-slate-400 font-semibold">(متاح ${prod.stock ?? 20})</span></span>
            <button onclick="addToUnifiedCart('${market.id}', '${prod.id}')" class="bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold px-3 py-1.5 rounded-xl shadow">+ أضف للسلة</button>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

function addToUnifiedCart(storeId, productId) {
  const store = db.stores.find(s => s.id === storeId);
  const prod = store?.products.find(p => p.id === productId);
  if (!store || !prod) return;

  if (prod.active === false) {
    playErrorBuzzSound();
    showToast(`عذراً، الصنف (${prod.name}) موقوف مؤقتاً من التاجر`, 'error');
    return;
  }

  const orderCheck = isStoreOrderableNow(store);
  if (!orderCheck.ok) {
    playErrorBuzzSound();
    showToast(orderCheck.message, 'error');
    return;
  }

  const availableStock = Number(prod.stock ?? 0);
  const existing = unifiedCart.find(c => c.storeId === storeId && c.product.id === productId);
  const nextQty = existing ? existing.qty + 1 : 1;
  if (availableStock <= 0 || nextQty > availableStock) {
    playErrorBuzzSound();
    showToast('الكمية المطلوبة غير متوفرة في المخزون', 'error');
    return;
  }
  if (existing) existing.qty = nextQty;
  else unifiedCart.push({ storeId: store.id, storeName: store.name, product: prod, qty: 1 });

  playWaterDropSound();
  renderUnifiedCart();
  updateModalCartBadge();
  showToast(`💧 تمت إضافة ${prod.name} من (${store.name}) إلى السلة الموحدة`);
}

function updateUnifiedCartQty(storeId, productId, delta) {
  const idx = unifiedCart.findIndex(c => c.storeId === storeId && c.product.id === productId);
  if (idx > -1) {
    if (delta > 0) {
      const store = db.stores.find(s => s.id === storeId);
      const prod = store?.products.find(p => p.id === productId);
      const availableStock = Number(prod?.stock ?? 0);
      if (unifiedCart[idx].qty + delta > availableStock) {
        playErrorBuzzSound();
        showToast(`الكمية المتاحة في المخزون (${availableStock}) فقط`, 'error');
        return;
      }
    }
    unifiedCart[idx].qty += delta;
    if (unifiedCart[idx].qty <= 0) unifiedCart.splice(idx, 1);
    playWaterDropSound();
  }
  renderUnifiedCart();
  updateModalCartBadge();
}

function clearUnifiedCart() {
  unifiedCart = [];
  renderUnifiedCart();
  updateModalCartBadge();
}

function updateModalCartBadge() {
  const totalQty = unifiedCart.reduce((s, c) => s + c.qty, 0);
  const b1 = document.getElementById('header-cart-badge');
  const b2 = document.getElementById('modal-cart-count-btn');
  if (b1) b1.innerText = totalQty;
  if (b2) b2.innerText = totalQty;
}

function updateCashAvailabilityForZone() {
  const cashOpt = document.getElementById('cash-payment-option');
  const cashNote = document.getElementById('cash-restricted-note');
  const cashRadio = document.querySelector('input[name="payment-method"][value="كاش عند الاستلام"]');
  const vfRadio = document.querySelector('input[name="payment-method"][value="فودافون كاش"]');
  const isAllowed = CASH_ALLOWED_ZONES.includes(selectedZone);

  if (cashOpt) cashOpt.classList.toggle('hidden', !isAllowed);
  if (cashNote) cashNote.classList.toggle('hidden', isAllowed);

  if (!isAllowed && cashRadio && cashRadio.checked) {
    if (vfRadio) vfRadio.checked = true;
    onPaymentMethodChange();
  }
}

function onDeliveryZoneChange() {
  selectedZone = document.querySelector('input[name="delivery-zone"]:checked')?.value || 'hai2';
  updateCashAvailabilityForZone();
  renderUnifiedCart();
}

function detectCustomerZoneGPS() {
  const statusEl = document.getElementById('cust-gps-status');
  if (!navigator.geolocation) {
    showToast('المتصفح لا يدعم GPS', 'error');
    return;
  }
  if (statusEl) statusEl.innerText = '🛰️ جاري التقاط الإحداثيات والتحقق من نطاق التغطية...';
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const lat = Number(pos.coords.latitude.toFixed(6));
      const lng = Number(pos.coords.longitude.toFixed(6));
      const latInput = document.getElementById('order-lat');
      const lngInput = document.getElementById('order-lng');
      const mapInput = document.getElementById('order-map-url');
      if (latInput) latInput.value = lat;
      if (lngInput) lngInput.value = lng;
      if (mapInput) mapInput.value = `https://maps.google.com/?q=${lat},${lng}`;

      const cov = checkCoverageZone(lat, lng);
      if (!cov.inCoverage) {
        if (statusEl) statusEl.innerText = `⛔ الإحداثيات (${lat}, ${lng}) خارج نطاق التغطية الحالي لمدينة أبو زنيمة.`;
        playErrorBuzzSound();
        showToast('الموقع المحدد خارج نطاق التغطية الحالي!', 'error');
        return;
      }
      selectedZone = cov.zone;
      const radio = document.querySelector(`input[name="delivery-zone"][value="${cov.zone}"]`);
      if (radio) radio.checked = true;
      if (statusEl) {
        statusEl.innerText = `✅ ضمن نطاق التغطية (${lat}, ${lng}) — ${ZONE_NAMES[cov.zone]} (رسوم التوصيل ${ZONE_FEES[cov.zone]} ج.م)`;
      }
      playWaterDropSound();
      renderUnifiedCart();
    },
    () => {
      if (statusEl) statusEl.innerText = '⚠️ تعذر التقاط GPS تلقائياً — اختر الشريحة الجغرافية أو أدخل الإحداثيات يدوياً.';
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
}

function renderUnifiedCart() {
  const container = document.getElementById('unified-cart-items');
  const deliveryFee = ZONE_FEES[selectedZone] || 30;
  document.getElementById('uni-zone-label').innerText = ZONE_NAMES[selectedZone] || 'الحي الأول';

  if (unifiedCart.length === 0) {
    container.innerHTML = '<p class="text-xs text-slate-400 text-center py-6 bg-slate-50 rounded-2xl border border-dashed">السلة الموحدة فارغة — أضف أصنافاً من أي محل أو سوبر ماركت.</p>';
    document.getElementById('uni-subtotal').innerText = '0 ج.م';
    if (document.getElementById('uni-service-fee')) document.getElementById('uni-service-fee').innerText = '0.00 ج.م';
    document.getElementById('uni-delivery').innerText = `${deliveryFee} ج.م`;
    document.getElementById('uni-total').innerText = `${deliveryFee} ج.م`;
    refreshPaymentStoreNumbers();
    return;
  }

  const subtotal = unifiedCart.reduce((s, item) => s + item.product.price * item.qty, 0);
  const serviceFee3Pct = computeCustomer3PctServiceFee(subtotal);
  container.innerHTML = unifiedCart.map(item => `
    <div class="flex items-center justify-between bg-slate-50 p-3 rounded-2xl border border-slate-200 text-xs">
      <div>
        <span class="text-[10px] font-extrabold bg-brand-100 text-brand-700 px-2 py-0.5 rounded-md">${escapeHTML(item.storeName)}</span>
        <h5 class="font-bold text-slate-800 mt-1">${escapeHTML(item.product.name)}</h5>
        <span class="text-slate-500">${item.product.price} ج.م × ${item.qty} = <strong>${item.product.price * item.qty} ج.م</strong></span>
      </div>
      <div class="flex items-center gap-1.5">
        <button onclick="updateUnifiedCartQty('${item.storeId}', '${item.product.id}', -1)" class="w-6 h-6 bg-white border rounded-lg font-bold">-</button>
        <span class="font-extrabold px-1">${item.qty}</span>
        <button onclick="updateUnifiedCartQty('${item.storeId}', '${item.product.id}', 1)" class="w-6 h-6 bg-white border rounded-lg font-bold">+</button>
      </div>
    </div>
  `).join('');

  document.getElementById('uni-subtotal').innerText = `${subtotal} ج.م`;
  if (document.getElementById('uni-service-fee')) document.getElementById('uni-service-fee').innerText = `${serviceFee3Pct.toFixed(2)} ج.م`;
  document.getElementById('uni-delivery').innerText = `${deliveryFee} ج.م`;
  document.getElementById('uni-total').innerText = `${(subtotal + serviceFee3Pct + deliveryFee).toFixed(2)} ج.م`;
  updateCashAvailabilityForZone();
  refreshPaymentStoreNumbers();
}

function refreshPaymentStoreNumbers() {
  const involvedStoreIds = [...new Set(unifiedCart.map(c => c.storeId))];
  const storesToShow = involvedStoreIds.length
    ? db.stores.filter(s => involvedStoreIds.includes(s.id))
    : db.stores.slice(0, 2);

  const vfList = document.getElementById('vodafone-per-store-list');
  if (vfList) {
    vfList.innerHTML = storesToShow.map(s => `
      <div class="flex items-center justify-between bg-white px-2.5 py-1.5 rounded-lg border border-red-200">
        <span>${escapeHTML(s.name)}</span>
        <span class="text-red-700 font-black" dir="ltr">${escapeHTML(s.vodafoneCash || '01000000000')}</span>
      </div>
    `).join('');
  }

  const ipList = document.getElementById('instapay-per-store-list');
  if (ipList) {
    ipList.innerHTML = storesToShow.map(s => {
      const acc = s.instapay || s.vodafoneCash || '01000000000';
      const instaUrl = `https://ipn.eg/S/transfer?to=${encodeURIComponent(acc)}`;
      return `
        <div class="flex items-center justify-between bg-white px-2.5 py-1.5 rounded-lg border border-purple-200 gap-2">
          <div class="text-[11px]">
            <strong>${escapeHTML(s.name)}:</strong> <span class="text-purple-800 font-bold" dir="ltr">${escapeHTML(acc)}</span>
          </div>
          <a href="${instaUrl}" target="_blank" class="bg-purple-700 hover:bg-purple-800 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-lg shrink-0">فتح إنستاباي</a>
        </div>
      `;
    }).join('');
  }
}

function onPaymentMethodChange() {
  const method = document.querySelector('input[name="payment-method"]:checked')?.value || 'كاش عند الاستلام';
  const vfBox = document.getElementById('vodafone-per-store-box');
  const ipBox = document.getElementById('instapay-direct-box');
  const recBox = document.getElementById('transfer-receipt-box');

  vfBox.classList.add('hidden');
  ipBox.classList.add('hidden');
  recBox.classList.add('hidden');
  refreshPaymentStoreNumbers();

  if (method === 'فودافون كاش') {
    vfBox.classList.remove('hidden');
    recBox.classList.remove('hidden');
  } else if (method === 'إنستاباي (InstaPay)') {
    ipBox.classList.remove('hidden');
    recBox.classList.remove('hidden');
  }
}

function handleReceiptImageUpload(event) {
  const file = event.target.files?.[0];
  const preview = document.getElementById('transfer-receipt-preview');
  if (!file) {
    pendingReceiptDataUrl = "";
    preview.classList.add('hidden');
    return;
  }
  validateAndReadMedia(file, ['image/jpeg', 'image/png', 'image/webp'], 900 * 1024, (result) => {
    pendingReceiptDataUrl = result;
    preview.src = pendingReceiptDataUrl;
    preview.classList.remove('hidden');
    playWaterDropSound();
    showToast('تم إرفاق صورة إيصال التحويل');
  });
}

// =========================================================
// ORDERS, INVOICE, RECEIPTS & CANCELLATION
// =========================================================
function submitUnifiedOrder() {
  if (unifiedCart.length === 0) {
    playErrorBuzzSound();
    showToast('السلة الموحدة فارغة!', 'error');
    return;
  }

  const latRaw = (document.getElementById('order-lat')?.value || '').trim();
  const lngRaw = (document.getElementById('order-lng')?.value || '').trim();
  const lat = latRaw !== '' ? parseFloat(latRaw) : null;
  const lng = lngRaw !== '' ? parseFloat(lngRaw) : null;
  const cov = checkCoverageZone(lat, lng);
  if (!cov.inCoverage) {
    playErrorBuzzSound();
    showToast('لا يمكن إتمام الطلب: الإحداثيات المدخلة خارج نطاق التغطية!', 'error');
    return;
  }

  for (const sid of [...new Set(unifiedCart.map(c => c.storeId))]) {
    const st = db.stores.find(s => s.id === sid);
    const chk = isStoreOrderableNow(st);
    if (!chk.ok) {
      playErrorBuzzSound();
      showToast(chk.message, 'error');
      return;
    }
  }

  const customerName = (document.getElementById('order-customer-name').value || '').trim() || 'عميل أبو زنيمة';
  const customerPhone = (document.getElementById('order-phone').value || '').trim();
  const extraAddress = (document.getElementById('order-address').value || '').trim();
  const paymentMethod = document.querySelector('input[name="payment-method"]:checked')?.value || 'كاش عند الاستلام';

  if (!isValidEgyptianPhone(customerPhone)) {
    playErrorBuzzSound();
    showToast('رقم الهاتف يجب أن يتكون من 11 رقماً فقط!', 'error');
    return;
  }

  if ((paymentMethod === 'فودافون كاش' || paymentMethod === 'إنستاباي (InstaPay)') && !pendingReceiptDataUrl) {
    playErrorBuzzSound();
    showToast('يرجى إرفاق صورة إيصال التحويل أولاً!', 'error');
    return;
  }

  if (paymentMethod !== 'كاش عند الاستلام' && pendingReceiptDataUrl) {
    const fp = computeReceiptFingerprint(pendingReceiptDataUrl);
    const dup = (db.orders || []).find(o => o.receiptFingerprint && o.receiptFingerprint === fp);
    if (dup) {
      playErrorBuzzSound();
      showToast(`تم رفع نفس صورة الإيصال مسبقاً مع الطلب #${dup.id} — يرجى إرفاق إيصال التحويل الجديد!`, 'error');
      return;
    }
  }

  const activeStatuses = ['pending', 'preparing', 'ready', 'in_delivery'];
  const activeSamePhoneOrders = db.orders.filter(o => o.customerPhone === customerPhone && activeStatuses.includes(o.status));

  if (activeSamePhoneOrders.some(o => (o.customerName || '').trim().toLowerCase() === customerName.toLowerCase())) {
    playErrorBuzzSound();
    showToast('غير مسموح بقبول طلب جديد بنفس الاسم ورقم الهاتف قبل انتهاء الطلب القائم!', 'error');
    return;
  }

  const differentNameSamePhone = activeSamePhoneOrders.find(
    o => (o.customerName || '').trim().toLowerCase() !== customerName.toLowerCase()
  );

  const mapUrlInput = (document.getElementById('order-map-url')?.value || '').trim();
  const draftOrderPayload = {
    customerName,
    customerPhone,
    address: extraAddress ? `${ZONE_NAMES[selectedZone]} - ${extraAddress}` : ZONE_NAMES[selectedZone],
    zone: selectedZone,
    deliveryFee: ZONE_FEES[selectedZone] || 30,
    paymentMethod,
    receiptImage: paymentMethod === 'كاش عند الاستلام' ? '' : pendingReceiptDataUrl,
    coords: (lat !== null && lng !== null) ? { lat, lng } : null,
    mapUrl: mapUrlInput || (lat !== null && lng !== null ? `https://maps.google.com/?q=${lat},${lng}` : '')
  };

  if (differentNameSamePhone) {
    pendingPhoneMismatchOrder = draftOrderPayload;
    document.getElementById('phone-confirm-text').innerText =
      `رقم الهاتف (${customerPhone}) مرتبط بطلب قائم باسم (${differentNameSamePhone.customerName}). هل تؤكد إتمام الطلب باسم (${customerName})؟`;
    document.getElementById('modal-phone-confirm').classList.remove('hidden');
    return;
  }

  finalizeUnifiedOrder(draftOrderPayload);
}

function resolvePhoneMismatch(confirmed) {
  document.getElementById('modal-phone-confirm').classList.add('hidden');
  if (confirmed && pendingPhoneMismatchOrder) {
    const payload = pendingPhoneMismatchOrder;
    pendingPhoneMismatchOrder = null;
    finalizeUnifiedOrder(payload);
  } else {
    pendingPhoneMismatchOrder = null;
  }
}

function finalizeUnifiedOrder(payload) {
  for (const item of unifiedCart) {
    const stObj = db.stores.find(s => s.id === item.storeId);
    const prObj = stObj?.products.find(p => p.id === item.product.id);
    if (!prObj || Number(prObj.stock ?? 0) < item.qty) {
      playErrorBuzzSound();
      showToast(`الكمية المطلوبة من (${item.product.name}) لم تعد متوفرة في المخزون`, 'error');
      return;
    }
  }

  const storeIdsInvolved = [...new Set(unifiedCart.map(c => c.storeId))];
  const storeBreakdowns = storeIdsInvolved.map(sid => {
    const sObj = db.stores.find(s => s.id === sid);
    const sItems = unifiedCart.filter(c => c.storeId === sid);
    const storeSubtotal = sItems.reduce((sum, x) => sum + x.product.price * x.qty, 0);
    const storeFee2Pct = computeStore2PctCommission(storeSubtotal);
    const customerServiceFee3Pct = computeCustomer3PctServiceFee(storeSubtotal);
    const storeNetPayout = Number(Math.max(0, storeSubtotal - storeFee2Pct).toFixed(2));
    return {
      storeId: sid,
      storeName: sObj?.name || sid,
      subtotal: storeSubtotal,
      storeFee2Pct,
      customerServiceFee3Pct,
      commission5Pct: storeFee2Pct,
      storeNetPayout,
      shopStatus: 'pending',
      notifiedAt: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
    };
  });

  const subtotalAmount = storeBreakdowns.reduce((s, b) => s + b.subtotal, 0);
  const totalStoreFee2Pct = Number(storeBreakdowns.reduce((s, b) => s + b.storeFee2Pct, 0).toFixed(2));
  const totalCustomerServiceFee3Pct = computeCustomer3PctServiceFee(subtotalAmount);
  const totalAmount = Number((subtotalAmount + totalCustomerServiceFee3Pct + payload.deliveryFee).toFixed(2));
  const hasTransfer = payload.paymentMethod !== 'كاش عند الاستلام' && Boolean(payload.receiptImage);
  const orderId = "ORD-" + Math.floor(1000 + Math.random() * 9000);

  const newOrder = {
    id: orderId,
    customerName: payload.customerName,
    customerPhone: payload.customerPhone,
    address: payload.address,
    zone: payload.zone,
    customerCoords: payload.coords || null,
    mapUrl: payload.mapUrl || '',
    storeIds: storeIdsInvolved,
    storeName: storeBreakdowns.map(b => b.storeName).join(' + '),
    storeBreakdowns,
    items: unifiedCart.map(c => ({
      storeId: c.storeId,
      storeName: c.storeName,
      productId: c.product.id,
      name: c.product.name,
      qty: c.qty,
      price: c.product.price
    })),
    subtotalAmount,
    serviceFee3Pct: totalCustomerServiceFee3Pct,
    storeFee2Pct: totalStoreFee2Pct,
    deliveryFee: payload.deliveryFee,
    totalAmount,
    commission5Pct: Number((totalStoreFee2Pct + totalCustomerServiceFee3Pct).toFixed(2)),
    paymentMethod: payload.paymentMethod,
    receiptImage: payload.receiptImage,
    receiptStatus: hasTransfer ? 'pending_review' : 'not_required',
    receiptOrderRef: hasTransfer ? orderId : '',
    receiptFingerprint: hasTransfer ? computeReceiptFingerprint(payload.receiptImage) : '',
    cancelReason: '',
    status: "pending",
    driverId: null,
    driverName: null,
    statusHistory: [],
    createdAt: Date.now(),
    timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
    fullDate: new Date().toLocaleDateString('ar-EG')
  };

  appendOrderHistory(newOrder, 'pending', 'العميل', `تم إنشاء الطلب (${ZONE_NAMES[newOrder.zone] || 'الحي الأول'})`);

  unifiedCart.forEach(item => {
    const stObj = db.stores.find(s => s.id === item.storeId);
    const prObj = stObj?.products.find(p => p.id === item.product.id);
    if (prObj) prObj.stock = Math.max(0, Number(prObj.stock ?? 0) - item.qty);
  });

  db.orders.unshift(newOrder);
  if (!db.users.some(u => u.phone === payload.customerPhone)) {
    db.users.push({ name: payload.customerName, phone: payload.customerPhone, address: payload.address });
  }

  unifiedCart = [];
  pendingReceiptDataUrl = "";
  const recFile = document.getElementById('transfer-receipt-file');
  if (recFile) recFile.value = "";
  document.getElementById('transfer-receipt-preview').classList.add('hidden');
  saveState();
  updateModalCartBadge();

  playOrderSuccessCheckSound();
  storeBreakdowns.forEach(b => showToast(`🔔 إشعار للمحل (${b.storeName}): وصل أوردر جديد #${orderId}`));
  openOrderInvoiceModal(orderId);
}

function openOrderInvoiceModal(orderId) {
  const o = db.orders.find(ord => ord.id === orderId);
  if (!o) return;
  document.getElementById('inv-order-id').innerText = `#${o.id}`;
  document.getElementById('inv-date').innerText = `${o.fullDate || ''} • ${o.timestamp}`;
  document.getElementById('inv-customer-name').innerText = o.customerName;
  document.getElementById('inv-customer-phone').innerText = o.customerPhone;
  document.getElementById('inv-customer-address').innerText = o.address;
  document.getElementById('inv-store-name').innerText = o.storeName;
  document.getElementById('inv-payment-method').innerText = o.paymentMethod;
  document.getElementById('inv-distance').innerText = ZONE_NAMES[o.zone] || 'الحي الأول';
  document.getElementById('inv-items-tbody').innerHTML = o.items.map(i => `
    <tr>
      <td class="p-2 font-bold text-black">${escapeHTML(i.name)} <span class="text-[10px] font-bold text-black">(${escapeHTML(i.storeName)})</span></td>
      <td class="p-2 text-center">${i.qty}</td>
      <td class="p-2 text-center">${i.price} ج.م</td>
      <td class="p-2 text-left font-bold">${i.price * i.qty} ج.م</td>
    </tr>
  `).join('');

  const invSvc = typeof o.serviceFee3Pct === 'number' ? o.serviceFee3Pct : computeCustomer3PctServiceFee(o.subtotalAmount || 0);
  document.getElementById('inv-subtotal').innerText = `${o.subtotalAmount} ج.م`;
  if (document.getElementById('inv-service-fee')) document.getElementById('inv-service-fee').innerText = `${invSvc.toFixed(2)} ج.م`;
  document.getElementById('inv-delivery').innerText = `${o.deliveryFee} ج.م`;
  document.getElementById('inv-total').innerText = `${o.totalAmount} ج.م`;

  const recWrap = document.getElementById('inv-receipt-wrapper');
  if (o.receiptImage) {
    document.getElementById('inv-receipt-img').src = o.receiptImage;
    recWrap.classList.remove('hidden');
  } else {
    recWrap.classList.add('hidden');
  }
  document.getElementById('modal-order-invoice').classList.remove('hidden');
}

function openReceiptViewer(orderId) {
  const o = db.orders.find(ord => ord.id === orderId);
  if (!o || !o.receiptImage) {
    showToast('لا توجد صورة إيصال مرفقة لهذا الطلب', 'error');
    return;
  }
  document.getElementById('receipt-viewer-img').src = o.receiptImage;
  document.getElementById('modal-receipt-viewer').classList.remove('hidden');
}

function renderReceiptBadgeHTML(order) {
  const st = order?.receiptStatus || (order?.receiptImage ? 'pending_review' : 'not_required');
  const meta = RECEIPT_STATUS_META[st] || RECEIPT_STATUS_META.not_required;
  const refText = order?.receiptOrderRef ? ` • مرتبط بـ #${order.receiptOrderRef}` : '';
  return `<span class="inline-flex items-center gap-1 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${meta.cls}">${meta.label}${refText}</span>`;
}

function updateOrderReceiptStatus(orderId, nextReceiptStatus) {
  const order = db.orders.find(o => o.id === orderId);
  if (!order) return;
  if (nextReceiptStatus === 'rejected') {
    const reason = prompt('اكتب سبب رفض الإيصال:', 'الصورة غير واضحة أو المبلغ غير مطابق');
    if (!reason || !reason.trim()) return;
    order.receiptRejectReason = reason.trim();
    appendOrderHistory(order, order.status, 'الإدارة / التاجر', `تم رفض الإيصال: ${order.receiptRejectReason}`);
  } else if (nextReceiptStatus === 'approved') {
    order.receiptRejectReason = '';
    appendOrderHistory(order, order.status, 'الإدارة / التاجر', `تم قبول ومطابقة الإيصال للطلب #${order.id}`);
  }
  order.receiptStatus = nextReceiptStatus;
  order.receiptOrderRef = order.id;
  saveState();
  playOrderSuccessCheckSound();
  showToast(nextReceiptStatus === 'approved' ? `تم قبول إيصال الطلب #${order.id}` : `تم رفض إيصال الطلب #${order.id}`);
}

function cancelOrderWithReason(orderId, actorLabel = 'العميل') {
  const order = db.orders.find(o => o.id === orderId);
  if (!order) return;
  if (!canTransitionOrder(order.status, 'cancelled')) {
    playErrorBuzzSound();
    showToast('لا يمكن إلغاء الطلب في حالته الحالية', 'error');
    return;
  }
  const reason = prompt('يرجى كتابة سبب إلغاء الطلب:', 'تغيير رغبة العميل');
  if (!reason || !reason.trim()) return;
  order.status = 'cancelled';
  order.cancelReason = reason.trim();
  (order.storeBreakdowns || []).forEach(b => {
    if (!b.stockRestored) {
      b.stockRestored = true;
      const st = db.stores.find(s => s.id === b.storeId);
      (order.items || []).filter(i => i.storeId === b.storeId).forEach(item => {
        const pr = st?.products.find(p => p.id === item.productId || p.name === item.name);
        if (pr) pr.stock = Number(pr.stock ?? 0) + Number(item.qty || 0);
      });
    }
    b.shopStatus = 'cancelled';
  });
  appendOrderHistory(order, 'cancelled', actorLabel, `سبب الإلغاء: ${order.cancelReason}`);
  saveState();
  showToast(`تم إلغاء الطلب #${order.id} وتسجيل السبب وإرجاع الكميات للمخزون`);
}

function renderCustomerOrders() {
  const container = document.getElementById('customer-orders-list');
  if (db.orders.length === 0) {
    container.innerHTML = '<p class="text-xs text-slate-400 text-center py-4">لا توجد طلبات مسجلة بعد.</p>';
    return;
  }
  container.innerHTML = db.orders.map(o => {
    const curIdx = ORDER_LIFECYCLE_STEPS.indexOf(o.status);
    const stepper = ORDER_LIFECYCLE_STEPS.map((st, idx) => {
      const done = curIdx >= idx;
      return `<span class="text-[9px] font-bold px-2 py-0.5 rounded-full ${done ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'}">${ORDER_STATUS_LABELS[st].split('/')[0].trim()}</span>`;
    }).join('<span class="text-slate-300 text-[10px]">←</span>');
    const mapBtn = o.mapUrl ? `<a href="${escapeHTML(o.mapUrl)}" target="_blank" class="text-[11px] font-bold text-blue-700 underline">موقع GPS</a>` : '';
    const cancelBtn = canTransitionOrder(o.status, 'cancelled')
      ? `<button onclick="cancelOrderWithReason('${o.id}', 'العميل')" class="bg-red-100 hover:bg-red-200 text-red-700 text-[11px] font-bold px-2.5 py-1 rounded-xl">إلغاء الطلب</button>`
      : '';
    const driverBusyNote = o.driverId && o.status === 'in_delivery'
      ? `<span class="text-[11px] font-extrabold bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full">🚴 الطيار (${escapeHTML(o.driverName)}) مشغول بتوصيل أوردر حالياً</span>`
      : '';

    return `
      <div class="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="font-extrabold text-sm text-slate-800">طلب #${o.id}</span>
            <span class="text-xs text-brand-700 font-bold">• ${escapeHTML(o.storeName)}</span>
            ${getStatusBadgeHTML(o.status)}
            ${renderReceiptBadgeHTML(o)}
            ${driverBusyNote}
          </div>
          <div class="flex items-center gap-2">
            ${cancelBtn}
            <button onclick="openOrderInvoiceModal('${o.id}')" class="bg-slate-900 hover:bg-brand-600 text-white text-xs font-bold px-3 py-1.5 rounded-xl">فاتورة PDF</button>
            <span class="text-sm font-black text-slate-900">${o.totalAmount} ج.م</span>
          </div>
        </div>
        <div class="flex items-center gap-1 flex-wrap">${stepper}</div>
        ${o.cancelReason ? `<p class="text-[11px] font-bold text-red-700 bg-red-50 px-2.5 py-1 rounded-lg">السبب المسجل: ${escapeHTML(o.cancelReason)}</p>` : ''}
        <p class="text-xs text-slate-600">العميل: ${escapeHTML(o.customerName)} (${escapeHTML(o.customerPhone)}) • ${escapeHTML(o.address)} ${mapBtn}</p>
        <p class="text-xs text-slate-500">الأصناف: ${o.items.map(i => `${escapeHTML(i.name)} ×${i.qty}`).join('، ')}</p>
      </div>
    `;
  }).join('');
}

// =========================================================
// MERCHANT VIEW
// =========================================================
function cycleMerchantManualOpenState() {
  const store = db.stores.find(s => s.id === currentSelectedStoreId);
  if (!store) return;
  const seq = ['auto', 'open', 'closed'];
  const curIdx = seq.indexOf(store.manualOpenState || 'auto');
  store.manualOpenState = seq[(curIdx + 1) % seq.length];
  saveState();
  playWaterDropSound();
  const mapText = { auto: 'تلقائي حسب المواعيد', open: 'مفتوح الآن (يدوي)', closed: 'مغلق مؤقتاً (يدوي)' };
  showToast(`تم تحديث حالة المتجر (${store.name}): ${mapText[store.manualOpenState]}`);
}

function toggleProductActive(prodId) {
  const store = db.stores.find(s => s.id === currentSelectedStoreId);
  const prod = store?.products.find(p => p.id === prodId);
  if (!prod) return;
  prod.active = prod.active === false ? true : false;
  if (!prod.active) {
    unifiedCart = unifiedCart.filter(c => !(c.storeId === store.id && c.product.id === prod.id));
    updateModalCartBadge();
  }
  saveState();
  playWaterDropSound();
  showToast(prod.active ? `تم تفعيل الصنف (${prod.name})` : `تم إيقاف الصنف (${prod.name}) مؤقتاً`);
}

function renderMerchantPanel() {
  const store = db.stores.find(s => s.id === currentSelectedStoreId);
  if (!store) return;

  document.getElementById('merchant-avatar').innerHTML = renderStoreAvatar(store, 'w-12 h-12 text-2xl');
  document.getElementById('merchant-store-name').innerText = store.name;

  const onlineBadge = document.getElementById('merchant-online-badge');
  onlineBadge.className = store.online
    ? "inline-flex items-center gap-1.5 text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300"
    : "inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600";
  onlineBadge.innerHTML = store.online
    ? '<span class="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> متصل الآن'
    : '<span class="w-2.5 h-2.5 rounded-full bg-slate-400"></span> غير متصل';

  const manualBtn = document.getElementById('merchant-toggle-open-btn');
  if (manualBtn) {
    const mState = store.manualOpenState || 'auto';
    if (mState === 'open') {
      manualBtn.className = 'text-xs bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl font-bold shadow flex items-center gap-1.5';
      manualBtn.innerHTML = '<i class="fa-solid fa-door-open"></i> حالة المتجر: مفتوح يدوياً';
    } else if (mState === 'closed') {
      manualBtn.className = 'text-xs bg-red-600 hover:bg-red-700 text-white px-3.5 py-2 rounded-xl font-bold shadow flex items-center gap-1.5';
      manualBtn.innerHTML = '<i class="fa-solid fa-door-closed"></i> حالة المتجر: مغلق يدوياً';
    } else {
      manualBtn.className = 'text-xs bg-slate-700 hover:bg-slate-800 text-white px-3.5 py-2 rounded-xl font-bold shadow flex items-center gap-1.5';
      manualBtn.innerHTML = '<i class="fa-solid fa-clock"></i> حالة المتجر: تلقائي حسب المواعيد';
    }
  }

  document.getElementById('merchant-hours-summary').innerText = `🕒 المواعيد: ${store.openTime || '08:00 ص'} - ${store.closeTime || '12:00 ص'}`;
  document.getElementById('merchant-contacts-summary').innerText = `📱 فودافون كاش: ${store.vodafoneCash} | ⚡ إنستاباي: ${store.instapay}`;
  document.getElementById('merchant-whatsapp-shortcut-btn').href = `https://wa.me/2${(store.whatsapp || '01000000000').replace(/^0/, '')}`;

  const storeOrders = db.orders.filter(o => Array.isArray(o.storeIds) ? o.storeIds.includes(store.id) : o.storeId === store.id);
  const pendingCount = storeOrders.filter(o => {
    const br = (o.storeBreakdowns || []).find(b => b.storeId === store.id);
    const st = br ? br.shopStatus : o.status;
    return st === 'pending' || st === 'preparing';
  }).length;

  const periodSel = document.getElementById('merchant-period-select')?.value || 'all';
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const sevenDays = Date.now() - 7 * 24 * 60 * 60 * 1000;

  let deliveredCount = 0;
  let periodNet = 0;
  storeOrders.filter(o => o.status === 'delivered').forEach(o => {
    const br = (o.storeBreakdowns || []).find(b => b.storeId === store.id);
    if (!br || br.shopStatus === 'rejected' || br.shopStatus === 'cancelled') return;
    deliveredCount += 1;
    const ts = typeof o.createdAt === 'number' ? o.createdAt : Date.now();
    const inPeriod =
      periodSel === 'all' ||
      (periodSel === 'today' && ts >= startToday) ||
      (periodSel === 'week' && ts >= sevenDays) ||
      (periodSel === 'month' && ts >= startMonth);
    if (inPeriod) {
      const f2 = typeof br.storeFee2Pct === 'number' ? br.storeFee2Pct : computeStore2PctCommission(br.subtotal || 0);
      periodNet += Math.max(0, Number(br.subtotal || 0) - f2);
    }
  });

  document.getElementById('stat-merchant-pending').innerText = pendingCount;
  document.getElementById('stat-merchant-delivered-count').innerText = deliveredCount;
  document.getElementById('stat-merchant-net-sales').innerText = `${periodNet.toFixed(2)} ج.م`;
  document.getElementById('merchant-orders-count').innerText = `${storeOrders.length} طلب`;

  document.getElementById('merchant-orders-list').innerHTML = storeOrders.map(o => {
    const br = (o.storeBreakdowns || []).find(b => b.storeId === store.id) || {
      subtotal: o.subtotalAmount,
      commission5Pct: o.commission5Pct,
      storeNetPayout: o.subtotalAmount - o.commission5Pct,
      shopStatus: o.status
    };
    const shopSt = br.shopStatus || o.status;
    const myItems = o.items.filter(i => i.storeId === store.id);
    const fee2 = typeof br.storeFee2Pct === 'number' ? br.storeFee2Pct : computeStore2PctCommission(br.subtotal);

    return `
      <div class="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2.5">
        <div class="flex justify-between items-start">
          <div>
            <span class="font-extrabold text-sm text-slate-800">إشعار طلب للمحل — #${o.id}</span>
            <span class="text-xs text-slate-500 block">العميل: ${escapeHTML(o.customerName)} (${escapeHTML(o.customerPhone)}) • ${escapeHTML(o.address)}</span>
          </div>
          ${getStatusBadgeHTML(shopSt)}
        </div>
        <div class="bg-white p-2.5 rounded-xl border text-xs space-y-1">
          ${myItems.map(i => `<div class="flex justify-between"><span>• ${escapeHTML(i.name)} ×${i.qty}</span><span>${i.price * i.qty} ج.م</span></div>`).join('')}
        </div>
        <div class="bg-blue-50/70 border border-blue-200 rounded-xl p-2.5 text-xs flex flex-wrap items-center justify-between gap-2">
          <span>إجمالي أصناف المحل: <strong>${br.subtotal} ج.م</strong></span>
          <span class="text-blue-800">عمولة المحل (2%): <strong>${fee2.toFixed(2)} ج.م</strong></span>
          <span class="text-emerald-700 font-black">الداخِل للمحل: ${Number(Math.max(0, br.subtotal - fee2)).toFixed(2)} ج.م</span>
        </div>
        ${o.receiptImage ? `<button onclick="openReceiptViewer('${o.id}')" class="text-xs bg-amber-500 text-white font-bold px-3 py-1 rounded-lg">عرض إيصال التحويل</button>` : ''}
        <div class="flex gap-2 pt-1">
          ${shopSt === 'pending' ? `
            <button onclick="merchantAdvanceOrder('${o.id}', 'preparing')" class="flex-1 bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs py-2 rounded-xl shadow">
              <i class="fa-solid fa-check ml-1"></i> قبول وبدء التحضير
            </button>
            <button onclick="merchantAdvanceOrder('${o.id}', 'rejected')" class="px-4 bg-red-600 hover:bg-red-700 text-white font-bold text-xs py-2 rounded-xl shadow">
              <i class="fa-solid fa-xmark ml-1"></i> رفض الأوردر
            </button>
          ` : ''}
          ${shopSt === 'preparing' ? `
            <button onclick="merchantAdvanceOrder('${o.id}', 'ready')" class="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-2 rounded-xl shadow">
              إنهاء التحضير (في انتظار الطيار)
            </button>
            <button onclick="merchantAdvanceOrder('${o.id}', 'rejected')" class="px-4 bg-red-100 hover:bg-red-200 text-red-700 border border-red-300 font-bold text-xs py-2 rounded-xl">رفض</button>
          ` : ''}
          ${shopSt === 'ready' ? `<span class="text-xs font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl w-full text-center">✅ طلب هذا المحل جاهز وفي انتظار الطيار</span>` : ''}
          ${shopSt === 'rejected' ? `<span class="text-xs font-extrabold text-red-700 bg-red-50 border border-red-200 px-3 py-1.5 rounded-xl w-full text-center">❌ تم رفض هذا الطلب من صاحب المكان</span>` : ''}
        </div>
      </div>
    `;
  }).join('') || '<p class="text-xs text-slate-400 text-center py-6">لا توجد طلبات واردة لهذا المحل</p>';

  document.getElementById('merchant-products-list').innerHTML = (store.products || []).map(p => {
    const isActive = p.active !== false;
    return `
      <div class="flex items-center justify-between ${isActive ? 'bg-slate-50' : 'bg-red-50/50 opacity-75'} p-3 rounded-xl border ${isActive ? 'border-slate-200' : 'border-red-200'}">
        <div class="flex items-center gap-2.5">
          <span class="text-xl">${p.emoji || '🛍️'}</span>
          <div>
            <h5 class="font-bold text-xs text-slate-800">${escapeHTML(p.name)}
              <span class="bg-slate-200 text-slate-800 px-1.5 py-0.5 rounded text-[10px]">كمية: ${p.stock ?? 20}</span>
              ${!isActive ? '<span class="bg-red-100 text-red-700 px-1.5 py-0.5 rounded text-[10px] font-extrabold">موقوف</span>' : ''}
            </h5>
            <span class="text-xs text-brand-600 font-extrabold">${p.price} ج.م</span>
          </div>
        </div>
        <div class="flex items-center gap-1">
          <button onclick="toggleProductActive('${p.id}')" class="text-[10px] font-bold px-2 py-1 rounded-lg ${isActive ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}">
            ${isActive ? 'إيقاف' : 'تفعيل'}
          </button>
          <button onclick="openEditProductModal('${p.id}')" class="text-blue-600 hover:bg-blue-50 p-1.5 rounded-lg text-xs"><i class="fa-solid fa-pen"></i></button>
          <button onclick="deleteProduct('${p.id}')" class="text-red-500 hover:bg-red-50 p-1.5 rounded-lg text-xs"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>
    `;
  }).join('');
}

function merchantAdvanceOrder(orderId, nextStatus) {
  const order = db.orders.find(o => o.id === orderId);
  const store = db.stores.find(s => s.id === currentSelectedStoreId);
  if (!order || !store) return;

  const breakdowns = Array.isArray(order.storeBreakdowns) ? order.storeBreakdowns : [];
  const myBr = breakdowns.find(b => b.storeId === store.id);
  const curShopStatus = myBr ? myBr.shopStatus : order.status;

  if (!canTransitionOrder(curShopStatus, nextStatus)) {
    playErrorBuzzSound();
    showToast(`انتقال غير مسموح من (${ORDER_STATUS_LABELS[curShopStatus] || curShopStatus}) إلى (${ORDER_STATUS_LABELS[nextStatus] || nextStatus})`, 'error');
    return;
  }

  if (nextStatus === 'rejected') {
    const reason = prompt('يرجى تسجيل سبب رفض الطلب:', 'الصنف غير متوفر حالياً');
    if (!reason || !reason.trim()) return;
    order.cancelReason = reason.trim();
    if (myBr) {
      myBr.shopStatus = 'rejected';
      myBr.rejectReason = reason.trim();
      if (!myBr.stockRestored) {
        myBr.stockRestored = true;
        (order.items || [])
          .filter(i => i.storeId === store.id)
          .forEach(item => {
            const prod = (store.products || []).find(p => (item.productId && p.id === item.productId) || p.name === item.name);
            if (prod) prod.stock = Number(prod.stock ?? 0) + Number(item.qty || 0);
          });
      }
    }
    appendOrderHistory(order, 'rejected', store.name, `سبب الرفض: ${reason.trim()}`);

    const activeBreakdowns = breakdowns.filter(b => b.shopStatus !== 'rejected');
    const activeSubtotal = activeBreakdowns.reduce((s, b) => s + Number(b.subtotal || 0), 0);
    const activeStoreFee2 = Number(activeBreakdowns.reduce((s, b) => s + Number(b.storeFee2Pct ?? computeStore2PctCommission(b.subtotal || 0)), 0).toFixed(2));
    const activeServiceFee3 = activeBreakdowns.length ? computeCustomer3PctServiceFee(activeSubtotal) : 0;

    order.subtotalAmount = activeSubtotal;
    order.storeFee2Pct = activeStoreFee2;
    order.serviceFee3Pct = activeServiceFee3;
    order.commission5Pct = Number((activeStoreFee2 + activeServiceFee3).toFixed(2));
    order.totalAmount = activeBreakdowns.length
      ? Number((activeSubtotal + activeServiceFee3 + Number(order.deliveryFee || 0)).toFixed(2))
      : 0;

    if (activeBreakdowns.length === 0) order.status = 'rejected';
    else if (activeBreakdowns.every(b => b.shopStatus === 'ready')) order.status = 'ready';

    saveState();
    playErrorBuzzSound();
    showToast(`❌ تم رفض طلب (${store.name}) في الأوردر #${order.id} وإرجاع الكميات للمخزون`, 'error');
    return;
  }

  if (myBr) myBr.shopStatus = nextStatus;
  appendOrderHistory(order, nextStatus, store.name, ORDER_STATUS_LABELS[nextStatus] || nextStatus);

  const activeBreakdowns = breakdowns.filter(b => b.shopStatus !== 'rejected');
  const allShopsReady = activeBreakdowns.length > 0
    ? activeBreakdowns.every(b => b.shopStatus === 'ready')
    : (nextStatus === 'ready');

  if (allShopsReady) order.status = 'ready';
  else if (order.status === 'pending') order.status = 'preparing';

  saveState();
  playOrderSuccessCheckSound();

  if (nextStatus === 'ready' && allShopsReady) {
    const places = activeBreakdowns.map(b => b.storeName).join(' + ') || store.name;
    const msg = `جميع المحلات أنهت أوردر العميل (${order.customerName}) #${order.id} وفي انتظار الطيار في: ${places}`;
    showToast(`🏍️ إشعار للطيار: ${msg}`);
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('أوردر مجمع جاهز في جميع المحلات', { body: msg });
    }
  } else if (nextStatus === 'ready') {
    showToast(`✅ تم تجهيز طلب (${store.name}) للأوردر #${order.id} — بانتظار انتهاء باقي المحلات`);
  } else if (nextStatus === 'preparing') {
    showToast(`✅ تم قبول الأوردر #${order.id} وبدأ التحضير في (${store.name})`);
  }
}

function openAddProductModal() {
  document.getElementById('prod-modal-title').innerText = 'إضافة صنف جديد للمحل';
  document.getElementById('edit-prod-id').value = '';
  document.getElementById('prod-name').value = '';
  document.getElementById('prod-price').value = '';
  document.getElementById('prod-stock').value = '20';
  document.getElementById('prod-section').value = 'عام';
  document.getElementById('prod-emoji').value = '🛍️';
  document.getElementById('prod-desc').value = '';
  document.getElementById('modal-add-product').classList.remove('hidden');
}

function openEditProductModal(prodId) {
  const store = db.stores.find(s => s.id === currentSelectedStoreId);
  const prod = store?.products.find(p => p.id === prodId);
  if (!prod) return;
  document.getElementById('prod-modal-title').innerText = 'تعديل الصنف والكمية';
  document.getElementById('edit-prod-id').value = prod.id;
  document.getElementById('prod-name').value = prod.name;
  document.getElementById('prod-price').value = prod.price;
  document.getElementById('prod-stock').value = prod.stock ?? 20;
  document.getElementById('prod-section').value = prod.section || 'عام';
  document.getElementById('prod-emoji').value = prod.emoji || '🛍️';
  document.getElementById('prod-desc').value = prod.desc || '';
  document.getElementById('modal-add-product').classList.remove('hidden');
}

function saveProductForm(e) {
  e.preventDefault();
  const store = db.stores.find(s => s.id === currentSelectedStoreId);
  if (!store) return;
  const editId = document.getElementById('edit-prod-id').value;
  const payload = {
    name: document.getElementById('prod-name').value.trim(),
    price: parseFloat(document.getElementById('prod-price').value),
    stock: parseInt(document.getElementById('prod-stock').value, 10) || 0,
    section: document.getElementById('prod-section').value.trim() || 'عام',
    emoji: document.getElementById('prod-emoji').value.trim() || '🛍️',
    desc: document.getElementById('prod-desc').value.trim()
  };
  if (editId) {
    const idx = store.products.findIndex(p => p.id === editId);
    if (idx > -1) store.products[idx] = { ...store.products[idx], ...payload };
  } else {
    store.products.push({ id: "prod_" + Date.now(), active: true, ...payload });
  }
  saveState();
  closeModal('modal-add-product');
  playOrderSuccessCheckSound();
  showToast('تم حفظ الصنف بنجاح');
}

function deleteProduct(prodId) {
  const store = db.stores.find(s => s.id === currentSelectedStoreId);
  if (!store) return;
  store.products = store.products.filter(p => p.id !== prodId);
  saveState();
  showToast('تم حذف الصنف');
}

function openMerchantSettingsModal() {
  const store = db.stores.find(s => s.id === currentSelectedStoreId);
  if (!store) return;
  document.getElementById('merch-open-time').value = store.openTime || '08:00 ص';
  document.getElementById('merch-close-time').value = store.closeTime || '12:00 ص';
  document.getElementById('merch-vodafone-num').value = store.vodafoneCash || '';
  document.getElementById('merch-instapay-acc').value = store.instapay || '';
  document.getElementById('merch-whatsapp-num').value = store.whatsapp || '';
  document.getElementById('modal-merchant-settings').classList.remove('hidden');
}

function saveMerchantSettings(e) {
  e.preventDefault();
  const store = db.stores.find(s => s.id === currentSelectedStoreId);
  if (!store) return;
  const vf = document.getElementById('merch-vodafone-num').value.trim();
  const wa = document.getElementById('merch-whatsapp-num').value.trim();
  if (!isValidEgyptianPhone(vf) || !isValidEgyptianPhone(wa)) {
    playErrorBuzzSound();
    showToast('أرقام فودافون كاش والواتساب يجب أن تتكون من 11 رقماً فقط!', 'error');
    return;
  }
  store.openTime = document.getElementById('merch-open-time').value.trim();
  store.closeTime = document.getElementById('merch-close-time').value.trim();
  store.vodafoneCash = vf;
  store.instapay = document.getElementById('merch-instapay-acc').value.trim();
  store.whatsapp = wa;
  saveState();
  closeModal('modal-merchant-settings');
  playOrderSuccessCheckSound();
  showToast('تم حفظ مواعيد الفتح وأرقام الدفع والواتساب');
}

// =========================================================
// DRIVER VIEW
// =========================================================
function renderDriverPanel() {
  const driver = db.drivers.find(d => d.id === currentSelectedDriverId);
  if (!driver) return;

  document.getElementById('driver-header-name').innerText = driver.name;
  document.getElementById('driver-vehicle-badge').innerText = `🏍️ ${driver.vehicle}`;

  const onlineBadge = document.getElementById('driver-online-badge');
  onlineBadge.className = driver.online
    ? "inline-flex items-center gap-1.5 text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/40"
    : "inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-400";
  onlineBadge.innerHTML = driver.online
    ? '<span class="w-2.5 h-2.5 rounded-full bg-emerald-400"></span> متصل الآن'
    : '<span class="w-2.5 h-2.5 rounded-full bg-slate-500"></span> غير متصل';

  const activeOrders = db.orders.filter(o => o.driverId === driver.id && o.status === 'in_delivery');
  const isDriverBusy = activeOrders.length > 0;
  document.getElementById('driver-busy-badge').classList.toggle('hidden', !isDriverBusy);

  const availableOrders = isDriverBusy ? [] : db.orders.filter(o => o.status === 'ready' && !o.driverId);
  document.getElementById('stat-driver-available').innerText = availableOrders.length;
  document.getElementById('stat-driver-active').innerText = activeOrders.length;
  document.getElementById('stat-driver-earnings').innerText = `${driver.earnings || 0} ج.م`;

  document.getElementById('driver-available-orders').innerHTML = availableOrders.map(o => {
    const activeStops = (o.storeBreakdowns || []).filter(b => b.shopStatus !== 'rejected');
    const stops = activeStops.map(b => {
      const stopItems = (o.items || []).filter(i => i.storeId === b.storeId).map(i => `${escapeHTML(i.name)} ×${i.qty}`).join('، ');
      return `<div class="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-[11px] flex justify-between items-center gap-2">
        <span><strong>📍 ${escapeHTML(b.storeName)}</strong>: ${stopItems}</span>
        <span class="font-extrabold text-emerald-700 shrink-0">جاهز بانتظار الطيار</span>
      </div>`;
    }).join('');
    return `
      <div class="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2.5">
        <div class="flex justify-between items-start">
          <div>
            <span class="font-extrabold text-sm text-slate-800">طلب مجمع جاهز #${o.id} — العميل: ${escapeHTML(o.customerName)}</span>
            <span class="text-xs font-bold text-emerald-700 block">جميع المحلات خلصت وفي انتظار الطيار (${activeStops.length} أماكن)</span>
          </div>
          <span class="text-xs font-black bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-lg">+${o.deliveryFee} ج.م</span>
        </div>
        <div class="space-y-1">${stops}</div>
        <p class="text-xs text-slate-600">التوصيل إلى: <strong>${ZONE_NAMES[o.zone] || escapeHTML(o.address)}</strong> • هاتف العميل: ${escapeHTML(o.customerPhone)}</p>
        <button onclick="acceptOrderDriver('${o.id}')" ${isDriverBusy ? 'disabled' : ''} class="w-full ${isDriverBusy ? 'bg-slate-300 text-slate-500 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700 text-white'} font-bold text-xs py-2.5 rounded-xl shadow">
          ${isDriverBusy ? '🔒 لديك أوردر قيد التوصيل — أنهِهِ أولاً لقبول أوردر جديد' : 'قبول الأوردر واستلامه من جميع المحلات'}
        </button>
      </div>
    `;
  }).join('') || '<p class="text-xs text-slate-400 text-center py-6">لا توجد أوردرات مكتملة الجاهزية من جميع المحلات حالياً</p>';

  document.getElementById('driver-active-orders').innerHTML = activeOrders.map(o => `
    <div class="bg-emerald-50/60 p-4 rounded-2xl border border-emerald-200 space-y-2.5">
      <div class="flex justify-between items-start">
        <div>
          <span class="font-extrabold text-sm text-slate-800">طلب #${o.id}</span>
          <span class="text-xs font-bold text-emerald-700 block">مع الطيار: ${escapeHTML(driver.name)}</span>
        </div>
        <span class="text-xs font-black text-slate-900">${o.totalAmount} ج.م</span>
      </div>
      <p class="text-xs text-slate-700">العميل: ${escapeHTML(o.customerName)} (${escapeHTML(o.customerPhone)}) • ${escapeHTML(o.address)}</p>
      <button onclick="completeOrderDriver('${o.id}')" class="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-2.5 rounded-xl shadow">
        <i class="fa-solid fa-circle-check text-emerald-400 ml-1"></i> إنهاء وتأكيد توصيل الأوردر
      </button>
    </div>
  `).join('') || '<p class="text-xs text-slate-400 text-center py-6">لا يوجد أوردر قيد التوصيل حالياً</p>';
}

function acceptOrderDriver(orderId) {
  try {
    const latestRaw = localStorage.getItem(DB_KEY);
    if (latestRaw) {
      const latestDb = JSON.parse(latestRaw);
      if (latestDb && Array.isArray(latestDb.orders)) db.orders = latestDb.orders;
    }
  } catch (e) {}

  const driver = db.drivers.find(d => d.id === currentSelectedDriverId);
  const order = db.orders.find(o => o.id === orderId);
  if (!driver || !order) return;

  if (db.orders.some(o => o.driverId === driver.id && o.status === 'in_delivery')) {
    playErrorBuzzSound();
    showToast('لا يمكنك استلام طلب جديد قبل إنهاء توصيل طلبك الحالي!', 'error');
    return;
  }
  if (order.status !== 'ready' || order.driverId || order.claimLockTs) {
    playErrorBuzzSound();
    showToast('تم استلام هذا الطلب بالفعل من مندوب آخر!', 'error');
    renderDriverPanel();
    return;
  }

  order.claimLockTs = Date.now();
  order.driverId = driver.id;
  order.driverName = driver.name;
  order.status = 'in_delivery';
  appendOrderHistory(order, 'in_delivery', driver.name, 'استلم المندوب الطلب وبدأ التوصيل');
  saveState();
  playOrderSuccessCheckSound();
  showToast(`تم إسناد الطلب #${order.id} حصرياً للمندوب (${driver.name})`);
}

function completeOrderDriver(orderId) {
  const driver = db.drivers.find(d => d.id === currentSelectedDriverId);
  const order = db.orders.find(o => o.id === orderId);
  if (!driver || !order) return;

  if (canTransitionOrder(order.status, 'delivered')) {
    appendOrderHistory(order, 'delivered', driver.name, 'تم تسليم الطلب للعميل بنجاح');
  }
  order.claimLockTs = null;
  order.status = 'delivered';
  driver.earnings = (driver.earnings || 0) + (order.deliveryFee || 0);
  saveState();
  playStarSparkleSound();
  showToast('تم إنهاء التوصيل بنجاح! يمكنك الآن قبول أوردر جديد');
}

// =========================================================
// ADMIN VIEW, CHART & ADS
// =========================================================
function setAdminPeriodFilter(period) {
  adminPeriodFilter = period;
  document.querySelectorAll('.adm-period-btn').forEach(btn => {
    const isActive = btn.getAttribute('data-period') === period;
    btn.className = isActive
      ? 'adm-period-btn text-[11px] font-extrabold px-2.5 py-1 rounded-xl bg-adm-800 text-white shadow transition-all'
      : 'adm-period-btn text-[11px] font-bold px-2.5 py-1 rounded-xl bg-adm-50 text-adm-800 border border-adm-200 hover:bg-adm-100 transition-all';
  });
  playWaterDropSound();
  renderAdminPanel();
}

function setAdminEntityFilter(target) {
  adminEntityFilter = (adminEntityFilter === target && target !== 'all') ? 'all' : target;
  playWaterDropSound();
  renderAdminPanel();
}

function filterOrdersByAdminPeriod(ordersList) {
  if (adminPeriodFilter === 'all') return ordersList;
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
  return ordersList.filter(o => {
    const ts = typeof o.createdAt === 'number' ? o.createdAt : Date.now();
    if (adminPeriodFilter === 'today') return ts >= startOfToday;
    if (adminPeriodFilter === 'week') return ts >= sevenDaysAgo;
    if (adminPeriodFilter === 'month') return ts >= startOfMonth;
    return true;
  });
}

function getAdminMetricsSummary() {
  const validOrders = filterOrdersByAdminPeriod(db.orders).filter(o => o.status !== 'rejected');
  const storeStatsMap = {};
  db.stores.forEach(s => {
    storeStatsMap[s.id] = { storeId: s.id, storeName: s.name, icon: s.icon || '🏪', ordersCount: 0, fee2PctSum: 0 };
  });

  let totalStoreFee2Pct = 0;
  let totalCustomerFee3Pct = 0;

  validOrders.forEach(o => {
    const svc3 = typeof o.serviceFee3Pct === 'number' ? o.serviceFee3Pct : computeCustomer3PctServiceFee(o.subtotalAmount || 0);
    totalCustomerFee3Pct += svc3;

    const breakdowns = Array.isArray(o.storeBreakdowns) && o.storeBreakdowns.length
      ? o.storeBreakdowns.filter(b => b.shopStatus !== 'rejected')
      : [];

    if (breakdowns.length > 0) {
      breakdowns.forEach(b => {
        const f2 = typeof b.storeFee2Pct === 'number' ? b.storeFee2Pct : computeStore2PctCommission(b.subtotal || 0);
        totalStoreFee2Pct += f2;
        if (!storeStatsMap[b.storeId]) {
          storeStatsMap[b.storeId] = { storeId: b.storeId, storeName: b.storeName || b.storeId, icon: '🏪', ordersCount: 0, fee2PctSum: 0 };
        }
        storeStatsMap[b.storeId].ordersCount += 1;
        storeStatsMap[b.storeId].fee2PctSum = Number((storeStatsMap[b.storeId].fee2PctSum + f2).toFixed(2));
      });
    } else {
      totalStoreFee2Pct += computeStore2PctCommission(o.subtotalAmount || 0);
    }
  });

  const uniqueCustomerKeys = new Set();
  db.users.forEach(u => { const k = (u.phone || u.name || '').trim(); if (k) uniqueCustomerKeys.add(k); });
  db.orders.forEach(o => { const k = (o.customerPhone || o.customerName || '').trim(); if (k) uniqueCustomerKeys.add(k); });

  return {
    storeStats: Object.values(storeStatsMap),
    totalStoreFee2Pct: Number(totalStoreFee2Pct.toFixed(2)),
    totalCustomerFee3Pct: Number(totalCustomerFee3Pct.toFixed(2)),
    totalCombinedCommission: Number((totalStoreFee2Pct + totalCustomerFee3Pct).toFixed(2)),
    customersCount: uniqueCustomerKeys.size
  };
}

function renderAdminPanel() {
  const metrics = getAdminMetricsSummary();
  const totalStoreSales = db.orders
    .filter(o => o.status === 'delivered')
    .reduce((s, o) => {
      if (Array.isArray(o.storeBreakdowns) && o.storeBreakdowns.length) {
        return s + o.storeBreakdowns.filter(b => b.shopStatus !== 'rejected').reduce((bs, b) => bs + Number(b.subtotal || 0), 0);
      }
      return s + Number(o.subtotalAmount || 0);
    }, 0);

  document.getElementById('admin-total-combined-commission').innerText = `${metrics.totalCombinedCommission.toFixed(2)} ج.م`;
  document.getElementById('admin-customers-count').innerText = metrics.customersCount;
  document.getElementById('admin-customers-3pct-total').innerText = `${metrics.totalCustomerFee3Pct.toFixed(2)} ج.م`;
  document.getElementById('admin-stat-orders').innerText = db.orders.length;
  document.getElementById('admin-stat-sales').innerText = `${totalStoreSales} ج.م`;
  document.getElementById('admin-stores-count').innerText = `${db.stores.length} محل`;
  document.getElementById('admin-drivers-count').innerText = `${db.drivers.length} طيار`;
  document.getElementById('admin-join-requests-count').innerText = `${db.joinRequests.length} طلب`;

  const custBtn = document.getElementById('admin-customers-icon-btn');
  if (custBtn) {
    custBtn.className = adminEntityFilter === 'customers'
      ? 'w-full text-right bg-emerald-500/30 border-2 border-emerald-300 rounded-2xl p-3.5 flex items-center justify-between gap-3 transition-all cursor-pointer shadow-md'
      : 'w-full text-right bg-white/10 hover:bg-white/20 border border-sky-300/30 rounded-2xl p-3.5 flex items-center justify-between gap-3 transition-all cursor-pointer';
  }

  const filterBar = document.getElementById('admin-active-filter-bar');
  const filterLbl = document.getElementById('admin-active-filter-label');
  if (filterBar && filterLbl) {
    if (adminEntityFilter === 'all') {
      filterBar.classList.add('hidden');
    } else if (adminEntityFilter === 'customers') {
      filterBar.classList.remove('hidden');
      filterLbl.innerText = `تصفية نشطة: العملاء ومصاريف الخدمة 3% (${metrics.totalCustomerFee3Pct.toFixed(2)} ج.م)`;
    } else {
      const picked = metrics.storeStats.find(x => x.storeId === adminEntityFilter);
      filterBar.classList.remove('hidden');
      filterLbl.innerText = picked
        ? `تصفية نشطة: ${picked.storeName} — ${picked.ordersCount} أوردر | مجموع 2%: ${picked.fee2PctSum.toFixed(2)} ج.م`
        : 'تصفية نشطة حسب المحل';
    }
  }

  document.getElementById('admin-store-2pct-icons').innerHTML = metrics.storeStats.map(st => {
    const isSelected = adminEntityFilter === st.storeId;
    return `
      <button type="button" onclick="setAdminEntityFilter('${st.storeId}')" class="w-full text-right ${isSelected ? 'bg-amber-400/25 border-2 border-amber-300 shadow' : 'bg-white/10 hover:bg-white/20 border border-white/15'} rounded-xl p-2.5 flex items-center justify-between gap-2 transition-all cursor-pointer">
        <div class="flex items-center gap-2 min-w-0">
          <span class="w-8 h-8 rounded-lg bg-blue-500/30 flex items-center justify-center text-base shrink-0">${st.icon || '🏪'}</span>
          <div class="truncate">
            <p class="text-[11px] font-extrabold text-white truncate">${escapeHTML(st.storeName)}</p>
            <span class="text-[10px] text-sky-200 block">أوردرات: <strong>${st.ordersCount}</strong></span>
          </div>
        </div>
        <div class="text-left shrink-0">
          <span class="text-[9px] text-sky-200 block">2%</span>
          <strong class="text-xs font-black text-amber-300">${st.fee2PctSum.toFixed(2)}</strong>
        </div>
      </button>
    `;
  }).join('');

  document.getElementById('admin-join-requests-list').innerHTML = db.joinRequests.length ? db.joinRequests.map(r => `
    <div class="bg-adm-50 border border-adm-200 rounded-xl p-3 text-xs space-y-1.5">
      <div class="flex justify-between font-extrabold text-adm-950">
        <span>${escapeHTML(r.name)} (${escapeHTML(r.category)})</span>
        <span>${escapeHTML(r.phone)}</span>
      </div>
      <p class="text-[11px] text-slate-600">${escapeHTML(r.description)}</p>
      <div class="flex gap-2">
        <button onclick="approveJoinRequest('${r.id}')" class="flex-1 bg-adm-700 hover:bg-adm-800 text-white font-bold py-1 rounded-lg">موافقة وتأكيد</button>
        <button onclick="rejectJoinRequest('${r.id}')" class="px-2.5 bg-red-100 text-red-700 font-bold py-1 rounded-lg">رفض</button>
      </div>
    </div>
  `).join('') : '<p class="text-xs text-slate-400 text-center py-3">لا توجد طلبات انضمام جديدة</p>';

  document.getElementById('admin-stores-list').innerHTML = db.stores.map(s => `
    <div class="flex items-center justify-between bg-adm-50/50 p-3 rounded-xl border border-adm-200 gap-2">
      <div class="flex items-center gap-2.5">
        ${renderStoreAvatar(s, 'w-10 h-10 text-xl')}
        <div>
          <div class="flex items-center gap-1.5">
            <span class="w-2.5 h-2.5 rounded-full ${s.online ? 'bg-emerald-500' : 'bg-slate-400'}"></span>
            <h5 class="font-bold text-xs text-slate-900">${escapeHTML(s.name)}</h5>
          </div>
          <span class="text-[10px] text-adm-700 font-bold block">مستخدم: ${escapeHTML(s.username)}</span>
        </div>
      </div>
      <div class="flex items-center gap-1">
        <button onclick="openEditStoreModal('${s.id}')" class="text-adm-700 hover:bg-adm-100 p-1.5 rounded-lg text-xs" title="تعديل المحل"><i class="fa-solid fa-pen"></i></button>
        <button onclick="deleteStore('${s.id}')" class="text-red-500 hover:bg-red-50 p-1.5 rounded-lg text-xs" title="حذف المحل"><i class="fa-solid fa-trash"></i></button>
      </div>
    </div>
  `).join('');

  document.getElementById('admin-drivers-list').innerHTML = db.drivers.map(d => `
    <div class="flex items-center justify-between bg-adm-50/50 p-3 rounded-xl border border-adm-200">
      <div>
        <div class="flex items-center gap-1.5">
          <span class="w-2.5 h-2.5 rounded-full ${d.online ? 'bg-emerald-500' : 'bg-slate-400'}"></span>
          <h5 class="font-bold text-xs text-slate-900">${escapeHTML(d.name)}</h5>
        </div>
        <span class="text-[11px] text-slate-500">${escapeHTML(d.phone)}</span>
      </div>
      <span class="text-xs font-extrabold text-adm-700">${d.earnings || 0} ج.م</span>
    </div>
  `).join('');

  document.getElementById('admin-users-list').innerHTML = db.users.length ? db.users.map((u, idx) => `
    <div class="bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs flex items-center justify-between gap-2">
      <div>
        <strong class="text-slate-800">${escapeHTML(u.name)}</strong> • <span class="text-slate-500">${escapeHTML(u.phone)}</span>
        <p class="text-[11px] text-slate-500">${escapeHTML(u.address || '')}</p>
      </div>
      <button onclick="editUserRecord(${idx})" class="text-adm-700 font-bold text-[11px] bg-adm-100 px-2.5 py-1 rounded-lg">تعديل</button>
    </div>
  `).join('') : '<p class="text-xs text-slate-400 text-center py-3">لا يوجد مستخدمون مسجلون بعد</p>';

  const filteredAdminOrders = filterOrdersByAdminPeriod(db.orders).filter(o => {
    if (adminEntityFilter === 'all') return true;
    if (adminEntityFilter === 'customers') return o.status !== 'rejected';
    return Array.isArray(o.storeIds) ? o.storeIds.includes(adminEntityFilter) : o.storeId === adminEntityFilter;
  });

  document.getElementById('admin-orders-list').innerHTML = filteredAdminOrders.length ? filteredAdminOrders.map(o => {
    const svc3 = typeof o.serviceFee3Pct === 'number' ? o.serviceFee3Pct : computeCustomer3PctServiceFee(o.subtotalAmount || 0);
    const f2Total = Number((o.storeBreakdowns || [])
      .filter(b => b.shopStatus !== 'rejected')
      .reduce((s, b) => s + (typeof b.storeFee2Pct === 'number' ? b.storeFee2Pct : computeStore2PctCommission(b.subtotal || 0)), 0)
      .toFixed(2));

    const receiptActions = o.receiptImage ? `
      <div class="flex items-center gap-1.5">
        <button onclick="openReceiptViewer('${o.id}')" class="bg-slate-800 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg">معاينة الإيصال</button>
        <button onclick="updateOrderReceiptStatus('${o.id}', 'approved')" class="bg-emerald-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg">قبول الإيصال</button>
        <button onclick="updateOrderReceiptStatus('${o.id}', 'rejected')" class="bg-red-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-lg">رفض الإيصال</button>
      </div>
    ` : '';

    return `
      <div class="bg-adm-50/40 p-4 rounded-2xl border border-adm-200 space-y-2 text-xs">
        <div class="flex flex-wrap justify-between items-center gap-2">
          <div>
            <span class="font-black text-adm-950">#${o.id}</span>
            <span class="font-bold text-slate-700 mr-1">• العميل: ${escapeHTML(o.customerName)} (${escapeHTML(o.customerPhone)})</span>
            <span class="text-slate-400 mr-1">(${o.timestamp})</span>
          </div>
          <div class="flex items-center gap-2 flex-wrap">
            <span class="bg-blue-700 text-white font-extrabold px-2.5 py-0.5 rounded-lg">2% محلات: ${f2Total.toFixed(2)} ج.م</span>
            <span class="bg-emerald-700 text-white font-extrabold px-2.5 py-0.5 rounded-lg">3% خدمة عميل: ${svc3.toFixed(2)} ج.م</span>
            ${getStatusBadgeHTML(o.status)}
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
          ${(o.storeBreakdowns || []).map(b => {
            const bFee2 = typeof b.storeFee2Pct === 'number' ? b.storeFee2Pct : computeStore2PctCommission(b.subtotal || 0);
            const bNet = Number(Math.max(0, (b.subtotal || 0) - bFee2).toFixed(2));
            return `
              <div class="bg-white border border-adm-100 rounded-xl p-2.5 flex flex-col gap-0.5">
                <div class="flex items-center justify-between gap-1">
                  <span class="font-extrabold text-adm-900">${escapeHTML(b.storeName)}</span>
                  ${b.shopStatus === 'rejected' ? '<span class="text-[10px] bg-red-100 text-red-700 font-bold px-2 py-0.5 rounded-full">مرفوض من المحل</span>' : ''}
                </div>
                <span class="text-slate-600">قيمة الأصناف: <strong>${b.subtotal} ج.م</strong></span>
                <span class="text-blue-700">عمولة المحل (2%): <strong>${bFee2.toFixed(2)} ج.م</strong></span>
                <span class="text-emerald-700 font-black">الداخِل للمحل: ${bNet.toFixed(2)} ج.م</span>
              </div>
            `;
          }).join('')}
        </div>
        <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-adm-100">
          <div class="flex items-center gap-1.5 flex-wrap">
            ${renderReceiptBadgeHTML(o)}
            ${o.mapUrl ? `<a href="${escapeHTML(o.mapUrl)}" target="_blank" class="text-[11px] font-bold text-adm-700 underline">رابط GPS</a>` : ''}
          </div>
          ${receiptActions}
        </div>
      </div>
    `;
  }).join('') : '<p class="text-xs text-slate-400 text-center py-6">لا توجد أوردرات بعد</p>';

  renderCommissionChart(metrics);
}

function renderCommissionChart(existingMetrics = null) {
  const ctx = document.getElementById('commission5PctChart');
  if (!ctx || typeof Chart === 'undefined') return;

  const metrics = existingMetrics || getAdminMetricsSummary();
  const labels = [
    ...metrics.storeStats.map(st => `${st.storeName} (${st.ordersCount} أوردر - 2%)`),
    `العملاء (${metrics.customersCount} عميل - مصاريف خدمة 3%)`
  ];
  const values = [
    ...metrics.storeStats.map(st => Number(st.fee2PctSum || 0)),
    Number(metrics.totalCustomerFee3Pct || 0)
  ];
  const hasAnyValue = values.some(v => v > 0);
  const chartValues = hasAnyValue ? values : values.map((_, i) => (i === values.length - 1 ? 3 : 2));
  const palette = ['#2563eb', '#f97316', '#8b5cf6', '#0ea5e9', '#f59e0b', '#ec4899', '#10b981'];
  const sliceKeys = [...metrics.storeStats.map(st => st.storeId), 'customers'];
  const offsets = sliceKeys.map(k => (adminEntityFilter !== 'all' && adminEntityFilter === k) ? 16 : 0);

  if (commissionChartInstance) commissionChartInstance.destroy();
  commissionChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{
        label: 'القيمة (ج.م)',
        data: chartValues,
        offset: offsets,
        backgroundColor: labels.map((_, idx) => idx === labels.length - 1 ? '#10b981' : palette[idx % palette.length]),
        borderWidth: 2,
        borderColor: '#ffffff',
        hoverOffset: 12
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '55%',
      onClick: (_, elements) => {
        if (elements && elements.length > 0) {
          const idx = elements[0].index;
          if (sliceKeys[idx]) setAdminEntityFilter(sliceKeys[idx]);
        }
      },
      plugins: {
        legend: {
          display: true,
          position: 'right',
          labels: { font: { family: 'Cairo', weight: 'bold', size: 11 }, padding: 12 }
        },
        tooltip: {
          callbacks: {
            label: (context) => {
              const val = Number(context.raw || 0);
              const total = context.dataset.data.reduce((a, b) => a + Number(b || 0), 0) || 1;
              return `${context.label}: ${val.toFixed(2)} ج.م (${((val / total) * 100).toFixed(1)}%)`;
            }
          }
        }
      }
    }
  });
}

function submitStoreJoinRequest(e) {
  e.preventDefault();
  const phone = document.getElementById('req-store-phone').value.trim();
  if (!isValidEgyptianPhone(phone)) {
    playErrorBuzzSound();
    showToast('رقم الهاتف يجب أن يتكون من 11 رقماً فقط!', 'error');
    return;
  }
  db.joinRequests.unshift({
    id: "REQ-" + Math.floor(100 + Math.random() * 900),
    name: document.getElementById('req-store-name').value.trim(),
    category: document.getElementById('req-store-category').value,
    phone,
    description: document.getElementById('req-store-desc').value.trim()
  });
  saveState();
  e.target.reset();
  playOrderSuccessCheckSound();
  showToast('تم إرسال طلب انضمام المحل للأدمن للموافقة!');
}

function approveJoinRequest(reqId) {
  const req = db.joinRequests.find(r => r.id === reqId);
  if (!req) return;
  openAddStoreModal();
  document.getElementById('store-name').value = req.name;
  document.getElementById('store-category').value = req.category;
  document.getElementById('store-vodafone').value = req.phone;
  document.getElementById('store-description').value = req.description;
  document.getElementById('store-username').value = 'store_' + Math.floor(100 + Math.random() * 899);
  document.getElementById('store-password').value = 'pass' + Math.floor(1000 + Math.random() * 8999);
  db.joinRequests = db.joinRequests.filter(r => r.id !== reqId);
  saveState();
  showToast('تم تحميل بيانات الطلب — أكمل التأكيد والحفظ');
}

function rejectJoinRequest(reqId) {
  db.joinRequests = db.joinRequests.filter(r => r.id !== reqId);
  saveState();
  showToast('تم رفض الطلب');
}

function openAddStoreModal() {
  pendingStoreImageDataUrl = "";
  document.getElementById('store-modal-title').innerText = 'إضافة وتأكيد محل جديد';
  document.getElementById('edit-store-id').value = '';
  document.getElementById('store-name').value = '';
  document.getElementById('store-description').value = '';
  document.getElementById('store-vodafone').value = '';
  document.getElementById('store-instapay').value = '';
  document.getElementById('store-username').value = '';
  document.getElementById('store-password').value = '';
  document.getElementById('store-address').value = '';
  document.getElementById('store-image-preview').classList.add('hidden');
  document.getElementById('modal-add-store').classList.remove('hidden');
}

function openEditStoreModal(storeId) {
  const s = db.stores.find(st => st.id === storeId);
  if (!s) return;
  pendingStoreImageDataUrl = s.imageUrl || "";
  document.getElementById('store-modal-title').innerText = 'تعديل بيانات المحل';
  document.getElementById('edit-store-id').value = s.id;
  document.getElementById('store-name').value = s.name;
  document.getElementById('store-description').value = s.description || '';
  document.getElementById('store-category').value = s.category || 'مطاعم';
  document.getElementById('store-zone').value = s.zone || 'hai1';
  document.getElementById('store-vodafone').value = s.vodafoneCash || '';
  document.getElementById('store-instapay').value = s.instapay || '';
  document.getElementById('store-username').value = s.username || '';
  document.getElementById('store-password').value = s.password || '';
  document.getElementById('store-address').value = s.address || '';
  const prev = document.getElementById('store-image-preview');
  if (s.imageUrl) { prev.src = s.imageUrl; prev.classList.remove('hidden'); }
  else prev.classList.add('hidden');
  document.getElementById('modal-add-store').classList.remove('hidden');
}

function handleStoreImageUpload(event) {
  const file = event.target.files?.[0];
  const preview = document.getElementById('store-image-preview');
  if (!file) return;
  validateAndReadMedia(file, ['image/jpeg', 'image/png', 'image/webp'], 700 * 1024, (result) => {
    pendingStoreImageDataUrl = result;
    preview.src = pendingStoreImageDataUrl;
    preview.classList.remove('hidden');
  });
}

function saveStoreForm(e) {
  e.preventDefault();
  const vf = document.getElementById('store-vodafone').value.trim();
  if (!isValidEgyptianPhone(vf)) {
    playErrorBuzzSound();
    showToast('رقم فودافون كاش يجب أن يتكون من 11 رقماً فقط!', 'error');
    return;
  }
  const editId = document.getElementById('edit-store-id').value;
  const data = {
    name: document.getElementById('store-name').value.trim(),
    description: document.getElementById('store-description').value.trim(),
    category: document.getElementById('store-category').value,
    zone: document.getElementById('store-zone').value,
    vodafoneCash: vf,
    instapay: document.getElementById('store-instapay').value.trim(),
    whatsapp: vf,
    username: document.getElementById('store-username').value.trim(),
    password: document.getElementById('store-password').value.trim(),
    address: document.getElementById('store-address').value.trim(),
    imageUrl: pendingStoreImageDataUrl || ""
  };

  if (editId) {
    const idx = db.stores.findIndex(s => s.id === editId);
    if (idx > -1) db.stores[idx] = { ...db.stores[idx], ...data };
  } else {
    db.stores.push({
      id: "store_" + Date.now(),
      icon: "🏪",
      online: false,
      openTime: "08:00 ص",
      closeTime: "12:00 ص",
      products: [],
      ...data
    });
  }
  saveState();
  onLoginRoleChange();
  closeModal('modal-add-store');
  playOrderSuccessCheckSound();
  showToast('تم حفظ بيانات المحل بنجاح');
}

function deleteStore(storeId) {
  db.stores = db.stores.filter(s => s.id !== storeId);
  unifiedCart = unifiedCart.filter(item => item.storeId !== storeId);
  if (currentSelectedStoreId === storeId) currentSelectedStoreId = db.stores[0]?.id || '';
  if (selectedChatStoreId === storeId) selectedChatStoreId = db.stores[0]?.id || null;
  updateModalCartBadge();
  saveState();
  onLoginRoleChange();
  showToast('تم حذف المحل وتنظيف أصنافه من السلة');
}

function openAddDriverModal() {
  document.getElementById('modal-add-driver').classList.remove('hidden');
}

function saveNewDriver(e) {
  e.preventDefault();
  const phone = document.getElementById('driver-phone-input').value.trim();
  if (!isValidEgyptianPhone(phone)) {
    playErrorBuzzSound();
    showToast('رقم هاتف الطيار يجب أن يتكون من 11 رقماً فقط!', 'error');
    return;
  }
  db.drivers.push({
    id: "driver_" + Date.now(),
    name: document.getElementById('driver-name-input').value.trim(),
    phone,
    vehicle: document.getElementById('driver-vehicle-input').value.trim(),
    password: document.getElementById('driver-password-input').value.trim(),
    online: false,
    earnings: 0
  });
  saveState();
  onLoginRoleChange();
  closeModal('modal-add-driver');
  playOrderSuccessCheckSound();
  showToast('تمت إضافة الطيار بنجاح');
  e.target.reset();
}

function editUserRecord(idx) {
  const u = db.users[idx];
  if (!u) return;
  const newName = prompt('تعديل اسم المستخدم:', u.name);
  if (!newName) return;
  const newPhone = prompt('تعديل رقم الهاتف (11 رقم):', u.phone);
  if (!newPhone || !isValidEgyptianPhone(newPhone)) {
    showToast('رقم الهاتف يجب أن يكون 11 رقماً', 'error');
    return;
  }
  u.name = newName.trim();
  u.phone = newPhone.trim();
  saveState();
  showToast('تم تحديث بيانات المستخدم');
}

function openPasswordManagerModal() {
  document.getElementById('pwd-target-type').value = 'admin';
  document.getElementById('pwd-old-input').value = '';
  document.getElementById('pwd-new-input').value = '';
  document.getElementById('pwd-confirm-input').value = '';
  onPwdTargetChange();
  document.getElementById('modal-password-manager').classList.remove('hidden');
}

function onPwdTargetChange() {
  const t = document.getElementById('pwd-target-type').value;
  const wrap = document.getElementById('pwd-entity-wrapper');
  const sel = document.getElementById('pwd-entity-select');
  if (t === 'admin') {
    wrap.classList.add('hidden');
  } else if (t === 'store') {
    wrap.classList.remove('hidden');
    sel.innerHTML = db.stores.map(s => `<option value="${s.id}">${escapeHTML(s.name)}</option>`).join('');
  } else {
    wrap.classList.remove('hidden');
    sel.innerHTML = db.drivers.map(d => `<option value="${d.id}">${escapeHTML(d.name)}</option>`).join('');
  }
}

function submitPasswordChange(e) {
  e.preventDefault();
  const targetType = document.getElementById('pwd-target-type').value;
  const entityId = document.getElementById('pwd-entity-select').value;
  const oldPwd = document.getElementById('pwd-old-input').value.trim();
  const newPwd = document.getElementById('pwd-new-input').value.trim();
  const confPwd = document.getElementById('pwd-confirm-input').value.trim();

  if (newPwd !== confPwd) {
    playErrorBuzzSound();
    showToast('كلمة السر الجديدة وتأكيدها غير متطابقين!', 'error');
    return;
  }

  if (targetType === 'admin') {
    if (oldPwd !== db.adminPassword) {
      playErrorBuzzSound();
      showToast('كلمة السر السابقة للأدمن غير صحيحة!', 'error');
      return;
    }
    db.adminPassword = newPwd;
  } else if (targetType === 'store') {
    const st = db.stores.find(s => s.id === entityId);
    if (!st || oldPwd !== st.password) {
      playErrorBuzzSound();
      showToast('كلمة السر السابقة للمحل غير صحيحة!', 'error');
      return;
    }
    st.password = newPwd;
  } else {
    const dr = db.drivers.find(d => d.id === entityId);
    if (!dr || oldPwd !== dr.password) {
      playErrorBuzzSound();
      showToast('كلمة السر السابقة للطيار غير صحيحة!', 'error');
      return;
    }
    dr.password = newPwd;
  }

  saveState();
  closeModal('modal-password-manager');
  playOrderSuccessCheckSound();
  showToast('تم تغيير كلمة السر بنجاح!');
}

function applyAdSensePublisherId(pubId) {
  const cleanPub = (pubId || '').trim() || 'ca-pub-XXXXXXXXXXXXXXXX';
  const scriptTag = document.querySelector('script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]');
  if (scriptTag) {
    const expectedSrc = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(cleanPub)}`;
    if (scriptTag.getAttribute('src') !== expectedSrc) scriptTag.setAttribute('src', expectedSrc);
  }
  document.querySelectorAll('ins.adsbygoogle').forEach(ins => ins.setAttribute('data-ad-client', cleanPub));
}

function getAdEffectiveMedia(ad, store) {
  const src = (ad.mediaSrc || '').trim();
  const isVideo = ad.mediaType === 'video' || /^data:video\//i.test(src);
  const fallbackImg = ad.storeImageUrl || (store && store.imageUrl) || '';
  return { src, isVideo, fallbackImg };
}

function renderCustomAdAvatar(ad, store) {
  const imgSrc = ad.storeImageUrl || (store && store.imageUrl) || '';
  if (imgSrc) {
    return `<img src="${imgSrc}" alt="${escapeHTML(store ? store.name : 'المحل')}" class="w-11 h-11 object-cover rounded-2xl border border-brand-500/30 shrink-0" />`;
  }
  return `<span class="w-11 h-11 rounded-2xl bg-brand-100 text-brand-700 flex items-center justify-center text-xl shrink-0">${store?.icon || '📣'}</span>`;
}

function renderAdsVisibilityAndStoreAds() {
  const cfg = db.adSettings || DEFAULT_AD_SETTINGS;
  applyAdSensePublisherId(cfg.publisherId);

  const gCount = Math.max(0, Math.min(3, parseInt(cfg.googleAdsCount ?? 3, 10) || 0));
  ['ad-slot-customer-banner', 'ad-slot-customer-spotlight', 'ad-slot-merchant'].forEach((slotId, idx) => {
    const el = document.getElementById(slotId);
    if (!el) return;
    if (idx < gCount) {
      el.classList.remove('hidden');
      const ins = el.querySelector('ins.adsbygoogle');
      if (ins && !ins.getAttribute('data-adsbygoogle-status')) {
        try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
      }
    } else {
      el.classList.add('hidden');
    }
  });

  const sCount = Math.max(0, Math.min(12, parseInt(cfg.storeAdsCount ?? 2, 10) || 0));
  const activeAds = (cfg.storeAds || []).filter(a => a.published !== false).slice(0, sCount);
  const wrap = document.getElementById('customer-store-ads-wrapper');
  const grid = document.getElementById('customer-store-ads-grid');
  const counter = document.getElementById('customer-store-ads-counter');
  if (!wrap || !grid) return;

  if (sCount === 0 || activeAds.length === 0) {
    wrap.classList.add('hidden');
    grid.innerHTML = '';
    return;
  }

  wrap.classList.remove('hidden');
  if (counter) counter.innerText = `يعرض ${activeAds.length} من أصل ${sCount} إعلان محلات`;

  grid.innerHTML = activeAds.map(ad => {
    const st = db.stores.find(s => s.id === ad.storeId) || db.stores[0];
    const media = getAdEffectiveMedia(ad, st);
    const adText = ad.title || (st ? `عروض ${st.name} المميزة الآن` : 'إعلان مميز');
    const mediaTag = media.src
      ? (media.isVideo
          ? `<video src="${media.src}" autoplay muted loop playsinline class="w-full h-full object-cover"></video>`
          : `<img src="${media.src}" alt="${escapeHTML(adText)}" class="w-full h-full object-cover" />`)
      : (media.fallbackImg ? `<img src="${media.fallbackImg}" alt="${escapeHTML(st ? st.name : 'المحل')}" class="w-full h-full object-cover" />` : '');
    const hasMedia = Boolean(mediaTag);

    return `
      <div class="bg-gradient-to-br from-amber-50/80 via-white to-blue-50/60 rounded-2xl p-3.5 border border-brand-500/30 shadow-sm flex flex-col justify-between space-y-3">
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2.5">
            ${renderCustomAdAvatar(ad, st)}
            <div>
              <h5 class="font-extrabold text-sm text-slate-900">${escapeHTML(st ? st.name : 'إعلان')}</h5>
              <p class="text-[11px] text-slate-500">${escapeHTML(st ? (st.address || st.category || '') : '')}</p>
            </div>
          </div>
          <span class="text-[10px] font-extrabold px-2 py-0.5 rounded-lg ${media.isVideo ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'}">
            ${media.isVideo ? '🎬 فيديو' : '🖼️ صورة'}
          </span>
        </div>
        <div class="custom-ad-media-wrap ${hasMedia ? '' : 'flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-brand-900'}">
          ${mediaTag}
          <div class="custom-ad-overlay ${hasMedia ? '' : 'justify-center items-center text-center'}">
            <span class="text-[10px] font-black bg-brand-500 text-white px-2 py-0.5 rounded-full ${hasMedia ? 'w-fit mb-1' : 'mb-1.5'}">${escapeHTML(ad.badge || 'إعلان محل')}</span>
            <p class="text-white font-extrabold text-sm leading-snug drop-shadow">${escapeHTML(adText)}</p>
          </div>
        </div>
        ${st ? `<button type="button" onclick="openStoreMenuModal('${st.id}')" class="w-full bg-slate-900 hover:bg-brand-600 text-white font-bold text-xs py-2.5 rounded-xl transition-all shadow">${escapeHTML(ad.ctaText || 'اطلب من المحل الآن')}</button>` : ''}
      </div>
    `;
  }).join('');
}

function handleAdMediaFileUpload(adId, event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const detectedType = file.type.startsWith('video/') ? 'video' : 'image';
  validateAndReadMedia(file, ['image/*', 'video/mp4', 'video/webm'], 2.5 * 1024 * 1024, (result) => {
    const item = (db.adSettings?.storeAds || []).find(a => a.id === adId);
    if (item) {
      item.mediaType = detectedType;
      item.mediaSrc = result;
      item.mediaUrl = '';
      saveState();
      playOrderSuccessCheckSound();
      showToast(detectedType === 'video' ? 'تم إرفاق فيديو الإعلان بنجاح' : 'تم إرفاق صورة الإعلان بنجاح');
    }
  });
}

function handleAdStoreImageUpload(adId, event) {
  const file = event.target.files?.[0];
  if (!file) return;
  validateAndReadMedia(file, ['image/jpeg', 'image/png', 'image/webp'], 700 * 1024, (result) => {
    const item = (db.adSettings?.storeAds || []).find(a => a.id === adId);
    if (item) {
      item.storeImageUrl = result;
      saveState();
      playWaterDropSound();
      showToast('تم إرفاق صورة المحل للإعلان');
    }
  });
}

function clearAdMedia(adId) {
  const item = (db.adSettings?.storeAds || []).find(a => a.id === adId);
  if (item) {
    item.mediaSrc = '';
    item.mediaUrl = '';
    saveState();
    showToast('تم مسح صورة/فيديو الإعلان');
  }
}

function renderAdminAdControls() {
  const cfg = db.adSettings || DEFAULT_AD_SETTINGS;
  const pubInput = document.getElementById('adm-adsense-pub-id');
  const sCountInput = document.getElementById('adm-store-ads-count');
  const gCountInput = document.getElementById('adm-google-ads-count');
  const listEl = document.getElementById('admin-store-ads-list');
  if (!pubInput || !sCountInput || !gCountInput || !listEl) return;

  if (document.activeElement !== pubInput) pubInput.value = cfg.publisherId || 'ca-pub-XXXXXXXXXXXXXXXX';
  if (document.activeElement !== sCountInput) sCountInput.value = cfg.storeAdsCount ?? 2;
  if (document.activeElement !== gCountInput) gCountInput.value = cfg.googleAdsCount ?? 3;

  const ads = cfg.storeAds || [];
  listEl.innerHTML = ads.length ? ads.map((ad, idx) => {
    const st = db.stores.find(s => s.id === ad.storeId) || db.stores[0];
    const media = getAdEffectiveMedia(ad, st);
    const adText = ad.title || 'نص الإعلان سيظهر هنا فوق الصورة أو الفيديو';
    const previewInner = media.src
      ? (media.isVideo
          ? `<video src="${media.src}" muted loop playsinline controls class="w-full h-full object-cover"></video>`
          : `<img src="${media.src}" alt="معاينة" class="w-full h-full object-cover" />`)
      : `<div class="w-full h-full flex items-center justify-center text-slate-400 text-xs">ارفع صورة الإعلان بمقاس 1200 × 400 بكسل (3:1)</div>`;

    return `
      <div class="bg-slate-50 border border-adm-200 rounded-2xl p-4 space-y-2.5 text-xs">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <div class="flex items-center gap-2">
            ${renderCustomAdAvatar(ad, st)}
            <div>
              <span class="font-extrabold text-adm-900 block">إعلان محل #${idx + 1}</span>
              <span class="text-[10px] font-bold px-2 py-0.5 rounded-full ${ad.published !== false ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}">
                ${ad.published !== false ? '🟢 منشور للعملاء' : '⏸️ مسودة (غير منشور)'}
              </span>
            </div>
          </div>
          <div class="flex items-center gap-1.5 flex-wrap">
            <button type="button" onclick="toggleStoreAdPublish('${ad.id}')" class="${ad.published !== false ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-blue-600 hover:bg-blue-700'} text-white px-2.5 py-1 rounded-lg font-bold text-[11px] flex items-center gap-1">
              <i class="fa-solid ${ad.published !== false ? 'fa-eye' : 'fa-paper-plane'}"></i>
              ${ad.published !== false ? 'منشور' : 'نشر الإعلان'}
            </button>
            <button type="button" onclick="shareStoreAd('${ad.id}')" class="bg-slate-800 hover:bg-slate-900 text-white px-2.5 py-1 rounded-lg font-bold text-[11px] flex items-center gap-1">
              <i class="fa-solid fa-share-nodes"></i> مشاركة
            </button>
            ${media.src ? `<button type="button" onclick="clearAdMedia('${ad.id}')" class="text-amber-700 bg-amber-100 hover:bg-amber-200 px-2 py-1 rounded-lg font-bold text-[11px]">إزالة الميديا</button>` : ''}
            <button type="button" onclick="removeCustomStoreAd('${ad.id}')" class="text-red-600 hover:bg-red-50 px-2 py-1 rounded-lg font-bold text-[11px]">حذف</button>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <select onchange="updateStoreAdField('${ad.id}', 'storeId', this.value)" class="p-2 bg-white border border-slate-300 rounded-xl font-bold">
            ${db.stores.map(s => `<option value="${s.id}" ${s.id === ad.storeId ? 'selected' : ''}>${escapeHTML(s.name)}</option>`).join('')}
          </select>
          <select onchange="updateStoreAdField('${ad.id}', 'mediaType', this.value)" class="p-2 bg-white border border-slate-300 rounded-xl font-bold">
            <option value="image" ${ad.mediaType !== 'video' ? 'selected' : ''}>نوع الإعلان: صورة</option>
            <option value="video" ${ad.mediaType === 'video' ? 'selected' : ''}>نوع الإعلان: فيديو</option>
          </select>
          <input type="text" value="${escapeHTML(ad.badge || 'إعلان محل')}" onchange="updateStoreAdField('${ad.id}', 'badge', this.value)" placeholder="شارة الإعلان..." class="p-2 bg-white border border-slate-300 rounded-xl font-semibold" />
        </div>
        <input type="text" value="${escapeHTML(ad.title || '')}" onchange="updateStoreAdField('${ad.id}', 'title', this.value)" placeholder="اكتب النص الذي سيظهر فوق الصورة أو الفيديو..." class="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-bold" />
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div class="bg-white p-2 rounded-xl border border-slate-200">
            <label class="block text-[11px] font-bold text-slate-700 mb-1">رفع صورة أو فيديو للإعلان:</label>
            <input type="file" accept="image/*,video/*" onchange="handleAdMediaFileUpload('${ad.id}', event)" class="w-full text-[11px]" />
          </div>
          <div class="bg-white p-2 rounded-xl border border-slate-200">
            <label class="block text-[11px] font-bold text-slate-700 mb-1">رفع صورة للمحل:</label>
            <input type="file" accept="image/*" onchange="handleAdStoreImageUpload('${ad.id}', event)" class="w-full text-[11px]" />
          </div>
        </div>
        <div class="custom-ad-media-wrap">
          ${previewInner}
          <div class="custom-ad-overlay">
            <span class="text-[10px] font-black bg-brand-500 text-white px-2 py-0.5 rounded-full w-fit mb-1">${escapeHTML(ad.badge || 'إعلان محل')}</span>
            <p class="text-white font-extrabold text-xs leading-snug">${escapeHTML(adText)}</p>
          </div>
        </div>
      </div>
    `;
  }).join('') : '<p class="text-xs text-slate-400 col-span-full text-center py-3">لا توجد إعلانات محلات مضافة حالياً</p>';
}

function updateStoreAdField(adId, field, val) {
  const item = (db.adSettings?.storeAds || []).find(a => a.id === adId);
  if (item) { item[field] = val; saveState(); }
}

function toggleStoreAdPublish(adId) {
  const cfg = db.adSettings || DEFAULT_AD_SETTINGS;
  const item = (cfg.storeAds || []).find(a => a.id === adId);
  if (!item) return;
  item.published = !(item.published !== false);
  if (item.published) {
    const idx = cfg.storeAds.findIndex(a => a.id === adId);
    const currentLimit = Math.max(0, Math.min(12, parseInt(cfg.storeAdsCount ?? 2, 10) || 0));
    if (idx >= currentLimit) cfg.storeAdsCount = Math.min(12, idx + 1);
  }
  saveState();
  playOrderSuccessCheckSound();
  showToast(item.published ? 'تم نشر الإعلان وظهوره للعملاء!' : 'تم إخفاء الإعلان وحفظه كمسودة');
}

function shareStoreAd(adId) {
  const ad = (db.adSettings?.storeAds || []).find(a => a.id === adId);
  if (!ad) return;
  const st = db.stores.find(s => s.id === ad.storeId);
  const shareText = `${ad.title || 'إعلان مميز'} — ${st ? st.name : 'يلا سينا أبوزنيمة'}`;
  const shareUrl = window.location.href;

  if (navigator.share) {
    navigator.share({ title: st ? st.name : 'يلا سينا', text: shareText, url: shareUrl })
      .then(() => { playOrderSuccessCheckSound(); showToast('تمت مشاركة الإعلان بنجاح'); })
      .catch(() => {});
    return;
  }
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(`${shareText}\n${shareUrl}`).then(() => {
      playOrderSuccessCheckSound();
      showToast('تم نسخ نص ورابط الإعلان للمشاركة!');
    }).catch(() => {});
  }
}

function addCustomStoreAd() {
  if (!db.adSettings) db.adSettings = JSON.parse(JSON.stringify(DEFAULT_AD_SETTINGS));
  const firstStore = db.stores[0];
  db.adSettings.storeAds.push({
    id: "ad_" + Date.now(),
    storeId: firstStore ? firstStore.id : "store_1",
    title: firstStore ? `عرض خاص من ${firstStore.name}` : "إعلان محل جديد",
    badge: "إعلان محل",
    ctaText: "اطلب الآن",
    published: true,
    slotCode: ""
  });
  db.adSettings.storeAdsCount = Math.min(12, db.adSettings.storeAds.length);
  saveState();
  playOrderSuccessCheckSound();
  showToast('تمت إضافة ونشر إعلان المحل الجديد');
}

function removeCustomStoreAd(adId) {
  if (!db.adSettings) return;
  db.adSettings.storeAds = (db.adSettings.storeAds || []).filter(a => a.id !== adId);
  saveState();
  showToast('تم حذف إعلان المحل');
}

function saveAdSettingsFromAdmin() {
  if (!db.adSettings) db.adSettings = JSON.parse(JSON.stringify(DEFAULT_AD_SETTINGS));
  const pubId = (document.getElementById('adm-adsense-pub-id')?.value || '').trim() || 'ca-pub-XXXXXXXXXXXXXXXX';
  const storeCount = Math.max(0, Math.min(12, parseInt(document.getElementById('adm-store-ads-count')?.value ?? '2', 10) || 0));
  const googleCount = Math.max(0, Math.min(3, parseInt(document.getElementById('adm-google-ads-count')?.value ?? '3', 10) || 0));

  db.adSettings.publisherId = pubId;
  db.adSettings.storeAdsCount = storeCount;
  db.adSettings.googleAdsCount = googleCount;
  saveState();
  playOrderSuccessCheckSound();
  showToast(`تم حفظ إعدادات الإعلانات (إعلانات المحلات: ${storeCount} | إعلانات جوجل: ${googleCount})`);
}

// =========================================================
// CHAT & REVIEWS
// =========================================================
function onChatStoreSelectChange() {
  const sel = document.getElementById('chat-store-select');
  if (sel) selectedChatStoreId = sel.value;
  renderCustomerChatSection();
}

function renderCustomerChatSection() {
  const sel = document.getElementById('chat-store-select');
  const banner = document.getElementById('chat-hours-banner');
  const box = document.getElementById('chat-messages-box');
  const input = document.getElementById('chat-message-input');
  const btn = document.getElementById('chat-send-btn');
  if (!sel || !banner || !box || !input || !btn) return;

  const stores = db.stores || [];
  if (!stores.length) {
    banner.className = 'text-xs font-bold rounded-2xl p-3 border bg-slate-100 text-slate-600 border-slate-200';
    banner.innerText = 'لا توجد محلات أو صيدليات متاحة للشات حالياً.';
    box.innerHTML = '';
    input.disabled = true;
    btn.disabled = true;
    return;
  }

  if (!selectedChatStoreId || !stores.some(s => s.id === selectedChatStoreId)) selectedChatStoreId = stores[0].id;
  sel.innerHTML = stores.map(s => {
    const openFlag = getStoreScheduleStatus(s).isOpen ? '🟢 مفتوح' : '🔴 مغلق';
    return `<option value="${s.id}" ${s.id === selectedChatStoreId ? 'selected' : ''}>${s.icon || '🏪'} ${escapeHTML(s.name)} (${escapeHTML(s.category)}) - ${openFlag}</option>`;
  }).join('');

  const activeStore = stores.find(s => s.id === selectedChatStoreId);
  const sched = getStoreScheduleStatus(activeStore);

  if (sched.isOpen) {
    banner.className = 'text-xs font-extrabold rounded-2xl p-3 border bg-emerald-50 text-emerald-900 border-emerald-200 flex items-center justify-between flex-wrap gap-2';
    banner.innerHTML = `<span>🟢 الشات مفتوح مع <strong>${escapeHTML(activeStore.name)}</strong> (${escapeHTML(activeStore.category)}) — ضمن مواعيد الفتح (${escapeHTML(activeStore.openTime || '08:00 ص')} - ${escapeHTML(activeStore.closeTime || '12:00 ص')})</span>`;
    input.disabled = false;
    btn.disabled = false;
    input.placeholder = `اكتب رسالتك إلى ${activeStore.name}...`;
    btn.classList.remove('opacity-50', 'cursor-not-allowed');
  } else {
    banner.className = 'text-xs font-extrabold rounded-2xl p-3 border bg-red-50 text-red-800 border-red-200 flex items-center justify-between flex-wrap gap-2';
    banner.innerHTML = `<span>🔒 الشات مغلق تلقائياً لأن <strong>${escapeHTML(activeStore.name)}</strong> خارج مواعيد الفتح (${escapeHTML(activeStore.openTime || '08:00 ص')} - ${escapeHTML(activeStore.closeTime || '12:00 ص')}).</span>`;
    input.disabled = true;
    btn.disabled = true;
    input.placeholder = 'الشات متاح فقط خلال مواعيد فتح المحل...';
    btn.classList.add('opacity-50', 'cursor-not-allowed');
  }

  const msgs = (db.chatMessages || []).filter(m => m.storeId === activeStore.id);
  box.innerHTML = msgs.length ? msgs.map(m => {
    const isCustomer = m.senderRole === 'customer';
    return `
      <div class="flex flex-col ${isCustomer ? 'items-start' : 'items-end'}">
        <div class="max-w-[82%] rounded-2xl px-3.5 py-2 text-xs shadow-sm ${isCustomer ? 'bg-white border border-slate-200 text-slate-800' : 'bg-emerald-600 text-white'}">
          <div class="flex items-center justify-between gap-3 mb-0.5 text-[10px] opacity-80 font-bold">
            <span>${escapeHTML(m.senderName)}</span>
            <span>${m.time}</span>
          </div>
          <p class="font-semibold leading-relaxed">${escapeHTML(m.text)}</p>
        </div>
      </div>
    `;
  }).join('') : '<p class="text-xs text-slate-400 text-center py-10">لا توجد رسائل بعد في هذه المحادثة — ابدأ بإرسال سؤالك أو استفسارك.</p>';
  box.scrollTop = box.scrollHeight;
}

function sendCustomerChatMessage(e) {
  e.preventDefault();
  const store = db.stores.find(s => s.id === selectedChatStoreId);
  if (!store) return;
  if (!getStoreScheduleStatus(store).isOpen) {
    playErrorBuzzSound();
    showToast('لا يمكن إرسال رسائل لأن المحل أو الصيدلية خارج مواعيد الفتح!', 'error');
    renderCustomerChatSection();
    return;
  }
  const input = document.getElementById('chat-message-input');
  const text = (input?.value || '').trim();
  if (!text) return;
  const custName = (document.getElementById('chat-customer-name')?.value || '').trim();
  const custPhone = (document.getElementById('chat-customer-phone')?.value || '').trim();
  if (!custName) {
    playErrorBuzzSound();
    showToast('يرجى إدخال اسمك أولاً قبل إرسال الرسالة!', 'error');
    return;
  }
  if (!isValidEgyptianPhone(custPhone)) {
    playErrorBuzzSound();
    showToast('يرجى إدخال رقم هاتف صحيح مكون من 11 رقماً قبل إرسال الرسالة!', 'error');
    return;
  }
  db.chatMessages.push({
    id: 'msg_' + Date.now(),
    storeId: store.id,
    senderRole: 'customer',
    senderName: `${custName} (${custPhone})`,
    customerPhone: custPhone,
    text,
    time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
  });
  input.value = '';
  saveState();
  playWaterDropSound();
}

function renderMerchantChatAndReviews() {
  const store = db.stores.find(s => s.id === currentSelectedStoreId);
  if (!store) return;
  const isOpen = getStoreScheduleStatus(store).isOpen;
  const pill = document.getElementById('merchant-chat-status-pill');
  const box = document.getElementById('merchant-chat-box');
  const input = document.getElementById('merchant-chat-input');
  const btn = document.getElementById('merchant-chat-send-btn');

  if (pill) {
    pill.innerText = isOpen ? '🟢 مفتوح (ضمن المواعيد)' : '🔴 خارج مواعيد الفتح';
    pill.className = isOpen
      ? 'text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800'
      : 'text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-red-100 text-red-700';
  }

  if (input && btn) {
    input.disabled = !isOpen;
    btn.disabled = !isOpen;
    input.placeholder = isOpen ? 'اكتب ردك على العميل...' : 'الشات مغلق خارج مواعيد الفتح...';
    btn.classList.toggle('opacity-50', !isOpen);
    btn.classList.toggle('cursor-not-allowed', !isOpen);
  }

  if (box) {
    const msgs = (db.chatMessages || []).filter(m => m.storeId === store.id);
    box.innerHTML = msgs.length ? msgs.map(m => {
      const isMerchant = m.senderRole === 'merchant';
      return `
        <div class="flex flex-col ${isMerchant ? 'items-end' : 'items-start'}">
          <div class="max-w-[85%] rounded-xl px-3 py-2 text-xs ${isMerchant ? 'bg-brand-500 text-white' : 'bg-white border border-slate-200 text-slate-800'}">
            <div class="flex items-center justify-between gap-2 text-[10px] opacity-80 font-bold mb-0.5">
              <span>${escapeHTML(m.senderName)}</span>
              <span>${m.time}</span>
            </div>
            <p class="font-semibold">${escapeHTML(m.text)}</p>
          </div>
        </div>
      `;
    }).join('') : '<p class="text-xs text-slate-400 text-center py-8">لا توجد رسائل من العملاء بعد</p>';
    box.scrollTop = box.scrollHeight;
  }

  const revEl = document.getElementById('merchant-reviews-list');
  if (revEl) {
    const list = (db.reviews || []).filter(r => r.targetType === 'store' && r.targetId === store.id);
    revEl.innerHTML = list.length ? list.map(r => `
      <div class="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs space-y-1">
        <div class="flex items-center justify-between">
          <strong class="text-slate-800">${escapeHTML(r.authorName)}</strong>
          <span class="text-amber-600 font-black">${renderStarsText(r.rating)} (${r.rating}/5)</span>
        </div>
        <p class="text-slate-600">${escapeHTML(r.comment)}</p>
        <span class="text-[10px] text-slate-400 block">${r.date}</span>
      </div>
    `).join('') : '<p class="text-xs text-slate-400 text-center py-6">لا توجد تقييمات على هذا المحل بعد</p>';
  }
}

function sendMerchantChatMessage(e) {
  e.preventDefault();
  const store = db.stores.find(s => s.id === currentSelectedStoreId);
  if (!store) return;
  if (!getStoreScheduleStatus(store).isOpen) {
    playErrorBuzzSound();
    showToast('المحل خارج مواعيد الفتح — لا يمكن إرسال رسائل شات حالياً', 'error');
    return;
  }
  const input = document.getElementById('merchant-chat-input');
  const text = (input?.value || '').trim();
  if (!text) return;
  db.chatMessages.push({
    id: 'msg_' + Date.now(),
    storeId: store.id,
    senderRole: 'merchant',
    senderName: store.name,
    text,
    time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })
  });
  input.value = '';
  saveState();
  playWaterDropSound();
}

function onReviewTargetTypeChange() {
  const type = document.getElementById('review-target-type')?.value || 'store';
  const label = document.getElementById('review-entity-label');
  const sel = document.getElementById('review-entity-select');
  if (!label || !sel) return;

  if (type === 'driver') {
    label.innerText = 'اختر الطيار';
    sel.innerHTML = (db.drivers || []).map(d => {
      const rat = getDriverAverageRating(d.id);
      return `<option value="${d.id}">🏍️ ${escapeHTML(d.name)} ${rat.count ? `(${rat.avg}★)` : ''}</option>`;
    }).join('');
  } else {
    label.innerText = 'اختر المحل أو الصيدلية';
    sel.innerHTML = (db.stores || []).map(s => {
      const rat = getStoreAverageRating(s.id);
      return `<option value="${s.id}">${s.icon || '🏪'} ${escapeHTML(s.name)} ${rat.count ? `(${rat.avg}★)` : ''}</option>`;
    }).join('');
  }
}

function submitCustomerReview(e) {
  e.preventDefault();
  const targetType = document.getElementById('review-target-type')?.value || 'store';
  const targetId = document.getElementById('review-entity-select')?.value || '';
  const rating = Math.max(1, Math.min(5, parseInt(document.getElementById('review-rating-select')?.value || '5', 10) || 5));
  const authorName = (document.getElementById('review-author-name')?.value || '').trim() || 'عميل';
  const comment = (document.getElementById('review-comment-input')?.value || '').trim();
  if (!targetId || !comment) {
    playErrorBuzzSound();
    showToast('يرجى اختيار الجهة وكتابة التعليق أولاً', 'error');
    return;
  }

  const targetObj = targetType === 'driver'
    ? db.drivers.find(d => d.id === targetId)
    : db.stores.find(s => s.id === targetId);
  const targetName = targetObj?.name || (targetType === 'driver' ? 'طيار' : 'محل');

  db.reviews.unshift({
    id: 'rev_' + Date.now(),
    targetType,
    targetId,
    targetName,
    rating,
    authorName,
    comment,
    date: `${new Date().toLocaleDateString('ar-EG')} • ${new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}`
  });

  document.getElementById('review-comment-input').value = '';
  saveState();
  playOrderSuccessCheckSound();
  showToast(`تم نشر تقييمك (${rating}/5) وتعليقك على (${targetName})`);
}

function renderCustomerReviewsSection() {
  onReviewTargetTypeChange();
  const listEl = document.getElementById('customer-reviews-list');
  if (!listEl) return;
  const reviews = db.reviews || [];
  listEl.innerHTML = reviews.length ? reviews.map(r => `
    <div class="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-1.5 text-xs">
      <div class="flex items-center justify-between gap-2">
        <div>
          <span class="text-[10px] font-extrabold px-2 py-0.5 rounded-full ${r.targetType === 'driver' ? 'bg-blue-100 text-blue-800' : 'bg-orange-100 text-orange-800'}">
            ${r.targetType === 'driver' ? '🏍️ طيار' : '🏪 محل / صيدلية'}
          </span>
          <strong class="text-slate-900 mr-1">${escapeHTML(r.targetName)}</strong>
        </div>
        <span class="text-amber-600 font-black">${renderStarsText(r.rating)} (${r.rating}/5)</span>
      </div>
      <p class="text-slate-700 font-semibold">"${escapeHTML(r.comment)}"</p>
      <div class="flex items-center justify-between text-[10px] text-slate-400 font-bold">
        <span>بواسطة: ${escapeHTML(r.authorName)}</span>
        <span>${r.date}</span>
      </div>
    </div>
  `).join('') : '<p class="col-span-full text-xs text-slate-400 text-center py-6">لا توجد تقييمات أو تعليقات بعد — كن أول من يقيّم المحلات أو الطيارين!</p>';
}

function renderDriverReviews() {
  const driver = db.drivers.find(d => d.id === currentSelectedDriverId);
  const revEl = document.getElementById('driver-reviews-list');
  if (!driver || !revEl) return;
  const list = (db.reviews || []).filter(r => r.targetType === 'driver' && r.targetId === driver.id);
  revEl.innerHTML = list.length ? list.map(r => `
    <div class="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-xs space-y-1">
      <div class="flex items-center justify-between">
        <strong class="text-slate-800">${escapeHTML(r.authorName)}</strong>
        <span class="text-amber-600 font-black">${renderStarsText(r.rating)} (${r.rating}/5)</span>
      </div>
      <p class="text-slate-700">${escapeHTML(r.comment)}</p>
      <span class="text-[10px] text-slate-400 block">${r.date}</span>
    </div>
  `).join('') : '<p class="col-span-full text-xs text-slate-400 text-center py-6">لا توجد تقييمات وتعليقات موجهة لك كطيار بعد</p>';
}

// =========================================================
// RENDER DISPATCH, BACKUP & TOASTS
// =========================================================
function renderAllViews() {
  updateOnlineDotsInHeader();
  if (activeRole === 'customer') {
    renderCustomerStores();
    renderAdsVisibilityAndStoreAds();
    renderUnifiedCart();
    renderCustomerOrders();
    renderCustomerChatSection();
    renderCustomerReviewsSection();
  } else if (activeRole === 'merchant') {
    renderMerchantPanel();
    renderMerchantChatAndReviews();
  } else if (activeRole === 'driver') {
    renderDriverPanel();
    renderDriverReviews();
  } else if (activeRole === 'admin') {
    renderAdminPanel();
    renderAdminAdControls();
  }
}

function getStatusBadgeHTML(status) {
  const label = ORDER_STATUS_LABELS[status] || status;
  const styles = {
    pending: 'bg-amber-100 text-amber-800',
    preparing: 'bg-orange-100 text-orange-800',
    ready: 'bg-blue-100 text-blue-800',
    in_delivery: 'bg-purple-100 text-purple-800',
    delivered: 'bg-emerald-100 text-emerald-800',
    cancelled: 'bg-slate-200 text-slate-800',
    rejected: 'bg-red-100 text-red-800'
  };
  return `<span class="${styles[status] || 'bg-slate-100 text-slate-800'} text-xs px-2.5 py-0.5 rounded-full font-bold">${label}</span>`;
}

function closeModal(id) {
  document.getElementById(id).classList.add('hidden');
}

function showToast(msg, type = 'success') {
  const c = document.getElementById('toast-container');
  const d = document.createElement('div');
  d.className = `${type === 'error' ? 'bg-red-600' : 'bg-slate-900'} text-white text-xs font-bold px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-2 border border-slate-700 pointer-events-auto`;
  d.innerHTML = `<i class="fa-solid ${type === 'error' ? 'fa-triangle-exclamation text-amber-400' : 'fa-circle-check text-emerald-400'}"></i><span>${escapeHTML(msg)}</span>`;
  c.appendChild(d);
  setTimeout(() => d.remove(), 3500);
}

function exportLocalDatabaseJSON() {
  try {
    normalizeDbState();
    const payload = { app: 'yalla_sina', exportedAt: new Date().toISOString(), data: db };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `yalla-sina-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    playOrderSuccessCheckSound();
    showToast('تم تحميل ملف النسخة الاحتياطية لقاعدة البيانات بنجاح');
  } catch (err) {
    playErrorBuzzSound();
    showToast('حدث خطأ أثناء تصدير قاعدة البيانات', 'error');
  }
}

function importLocalDatabaseJSON(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      const nextDb = parsed && parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
      if (!nextDb || !Array.isArray(nextDb.stores)) throw new Error('Invalid DB format');
      db = nextDb;
      normalizeDbState();
      currentSelectedStoreId = db.stores[0]?.id || '';
      currentSelectedDriverId = db.drivers[0]?.id || '';
      if (saveState()) {
        onLoginRoleChange();
        playOrderSuccessCheckSound();
        showToast('تم استيراد قاعدة البيانات وتطبيق كل التعديلات بنجاح');
      }
    } catch (err) {
      playErrorBuzzSound();
      showToast('الملف غير صالح أو تالف — تأكد من اختيار ملف JSON صحيح', 'error');
    } finally {
      event.target.value = '';
    }
  };
  reader.readAsText(file, 'utf-8');
}