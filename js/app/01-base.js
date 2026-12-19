/* Nuestra Cocina · Base: logo, constantes, estado, utilidades, botón atrás y navegación entre pestañas.
 * Parte de la app (los archivos de js/app/ se cargan en orden desde index.html y comparten variables). */

// ---------------- LOGO SVG + ICONO ANDROID ----------------
const APP_LOGO_SVG = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
    <defs>
      <linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#f97316"/>
        <stop offset="100%" stop-color="#c2410c"/>
      </linearGradient>
    </defs>
    <rect width="120" height="120" rx="28" fill="url(#bgGrad)"/>
    <path d="M44 33 C40 26, 48 22, 44 15" fill="none" stroke="#fed7aa" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M60 30 C56 23, 64 19, 60 12" fill="none" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M76 33 C72 26, 80 22, 76 15" fill="none" stroke="#fed7aa" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M36 48 C36 37, 84 37, 84 48 Z" fill="#ffedd5"/>
    <circle cx="60" cy="36" r="5" fill="#ffffff"/>
    <rect x="26" y="51" width="68" height="7" rx="3.5" fill="#ffffff"/>
    <path d="M31 58 H89 V78 C89 91, 79 98, 60 98 C41 98, 31 91, 31 78 Z" fill="#ffffff"/>
    <path d="M23 61 H31 V71 H23 C20 71, 20 61, 23 61 Z" fill="#fed7aa"/>
    <path d="M89 61 H97 C100 61, 100 71, 97 71 H89 Z" fill="#fed7aa"/>
    <path d="M60 87 C60 87, 47 78, 47 70 C47 66, 51 63, 55 64 C57.5 64.5, 59 66.5, 60 68 C61 66.5, 62.5 64.5, 65 64 C69 63, 73 66, 73 70 C73 78, 60 87, 60 87 Z" fill="#ea580c"/>
  </svg>
`.trim();

// El favicon, los iconos de Android y el manifest ahora son archivos reales
// (icons/ y manifest.webmanifest), enlazados desde index.html.
function setupAppLogo() {
  document.getElementById('logoSlot').innerHTML = APP_LOGO_SVG;
}

// ---------------- CONSTANTES ----------------
const RECIPE_TAG_GROUPS = [
  {
    label: 'Tipo de plato',
    tags: [
      'Aperitivo / Para picar',
      'Tapa / Pincho',
      'Entrante',
      'Plato principal',
      'Guarnición / Acompañamiento',
      'Ensalada',
      'Sopa / Crema',
      'Plato de cuchara / Guiso',
      'Bocadillo / Sándwich / Tosta',
      'Masa / Panadería',
      'Salsa / Aderezo / Dip',
      'Básico / Fondo de despensa',
      'Postre / Dulce',
      'Bebida / Cóctel'
    ]
  },
  {
    label: 'Ocasión, estilo e ingredientes',
    tags: [
      'Legumbres',
      'Navidad / Festivo',
      'Para invitados / Impresionar',
      'De táper / Para llevar',
      'Receta de despensa (con latas/secos sin ir a comprar)',
      'Tradicional / De la abuela'
    ]
  },
  {
    label: 'Cocina del mundo',
    tags: [
      'Mediterránea / Española',
      'Italiana',
      'Asiática (China, Japonesa, Tailandesa...)',
      'Mexicana / Tex-Mex',
      'India / Especiada',
      'Árabe / Oriente Medio',
      'Americana',
      'Fusión / Moderna'
    ]
  }
];
const DEFAULT_RECIPE_TAGS = RECIPE_TAG_GROUPS.flatMap(g => g.tags);

const SLOTS = [
  { key: 'desayuno', label: 'Desayuno', icon: '☀️' },
  { key: 'comida',   label: 'Comida',   icon: '🍽️' },
  { key: 'cena',     label: 'Cena',     icon: '🌙' },
  { key: 'tareas',   label: 'Tareas y recordatorios', icon: '⏰' }
];
const SHOP_AISLES = [
  { name: '🥦 Fruta y Verdura', color: '#16a34a' },
  { name: '🥖 Panadería',       color: '#d97706' },
  { name: '🥩 Carne y Pescado', color: '#dc2626' },
  { name: '🥛 Lácteos y Nevera',color: '#0284c7' },
  { name: '🥫 Despensa',        color: '#ea580c' },
  { name: '🧼 Hogar',           color: '#7c3aed' },
  { name: '📦 Otros',           color: '#64748b' }
];
const ING_UNITS = [
  { value: 'ud', label: 'ud' },
  { value: 'g', label: 'gramos (g)' },
  { value: 'kg', label: 'kg' },
  { value: 'ml', label: 'ml' },
  { value: 'l', label: 'litros (l)' },
  { value: 'cucharada', label: 'cucharada' },
  { value: 'cucharadita', label: 'cucharadita' },
  { value: 'taza', label: 'taza' },
  { value: 'pizca', label: 'pizca' },
  { value: 'diente', label: 'diente' },
  { value: 'rebanada', label: 'rebanada' },
  { value: 'lata', label: 'lata' },
  { value: 'manojo', label: 'manojo' },
  { value: 'al gusto', label: 'al gusto' },
  { value: '', label: 'sin unidad' }
];
const QUICK_PANTRY = ['Huevos', 'Patatas', 'Cebolla', 'Ajo', 'Arroz', 'Tomate', 'Leche', 'Pollo', 'Lentejas', 'Pasta', 'Zanahoria'];

// ---------------- ESTADO Y ALMACENAMIENTO ----------------
const LOCAL_KEY = 'nuestra_cocina_data_v1';
const CFG_KEY = 'nuestra_cocina_cfg_v1';
const CLIENT_ID_KEY = 'nuestra_cocina_client_id_v1';
const NOTIF_META_KEY = 'nuestra_cocina_notif_meta_v1';

const MY_CLIENT_ID = (() => {
  let id = localStorage.getItem(CLIENT_ID_KEY);
  if (!id) {
    id = 'cli_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    try { localStorage.setItem(CLIENT_ID_KEY, id); } catch (e) {}
  }
  return id;
})();

let notifMeta = (() => {
  try {
    const saved = JSON.parse(localStorage.getItem(NOTIF_META_KEY) || '{}');
    return {
      readIds: saved.readIds || {},
      alertedIds: saved.alertedIds || {},
      dismissedIds: saved.dismissedIds || {}
    };
  } catch (e) {
    return { readIds: {}, alertedIds: {}, dismissedIds: {} };
  }
})();

function saveNotifMeta() {
  try { localStorage.setItem(NOTIF_META_KEY, JSON.stringify(notifMeta)); } catch (e) {}
}

// casaId/casaNombre: casa activa. houseCode: código de la versión antigua (solo para la migración).
let cfg = { userName: 'Yo', casaId: '', casaNombre: '', houseCode: '', localOnly: false, pendingInvite: null };
let data = {
  calendar: {},
  shopping: {},
  recipes: {},
  inventory: { cooked: {}, pantry: {}, cookable: {} },
  notifications: {}
};

let state = {
  activeTab: 'calendar',
  calMode: 'day', // 'day' | 'week' | 'month'
  invSubTab: 'cooked', // 'cooked' | 'pantry' | 'cookable'
  weekOffset: 0,
  monthOffset: 0,
  selectedDate: toDateKey(new Date()),
  recipeTags: [],
  showAllRecipeTags: false,
  recipeSearch: ''
};

const appBootTime = Date.now();
let startTarget = null; // sitio al que ir al abrir la app desde un aviso
let undoState = null;
let shopCatManualOverride = false;
let suppressNextClickUntil = 0;

// ---------------- UTILIDADES ----------------
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function norm(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
}
function stemEs(word) {
  if (word.length > 4 && word.endsWith('es')) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith('s')) return word.slice(0, -1);
  return word;
}

function getRecipeTags(r) {
  if (!r) return [];
  if (Array.isArray(r.tags) && r.tags.length > 0) {
    return [...new Set(r.tags.map(t => String(t).trim()).filter(Boolean))];
  }
  if (r.category && r.category !== 'Todas') {
    return [String(r.category).trim()];
  }
  return [];
}

function getTagUsageMap() {
  const counts = new Map();
  Object.values(data.recipes || {}).forEach(r => {
    getRecipeTags(r).forEach(t => {
      counts.set(t, (counts.get(t) || 0) + 1);
    });
  });
  return counts;
}

function getCustomTags() {
  const known = new Set(DEFAULT_RECIPE_TAGS);
  const custom = new Set();
  Object.values(data.recipes || {}).forEach(r => {
    getRecipeTags(r).forEach(t => {
      if (!known.has(t)) custom.add(t);
    });
  });
  return Array.from(custom).sort((a, b) => a.localeCompare(b));
}

// Autocategorización inteligente por pasillos
const AISLE_RULES = [
  {
    cat: '🧼 Hogar',
    re: /\b(pasta de dientes|dentifrico|cepillo|hilo dental|enjuague bucal|desodorante|champu|acondicionador|gel de ducha|gel de bano|esponja|jabon|colonia|cuchilla|afeitar|compresa|tampon|panal|toallita|papel higienico|papel de cocina|servilleta|rollo de cocina|papel aluminio|papel film|albal|bolsa.*basura|detergente|suavizante|lavavajillas|estropajo|bayeta|fregona|escoba|lejia|amoniaco|limpiacristales|quitagrasas|kh7|fairy|ambientador|insecticida|pila|pilas|bombilla|vela|fosforo|cerilla|agua oxigenada|tirita|limpiador|fregasuelos|wc|bano)\b/
  },
  {
    cat: '🥖 Panadería',
    re: /\b(pan|barra|baguette|molde|pan rallado|tostada|biscote|pico|rosquilla|croissant|cruasan|magdalena|sobao|ensaimada|napolitana|palmera|bollo|bolleria|empanada|masa.*pizza|hojaldre|tortilla.*trigo|fajita|panecillo|chapata|brioche)\b/
  },
  {
    cat: '🥛 Lácteos y Nevera',
    re: /\b(leche|bebida.*avena|bebida.*soja|bebida.*almendra|yogur|kefir|cuajada|flan|natilla|arroz con leche|queso|quesito|mozzarella|parmesano|cheddar|ricotta|mascarpone|requeson|philadelphia|mantequilla|margarina|nata|crema.*cocinar|huevo|huevos|clara.*huevo|jamon cocido|jamon york|pechuga.*pavo|fiambre|tofu|hummus|guacamole|gazpacho|salmorejo|pasta fresca|ravioli|tortellini|gnocchi)\b/
  },
  {
    cat: '🥩 Carne y Pescado',
    re: /\b(pollo|pechuga|muslo|contramuslo|alita|pavo|carne|ternera|solomillo|entrecot|filete|chuleta|lomo|cerdo|costilla|secreto|carrillera|picada|hamburguesa|albondiga|salchicha|chorizo|morcilla|bacon|beicon|panceta|jamon|lacon|fuet|salami|mortadela|pate|foie|conejo|cordero|salmon|merluza|bacalao|lubina|dorada|rape|lenguado|trucha|boqueron|emperador|pez espada|atun fresco|lomo.*atun|gamba|langostino|gambon|mejillon|almeja|berberecho|calamar|sepia|pulpo|chipiron|pescado|marisco|surimi|gula)\b/
  },
  {
    cat: '🥦 Fruta y Verdura',
    re: /\b(tomate(?!.*frito|.*triturado|.*lata|.*bote)|cebolla|cebolleta|puerro|ajo|patata|boniato|batata|zanahoria|pimiento|calabacin|berenjena|pepino|lechuga|escarola|canonigo|rucula|espinaca|acelga|brocoli|coliflor|repollo|col|lombarda|judia verde|guisante|haba|alcachofa|esparrago|champinon|seta|apio|rabano|remolacha|calabaza|nabo|limon|lima|naranja|mandarina|pomelo|platano|banana|manzana|pera|melocoton|nectarina|albaricoque|ciruela|cereza|fresa|frambuesa|arandano|mora|uva|melon|sandia|pina|kiwi|mango|papaya|aguacate|granada|higo|caqui|chirimoya|fruta|verdura|ensalada|perejil|cilantro|albahaca|hierbabuena|menta|jengibre)\b/
  },
  {
    cat: '🥫 Despensa',
    re: /\b(arroz|pasta|macarron|espagueti|tallarin|fideo|cuscus|quinoa|avena|harina|levadura|maicena|azucar|sal|pimienta|especia|oregano|comino|pimenton|curcuma|curry|canela|aceite|vinagre|lenteja|garbanzo|alubia|frijol|tomate frito|tomate triturado|atun|sardina|caballa|maiz|aceituna|pepinillo|alcaparra|conserva|lata|bote|caldo|sopa|cafe|descafeinado|te|infusion|manzanilla|tilo|cacao|colacao|nesquik|chocolate|galleta|cereal|muesli|granola|mermelada|miel|nocilla|nuez|nueces|almendra|avellana|cacahuete|pistacho|anacardo|pipa|pasa|ketchup|mayonesa|mostaza|salsa|soja|agua|refresco|zumo|cerveza|vino|sidra)\b/
  }
];

function detectShopCat(ingName) {
  const s = norm(ingName);
  if (!s || s.length < 2) return null;
  const sSingular = s.split(/\s+/).map(stemEs).join(' ');
  for (const rule of AISLE_RULES) {
    if (rule.re.test(s) || rule.re.test(sSingular)) return rule.cat;
  }
  return null;
}

// Sección aprendida: si la familia ya puso este producto en otra sección, se recuerda (data.categorias).
function catKey(name) {
  return productWords(name).join(' ').slice(0, 60);
}
function learnedShopCat(name) {
  const key = catKey(name);
  const cat = key && data.categorias ? data.categorias[key] : null;
  return cat && SHOP_AISLES.some(a => a.name === cat) ? cat : null;
}
function learnShopCat(name, cat) {
  const key = catKey(name);
  if (!key || !SHOP_AISLES.some(a => a.name === cat)) return;
  data.categorias = data.categorias || {};
  if (cat === (detectShopCat(name) || '📦 Otros')) {
    // Coincide con lo que la app ya adivina: no hace falta recordarlo.
    if (!data.categorias[key]) return;
    delete data.categorias[key];
    cloudWrite(`categorias/${key}`, 'DELETE');
  } else {
    if (data.categorias[key] === cat) return;
    data.categorias[key] = cat;
    cloudWrite(`categorias/${key}`, 'PUT', cat);
  }
  saveLocal();
}

function guessShopCat(ingName) {
  return learnedShopCat(ingName) || detectShopCat(ingName) || '📦 Otros';
}

// Ingredientes estructurados
function parseIngString(str) {
  const clean = String(str || '').trim();
  if (!clean) return { qty: '', unit: 'ud', name: '' };
  const unitAliases = {
    g: 'g', gr: 'g', gramo: 'g', gramos: 'g',
    kg: 'kg', kilo: 'kg', kilos: 'kg',
    ml: 'ml', l: 'l', litro: 'l', litros: 'l',
    ud: 'ud', uds: 'ud', unidad: 'ud', unidades: 'ud',
    cda: 'cucharada', cdas: 'cucharada', cucharada: 'cucharada', cucharadas: 'cucharada',
    cdta: 'cucharadita', cdtas: 'cucharadita', cucharadita: 'cucharadita', cucharaditas: 'cucharadita',
    taza: 'taza', tazas: 'taza',
    pizca: 'pizca', pizcas: 'pizca',
    diente: 'diente', dientes: 'diente',
    rebanada: 'rebanada', rebanadas: 'rebanada',
    lata: 'lata', latas: 'lata',
    manojo: 'manojo', manojos: 'manojo'
  };
  const m = clean.match(/^(\d+(?:[.,/]\d+)?)\s*([a-záéíóúñ]+)?\s+(.+)$/i);
  if (m) {
    const qty = m[1];
    const rawUnit = (m[2] || '').toLowerCase();
    if (rawUnit && unitAliases[rawUnit]) {
      return { qty, unit: unitAliases[rawUnit], name: m[3].trim() };
    }
    const rest = rawUnit ? `${m[2]} ${m[3]}`.trim() : m[3].trim();
    return { qty, unit: 'ud', name: rest };
  }
  return { qty: '', unit: '', name: clean };
}

// Una lista pegada (de una web, de WhatsApp...) → ingredientes { qty, unit, name }.
// Quita viñetas («- », «• », «1. »), entiende «un/una/medio», «200 g de harina» y «sal al gusto».
const WORD_QTY = { un: '1', una: '1', uno: '1', medio: '1/2', media: '1/2', dos: '2', tres: '3', cuatro: '4' };
function parseIngredientList(text) {
  return String(text || '').split(/\r?\n/).map(line => {
    let s = line.replace(/^\s*(?:[-•*·–—▪◦]+|\d+[.)])\s+/, '').replace(/\s+/g, ' ').trim();
    if (!s || s.length > 200 || /:$/.test(s)) return null; // vacías y títulos («Ingredientes:», «Para la salsa:»)
    let alGusto = false;
    if (/\(?\s*al gusto\s*\)?\.?$/i.test(s)) { alGusto = true; s = s.replace(/[,(]?\s*al gusto\s*\)?\.?$/i, '').trim(); }
    const w = s.match(/^([a-záéíóú]+)\s+(.+)$/i);
    if (w && WORD_QTY[w[1].toLowerCase()]) s = `${WORD_QTY[w[1].toLowerCase()]} ${w[2]}`;
    const o = parseIngString(s);
    o.name = o.name.replace(/^de\s+/i, '').replace(/[.;,]$/, '').trim();
    if (alGusto) { o.qty = ''; o.unit = 'al gusto'; }
    else if (!o.qty) o.unit = '';
    return o.name ? { qty: o.qty, unit: o.unit, name: o.name.slice(0, 120) } : null;
  }).filter(Boolean);
}

function normalizeIng(ing) {
  if (ing && typeof ing === 'object') {
    return {
      qty: String(ing.qty ?? '').trim(),
      unit: String(ing.unit ?? '').trim(),
      name: String(ing.name ?? '').trim()
    };
  }
  return parseIngString(ing);
}

function formatIng(ing) {
  const o = normalizeIng(ing);
  if (!o.name) return '';
  if (o.unit === 'al gusto') return `${o.name} (al gusto)`;
  const amountPart = o.qty && o.unit
    ? (['g', 'kg', 'ml', 'l'].includes(o.unit) ? `${o.qty}${o.unit}` : `${o.qty} ${o.unit}`)
    : (o.qty || o.unit);
  return amountPart ? `${amountPart} de ${o.name}` : o.name;
}

function getIngName(ing) { return normalizeIng(ing).name; }
function getIngQtyText(ing) {
  const o = normalizeIng(ing);
  if (o.unit === 'al gusto') return 'al gusto';
  return [o.qty, o.unit].filter(Boolean).join(' ');
}

function toDateKey(d) {
  const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
function parseDateKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}
function formatShortDateKey(key) {
  if (!key) return '';
  try {
    return new Intl.DateTimeFormat('es-ES', { weekday: 'short', day: 'numeric', month: 'short' }).format(parseDateKey(key));
  } catch (e) {
    return key;
  }
}
function getMonday(baseDate, weekOffset = 0) {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
  const day = d.getDay();
  const diff = (day === 0 ? -6 : 1 - day) + weekOffset * 7;
  d.setDate(d.getDate() + diff);
  return d;
}
function syncOffsetsToSelected() {
  const sel = parseDateKey(state.selectedDate);
  const today = new Date();
  const selMon = getMonday(sel, 0);
  const curMon = getMonday(today, 0);
  state.weekOffset = Math.round((selMon - curMon) / (7 * 86400000));
  state.monthOffset = (sel.getFullYear() - today.getFullYear()) * 12 + (sel.getMonth() - today.getMonth());
}
function toast(msg, duration = 2600) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), duration);
}
function ensureStructure() {
  data.calendar = data.calendar || {};
  data.shopping = data.shopping || {};
  data.recipes = data.recipes || {};
  data.inventory = data.inventory || {};
  data.inventory.cooked = data.inventory.cooked || {};
  data.inventory.pantry = data.inventory.pantry || {};
  data.inventory.cookable = data.inventory.cookable || {};
  data.notifications = data.notifications || {};
  data.categorias = data.categorias || {};
}

// Captura de clics accidental tras deslizar
document.addEventListener('click', (e) => {
  if (Date.now() < suppressNextClickUntil) {
    e.stopPropagation();
    e.preventDefault();
  }
}, true);

// ---------------- GESTIÓN DEL BOTÓN ATRÁS DE ANDROID (HISTORY API) ----------------
let historyCounter = 0;
let currentModalDepth = 0;
let currentModalRestore = null;
let modalRestoreStack = [];
let ignoreNextPopCount = 0;

function buildHistorySnapshot(modalDepth = currentModalDepth) {
  return {
    hid: ++historyCounter,
    tab: state.activeTab,
    calMode: state.calMode,
    invSubTab: state.invSubTab,
    showAllRecipeTags: state.showAllRecipeTags,
    modalDepth
  };
}

function initAppHistory() {
  try {
    history.replaceState({
      hid: 0,
      tab: state.activeTab,
      calMode: state.calMode,
      invSubTab: state.invSubTab,
      showAllRecipeTags: state.showAllRecipeTags,
      modalDepth: 0
    }, '');
  } catch (e) {}
}

function pushAppHistory(modalDepth = currentModalDepth) {
  try {
    history.pushState(buildHistorySnapshot(modalDepth), '');
  } catch (e) {}
}

function applyTabUI() {
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === state.activeTab));
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + state.activeTab));
  updateWakeLock();
}

// ---- Pantalla encendida en la compra (si el móvil lo permite) ----
let wakeLockSentinel = null;
let wakeLockBusy = false;
let wakeLockAgain = false;
async function updateWakeLock() {
  if (!('wakeLock' in navigator)) return;
  if (wakeLockBusy) { wakeLockAgain = true; return; }
  const want = Boolean(cfg.keepAwake) && state.activeTab === 'shopping' && document.visibilityState === 'visible';
  wakeLockBusy = true;
  try {
    if (want && !wakeLockSentinel) {
      wakeLockSentinel = await navigator.wakeLock.request('screen');
      wakeLockSentinel.addEventListener('release', () => { wakeLockSentinel = null; });
    } else if (!want && wakeLockSentinel) {
      const s = wakeLockSentinel;
      wakeLockSentinel = null;
      await s.release();
    }
  } catch (e) {
    wakeLockSentinel = null; // p. ej. con el modo ahorro de batería
  } finally {
    wakeLockBusy = false;
    if (wakeLockAgain) { wakeLockAgain = false; updateWakeLock(); }
  }
}
// El móvil suelta el bloqueo al salir de la app: se vuelve a pedir al volver.
document.addEventListener('visibilitychange', updateWakeLock);

function navigateState(changes) {
  let changed = false;
  if (changes.activeTab !== undefined && changes.activeTab !== state.activeTab) {
    state.activeTab = changes.activeTab;
    changed = true;
  }
  if (changes.calMode !== undefined && changes.calMode !== state.calMode) {
    state.calMode = changes.calMode;
    changed = true;
  }
  if (changes.invSubTab !== undefined && changes.invSubTab !== state.invSubTab) {
    state.invSubTab = changes.invSubTab;
    changed = true;
  }
  if (changes.showAllRecipeTags !== undefined && changes.showAllRecipeTags !== state.showAllRecipeTags) {
    state.showAllRecipeTags = changes.showAllRecipeTags;
    changed = true;
  }
  if (changed) pushAppHistory(0);
  applyTabUI();
  renderAll();
}

window.addEventListener('popstate', (e) => {
  if (ignoreNextPopCount > 0) {
    ignoreNextPopCount--;
    return;
  }

  const st = e.state;
  const targetModalDepth = st?.modalDepth || 0;

  if (currentModalDepth > targetModalDepth) {
    if (targetModalDepth === 0 || modalRestoreStack.length === 0) {
      closeModalUIOnly();
    } else {
      currentModalDepth = targetModalDepth;
      const restoreFn = modalRestoreStack.pop();
      if (typeof restoreFn === 'function') restoreFn();
      else closeModalUIOnly();
    }
    return;
  }

  if (currentModalDepth > 0 && targetModalDepth === 0) {
    closeModalUIOnly();
  }

  if (st) {
    state.activeTab = st.tab || 'calendar';
    state.calMode = st.calMode || 'day';
    state.invSubTab = st.invSubTab || 'cooked';
    state.showAllRecipeTags = Boolean(st.showAllRecipeTags);
    applyTabUI();
    renderAll();
  }
});

