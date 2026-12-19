(() => {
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

  // ---------------- NOTIFICACIONES ----------------
  function isOtherUsersEntry(entry) {
    if (!entry) return false;
    if (entry.authorClientId) {
      return entry.authorClientId !== MY_CLIENT_ID;
    }
    const myName = norm(cfg.userName || 'Yo');
    const entryAuthor = norm(entry.author || '');
    return Boolean(entryAuthor && entryAuthor !== 'casa' && entryAuthor !== myName);
  }

  function isEntryMine(entryOrAuthor, targetClientId) {
    if (targetClientId) return targetClientId === MY_CLIENT_ID;
    const myName = norm(cfg.userName || 'Yo');
    return Boolean(entryOrAuthor && norm(entryOrAuthor) === myName);
  }

  function pruneOldNotifications() {
    const entries = Object.entries(data.notifications || {})
      .sort((a, b) => (b[1].createdAt || 0) - (a[1].createdAt || 0));
    if (entries.length > 35) {
      entries.slice(35).forEach(([id]) => {
        delete data.notifications[id];
        cloudWrite(`notifications/${id}`, 'DELETE');
      });
    }
  }

  function emitNotification(payload) {
    const nid = uid();
    const notif = {
      ...payload,
      title: String(payload.title || '').slice(0, 300), // las reglas no aceptan textos muy largos
      actor: cfg.userName || 'Yo',
      actorClientId: MY_CLIENT_ID,
      createdAt: Date.now()
    };
    data.notifications[nid] = notif;
    notifMeta.alertedIds[nid] = true;
    notifMeta.readIds[nid] = true;
    saveNotifMeta();
    pruneOldNotifications();
    saveLocal();
    cloudWrite(`notifications/${nid}`, 'PUT', notif);
    notifyFamily(nid, notif);
    renderNotificationsBadge();
  }

  function formatNotifParts(n, opts = {}) {
    const actor = n.actor || 'Otro usuario';
    const slotLabel = SLOTS.find(s => s.key === n.slot)?.label || '';
    // neutral: texto para el aviso que va a otros móviles (no sabemos quién lo leerá).
    const isMine = !opts.neutral && isEntryMine(n.targetAuthor, n.targetClientId);
    const ownerText = isMine ? 'tu programación' : (n.targetAuthor ? `la programación de ${n.targetAuthor}` : 'una programación');
    const taskOwnerText = isMine ? 'tu tarea' : (n.targetAuthor ? `la tarea de ${n.targetAuthor}` : 'una tarea');

    switch (n.kind) {
      case 'meal_added':
        return {
          icon: '🍽️',
          text: `${actor} puso "${n.title}" (${formatShortDateKey(n.date)}${slotLabel ? ' · ' + slotLabel : ''})`
        };
      case 'recipe_added':
        return { icon: '📖', text: `${actor} añadió la receta "${n.title}"` };
      case 'cooked_added':
        return {
          icon: '🍱',
          text: `${actor} guardó "${n.title}"${n.portions ? ` (${n.portions} ${Number(n.portions) === 1 ? 'ración' : 'raciones'})` : ''}${n.location ? ' · ' + n.location : ''}`
        };
      case 'meal_deleted':
        return {
          icon: '🗑️',
          text: `${actor} borró ${ownerText}: "${n.title}" (${formatShortDateKey(n.date)}${slotLabel ? ' · ' + slotLabel : ''})`
        };
      case 'meal_moved':
        return {
          icon: '📦',
          text: `${actor} movió ${ownerText}: "${n.title}" (${formatShortDateKey(n.fromDate)} → ${formatShortDateKey(n.toDate)}${slotLabel ? ' · ' + slotLabel : ''})`
        };
      case 'task_deleted':
        return {
          icon: '🗑️',
          text: `${actor} borró ${taskOwnerText}: "${n.title}" (${formatShortDateKey(n.date)})`
        };
      case 'task_created':
        return {
          icon: '⏰',
          text: `${actor} añadió una tarea: "${n.title}" (${formatShortDateKey(n.date)})`
        };
      case 'task_moved':
        return {
          icon: '📦',
          text: `${actor} movió la tarea "${n.title}" (${formatShortDateKey(n.fromDate)} → ${formatShortDateKey(n.toDate)})`
        };
      case 'task_edited':
        return {
          icon: '✏️',
          text: `${actor} cambió ${taskOwnerText}: "${n.title}" (${formatShortDateKey(n.date)})`
        };
      case 'meal_edited':
        return {
          icon: '✏️',
          text: `${actor} cambió ${ownerText}: "${n.title}" (${formatShortDateKey(n.date)}${slotLabel ? ' · ' + slotLabel : ''})`
        };
      case 'week_copied':
        return {
          icon: '📋',
          text: `${actor} repitió el menú en la semana del ${n.title}`
        };
      case 'menu_proposed':
        return { icon: '✨', text: `${actor} preparó el menú de la semana del ${n.title}` };
      case 'shop_trip':
        return { icon: '🛒', text: `${actor} va al súper: añade a la compra lo que falte` };
      case 'shop_added':
        return { icon: '🛒', text: `${actor} añadió a la compra: ${n.title}` };
      default:
        return { icon: '🔔', text: `${actor} actualizó el calendario` };
    }
  }

  // A dónde lleva un aviso: { dia } | { receta } | { ir: 'inventario' }.
  function notifTarget(n) {
    if (!n) return {};
    if (n.kind === 'recipe_added') return n.recipeId ? { receta: n.recipeId } : { ir: 'recetas' };
    if (n.kind === 'cooked_added') return { ir: 'inventario' };
    if (n.kind === 'shop_trip' || n.kind === 'shop_added') return { ir: 'compra' };
    const dia = n.toDate || n.date;
    return /^\d{4}-\d{2}-\d{2}$/.test(dia || '') ? { dia } : {};
  }

  // Dirección para abrir la app en ese sitio desde un aviso del móvil.
  function targetUrl(t) {
    if (t.dia) return `./?dia=${t.dia}`;
    if (t.receta) return `./?receta=${encodeURIComponent(t.receta)}`;
    if (t.ir) return `./?ir=${t.ir}`;
    return './';
  }

  function targetFromParams(params) {
    const dia = params.get('dia');
    if (/^\d{4}-\d{2}-\d{2}$/.test(dia || '')) return { dia };
    const receta = params.get('receta');
    if (receta && /^[-\w]{1,40}$/.test(receta)) return { receta };
    const ir = params.get('ir');
    // nuevo=1: acceso directo «Añadir a la compra» (deja el cuadro listo para escribir).
    if (['calendario', 'compra', 'inventario', 'recetas'].includes(ir)) return params.get('nuevo') === '1' ? { ir, nuevo: true } : { ir };
    return null;
  }

  // Lleva la app al sitio indicado.
  function goToTarget(t) {
    if (!t) return;
    if (t.dia) {
      state.selectedDate = t.dia;
      syncOffsetsToSelected();
      navigateState({ activeTab: 'calendar', calMode: 'day' });
      window.scrollTo(0, 0);
    } else if (t.receta) {
      navigateState({ activeTab: 'recipes' });
      if (data.recipes[t.receta]) openRecipeDetail(t.receta);
    } else if (t.ir) {
      const tab = { calendario: 'calendar', compra: 'shopping', inventario: 'inventory', recetas: 'recipes' }[t.ir];
      if (tab === 'calendar') {
        state.selectedDate = toDateKey(new Date());
        syncOffsetsToSelected();
      }
      navigateState(tab === 'inventory' ? { activeTab: tab, invSubTab: 'cooked' } : { activeTab: tab });
      if (tab === 'shopping' && t.nuevo) {
        window.scrollTo(0, 0);
        setTimeout(() => document.getElementById('shopInput').focus(), 150);
      }
    }
  }

  function getIncomingNotifications() {
    return Object.entries(data.notifications || {})
      .filter(([id, n]) => n && n.actorClientId !== MY_CLIENT_ID && !notifMeta.dismissedIds[id])
      .sort((a, b) => (b[1].createdAt || 0) - (a[1].createdAt || 0));
  }

  function renderNotificationsBadge() {
    const incoming = getIncomingNotifications();
    const unreadCount = incoming.filter(([id]) => !notifMeta.readIds[id]).length;
    const badge = document.getElementById('notifBadge');
    badge.textContent = unreadCount > 9 ? '9+' : String(unreadCount);
    badge.style.display = unreadCount > 0 ? 'inline-block' : 'none';
  }

  function processIncomingNotifications(isLiveEvent = false) {
    const incoming = getIncomingNotifications();
    let newlyAlerted = [];
    let metaChanged = false;

    incoming.forEach(([id, n]) => {
      if (!notifMeta.alertedIds[id]) {
        notifMeta.alertedIds[id] = true;
        metaChanged = true;
        if (isLiveEvent || (n.createdAt && n.createdAt > appBootTime - 3000)) {
          newlyAlerted.push([id, n]);
        }
      }
    });

    if (metaChanged) saveNotifMeta();
    renderNotificationsBadge();

    if (newlyAlerted.length > 0) {
      const [latestId, latestNotif] = newlyAlerted[0];
      const parts = formatNotifParts(latestNotif);
      toast(`${parts.icon} ${parts.text}`, 3800);
      if (navigator.vibrate) {
        try { navigator.vibrate([90, 50, 90]); } catch (e) {}
      }
      // Con la app a la vista basta el mensajito de arriba. Si está en segundo plano y este móvil
      // no recibe avisos de la nube (que ya llegan solos), se muestra el aviso del sistema.
      if (document.visibilityState !== 'visible' && !cfg.pushOn) {
        showDeviceNotification(`${parts.icon} ${parts.text}`, latestId, targetUrl(notifTarget(latestNotif)));
      }
    }
  }

  // Muestra un aviso del sistema. En Android solo funciona a través del service worker;
  // si no está disponible (p. ej. en algún navegador de ordenador antiguo) se usa el aviso clásico.
  async function showDeviceNotification(body, tag, url = './') {
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    const options = { body, tag, icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', data: { url } };
    try {
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg) { await reg.showNotification('Nuestra Cocina', options); return; }
      }
      new Notification('Nuestra Cocina', options);
    } catch (e) {}
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    if (!/^https:|^http:\/\/(localhost|127\.0\.0\.1)/.test(location.href)) return;
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    });
    // Mensajes del service worker: se ha pulsado un aviso, o llega uno con la app a la vista.
    navigator.serviceWorker.addEventListener('message', (e) => {
      const msg = e.data || {};
      if (msg.type === 'abrir') {
        try { goToTarget(targetFromParams(new URL(msg.url, location.href).searchParams)); } catch (err) {}
      } else if (msg.type === 'aviso') {
        // Los cambios de la familia ya salen por la nube; aquí solo los recordatorios y avisos de la nevera.
        if (/^(rec-|nevera-)/.test(msg.tag || '')) {
          toast(`${msg.title ? msg.title + ': ' : ''}${msg.body || ''}`, 6000);
          if (navigator.vibrate) { try { navigator.vibrate([120, 60, 120]); } catch (err) {} }
        }
      }
    });
  }

  function openNotificationsModal(skipHistory = false) {
    const incoming = getIncomingNotifications();
    const perm = typeof Notification !== 'undefined' ? Notification.permission : 'unsupported';

    let permHtml = '';
    if (perm === 'default') {
      permHtml = `<button type="button" class="btn btn-soft btn-sm btn-block" id="btnEnableDeviceNotif" style="margin-bottom:12px;">🔔 Activar avisos del dispositivo</button>`;
    } else if (perm === 'denied') {
      permHtml = `<div style="font-size:0.76rem; color:var(--muted); margin-bottom:10px;">Avisos del navegador bloqueados en los ajustes de tu móvil.</div>`;
    } else if (perm === 'granted') {
      permHtml = `<div style="font-size:0.76rem; color:var(--green); font-weight:600; margin-bottom:10px;">✓ Avisos del dispositivo activados</div>`;
    }

    const listHtml = incoming.length === 0
      ? '<div class="empty-msg">No hay notificaciones nuevas.<br><span style="font-size:0.76rem;">Aquí verás lo que añade, cambia o borra el resto de la familia: comidas, tareas, recetas y platos hechos.</span></div>'
      : incoming.map(([id, n]) => {
          const parts = formatNotifParts(n);
          const isUnread = !notifMeta.readIds[id];
          const timeStr = n.createdAt
            ? new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(n.createdAt))
            : '';
          return `
            <div class="notif-item ${isUnread ? 'unread' : ''}">
              <div class="notif-icon">${parts.icon}</div>
              <div class="notif-body" data-open-notif="${esc(id)}" role="button" tabindex="0">
                <div class="notif-text">${esc(parts.text)}</div>
                <div class="notif-time">${esc(timeStr)}</div>
              </div>
              <button type="button" class="btn btn-ghost btn-xs" data-dismiss-notif="${esc(id)}" title="Ocultar">✕</button>
            </div>
          `;
        }).join('');

    openModal(`
      <div class="modal-head">
        <h2>🔔 Notificaciones</h2>
        <button class="close-x" data-close-modal>✕</button>
      </div>
      ${permHtml}
      <div style="max-height:55vh; overflow-y:auto;">${listHtml}</div>
      ${incoming.length ? `
        <div class="row-gap" style="margin-top:12px;">
          <button type="button" class="btn btn-ghost btn-sm" id="btnClearAllNotifs" style="flex:1;">Limpiar todas</button>
        </div>
      ` : ''}
    `, {
      skipHistory,
      onRestore: () => openNotificationsModal(true)
    });

    let changed = false;
    incoming.forEach(([id]) => {
      if (!notifMeta.readIds[id]) {
        notifMeta.readIds[id] = true;
        changed = true;
      }
    });
    if (changed) {
      saveNotifMeta();
      renderNotificationsBadge();
    }

    const enableBtn = document.getElementById('btnEnableDeviceNotif');
    if (enableBtn && typeof Notification !== 'undefined') {
      enableBtn.onclick = async () => {
        try {
          const res = await Notification.requestPermission();
          if (res === 'granted') toast('🔔 Avisos activados');
          else toast('Permiso de notificaciones no concedido');
          openNotificationsModal(true);
        } catch (e) {}
      };
    }

    // Pulsar un aviso lleva a lo que cuenta (el día del calendario, la receta o los platos hechos).
    sheet.querySelectorAll('[data-open-notif]').forEach(el => {
      el.onclick = () => {
        const n = data.notifications[el.dataset.openNotif];
        if (!n) return;
        closeModal();
        setTimeout(() => goToTarget(notifTarget(n)), 60);
      };
    });

    sheet.querySelectorAll('[data-dismiss-notif]').forEach(btn => {
      btn.onclick = () => {
        notifMeta.dismissedIds[btn.dataset.dismissNotif] = true;
        saveNotifMeta();
        renderNotificationsBadge();
        openNotificationsModal(true);
      };
    });

    const clearAllBtn = document.getElementById('btnClearAllNotifs');
    if (clearAllBtn) {
      clearAllBtn.onclick = () => {
        incoming.forEach(([id]) => { notifMeta.dismissedIds[id] = true; });
        saveNotifMeta();
        renderNotificationsBadge();
        openNotificationsModal(true);
      };
    }
  }

  document.getElementById('btnNotifications').onclick = () => openNotificationsModal();

  // ---------------- PERSISTENCIA + FIREBASE ----------------
  function saveLocal() { try { localStorage.setItem(LOCAL_KEY, JSON.stringify(data)); } catch (e) {} }
  function saveCfg() { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); }
  function setSyncUI(status, text) {
    const dot = document.getElementById('syncDot');
    const lbl = document.getElementById('syncText');
    dot.className = 'dot' + (status === 'online' ? ' online' : status === 'error' ? ' error' : '');
    lbl.textContent = text;
  }

  // Firebase "oficial": los datos de conexión van en js/firebase-config.js.
  const fb = (() => {
    const conf = window.NC_FIREBASE_CONFIG || {};
    if (typeof firebase === 'undefined' || !conf.apiKey || !conf.databaseURL) return null;
    try {
      const app = firebase.apps.length ? firebase.app() : firebase.initializeApp(conf);
      // App Check (opcional): solo si hay clave de reCAPTCHA en firebase-config.js.
      if (window.NC_APPCHECK_KEY && typeof firebase.appCheck === 'function') {
        try {
          const provider = firebase.appCheck.ReCaptchaV3Provider
            ? new firebase.appCheck.ReCaptchaV3Provider(window.NC_APPCHECK_KEY)
            : window.NC_APPCHECK_KEY;
          firebase.appCheck(app).activate(provider, true);
        } catch (e) {
          console.warn('App Check no se pudo activar', e);
        }
      }
      return { app, db: firebase.database(app), auth: firebase.auth(app), conf };
    } catch (e) {
      console.warn('Firebase no disponible', e);
      return null;
    }
  })();

  let cloudListener = null; // { ref, cb }
  let connListener = null;
  let isCloudOnline = false;

  let currentUser = null;

  function isFirebaseAvailable() { return Boolean(fb); }
  function cloudDataPath() { return `hogares/${cfg.casaId}/datos`; }
  function isCloudEnabled() { return Boolean(fb && currentUser && cfg.casaId); }
  function cloudLabel() { return cfg.casaNombre || 'Casa'; }

  function cloudRef(path = '') {
    return fb.db.ref(path ? `${cloudDataPath()}/${path}` : cloudDataPath());
  }

  // ---- Cambios pendientes de subir ----
  // Cada cambio se apunta en el móvil hasta que la nube confirma que lo ha guardado.
  // Si se cierra la app sin conexión, al volver a abrirla se suben antes de leer la nube,
  // así no se pierde lo que se hizo sin cobertura (p. ej. marcar la compra en el súper).
  const PENDING_KEY = 'nuestra_cocina_pending_v1';
  let pendingOps = (() => {
    try { const v = JSON.parse(localStorage.getItem(PENDING_KEY) || '[]'); return Array.isArray(v) ? v : []; }
    catch (e) { return []; }
  })();
  const inflightOps = new Set();

  function savePending() {
    try { localStorage.setItem(PENDING_KEY, JSON.stringify(pendingOps)); } catch (e) {}
  }
  function dropPending(k) {
    inflightOps.delete(k);
    pendingOps = pendingOps.filter(o => o.k !== k);
    savePending();
  }
  function clearPending() {
    pendingOps = [];
    inflightOps.clear();
    savePending();
  }

  function runCloudOp(op) {
    inflightOps.add(op.k);
    const ref = fb.db.ref(`hogares/${op.casa}/datos${op.path ? '/' + op.path : ''}`);
    let p;
    if (op.method === 'DELETE') p = ref.remove();
    else if (op.method === 'PATCH') p = ref.update(op.payload || {});
    else p = ref.set(op.payload === undefined ? null : op.payload);
    return p.then(() => dropPending(op.k)).catch(err => {
      dropPending(op.k); // un cambio rechazado no se reintenta
      console.warn('Error al sincronizar', op.path, err);
      toast('⚠️ La nube no aceptó el cambio');
      setSyncUI('error', 'Error al guardar');
    });
  }

  // Sube lo que quedó pendiente de esta casa (lo de otras casas se descarta).
  function replayPendingOps() {
    if (!isCloudEnabled()) return;
    pendingOps = pendingOps.filter(o => o.casa === cfg.casaId);
    savePending();
    pendingOps.filter(o => !inflightOps.has(o.k)).forEach(runCloudOp);
  }

  // Escribe en la nube. Sin conexión, Firebase sube el cambio al volver internet y, si la app
  // se cierra antes, se sube al abrirla de nuevo (ver «cambios pendientes»).
  function cloudWrite(path, method, payload) {
    if (!isCloudEnabled()) return Promise.resolve();
    const op = { k: uid(), casa: cfg.casaId, path, method, payload: payload === undefined ? null : payload, t: Date.now() };
    pendingOps.push(op);
    savePending();
    return runCloudOp(op);
  }

  function stopCloud() {
    if (cloudListener) { cloudListener.ref.off('value', cloudListener.cb); cloudListener = null; }
    if (connListener) { connListener.ref.off('value', connListener.cb); connListener = null; }
  }

  function setOnlineUI() {
    if (!isCloudEnabled()) { setSyncUI('local', 'Modo local'); return; }
    if (isCloudOnline) setSyncUI('online', `En vivo · ${cloudLabel()}`);
    else setSyncUI('connecting', 'Sin conexión · se guardará al volver');
  }

  async function connectCloud(pushLocalIfEmpty = false) {
    stopCloud();
    if (!isCloudEnabled()) { setSyncUI('local', 'Modo local'); return; }
    setSyncUI('connecting', 'Conectando...');

    try {
      if (pushLocalIfEmpty) {
        const snap = await cloudRef().once('value');
        if (!snap.exists()) await cloudRef().set(data);
      }
    } catch (err) {
      setSyncUI('error', 'Sin permiso');
      toast('La nube rechazó el acceso.');
      return;
    }

    // Primero se suben los cambios hechos sin conexión; Firebase los aplica encima de lo que llegue de la nube.
    replayPendingOps();

    const connRef = fb.db.ref('.info/connected');
    const connCb = (snap) => {
      isCloudOnline = snap.val() === true;
      setOnlineUI();
      if (isCloudOnline && pendingOps.length) setSyncUI('connecting', `Subiendo ${pendingOps.length} cambio${pendingOps.length === 1 ? '' : 's'}...`);
    };
    connRef.on('value', connCb);
    connListener = { ref: connRef, cb: connCb };

    let first = true;
    const ref = cloudRef();
    const cb = (snap) => {
      const val = snap.val();
      if (val) {
        data = val;
        ensureStructure();
        saveLocal();
        processIncomingNotifications(!first);
        renderAll();
      }
      first = false;
      setOnlineUI();
    };
    ref.on('value', cb, (err) => {
      console.warn('Lectura de la nube cancelada', err);
      setSyncUI('error', 'Sin permiso');
      onHouseAccessLost();
    });
    cloudListener = { ref, cb };
  }

  // ---------------- INICIO DE SESIÓN (GOOGLE) ----------------
  const welcomeEl = document.getElementById('welcomeScreen');
  const welcomeErrorEl = document.getElementById('welcomeError');

  function emptyData() {
    return { calendar: {}, shopping: {}, recipes: {}, inventory: { cooked: {}, pantry: {}, cookable: {} }, notifications: {} };
  }

  function showWelcome(show) {
    welcomeEl.hidden = !show;
    if (show) welcomeErrorEl.hidden = true;
  }

  function firstName(displayName) {
    return (displayName || '').trim().split(/\s+/)[0] || 'Yo';
  }

  function authErrorText(err) {
    const code = (err && err.code) || '';
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') return '';
    if (code === 'auth/network-request-failed') return 'No hay conexión a internet. Inténtalo de nuevo.';
    if (code === 'auth/unauthorized-domain') return 'Esta dirección no está autorizada en Firebase (Authentication → Dominios autorizados).';
    if (code === 'auth/operation-not-allowed' || code === 'auth/configuration-not-found' ||
        /CONFIGURATION_NOT_FOUND/.test((err && err.message) || '')) {
      return 'El inicio de sesión con Google no está activado en Firebase (Authentication → Sign-in method).';
    }
    return 'No se pudo entrar con Google. Inténtalo de nuevo.';
  }

  async function signInWithGoogle() {
    if (!fb) { toast('La nube no está disponible ahora'); return; }
    welcomeErrorEl.hidden = true;
    const provider = new firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      await fb.auth.signInWithPopup(provider);
    } catch (err) {
      if (err && (err.code === 'auth/popup-blocked' || err.code === 'auth/operation-not-supported-in-this-environment')) {
        try { await fb.auth.signInWithRedirect(provider); return; } catch (e) { err = e; }
      }
      console.warn('No se pudo entrar con Google', err && err.code, err);
      const msg = authErrorText(err);
      if (msg) {
        welcomeErrorEl.textContent = msg;
        welcomeErrorEl.hidden = welcomeEl.hidden;
        if (welcomeEl.hidden) toast(msg, 4000);
      }
    }
  }

  async function signOut() {
    if (!fb) return;
    if (!confirm('¿Cerrar sesión en este móvil? Los datos de la casa se quitarán de este móvil (siguen en la nube).')) return;
    stopCloud();
    try { await onBeforeSignOut(); } catch (e) {}
    await fb.auth.signOut();
  }

  // Antes de cerrar sesión: este móvil deja de recibir avisos de esa cuenta.
  async function onBeforeSignOut() {
    if (cfg.pushOn) await disablePush();
  }

  function onSignedIn(user) {
    currentUser = user;
    cfg.localOnly = false;
    if (!cfg.userName || cfg.userName === 'Yo') cfg.userName = firstName(user.displayName);
    saveCfg();
    showWelcome(false);
    renderAll();
    startHouses();
    refreshPushOnSignIn();
  }

  function onSignedOut(wasSignedIn) {
    currentUser = null;
    stopCloud();
    if (wasSignedIn) {
      // Al cerrar sesión no se dejan los datos de la familia en el móvil.
      cfg.casaId = '';
      cfg.casaNombre = '';
      cfg.userName = 'Yo';
      cfg.localOnly = false;
      saveCfg();
      data = emptyData();
      saveLocal();
      clearPending();
      notifMeta = { readIds: {}, alertedIds: {}, dismissedIds: {} };
      saveNotifMeta();
      shopHist = {};
      try { localStorage.removeItem(SHOP_HIST_KEY); } catch (e) {}
      renderAll();
    }
    setSyncUI('local', 'Modo local');
    showWelcome(!cfg.localOnly);
  }

  function setupAuth() {
    document.getElementById('welcomeLogo').innerHTML = APP_LOGO_SVG;
    document.getElementById('btnGoogleSignIn').onclick = signInWithGoogle;
    document.getElementById('btnUseLocal').onclick = () => {
      cfg.localOnly = true;
      saveCfg();
      showWelcome(false);
    };

    if (!fb) {
      // Sin Firebase (sin internet la primera vez o sin configurar): solo modo local.
      setSyncUI('local', 'Modo local');
      return;
    }
    fb.auth.getRedirectResult().catch(err => {
      const msg = authErrorText(err);
      if (msg) { showWelcome(true); welcomeErrorEl.textContent = msg; welcomeErrorEl.hidden = false; }
    });
    fb.auth.onAuthStateChanged(user => {
      if (user) onSignedIn(user);
      else onSignedOut(Boolean(currentUser));
    });
  }

  // ---------------- CASAS, MIEMBROS E INVITACIONES ----------------
  const INVITE_DAYS = 7;

  function parseInviteParam(value) {
    const m = String(value || '').trim().match(/^([-\w]{10,40})\.([A-Za-z0-9]{16,40})$/);
    return m ? { casa: m[1], codigo: m[2] } : null;
  }

  function parseInviteFromText(text) {
    const t = String(text || '').trim();
    try {
      const u = new URL(t);
      return parseInviteParam(u.searchParams.get('unirse'));
    } catch (e) {
      return parseInviteParam(t);
    }
  }

  function randomCode(len = 20) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
    const bytes = new Uint8Array(len);
    crypto.getRandomValues(bytes);
    return Array.from(bytes, b => chars[b % chars.length]).join('');
  }

  function houseRef(casaId, sub = '') {
    return fb.db.ref(`hogares/${casaId}${sub ? '/' + sub : ''}`);
  }
  function myHousesRef(casaId = '') {
    return fb.db.ref(`usuarios/${currentUser.uid}/hogares${casaId ? '/' + casaId : ''}`);
  }

  function hasMeaningfulLocalData() {
    return ['calendar', 'shopping', 'recipes'].some(k => Object.keys(data[k] || {}).length > 0)
      || Object.values(data.inventory || {}).some(v => Object.keys(v || {}).length > 0);
  }

  function myMemberRecord(rol, extra = {}) {
    const rec = {
      nombre: (cfg.userName || firstName(currentUser.displayName) || 'Yo').slice(0, 80),
      rol,
      desde: firebase.database.ServerValue.TIMESTAMP,
      ...extra
    };
    if (currentUser.photoURL) rec.foto = currentUser.photoURL.slice(0, 600);
    return rec;
  }

  async function loadMyHouses() {
    const snap = await myHousesRef().once('value');
    return snap.val() || {};
  }

  async function startHouses() {
    if (!currentUser) return;
    if (cfg.pendingInvite) {
      const inv = cfg.pendingInvite;
      cfg.pendingInvite = null;
      saveCfg();
      document.getElementById('welcomeSub').textContent = 'El menú, la compra y las tareas de casa, compartidos con tu familia.';
      await joinHouse(inv);
      return;
    }
    let houses = {};
    try {
      houses = await loadMyHouses();
    } catch (e) {
      // Sin conexión: si ya había casa, se sigue con ella (Firebase sincroniza al volver).
      if (cfg.casaId) { connectCloud(false); return; }
    }
    if (cfg.casaId && houses[cfg.casaId]) {
      activateHouse(cfg.casaId, houses[cfg.casaId].nombre, false);
      return;
    }
    const ids = Object.keys(houses);
    if (ids.length) {
      activateHouse(ids[0], houses[ids[0]].nombre, true);
      return;
    }
    cfg.casaId = '';
    saveCfg();
    setOnlineUI();
    openHouseChooser();
  }

  function activateHouse(casaId, nombre, isSwitch) {
    if (isSwitch || cfg.casaId !== casaId) {
      data = emptyData();
      saveLocal();
      notifMeta = { readIds: {}, alertedIds: {}, dismissedIds: {} };
      saveNotifMeta();
    }
    cfg.casaId = casaId;
    cfg.casaNombre = nombre || 'Casa';
    saveCfg();
    renderAll();
    connectCloud(false);
    // Nombre actualizado de la casa
    houseRef(casaId, 'info/nombre').once('value').then(s => {
      if (s.val() && s.val() !== cfg.casaNombre && cfg.casaId === casaId) {
        cfg.casaNombre = s.val();
        saveCfg();
        setOnlineUI();
        myHousesRef(casaId).update({ nombre: s.val() }).catch(() => {});
      }
    }).catch(() => {});
  }

  async function createHouse(nombre, uploadLocal) {
    const casaId = fb.db.ref('hogares').push().key;
    const datos = uploadLocal ? JSON.parse(JSON.stringify(data)) : emptyData();
    try {
      await houseRef(casaId, `miembros/${currentUser.uid}`).set(myMemberRecord('admin'));
      await houseRef(casaId, 'info').set({ nombre, creadoPor: currentUser.uid, creadoEn: firebase.database.ServerValue.TIMESTAMP });
      await houseRef(casaId, 'datos').set(datos);
      await myHousesRef(casaId).set({ nombre });
    } catch (err) {
      console.warn('No se pudo crear la casa', err);
      toast('⚠️ No se pudo crear la casa. ¿Hay internet?', 4000);
      return false;
    }
    data = datos;
    ensureStructure();
    cfg.casaId = casaId;
    cfg.casaNombre = nombre;
    saveCfg();
    saveLocal();
    renderAll();
    connectCloud(false);
    toast(`🏠 Casa "${nombre}" creada`);
    return true;
  }

  async function joinHouse({ casa, codigo }) {
    const memberRef = houseRef(casa, `miembros/${currentUser.uid}`);
    let alreadyMember = false;
    try { alreadyMember = (await memberRef.once('value')).exists(); } catch (e) { /* no es miembro: no puede leer */ }
    if (!alreadyMember) {
      try {
        await memberRef.set(myMemberRecord('miembro', { invitacion: codigo }));
      } catch (err) {
        console.warn('Invitación rechazada', err);
        toast('⚠️ El enlace de invitación ha caducado o no es válido. Pide uno nuevo.', 5000);
        startHouses();
        return false;
      }
    }
    let nombre = 'Casa';
    try { nombre = (await houseRef(casa, 'info/nombre').once('value')).val() || 'Casa'; } catch (e) {}
    try { await myHousesRef(casa).set({ nombre }); } catch (e) {}
    activateHouse(casa, nombre, true);
    toast(alreadyMember ? `🏠 Ya eras de "${nombre}"` : `🏠 Te has unido a "${nombre}"`, 3500);
    return true;
  }

  async function createInvite() {
    const codigo = randomCode(20);
    const caduca = Date.now() + INVITE_DAYS * 86400000;
    await houseRef(cfg.casaId, `invitaciones/${codigo}`).set({ caduca, creadoPor: currentUser.uid });
    return `${location.origin}${location.pathname}?unirse=${cfg.casaId}.${codigo}`;
  }

  // Qué pasa si salgo de una casa: si soy la última persona, se borra la casa entera;
  // si soy el único admin, el rol pasa al miembro más antiguo para que la casa no se quede sin admin.
  async function getLeavePlan(casaId) {
    const members = (await houseRef(casaId, 'miembros').once('value')).val() || {};
    const me = members[currentUser.uid] || {};
    const others = Object.entries(members).filter(([u]) => u !== currentUser.uid)
      .sort((a, b) => (a[1].desde || 0) - (b[1].desde || 0));
    const otherAdmins = others.filter(([, m]) => m.rol === 'admin');
    return {
      isLast: others.length === 0,
      heir: (me.rol === 'admin' && others.length && !otherAdmins.length) ? { uid: others[0][0], nombre: others[0][1].nombre } : null
    };
  }

  // Borra todo lo de una casa en la nube (datos, invitaciones, nombre y mi ficha de miembro).
  async function deleteHouseCompletely(casaId) {
    const invites = (await houseRef(casaId, 'invitaciones').once('value')).val() || {};
    const updates = { [`hogares/${casaId}/datos`]: null };
    Object.keys(invites).forEach(c => { updates[`hogares/${casaId}/invitaciones/${c}`] = null; });
    try {
      await fb.db.ref().update({ ...updates, [`hogares/${casaId}/info`]: null });
    } catch (e) {
      await fb.db.ref().update(updates); // sin ser admin no se puede borrar el nombre: se borra lo demás
    }
    await houseRef(casaId, `miembros/${currentUser.uid}`).remove();
  }

  // Sale de una casa en la nube según el plan. Lanza un error si algo falla.
  async function leaveHouseCloud(casaId, plan) {
    if (plan.isLast) {
      await deleteHouseCompletely(casaId);
    } else {
      if (plan.heir) await houseRef(casaId, `miembros/${plan.heir.uid}/rol`).set('admin');
      await houseRef(casaId, `miembros/${currentUser.uid}`).remove();
    }
    await myHousesRef(casaId).remove();
  }

  async function confirmAndLeaveHouse() {
    let plan;
    try { plan = await getLeavePlan(cfg.casaId); }
    catch (e) { toast('⚠️ No se pudo comprobar la casa. ¿Hay internet?'); return; }
    const nombre = cfg.casaNombre || 'la casa';
    const msg = plan.isLast
      ? `Eres la última persona de "${nombre}". Si sales, se borrarán para siempre todos sus datos (calendario, compra, recetas...). ¿Salir y borrar la casa?`
      : `¿Salir de "${nombre}"? Dejarás de ver sus datos en este móvil. Para volver necesitarás una invitación nueva.` +
        (plan.heir ? `\n\n${plan.heir.nombre} pasará a ser admin de la casa.` : '');
    if (!confirm(msg)) return;
    closeModal();
    await leaveHouse(plan);
  }

  async function leaveHouse(plan) {
    const casaId = cfg.casaId;
    const nombre = cfg.casaNombre;
    stopCloud();
    try {
      await leaveHouseCloud(casaId, plan || await getLeavePlan(casaId));
    } catch (err) {
      console.warn('No se pudo salir de la casa', err);
      toast('⚠️ No se pudo salir de la casa. ¿Hay internet?');
      connectCloud(false);
      return;
    }
    cfg.casaId = '';
    cfg.casaNombre = '';
    saveCfg();
    data = emptyData();
    saveLocal();
    renderAll();
    toast(`Has salido de "${nombre}"`);
    startHouses();
  }

  // Si la nube deja de dar acceso (p. ej. te han quitado de la casa).
  function onHouseAccessLost() {
    const casaId = cfg.casaId;
    if (!casaId || !currentUser) return;
    stopCloud();
    myHousesRef(casaId).remove().catch(() => {});
    toast(`Ya no tienes acceso a "${cfg.casaNombre || 'la casa'}"`, 4000);
    cfg.casaId = '';
    cfg.casaNombre = '';
    saveCfg();
    data = emptyData();
    saveLocal();
    renderAll();
    startHouses();
  }

  function openHouseChooser(skipHistory = false) {
    const canUpload = hasMeaningfulLocalData();
    openModal(`
      <div class="modal-head">
        <h2>🏠 Tu casa</h2>
        <button class="close-x" data-close-modal>✕</button>
      </div>
      <p class="settings-hint" style="margin-top:0;">Todo lo que guardes en una casa lo ven solo sus miembros.</p>
      <form id="houseCreateForm">
        <h3 style="margin:10px 0 6px; font-size:0.95rem;">Crear una casa nueva</h3>
        <input type="text" id="houseName" maxlength="60" required placeholder="Ej. Casa García" />
        ${canUpload ? `
          <label class="switch-row" style="margin-top:10px; font-weight:600;">
            <span style="font-size:0.85rem;">Subir lo que ya hay en este móvil (recetas, calendario, compra...)</span>
            <input type="checkbox" id="houseUpload" checked />
          </label>` : ''}
        <button type="submit" class="btn btn-primary btn-block" style="margin-top:10px;">Crear casa</button>
      </form>
      <div class="settings-section">
        <h3>Unirme a una casa</h3>
        <p class="settings-hint" style="margin-top:0;">Abre el enlace de invitación que te han mandado, o pégalo aquí:</p>
        <form id="houseJoinForm" class="row-gap" style="margin-top:6px;">
          <input type="text" id="houseInviteText" placeholder="Pega aquí el enlace" required />
          <button type="submit" class="btn btn-soft btn-sm" style="white-space:nowrap;">Unirme</button>
        </form>
      </div>
    `, { skipHistory, onRestore: () => openHouseChooser(true) });

    document.getElementById('houseCreateForm').onsubmit = async (e) => {
      e.preventDefault();
      const nombre = document.getElementById('houseName').value.trim().slice(0, 60);
      if (!nombre) return;
      const upload = Boolean(document.getElementById('houseUpload')?.checked);
      e.submitter && (e.submitter.disabled = true);
      if (await createHouse(nombre, upload)) closeModal();
      else if (e.submitter) e.submitter.disabled = false;
    };
    document.getElementById('houseJoinForm').onsubmit = async (e) => {
      e.preventDefault();
      const inv = parseInviteFromText(document.getElementById('houseInviteText').value);
      if (!inv) { toast('Ese enlace no parece una invitación de Nuestra Cocina'); return; }
      closeModal();
      await joinHouse(inv);
    };
  }

  // ---------------- AVISOS CON LA APP CERRADA (FCM + CLOUDFLARE) ----------------
  const messaging = (() => {
    try {
      if (!fb || !firebase.messaging || !firebase.messaging.isSupported()) return null;
      return firebase.messaging(fb.app);
    } catch (e) { return null; }
  })();

  function isPushAvailable() {
    return Boolean(messaging && window.NC_VAPID_KEY && window.NC_AVISOS_URL && 'serviceWorker' in navigator);
  }

  async function tokenKey(token) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
    return Array.from(new Uint8Array(buf)).slice(0, 16).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  // Guarda en la nube el "token" de este móvil para que el programa de avisos sepa a dónde mandar.
  async function registerPushToken() {
    if (!isPushAvailable() || !currentUser) return false;
    const reg = await navigator.serviceWorker.ready;
    const token = await messaging.getToken({ vapidKey: window.NC_VAPID_KEY, serviceWorkerRegistration: reg });
    if (!token) return false;
    const key = await tokenKey(token);
    if (cfg.pushKey && cfg.pushKey !== key) {
      fb.db.ref(`usuarios/${currentUser.uid}/tokens/${cfg.pushKey}`).remove().catch(() => {});
    }
    await fb.db.ref(`usuarios/${currentUser.uid}/tokens/${key}`).set({
      token,
      actualizado: firebase.database.ServerValue.TIMESTAMP,
      dispositivo: navigator.userAgent.slice(0, 120)
    });
    cfg.pushKey = key;
    cfg.pushOn = true;
    saveCfg();
    return true;
  }

  async function enablePush() {
    if (!isPushAvailable()) { toast('Los avisos no están disponibles en este navegador'); return false; }
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') {
      toast('Sin permiso de avisos. Actívalo en los ajustes del móvil.', 4000);
      return false;
    }
    try {
      await registerPushToken();
      toast('🔔 Avisos activados en este móvil');
      return true;
    } catch (e) {
      console.warn('No se pudieron activar los avisos', e);
      toast('⚠️ No se pudieron activar los avisos. ¿Hay internet?');
      return false;
    }
  }

  async function disablePush() {
    const key = cfg.pushKey;
    cfg.pushOn = false;
    cfg.pushKey = '';
    saveCfg();
    if (currentUser && key) await fb.db.ref(`usuarios/${currentUser.uid}/tokens/${key}`).remove().catch(() => {});
    if (messaging) await messaging.deleteToken().catch(() => {});
  }

  // Al entrar: si este móvil tenía los avisos activados, se renueva su token (caducan con el tiempo).
  function refreshPushOnSignIn() {
    if (cfg.pushOn && typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      registerPushToken().catch(() => {});
    }
  }

  // Pide al programa de avisos que avise al resto de la casa.
  async function notifyFamily(id, notif) {
    if (!isCloudEnabled() || !window.NC_AVISOS_URL) return;
    try {
      const parts = formatNotifParts(notif, { neutral: true });
      const idToken = await currentUser.getIdToken();
      await fetch(`${window.NC_AVISOS_URL.replace(/\/+$/, '')}/avisar`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${idToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ casa: cfg.casaId, id, body: `${parts.icon} ${parts.text}`, url: targetUrl(notifTarget(notif)) })
      });
    } catch (e) {
      console.warn('No se pudo avisar a la familia', e);
    }
  }

  // ---------------- RECORDATORIOS DE TAREAS A SU HORA ----------------
  // Cada tarea con hora se apunta en recordatorios/{minuto UTC AAAAMMDDHHmm}/{casa}_{tarea}.
  // El programa de Cloudflare mira cada minuto qué toca y avisa a todos los móviles de la casa.
  function utcMinuteKey(dateKey, time) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey || '') || !/^\d{2}:\d{2}$/.test(time || '')) return '';
    const [y, mo, d] = dateKey.split('-').map(Number);
    const [h, mi] = time.split(':').map(Number);
    const dt = new Date(y, mo - 1, d, h, mi, 0, 0); // hora local del móvil
    const p = (n) => String(n).padStart(2, '0');
    return `${dt.getUTCFullYear()}${p(dt.getUTCMonth() + 1)}${p(dt.getUTCDate())}${p(dt.getUTCHours())}${p(dt.getUTCMinutes())}`;
  }
  function nowMinuteKey() {
    const dt = new Date();
    const p = (n) => String(n).padStart(2, '0');
    return `${dt.getUTCFullYear()}${p(dt.getUTCMonth() + 1)}${p(dt.getUTCDate())}${p(dt.getUTCHours())}${p(dt.getUTCMinutes())}`;
  }

  function reminderRef(minuteKey, taskId) {
    return fb.db.ref(`recordatorios/${minuteKey}/${cfg.casaId}_${taskId}`);
  }

  // Pone, mueve o quita el recordatorio de una tarea según su hora y estado.
  // opts.skipTaskWrite: no guarda la tarea en la nube (quien llama la guarda entera justo después).
  function syncTaskReminder(dateKey, taskId, task, opts = {}) {
    if (!isCloudEnabled() || !task) return;
    const wanted = (task.time && task.avisar !== false && !task.done) ? utcMinuteKey(dateKey, task.time) : '';
    const desired = wanted && wanted >= nowMinuteKey() ? wanted : '';
    const current = task.recordatorio || '';
    if (current === desired && (!desired || task.recordatorioFecha === dateKey)) return;
    if (current) reminderRef(current, taskId).remove().catch(() => {});
    if (desired) {
      reminderRef(desired, taskId).set({ casa: cfg.casaId, fecha: dateKey, tarea: taskId }).catch(err => console.warn('Recordatorio no guardado', err));
    }
    task.recordatorio = desired || null;
    task.recordatorioFecha = desired ? dateKey : null;
    saveLocal();
    if (opts.skipTaskWrite) return;
    cloudWrite(`calendar/${dateKey}/tareas/${taskId}`, 'PATCH', { recordatorio: task.recordatorio, recordatorioFecha: task.recordatorioFecha });
  }

  function removeTaskReminder(taskId, task) {
    if (!isCloudEnabled() || !task || !task.recordatorio) return;
    reminderRef(task.recordatorio, taskId).remove().catch(() => {});
  }

  function initData() {
    const params = new URLSearchParams(location.search);
    const savedCfg = localStorage.getItem(CFG_KEY);
    if (savedCfg) { try { cfg = Object.assign(cfg, JSON.parse(savedCfg)); } catch (e) {} }
    // Enlace de invitación: ?unirse=<casa>.<código>. Se guarda hasta haber iniciado sesión.
    const invite = parseInviteParam(params.get('unirse'));
    if (invite) {
      cfg.pendingInvite = invite;
      cfg.localOnly = false;
      saveCfg();
      history.replaceState({}, '', location.pathname);
    } else if (params.get('casa') || params.get('db')) {
      history.replaceState({}, '', location.pathname);
    }
    // Abierta desde un aviso: ?dia=AAAA-MM-DD, ?receta=<id> o ?ir=inventario
    startTarget = targetFromParams(params);
    if (startTarget) history.replaceState({}, '', location.pathname);
    if (cfg.pendingInvite) {
      document.getElementById('welcomeSub').textContent = '🏠 Te han invitado a una casa. Entra con tu cuenta de Google para unirte.';
    }

    const saved = localStorage.getItem(LOCAL_KEY);
    if (saved) {
      try { data = JSON.parse(saved); } catch (e) {}
    } else {
      const r1 = uid(), r2 = uid();
      data.recipes[r1] = {
        title: 'Lentejas de la abuela',
        tags: ['Plato principal', 'Plato de cuchara / Guiso', 'Legumbres', 'Tradicional / De la abuela', 'Mediterránea / Española', 'De táper / Para llevar'],
        time: '45 min',
        image: '',
        ingredients: [
          { qty: '300', unit: 'g', name: 'lentejas pardinas' },
          { qty: '1', unit: 'ud', name: 'zanahoria' },
          { qty: '1', unit: 'ud', name: 'patata' },
          { qty: '1', unit: 'ud', name: 'cebolla' },
          { qty: '1', unit: 'cucharadita', name: 'pimentón' }
        ],
        steps: '1. Sofríe la cebolla y zanahoria.\n2. Añade pimentón, lentejas y patata.\n3. Cubre con agua y cuece 40 minutos.',
        author: 'Casa'
      };
      data.recipes[r2] = {
        title: 'Tostadas de aguacate y huevo',
        tags: ['Bocadillo / Sándwich / Tosta', 'Mediterránea / Española'],
        time: '10 min',
        image: '',
        ingredients: [
          { qty: '2', unit: 'rebanada', name: 'pan' },
          { qty: '1/2', unit: 'ud', name: 'aguacate' },
          { qty: '2', unit: 'ud', name: 'huevos' },
          { qty: '', unit: 'al gusto', name: 'sal y pimienta' }
        ],
        steps: '1. Tuesta el pan.\n2. Unta el aguacate machacado.\n3. Pon encima el huevo a la plancha.',
        author: 'Casa'
      };
      const todayKey = toDateKey(new Date());
      data.calendar[todayKey] = {
        desayuno: { [uid()]: { title: 'Tostadas de aguacate y huevo', recipeId: r2, author: 'Casa' } },
        comida: { [uid()]: { title: 'Lentejas de la abuela', recipeId: r1, author: 'Casa' } },
        tareas: { [uid()]: { text: 'Poner garbanzos en remojo para mañana', time: '21:30', done: false, author: 'Casa' } }
      };
      data.shopping[uid()] = { text: 'Leche entera', qty: '6 bricks', cat: '🥛 Lácteos y Nevera', done: false, author: 'Casa' };
      data.shopping[uid()] = { text: 'Tomates maduros', qty: '1 kg', cat: '🥦 Fruta y Verdura', done: false, author: 'Casa' };
      data.inventory.cooked[uid()] = { title: 'Crema de calabacín', portions: 2, location: 'Nevera', date: todayKey, recipeId: '', author: 'Casa' };
      data.inventory.pantry[uid()] = { name: 'Huevos', author: 'Casa' };
      data.inventory.pantry[uid()] = { name: 'Patata', author: 'Casa' };
      data.inventory.pantry[uid()] = { name: 'Lentejas', author: 'Casa' };
      saveLocal();
    }
    ensureStructure();
  }

  // ---------------- NAVEGACIÓN ----------------
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      navigateState({ activeTab: btn.dataset.tab });
    });
  });

  // ---------------- SWIPE EN CALENDARIO (DÍA / SEMANA / MES CON FLECHA REVELADA) ----------------
  function shiftSelectedDay(delta) {
    const d = parseDateKey(state.selectedDate);
    d.setDate(d.getDate() + delta);
    state.selectedDate = toDateKey(d);
    syncOffsetsToSelected();
    renderCalendar();
  }

  function shiftWeek(delta, scrollToEnd = false) {
    state.weekOffset += delta;
    state.selectedDate = toDateKey(getMonday(new Date(), state.weekOffset));
    syncOffsetsToSelected();
    renderCalendar();
    const wg = document.getElementById('weekGrid');
    if (wg) {
      const target = scrollToEnd ? wg.scrollWidth : 0;
      wg.scrollLeft = target;
      requestAnimationFrame(() => { wg.scrollLeft = target; });
    }
  }

  function shiftMonth(delta) {
    state.monthOffset += delta;
    const today = new Date();
    const d = new Date(today.getFullYear(), today.getMonth() + state.monthOffset, 1);
    state.selectedDate = toDateKey(d);
    syncOffsetsToSelected();
    renderCalendar();
  }

  function setupCalendarSwipe() {
    const dayWrap = document.getElementById('dayViewWrap');
    const weekWrap = document.getElementById('weekViewWrap');
    const monthWrap = document.getElementById('monthViewWrap');
    const weekGrid = document.getElementById('weekGrid');

    function attachSwipeStage(stageEl, onJump, isWeekStage = false) {
      const contentEl = stageEl.querySelector('.cal-swipe-content');
      const leftArrow = stageEl.querySelector('.cal-swipe-arrow-box.left');
      const rightArrow = stageEl.querySelector('.cal-swipe-arrow-box.right');

      let startX = 0, startY = 0, dx = 0;
      let axis = null;
      let mode = null; // 'touch' | 'mouse'
      let activeId = null;
      let startedInWeekGrid = false;
      let startScrollLeft = 0;
      let maxScrollLeft = 0;
      let stageRect = null;
      let wasReady = false;

      const hideArrows = () => {
        stageEl.classList.remove('swiping');
        leftArrow.classList.remove('visible', 'ready');
        rightArrow.classList.remove('visible', 'ready');
        leftArrow.style.opacity = '';
        rightArrow.style.opacity = '';
        leftArrow.style.transform = '';
        rightArrow.style.transform = '';
      };

      const updateArrows = (curDx, threshold) => {
        const offset = Math.sign(curDx) * Math.min(115, Math.abs(curDx) * 0.72);
        contentEl.style.transform = `translateX(${offset}px)`;

        const progress = Math.min(1, Math.abs(curDx) / threshold);
        const ready = Math.abs(curDx) >= threshold;

        if (ready && !wasReady && mode === 'touch' && navigator.vibrate) {
          try { navigator.vibrate(12); } catch (e) {}
        }
        wasReady = ready;

        const r = stageRect || stageEl.getBoundingClientRect();
        if (curDx > 0) {
          // Espacio en blanco a la izquierda -> mostrar flecha izquierda (anterior)
          rightArrow.classList.remove('visible', 'ready');
          leftArrow.classList.add('visible');
          leftArrow.classList.toggle('ready', ready);
          const arrowCenterOffset = Math.max(6, (Math.abs(offset) - 68) / 2);
          leftArrow.style.left = `${r.left + arrowCenterOffset}px`;
          leftArrow.style.right = 'auto';
          leftArrow.style.opacity = String(Math.min(1, 0.25 + progress * 0.85));
          leftArrow.style.transform = `translateY(-50%) scale(${0.76 + progress * 0.28})`;
        } else {
          // Espacio en blanco a la derecha -> mostrar flecha derecha (siguiente)
          leftArrow.classList.remove('visible', 'ready');
          rightArrow.classList.add('visible');
          rightArrow.classList.toggle('ready', ready);
          const arrowCenterOffset = Math.max(6, (Math.abs(offset) - 68) / 2);
          rightArrow.style.left = 'auto';
          rightArrow.style.right = `${window.innerWidth - r.right + arrowCenterOffset}px`;
          rightArrow.style.opacity = String(Math.min(1, 0.25 + progress * 0.85));
          rightArrow.style.transform = `translateY(-50%) scale(${0.76 + progress * 0.28})`;
        }
      };

      const startGesture = (clientX, clientY, target, gestureMode, gestureId) => {
        if (target.closest('.drag-handle, input, select, textarea, button')) return false;
        startX = clientX;
        startY = clientY;
        dx = 0;
        axis = null;
        wasReady = false;
        mode = gestureMode;
        activeId = gestureId;
        stageRect = stageEl.getBoundingClientRect();
        startedInWeekGrid = isWeekStage && Boolean(target.closest('#weekGrid'));
        if (startedInWeekGrid && weekGrid) {
          startScrollLeft = weekGrid.scrollLeft;
          maxScrollLeft = Math.max(0, weekGrid.scrollWidth - weekGrid.clientWidth);
        } else {
          startScrollLeft = 0;
          maxScrollLeft = 0;
        }
        contentEl.style.transition = 'none';
        return true;
      };

      const moveGesture = (clientX, clientY, ev) => {
        const curDx = clientX - startX;
        const curDy = clientY - startY;

        if (axis === null) {
          if (Math.abs(curDy) > 7 && Math.abs(curDy) >= Math.abs(curDx)) {
            axis = 'y';
            activeId = null;
            return;
          }
          if (Math.abs(curDx) > 6 && Math.abs(curDx) > Math.abs(curDy) * 1.1) {
            if (startedInWeekGrid && maxScrollLeft > 4) {
              // En Semana: solo capturamos swipe si estamos en Lunes tirando a la derecha
              // o en Domingo tirando a la izquierda. El resto lo dejamos al scroll nativo.
              const atMondayPullPrev = startScrollLeft <= 24 && curDx > 0;
              const atSundayPullNext = startScrollLeft >= maxScrollLeft - 24 && curDx < 0;
              if (!atMondayPullPrev && !atSundayPullNext) {
                axis = 'scroll';
                activeId = null;
                return;
              }
              if (atMondayPullPrev) weekGrid.scrollLeft = 0;
              if (atSundayPullNext) weekGrid.scrollLeft = maxScrollLeft;
            }
            axis = 'x';
            stageEl.classList.add('swiping');
          } else {
            return;
          }
        }

        if (axis === 'x') {
          if (ev && ev.cancelable) ev.preventDefault();
          dx = curDx;
          const threshold = Math.min(82, Math.max(54, stageEl.offsetWidth * 0.21));
          updateArrows(dx, threshold);
        }
      };

      const endGesture = () => {
        activeId = null;
        if (axis !== 'x') {
          axis = null;
          hideArrows();
          return;
        }
        axis = null;

        const threshold = Math.min(82, Math.max(54, stageEl.offsetWidth * 0.21));
        if (Math.abs(dx) >= threshold) {
          suppressNextClickUntil = Date.now() + 260;
          const dir = dx > 0 ? -1 : 1; // dx > 0 (tirar dcha) = anterior, dx < 0 (tirar izq) = siguiente
          hideArrows();
          contentEl.style.transition = 'transform 0.13s ease, opacity 0.13s ease';
          contentEl.style.transform = `translateX(${dx > 0 ? 70 : -70}px)`;
          contentEl.style.opacity = '0.55';

          setTimeout(() => {
            onJump(dir, startedInWeekGrid);
            contentEl.style.transition = 'none';
            contentEl.style.transform = `translateX(${dx > 0 ? -36 : 36}px)`;
            contentEl.style.opacity = '0.75';
            requestAnimationFrame(() => {
              contentEl.style.transition = 'transform 0.18s ease, opacity 0.18s ease';
              contentEl.style.transform = 'translateX(0)';
              contentEl.style.opacity = '1';
              setTimeout(() => {
                if (axis === null) {
                  contentEl.style.transition = '';
                  contentEl.style.transform = '';
                  contentEl.style.opacity = '';
                }
              }, 190);
            });
          }, 115);
        } else {
          hideArrows();
          contentEl.style.transition = 'transform 0.2s cubic-bezier(0.2, 0.8, 0.2, 1)';
          contentEl.style.transform = 'translateX(0)';
          setTimeout(() => {
            if (axis === null) {
              contentEl.style.transition = '';
              contentEl.style.transform = '';
            }
          }, 210);
        }
      };

      // Eventos táctiles nativos (evitan cancelaciones de Chrome Android en week-grid)
      stageEl.addEventListener('touchstart', (e) => {
        if (e.touches.length !== 1) return;
        const t = e.touches[0];
        startGesture(t.clientX, t.clientY, e.target, 'touch', t.identifier);
      }, { passive: true });

      stageEl.addEventListener('touchmove', (e) => {
        if (mode !== 'touch' || activeId === null) return;
        const t = Array.from(e.touches).find(x => x.identifier === activeId) || e.touches[0];
        if (!t) return;
        moveGesture(t.clientX, t.clientY, e);
      }, { passive: false });

      stageEl.addEventListener('touchend', () => {
        if (mode !== 'touch') return;
        endGesture();
      });

      stageEl.addEventListener('touchcancel', () => {
        if (mode !== 'touch') return;
        axis = null;
        activeId = null;
        hideArrows();
        contentEl.style.transition = 'transform 0.18s ease';
        contentEl.style.transform = 'translateX(0)';
      });

      // Soporte ratón (escritorio)
      stageEl.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'mouse' || e.button !== 0) return;
        startGesture(e.clientX, e.clientY, e.target, 'mouse', e.pointerId);
      });
      stageEl.addEventListener('pointermove', (e) => {
        if (mode !== 'mouse' || activeId !== e.pointerId) return;
        moveGesture(e.clientX, e.clientY, e);
      });
      stageEl.addEventListener('pointerup', (e) => {
        if (mode !== 'mouse' || activeId !== e.pointerId) return;
        endGesture();
      });
      stageEl.addEventListener('pointercancel', () => {
        if (mode !== 'mouse') return;
        axis = null;
        activeId = null;
        hideArrows();
        contentEl.style.transform = '';
      });
    }

    attachSwipeStage(dayWrap, (dir) => shiftSelectedDay(dir * 7), false);
    attachSwipeStage(weekWrap, (dir, fromGrid) => shiftWeek(dir, fromGrid && dir < 0), true);
    attachSwipeStage(monthWrap, (dir) => shiftMonth(dir), false);
  }

  // ---------------- MOVER COMIDAS Y TAREAS ----------------
  // Mueve una comida o tarea a otro día o comida del día. Se guarda en la nube de una sola vez
  // (o se mueve del todo o no se mueve) y, si es una tarea con hora, con su recordatorio nuevo.
  // Devuelve false si no hay nada que mover.
  function moveCalendarEntry(fromDate, fromSlot, id, toDate, toSlot) {
    const entry = data.calendar[fromDate]?.[fromSlot]?.[id];
    if (!entry || (toDate === fromDate && toSlot === fromSlot)) return false;
    const isTask = fromSlot === 'tareas';

    data.calendar[toDate] = data.calendar[toDate] || {};
    data.calendar[toDate][toSlot] = data.calendar[toDate][toSlot] || {};
    data.calendar[toDate][toSlot][id] = entry;
    delete data.calendar[fromDate][fromSlot][id];

    // El recordatorio se prepara antes para que viaje dentro del mismo guardado.
    if (isTask) syncTaskReminder(toDate, id, entry, { skipTaskWrite: true });
    saveLocal();
    cloudWrite('', 'PATCH', {
      [`calendar/${fromDate}/${fromSlot}/${id}`]: null,
      [`calendar/${toDate}/${toSlot}/${id}`]: entry
    });

    if (isTask) {
      emitNotification({
        kind: 'task_moved', title: entry.text, fromDate, toDate, slot: toSlot,
        targetAuthor: entry.author || '', targetClientId: entry.authorClientId || ''
      });
    } else if (isOtherUsersEntry(entry)) {
      emitNotification({
        kind: 'meal_moved', title: entry.title, fromDate, toDate, fromSlot, slot: toSlot,
        targetAuthor: entry.author || '', targetClientId: entry.authorClientId || ''
      });
    }
    return true;
  }

  // «vie 18 · Comida»
  function moveLabel(dateKey, slotKey) {
    const dayLbl = new Intl.DateTimeFormat('es-ES', { weekday: 'short', day: 'numeric' }).format(parseDateKey(dateKey));
    return `${dayLbl} · ${SLOTS.find(s => s.key === slotKey)?.label || ''}`;
  }

  // ---------------- DRAG & DROP ----------------
  function attachDragHandlers(containerEl, scrollHostEl = null) {
    containerEl.querySelectorAll('.drag-handle').forEach(handle => {
      handle.addEventListener('pointerdown', (e) => {
        const fromDate = handle.dataset.dragDate;
        const fromSlot = handle.dataset.dragSlot;
        const id = handle.dataset.dragId;
        const entry = data.calendar[fromDate]?.[fromSlot]?.[id];
        if (!entry) return;

        const isMouse = e.pointerType === 'mouse';
        if (isMouse) e.preventDefault();

        const startX = e.clientX;
        const startY = e.clientY;
        const isTask = fromSlot === 'tareas';
        const rowEl = handle.closest('.entry-item');

        let isDragging = false;
        let holdTimer = null;
        let ghost = null;
        let lastTarget = null;
        let lastClientX = startX;
        let lastClientY = startY;

        const beginDrag = () => {
          if (isDragging) return;
          isDragging = true;
          handle.classList.add('holding');
          if (rowEl) rowEl.classList.add('drag-armed');
          if (!isMouse && navigator.vibrate) {
            try { navigator.vibrate(20); } catch (err) {}
          }

          ghost = document.createElement('div');
          ghost.className = 'drag-ghost';
          ghost.textContent = entry.title || entry.text;
          ghost.style.left = lastClientX + 'px';
          ghost.style.top = lastClientY + 'px';
          document.body.appendChild(ghost);
        };

        if (!isMouse) {
          holdTimer = setTimeout(beginDrag, 260);
        }

        const updateHover = (cx, cy) => {
          if (ghost) {
            ghost.style.left = cx + 'px';
            ghost.style.top = cy + 'px';
          }

          if (cy < 80) window.scrollBy(0, -10);
          else if (cy > window.innerHeight - 80) window.scrollBy(0, 10);

          if (scrollHostEl) {
            const rect = scrollHostEl.getBoundingClientRect();
            if (cx < rect.left + 26) scrollHostEl.scrollLeft -= 10;
            else if (cx > rect.right - 26) scrollHostEl.scrollLeft += 10;
          }

          const elUnder = document.elementFromPoint(cx, cy);
          const candidate = elUnder?.closest('[data-drop-date]');
          let validTarget = null;
          if (candidate) {
            const tSlot = candidate.dataset.dropSlot || fromSlot;
            if ((tSlot === 'tareas') === isTask) validTarget = candidate;
          }

          if (lastTarget && lastTarget !== validTarget) lastTarget.classList.remove('drop-hover');
          if (validTarget) validTarget.classList.add('drop-hover');
          lastTarget = validTarget;
        };

        const cleanup = () => {
          if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
          handle.classList.remove('holding');
          if (rowEl) rowEl.classList.remove('drag-armed');
          if (ghost) { ghost.remove(); ghost = null; }
          if (lastTarget) { lastTarget.classList.remove('drop-hover'); lastTarget = null; }
          window.removeEventListener('pointermove', onPointerMove);
          window.removeEventListener('pointerup', onPointerUp);
          window.removeEventListener('pointercancel', cleanup);
          window.removeEventListener('touchmove', onTouchMoveBlock);
          window.removeEventListener('touchcancel', cleanup);
        };

        const onTouchMoveBlock = (tev) => {
          if (isDragging && tev.cancelable) {
            tev.preventDefault();
          }
        };

        const onPointerMove = (ev) => {
          lastClientX = ev.clientX;
          lastClientY = ev.clientY;
          const dist = Math.hypot(ev.clientX - startX, ev.clientY - startY);

          if (!isDragging) {
            if (isMouse) {
              if (dist > 4) beginDrag();
              else return;
            } else {
              if (dist > 8) cleanup();
              return;
            }
          }

          updateHover(ev.clientX, ev.clientY);
        };

        const onPointerUp = (ev) => {
          const wasDragging = isDragging;
          const cx = ev.clientX;
          const cy = ev.clientY;
          cleanup();
          if (!wasDragging) return;

          const elUnder = document.elementFromPoint(cx, cy);
          const target = elUnder?.closest('[data-drop-date]');
          if (!target) return;

          const toDate = target.dataset.dropDate;
          const toSlot = target.dataset.dropSlot || fromSlot;
          if ((toSlot === 'tareas') !== isTask) return;
          if (!moveCalendarEntry(fromDate, fromSlot, id, toDate, toSlot)) return;
          renderCalendar();
          toast(`Movido a ${moveLabel(toDate, toSlot)}`);
        };

        window.addEventListener('touchmove', onTouchMoveBlock, { passive: false });
        window.addEventListener('touchcancel', cleanup);
        window.addEventListener('pointermove', onPointerMove, { passive: true });
        window.addEventListener('pointerup', onPointerUp);
        window.addEventListener('pointercancel', cleanup);
      });
    });
  }

  // ---------------- RENDER CALENDARIO ----------------
  function buildEntryRow(dateKey, slotKey, id, item, compact = false) {
    const row = document.createElement('div');
    row.className = 'entry-item' + (compact ? ' compact' : '');

    if (slotKey === 'tareas') {
      row.innerHTML = `
        <span class="drag-handle" title="Mantén pulsado para mover" data-drag-date="${esc(dateKey)}" data-drag-slot="tareas" data-drag-id="${esc(id)}">⋮⋮</span>
        <input type="checkbox" class="check-box" ${item.done ? 'checked' : ''} />
        <div class="entry-main">
          <div class="entry-title entry-editable ${item.done ? 'done' : ''}">${esc(item.text)}</div>
          <div class="entry-meta">${item.time ? '🕒 ' + esc(item.time) + ' · ' : ''}${item.serie ? '🔁 · ' : ''}por ${esc(item.author || 'Casa')}</div>
        </div>
        ${compact ? '' : '<button class="btn btn-ghost btn-xs" title="Editar" aria-label="Editar">✏️</button>'}
        <button class="btn btn-ghost btn-xs" title="Eliminar" aria-label="Eliminar">✕</button>
      `;
      row.querySelector('.entry-title').onclick = () => openEditEntryModal(dateKey, slotKey, id);
      row.querySelector('input').onchange = (e) => {
        item.done = e.target.checked;
        saveLocal();
        cloudWrite(`calendar/${dateKey}/tareas/${id}`, 'PATCH', { done: item.done });
        syncTaskReminder(dateKey, id, item);
        renderCalendar();
      };
    } else {
      const hasRecipe = item.recipeId && data.recipes[item.recipeId];
      row.innerHTML = `
        <span class="drag-handle" title="Mantén pulsado para mover" data-drag-date="${esc(dateKey)}" data-drag-slot="${esc(slotKey)}" data-drag-id="${esc(id)}">⋮⋮</span>
        <div class="entry-main">
          <div class="entry-title ${hasRecipe ? 'entry-link' : 'entry-editable'}">${hasRecipe ? '📖 ' : ''}${esc(item.title)}</div>
          ${compact ? '' : `<div class="entry-meta">por ${esc(item.author || 'Casa')}${item.comensales ? ` · 👥 ${esc(item.comensales)}` : ''}</div>`}
        </div>
        ${compact ? '' : '<button class="btn btn-ghost btn-xs" title="Editar" aria-label="Editar">✏️</button>'}
        <button class="btn btn-ghost btn-xs" title="Eliminar" aria-label="Eliminar">✕</button>
      `;
      // Con receta: abre la receta. Sin receta: se edita.
      row.querySelector('.entry-title').onclick = hasRecipe
        ? () => openRecipeDetail(item.recipeId)
        : () => openEditEntryModal(dateKey, slotKey, id);
    }

    const editBtn = row.querySelector('button[title="Editar"]');
    if (editBtn) editBtn.onclick = () => openEditEntryModal(dateKey, slotKey, id);

    row.querySelector('button[title="Eliminar"]').onclick = () => {
      const later = slotKey === 'tareas' && item.serie ? findSerie(item.serie, dateKey) : [];
      if (later.length > 1) openDeleteSerieModal(dateKey, id, later);
      else deleteCalendarEntries([{ dateKey, slotKey, id }]);
    };
    return row;
  }

  // ---------------- TAREAS QUE SE REPITEN ----------------
  // Cada repetición es una tarea normal con el mismo «serie», así se puede tachar o mover una sola.
  const REPEAT_OPTIONS = { no: 'No se repite', dia: 'Cada día', semana: 'Cada semana', '2semanas': 'Cada 2 semanas', mes: 'Cada mes' };
  const MAX_REPEATS = 100;

  function addMonthsKey(dateKey, months) {
    const d = parseDateKey(dateKey);
    const day = d.getDate();
    d.setDate(1);
    d.setMonth(d.getMonth() + months);
    d.setDate(Math.min(day, new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()));
    return toDateKey(d);
  }

  function repeatDates(startKey, repeat, untilKey) {
    const until = untilKey && untilKey >= startKey ? untilKey : addMonthsKey(startKey, 3);
    const out = [];
    const start = parseDateKey(startKey);
    for (let i = 0; out.length < MAX_REPEATS; i++) {
      let d;
      if (repeat === 'mes') {
        d = new Date(start.getFullYear(), start.getMonth() + i, start.getDate());
        if (d.getDate() !== start.getDate()) { if (i > MAX_REPEATS * 2) break; continue; } // 31 en meses de 30: se salta
      } else {
        const step = repeat === 'dia' ? 1 : repeat === 'semana' ? 7 : 14;
        d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i * step);
      }
      const key = toDateKey(d);
      if (key > until) break;
      out.push(key);
    }
    return out;
  }

  // Esta tarea y las siguientes de la misma serie (por fecha).
  function findSerie(serie, fromKey) {
    const out = [];
    Object.keys(data.calendar).sort().forEach(day => {
      if (day < fromKey) return;
      Object.entries(data.calendar[day]?.tareas || {}).forEach(([id, item]) => {
        if (item && item.serie === serie) out.push({ dateKey: day, slotKey: 'tareas', id, item });
      });
    });
    return out;
  }

  // Para «Editar»: si se marca «aplicar también a las siguientes», todas; si no, solo esta.
  function getSerieTargets(dateKey, id, item) {
    const all = document.getElementById('editSerieAll');
    if (item.serie && all && all.checked) return findSerie(item.serie, dateKey);
    return [{ dateKey, id, item }];
  }

  function openDeleteSerieModal(dateKey, id, later, skipHistory = false) {
    const item = later.find(t => t.id === id)?.item;
    if (!item) return;
    openModal(`
      <div class="modal-head">
        <h2>🔁 Borrar tarea que se repite</h2>
        <button class="close-x" data-close-modal>✕</button>
      </div>
      <p style="margin-top:0;"><strong>${esc(item.text)}</strong> · ${esc(formatShortDateKey(dateKey))}</p>
      <div style="display:flex; flex-direction:column; gap:8px;">
        <button type="button" class="btn btn-ghost btn-block" id="btnDelOne">Solo esta</button>
        <button type="button" class="btn btn-danger btn-block" id="btnDelLater">Esta y las siguientes (${later.length})</button>
      </div>
    `, { skipHistory, onRestore: () => openDeleteSerieModal(dateKey, id, findSerie(item.serie, dateKey), true) });
    document.getElementById('btnDelOne').onclick = () => { closeModal(); deleteCalendarEntries([{ dateKey, slotKey: 'tareas', id }]); };
    document.getElementById('btnDelLater').onclick = () => { closeModal(); deleteCalendarEntries(later); };
  }

  // «Repetir semana»: copia las comidas (y si se quiere, las tareas) a la semana siguiente.
  function openCopyWeekModal(skipHistory = false) {
    const from = weekRange(state.weekOffset);
    const to = weekRange(state.weekOffset + 1);
    const fmt = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short' });
    const range = (days) => `${fmt.format(parseDateKey(days[0]))} – ${fmt.format(parseDateKey(days[6]))}`;
    let meals = 0, tasks = 0, targetBusy = 0;
    from.forEach(day => {
      ['desayuno', 'comida', 'cena'].forEach(s => { meals += Object.keys(data.calendar[day]?.[s] || {}).length; });
      tasks += Object.values(data.calendar[day]?.tareas || {}).filter(t => t && !t.serie).length;
    });
    to.forEach(day => SLOTS.forEach(s => { targetBusy += Object.keys(data.calendar[day]?.[s.key] || {}).length; }));

    openModal(`
      <div class="modal-head">
        <h2>📋 Repetir semana</h2>
        <button class="close-x" data-close-modal>✕</button>
      </div>
      <p style="margin-top:0;">Copiar <strong>${esc(range(from))}</strong> a la semana del <strong>${esc(range(to))}</strong>.</p>
      ${meals || tasks ? `
        <label class="switch-row" style="margin-top:0;">
          <span style="font-size:0.9rem;">🍽️ Comidas (${meals})</span>
          <input type="checkbox" id="cwMeals" ${meals ? 'checked' : 'disabled'} />
        </label>
        <label class="switch-row">
          <span style="font-size:0.9rem;">⏰ Tareas (${tasks})</span>
          <input type="checkbox" id="cwTasks" ${tasks ? '' : 'disabled'} />
        </label>
        ${targetBusy ? `<p class="settings-hint">La semana siguiente ya tiene ${targetBusy} ${targetBusy === 1 ? 'cosa' : 'cosas'}: no se borran, lo copiado se añade.</p>` : ''}
        <p class="settings-hint">Las tareas que ya se repiten solas no se copian.</p>
        <button type="button" class="btn btn-primary btn-block" id="btnCopyWeekGo" style="margin-top:12px;">Copiar a la semana siguiente</button>
      ` : '<div class="empty-msg">Esta semana está vacía: no hay nada que copiar.</div>'}
    `, { skipHistory, onRestore: () => openCopyWeekModal(true) });

    const go = document.getElementById('btnCopyWeekGo');
    if (!go) return;
    go.onclick = () => {
      const withMeals = document.getElementById('cwMeals').checked;
      const withTasks = document.getElementById('cwTasks').checked;
      const updates = {};
      const newTasks = [];
      from.forEach((day, i) => {
        const target = to[i];
        SLOTS.forEach(s => {
          const isTask = s.key === 'tareas';
          if ((isTask && !withTasks) || (!isTask && !withMeals)) return;
          Object.values(data.calendar[day]?.[s.key] || {}).forEach(item => {
            if (!item || (isTask && item.serie)) return;
            const id = uid();
            const copy = isTask
              ? { text: item.text, time: item.time || '', avisar: item.avisar !== false, done: false, author: cfg.userName || 'Yo', authorClientId: MY_CLIENT_ID }
              : { title: item.title, recipeId: item.recipeId || '', author: cfg.userName || 'Yo', authorClientId: MY_CLIENT_ID };
            data.calendar[target] = data.calendar[target] || {};
            data.calendar[target][s.key] = data.calendar[target][s.key] || {};
            data.calendar[target][s.key][id] = copy;
            updates[`calendar/${target}/${s.key}/${id}`] = copy;
            if (isTask) newTasks.push([target, id, copy]);
          });
        });
      });
      const n = Object.keys(updates).length;
      if (!n) { closeModal(); return; }
      saveLocal();
      cloudWrite('', 'PATCH', updates);
      newTasks.forEach(([day, id, t]) => syncTaskReminder(day, id, t));
      emitNotification({ kind: 'week_copied', title: range(to), date: to[0], slot: '', targetAuthor: '', targetClientId: '' });
      closeModal();
      shiftWeek(1);
      toast(`📋 ${n} ${n === 1 ? 'cosa copiada' : 'cosas copiadas'} a la semana siguiente`, 3500);
    };
  }

  // Borra comidas o tareas del calendario (con «Deshacer» y aviso a la familia si eran de otra persona).
  function deleteCalendarEntries(list) {
    const removed = [];
    list.forEach(({ dateKey, slotKey, id }) => {
      const item = data.calendar[dateKey]?.[slotKey]?.[id];
      if (!item) return;
      const snapshot = { ...item };
      delete data.calendar[dateKey][slotKey][id];
      cloudWrite(`calendar/${dateKey}/${slotKey}/${id}`, 'DELETE');
      if (slotKey === 'tareas') removeTaskReminder(id, snapshot);
      removed.push({ dateKey, slotKey, id, item: snapshot });
    });
    if (!removed.length) return;
    saveLocal();

    const first = removed[0];
    if (isOtherUsersEntry(first.item)) {
      emitNotification({
        kind: first.slotKey === 'tareas' ? 'task_deleted' : 'meal_deleted',
        title: first.slotKey === 'tareas' ? first.item.text : first.item.title,
        date: first.dateKey,
        slot: first.slotKey,
        targetAuthor: first.item.author || '',
        targetClientId: first.item.authorClientId || ''
      });
    }

    renderCalendar();
    const name = first.slotKey === 'tareas' ? first.item.text : first.item.title;
    showUndoPopup(removed.length === 1 ? `🗑️ "${name}" borrado` : `🗑️ ${removed.length} borrados`, undoCalendarDelete(removed));
  }

  // Editar una comida o tarea ya puesta en el calendario.
  function openEditEntryModal(dateKey, slotKey, id, skipHistory = false) {
    const item = data.calendar[dateKey]?.[slotKey]?.[id];
    if (!item) return;
    const isTask = slotKey === 'tareas';
    const slotInfo = SLOTS.find(s => s.key === slotKey);
    let recipeId = item.recipeId && data.recipes[item.recipeId] ? item.recipeId : '';

    openModal(`
      <div class="modal-head">
        <h2>✏️ Editar ${isTask ? 'tarea' : esc(slotInfo.label.toLowerCase())}</h2>
        <button class="close-x" data-close-modal>✕</button>
      </div>
      <p class="settings-hint" style="margin-top:0;">${esc(formatShortDateKey(dateKey))} · ${slotInfo.icon} ${esc(slotInfo.label)}</p>
      <form id="editEntryForm">
        ${isTask ? `
          <label>Tarea o recordatorio</label>
          <input type="text" id="editText" value="${esc(item.text)}" maxlength="300" required />
          <label>Hora (opcional)</label>
          <input type="time" id="editTime" value="${esc(item.time || '')}" />
          <label class="switch-row" id="editAvisarRow" style="margin-top:10px; ${item.time && isCloudEnabled() ? '' : 'display:none;'}">
            <span style="font-size:0.85rem;">🔔 Avisar a la familia a esa hora</span>
            <input type="checkbox" id="editAvisar" ${item.avisar === false ? '' : 'checked'} />
          </label>
          <div id="editSerieWrap"></div>
        ` : `
          <label>Plato</label>
          <input type="text" id="editTitle" value="${esc(item.title)}" maxlength="200" required />
          <div id="editLinkedWrap"></div>
          ${dinersFieldHtml('editDiners', item.comensales || '')}
        `}
        <div class="row-gap" style="align-items:flex-end;">
          <div style="flex:1;">
            <label>📅 Día</label>
            <input type="date" id="editDate" value="${esc(dateKey)}" required />
          </div>
          ${isTask ? '' : `
            <div style="flex:1;">
              <label>Comida del día</label>
              <select id="editSlot">
                ${SLOTS.filter(s => s.key !== 'tareas').map(s => `<option value="${s.key}" ${s.key === slotKey ? 'selected' : ''}>${s.icon} ${esc(s.label)}</option>`).join('')}
              </select>
            </div>`}
        </div>
        <div style="margin-top:16px;">
          <button type="submit" class="btn btn-primary btn-block">Guardar cambios</button>
        </div>
        ${isTask ? '' : `<button type="button" class="btn btn-soft btn-block" id="btnEditCooked" style="margin-top:8px;">🍳 Lo he cocinado (guardar en Platos hechos)</button>`}
      </form>
    `, { skipHistory, onRestore: () => openEditEntryModal(dateKey, slotKey, id, true) });

    if (isTask) {
      const timeEl = document.getElementById('editTime');
      const avisarRow = document.getElementById('editAvisarRow');
      timeEl.oninput = () => { avisarRow.style.display = (timeEl.value && isCloudEnabled()) ? 'flex' : 'none'; };
      const later = item.serie ? findSerie(item.serie, dateKey) : [];
      if (later.length > 1) {
        document.getElementById('editSerieWrap').innerHTML = `
          <label class="switch-row" style="margin-top:10px;">
            <span style="font-size:0.85rem;">🔁 Cambiar también las siguientes (${later.length - 1})</span>
            <input type="checkbox" id="editSerieAll" checked />
          </label>`;
      }
    } else {
      const linkedWrap = document.getElementById('editLinkedWrap');
      const renderLinked = () => {
        if (!recipeId) { linkedWrap.innerHTML = ''; return; }
        linkedWrap.innerHTML = `
          <div class="row-gap" style="margin-top:8px; flex-wrap:wrap;">
            <span class="cal-linked-pill">
              <span>📖 Vinculada a: ${esc(data.recipes[recipeId].title)}</span>
              <button type="button" id="btnEditUnlink" title="Desvincular receta" aria-label="Desvincular receta">✕</button>
            </span>
            <button type="button" class="btn btn-soft btn-xs" id="btnEditSeeRecipe">Ver receta</button>
          </div>`;
        document.getElementById('btnEditUnlink').onclick = () => { recipeId = ''; renderLinked(); };
        document.getElementById('btnEditSeeRecipe').onclick = () => openRecipeDetail(recipeId);
      };
      renderLinked();
      // «Lo he cocinado»: pasa el plato a «Platos hechos» (con su receta, para saber qué se gasta de «En casa»).
      document.getElementById('btnEditCooked').onclick = () => {
        const title = document.getElementById('editTitle').value.trim() || item.title;
        openAddCookedModal(title, recipeId);
      };
    }

    document.getElementById('editEntryForm').onsubmit = (e) => {
      e.preventDefault();
      let changes;
      if (isTask) {
        const text = document.getElementById('editText').value.trim();
        if (!text) return;
        changes = {
          text,
          time: document.getElementById('editTime').value,
          avisar: document.getElementById('editAvisar').checked
        };
      } else {
        const title = document.getElementById('editTitle').value.trim();
        if (!title) return;
        changes = { title, recipeId, comensales: readDiners('editDiners') };
      }
      const newDate = document.getElementById('editDate').value || dateKey;
      const newSlot = isTask ? slotKey : (document.getElementById('editSlot').value || slotKey);
      const targets = typeof getSerieTargets === 'function' && isTask ? getSerieTargets(dateKey, id, item) : [{ dateKey, id, item }];
      targets.forEach(t => {
        Object.assign(t.item, changes);
        cloudWrite(`calendar/${t.dateKey}/${slotKey}/${t.id}`, 'PATCH', changes);
        if (isTask) syncTaskReminder(t.dateKey, t.id, t.item);
      });
      saveLocal();
      if (isOtherUsersEntry(item)) {
        emitNotification({
          kind: isTask ? 'task_edited' : 'meal_edited',
          title: isTask ? changes.text : changes.title,
          date: dateKey,
          slot: slotKey,
          targetAuthor: item.author || '',
          targetClientId: item.authorClientId || ''
        });
      }
      // Cambio de día o de comida: solo esta (en una serie, las demás se quedan en su día).
      const moved = moveCalendarEntry(dateKey, slotKey, id, newDate, newSlot);
      closeModal();
      if (moved) {
        state.selectedDate = newDate;
        syncOffsetsToSelected();
      }
      renderCalendar();
      const saved = targets.length > 1 ? `Cambios guardados en ${targets.length} tareas` : 'Cambios guardados';
      toast(moved ? `${saved} · movido a ${moveLabel(newDate, newSlot)}` : saved, moved ? 3500 : 2600);
    };
  }

  function renderSlotDotsHtml(dateKey) {
    const dayData = data.calendar[dateKey] || {};
    const dots = SLOTS
      .filter(s => dayData[s.key] && Object.keys(dayData[s.key]).length > 0)
      .map(s => `<span class="dot-${s.key}" title="${esc(s.label)}"></span>`);
    return { html: dots.join(''), count: dots.length };
  }

  function renderDaySlotsInto(targetEl, dateKey) {
    const dayObj = data.calendar[dateKey] || {};
    targetEl.innerHTML = '';

    SLOTS.forEach(slot => {
      const entries = dayObj[slot.key] || {};
      const keys = Object.keys(entries);
      const card = document.createElement('div');
      card.className = `card slot-card-${slot.key}`;
      card.dataset.dropDate = dateKey;
      card.dataset.dropSlot = slot.key;
      card.innerHTML = `
        <div class="slot-header">
          <div class="slot-title">${slot.icon} ${slot.label}</div>
          <button class="btn btn-sm btn-slot-add" data-add-slot="${slot.key}">+ Añadir</button>
        </div>
      `;
      if (keys.length === 0) {
        const empty = document.createElement('div');
        empty.style.cssText = 'font-size:0.82rem; color:var(--muted); padding:2px 0;';
        empty.textContent = slot.key === 'tareas' ? 'Sin tareas programadas' : 'Nada programado aún';
        card.appendChild(empty);
      } else {
        keys.forEach(id => card.appendChild(buildEntryRow(dateKey, slot.key, id, entries[id], false)));
      }
      card.querySelector('[data-add-slot]').onclick = () => openAddCalendarModal(dateKey, slot.key);
      targetEl.appendChild(card);
    });

    attachDragHandlers(targetEl);
  }

  // Cómo se ve la semana en este móvil: 'lista' (por defecto) o 'columnas'.
  function weekLayout() {
    return cfg.weekLayout === 'columnas' ? 'columnas' : 'lista';
  }

  // Semana en lista: cada día con sus cuatro franjas en filas compactas.
  function renderWeekList(mon, todayKey) {
    const listEl = document.getElementById('weekList');
    listEl.innerHTML = '';
    const fmtDay = new Intl.DateTimeFormat('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
    for (let i = 0; i < 7; i++) {
      const d = new Date(mon);
      d.setDate(mon.getDate() + i);
      const key = toDateKey(d);
      const dayObj = data.calendar[key] || {};
      const rawTitle = fmtDay.format(d);
      const dayCard = document.createElement('div');
      dayCard.className = 'card wl-day' + (key === todayKey ? ' today' : '');
      dayCard.dataset.dayKey = key;
      dayCard.innerHTML = `
        <div class="week-day-head">
          <strong>${key === todayKey ? 'Hoy · ' : ''}${esc(rawTitle.charAt(0).toUpperCase() + rawTitle.slice(1))}</strong>
          <button class="btn btn-ghost btn-xs" data-open-day>Día</button>
        </div>`;
      dayCard.querySelector('[data-open-day]').onclick = () => {
        state.selectedDate = key;
        syncOffsetsToSelected();
        navigateState({ calMode: 'day' });
      };
      // Franjas con algo: una fila cada una. Franjas vacías: solo un botón pequeño «+» (también sirve para soltar ahí).
      const addRow = document.createElement('div');
      addRow.className = 'wl-add-row';
      SLOTS.forEach(slot => {
        const ids = Object.keys(dayObj[slot.key] || {});
        if (!ids.length) {
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = `wl-add-chip week-slot-${slot.key}`;
          chip.dataset.dropDate = key;
          chip.dataset.dropSlot = slot.key;
          chip.setAttribute('aria-label', `Añadir a ${slot.label}`);
          chip.innerHTML = `<span class="week-slot-top">+ ${slot.icon} ${esc(slot.label.split(' ')[0])}</span>`;
          chip.onclick = () => openAddCalendarModal(key, slot.key);
          addRow.appendChild(chip);
          return;
        }
        const row = document.createElement('div');
        row.className = `wl-slot week-slot-${slot.key}`;
        row.dataset.dropDate = key;
        row.dataset.dropSlot = slot.key;
        row.innerHTML = `
          <div class="wl-slot-label week-slot-top"><span>${slot.icon}</span><span>${esc(slot.label.split(' ')[0])}</span></div>
          <div class="wl-entries"></div>
          <button class="btn btn-xs btn-slot-add" aria-label="Añadir a ${esc(slot.label)}">+</button>`;
        const entriesEl = row.querySelector('.wl-entries');
        ids.forEach(id => entriesEl.appendChild(buildEntryRow(key, slot.key, id, dayObj[slot.key][id], true)));
        row.querySelector('.btn-slot-add').onclick = () => openAddCalendarModal(key, slot.key);
        dayCard.appendChild(row);
      });
      if (addRow.children.length) dayCard.appendChild(addRow);
      listEl.appendChild(dayCard);
    }
    attachDragHandlers(listEl);
  }

  document.querySelectorAll('[data-week-layout]').forEach(b => {
    b.onclick = () => {
      cfg.weekLayout = b.dataset.weekLayout;
      saveCfg();
      renderCalendar();
      if (weekLayout() === 'columnas') {
        scrollWeekToDate(state.selectedDate);
        requestAnimationFrame(() => scrollWeekToDate(state.selectedDate));
      }
    };
  });

  function adjustWeekGridMinHeight() {
    const wg = document.getElementById('weekGrid');
    if (!wg || state.activeTab !== 'calendar' || state.calMode !== 'week') return;
    const topFromDoc = wg.getBoundingClientRect().top + window.scrollY;
    const navEl = document.querySelector('.bottom-nav');
    const navH = navEl ? navEl.offsetHeight : 66;
    const avail = Math.max(380, Math.floor(window.innerHeight - topFromDoc - navH - 22));
    wg.style.setProperty('--week-min-h', `${avail}px`);
  }
  window.addEventListener('resize', adjustWeekGridMinHeight);

  function renderCalendar() {
    const today = new Date();
    const todayKey = toDateKey(today);
    const mon = getMonday(today, state.weekOffset);
    const sun = new Date(mon);
    sun.setDate(sun.getDate() + 6);

    const container = document.getElementById('mainContainer');
    const columns = weekLayout() === 'columnas';
    container.classList.toggle('wide-week', state.activeTab === 'calendar' && state.calMode === 'week' && columns);
    // Semana: «Lista» (los 7 días uno debajo de otro) o «Columnas» (un día al lado de otro).
    document.querySelectorAll('[data-week-layout]').forEach(b => b.classList.toggle('active', b.dataset.weekLayout === weekLayout()));
    document.getElementById('weekGrid').style.display = columns ? '' : 'none';
    document.getElementById('weekGridHint').style.display = columns ? '' : 'none';
    document.getElementById('weekList').style.display = columns ? 'none' : '';
    if (columns) document.getElementById('weekList').innerHTML = '';
    else document.getElementById('weekGrid').innerHTML = '';

    if (state.calMode === 'month') {
      const monthDate = new Date(today.getFullYear(), today.getMonth() + state.monthOffset, 1);
      const fmtMonth = new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' });
      const monthStr = fmtMonth.format(monthDate); // «diciembre de 2026» → «Diciembre de 2026»
      document.getElementById('periodTitle').textContent = monthStr.charAt(0).toUpperCase() + monthStr.slice(1);
    } else {
      const fmtShort = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short' });
      document.getElementById('periodTitle').textContent = `${fmtShort.format(mon)} – ${fmtShort.format(sun)}`;
    }

    document.getElementById('btnCalModeDay').classList.toggle('active', state.calMode === 'day');
    document.getElementById('btnCalModeWeek').classList.toggle('active', state.calMode === 'week');
    document.getElementById('btnCalModeMonth').classList.toggle('active', state.calMode === 'month');

    document.getElementById('dayViewWrap').style.display = state.calMode === 'day' ? 'block' : 'none';
    document.getElementById('weekViewWrap').style.display = state.calMode === 'week' ? 'block' : 'none';
    document.getElementById('monthViewWrap').style.display = state.calMode === 'month' ? 'block' : 'none';

    if (state.calMode === 'day') {
      const dayNames = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
      const strip = document.getElementById('dayStrip');
      strip.innerHTML = '';

      for (let i = 0; i < 7; i++) {
        const d = new Date(mon);
        d.setDate(mon.getDate() + i);
        const key = toDateKey(d);
        const dotsInfo = renderSlotDotsHtml(key);

        const pill = document.createElement('div');
        pill.className = 'day-pill' + (key === state.selectedDate ? ' active' : '') + (key === todayKey ? ' today' : '');
        pill.dataset.dropDate = key;
        pill.innerHTML = `
          <span class="d-name">${dayNames[i]}</span>
          <span class="d-num">${d.getDate()}</span>
          <div class="day-dots ${dotsInfo.count ? 'has-dots' : ''}">${dotsInfo.html}</div>
        `;
        pill.onclick = () => {
          state.selectedDate = key;
          syncOffsetsToSelected();
          renderCalendar();
        };
        strip.appendChild(pill);
      }

      const selDateObj = parseDateKey(state.selectedDate);
      const fmtLong = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
      const titleStr = fmtLong.format(selDateObj);
      document.getElementById('selectedDayTitle').textContent =
        (state.selectedDate === todayKey ? 'Hoy · ' : '') + titleStr.charAt(0).toUpperCase() + titleStr.slice(1);

      renderDaySlotsInto(document.getElementById('calendarSlots'), state.selectedDate);

    } else if (state.calMode === 'week' && weekLayout() === 'lista') {
      renderWeekList(mon, todayKey);

    } else if (state.calMode === 'week') {
      const weekGrid = document.getElementById('weekGrid');
      weekGrid.innerHTML = '';
      const fmtDay = new Intl.DateTimeFormat('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });

      for (let i = 0; i < 7; i++) {
        const d = new Date(mon);
        d.setDate(mon.getDate() + i);
        const key = toDateKey(d);
        const dayObj = data.calendar[key] || {};
        const rawTitle = fmtDay.format(d);
        const dayTitle = (key === todayKey ? 'Hoy · ' : '') + rawTitle.charAt(0).toUpperCase() + rawTitle.slice(1);

        const dayCard = document.createElement('div');
        dayCard.className = 'card week-day-card';
        dayCard.dataset.dayKey = key;
        if (key === todayKey) dayCard.style.borderColor = 'var(--primary)';

        dayCard.innerHTML = `
          <div class="week-day-head">
            <strong>${esc(dayTitle)}</strong>
            <button class="btn btn-ghost btn-xs" data-open-day="${key}">Día</button>
          </div>
        `;
        dayCard.querySelector('[data-open-day]').onclick = () => {
          state.selectedDate = key;
          syncOffsetsToSelected();
          navigateState({ calMode: 'day' });
        };

        SLOTS.forEach(slot => {
          const box = document.createElement('div');
          box.className = `week-slot-box week-slot-${slot.key}`;
          box.dataset.dropDate = key;
          box.dataset.dropSlot = slot.key;

          box.innerHTML = `
            <div class="week-slot-top">
              <span>${slot.icon} ${slot.label}</span>
              <button class="btn btn-xs btn-slot-add" data-w-add="${slot.key}">+</button>
            </div>
          `;
          const entries = dayObj[slot.key] || {};
          Object.keys(entries).forEach(id => box.appendChild(buildEntryRow(key, slot.key, id, entries[id], true)));
          box.querySelector('[data-w-add]').onclick = () => openAddCalendarModal(key, slot.key);
          dayCard.appendChild(box);
        });

        weekGrid.appendChild(dayCard);
      }

      attachDragHandlers(weekGrid, weekGrid);
      adjustWeekGridMinHeight();
      requestAnimationFrame(adjustWeekGridMinHeight);

    } else {
      const monthFirst = new Date(today.getFullYear(), today.getMonth() + state.monthOffset, 1);
      const targetMonth = monthFirst.getMonth();
      const gridStart = getMonday(monthFirst, 0);

      const monthGrid = document.getElementById('monthGrid');
      monthGrid.innerHTML = '';

      const monthLast = new Date(monthFirst.getFullYear(), monthFirst.getMonth() + 1, 0);
      const totalDaysNeeded = ((monthFirst.getDay() === 0 ? 6 : monthFirst.getDay() - 1) + monthLast.getDate());
      const cellCount = totalDaysNeeded > 35 ? 42 : 35;

      for (let i = 0; i < cellCount; i++) {
        const d = new Date(gridStart);
        d.setDate(gridStart.getDate() + i);
        const key = toDateKey(d);
        const isOther = d.getMonth() !== targetMonth;
        const dotsInfo = renderSlotDotsHtml(key);

        const cell = document.createElement('div');
        cell.className = 'month-cell'
          + (isOther ? ' other-month' : '')
          + (key === state.selectedDate ? ' active' : '')
          + (key === todayKey ? ' today' : '');
        cell.innerHTML = `
          <span class="month-day-num">${d.getDate()}</span>
          <div class="month-dots ${dotsInfo.count ? 'has-dots' : ''}">${dotsInfo.html}</div>
        `;
        cell.onclick = () => {
          state.selectedDate = key;
          syncOffsetsToSelected();
          renderCalendar();
        };
        monthGrid.appendChild(cell);
      }

      const summaryWrap = document.getElementById('monthDaySummary');
      const selDateObj = parseDateKey(state.selectedDate);
      const fmtLong = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
      const titleStr = fmtLong.format(selDateObj);
      summaryWrap.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin:12px 0 10px;">
          <h3 style="margin:0; font-size:1rem;">${(state.selectedDate === todayKey ? 'Hoy · ' : '') + esc(titleStr.charAt(0).toUpperCase() + titleStr.slice(1))}</h3>
          <button class="btn btn-soft btn-xs" id="btnMonthGoDay">Abrir vista día</button>
        </div>
        <div id="monthSelectedSlots"></div>
      `;
      document.getElementById('btnMonthGoDay').onclick = () => {
        navigateState({ calMode: 'day' });
      };
      renderDaySlotsInto(document.getElementById('monthSelectedSlots'), state.selectedDate);
    }
  }

  document.getElementById('btnCalModeDay').onclick = () => navigateState({ calMode: 'day' });
  document.getElementById('btnCalModeWeek').onclick = () => {
    navigateState({ calMode: 'week' });
    // Al entrar en Semana se ve el día elegido (hoy si no se ha tocado nada), no siempre el lunes.
    scrollWeekToDate(state.selectedDate);
    requestAnimationFrame(() => scrollWeekToDate(state.selectedDate));
  };
  document.getElementById('btnCalModeMonth').onclick = () => {
    syncOffsetsToSelected();
    navigateState({ calMode: 'month' });
  };

  document.getElementById('btnPrevPeriod').onclick = () => {
    if (state.calMode === 'month') shiftMonth(-1);
    else shiftWeek(-1);
  };
  document.getElementById('btnNextPeriod').onclick = () => {
    if (state.calMode === 'month') shiftMonth(1);
    else shiftWeek(1);
  };
  document.getElementById('btnToday').onclick = () => {
    state.weekOffset = 0;
    state.monthOffset = 0;
    state.selectedDate = toDateKey(new Date());
    renderCalendar();
    if (state.calMode === 'week') {
      scrollWeekToDate(state.selectedDate);
      requestAnimationFrame(() => scrollWeekToDate(state.selectedDate));
    }
  };

  // Desplaza la vista semana para que la tarjeta del día indicado quede centrada.
  function scrollWeekToDate(key) {
    const wg = document.getElementById('weekGrid');
    if (!wg) return;
    const card = wg.querySelector(`[data-day-key="${key}"]`);
    if (!card) return;
    const max = Math.max(0, wg.scrollWidth - wg.clientWidth);
    const cardRect = card.getBoundingClientRect();
    const gridRect = wg.getBoundingClientRect();
    const target = wg.scrollLeft + (cardRect.left - gridRect.left) - (wg.clientWidth - cardRect.width) / 2;
    wg.scrollLeft = Math.min(max, Math.max(0, target));
  }

  // ---------------- COMPRA DEL MENÚ DE LA SEMANA ----------------
  // Junta los ingredientes de las recetas programadas en la semana, suma cantidades
  // y deja sin marcar lo que ya está en la lista o en casa.
  const BASIC_INGREDIENT_RE = /^(sal|agua|pimienta|aceite)\b/;

  function weekRange(weekOffset) {
    const mon = getMonday(new Date(), weekOffset);
    const days = [];
    for (let i = 0; i < 7; i++) { const d = new Date(mon); d.setDate(mon.getDate() + i); days.push(toDateKey(d)); }
    return days;
  }

  // Cuántos comen en una comida: lo puesto en esa comida o, si no, lo normal de la casa (⚙️, en este móvil).
  function mealDiners(entry) {
    const n = Number(entry && entry.comensales) || Number(cfg.comensales) || 0;
    return n > 0 ? Math.min(30, Math.round(n)) : 0;
  }
  function dinersFieldHtml(id, value) {
    return `
      <label>👥 Cuántos coméis (opcional)</label>
      <input type="number" id="${id}" min="1" max="30" inputmode="numeric" value="${value ? esc(value) : ''}" placeholder="${cfg.comensales ? `Normalmente ${esc(cfg.comensales)}` : 'Ej. 4'}" />`;
  }
  function readDiners(id) {
    const n = Math.round(Number(document.getElementById(id)?.value) || 0);
    return n >= 1 && n <= 30 ? n : null;
  }

  function weekShoppingList(weekOffset) {
    const groups = [];
    const noRecipe = [];
    weekRange(weekOffset).forEach(day => {
      ['desayuno', 'comida', 'cena'].forEach(slot => {
        Object.values(data.calendar[day]?.[slot] || {}).forEach(entry => {
          const r = entry && entry.recipeId && data.recipes[entry.recipeId];
          if (!r) { if (entry && entry.title) noRecipe.push(`${entry.title} (${formatShortDateKey(day)})`); return; }
          // Si la receta dice para cuántos es y sabemos cuántos comen, se recalculan las cantidades.
          const diners = mealDiners(entry);
          const factor = diners && Number(r.raciones) > 0 ? diners / Number(r.raciones) : 1;
          (r.ingredients || []).forEach(ing => {
            const o = normalizeIng(ing);
            if (!o.name || BASIC_INGREDIENT_RE.test(norm(o.name))) return;
            let g = groups.find(x => sameExactProduct(x.name, o.name));
            if (!g) { g = { name: o.name, totals: {}, texts: [], dishes: new Set() }; groups.push(g); }
            g.dishes.add(factor !== 1 ? `${r.title} (${diners} pers.)` : r.title);
            let n = parseQty(o.qty), unit = o.unit || '';
            if (n !== null) n *= factor;
            if (unit === 'al gusto' || n === null) {
              const t = getIngQtyText(o);
              if (t && !g.texts.includes(t)) g.texts.push(t);
              return;
            }
            if (unit === 'kg') { n *= 1000; unit = 'g'; }
            if (unit === 'l') { n *= 1000; unit = 'ml'; }
            g.totals[unit] = (g.totals[unit] || 0) + n;
          });
        });
      });
    });
    groups.forEach(g => {
      const parts = Object.entries(g.totals).map(([unit, n]) => {
        if (unit === 'g' && n >= 1000) return `${formatQty(n / 1000)} kg`;
        if (unit === 'ml' && n >= 1000) return `${formatQty(n / 1000)} l`;
        return unit ? `${formatQty(n)} ${unit}` : formatQty(n);
      });
      g.qty = [...parts, ...g.texts].join(' + ').slice(0, 60);
    });
    groups.sort((a, b) => guessShopCat(a.name).localeCompare(guessShopCat(b.name)) || a.name.localeCompare(b.name));
    return { groups, noRecipe };
  }

  function openWeekShoppingModal(weekOffset = state.weekOffset, skipHistory = false) {
    const days = weekRange(weekOffset);
    const fmt = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short' });
    const label = `${fmt.format(parseDateKey(days[0]))} – ${fmt.format(parseDateKey(days[6]))}`;
    const { groups, noRecipe } = weekShoppingList(weekOffset);

    const rows = groups.map((g, idx) => {
      const inList = Boolean(findPendingShop(g.name));
      const atHome = !inList && findPantryMatches(g.name).length > 0;
      const note = inList ? '🛒 ya en la lista' : atHome ? '🥦 en casa' : '';
      return `
        <label class="ing-check-row" style="margin:0; font-weight:500; color:var(--text); cursor:pointer;">
          <div class="row-gap" style="flex:1; align-items:flex-start;">
            <input type="checkbox" class="check-box week-pick" data-idx="${idx}" ${note ? '' : 'checked'} />
            <span>
              <strong>${esc(g.name)}</strong>${g.qty ? ` <span style="color:var(--primary-dark);">(${esc(g.qty)})</span>` : ''}
              ${note ? ` <span class="ing-note">${note}</span>` : ''}
              <br><span class="ing-note">para ${esc([...g.dishes].join(', '))}</span>
            </span>
          </div>
        </label>`;
    }).join('');

    openModal(`
      <div class="modal-head">
        <h2>🛒 Compra del menú</h2>
        <button class="close-x" data-close-modal>✕</button>
      </div>
      <div class="week-bar" style="margin-bottom:8px;">
        <button type="button" class="btn btn-ghost btn-sm" id="btnWSPrev" aria-label="Semana anterior">◀</button>
        <div class="week-title">${esc(label)}</div>
        <button type="button" class="btn btn-ghost btn-sm" id="btnWSNext" aria-label="Semana siguiente">▶</button>
      </div>
      ${groups.length ? `
        <p class="settings-hint" style="margin-top:0;">Ingredientes de las recetas programadas esa semana${cfg.comensales ? `, calculados para ${esc(cfg.comensales)} (o los que pusisteis en cada comida)` : ''}. Lo que ya tenéis sale sin marcar.</p>
        <div style="max-height:46vh; overflow-y:auto; margin-bottom:10px;">${rows}</div>
        <button type="button" class="btn btn-primary btn-block" id="btnWSAdd">Añadir marcados a la compra</button>
      ` : `<div class="empty-msg">No hay recetas con ingredientes programadas esa semana.<br>Pon comidas eligiendo una receta guardada para que salgan aquí.</div>`}
      ${noRecipe.length ? `<div class="settings-hint">Sin receta (no cuentan): ${esc(noRecipe.slice(0, 6).join(', '))}${noRecipe.length > 6 ? '...' : ''}</div>` : ''}
    `, { skipHistory, onRestore: () => openWeekShoppingModal(weekOffset, true) });

    document.getElementById('btnWSPrev').onclick = () => openWeekShoppingModal(weekOffset - 1, true);
    document.getElementById('btnWSNext').onclick = () => openWeekShoppingModal(weekOffset + 1, true);
    const addBtn = document.getElementById('btnWSAdd');
    if (addBtn) addBtn.onclick = () => {
      let added = 0, already = 0;
      sheet.querySelectorAll('.week-pick:checked').forEach(cb => {
        const g = groups[Number(cb.dataset.idx)];
        if (!g) return;
        const res = addShoppingItem(g.name, g.qty);
        if (res.status === 'added') added++; else already++;
      });
      saveLocal();
      closeModal();
      renderShopping();
      toast(shopAddSummary(added, already), 3500);
    };
  }

  if ('wakeLock' in navigator) {
    const keepAwakeToggle = document.getElementById('keepAwakeToggle');
    document.getElementById('keepAwakeRow').hidden = false;
    keepAwakeToggle.checked = Boolean(cfg.keepAwake);
    keepAwakeToggle.onchange = () => {
      cfg.keepAwake = keepAwakeToggle.checked;
      saveCfg();
      updateWakeLock();
      toast(cfg.keepAwake ? '💡 La pantalla no se apagará mientras estés en la compra' : 'La pantalla se apagará como siempre');
    };
  }

  document.getElementById('btnWeekShop').onclick = () => openWeekShoppingModal(state.weekOffset);
  document.getElementById('btnCopyWeek').onclick = () => openCopyWeekModal();
  document.getElementById('btnProposeMenu').onclick = () => openProposeMenuModal();

  // ---------------- PROPONER EL MENÚ DE LA SEMANA ----------------
  // Rellena las comidas y cenas vacías (de hoy en adelante) con recetas. Puntúa cada receta:
  // favorita, hace tiempo que no se hace, se puede cocinar con lo que hay en casa; no repite en la semana.
  const NOT_MAIN_DISH_RE = /postre|dulce|bebida|c[oó]ctel|salsa|aderezo|dip|aperitivo|picar|tapa|pincho|guarnici|acompa|b[aá]sico|fondo de despensa|masa|panader|desayuno|merienda/i;

  function menuCandidates() {
    const all = Object.entries(data.recipes || {}).filter(([, r]) => r && r.title);
    // Solo platos «de comer»: fuera postres, salsas, bebidas... (si quedan muy pocas, valen todas).
    const mains = all.filter(([, r]) => !getRecipeTags(r).some(t => NOT_MAIN_DISH_RE.test(t)));
    return mains.length >= 3 ? mains : all;
  }

  function recipeMenuScore(id, r, last, pantryNames, jitter = 0) {
    let score = 10 + jitter; // un poco de azar para que no salga siempre lo mismo
    if (r.favorita) score += 15;
    const days = last[id] ? daysSince(last[id]) : null;
    score += days === null ? 18 : Math.min(days, 60) / 3;
    if (days !== null && days < 5) score -= 25; // hecha hace nada
    const ings = (r.ingredients || []).map(getIngName).filter(n => n && !BASIC_INGREDIENT_RE.test(norm(n)));
    if (ings.length && pantryNames.length) {
      const have = ings.filter(n => pantryNames.some(p => sameProduct(p, n))).length;
      score += (have / ings.length) * 15;
    }
    return score;
  }

  function openProposeMenuModal(skipHistory = false, keep = null) {
    const weekOffset = state.weekOffset;
    const days = weekRange(weekOffset).filter(k => k >= toDateKey(new Date()));
    const fmt = new Intl.DateTimeFormat('es-ES', { weekday: 'short', day: 'numeric' });
    const cands = menuCandidates();
    const last = lastMadeMap();
    const pantryNames = Object.values(data.inventory.pantry || {}).map(p => p && p.name).filter(Boolean);
    // Lo que ya está puesto esta semana no se propone otra vez.
    const planned = new Set();
    weekRange(weekOffset).forEach(k => ['desayuno', 'comida', 'cena'].forEach(s =>
      Object.values(data.calendar[k]?.[s] || {}).forEach(e => e && e.recipeId && planned.add(e.recipeId))));

    const st = keep || { slots: { comida: true, cena: true }, picks: null, jitter: {} };
    const ranked = cands
      .filter(([id]) => !planned.has(id))
      .map(([id, r]) => {
        if (st.jitter[id] === undefined) st.jitter[id] = Math.random() * 6;
        return { id, r, score: recipeMenuScore(id, r, last, pantryNames, st.jitter[id]) };
      })
      .sort((a, b) => b.score - a.score);

    if (!st.picks) {
      st.picks = [];
      const used = new Set();
      days.forEach(day => ['comida', 'cena'].forEach(slot => {
        if (!st.slots[slot] || Object.keys(data.calendar[day]?.[slot] || {}).length) return;
        const pick = ranked.find(c => !used.has(c.id));
        if (!pick) return;
        used.add(pick.id);
        st.picks.push({ day, slot, id: pick.id });
      }));
    }

    const slotInfo = (k) => SLOTS.find(s => s.key === k);
    openModal(`
      <div class="modal-head">
        <h2>✨ Proponer menú</h2>
        <button class="close-x" data-close-modal>✕</button>
      </div>
      ${!cands.length ? '<div class="empty-msg">Aún no hay recetas. Añade algunas en la pestaña Recetas y la app podrá proponer el menú.</div>' : `
        <p class="settings-hint" style="margin-top:0;">Para las comidas vacías de esta semana (de hoy en adelante). Primero favoritas, lo que hace tiempo que no hacéis y lo que se puede cocinar con lo que hay en casa.</p>
        <div class="row-gap" style="margin-bottom:8px;">
          <label class="chip ${st.slots.comida ? 'active' : ''}" style="margin:0;"><input type="checkbox" id="pmComida" ${st.slots.comida ? 'checked' : ''} hidden />🍽️ Comidas</label>
          <label class="chip ${st.slots.cena ? 'active' : ''}" style="margin:0;"><input type="checkbox" id="pmCena" ${st.slots.cena ? 'checked' : ''} hidden />🌙 Cenas</label>
        </div>
        ${st.picks.length ? `<div class="propose-list">${st.picks.map((p, i) => `
          <div class="propose-row">
            <div class="propose-when">${esc(fmt.format(parseDateKey(p.day)))} · ${slotInfo(p.slot).icon}</div>
            <div class="propose-dish">${data.recipes[p.id]?.favorita ? '⭐ ' : ''}${esc(data.recipes[p.id]?.title || '')}</div>
            <button type="button" class="btn btn-ghost btn-xs" data-swap="${i}" title="Otra receta" aria-label="Cambiar por otra receta">🔄</button>
            <button type="button" class="btn btn-ghost btn-xs" data-drop="${i}" title="Quitar" aria-label="Quitar esta propuesta">✕</button>
          </div>`).join('')}</div>
          <button type="button" class="btn btn-primary btn-block" id="btnProposeSave" style="margin-top:12px;">Poner ${st.picks.length} en el calendario</button>`
        : '<div class="empty-msg">No hay huecos que rellenar esta semana (o no quedan recetas sin poner).</div>'}
      `}
    `, { skipHistory, onRestore: () => openProposeMenuModal(true, st) });
    if (!cands.length) return;

    const reopen = () => openProposeMenuModal(true, st);
    ['comida', 'cena'].forEach(slot => {
      const cb = document.getElementById(slot === 'comida' ? 'pmComida' : 'pmCena');
      cb.onchange = () => { st.slots[slot] = cb.checked; st.picks = null; reopen(); };
    });
    sheet.querySelectorAll('[data-swap]').forEach(b => {
      b.onclick = () => {
        const i = Number(b.dataset.swap);
        const used = new Set(st.picks.map(p => p.id));
        const order = ranked.filter(c => !used.has(c.id));
        if (!order.length) { toast('No quedan más recetas para cambiar'); return; }
        // Siguiente en la lista (vuelve a empezar al llegar al final), para poder ir viendo opciones.
        st.swapIndex = ((st.swapIndex || 0) + 1) % order.length;
        st.picks[i].id = order[(st.swapIndex - 1 + order.length) % order.length].id;
        reopen();
      };
    });
    sheet.querySelectorAll('[data-drop]').forEach(b => {
      b.onclick = () => { st.picks.splice(Number(b.dataset.drop), 1); reopen(); };
    });
    const save = document.getElementById('btnProposeSave');
    if (save) save.onclick = () => {
      const updates = {};
      st.picks.forEach(p => {
        const r = data.recipes[p.id];
        if (!r) return;
        const id = uid();
        const entry = { title: r.title, recipeId: p.id, author: cfg.userName || 'Yo', authorClientId: MY_CLIENT_ID };
        if (cfg.comensales) entry.comensales = Number(cfg.comensales);
        data.calendar[p.day] = data.calendar[p.day] || {};
        data.calendar[p.day][p.slot] = data.calendar[p.day][p.slot] || {};
        data.calendar[p.day][p.slot][id] = entry;
        updates[`calendar/${p.day}/${p.slot}/${id}`] = entry;
      });
      const n = Object.keys(updates).length;
      if (!n) { closeModal(); return; }
      saveLocal();
      cloudWrite('', 'PATCH', updates);
      const range = weekRange(weekOffset);
      const f2 = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short' });
      emitNotification({ kind: 'menu_proposed', title: `${f2.format(parseDateKey(range[0]))} – ${f2.format(parseDateKey(range[6]))}`, date: st.picks[0].day, slot: '', targetAuthor: '', targetClientId: '' });
      closeModal();
      renderCalendar();
      toast(`✨ ${n} ${n === 1 ? 'comida puesta' : 'comidas puestas'} en el calendario`, 3500);
    };
  }
  document.getElementById('btnShopFromMenu').onclick = () => openWeekShoppingModal(0);

  // Texto del menú de la semana (formato de WhatsApp: *negrita*, _cursiva_).
  function weekMenuText(weekOffset, withTasks) {
    const mon = getMonday(new Date(), weekOffset);
    const fmt = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'short' });
    const lines = ['🍽️ *MENÚ DE LA SEMANA*', ''];
    for (let i = 0; i < 7; i++) {
      const d = new Date(mon);
      d.setDate(mon.getDate() + i);
      const dayObj = data.calendar[toDateKey(d)] || {};
      const dayStr = fmt.format(d);
      lines.push(`*${dayStr.charAt(0).toUpperCase() + dayStr.slice(1)}*`);
      let any = false;
      ['desayuno', 'comida', 'cena'].forEach(sk => {
        const entries = Object.values(dayObj[sk] || {});
        if (entries.length) {
          any = true;
          const sl = SLOTS.find(s => s.key === sk);
          lines.push(`  ${sl.icon} ${sl.label}: ${entries.map(e => e.title).join(', ')}`);
        }
      });
      if (!any) lines.push('  _(Sin comidas programadas)_');
      if (withTasks) {
        Object.values(dayObj.tareas || {}).forEach(t => {
          if (t && t.text) lines.push(`  ⏰ ${t.time ? t.time + ' · ' : ''}${t.text}`);
        });
      }
      lines.push('');
    }
    return lines.join('\n').trim();
  }

  // Compartir el menú: abre el menú de compartir del móvil (WhatsApp, Telegram...) o, si no se puede, lo copia.
  function openShareWeekModal(skipHistory = false) {
    const weekOffset = state.weekOffset;
    const hasTasks = weekRange(weekOffset).some(k => Object.keys(data.calendar[k]?.tareas || {}).length);
    const canShare = typeof navigator.share === 'function';
    openModal(`
      <div class="modal-head">
        <h2>📲 Compartir menú</h2>
        <button class="close-x" data-close-modal>✕</button>
      </div>
      ${hasTasks ? `
        <label class="switch-row" style="margin-top:0;">
          <span style="font-size:0.9rem;">⏰ Incluir las tareas</span>
          <input type="checkbox" id="shareWithTasks" />
        </label>` : ''}
      <pre id="shareWeekPreview" class="share-preview"></pre>
      <div class="row-gap" style="margin-top:12px;">
        <button type="button" class="btn btn-ghost" id="btnShareWeekCopy" style="flex:1;">📋 Copiar</button>
        ${canShare ? '<button type="button" class="btn btn-primary" id="btnShareWeekGo" style="flex:1.4;">📲 Compartir</button>' : ''}
      </div>
    `, { skipHistory, onRestore: () => openShareWeekModal(true) });

    const withTasksEl = document.getElementById('shareWithTasks');
    const text = () => weekMenuText(weekOffset, Boolean(withTasksEl && withTasksEl.checked));
    const preview = document.getElementById('shareWeekPreview');
    const refresh = () => { preview.textContent = text(); };
    refresh();
    if (withTasksEl) withTasksEl.onchange = refresh;

    document.getElementById('btnShareWeekCopy').onclick = async () => {
      try {
        await navigator.clipboard.writeText(text());
        closeModal();
        toast('📋 Menú copiado: pégalo en WhatsApp');
      } catch (e) {
        prompt('Copia el menú semanal:', text());
      }
    };
    const goBtn = document.getElementById('btnShareWeekGo');
    if (goBtn) goBtn.onclick = async () => {
      try {
        await navigator.share({ title: 'Menú de la semana', text: text() });
        closeModal();
      } catch (e) {
        // Si se cancela el menú de compartir no pasa nada; si falla, se ofrece copiar.
        if (e && e.name !== 'AbortError') toast('No se pudo compartir. Usa «Copiar».');
      }
    };
  }

  document.getElementById('btnShareWeek').onclick = () => openShareWeekModal();

  // ---------------- UNDO POPUP ----------------
  function hideUndoPopup() {
    if (undoState?.timer) clearTimeout(undoState.timer);
    undoState = null;
    document.getElementById('undoBar').classList.remove('show');
  }

  // Muestra «Deshacer» unos segundos. restore() vuelve a poner lo borrado (datos, nube y pantalla).
  function showUndoPopup(label, restore, seconds = 5) {
    if (undoState?.timer) clearTimeout(undoState.timer);
    const bar = document.getElementById('undoBar');
    const msgEl = document.getElementById('undoMsg');
    const prog = document.getElementById('undoProgress');

    msgEl.textContent = label;
    prog.style.animation = 'none';
    void prog.offsetWidth;
    prog.style.animation = `undoShrink ${seconds}s linear forwards`;

    bar.classList.add('show');
    undoState = {
      restore,
      timer: setTimeout(hideUndoPopup, seconds * 1000)
    };
  }

  document.getElementById('btnUndoDelete').onclick = () => {
    if (!undoState || typeof undoState.restore !== 'function') return;
    const restore = undoState.restore;
    hideUndoPopup();
    restore();
    saveLocal();
    toast('↩️ Eliminación deshecha');
  };

  // Deshacer el borrado de artículos de la compra.
  function undoShoppingDelete(items) {
    return () => {
      items.forEach(({ id, item }) => {
        data.shopping[id] = item;
        cloudWrite(`shopping/${id}`, 'PUT', item);
      });
      renderShopping();
    };
  }

  // Deshacer el borrado de algo del inventario (cooked | pantry | cookable).
  function undoInventoryDelete(kind, id, item) {
    return () => {
      data.inventory[kind][id] = item;
      cloudWrite(`inventory/${kind}/${id}`, 'PUT', item);
      renderInventory();
    };
  }

  // Deshacer el borrado de comidas o tareas del calendario: [{ dateKey, slotKey, id, item }].
  function undoCalendarDelete(entries) {
    return () => {
      entries.forEach(({ dateKey, slotKey, id, item }) => {
        data.calendar[dateKey] = data.calendar[dateKey] || {};
        data.calendar[dateKey][slotKey] = data.calendar[dateKey][slotKey] || {};
        if (slotKey === 'tareas') { item.recordatorio = null; item.recordatorioFecha = null; }
        data.calendar[dateKey][slotKey][id] = item;
        cloudWrite(`calendar/${dateKey}/${slotKey}/${id}`, 'PUT', item);
        if (slotKey === 'tareas') syncTaskReminder(dateKey, id, item);
      });
      renderCalendar();
    };
  }

  // ---------------- RENDER LISTA DE LA COMPRA ----------------
  // Artículos que se acaban de marcar como comprados: se quedan un instante
  // en verde antes de pasar a "Comprado" (id -> temporizador).
  const SHOP_MARK_FLASH_MS = 650;
  const SHOP_MARK_COLLAPSE_MS = 220;
  const shopMarking = new Map();

  function startShopMark(id, wrap) {
    wrap.classList.add('marking');
    const timer = setTimeout(() => {
      const el = document.querySelector(`.shop-swipe-wrap[data-shop-id="${CSS.escape(id)}"]`) || wrap;
      el.style.height = el.offsetHeight + 'px';
      requestAnimationFrame(() => {
        el.style.height = '0px';
        el.style.opacity = '0';
        el.style.marginBottom = '0px';
      });
      const finish = setTimeout(() => {
        shopMarking.delete(id);
        const item = data.shopping && data.shopping[id];
        let addedName = '';
        if (item && !item.done) {
          item.done = true;
          addedName = addBoughtToPantry(id, item);
          saveLocal();
          cloudWrite(`shopping/${id}`, 'PATCH', { done: true });
        }
        renderShopping();
        if (addedName) {
          renderInventory();
          toast(`🥦 ${addedName} añadido a En casa`);
        }
      }, SHOP_MARK_COLLAPSE_MS);
      shopMarking.set(id, finish);
    }, SHOP_MARK_FLASH_MS);
    shopMarking.set(id, timer);
  }

  function cancelShopMark(id, wrap) {
    clearTimeout(shopMarking.get(id));
    shopMarking.delete(id);
    wrap.classList.remove('marking');
    wrap.style.height = '';
    wrap.style.opacity = '';
    wrap.style.marginBottom = '';
  }

  // Secciones en el orden de vuestro súper (se guarda en este móvil; por defecto, el de siempre).
  function orderedAisles() {
    const order = Array.isArray(cfg.aisleOrder) ? cfg.aisleOrder : [];
    const pos = (a) => { const i = order.indexOf(a.name); return i < 0 ? order.length + SHOP_AISLES.indexOf(a) : i; };
    return [...SHOP_AISLES].sort((a, b) => pos(a) - pos(b));
  }

  function openAisleOrderModal(skipHistory = false) {
    const aisles = orderedAisles();
    openModal(`
      <div class="modal-head">
        <h2>↕️ Orden de las secciones</h2>
        <button class="close-x" data-close-modal>✕</button>
      </div>
      <p class="settings-hint" style="margin-top:0;">Ponlas en el orden en que recorres tu súper. Se guarda en este móvil.</p>
      <div class="aisle-order-list">
        ${aisles.map((a, i) => `
          <div class="aisle-order-row" style="--aisle-color:${a.color};">
            <span class="aisle-order-name">${esc(a.name)}</span>
            <button type="button" class="btn btn-ghost btn-xs" data-move="${i}" data-dir="-1" aria-label="Subir ${esc(a.name)}" ${i === 0 ? 'disabled' : ''}>▲</button>
            <button type="button" class="btn btn-ghost btn-xs" data-move="${i}" data-dir="1" aria-label="Bajar ${esc(a.name)}" ${i === aisles.length - 1 ? 'disabled' : ''}>▼</button>
          </div>`).join('')}
      </div>
      <div class="row-gap" style="margin-top:12px;">
        <button type="button" class="btn btn-ghost" id="btnAisleReset" style="flex:1;">Orden de siempre</button>
        <button type="button" class="btn btn-primary" id="btnAisleDone" style="flex:1;">Listo</button>
      </div>
    `, { skipHistory, onRestore: () => openAisleOrderModal(true) });

    sheet.querySelectorAll('[data-move]').forEach(b => {
      b.onclick = () => {
        const i = Number(b.dataset.move), j = i + Number(b.dataset.dir);
        const names = aisles.map(a => a.name);
        [names[i], names[j]] = [names[j], names[i]];
        cfg.aisleOrder = names;
        saveCfg();
        renderShopping();
        openAisleOrderModal(true);
      };
    });
    document.getElementById('btnAisleReset').onclick = () => {
      delete cfg.aisleOrder;
      saveCfg();
      renderShopping();
      openAisleOrderModal(true);
    };
    document.getElementById('btnAisleDone').onclick = closeModal;
  }
  document.getElementById('btnAisleOrder').onclick = () => openAisleOrderModal();

  // ---- Dictar a la compra con la voz ----
  // «leche, huevos y pan» → tres artículos, cada uno en su sección. Solo si el navegador sabe escuchar.
  function splitSpokenList(text) {
    return String(text || '')
      .replace(/\s+(?:y|e|también|además)\s+/gi, ',')
      .split(/[,.;]+/)
      .map(s => s.trim().replace(/^(?:añade|añadir|apunta|apuntar|comprar|compra|hay que comprar)\s+/i, '').trim())
      .filter(s => s.length > 1)
      .map(s => s.charAt(0).toUpperCase() + s.slice(1));
  }

  (function setupShopMic() {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const btn = document.getElementById('btnShopMic');
    if (!Recognition || !btn) return;
    btn.hidden = false;
    btn.closest('.shop-add-grid').classList.add('has-mic');
    let rec = null;
    btn.onclick = () => {
      if (rec) { rec.stop(); return; }
      rec = new Recognition();
      rec.lang = 'es-ES';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      btn.classList.add('listening');
      toast('🎤 Te escucho: di lo que hace falta (p. ej. «leche, huevos y pan»)', 4000);
      rec.onresult = (e) => {
        const said = e.results[0] && e.results[0][0] ? e.results[0][0].transcript : '';
        const names = splitSpokenList(said);
        if (!names.length) { toast('No he entendido nada. Prueba otra vez.'); return; }
        let added = 0, already = 0;
        names.forEach(n => { const res = addShoppingItem(n); if (res.status === 'added') added++; else already++; });
        saveLocal();
        renderShopping();
        toast(`🎤 «${said}» · ${shopAddSummary(added, already)}`, 4500);
      };
      rec.onerror = (e) => {
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') toast('Sin permiso para el micrófono. Actívalo en los ajustes del móvil.', 4500);
        else if (e.error === 'no-speech') toast('No he oído nada. Prueba otra vez.');
        else if (e.error !== 'aborted') toast('No se pudo usar el dictado ahora.');
      };
      rec.onend = () => { btn.classList.remove('listening'); rec = null; };
      try { rec.start(); } catch (err) { btn.classList.remove('listening'); rec = null; }
    };
  })();

  // ---- Avisos de la compra a la familia ----
  // «Voy al súper»: avisa al resto para que añada lo que falte (como mucho uno cada 10 minutos).
  const SHOP_TRIP_COOLDOWN_MS = 10 * 60000;
  document.getElementById('btnShopTrip').onclick = () => {
    if (!isCloudEnabled()) { toast('Para avisar a la familia hace falta entrar con Google y estar en una casa', 4000); return; }
    const since = Date.now() - (cfg.lastShopTrip || 0);
    if (since < SHOP_TRIP_COOLDOWN_MS) { toast('Ya avisaste hace un momento 👍'); return; }
    cfg.lastShopTrip = Date.now();
    saveCfg();
    emitNotification({ kind: 'shop_trip', title: '', targetAuthor: '', targetClientId: '' });
    toast('🛒 Avisado: la familia puede añadir lo que falte', 3500);
  };

  // Lo que se añade a la compra se avisa agrupado: se espera un poco por si se añaden más cosas
  // y, después de un aviso, no se manda otro hasta pasados 15 minutos (lo de en medio va junto).
  const SHOP_NOTICE_WAIT_MS = 45000;
  const SHOP_NOTICE_GAP_MS = 15 * 60000;
  let shopNoticeNames = [];
  let shopNoticeTimer = null;
  function queueShopAddedNotice(name) {
    if (!isCloudEnabled()) return;
    if (!shopNoticeNames.includes(name)) shopNoticeNames.push(name);
    if (shopNoticeTimer) return;
    const nextAllowed = (cfg.lastShopNotice || 0) + SHOP_NOTICE_GAP_MS;
    const delay = Math.max(SHOP_NOTICE_WAIT_MS, nextAllowed - Date.now());
    shopNoticeTimer = setTimeout(sendShopAddedNotice, delay);
  }
  function sendShopAddedNotice() {
    shopNoticeTimer = null;
    const names = shopNoticeNames.filter(n => findPendingShop(n)); // lo que se borró enseguida no se avisa
    shopNoticeNames = [];
    if (!names.length || !isCloudEnabled()) return;
    const title = names.length <= 3
      ? names.join(', ').replace(/, ([^,]*)$/, ' y $1')
      : `${names.slice(0, 3).join(', ')} y ${names.length - 3} más`;
    cfg.lastShopNotice = Date.now();
    saveCfg();
    emitNotification({ kind: 'shop_added', title: title.slice(0, 160), targetAuthor: '', targetClientId: '' });
  }

  function renderShopping() {
    const items = Object.entries(data.shopping || {});
    const pending = items.filter(([, v]) => !v.done);
    const done = items.filter(([, v]) => v.done);

    const badge = document.getElementById('shopBadge');
    badge.textContent = pending.length;
    badge.style.display = pending.length > 0 ? 'inline-block' : 'none';
    document.getElementById('pendingCount').textContent = `${pending.length} artículo${pending.length === 1 ? '' : 's'}`;

    const pendingEl = document.getElementById('shopPendingList');
    pendingEl.innerHTML = '';

    if (pending.length === 0) {
      pendingEl.innerHTML = '<div class="empty-msg">¡Lista vacía! No hace falta comprar nada.</div>';
    } else {
      const groupsMap = new Map();
      orderedAisles().forEach(a => groupsMap.set(a.name, []));

      pending.forEach(([id, item]) => {
        const catName = item.cat || '📦 Otros';
        if (!groupsMap.has(catName)) groupsMap.set(catName, []);
        groupsMap.get(catName).push([id, item]);
      });

      groupsMap.forEach((groupItems, aisleName) => {
        if (groupItems.length === 0) return;
        groupItems.sort((a, b) => (a[1].text || '').localeCompare(b[1].text || ''));

        const aisleMeta = SHOP_AISLES.find(a => a.name === aisleName) || { name: aisleName, color: '#64748b' };
        const groupEl = document.createElement('div');
        groupEl.className = 'aisle-group';
        groupEl.innerHTML = `
          <div class="aisle-header" style="--aisle-color: ${aisleMeta.color};">
            <span>${esc(aisleName)}</span>
            <span class="aisle-count">${groupItems.length}</span>
          </div>
          <div class="aisle-items"></div>
        `;
        const itemsWrap = groupEl.querySelector('.aisle-items');
        groupItems.forEach(([id, item]) => itemsWrap.appendChild(buildShopRow(id, item, false)));
        pendingEl.appendChild(groupEl);
      });
    }

    const doneCard = document.getElementById('shopDoneCard');
    const doneEl = document.getElementById('shopDoneList');
    doneCard.style.display = done.length ? 'block' : 'none';
    doneEl.innerHTML = '';
    done.forEach(([id, item]) => doneEl.appendChild(buildShopRow(id, item, true)));
  }

  function buildShopRow(id, item, showCatTag = false) {
    const wrap = document.createElement('div');
    const isMarking = shopMarking.has(id);
    wrap.className = 'shop-swipe-wrap' + (isMarking ? ' marking' : '');
    wrap.dataset.shopId = id;

    const rightMarkLabel = item.done ? '↩️ Pendiente' : '✓ Comprado';
    wrap.innerHTML = `
      <div class="shop-swipe-bg">
        <span class="shop-swipe-label-left">${rightMarkLabel}</span>
        <span class="shop-swipe-label-right">🗑️ Eliminar</span>
      </div>
      <div class="shop-item">
        <input type="checkbox" class="check-box" ${item.done || isMarking ? 'checked' : ''} />
        <div class="entry-main">
          <div class="entry-title ${item.done ? 'done' : ''}">
            ${esc(item.text)} ${item.qty ? `<span style="color:var(--primary-dark); font-weight:600;">(${esc(item.qty)})</span>` : ''}
          </div>
          <div class="entry-meta">
            ${showCatTag ? `<span class="cat-tag">${esc(item.cat || '📦 Otros')}</span> · ` : ''}por ${esc(item.author || 'Casa')}
          </div>
        </div>
      </div>
    `;

    const row = wrap.querySelector('.shop-item');
    const bg = wrap.querySelector('.shop-swipe-bg');
    const lblLeft = wrap.querySelector('.shop-swipe-label-left');
    const lblRight = wrap.querySelector('.shop-swipe-label-right');
    const checkbox = wrap.querySelector('input[type="checkbox"]');

    checkbox.onchange = (e) => {
      // Marcar como comprado: se queda un instante en verde antes de moverse.
      if (!item.done) {
        if (e.target.checked && !shopMarking.has(id)) startShopMark(id, wrap);
        else if (!e.target.checked) cancelShopMark(id, wrap);
        return;
      }
      item.done = e.target.checked;
      const removed = !item.done && removeUnboughtFromPantry(id);
      saveLocal();
      cloudWrite(`shopping/${id}`, 'PATCH', { done: item.done });
      renderShopping();
      if (removed) {
        renderInventory();
        toast('↩️ Movido a pendiente y quitado de En casa');
      }
    };

    let startX = 0, startY = 0, dx = 0;
    let axis = null;
    let activePointerId = null;

    row.addEventListener('pointerdown', (e) => {
      if (e.target.closest('input[type="checkbox"]')) return;
      if (shopMarking.has(id)) return;
      startX = e.clientX;
      startY = e.clientY;
      dx = 0;
      axis = null;
      activePointerId = e.pointerId;
      row.style.transition = 'none';
    });

    row.addEventListener('pointermove', (e) => {
      if (activePointerId !== e.pointerId) return;
      const curDx = e.clientX - startX;
      const curDy = e.clientY - startY;

      if (axis === null) {
        if (Math.abs(curDy) > 8 && Math.abs(curDy) > Math.abs(curDx)) {
          axis = 'y';
          activePointerId = null;
          return;
        }
        if (Math.abs(curDx) > 8 && Math.abs(curDx) > Math.abs(curDy)) {
          axis = 'x';
          try { row.setPointerCapture(e.pointerId); } catch (err) {}
        } else {
          return;
        }
      }

      if (axis === 'x') {
        dx = curDx;
        row.style.transform = `translateX(${dx}px)`;
        const ratio = Math.min(1, Math.abs(dx) / 95);

        if (dx > 0) {
          bg.style.backgroundColor = `rgba(22, 163, 74, ${0.38 + ratio * 0.62})`;
          lblLeft.style.opacity = Math.min(1, ratio * 1.2);
          lblRight.style.opacity = 0;
        } else if (dx < 0) {
          bg.style.backgroundColor = `rgba(220, 38, 38, ${0.38 + ratio * 0.62})`;
          lblRight.style.opacity = Math.min(1, ratio * 1.2);
          lblLeft.style.opacity = 0;
        } else {
          bg.style.backgroundColor = 'transparent';
          lblLeft.style.opacity = 0;
          lblRight.style.opacity = 0;
        }
      }
    });

    const finishSwipe = (e) => {
      if (activePointerId !== e.pointerId) return;
      activePointerId = null;

      if (axis !== 'x') {
        axis = null;
        return;
      }
      axis = null;

      const threshold = Math.min(95, wrap.offsetWidth * 0.28);
      row.style.transition = 'transform 0.22s cubic-bezier(0.2, 0.8, 0.2, 1)';

      if (dx >= threshold) {
        bg.style.backgroundColor = '#16a34a';
        row.style.transform = 'translateX(105%)';
        setTimeout(() => {
          item.done = !item.done;
          const addedName = item.done ? addBoughtToPantry(id, item) : '';
          const removed = !item.done && removeUnboughtFromPantry(id);
          saveLocal();
          cloudWrite(`shopping/${id}`, 'PATCH', { done: item.done });
          renderShopping();
          if (addedName || removed) renderInventory();
          if (item.done) toast(addedName ? `✓ Comprado · 🥦 ${addedName} a En casa` : '✓ Marcado como comprado');
          else toast(removed ? '↩️ Movido a pendiente y quitado de En casa' : '↩️ Movido a pendiente');
        }, 190);
      } else if (dx <= -threshold) {
        bg.style.backgroundColor = '#dc2626';
        row.style.transform = 'translateX(-105%)';
        wrap.style.height = wrap.offsetHeight + 'px';
        requestAnimationFrame(() => {
          wrap.style.height = '0px';
          wrap.style.opacity = '0';
          wrap.style.marginBottom = '0px';
        });
        setTimeout(() => {
          const snapshot = { ...item };
          delete data.shopping[id];
          saveLocal();
          cloudWrite(`shopping/${id}`, 'DELETE');
          renderShopping();
          showUndoPopup(`🗑️ "${snapshot.text}" eliminado`, undoShoppingDelete([{ id, item: snapshot }]));
        }, 210);
      } else {
        row.style.transform = 'translateX(0)';
        setTimeout(() => {
          bg.style.backgroundColor = 'transparent';
          lblLeft.style.opacity = 0;
          lblRight.style.opacity = 0;
        }, 200);
      }
    };

    row.addEventListener('pointerup', finishSwipe);
    row.addEventListener('pointercancel', finishSwipe);

    // Pulsar el artículo (sin deslizar) abre la ventana para cambiar nombre, cantidad o sección.
    wrap.querySelector('.entry-main').addEventListener('click', () => {
      if (Math.abs(dx) > 6 || shopMarking.has(id)) return;
      openEditShopItemModal(id);
    });

    return wrap;
  }

  function openEditShopItemModal(id, skipHistory = false) {
    const item = data.shopping[id];
    if (!item) return;
    const currentCat = item.cat || '📦 Otros';
    openModal(`
      <div class="modal-head">
        <h2>✏️ Editar artículo</h2>
        <button class="close-x" data-close-modal>✕</button>
      </div>
      <form id="editShopForm">
        <label style="margin-top:0;">Artículo</label>
        <input type="text" id="editShopText" value="${esc(item.text)}" maxlength="200" required />
        <label>Cantidad</label>
        <input type="text" id="editShopQty" value="${esc(item.qty || '')}" maxlength="60" placeholder="Opcional" />
        <label>Sección del súper</label>
        <select id="editShopCat">
          ${SHOP_AISLES.map(a => `<option value="${esc(a.name)}" ${a.name === currentCat ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}
        </select>
        <div class="settings-hint">Si cambias la sección, la app la recordará para la próxima vez.</div>
        <div style="margin-top:16px;">
          <button type="submit" class="btn btn-primary btn-block">Guardar</button>
        </div>
      </form>
    `, { skipHistory, onRestore: () => openEditShopItemModal(id, true) });

    document.getElementById('editShopForm').onsubmit = (e) => {
      e.preventDefault();
      const it = data.shopping[id];
      if (!it) { closeModal(); return; }
      const text = document.getElementById('editShopText').value.trim().slice(0, 200);
      if (!text) return;
      const qty = document.getElementById('editShopQty').value.trim().slice(0, 60);
      const cat = document.getElementById('editShopCat').value;
      const changes = { text, qty, cat };
      Object.assign(it, changes);
      cloudWrite(`shopping/${id}`, 'PATCH', changes);
      if (cat !== currentCat) learnShopCat(text, cat);
      saveLocal();
      closeModal();
      renderShopping();
      toast('Artículo guardado');
    };
  }

  const shopInputEl = document.getElementById('shopInput');
  const shopCatEl = document.getElementById('shopCat');
  const autoCatBadgeEl = document.getElementById('autoCatBadge');

  shopCatEl.addEventListener('change', () => {
    shopCatManualOverride = true;
    autoCatBadgeEl.classList.remove('visible');
  });

  const shopDupHintEl = document.getElementById('shopDupHint');
  function updateShopDupHint() {
    const val = shopInputEl.value.trim();
    const dup = val ? findPendingShop(val) : null;
    if (dup) {
      const s = dup[1];
      shopDupHintEl.textContent = `⚠️ «${s.text}» ya está en la lista${s.qty ? ` (${s.qty})` : ''}. Si pones cantidad, se sumará.`;
      shopDupHintEl.hidden = false;
    } else {
      shopDupHintEl.hidden = true;
    }
  }

  // ---- Sugerencias al escribir: lo que soléis comprar ----
  // Historial de este móvil (lo añadido a la compra, cuántas veces) + productos de la casa
  // («En casa», ingredientes de las recetas, lo que hay en la lista).
  const SHOP_HIST_KEY = 'nuestra_cocina_shop_hist_v1';
  let shopHist = (() => {
    try { const v = JSON.parse(localStorage.getItem(SHOP_HIST_KEY) || '{}'); return v && typeof v === 'object' ? v : {}; }
    catch (e) { return {}; }
  })();

  function recordShopHistory(text) {
    const key = norm(text);
    if (!key) return;
    const h = shopHist[key] || { text, n: 0 };
    h.text = text;
    h.n += 1;
    h.last = Date.now();
    shopHist[key] = h;
    // Como mucho 300 productos: se olvidan los menos usados.
    const keys = Object.keys(shopHist);
    if (keys.length > 300) {
      keys.sort((a, b) => (shopHist[a].n - shopHist[b].n) || ((shopHist[a].last || 0) - (shopHist[b].last || 0)))
        .slice(0, keys.length - 300).forEach(k => delete shopHist[k]);
    }
    try { localStorage.setItem(SHOP_HIST_KEY, JSON.stringify(shopHist)); } catch (e) {}
  }

  function shopSuggestions(query) {
    const q = norm(query);
    if (!q) return [];
    const cands = new Map(); // nombre normalizado → { text, score }
    const add = (text, score) => {
      const t = String(text || '').trim();
      const k = norm(t);
      if (!k || k === q || !k.includes(q)) return;
      const bonus = k.startsWith(q) ? 50 : 0;
      const cur = cands.get(k);
      if (!cur || cur.score < score + bonus) cands.set(k, { text: t, score: score + bonus });
    };
    Object.values(shopHist).forEach(h => add(h.text, 100 + h.n * 10));
    Object.values(data.shopping || {}).forEach(s => s && s.done && add(s.text, 40));
    Object.values(data.inventory.pantry || {}).forEach(p => p && add(p.name, 20));
    Object.values(data.recipes || {}).forEach(r => (r.ingredients || []).forEach(i => add(getIngName(i), 10)));
    return [...cands.values()]
      .filter(c => !findPendingShop(c.text))
      .sort((a, b) => b.score - a.score || a.text.localeCompare(b.text))
      .slice(0, 6);
  }

  const shopSuggestEl = document.getElementById('shopSuggest');
  function renderShopSuggestions() {
    const list = shopSuggestions(shopInputEl.value);
    shopSuggestEl.hidden = !list.length;
    shopSuggestEl.innerHTML = list.map((c, i) => `<button type="button" role="option" data-sug="${i}">${esc(c.text)}</button>`).join('');
    shopSuggestEl.querySelectorAll('[data-sug]').forEach(b => {
      b.onclick = () => {
        shopInputEl.value = list[Number(b.dataset.sug)].text;
        shopInputEl.dispatchEvent(new Event('input'));
        shopSuggestEl.hidden = true;
        document.getElementById('shopQty').focus();
      };
    });
  }

  shopInputEl.addEventListener('input', () => {
    const val = shopInputEl.value.trim();
    updateShopDupHint();
    renderShopSuggestions();
    if (!val) {
      shopCatManualOverride = false;
      autoCatBadgeEl.classList.remove('visible');
      return;
    }
    if (shopCatManualOverride) return;

    const detected = learnedShopCat(val) || detectShopCat(val);
    if (detected) {
      shopCatEl.value = detected;
      autoCatBadgeEl.classList.add('visible');
    } else {
      shopCatEl.value = '📦 Otros';
      autoCatBadgeEl.classList.remove('visible');
    }
  });

  document.getElementById('shopForm').onsubmit = (e) => {
    e.preventDefault();
    const text = shopInputEl.value.trim();
    if (!text) return;

    const finalCat = shopCatManualOverride ? shopCatEl.value : guessShopCat(text);
    const qty = document.getElementById('shopQty').value.trim();
    const res = addShoppingItem(text, qty, finalCat);
    // Si se eligió la sección a mano, se recuerda para la próxima vez.
    if (shopCatManualOverride && res.status === 'added') learnShopCat(text, finalCat);
    saveLocal();
    if (res.status === 'dup') toast(`«${res.item.text}» ya estaba en la lista`);
    else if (res.status === 'updated') toast(`«${res.item.text}» ya estaba: ahora ${res.item.qty}`);

    shopInputEl.value = '';
    document.getElementById('shopQty').value = '';
    shopCatManualOverride = false;
    autoCatBadgeEl.classList.remove('visible');
    updateShopDupHint();
    shopSuggestEl.hidden = true;
    renderShopping();
  };

  document.getElementById('btnClearDone').onclick = () => {
    const deletedBatch = [];
    Object.entries(data.shopping).forEach(([id, item]) => {
      if (item.done) {
        deletedBatch.push({ id, item: { ...item } });
        delete data.shopping[id];
        cloudWrite(`shopping/${id}`, 'DELETE');
      }
    });
    if (!deletedBatch.length) return;
    saveLocal();
    renderShopping();
    showUndoPopup(`🗑️ ${deletedBatch.length} comprados eliminados`, undoShoppingDelete(deletedBatch));
  };

  // ---------------- RENDER INVENTARIO ----------------
  document.querySelectorAll('[data-inv-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      navigateState({ invSubTab: btn.dataset.invTab });
    });
  });

  // Días que lleva guardado un plato y si conviene comérselo ya.
  const FRIDGE_WARN_DAYS = 3;   // en la nevera: 3-4 días como mucho
  const FREEZER_WARN_DAYS = 90; // en el congelador: unos 3 meses

  function daysSince(dateKey) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey || '')) return null;
    const today = parseDateKey(toDateKey(new Date()));
    return Math.round((today - parseDateKey(dateKey)) / 86400000);
  }

  function ageText(days) {
    if (days === null) return '';
    if (days <= 0) return 'hoy';
    if (days === 1) return 'ayer';
    if (days < 60) return `hace ${days} días`;
    return `hace ${Math.round(days / 30)} meses`;
  }

  function cookedAgeLevel(c) {
    const days = daysSince(c.date);
    if (days === null) return '';
    const limit = c.location === 'Congelador' ? FREEZER_WARN_DAYS : FRIDGE_WARN_DAYS;
    if (days > limit) return 'old';
    if (days === limit) return 'warn';
    return '';
  }

  function cookedAgeHtml(c) {
    const days = daysSince(c.date);
    if (days === null) return '';
    const level = cookedAgeLevel(c);
    const tip = level === 'old'
      ? (c.location === 'Congelador' ? ' · mejor gastarlo pronto' : ' · ¿sigue bien?')
      : level === 'warn' ? (c.location === 'Congelador' ? '' : ' · cómelo hoy o congélalo') : '';
    const cls = level === 'old' ? 'age-old' : level === 'warn' ? 'age-warn' : '';
    return ` · <span class="cooked-age ${cls}" title="${esc(formatShortDateKey(c.date))}">${level ? '⚠️ ' : ''}${esc(ageText(days))}${tip}</span>`;
  }

  function renderInventory() {
    document.querySelectorAll('[data-inv-tab]').forEach(b => {
      b.classList.toggle('active', b.dataset.invTab === state.invSubTab);
    });
    ['cooked', 'pantry', 'cookable'].forEach(tab => {
      document.getElementById(`invPanel-${tab}`).style.display = state.invSubTab === tab ? 'block' : 'none';
    });

    const cookedEl = document.getElementById('cookedList');
    // Lo más antiguo primero: es lo que antes hay que comerse.
    const cookedEntries = Object.entries(data.inventory.cooked || {})
      .sort((a, b) => String(a[1].date || '').localeCompare(String(b[1].date || '')));
    document.getElementById('cntInvCooked').textContent = cookedEntries.length;

    cookedEl.innerHTML = '';
    if (cookedEntries.length === 0) {
      cookedEl.innerHTML = '<div class="empty-msg">No hay platos cocinados guardados en nevera o congelador.</div>';
    } else {
      cookedEntries.forEach(([id, c]) => {
        const row = document.createElement('div');
        row.className = 'entry-item';
        const locClass = c.location === 'Congelador' ? 'inv-freezer' : 'inv-fridge';
        const locIcon = c.location === 'Congelador' ? '❄️' : '🧊';
        row.innerHTML = `
          <div class="entry-main">
            <div class="entry-title">${esc(c.title)}</div>
            <div class="entry-meta">
              <span class="inv-badge ${locClass}">${locIcon} ${esc(c.location || 'Nevera')}</span>
              · <strong>${Number(c.portions || 1)} rac.</strong>
              ${cookedAgeHtml(c)}
            </div>
          </div>
          <div class="row-gap" style="gap:4px;">
            <button class="btn btn-ghost btn-xs" data-act="minus" title="Comer 1 ración">-1</button>
            <button class="btn btn-ghost btn-xs" data-act="plus" title="Añadir 1 ración">+1</button>
            <button class="btn btn-soft btn-xs" data-act="sched" title="Poner en calendario">📅</button>
            <button class="btn btn-ghost btn-xs" data-act="del" title="Eliminar">✕</button>
          </div>
        `;
        row.querySelector('[data-act="minus"]').onclick = () => {
          const before = { ...c };
          c.portions = (Number(c.portions) || 1) - 1;
          if (c.portions <= 0) {
            delete data.inventory.cooked[id];
            cloudWrite(`inventory/cooked/${id}`, 'DELETE');
            saveLocal();
            renderInventory();
            showUndoPopup(`🍽️ "${c.title}" terminado`, undoInventoryDelete('cooked', id, before));
            return;
          }
          cloudWrite(`inventory/cooked/${id}`, 'PATCH', { portions: c.portions });
          saveLocal();
          renderInventory();
        };
        row.querySelector('[data-act="plus"]').onclick = () => {
          c.portions = (Number(c.portions) || 1) + 1;
          saveLocal();
          cloudWrite(`inventory/cooked/${id}`, 'PATCH', { portions: c.portions });
          renderInventory();
        };
        row.querySelector('[data-act="sched"]').onclick = () => openQuickScheduleModal(c.title, c.recipeId || '');
        row.querySelector('[data-act="del"]').onclick = () => {
          const snapshot = { ...c };
          delete data.inventory.cooked[id];
          saveLocal();
          cloudWrite(`inventory/cooked/${id}`, 'DELETE');
          renderInventory();
          showUndoPopup(`🗑️ "${c.title}" borrado`, undoInventoryDelete('cooked', id, snapshot));
        };
        cookedEl.appendChild(row);
      });
    }

    const pantryEntries = Object.entries(data.inventory.pantry || {});
    const pantryNames = pantryEntries.map(([, p]) => p?.name || '').filter(Boolean);
    document.getElementById('cntInvPantry').textContent = pantryEntries.length;

    // Atajos: solo los que aún no tenemos (lo que ya hay se ve en la lista de abajo).
    const quickEl = document.getElementById('pantryQuickChips');
    quickEl.innerHTML = '';
    QUICK_PANTRY.filter(qName => !pantryNames.some(n => sameProduct(n, qName))).forEach(qName => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip';
      chip.textContent = '+ ' + qName;
      chip.onclick = () => toggleQuickPantry(qName);
      quickEl.appendChild(chip);
    });
    quickEl.hidden = !quickEl.children.length;
    renderPantryList(pantryEntries);

    const autoEl = document.getElementById('autoCookableList');
    autoEl.innerHTML = '';
    const recEntries = Object.entries(data.recipes || {});
    let scored = [];

    if (recEntries.length === 0) {
      autoEl.innerHTML = '<div class="empty-msg">Añade recetas en la pestaña Recetas para calcular cuáles puedes cocinar.</div>';
    } else if (pantryNames.length === 0) {
      autoEl.innerHTML = '<div class="empty-msg">Marca en "🥦 En casa" los ingredientes que tienes para ver qué recetas puedes cocinar.</div>';
    } else {
      scored = recEntries.map(([id, r]) => {
        const ings = (r.ingredients || []).filter(i => !/^(sal|agua|pimienta|aceite)\b/i.test(norm(getIngName(i))));
        const missing = [];
        let matched = 0;
        ings.forEach(ing => {
          const ingName = getIngName(ing);
          const hit = pantryNames.some(n => sameProduct(n, ingName));
          if (hit) matched++;
          else missing.push(ing);
        });
        return { id, r, total: ings.length, matched, missing };
      }).filter(x => x.total > 0 && x.matched > 0)
        .sort((a, b) => a.missing.length - b.missing.length || b.matched - a.matched);

      if (scored.length === 0) {
        autoEl.innerHTML = '<div class="empty-msg">Ninguna receta coincide todavía con los ingredientes marcados en "🥦 En casa".</div>';
      } else {
        scored.forEach(item => {
          const row = document.createElement('div');
          row.className = 'entry-item';
          const isReady = item.missing.length === 0;
          const missingLabels = item.missing.map(getIngName);
          row.innerHTML = `
            <div class="entry-main">
              <div class="entry-title entry-link">${esc(item.r.title)}</div>
              <div class="entry-meta">
                <span class="inv-badge ${isReady ? 'inv-ready' : 'inv-almost'}">
                  ${isReady ? '✅ Listo para cocinar' : `🟡 Falta ${item.missing.length}`}
                </span>
                ${!isReady ? ` · <span style="color:var(--muted)">${esc(missingLabels.slice(0, 2).join(', '))}${missingLabels.length > 2 ? '...' : ''}</span>` : ''}
              </div>
            </div>
            <div class="row-gap" style="gap:4px;">
              ${!isReady ? `<button class="btn btn-soft btn-xs" data-act="buy" title="Enviar lo que falta a la compra">+🛒</button>` : ''}
              <button class="btn btn-green btn-xs" data-act="cooked" title="Marcar como cocinado">🍳</button>
            </div>
          `;
          row.querySelector('.entry-title').onclick = () => openRecipeDetail(item.id);
          const buyBtn = row.querySelector('[data-act="buy"]');
          if (buyBtn) buyBtn.onclick = () => {
            let added = 0, already = 0;
            item.missing.forEach(ing => {
              const name = getIngName(ing) || formatIng(ing);
              // Pulsar dos veces no repite: lo que ya está pendiente en la lista no se vuelve a añadir.
              const res = addShoppingItem(name, findPendingShop(name) ? '' : getIngQtyText(ing));
              if (res.status === 'added') added++; else already++;
            });
            saveLocal();
            renderShopping();
            toast(shopAddSummary(added, already));
          };
          row.querySelector('[data-act="cooked"]').onclick = () => openAddCookedModal(item.r.title, item.id);
          autoEl.appendChild(row);
        });
      }
    }

    const cookEl = document.getElementById('cookableList');
    const cookEntries = Object.entries(data.inventory.cookable || {});
    document.getElementById('cntInvCookable').textContent = scored.length + cookEntries.length;

    cookEl.innerHTML = cookEntries.length ? '' : '<div class="empty-msg" style="padding:6px;">Sin platos apuntados manualmente.</div>';
    cookEntries.forEach(([id, item]) => {
      const row = document.createElement('div');
      row.className = 'entry-item';
      row.innerHTML = `
        <div class="entry-main">
          <div class="entry-title">${esc(item.title)}</div>
          <div class="entry-meta">por ${esc(item.author || 'Casa')}</div>
        </div>
        <div class="row-gap" style="gap:4px;">
          <button class="btn btn-green btn-xs" data-act="done" title="¡Ya cocinado! Pasar a platos hechos">🍳 ¡Hecho!</button>
          <button class="btn btn-soft btn-xs" data-act="sched" title="Programar">📅</button>
          <button class="btn btn-ghost btn-xs" data-act="del">✕</button>
        </div>
      `;
      row.querySelector('[data-act="done"]').onclick = () => {
        // Solo se quita de la lista cuando se guarda el plato (si se cierra la ventana, se queda).
        openAddCookedModal(item.title, '', false, () => {
          if (!data.inventory.cookable[id]) return;
          delete data.inventory.cookable[id];
          cloudWrite(`inventory/cookable/${id}`, 'DELETE');
          saveLocal();
        });
      };
      row.querySelector('[data-act="sched"]').onclick = () => openQuickScheduleModal(item.title, '');
      row.querySelector('[data-act="del"]').onclick = () => {
        const snapshot = { ...item };
        delete data.inventory.cookable[id];
        saveLocal();
        cloudWrite(`inventory/cookable/${id}`, 'DELETE');
        renderInventory();
        showUndoPopup(`🗑️ "${item.title}" borrado`, undoInventoryDelete('cookable', id, snapshot));
      };
      cookEl.appendChild(row);
    });
  }

  // ---------------- INVENTARIO DINÁMICO ----------------
  // Comparar productos por palabras: «Huevos» = «Huevo», «Tomate» ⊂ «Tomates maduros»,
  // pero «Leche entera» ≠ «Leche desnatada» y «Pan» ≠ «Panceta».
  const PRODUCT_STOPWORDS = new Set(['de', 'del', 'la', 'las', 'el', 'los', 'con', 'sin', 'y', 'e', 'en', 'a', 'al', 'para', 'un', 'una', 'unos', 'unas']);

  function productKey(word) {
    let w = stemEs(word);
    if (w.length > 3 && /[aeo]$/.test(w)) w = w.slice(0, -1);
    return w;
  }

  function productWords(name) {
    return norm(name).split(/[^a-z0-9]+/)
      .filter(w => w && !/^\d/.test(w) && !PRODUCT_STOPWORDS.has(w))
      .map(productKey);
  }

  // Mismo producto si todas las palabras del nombre más corto están en el más largo.
  function sameProduct(a, b) {
    const wa = new Set(productWords(a));
    const wb = new Set(productWords(b));
    if (!wa.size || !wb.size) return false;
    const [small, big] = wa.size <= wb.size ? [wa, wb] : [wb, wa];
    for (const w of small) if (!big.has(w)) return false;
    return true;
  }

  function findPantryMatches(name) {
    return Object.entries(data.inventory.pantry || {}).filter(([, p]) => p && sameProduct(p.name, name));
  }

  // ---------------- COMPRA SIN REPETIDOS ----------------
  // Mismo producto exacto (mismas palabras, sin importar plurales): «Huevos» = «huevo»,
  // pero «Leche» ≠ «Leche desnatada».
  function sameExactProduct(a, b) {
    const wa = new Set(productWords(a));
    const wb = new Set(productWords(b));
    if (!wa.size || wa.size !== wb.size) return norm(a) === norm(b) && Boolean(norm(a));
    for (const w of wa) if (!wb.has(w)) return false;
    return true;
  }

  function findPendingShop(name) {
    return Object.entries(data.shopping || {}).find(([, s]) => s && !s.done && sameExactProduct(s.text, name)) || null;
  }

  // Añade a la compra sin repetir. Si ya está pendiente, solo suma la cantidad nueva (si la hay).
  // Devuelve { status: 'added' | 'updated' | 'dup', id, item }. No llama a saveLocal ni pinta.
  // ---- Sumar cantidades: «1 kg» + «500 g» = «1,5 kg»; «2 latas» + «1 lata» = «3 latas» ----
  // Lo que no se puede sumar (2 latas + 300 g, «un poco») se junta con «+».
  const QTY_MASS = { g: 1, gr: 1, grs: 1, gramo: 1, gramos: 1, kg: 1000, kilo: 1000, kilos: 1000 };
  const QTY_VOL = { ml: 1, cl: 10, l: 1000, litro: 1000, litros: 1000 };
  const QTY_COUNT = new Set(['', 'ud', 'uds', 'u', 'unidad', 'unidades']);

  function parseQtyPart(text) {
    const m = String(text || '').trim().match(/^(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)?)\s*([a-záéíóúñ]*)\.?$/i);
    if (!m) return null;
    const n = parseQty(m[1]);
    if (n === null) return null;
    const word = m[2].toLowerCase();
    if (QTY_MASS[word]) return { family: 'masa', n: n * QTY_MASS[word] };
    if (QTY_VOL[word]) return { family: 'volumen', n: n * QTY_VOL[word] };
    if (QTY_COUNT.has(word)) return { family: 'ud', n };
    return { family: 'palabra:' + stemEs(norm(word)), n, word: m[2] };
  }

  function sumQtyTexts(a, b) {
    const totals = new Map(); // familia → { n, word }
    const loose = [];         // trozos que no se pueden sumar
    [a, b].join(' + ').split('+').map(s => s.trim()).filter(Boolean).forEach(part => {
      const p = parseQtyPart(part);
      if (!p) { if (!loose.includes(part)) loose.push(part); return; }
      const cur = totals.get(p.family);
      if (cur) {
        cur.n += p.n;
        if ((p.word || '').length > cur.word.length) cur.word = p.word; // «latas» mejor que «lata»
      } else totals.set(p.family, { n: p.n, word: p.word || '' });
    });
    const parts = [...totals.entries()].map(([family, t]) => {
      if (family === 'masa') return t.n >= 1000 ? `${formatQty(t.n / 1000)} kg` : `${formatQty(t.n)} g`;
      if (family === 'volumen') return t.n >= 1000 ? `${formatQty(t.n / 1000)} l` : `${formatQty(t.n)} ml`;
      if (family === 'ud') return formatQty(t.n);
      return `${formatQty(t.n)} ${t.word}`;
    });
    return [...parts, ...loose].join(' + ');
  }

  function addShoppingItem(text, qty = '', cat = '') {
    const name = String(text || '').trim().slice(0, 200);
    qty = String(qty || '').trim();
    const dup = findPendingShop(name);
    if (dup) {
      const [sid, s] = dup;
      if (qty && qty !== s.qty) {
        s.qty = sumQtyTexts(s.qty, qty).slice(0, 60);
        cloudWrite(`shopping/${sid}`, 'PATCH', { qty: s.qty });
        return { status: 'updated', id: sid, item: s };
      }
      return { status: 'dup', id: sid, item: s };
    }
    const id = uid();
    const item = { text: name, qty: qty.slice(0, 60), cat: cat || guessShopCat(name), done: false, author: cfg.userName || 'Yo' };
    recordShopHistory(name);
    queueShopAddedNotice(name);
    data.shopping[id] = item;
    cloudWrite(`shopping/${id}`, 'PUT', item);
    return { status: 'added', id, item };
  }

  function shopAddSummary(added, already) {
    if (!added && !already) return 'No se seleccionó ninguno';
    const parts = [];
    if (added) parts.push(`🛒 ${added} añadido${added === 1 ? '' : 's'} a la compra`);
    if (already) parts.push(`${already} ya estaba${already === 1 ? '' : 'n'} en la lista`);
    return parts.join(' · ');
  }

  // ---------------- «EN CASA»: LUGAR, TIPO Y NIVEL ----------------
  // Cada producto: { name, author, addedAt, lugar?: nevera|despensa|congelador, cat?: sección, nivel?: 'poco' }.
  // Si no tiene lugar o sección guardados, la app los adivina (así lo antiguo también sale ordenado).
  const PANTRY_PLACES = [
    { key: 'nevera', label: 'Nevera', icon: '🧊' },
    { key: 'despensa', label: 'Despensa', icon: '🥫' },
    { key: 'congelador', label: 'Congelador', icon: '❄️' }
  ];
  const FRIDGE_PRODUCE_RE = /\b(lechuga|escarola|canonigo|rucula|espinaca|acelga|fresa|frambuesa|arandano|mora|uva|cereza|kiwi|champinon|seta|calabacin|pepino|pimiento|brocoli|coliflor|zanahoria|esparrago|apio|perejil|cilantro|albahaca|limon|lima)\b/;
  let pantryFilter = 'todo'; // todo | nevera | despensa | congelador | poco

  function guessPantryPlace(name, cat) {
    const s = norm(name);
    if (/\b(congelad\w*|helado\w*|hielo)\b/.test(s)) return 'congelador';
    if (cat === '🥛 Lácteos y Nevera' || cat === '🥩 Carne y Pescado') return 'nevera';
    if (cat === '🥦 Fruta y Verdura') {
      const sing = s.split(/\s+/).map(stemEs).join(' ');
      return FRIDGE_PRODUCE_RE.test(s) || FRIDGE_PRODUCE_RE.test(sing) ? 'nevera' : 'despensa';
    }
    return 'despensa';
  }
  function pantryCat(p) {
    return p && p.cat && SHOP_AISLES.some(a => a.name === p.cat) ? p.cat : guessShopCat(p?.name || '');
  }
  function pantryPlace(p) {
    return p && PANTRY_PLACES.some(x => x.key === p.lugar) ? p.lugar : guessPantryPlace(p?.name || '', pantryCat(p));
  }
  function placeInfo(key) { return PANTRY_PLACES.find(x => x.key === key) || PANTRY_PLACES[1]; }

  // Crea un producto en «En casa». Si se está viendo un lugar concreto, va a ese lugar.
  function addPantryItem(name, extra = {}) {
    const id = uid();
    const item = { name: String(name).trim().slice(0, 200), author: cfg.userName || 'Yo', addedAt: Date.now(), ...extra };
    if (!item.lugar && PANTRY_PLACES.some(x => x.key === pantryFilter)) item.lugar = pantryFilter;
    data.inventory.pantry[id] = item;
    cloudWrite(`inventory/pantry/${id}`, 'PUT', item);
    return id;
  }

  // Al marcar un artículo como comprado: entra en «En casa» (salvo Hogar).
  // Si ya estaba con «queda poco», vuelve a «hay». Devuelve el nombre o '' si no cambia nada.
  function addBoughtToPantry(shopId, item) {
    const name = String(item?.text || '').trim();
    if (!name) return '';
    const cat = item.cat || guessShopCat(name);
    if (cat === '🧼 Hogar') return '';
    const matches = findPantryMatches(name);
    if (matches.length) {
      let refilled = false;
      matches.forEach(([pid, p]) => {
        if (p.nivel === 'poco') {
          p.nivel = null;
          p.refillFrom = shopId;
          cloudWrite(`inventory/pantry/${pid}`, 'PATCH', { nivel: null, refillFrom: shopId });
          refilled = true;
        }
      });
      return refilled ? name : '';
    }
    addPantryItem(name, { fromShop: shopId, cat, lugar: guessPantryPlace(name, cat) });
    return name;
  }

  // Al devolver un artículo a pendiente: se deshace lo que hizo addBoughtToPantry.
  function removeUnboughtFromPantry(shopId) {
    let removed = false;
    Object.entries(data.inventory.pantry || {}).forEach(([pid, p]) => {
      if (p && p.fromShop === shopId) {
        delete data.inventory.pantry[pid];
        cloudWrite(`inventory/pantry/${pid}`, 'DELETE');
        removed = true;
      } else if (p && p.refillFrom === shopId) {
        p.nivel = 'poco';
        delete p.refillFrom;
        cloudWrite(`inventory/pantry/${pid}`, 'PATCH', { nivel: 'poco', refillFrom: null });
        removed = true;
      }
    });
    return removed;
  }

  function toggleQuickPantry(name) {
    const existing = findPantryMatches(name);
    if (existing.length) { markPantryOut(existing[0][0]); return; }
    const newId = addPantryItem(name);
    saveLocal();
    renderInventory();
    toast(`🥦 ${name} en ${placeInfo(pantryPlace(data.inventory.pantry[newId])).label.toLowerCase()}`);
  }

  // ---- Caducidad (opcional) de lo que hay en casa: p.caduca = 'AAAA-MM-DD' ----
  const EXPIRY_SOON_DAYS = 3;
  function daysUntil(dateKey) {
    const d = daysSince(dateKey);
    return d === null ? null : -d;
  }
  // '' | 'pronto' (hoy o en los próximos días) | 'caducado'
  function expiryLevel(p) {
    const left = p && p.caduca ? daysUntil(p.caduca) : null;
    if (left === null) return '';
    if (left < 0) return 'caducado';
    if (left <= EXPIRY_SOON_DAYS) return 'pronto';
    return '';
  }
  function expiryText(p) {
    const left = p && p.caduca ? daysUntil(p.caduca) : null;
    if (left === null) return '';
    if (left < 0) return left === -1 ? 'caducó ayer' : `caducado hace ${-left} días`;
    if (left === 0) return 'caduca hoy';
    if (left === 1) return 'caduca mañana';
    if (left <= EXPIRY_SOON_DAYS) return `caduca en ${left} días`;
    return `cad. ${new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short' }).format(parseDateKey(p.caduca))}`;
  }
  // Para ordenar: lo caducado y lo que caduca antes, arriba.
  function expirySortKey(p) {
    const left = p && p.caduca ? daysUntil(p.caduca) : null;
    return left === null ? 9999 : left;
  }

  function renderPantryList(entries) {
    const counts = { todo: entries.length, poco: 0, caduca: 0 };
    PANTRY_PLACES.forEach(pl => { counts[pl.key] = 0; });
    entries.forEach(([, p]) => {
      counts[pantryPlace(p)]++;
      if (p.nivel === 'poco') counts.poco++;
      if (expiryLevel(p)) counts.caduca++;
    });
    if (pantryFilter === 'poco' && !counts.poco) pantryFilter = 'todo';
    if (pantryFilter === 'caduca' && !counts.caduca) pantryFilter = 'todo';

    const filterEl = document.getElementById('pantryFilter');
    const filters = [
      { key: 'todo', label: 'Todo', icon: '🏠' },
      ...PANTRY_PLACES,
      ...(counts.poco ? [{ key: 'poco', label: 'Poco', icon: '⚠️' }] : []),
      ...(counts.caduca ? [{ key: 'caduca', label: 'Caduca', icon: '⏳' }] : [])
    ];
    filterEl.innerHTML = filters.map(f => `
      <button type="button" role="tab" class="pantry-place ${pantryFilter === f.key ? 'active' : ''} ${f.key === 'poco' || f.key === 'caduca' ? 'is-low' : ''}" data-pantry-filter="${f.key}" aria-selected="${pantryFilter === f.key}">
        <span class="pp-icon">${f.icon}</span><span class="pp-label">${esc(f.label)}</span><span class="pp-count">${counts[f.key] || 0}</span>
      </button>`).join('');
    filterEl.querySelectorAll('[data-pantry-filter]').forEach(b => {
      b.onclick = () => { pantryFilter = b.dataset.pantryFilter; renderInventory(); };
    });

    const place = PANTRY_PLACES.find(x => x.key === pantryFilter);
    document.getElementById('pantryInput').placeholder = place
      ? `Añadir a ${place.label.toLowerCase()}: huevos, pollo...`
      : 'Ej. huevos, patatas, pollo, arroz...';
    document.getElementById('pantryAddHint').textContent = place
      ? `Lo que añadas ahora irá a ${place.icon} ${place.label}.`
      : 'Separa varios con comas. La app adivina si va a la nevera, la despensa o el congelador.';

    const listEl = document.getElementById('pantryList');
    listEl.innerHTML = '';
    const shown = entries.filter(([, p]) =>
      pantryFilter === 'todo' ? true
        : pantryFilter === 'poco' ? p.nivel === 'poco'
          : pantryFilter === 'caduca' ? Boolean(expiryLevel(p))
            : pantryPlace(p) === pantryFilter);
    if (!shown.length) {
      listEl.innerHTML = `<div class="empty-msg">${entries.length
        ? 'Aquí no hay nada guardado.'
        : 'Aún no habéis apuntado nada. Lo que marquéis como comprado en la compra aparecerá aquí solo.'}</div>`;
      return;
    }

    SHOP_AISLES.forEach(aisle => {
      // Primero lo que caduca pronto (o ya caducó), luego lo que queda poco, luego por nombre.
      const items = shown.filter(([, p]) => pantryCat(p) === aisle.name)
        .sort((a, b) => (expiryLevel(a[1]) ? 0 : 1) - (expiryLevel(b[1]) ? 0 : 1)
          || expirySortKey(a[1]) - expirySortKey(b[1])
          || (a[1].nivel === 'poco' ? 0 : 1) - (b[1].nivel === 'poco' ? 0 : 1)
          || String(a[1].name || '').localeCompare(String(b[1].name || '')));
      if (!items.length) return;
      const group = document.createElement('div');
      group.className = 'aisle-group';
      group.innerHTML = `
        <div class="aisle-header" style="--aisle-color: ${aisle.color};">
          <span>${esc(aisle.name)}</span><span class="aisle-count">${items.length}</span>
        </div>`;
      items.forEach(([id, p]) => group.appendChild(buildPantryRow(id, p)));
      listEl.appendChild(group);
    });
  }

  function buildPantryRow(id, p) {
    const low = p.nivel === 'poco';
    const pl = placeInfo(pantryPlace(p));
    const days = p.addedAt ? daysSince(toDateKey(new Date(p.addedAt))) : null;
    const row = document.createElement('div');
    row.className = 'pantry-item' + (low ? ' is-low' : '') + (expiryLevel(p) === 'caducado' ? ' is-caducado' : '');
    row.innerHTML = `
      <div class="entry-main" role="button" tabindex="0" title="Editar">
        <div class="entry-title">${esc(p.name)}</div>
        <div class="entry-meta">
          ${PANTRY_PLACES.some(x => x.key === pantryFilter) ? '' : `<span>${pl.icon} ${esc(pl.label)}</span>`}
          ${days !== null && !p.caduca ? `<span>${esc(ageText(days))}</span>` : ''}
          ${p.caduca ? `<span class="pantry-expiry ${expiryLevel(p) ? 'is-' + expiryLevel(p) : ''}">⏳ ${esc(expiryText(p))}</span>` : ''}
          ${low ? '<span class="pantry-low-badge">⚠️ Queda poco</span>' : ''}
        </div>
      </div>
      <div class="pantry-level" aria-hidden="true"><span class="on"></span><span class="${low ? '' : 'on'}"></span><span class="${low ? '' : 'on'}"></span></div>
      <button type="button" class="btn btn-xs ${low ? 'btn-soft' : 'btn-ghost'}" data-act="low">${low ? '👍 Hay' : '🤏 Poco'}</button>
      <button type="button" class="btn btn-xs btn-ghost" data-act="out" title="Se acabó">🚫 Se acabó</button>
    `;
    const main = row.querySelector('.entry-main');
    main.onclick = () => openEditPantryModal(id);
    main.onkeydown = (e) => { if (e.key === 'Enter') openEditPantryModal(id); };
    row.querySelector('[data-act="low"]').onclick = () => (low ? setPantryLevel(id, null) : markPantryLow(id));
    row.querySelector('[data-act="out"]').onclick = () => markPantryOut(id);
    return row;
  }

  function setPantryLevel(id, nivel) {
    const p = data.inventory.pantry[id];
    if (!p) return;
    p.nivel = nivel || null;
    if (!p.nivel) delete p.nivel;
    cloudWrite(`inventory/pantry/${id}`, 'PATCH', { nivel: nivel || null });
    saveLocal();
    renderInventory();
  }

  // «Queda poco»: lo marca y pregunta si va a la compra.
  function markPantryLow(id) {
    const p = data.inventory.pantry[id];
    if (!p) return;
    setPantryLevel(id, 'poco');
    afterModalClosed(() => askAddToShopping([{ name: p.name, cat: pantryCat(p) }], {
      title: `🤏 Queda poco de ${p.name}`,
      onAlready: () => toast(`⚠️ Queda poco · ${p.name} ya está en la compra`)
    }));
  }

  // «Se acabó»: sale de «En casa» (con Deshacer) y pregunta si va a la compra.
  function markPantryOut(id) {
    const p = data.inventory.pantry[id];
    if (!p) return;
    const snapshot = { ...p };
    delete data.inventory.pantry[id];
    cloudWrite(`inventory/pantry/${id}`, 'DELETE');
    saveLocal();
    renderInventory();
    const restore = undoInventoryDelete('pantry', id, snapshot);
    const inList = Boolean(findPendingShop(p.name));
    // El «Deshacer» sale ya, por si se cierra la pregunta sin contestar.
    showUndoPopup(inList ? `🚫 ${p.name} se acabó · ya estaba en la compra` : `🚫 ${p.name} quitado de En casa`, restore);
    if (inList) return;
    afterModalClosed(() => askAddToShopping([{ name: p.name, cat: pantryCat(p) }], {
      title: `🚫 Se acabó: ${p.name}`,
      onDone: (addedIds) => {
        if (!addedIds.length) return;
        showUndoPopup(`🛒 ${p.name} añadido a la compra`, () => {
          addedIds.forEach(sid => { delete data.shopping[sid]; cloudWrite(`shopping/${sid}`, 'DELETE'); });
          restore();
          renderShopping();
        });
      }
    }));
  }

  // Abre algo justo después de cerrar una ventana, cuando el móvil ya ha hecho el «atrás» del historial.
  function afterModalClosed(fn) {
    let waited = 0;
    const tick = () => {
      if (ignoreNextPopCount > 0 && waited < 600) { waited += 30; setTimeout(tick, 30); return; }
      fn();
    };
    setTimeout(tick, 0); // siempre después de lo que se esté haciendo ahora (p. ej. cerrar la ventana)
  }

  // Pregunta si añadir a la compra. items: [{ name, cat }]. Lo que ya está en la lista no se pregunta.
  // opts: { title, intro, onAlready(), onDone(addedShopIds) }
  function askAddToShopping(items, opts = {}, skipHistory = false) {
    const pending = items.filter(it => it.name && !findPendingShop(it.name));
    const already = items.length - pending.length;
    if (!pending.length) { if (opts.onAlready) opts.onAlready(); else if (already) toast('🛒 Ya está en la lista de la compra'); return; }
    const single = pending.length === 1;
    let answered = false;
    const finish = (ids) => {
      if (answered) return;
      answered = true;
      if (opts.onDone) opts.onDone(ids);
      else if (ids.length) toast(shopAddSummary(ids.length, 0));
    };
    openModal(`
      <div class="modal-head">
        <h2>${esc(opts.title || '🛒 ¿A la compra?')}</h2>
        <button class="close-x" data-close-modal>✕</button>
      </div>
      <p style="margin-top:0;">${single
        ? `¿Añado <strong>${esc(pending[0].name)}</strong> a la lista de la compra?`
        : esc(opts.intro || '¿Añado estos productos a la lista de la compra?')}</p>
      ${single ? '' : `<div style="max-height:40vh; overflow-y:auto; margin-bottom:10px;">${pending.map((it, i) => `
        <label class="ing-check-row" style="margin:0; font-weight:500; color:var(--text); cursor:pointer;">
          <div class="row-gap" style="flex:1;">
            <input type="checkbox" class="check-box ask-shop-pick" data-idx="${i}" checked />
            <span>${esc(it.name)}</span>
          </div>
          <span class="cat-tag">${esc(it.cat || guessShopCat(it.name))}</span>
        </label>`).join('')}</div>`}
      ${already ? `<p class="settings-hint">${already === 1 ? '1 ya estaba' : `${already} ya estaban`} en la lista.</p>` : ''}
      <div class="row-gap" style="margin-top:12px;">
        <button type="button" class="btn btn-ghost" id="btnAskShopNo" style="flex:1;">No, gracias</button>
        <button type="button" class="btn btn-primary" id="btnAskShopYes" style="flex:1.4;">🛒 Sí, añadir</button>
      </div>
    `, { skipHistory, onRestore: () => askAddToShopping(items, opts, true) });

    // Cerrar con la ✕ o tocando fuera cuenta como «No».
    const prevClose = sheet.querySelector('[data-close-modal]');
    if (prevClose) prevClose.onclick = () => { closeModal(); finish([]); };
    document.getElementById('btnAskShopNo').onclick = () => { closeModal(); finish([]); };
    document.getElementById('btnAskShopYes').onclick = () => {
      const chosen = single ? pending : [...sheet.querySelectorAll('.ask-shop-pick:checked')].map(cb => pending[Number(cb.dataset.idx)]);
      const ids = [];
      chosen.forEach(it => {
        const res = addShoppingItem(it.name, '', it.cat || '');
        if (res.status === 'added') ids.push(res.id);
      });
      saveLocal();
      closeModal();
      renderShopping();
      finish(ids);
    };
  }

  function openEditPantryModal(id, skipHistory = false) {
    const p = data.inventory.pantry[id];
    if (!p) return;
    const cat = pantryCat(p);
    const lugar = pantryPlace(p);
    openModal(`
      <div class="modal-head">
        <h2>✏️ ${esc(p.name)}</h2>
        <button class="close-x" data-close-modal>✕</button>
      </div>
      <form id="pantryEditForm">
        <label>Producto</label>
        <input type="text" id="pantryEditName" value="${esc(p.name)}" maxlength="200" required />
        <label>Dónde está</label>
        <div class="seg-toggle" id="pantryEditPlace" style="grid-template-columns:repeat(3,1fr); margin-bottom:0;">
          ${PANTRY_PLACES.map(pl => `<button type="button" class="seg-btn ${pl.key === lugar ? 'active' : ''}" data-place="${pl.key}">${pl.icon} ${esc(pl.label)}</button>`).join('')}
        </div>
        <label>Tipo</label>
        <select id="pantryEditCat">
          ${SHOP_AISLES.map(a => `<option value="${esc(a.name)}" ${a.name === cat ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}
        </select>
        <label>Cuánto queda</label>
        <div class="seg-toggle" id="pantryEditLevel" style="grid-template-columns:1fr 1fr; margin-bottom:0;">
          <button type="button" class="seg-btn ${p.nivel === 'poco' ? '' : 'active'}" data-level="">👍 Hay</button>
          <button type="button" class="seg-btn ${p.nivel === 'poco' ? 'active' : ''}" data-level="poco">🤏 Queda poco</button>
        </div>
        <label>⏳ Caduca el (opcional)</label>
        <div class="row-gap">
          <input type="date" id="pantryEditCaduca" value="${esc(p.caduca || '')}" style="flex:1;" />
          <button type="button" class="btn btn-ghost btn-xs" id="btnPantryNoCaduca">Quitar</button>
        </div>
        <p class="settings-hint">${p.addedAt ? `En casa desde ${esc(ageText(daysSince(toDateKey(new Date(p.addedAt)))))}` : ''}${p.author ? ` · lo apuntó ${esc(p.author)}` : ''}</p>
        <div class="row-gap" style="margin-top:14px;">
          <button type="button" class="btn btn-ghost" id="btnPantryOut">🚫 Se acabó</button>
          <button type="submit" class="btn btn-primary" style="flex:1;">Guardar</button>
        </div>
      </form>
    `, { skipHistory, onRestore: () => openEditPantryModal(id, true) });

    let place = lugar;
    let level = p.nivel === 'poco' ? 'poco' : '';
    sheet.querySelectorAll('#pantryEditPlace [data-place]').forEach(b => {
      b.onclick = () => { place = b.dataset.place; sheet.querySelectorAll('#pantryEditPlace .seg-btn').forEach(x => x.classList.toggle('active', x === b)); };
    });
    sheet.querySelectorAll('#pantryEditLevel [data-level]').forEach(b => {
      b.onclick = () => { level = b.dataset.level; sheet.querySelectorAll('#pantryEditLevel .seg-btn').forEach(x => x.classList.toggle('active', x === b)); };
    });
    document.getElementById('btnPantryOut').onclick = () => { closeModal(); markPantryOut(id); };
    document.getElementById('btnPantryNoCaduca').onclick = () => { document.getElementById('pantryEditCaduca').value = ''; };
    document.getElementById('pantryEditForm').onsubmit = (e) => {
      e.preventDefault();
      const name = document.getElementById('pantryEditName').value.trim();
      if (!name) return;
      const newCat = document.getElementById('pantryEditCat').value;
      const becameLow = level === 'poco' && p.nivel !== 'poco';
      const caduca = /^\d{4}-\d{2}-\d{2}$/.test(document.getElementById('pantryEditCaduca').value) ? document.getElementById('pantryEditCaduca').value : null;
      const changes = { name, cat: newCat, lugar: place, nivel: level || null, caduca };
      Object.assign(p, changes);
      if (!p.nivel) delete p.nivel;
      if (!p.caduca) delete p.caduca;
      cloudWrite(`inventory/pantry/${id}`, 'PATCH', changes);
      if (newCat !== cat) learnShopCat(name, newCat);
      saveLocal();
      closeModal();
      renderInventory();
      if (becameLow) markPantryLow(id);
      else toast('Cambios guardados');
    };
  }

  document.getElementById('pantryForm').onsubmit = (e) => {
    e.preventDefault();
    const raw = document.getElementById('pantryInput').value.trim();
    if (!raw) return;
    const added = [], already = [];
    raw.split(',').map(s => s.trim()).filter(Boolean).forEach(name => {
      const matches = findPantryMatches(name);
      if (matches.length) {
        already.push(name);
        // Si quedaba poco y lo volvéis a apuntar, es que ya hay otra vez.
        matches.forEach(([pid, p]) => { if (p.nivel === 'poco') setPantryLevel(pid, null); });
      } else {
        addPantryItem(name);
        added.push(name);
      }
    });
    document.getElementById('pantryInput').value = '';
    saveLocal();
    renderInventory();
    if (added.length === 1 && !already.length) {
      const p = Object.values(data.inventory.pantry).find(x => x.name === added[0]);
      const pl = placeInfo(pantryPlace(p));
      toast(`${pl.icon} ${added[0]} en ${pl.label.toLowerCase()} · tócalo para cambiarlo`);
    } else if (added.length || already.length) {
      toast([added.length ? `🥦 ${added.length} añadido${added.length === 1 ? '' : 's'}` : '', already.length ? `${already.length} ya estaba${already.length === 1 ? '' : 'n'}` : ''].filter(Boolean).join(' · '));
    }
  };

  document.getElementById('cookableForm').onsubmit = (e) => {
    e.preventDefault();
    const title = document.getElementById('cookableInput').value.trim().slice(0, 200);
    if (!title) return;
    const id = uid();
    const item = { title, author: cfg.userName || 'Yo' };
    data.inventory.cookable[id] = item;
    saveLocal();
    cloudWrite(`inventory/cookable/${id}`, 'PUT', item);
    document.getElementById('cookableInput').value = '';
    renderInventory();
  };

  document.getElementById('btnNewCooked').onclick = () => openAddCookedModal();

  // ---------------- RENDER RECETAS (MULTI-TAG) ----------------
  function toggleRecipeFilterTag(tag) {
    const idx = state.recipeTags.indexOf(tag);
    if (idx >= 0) state.recipeTags.splice(idx, 1);
    else state.recipeTags.push(tag);
    renderRecipes();
  }

  function renderRecipes() {
    const usageMap = getTagUsageMap();
    const usedTags = Array.from(usageMap.keys()).sort((a, b) => (usageMap.get(b) - usageMap.get(a)) || a.localeCompare(b));
    const quickTags = [...new Set([...state.recipeTags, ...usedTags])];

    const summaryEl = document.getElementById('recipeFilterSummary');
    const clearBtn = document.getElementById('btnClearRecipeTags');
    const toggleAllBtn = document.getElementById('btnToggleAllRecipeTags');
    const drawerEl = document.getElementById('recipeTagDrawer');
    const chipsEl = document.getElementById('recipeTagChips');

    summaryEl.textContent = state.recipeTags.length
      ? `Filtrando por ${state.recipeTags.length} tag${state.recipeTags.length === 1 ? '' : 's'}`
      : 'Filtrar por tags (puedes elegir varios)';
    clearBtn.style.display = state.recipeTags.length ? 'inline-flex' : 'none';
    toggleAllBtn.textContent = state.showAllRecipeTags ? '🏷️ Ocultar tags' : '🏷️ Todos los tags';

    chipsEl.innerHTML = '';
    if (quickTags.length === 0) {
      const hint = document.createElement('span');
      hint.style.cssText = 'font-size:0.78rem; color:var(--muted); padding:4px 0;';
      hint.textContent = 'Aún no hay tags asignados en tus recetas.';
      chipsEl.appendChild(hint);
    } else {
      quickTags.forEach(tag => {
        const isActive = state.recipeTags.includes(tag);
        const cnt = usageMap.get(tag) || 0;
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'chip' + (isActive ? ' active' : '');
        chip.textContent = `${tag}${cnt ? ` (${cnt})` : ''}`;
        chip.onclick = () => toggleRecipeFilterTag(tag);
        chipsEl.appendChild(chip);
      });
    }

    if (state.showAllRecipeTags) {
      drawerEl.style.display = 'block';
      drawerEl.innerHTML = '';
      const custom = getCustomTags();
      const groups = custom.length
        ? [...RECIPE_TAG_GROUPS, { label: 'Personalizados', tags: custom }]
        : RECIPE_TAG_GROUPS;

      groups.forEach(grp => {
        const gt = document.createElement('div');
        gt.className = 'tag-group-title';
        gt.textContent = grp.label;
        drawerEl.appendChild(gt);

        const cloud = document.createElement('div');
        cloud.className = 'tag-picker-cloud';
        grp.tags.forEach(tag => {
          const isActive = state.recipeTags.includes(tag);
          const cnt = usageMap.get(tag) || 0;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'tag-pick-btn' + (isActive ? ' active' : '');
          btn.textContent = (isActive ? '✓ ' : '') + tag + (cnt ? ` (${cnt})` : '');
          btn.onclick = () => toggleRecipeFilterTag(tag);
          cloud.appendChild(btn);
        });
        drawerEl.appendChild(cloud);
      });
    } else {
      drawerEl.style.display = 'none';
    }

    const q = norm(state.recipeSearch);
    const favOnly = Boolean(state.recipeFavOnly);
    const favBtn = document.getElementById('btnRecipeFavs');
    favBtn.classList.toggle('active', favOnly);
    favBtn.setAttribute('aria-pressed', String(favOnly));
    const last = lastMadeMap();
    const list = Object.entries(data.recipes || {}).filter(([, r]) => {
      if (favOnly && !r.favorita) return false;
      const rTags = getRecipeTags(r);
      const matchTags = state.recipeTags.every(t => rTags.includes(t));
      const ingText = norm((r.ingredients || []).map(formatIng).join(' '));
      const tagText = norm(rTags.join(' '));
      const matchQ = !q || norm(r.title).includes(q) || ingText.includes(q) || tagText.includes(q);
      return matchTags && matchQ;
    });
    // Orden: A–Z, «hace más tiempo» (lo que nunca se ha hecho, primero) o «hechas hace poco».
    const sort = cfg.recipeSort || 'nombre';
    document.getElementById('recipeSort').value = sort;
    list.sort((a, b) => {
      const la = last[a[0]] || '', lb = last[b[0]] || '';
      if (sort === 'antigua' && la !== lb) return la < lb ? -1 : 1;
      if (sort === 'reciente' && la !== lb) return la > lb ? -1 : 1;
      return String(a[1].title || '').localeCompare(String(b[1].title || ''));
    });

    const grid = document.getElementById('recipesGrid');
    grid.innerHTML = '';
    if (list.length === 0) {
      grid.innerHTML = `<div class="empty-msg" style="grid-column:1/-1;">
        ${favOnly && !state.recipeTags.length && !q
          ? 'Aún no hay favoritas. Abre una receta y pulsa «☆ Favorita».'
          : (state.recipeTags.length || q || favOnly)
          ? 'No hay recetas que coincidan con esa búsqueda o combinación de tags.'
          : 'No hay recetas aquí todavía. ¡Pulsa "+ Nueva" para añadir tu primera receta!'}
      </div>`;
      return;
    }

    list.forEach(([id, r]) => {
      const rTags = getRecipeTags(r);
      const visibleTags = rTags.slice(0, 3);
      const extraCount = rTags.length - visibleTags.length;

      const card = document.createElement('div');
      card.className = 'recipe-card';
      card.innerHTML = `
        ${r.image
          ? `<img class="recipe-thumb" src="${esc(r.image)}" alt="${esc(r.title)}" loading="lazy" />`
          : `<div class="recipe-thumb">🍲</div>`}
        <div class="recipe-body">
          <div>
            <div class="recipe-name">${r.favorita ? '⭐ ' : ''}${esc(r.title)}</div>
            ${r.time ? `<div class="recipe-sub">⏱️ ${esc(r.time)}</div>` : ''}
            <div class="recipe-sub">🕒 ${esc(lastMadeText(last[id]))}</div>
          </div>
          <div class="recipe-tags-wrap">
            ${visibleTags.map(t => `<span class="recipe-tag-badge">${esc(t)}</span>`).join('')}
            ${extraCount > 0 ? `<span class="recipe-tag-badge neutral">+${extraCount}</span>` : ''}
          </div>
        </div>
      `;
      card.onclick = () => openRecipeDetail(id);
      grid.appendChild(card);
    });
  }

  // Última vez que cada receta estuvo en el calendario (hasta hoy): { recipeId: 'AAAA-MM-DD' }.
  function lastMadeMap() {
    const today = toDateKey(new Date());
    const out = {};
    Object.entries(data.calendar || {}).forEach(([day, slots]) => {
      if (day > today || !slots) return;
      ['desayuno', 'comida', 'cena'].forEach(s => Object.values(slots[s] || {}).forEach(e => {
        if (e && e.recipeId && (!out[e.recipeId] || out[e.recipeId] < day)) out[e.recipeId] = day;
      }));
    });
    return out;
  }
  function lastMadeText(dateKey) {
    if (!dateKey) return 'nunca en el calendario';
    const days = daysSince(dateKey);
    if (days === 0) return 'hoy';
    if (days === 1) return 'ayer';
    if (days < 60) return `hace ${days} días`;
    return `hace ${Math.round(days / 30)} meses`;
  }

  document.getElementById('btnRecipeFavs').onclick = () => {
    state.recipeFavOnly = !state.recipeFavOnly;
    renderRecipes();
  };
  document.getElementById('recipeSort').onchange = (e) => {
    cfg.recipeSort = e.target.value;
    saveCfg();
    renderRecipes();
  };

  document.getElementById('recipeSearch').oninput = (e) => {
    state.recipeSearch = e.target.value;
    renderRecipes();
  };
  document.getElementById('btnClearRecipeTags').onclick = () => {
    state.recipeTags = [];
    renderRecipes();
  };
  document.getElementById('btnToggleAllRecipeTags').onclick = () => {
    navigateState({ showAllRecipeTags: !state.showAllRecipeTags });
  };
  document.getElementById('btnNewRecipe').onclick = () => openRecipeForm();

  // ---------------- MODALES (INTEGRADOS CON ATRÁS) ----------------
  const overlay = document.getElementById('modalOverlay');
  const sheet = document.getElementById('modalSheet');

  function closeModalUIOnly() {
    overlay.classList.remove('open');
    sheet.innerHTML = '';
    if (sheet.classList.contains('cook-sheet')) { sheet.classList.remove('cook-sheet'); setCookWakeLock(false); }
    currentModalDepth = 0;
    currentModalRestore = null;
    modalRestoreStack = [];
  }

  function openModal(html, opts = {}) {
    const { skipHistory = false, onRestore = null } = opts;

    if (!skipHistory) {
      if (currentModalDepth === 0) {
        modalRestoreStack = [];
        currentModalDepth = 1;
        currentModalRestore = onRestore;
        pushAppHistory(1);
      } else {
        modalRestoreStack.push(currentModalRestore);
        currentModalDepth++;
        currentModalRestore = onRestore;
        pushAppHistory(currentModalDepth);
      }
    } else {
      currentModalRestore = onRestore;
    }

    // El modo cocina usa la ventana a pantalla completa; cualquier otra ventana vuelve a la normal.
    if (sheet.classList.contains('cook-sheet')) { sheet.classList.remove('cook-sheet'); setCookWakeLock(false); }
    sheet.innerHTML = html;
    overlay.classList.add('open');
    const closeBtn = sheet.querySelector('[data-close-modal]');
    if (closeBtn) closeBtn.onclick = closeModal;
  }

  function closeModal() {
    const steps = currentModalDepth;
    closeModalUIOnly();
    if (steps > 0) {
      ignoreNextPopCount++;
      try { history.go(-steps); } catch (e) { ignoreNextPopCount = 0; }
    }
  }

  overlay.onclick = (e) => { if (e.target === overlay) closeModal(); };

  function openAddCalendarModal(dateKey, slotKey, skipHistory = false) {
    const slotInfo = SLOTS.find(s => s.key === slotKey);
    const isTask = slotKey === 'tareas';

    if (isTask) {
      openModal(`
        <div class="modal-head">
          <h2>${slotInfo.icon} Añadir a ${slotInfo.label}</h2>
          <button class="close-x" data-close-modal>✕</button>
        </div>
        <form id="calAddForm">
          <label>Tarea o recordatorio</label>
          <input type="text" id="calTaskText" placeholder="Ej. Poner garbanzos en agua" maxlength="300" required />
          <label>Hora aproximada (opcional)</label>
          <input type="time" id="calTaskTime" />
          <label class="switch-row" id="calTaskAvisarRow" style="display:none; margin-top:10px;">
            <span style="font-size:0.85rem;">🔔 Avisar a la familia a esa hora</span>
            <input type="checkbox" id="calTaskAvisar" checked />
          </label>
          <div class="row-gap" style="align-items:flex-end;">
            <div style="flex:1;">
              <label>🔁 Repetir</label>
              <select id="calTaskRepeat">
                ${Object.entries(REPEAT_OPTIONS).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}
              </select>
            </div>
            <div style="flex:1;" id="calTaskUntilWrap" hidden>
              <label>Hasta el</label>
              <input type="date" id="calTaskUntil" min="${esc(dateKey)}" value="${esc(addMonthsKey(dateKey, 3))}" />
            </div>
          </div>
          <div style="margin-top:16px;">
            <button type="submit" class="btn btn-primary btn-block">Guardar en el calendario</button>
          </div>
        </form>
      `, {
        skipHistory,
        onRestore: () => openAddCalendarModal(dateKey, slotKey, true)
      });

      const taskTimeEl = document.getElementById('calTaskTime');
      const avisarRow = document.getElementById('calTaskAvisarRow');
      taskTimeEl.oninput = () => { avisarRow.style.display = (taskTimeEl.value && isCloudEnabled()) ? 'flex' : 'none'; };
      const repeatEl = document.getElementById('calTaskRepeat');
      repeatEl.onchange = () => { document.getElementById('calTaskUntilWrap').hidden = repeatEl.value === 'no'; };

      document.getElementById('calAddForm').onsubmit = (e) => {
        e.preventDefault();
        const text = document.getElementById('calTaskText').value.trim();
        if (!text) return;
        const repeat = repeatEl.value;
        const days = repeat === 'no' ? [dateKey] : repeatDates(dateKey, repeat, document.getElementById('calTaskUntil').value);
        const serie = days.length > 1 ? uid() : '';
        const updates = {};
        const created = [];
        days.forEach(day => {
          const id = uid();
          const entry = {
            text,
            time: document.getElementById('calTaskTime').value,
            avisar: document.getElementById('calTaskAvisar').checked,
            done: false,
            author: cfg.userName || 'Yo',
            authorClientId: MY_CLIENT_ID
          };
          if (serie) { entry.serie = serie; entry.repite = repeat; }
          data.calendar[day] = data.calendar[day] || {};
          data.calendar[day].tareas = data.calendar[day].tareas || {};
          data.calendar[day].tareas[id] = entry;
          updates[`calendar/${day}/tareas/${id}`] = entry;
          created.push([day, id, entry]);
        });
        saveLocal();
        if (created.length === 1) cloudWrite(`calendar/${dateKey}/tareas/${created[0][1]}`, 'PUT', created[0][2]);
        else cloudWrite('', 'PATCH', updates);
        created.forEach(([day, id, entry]) => syncTaskReminder(day, id, entry));

        emitNotification({
          kind: 'task_created',
          title: created.length > 1 ? `${text} (🔁 ${REPEAT_OPTIONS[repeat].toLowerCase()})` : text,
          date: dateKey,
          slot: 'tareas',
          targetAuthor: '',
          targetClientId: ''
        });

        closeModal();
        renderCalendar();
        toast(created.length > 1 ? `🔁 Añadida ${created.length} veces, hasta el ${new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long' }).format(parseDateKey(created[created.length - 1][0]))}` : 'Añadido al calendario');
      };
      return;
    }

    const allRecipes = Object.entries(data.recipes || {})
      .sort((a, b) => a[1].title.localeCompare(b[1].title));
    const usageMap = getTagUsageMap();
    const usedTags = Array.from(usageMap.keys()).sort((a, b) => (usageMap.get(b) - usageMap.get(a)) || a.localeCompare(b));

    let searchQuery = '';
    let activeTags = [];
    let selectedRecipeId = '';
    let showAllPickerTags = false;

    openModal(`
      <div class="modal-head">
        <h2>${slotInfo.icon} Añadir a ${slotInfo.label}</h2>
        <button class="close-x" data-close-modal>✕</button>
      </div>
      <form id="calAddForm">
        <label style="margin-top:0;">Elegir receta guardada (busca por nombre, ingrediente o tags)</label>
        <div class="cal-rec-box">
          <input type="search" id="calRecSearch" placeholder="🔍 Buscar receta o tag..." autocomplete="off" />
          <div class="row-gap" style="justify-content:space-between; margin-top:8px; margin-bottom:4px;">
            <span id="calTagStatus" style="font-size:0.74rem; color:var(--muted); font-weight:600;">Filtrar por tags</span>
            <div class="row-gap" style="gap:5px;">
              <button type="button" class="btn btn-ghost btn-xs" id="btnCalClearTags" style="display:none;">✕ Limpiar</button>
              <button type="button" class="btn btn-soft btn-xs" id="btnCalAllTags">🏷️ Todos</button>
            </div>
          </div>
          <div class="chips" id="calRecTagChips" style="margin-bottom:2px;"></div>
          <div class="tag-drawer" id="calRecTagDrawer" style="display:none; margin-top:6px; margin-bottom:4px;"></div>
          <div class="cal-rec-list" id="calRecResults"></div>
        </div>

        <label>Plato a agendar (puedes editarlo o escribir comida libre)</label>
        <input type="text" id="calMealTitle" placeholder="Ej. Tortilla francesa con ensalada" />
        <div id="calLinkedWrap" style="display:none;"></div>
        ${dinersFieldHtml('calMealDiners', cfg.comensales || '')}

        <div style="margin-top:16px;">
          <button type="submit" class="btn btn-primary btn-block">Guardar en el calendario</button>
        </div>
      </form>
    `, {
      skipHistory,
      onRestore: () => openAddCalendarModal(dateKey, slotKey, true)
    });

    const searchInp = document.getElementById('calRecSearch');
    const chipsEl = document.getElementById('calRecTagChips');
    const drawerEl = document.getElementById('calRecTagDrawer');
    const resultsEl = document.getElementById('calRecResults');
    const mealTitleInp = document.getElementById('calMealTitle');
    const linkedWrap = document.getElementById('calLinkedWrap');
    const clearTagsBtn = document.getElementById('btnCalClearTags');
    const allTagsBtn = document.getElementById('btnCalAllTags');
    const tagStatusEl = document.getElementById('calTagStatus');

    function togglePickerTag(tag) {
      const idx = activeTags.indexOf(tag);
      if (idx >= 0) activeTags.splice(idx, 1);
      else activeTags.push(tag);
      renderPicker();
    }

    function renderLinkedBadge() {
      if (selectedRecipeId && data.recipes[selectedRecipeId]) {
        linkedWrap.style.display = 'block';
        linkedWrap.innerHTML = `
          <span class="cal-linked-pill">
            <span>📖 Vinculada a: ${esc(data.recipes[selectedRecipeId].title)}</span>
            <button type="button" id="btnUnlinkRec" title="Desvincular receta">✕</button>
          </span>
        `;
        document.getElementById('btnUnlinkRec').onclick = () => {
          selectedRecipeId = '';
          renderLinkedBadge();
          renderRecipeList();
        };
      } else {
        linkedWrap.style.display = 'none';
        linkedWrap.innerHTML = '';
      }
    }

    function renderRecipeList() {
      const q = norm(searchQuery);
      const filtered = allRecipes.filter(([, r]) => {
        const rTags = getRecipeTags(r);
        const matchTags = activeTags.every(t => rTags.includes(t));
        const ingText = norm((r.ingredients || []).map(formatIng).join(' '));
        const tagText = norm(rTags.join(' '));
        const matchQ = !q || norm(r.title).includes(q) || ingText.includes(q) || tagText.includes(q);
        return matchTags && matchQ;
      });

      resultsEl.innerHTML = '';
      if (allRecipes.length === 0) {
        resultsEl.innerHTML = '<div class="empty-msg" style="padding:8px;">No tienes recetas guardadas aún. Escribe el plato abajo.</div>';
        return;
      }
      if (filtered.length === 0) {
        resultsEl.innerHTML = '<div class="empty-msg" style="padding:8px;">Ninguna receta coincide con la búsqueda o tags elegidos.</div>';
        return;
      }

      filtered.forEach(([id, r]) => {
        const itemEl = document.createElement('div');
        itemEl.className = 'cal-rec-item' + (id === selectedRecipeId ? ' selected' : '');
        itemEl.innerHTML = `
          <div class="cal-rec-title">
            <span>${id === selectedRecipeId ? '✅ ' : '📖 '}${esc(r.title)}</span>
            ${r.time ? `<span style="font-size:0.73rem; color:var(--muted); font-weight:600; white-space:nowrap;">⏱️ ${esc(r.time)}</span>` : ''}
          </div>
        `;
        itemEl.onclick = () => {
          selectedRecipeId = id;
          mealTitleInp.value = r.title;
          renderLinkedBadge();
          renderRecipeList();
        };
        resultsEl.appendChild(itemEl);
      });
    }

    function renderPicker() {
      tagStatusEl.textContent = activeTags.length
        ? `${activeTags.length} tag${activeTags.length === 1 ? '' : 's'} activo${activeTags.length === 1 ? '' : 's'}`
        : 'Filtrar por tags';
      clearTagsBtn.style.display = activeTags.length ? 'inline-flex' : 'none';
      allTagsBtn.textContent = showAllPickerTags ? '🏷️ Ocultar' : '🏷️ Todos';

      const quickList = [...new Set([...activeTags, ...usedTags])];
      chipsEl.innerHTML = '';
      if (quickList.length === 0) {
        chipsEl.innerHTML = '<span style="font-size:0.75rem; color:var(--muted);">Sin tags creados todavía</span>';
      } else {
        quickList.forEach(tag => {
          const isActive = activeTags.includes(tag);
          const cnt = usageMap.get(tag) || 0;
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = 'chip' + (isActive ? ' active' : '');
          chip.textContent = `${tag}${cnt ? ` (${cnt})` : ''}`;
          chip.onclick = () => togglePickerTag(tag);
          chipsEl.appendChild(chip);
        });
      }

      if (showAllPickerTags) {
        drawerEl.style.display = 'block';
        drawerEl.innerHTML = '';
        const custom = getCustomTags();
        const groups = custom.length
          ? [...RECIPE_TAG_GROUPS, { label: 'Personalizados', tags: custom }]
          : RECIPE_TAG_GROUPS;

        groups.forEach(grp => {
          const gt = document.createElement('div');
          gt.className = 'tag-group-title';
          gt.textContent = grp.label;
          drawerEl.appendChild(gt);

          const cloud = document.createElement('div');
          cloud.className = 'tag-picker-cloud';
          grp.tags.forEach(tag => {
            const isActive = activeTags.includes(tag);
            const cnt = usageMap.get(tag) || 0;
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'tag-pick-btn' + (isActive ? ' active' : '');
            btn.textContent = (isActive ? '✓ ' : '') + tag + (cnt ? ` (${cnt})` : '');
            btn.onclick = () => togglePickerTag(tag);
            cloud.appendChild(btn);
          });
          drawerEl.appendChild(cloud);
        });
      } else {
        drawerEl.style.display = 'none';
      }

      renderRecipeList();
    }

    searchInp.oninput = (e) => {
      searchQuery = e.target.value;
      renderRecipeList();
    };
    clearTagsBtn.onclick = () => {
      activeTags = [];
      renderPicker();
    };
    allTagsBtn.onclick = () => {
      showAllPickerTags = !showAllPickerTags;
      renderPicker();
    };

    renderPicker();
    renderLinkedBadge();

    document.getElementById('calAddForm').onsubmit = (e) => {
      e.preventDefault();
      const title = mealTitleInp.value.trim() || (selectedRecipeId && data.recipes[selectedRecipeId]?.title);
      if (!title) {
        toast('Escribe un plato o selecciona una receta');
        return;
      }

      const id = uid();
      data.calendar[dateKey] = data.calendar[dateKey] || {};
      data.calendar[dateKey][slotKey] = data.calendar[dateKey][slotKey] || {};
      const entry = {
        title,
        recipeId: selectedRecipeId || '',
        author: cfg.userName || 'Yo',
        authorClientId: MY_CLIENT_ID
      };
      const diners = readDiners('calMealDiners');
      if (diners) entry.comensales = diners;

      data.calendar[dateKey][slotKey][id] = entry;
      saveLocal();
      cloudWrite(`calendar/${dateKey}/${slotKey}/${id}`, 'PUT', entry);
      emitNotification({ kind: 'meal_added', title, date: dateKey, slot: slotKey, targetAuthor: '', targetClientId: '' });
      closeModal();
      renderCalendar();
      toast('Añadido al calendario');
    };
  }

  function openAddCookedModal(defaultTitle = '', recipeId = '', skipHistory = false, onSaved = null) {
    const recipeOptions = Object.entries(data.recipes || {})
      .sort((a, b) => a[1].title.localeCompare(b[1].title))
      .map(([id, r]) => `<option value="${esc(id)}" ${id === recipeId ? 'selected' : ''}>${esc(r.title)}</option>`)
      .join('');

    openModal(`
      <div class="modal-head">
        <h2>🍱 Añadir plato hecho</h2>
        <button class="close-x" data-close-modal>✕</button>
      </div>
      <form id="cookedForm">
        ${!defaultTitle ? `
          <label>De tus recetas (opcional)</label>
          <select id="cookedRecPick">
            <option value="">-- Escribir plato libre --</option>
            ${recipeOptions}
          </select>
        ` : ''}
        <label>Plato cocinado</label>
        <input type="text" id="cookedTitle" value="${esc(defaultTitle)}" placeholder="Ej. Lentejas estofadas" maxlength="200" required />
        <div class="row-gap">
          <div style="flex:1;">
            <label>Dónde se guarda</label>
            <select id="cookedLoc">
              <option value="Nevera">🧊 Nevera</option>
              <option value="Congelador">❄️ Congelador</option>
            </select>
          </div>
          <div style="width:110px;">
            <label>Raciones</label>
            <input type="number" id="cookedPortions" value="2" min="1" max="30" required />
          </div>
        </div>
        <div id="cookedUsedWrap"></div>
        <div style="margin-top:16px;">
          <button type="submit" class="btn btn-primary btn-block">Guardar en platos hechos</button>
        </div>
      </form>
    `, {
      skipHistory,
      onRestore: () => openAddCookedModal(defaultTitle, recipeId, true, onSaved)
    });

    const sel = document.getElementById('cookedRecPick');

    // «¿Se ha terminado algo?»: ingredientes de la receta que están en «En casa», sin marcar.
    const usedWrap = document.getElementById('cookedUsedWrap');
    const renderUsedIngredients = (recId) => {
      const r = recId && data.recipes[recId];
      const ingNames = r ? (r.ingredients || []).map(getIngName).filter(Boolean) : [];
      const hits = Object.entries(data.inventory.pantry || {})
        .filter(([, p]) => p && ingNames.some(n => sameProduct(p.name, n)));
      if (!hits.length) {
        usedWrap.innerHTML = '';
        return;
      }
      usedWrap.innerHTML = `
        <label style="margin-top:12px;">¿Se ha terminado algo?</label>
        <p style="margin:0 0 6px; font-size:0.85rem; color:var(--muted);">
          Marca lo que ya no queda en casa. Lo demás se queda en «🥦 En casa».
        </p>
        ${hits.map(([pid, p]) => `
          <label class="ing-check-row" style="margin:0; font-weight:500; color:var(--text); cursor:pointer;">
            <div class="row-gap" style="flex:1;">
              <input type="checkbox" class="check-box used-pick" data-pantry-id="${esc(pid)}" />
              <span>${esc(p.name)}</span>
            </div>
          </label>
        `).join('')}
      `;
    };
    renderUsedIngredients(sel ? sel.value : recipeId);

    if (sel) {
      sel.onchange = () => {
        if (sel.value && data.recipes[sel.value]) {
          document.getElementById('cookedTitle').value = data.recipes[sel.value].title;
        }
        renderUsedIngredients(sel.value);
      };
    }

    document.getElementById('cookedForm').onsubmit = (e) => {
      e.preventDefault();
      const id = uid();
      const chosenRec = sel ? sel.value : recipeId;
      const item = {
        title: document.getElementById('cookedTitle').value.trim().slice(0, 200),
        recipeId: chosenRec || '',
        location: document.getElementById('cookedLoc').value,
        portions: Number(document.getElementById('cookedPortions').value) || 1,
        date: toDateKey(new Date()),
        author: cfg.userName || 'Yo'
      };
      data.inventory.cooked[id] = item;
      const usedItems = [];
      usedWrap.querySelectorAll('.used-pick:checked').forEach(cb => {
        const pid = cb.dataset.pantryId;
        const p = data.inventory.pantry[pid];
        if (p) {
          usedItems.push({ name: p.name, cat: pantryCat(p) });
          delete data.inventory.pantry[pid];
          cloudWrite(`inventory/pantry/${pid}`, 'DELETE');
        }
      });
      const usedUp = usedItems.length;
      if (usedUp) {
        afterModalClosed(() => askAddToShopping(usedItems, {
          title: '🚫 Se ha terminado',
          intro: 'Se ha terminado al cocinar. ¿Lo añado a la compra?',
          onAlready: () => {}
        }));
      }
      if (typeof onSaved === 'function') onSaved(id, item);
      saveLocal();
      cloudWrite(`inventory/cooked/${id}`, 'PUT', item);
      emitNotification({ kind: 'cooked_added', title: item.title, portions: item.portions, location: item.location, targetAuthor: '', targetClientId: '' });
      closeModal();
      renderInventory();
      toast(usedUp ? `Guardado en Platos hechos · ${usedUp} quitado${usedUp === 1 ? '' : 's'} de En casa` : 'Guardado en Platos hechos');
    };
  }

  // ---- Raciones: recalcular cantidades ----
  // «300» → 300, «1/2» → 0,5, «1,5» → 1,5, «1 1/2» → 1,5. Lo que no es un número devuelve null.
  function parseQty(str) {
    const s = String(str || '').trim().replace(',', '.');
    let m = s.match(/^(\d+)\s+(\d+)\/(\d+)$/);
    if (m) return Number(m[1]) + Number(m[2]) / Number(m[3]);
    m = s.match(/^(\d+)\/(\d+)$/);
    if (m) return Number(m[2]) ? Number(m[1]) / Number(m[2]) : null;
    return /^\d+(\.\d+)?$/.test(s) ? Number(s) : null;
  }
  function formatQty(n) {
    const r = Math.round(n * 100) / 100;
    return String(r).replace('.', ',');
  }
  function scaleIng(ing, factor) {
    const o = normalizeIng(ing);
    if (!factor || factor === 1 || o.unit === 'al gusto') return o;
    const n = parseQty(o.qty);
    return n === null ? o : { ...o, qty: formatQty(n * factor) };
  }

  function openRecipeDetail(id, skipHistory = false, servings = null) {
    const r = data.recipes[id];
    if (!r) return;
    const rTags = getRecipeTags(r);
    // Con raciones: «Para N personas». Sin raciones: multiplicar (×1, ×1,5, ×2...).
    const base = Number(r.raciones) > 0 ? Number(r.raciones) : null;
    let amount = servings || base || 1;
    const factor = () => base ? amount / base : amount;
    const ingListHtml = () => (r.ingredients || []).map(i => `<li>${esc(formatIng(scaleIng(i, factor())))}</li>`).join('');
    const servingsLabel = () => base ? `👥 Para <strong>${amount}</strong> ${amount === 1 ? 'persona' : 'personas'}` : `✖️ Cantidades <strong>×${formatQty(amount)}</strong>`;
    openModal(`
      <div class="modal-head">
        <h2>📖 ${esc(r.title)}</h2>
        <button class="close-x" data-close-modal>✕</button>
      </div>
      ${r.image ? `<img class="preview-img" src="${esc(r.image)}" alt="${esc(r.title)}" style="margin-top:0; margin-bottom:10px;" />` : ''}
      <div style="font-size:0.85rem; color:var(--muted); margin-bottom:8px;">
        ${r.time ? `⏱️ ${esc(r.time)}` : ''}
        ${r.author ? `${r.time ? ' · ' : ''}por ${esc(r.author)}` : ''}
      </div>
      ${rTags.length ? `
        <div class="recipe-tags-wrap" style="margin-top:0; margin-bottom:12px;">
          ${rTags.map(t => `<span class="recipe-tag-badge">${esc(t)}</span>`).join('')}
        </div>
      ` : ''}
      <div style="display:flex; flex-direction:column; gap:8px; margin-bottom:14px;">
        <button class="btn btn-primary btn-block" id="btnScheduleRec">📅 Programar en calendario</button>
        ${(r.ingredients && r.ingredients.length) || r.steps ? `<button class="btn btn-soft btn-block" id="btnCookMode">👩‍🍳 Modo cocina</button>` : ''}
        ${(r.ingredients && r.ingredients.length) ? `<button class="btn btn-soft btn-block" id="btnSendIngShop">🛒 Enviar ingredientes a la compra</button>` : ''}
      </div>
      <div class="row-gap" style="justify-content:space-between; flex-wrap:wrap;">
        <strong>Ingredientes:</strong>
        ${(r.ingredients && r.ingredients.length) ? `
          <div class="servings-stepper">
            <button type="button" class="btn btn-ghost btn-xs" id="btnServLess" aria-label="Menos">−</button>
            <span id="servLabel">${servingsLabel()}</span>
            <button type="button" class="btn btn-ghost btn-xs" id="btnServMore" aria-label="Más">+</button>
          </div>` : ''}
      </div>
      <ul id="recIngList" style="margin:6px 0 14px; padding-left:20px; font-size:0.92rem;">${ingListHtml() || '<li>Sin ingredientes especificados</li>'}</ul>
      <strong>Preparación:</strong>
      <p style="white-space:pre-line; font-size:0.92rem; margin:6px 0 16px;">${esc(r.steps || 'Sin instrucciones.')}</p>
      <div class="row-gap">
        <button class="btn ${r.favorita ? 'btn-soft' : 'btn-ghost'}" id="btnFavRec" aria-pressed="${r.favorita ? 'true' : 'false'}">${r.favorita ? '⭐ Favorita' : '☆ Favorita'}</button>
        <button class="btn btn-ghost" id="btnEditRec" style="flex:1;">✏️ Editar</button>
        <button class="btn btn-danger" id="btnDelRec">🗑️ Eliminar</button>
      </div>
    `, {
      skipHistory,
      onRestore: () => openRecipeDetail(id, true, amount)
    });

    const less = document.getElementById('btnServLess');
    const more = document.getElementById('btnServMore');
    const refreshServings = () => {
      document.getElementById('servLabel').innerHTML = servingsLabel();
      document.getElementById('recIngList').innerHTML = ingListHtml();
    };
    if (less) less.onclick = () => { amount = base ? Math.max(1, amount - 1) : Math.max(0.5, amount - 0.5); refreshServings(); };
    if (more) more.onclick = () => { amount = base ? Math.min(40, amount + 1) : Math.min(10, amount + 0.5); refreshServings(); };

    document.getElementById('btnScheduleRec').onclick = () => openQuickScheduleModal(r.title, id);
    const btnCook = document.getElementById('btnCookMode');
    if (btnCook) btnCook.onclick = () => openCookMode(id, factor());
    const btnSend = document.getElementById('btnSendIngShop');
    if (btnSend) btnSend.onclick = () => openSendIngredientsModal(id, false, factor());
    document.getElementById('btnEditRec').onclick = () => openRecipeForm(id);
    document.getElementById('btnFavRec').onclick = (e) => {
      r.favorita = !r.favorita;
      cloudWrite(`recipes/${id}`, 'PATCH', { favorita: r.favorita || null });
      if (!r.favorita) delete r.favorita;
      saveLocal();
      const b = e.currentTarget;
      b.textContent = r.favorita ? '⭐ Favorita' : '☆ Favorita';
      b.classList.toggle('btn-soft', Boolean(r.favorita));
      b.classList.toggle('btn-ghost', !r.favorita);
      b.setAttribute('aria-pressed', String(Boolean(r.favorita)));
      renderRecipes();
      toast(r.favorita ? '⭐ Añadida a favoritas' : 'Quitada de favoritas');
    };
    document.getElementById('btnDelRec').onclick = () => openDeleteRecipeModal(id);
  }

  // Confirmar el borrado de una receta con una ventana de la app (encima de la receta).
  // «Cancelar», la ✕ y el botón atrás vuelven a la receta.
  function openDeleteRecipeModal(id, skipHistory = false) {
    const r = data.recipes[id];
    if (!r) return;
    openModal(`
      <div class="modal-head">
        <h2>🗑️ Eliminar receta</h2>
        <button class="close-x" id="btnDelRecX" aria-label="Cancelar">✕</button>
      </div>
      <p style="margin-top:0;">¿Eliminar <strong>${esc(r.title)}</strong>? Durante unos segundos podrás deshacerlo.</p>
      <div class="row-gap" style="margin-top:12px;">
        <button type="button" class="btn btn-ghost" id="btnDelRecNo" style="flex:1;">Cancelar</button>
        <button type="button" class="btn btn-danger" id="btnDelRecYes" style="flex:1.4;">🗑️ Sí, eliminar</button>
      </div>
    `, { skipHistory, onRestore: () => openDeleteRecipeModal(id, true) });

    const back = () => history.back();
    document.getElementById('btnDelRecX').onclick = back;
    document.getElementById('btnDelRecNo').onclick = back;
    document.getElementById('btnDelRecYes').onclick = () => {
      const snapshot = data.recipes[id];
      if (!snapshot) { closeModal(); return; }
      delete data.recipes[id];
      saveLocal();
      cloudWrite(`recipes/${id}`, 'DELETE');
      closeModal();
      renderRecipes();
      renderCalendar();
      renderInventory();
      showUndoPopup(`🗑️ "${snapshot.title}" eliminada`, () => {
        data.recipes[id] = snapshot;
        cloudWrite(`recipes/${id}`, 'PUT', snapshot);
        renderRecipes();
        renderCalendar();
        renderInventory();
      }, 8);
    };
  }

  // ---- Modo cocina: pantalla completa, un paso cada vez en letra grande y la pantalla sin apagarse ----
  // Los pasos salen de la preparación: una línea por paso (si es un solo párrafo, se parte por frases).
  function recipeSteps(r) {
    const lines = String(r.steps || '').split(/\r?\n/).map(s => s.replace(/^\s*(?:paso\s*)?\d+\s*[.)º:-]\s*/i, '').trim()).filter(Boolean);
    if (lines.length === 1 && lines[0].length > 160) {
      return lines[0].split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÑ¡¿])/).map(s => s.trim()).filter(Boolean);
    }
    return lines;
  }

  let cookWakeLock = null;
  async function setCookWakeLock(on) {
    if (!('wakeLock' in navigator)) return;
    try {
      if (on && !cookWakeLock) {
        cookWakeLock = await navigator.wakeLock.request('screen');
        cookWakeLock.addEventListener('release', () => { cookWakeLock = null; });
      } else if (!on && cookWakeLock) {
        const s = cookWakeLock;
        cookWakeLock = null;
        await s.release();
      }
    } catch (e) { cookWakeLock = null; }
  }
  // Al volver a la app con el modo cocina abierto, se vuelve a pedir que la pantalla no se apague.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && sheet.classList.contains('cook-sheet')) setCookWakeLock(true);
  });

  function openCookMode(recipeId, factor = 1, step = 0, skipHistory = false) {
    const r = data.recipes[recipeId];
    if (!r) return;
    const steps = recipeSteps(r);
    const ings = (r.ingredients || []).map(i => formatIng(scaleIng(i, factor))).filter(Boolean);
    // Pantalla 0 = ingredientes; 1..N = pasos.
    const total = steps.length;
    let page = Math.max(0, Math.min(step, total));
    const checked = new Set();

    openModal(`
      <div class="cook-head">
        <div class="cook-title">👩‍🍳 ${esc(r.title)}</div>
        <button class="close-x" data-close-modal aria-label="Salir del modo cocina">✕</button>
      </div>
      <div class="cook-progress" id="cookProgress"></div>
      <div class="cook-body" id="cookBody"></div>
      <div class="cook-nav">
        <button type="button" class="btn btn-ghost" id="btnCookPrev">◀ Anterior</button>
        <button type="button" class="btn btn-primary" id="btnCookNext">Siguiente ▶</button>
      </div>
    `, { skipHistory, onRestore: () => openCookMode(recipeId, factor, page, true) });
    sheet.classList.add('cook-sheet');
    setCookWakeLock(true);

    const body = document.getElementById('cookBody');
    const progress = document.getElementById('cookProgress');
    const prev = document.getElementById('btnCookPrev');
    const next = document.getElementById('btnCookNext');
    const render = () => {
      if (page === 0) {
        progress.textContent = total ? `Ingredientes · luego ${total} paso${total === 1 ? '' : 's'}` : 'Ingredientes';
        body.innerHTML = ings.length
          ? `<ul class="cook-ings">${ings.map((t, i) => `
              <li><label><input type="checkbox" class="check-box" data-ing="${i}" ${checked.has(i) ? 'checked' : ''} /> <span>${esc(t)}</span></label></li>`).join('')}</ul>
             <p class="settings-hint">Marca lo que ya tienes preparado.</p>`
          : '<p class="cook-step">Esta receta no tiene ingredientes apuntados.</p>';
        body.querySelectorAll('[data-ing]').forEach(cb => {
          cb.onchange = () => { const i = Number(cb.dataset.ing); if (cb.checked) checked.add(i); else checked.delete(i); };
        });
      } else {
        progress.textContent = `Paso ${page} de ${total}`;
        body.innerHTML = `<p class="cook-step">${esc(steps[page - 1])}</p>`;
      }
      prev.disabled = page === 0;
      next.textContent = page >= total ? '✓ Terminar' : (page === 0 ? 'Empezar ▶' : 'Siguiente ▶');
    };
    prev.onclick = () => { if (page > 0) { page--; render(); } };
    next.onclick = () => {
      if (page >= total) { closeModal(); toast('👩‍🍳 ¡Que aproveche!'); return; }
      page++;
      render();
    };
    render();
  }

  function openSendIngredientsModal(recipeId, skipHistory = false, factor = 1) {
    const r = data.recipes[recipeId];
    if (!r) return;
    const ingredients = (r.ingredients || []).map(i => scaleIng(i, factor));
    const rowsHtml = ingredients.map((ing, idx) => {
      const name = getIngName(ing) || formatIng(ing);
      // Lo que ya está en la lista o en casa sale sin marcar, para no repetirlo.
      const inList = Boolean(findPendingShop(name));
      const atHome = !inList && findPantryMatches(name).length > 0;
      const note = inList ? '🛒 ya en la lista' : atHome ? '🥦 en casa' : '';
      return `
        <label class="ing-check-row" style="margin:0; font-weight:500; color:var(--text); cursor:pointer;">
          <div class="row-gap" style="flex:1;">
            <input type="checkbox" class="check-box ing-pick" data-idx="${idx}" ${note ? '' : 'checked'} />
            <span>${esc(formatIng(ing))}${note ? ` <span class="ing-note">${note}</span>` : ''}</span>
          </div>
          <span class="cat-tag">${esc(guessShopCat(name))}</span>
        </label>
      `;
    }).join('');

    openModal(`
      <div class="modal-head">
        <h2>🛒 Añadir a la compra</h2>
        <button class="close-x" data-close-modal>✕</button>
      </div>
      <p style="margin:0 0 8px; font-size:0.85rem; color:var(--muted);">
        Desmarca lo que ya tengas en casa de <strong>${esc(r.title)}</strong>:
      </p>
      <div class="row-gap" style="margin-bottom:8px;">
        <button type="button" class="btn btn-ghost btn-xs" id="btnToggleAllIng">Desmarcar todos</button>
      </div>
      <div style="max-height:48vh; overflow-y:auto; margin-bottom:14px;">${rowsHtml}</div>
      <button class="btn btn-primary btn-block" id="btnConfirmSendIng">Añadir seleccionados a la cesta</button>
    `, {
      skipHistory,
      onRestore: () => openSendIngredientsModal(recipeId, true, factor)
    });

    let allChecked = true;
    document.getElementById('btnToggleAllIng').onclick = (e) => {
      allChecked = !allChecked;
      sheet.querySelectorAll('.ing-pick').forEach(cb => { cb.checked = allChecked; });
      e.target.textContent = allChecked ? 'Desmarcar todos' : 'Marcar todos';
    };

    document.getElementById('btnConfirmSendIng').onclick = () => {
      let added = 0, already = 0;
      sheet.querySelectorAll('.ing-pick:checked').forEach(cb => {
        const ing = ingredients[Number(cb.dataset.idx)];
        if (!ing) return;
        const name = getIngName(ing) || formatIng(ing);
        const res = addShoppingItem(name, getIngQtyText(ing));
        if (res.status === 'added') added++; else already++;
      });
      saveLocal();
      closeModal();
      renderShopping();
      toast(shopAddSummary(added, already));
    };
  }

  function openQuickScheduleModal(title, recipeId = '', skipHistory = false) {
    openModal(`
      <div class="modal-head">
        <h2>📅 Programar en calendario</h2>
        <button class="close-x" data-close-modal>✕</button>
      </div>
      <p style="margin-top:0; font-weight:600;">${esc(title)}</p>
      <form id="schedForm">
        <label>Fecha</label>
        <input type="date" id="schedDate" value="${esc(state.selectedDate)}" required />
        <label>Comida del día</label>
        <select id="schedSlot">
          <option value="desayuno">☀️ Desayuno</option>
          <option value="comida" selected>🍽️ Comida</option>
          <option value="cena">🌙 Cena</option>
        </select>
        <label>Añadir tarea previa opcional (ej. poner en remojo)</label>
        <input type="text" id="schedTask" placeholder="Opcional: ej. Sacar del congelador" />
        <div class="seg-toggle" id="schedTaskWhen" style="grid-template-columns:1fr 1fr; margin:8px 0 0;" role="group" aria-label="Cuándo va la tarea previa">
          <button type="button" class="seg-btn active" data-when="antes">🌙 El día antes</button>
          <button type="button" class="seg-btn" data-when="mismo">📅 El mismo día</button>
        </div>
        <div style="margin-top:16px;">
          <button type="submit" class="btn btn-primary btn-block">Asignar al calendario</button>
        </div>
      </form>
    `, {
      skipHistory,
      onRestore: () => openQuickScheduleModal(title, recipeId, true)
    });

    // La tarea previa (remojo, descongelar...) va por defecto el día antes de la comida.
    let taskWhen = 'antes';
    sheet.querySelectorAll('#schedTaskWhen [data-when]').forEach(b => {
      b.onclick = () => {
        taskWhen = b.dataset.when;
        sheet.querySelectorAll('#schedTaskWhen .seg-btn').forEach(x => x.classList.toggle('active', x === b));
      };
    });

    document.getElementById('schedForm').onsubmit = (e) => {
      e.preventDefault();
      const dKey = document.getElementById('schedDate').value;
      const slot = document.getElementById('schedSlot').value;
      const prepTask = document.getElementById('schedTask').value.trim();
      let taskKey = dKey;
      let taskNote = '';
      if (prepTask && taskWhen === 'antes') {
        const prev = parseDateKey(dKey);
        prev.setDate(prev.getDate() - 1);
        const prevKey = toDateKey(prev);
        // Si el día antes ya ha pasado, nadie vería la tarea: se queda el mismo día de la comida.
        if (prevKey < toDateKey(new Date())) taskNote = ' (el día antes ya pasó)';
        else taskKey = prevKey;
      }

      data.calendar[dKey] = data.calendar[dKey] || {};
      data.calendar[dKey][slot] = data.calendar[dKey][slot] || {};
      const id = uid();
      const entry = {
        title,
        recipeId: recipeId || '',
        author: cfg.userName || 'Yo',
        authorClientId: MY_CLIENT_ID
      };
      data.calendar[dKey][slot][id] = entry;
      cloudWrite(`calendar/${dKey}/${slot}/${id}`, 'PUT', entry);
      emitNotification({ kind: 'meal_added', title, date: dKey, slot, targetAuthor: '', targetClientId: '' });

      if (prepTask) {
        const tid = uid();
        const taskText = `${prepTask} (${title})`;
        const tEntry = {
          text: taskText,
          time: '',
          done: false,
          author: cfg.userName || 'Yo',
          authorClientId: MY_CLIENT_ID
        };
        data.calendar[taskKey] = data.calendar[taskKey] || {};
        data.calendar[taskKey].tareas = data.calendar[taskKey].tareas || {};
        data.calendar[taskKey].tareas[tid] = tEntry;
        cloudWrite(`calendar/${taskKey}/tareas/${tid}`, 'PUT', tEntry);

        emitNotification({
          kind: 'task_created',
          title: taskText,
          date: taskKey,
          slot: 'tareas',
          targetAuthor: '',
          targetClientId: ''
        });
      }

      state.selectedDate = dKey;
      syncOffsetsToSelected();
      saveLocal();
      closeModal();
      renderCalendar();
      const slotLabel = SLOTS.find(s => s.key === slot)?.label || 'Comida';
      toast(prepTask
        ? `${slotLabel}: ${formatShortDateKey(dKey)} · tarea: ${formatShortDateKey(taskKey)}${taskNote}`
        : 'Asignado al calendario', prepTask ? 4000 : 2600);
    };
  }

  // Encoge la foto a 480 px como mucho. Devuelve null si el móvil no puede abrirla (p. ej. HEIC o archivo dañado).
  function compressImage(file) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onerror = () => resolve(null);
      reader.onload = (ev) => {
        const img = new Image();
        img.onerror = () => resolve(null);
        img.onload = () => {
          try {
            const maxSide = 480;
            let w = img.width, h = img.height;
            if (!w || !h) { resolve(null); return; }
            if (w > h && w > maxSide) { h = Math.round(h * maxSide / w); w = maxSide; }
            else if (h >= w && h > maxSide) { w = Math.round(w * maxSide / h); h = maxSide; }
            const canvas = document.createElement('canvas');
            canvas.width = w; canvas.height = h;
            canvas.getContext('2d').drawImage(img, 0, 0, w, h);
            resolve(canvas.toDataURL('image/jpeg', 0.72));
          } catch (err) {
            resolve(null);
          }
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function unitOptionsHtml(selectedUnit = 'ud') {
    return ING_UNITS.map(u =>
      `<option value="${esc(u.value)}" ${u.value === selectedUnit ? 'selected' : ''}>${esc(u.label)}</option>`
    ).join('');
  }

  function openRecipeForm(editId = null, skipHistory = false) {
    const r = editId ? data.recipes[editId] : { title: '', tags: [], time: '', image: '', ingredients: [], steps: '' };
    let selectedTags = [...getRecipeTags(r)];
    let draftIngredients = (r.ingredients || []).map(normalizeIng).filter(i => i.name);

    openModal(`
      <div class="modal-head">
        <h2>${editId ? '✏️ Editar receta' : '➕ Nueva receta'}</h2>
        <button class="close-x" data-close-modal>✕</button>
      </div>
      <form id="recForm">
        <label>Nombre del plato</label>
        <input type="text" id="recTitle" value="${esc(r.title)}" required placeholder="Ej. Paella mixta" />

        <div class="row-gap" style="align-items:flex-end;">
          <div style="flex:1;">
            <label>Tiempo estimado (opcional)</label>
            <input type="text" id="recTime" value="${esc(r.time || '')}" placeholder="Ej. 30 min" />
          </div>
          <div style="width:120px;">
            <label>Raciones</label>
            <input type="number" id="recServings" value="${Number(r.raciones) > 0 ? Number(r.raciones) : ''}" min="1" max="40" inputmode="numeric" placeholder="Ej. 4" />
          </div>
        </div>

        <label id="recTagsCountLabel">Tags (selecciona todos los que apliquen)</label>
        <div id="recTagsContainer" style="border:1px solid var(--border); border-radius:12px; padding:10px; background:var(--card);"></div>
        <div class="row-gap" style="margin-top:8px;">
          <input type="text" id="customTagInput" placeholder="Añadir tag personalizado (ej. Sin gluten)" />
          <button type="button" class="btn btn-soft btn-sm" id="btnAddCustomTag" style="white-space:nowrap;">+ Tag</button>
        </div>

        <label>Foto del plato (subir desde móvil o pegar enlace)</label>
        <input type="file" id="recFile" accept="image/*" style="padding:7px;" />
        <input type="url" id="recImgUrl" value="${esc(r.image || '')}" placeholder="O pega aquí una URL de imagen (https://...)" style="margin-top:6px;" />
        <img id="recImgPreview" class="preview-img" src="${esc(r.image || '')}" style="display:${r.image ? 'block' : 'none'};" />

        <label>Ingredientes (añade elemento a elemento)</label>
        <div class="ing-builder-list" id="ingBuilderList"></div>
        <div class="ing-add-bar">
          <input type="text" id="newIngQty" placeholder="Cant." inputmode="decimal" />
          <select id="newIngUnit">${unitOptionsHtml('ud')}</select>
          <input type="text" id="newIngName" placeholder="Ingrediente..." />
          <button type="button" class="btn btn-soft btn-sm" id="btnAddIng">+ Añadir</button>
        </div>
        <button type="button" class="btn btn-ghost btn-sm btn-block" id="btnPasteIngs" style="margin-top:8px;">📋 Pegar lista de ingredientes</button>
        <div id="pasteIngsBox" class="paste-ings-box" hidden>
          <textarea id="pasteIngsText" rows="5" placeholder="Pega aquí la lista, un ingrediente por línea:&#10;200 g de harina&#10;2 huevos&#10;1 cucharadita de sal"></textarea>
          <div id="pasteIngsPreview" class="paste-ings-preview"></div>
          <div class="row-gap" style="margin-top:8px;">
            <button type="button" class="btn btn-ghost btn-sm" id="btnPasteIngsCancel" style="flex:1;">Cancelar</button>
            <button type="button" class="btn btn-primary btn-sm" id="btnPasteIngsAdd" style="flex:1.4;" disabled>Añadir</button>
          </div>
        </div>

        <label>Proceso / Preparación</label>
        <textarea id="recSteps" rows="5" placeholder="1. Sofríe la verdura...&#10;2. Añade el caldo...">${esc(r.steps || '')}</textarea>

        <div style="margin-top:16px;">
          <button type="submit" class="btn btn-primary btn-block">Guardar receta</button>
        </div>
      </form>
    `, {
      skipHistory,
      onRestore: () => openRecipeForm(editId, true)
    });

    const tagsContainer = document.getElementById('recTagsContainer');
    const tagsCountLbl = document.getElementById('recTagsCountLabel');
    const customTagInp = document.getElementById('customTagInput');

    function renderTagSelector() {
      tagsCountLbl.textContent = `Tags (${selectedTags.length} seleccionado${selectedTags.length === 1 ? '' : 's'})`;
      tagsContainer.innerHTML = '';

      const knownSet = new Set(DEFAULT_RECIPE_TAGS);
      const extraTags = [...new Set([
        ...getCustomTags(),
        ...selectedTags.filter(t => !knownSet.has(t))
      ])].sort((a, b) => a.localeCompare(b));

      const groups = extraTags.length
        ? [...RECIPE_TAG_GROUPS, { label: 'Personalizados', tags: extraTags }]
        : RECIPE_TAG_GROUPS;

      groups.forEach((grp, gIdx) => {
        const titleEl = document.createElement('div');
        titleEl.className = 'tag-group-title';
        if (gIdx === 0) titleEl.style.marginTop = '0';
        titleEl.textContent = grp.label;
        tagsContainer.appendChild(titleEl);

        const cloud = document.createElement('div');
        cloud.className = 'tag-picker-cloud';
        grp.tags.forEach(tag => {
          const active = selectedTags.includes(tag);
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'tag-pick-btn' + (active ? ' active' : '');
          btn.textContent = (active ? '✓ ' : '') + tag;
          btn.onclick = () => {
            const idx = selectedTags.indexOf(tag);
            if (idx >= 0) selectedTags.splice(idx, 1);
            else selectedTags.push(tag);
            renderTagSelector();
          };
          cloud.appendChild(btn);
        });
        tagsContainer.appendChild(cloud);
      });
    }

    function addCustomTag() {
      const val = customTagInp.value.trim();
      if (!val) return;
      const matchExisting = [...DEFAULT_RECIPE_TAGS, ...getCustomTags(), ...selectedTags]
        .find(t => norm(t) === norm(val));
      const finalTag = matchExisting || val;
      if (!selectedTags.includes(finalTag)) selectedTags.push(finalTag);
      customTagInp.value = '';
      renderTagSelector();
    }

    document.getElementById('btnAddCustomTag').onclick = addCustomTag;
    customTagInp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addCustomTag();
      }
    });
    renderTagSelector();

    const listEl = document.getElementById('ingBuilderList');
    const qtyEl = document.getElementById('newIngQty');
    const unitEl = document.getElementById('newIngUnit');
    const nameEl = document.getElementById('newIngName');

    function renderIngBuilder() {
      listEl.innerHTML = '';
      if (draftIngredients.length === 0) {
        listEl.innerHTML = '<div style="font-size:0.8rem; color:var(--muted); padding:4px 2px;">Aún no has añadido ingredientes.</div>';
        return;
      }
      draftIngredients.forEach((ing, idx) => {
        const row = document.createElement('div');
        row.className = 'ing-builder-row';
        row.innerHTML = `
          <input type="text" value="${esc(ing.qty)}" placeholder="Cant." data-f="qty" />
          <select data-f="unit">${unitOptionsHtml(ing.unit)}</select>
          <input type="text" value="${esc(ing.name)}" placeholder="Ingrediente" data-f="name" />
          <button type="button" class="btn btn-danger btn-xs" title="Quitar">✕</button>
        `;
        row.querySelector('[data-f="qty"]').oninput = (e) => { draftIngredients[idx].qty = e.target.value.trim(); };
        row.querySelector('[data-f="unit"]').onchange = (e) => { draftIngredients[idx].unit = e.target.value; };
        row.querySelector('[data-f="name"]').oninput = (e) => { draftIngredients[idx].name = e.target.value; };
        row.querySelector('button').onclick = () => {
          draftIngredients.splice(idx, 1);
          renderIngBuilder();
        };
        listEl.appendChild(row);
      });
    }

    function addIngredientFromBar() {
      const name = nameEl.value.trim();
      if (!name) {
        nameEl.focus();
        return false;
      }
      draftIngredients.push({
        qty: qtyEl.value.trim(),
        unit: unitEl.value,
        name
      });
      qtyEl.value = '';
      nameEl.value = '';
      renderIngBuilder();
      qtyEl.focus();
      return true;
    }

    document.getElementById('btnAddIng').onclick = addIngredientFromBar;

    // «Pegar lista de ingredientes»: un ingrediente por línea; se ve cómo queda antes de añadir.
    const pasteBox = document.getElementById('pasteIngsBox');
    const pasteText = document.getElementById('pasteIngsText');
    const pastePreview = document.getElementById('pasteIngsPreview');
    const pasteAdd = document.getElementById('btnPasteIngsAdd');
    const pastedIngs = () => parseIngredientList(pasteText.value);
    const refreshPaste = () => {
      const ings = pastedIngs();
      pasteAdd.disabled = !ings.length;
      pasteAdd.textContent = ings.length ? `Añadir ${ings.length} ingrediente${ings.length === 1 ? '' : 's'}` : 'Añadir';
      pastePreview.innerHTML = ings.map(i => `
        <div class="paste-ing-row"><span class="paste-ing-qty">${esc([i.qty, i.unit].filter(Boolean).join(' ') || '—')}</span><span>${esc(i.name)}</span></div>`).join('');
    };
    document.getElementById('btnPasteIngs').onclick = () => {
      pasteBox.hidden = !pasteBox.hidden;
      if (!pasteBox.hidden) pasteText.focus();
    };
    pasteText.oninput = refreshPaste;
    document.getElementById('btnPasteIngsCancel').onclick = () => { pasteText.value = ''; refreshPaste(); pasteBox.hidden = true; };
    pasteAdd.onclick = () => {
      const ings = pastedIngs();
      if (!ings.length) return;
      draftIngredients.push(...ings);
      renderIngBuilder();
      pasteText.value = '';
      refreshPaste();
      pasteBox.hidden = true;
      toast(`📋 ${ings.length} ingrediente${ings.length === 1 ? '' : 's'} añadido${ings.length === 1 ? '' : 's'}: revísalos en la lista`);
    };
    nameEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addIngredientFromBar();
      }
    });

    renderIngBuilder();

    const imgInput = document.getElementById('recImgUrl');
    const preview = document.getElementById('recImgPreview');
    imgInput.oninput = () => {
      preview.src = imgInput.value;
      preview.style.display = imgInput.value ? 'block' : 'none';
    };
    document.getElementById('recFile').onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      toast('Optimizando foto...');
      const dataUrl = await compressImage(file);
      if (!dataUrl) {
        // No se toca la foto que hubiera: solo se avisa y se deja elegir otra.
        e.target.value = '';
        toast('⚠️ No se pudo usar esa foto. Prueba con otra (JPG o PNG).', 4500);
        return;
      }
      toast('📷 Foto lista');
      imgInput.value = dataUrl;
      preview.src = dataUrl;
      preview.style.display = 'block';
    };

    document.getElementById('recForm').onsubmit = (e) => {
      e.preventDefault();
      if (customTagInp.value.trim()) addCustomTag();
      if (nameEl.value.trim()) addIngredientFromBar();

      const cleanIngredients = draftIngredients
        .map(i => ({ qty: i.qty.trim(), unit: i.unit, name: i.name.trim() }))
        .filter(i => i.name);

      const id = editId || uid();
      const rec = {
        title: document.getElementById('recTitle').value.trim(),
        tags: [...new Set(selectedTags)],
        time: document.getElementById('recTime').value.trim(),
        raciones: Math.min(40, Math.max(0, Math.round(Number(document.getElementById('recServings').value) || 0))) || null,
        image: imgInput.value.trim(),
        ingredients: cleanIngredients,
        steps: document.getElementById('recSteps').value.trim(),
        author: r.author || cfg.userName || 'Yo',
        ...(r.favorita ? { favorita: true } : {})
      };
      data.recipes[id] = rec;
      saveLocal();
      cloudWrite(`recipes/${id}`, 'PUT', rec);
      if (!editId) emitNotification({ kind: 'recipe_added', title: rec.title, recipeId: id, targetAuthor: '', targetClientId: '' });
      closeModal();
      renderRecipes();
      renderInventory();
      toast('Receta guardada');
    };
  }

  // ---------------- AJUSTES DE FAMILIA Y SINCRONIZACIÓN ----------------
  function avatarHtml(name, photo) {
    if (photo) return `<img class="account-avatar" src="${esc(photo)}" alt="" referrerpolicy="no-referrer" />`;
    return `<div class="account-avatar">${esc((name || '?').charAt(0).toUpperCase())}</div>`;
  }

  function accountBoxHtml() {
    if (currentUser) {
      return `
        <div class="account-box">
          ${avatarHtml(currentUser.displayName, currentUser.photoURL)}
          <div class="account-info">
            <div class="account-name">${esc(currentUser.displayName || 'Sin nombre')}</div>
            <div class="account-email">${esc(currentUser.email || '')}</div>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" id="btnSignOut">Cerrar sesión</button>
        </div>`;
    }
    if (!isFirebaseAvailable()) return '';
    return `
      <div class="account-box">
        <div class="account-info">
          <div class="account-name">Sin cuenta</div>
          <div class="account-email">Los datos solo están en este móvil.</div>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="btnSettingsSignIn">Entrar con Google</button>
      </div>`;
  }

  function bindAccountBox() {
    const out = document.getElementById('btnSignOut');
    if (out) out.onclick = async () => { closeModal(); await signOut(); };
    const inn = document.getElementById('btnSettingsSignIn');
    if (inn) inn.onclick = async () => { closeModal(); await signInWithGoogle(); };
  }

  function openSettingsModal(skipHistory = false) {
    const perm = typeof Notification !== 'undefined' ? Notification.permission : 'unsupported';
    const inHouse = Boolean(currentUser && cfg.casaId);

    openModal(`
      <div class="modal-head">
        <h2>⚙️ Familia</h2>
        <button class="close-x" data-close-modal>✕</button>
      </div>
      ${accountBoxHtml()}

      <form id="cfgForm">
        <label style="margin-top:0;">Tu nombre (aparecerá en lo que añadas)</label>
        <div class="row-gap">
          <input type="text" id="cfgName" value="${esc(cfg.userName)}" maxlength="40" required placeholder="Ej. Laura" />
          <button type="submit" class="btn btn-soft btn-sm" style="white-space:nowrap;">Guardar</button>
        </div>
      </form>

      ${isFirebaseAvailable() ? '' : `
        <div class="settings-hint">☁️ La nube no está disponible ahora (sin internet o sin configurar). La app funciona en este móvil.</div>`}

      ${currentUser ? `
        <div class="settings-section">
          <h3>🏠 ${inHouse ? esc(cfg.casaNombre || 'Casa') : 'Sin casa'}</h3>
          ${inHouse ? `
            <div id="houseMembers"><div class="settings-hint">Cargando miembros...</div></div>
            <button type="button" class="btn btn-primary btn-block" id="btnInvite" style="margin-top:10px;">📲 Invitar a la familia</button>
            <div class="settings-hint">El enlace sirve para varias personas durante ${INVITE_DAYS} días. Puedes anularlo antes.</div>
            <div id="houseInvites"></div>
            <div id="houseSwitch"></div>
            <div class="row-gap" style="margin-top:12px; flex-wrap:wrap;">
              <button type="button" class="btn btn-ghost btn-sm" id="btnOtherHouse">➕ Otra casa</button>
              <button type="button" class="btn btn-danger btn-sm" id="btnLeaveHouse">Salir de esta casa</button>
            </div>
          ` : `
            <button type="button" class="btn btn-primary btn-block" id="btnOtherHouse">Crear o unirme a una casa</button>
          `}
        </div>
      ` : ''}

      ${inHouse && isPushAvailable() ? `
        <div class="settings-section">
          <label class="switch-row" style="margin:0;">
            <span><strong>🔔 Avisos en este móvil</strong><br><span class="settings-hint">Aunque la app esté cerrada: cambios de la familia y recordatorios de tareas.</span></span>
            <input type="checkbox" id="cfgPush" ${cfg.pushOn && perm === 'granted' ? 'checked' : ''} />
          </label>
          ${perm === 'denied' ? '<div class="settings-hint">Los avisos están bloqueados en los ajustes del navegador o del móvil para esta app.</div>' : ''}
        </div>
      ` : perm === 'default' ? `
        <div class="settings-section">
          <button type="button" class="btn btn-soft btn-block" id="btnCfgNotif">🔔 Activar notificaciones del navegador</button>
        </div>
      ` : ''}

      <div class="settings-section">
        <h3>💾 Copia de seguridad</h3>
        <div class="settings-hint" style="margin-top:0;">Guarda en un archivo todo lo de ${inHouse ? 'la casa' : 'este móvil'} (calendario, compra, recetas con fotos e inventario) y recupéralo si algo sale mal.</div>
        <div class="row-gap" style="margin-top:10px; flex-wrap:wrap;">
          <button type="button" class="btn btn-soft btn-sm" id="btnBackupExport">⬇️ Descargar copia</button>
          <button type="button" class="btn btn-ghost btn-sm" id="btnBackupImport">⬆️ Recuperar copia</button>
          <input type="file" id="backupFile" accept="application/json,.json" hidden />
        </div>
        <div class="settings-hint">${cfg.lastBackup ? `Última copia desde este móvil: ${esc(ageText(daysSince(toDateKey(new Date(cfg.lastBackup)))))}.` : 'Aún no has descargado ninguna copia desde este móvil.'}</div>
      </div>

      <div class="settings-section">
        <h3>👥 Comensales</h3>
        <label style="margin-top:0;">Normalmente coméis (para calcular la compra del menú)</label>
        <input type="number" id="cfgDiners" min="1" max="30" inputmode="numeric" value="${cfg.comensales ? esc(cfg.comensales) : ''}" placeholder="Ej. 4" />
        <div class="settings-hint">Se guarda en este móvil. En cada comida se puede poner otro número. Solo cuenta en las recetas que dicen para cuántas raciones son.</div>
      </div>

      <div class="settings-section" id="cfgDisplaySection">
        <h3>👓 Pantalla</h3>
        <label style="margin-top:0;">Tamaño de letra</label>
        <select id="cfgTextSize">
          <option value="normal" ${(cfg.textSize || 'normal') === 'normal' ? 'selected' : ''}>Normal</option>
          <option value="grande" ${cfg.textSize === 'grande' ? 'selected' : ''}>Grande</option>
          <option value="muy-grande" ${cfg.textSize === 'muy-grande' ? 'selected' : ''}>Muy grande</option>
        </select>
        <div class="settings-hint">También puedes ampliar con dos dedos.</div>
        <label>Aspecto</label>
        <select id="cfgTheme">
          <option value="auto" ${(cfg.theme || 'auto') === 'auto' ? 'selected' : ''}>Automático (como el móvil)</option>
          <option value="light" ${cfg.theme === 'light' ? 'selected' : ''}>Claro</option>
          <option value="dark" ${cfg.theme === 'dark' ? 'selected' : ''}>Oscuro</option>
        </select>
      </div>

      ${currentUser ? `
        <div class="settings-section">
          <h3>🗑️ Borrar cuenta</h3>
          <div class="settings-hint" style="margin-top:0;">Borra tu cuenta de Nuestra Cocina y tus datos. En las casas compartidas se borra tu ficha; las casas en las que eres la última persona se borran enteras.</div>
          <button type="button" class="btn btn-danger btn-sm" id="btnDeleteAccount" style="margin-top:10px;">Borrar mi cuenta y mis datos</button>
        </div>
      ` : ''}

      <div class="settings-links">
        <a href="privacidad.html" target="_blank" rel="noopener">Política de privacidad</a> ·
        <a href="borrar-cuenta.html" target="_blank" rel="noopener">Cómo borrar tu cuenta</a>
      </div>
    `, {
      skipHistory,
      onRestore: () => openSettingsModal(true)
    });

    bindAccountBox();

    document.getElementById('cfgDiners').onchange = (e) => {
      const n = Math.round(Number(e.target.value) || 0);
      if (n >= 1 && n <= 30) cfg.comensales = n; else delete cfg.comensales;
      e.target.value = cfg.comensales || '';
      saveCfg();
      toast(cfg.comensales ? `👥 Normalmente coméis ${cfg.comensales}` : 'Sin número de comensales');
    };
    document.getElementById('cfgTextSize').onchange = (e) => {
      cfg.textSize = e.target.value;
      saveCfg();
      applyDisplayPrefs();
    };
    document.getElementById('cfgTheme').onchange = (e) => {
      cfg.theme = e.target.value;
      saveCfg();
      applyDisplayPrefs();
    };

    const delAccBtn = document.getElementById('btnDeleteAccount');
    if (delAccBtn) delAccBtn.onclick = () => openDeleteAccountModal();

    document.getElementById('btnBackupExport').onclick = exportBackup;
    const backupFile = document.getElementById('backupFile');
    document.getElementById('btnBackupImport').onclick = () => backupFile.click();
    backupFile.onchange = async () => {
      const file = backupFile.files[0];
      backupFile.value = '';
      if (!file) return;
      let payload;
      try { payload = JSON.parse(await file.text()); } catch (e) { payload = null; }
      const datos = payload && payload.app === 'nuestra-cocina' && payload.datos && typeof payload.datos === 'object' ? sanitizeBackup(payload.datos) : null;
      if (!datos) { toast('⚠️ Ese archivo no es una copia de Nuestra Cocina'); return; }
      openImportBackupModal(payload, datos);
    };

    const btnCfgNotif = document.getElementById('btnCfgNotif');
    if (btnCfgNotif && typeof Notification !== 'undefined') {
      btnCfgNotif.onclick = async () => {
        try {
          const res = await Notification.requestPermission();
          if (res === 'granted') toast('🔔 Notificaciones activadas');
          openSettingsModal(true);
        } catch (e) {}
      };
    }

    const pushChk = document.getElementById('cfgPush');
    if (pushChk) pushChk.onchange = async () => {
      pushChk.disabled = true;
      if (pushChk.checked) pushChk.checked = await enablePush();
      else { await disablePush(); toast('Avisos desactivados en este móvil'); }
      pushChk.disabled = false;
    };

    document.getElementById('cfgForm').onsubmit = (e) => {
      e.preventDefault();
      cfg.userName = document.getElementById('cfgName').value.trim().slice(0, 40) || 'Yo';
      saveCfg();
      if (inHouse) houseRef(cfg.casaId, `miembros/${currentUser.uid}/nombre`).set(cfg.userName).catch(() => {});
      toast('Nombre guardado');
    };

    const btnOther = document.getElementById('btnOtherHouse');
    if (btnOther) btnOther.onclick = () => openHouseChooser();

    if (!inHouse) return;

    document.getElementById('btnLeaveHouse').onclick = () => confirmAndLeaveHouse();

    document.getElementById('btnInvite').onclick = async (e) => {
      const btn = e.currentTarget;
      btn.disabled = true;
      let link;
      try {
        link = await createInvite();
      } catch (err) {
        toast('⚠️ No se pudo crear la invitación. ¿Hay internet?');
        btn.disabled = false;
        return;
      }
      btn.disabled = false;
      const text = `Únete a "${cfg.casaNombre}" en Nuestra Cocina: ${link}`;
      if (navigator.share) {
        try { await navigator.share({ title: 'Nuestra Cocina', text }); } catch (err) {}
      } else {
        try { await navigator.clipboard.writeText(link); toast('¡Enlace copiado! Pégalo en WhatsApp'); }
        catch (err) { prompt('Copia este enlace:', link); }
      }
      loadHouseDetails();
    };

    loadHouseDetails();
  }

  async function loadHouseDetails() {
    const casaId = cfg.casaId;
    const membersEl = document.getElementById('houseMembers');
    if (!membersEl || !casaId) return;
    let members = {}, invites = {}, houses = {};
    try {
      [members, invites, houses] = await Promise.all([
        houseRef(casaId, 'miembros').once('value').then(s => s.val() || {}),
        houseRef(casaId, 'invitaciones').once('value').then(s => s.val() || {}),
        loadMyHouses()
      ]);
    } catch (e) {
      membersEl.innerHTML = '<div class="settings-hint">No se pudieron cargar los miembros (¿sin internet?).</div>';
      return;
    }
    if (!document.getElementById('houseMembers')) return;
    const amAdmin = members[currentUser.uid]?.rol === 'admin';

    membersEl.innerHTML = Object.entries(members)
      .sort((a, b) => (a[1].desde || 0) - (b[1].desde || 0))
      .map(([mUid, m]) => `
        <div class="member-row">
          ${avatarHtml(m.nombre, m.foto)}
          <span class="member-name">${esc(m.nombre)}${mUid === currentUser.uid ? ' <span class="member-tag">(tú)</span>' : ''}</span>
          ${m.rol === 'admin' ? '<span class="member-tag">Admin</span>' : ''}
          ${amAdmin && mUid !== currentUser.uid && m.rol !== 'admin' ? `<button type="button" class="btn btn-ghost btn-xs" data-make-admin="${esc(mUid)}" data-name="${esc(m.nombre)}">Hacer admin</button>` : ''}
          ${amAdmin && mUid !== currentUser.uid ? `<button type="button" class="btn btn-ghost btn-xs" data-expel="${esc(mUid)}" data-name="${esc(m.nombre)}">Quitar</button>` : ''}
        </div>`).join('');

    membersEl.querySelectorAll('[data-make-admin]').forEach(btn => {
      btn.onclick = async () => {
        if (!confirm(`¿Hacer admin a ${btn.dataset.name}? Podrá cambiar el nombre de la casa y quitar miembros.`)) return;
        try { await houseRef(casaId, `miembros/${btn.dataset.makeAdmin}/rol`).set('admin'); toast(`${btn.dataset.name} ya es admin`); }
        catch (e) { toast('⚠️ No se pudo. ¿Están puestas las reglas nuevas de Firebase?', 4000); }
        loadHouseDetails();
      };
    });

    membersEl.querySelectorAll('[data-expel]').forEach(btn => {
      btn.onclick = async () => {
        if (!confirm(`¿Quitar a ${btn.dataset.name} de la casa? Dejará de ver y cambiar sus datos.`)) return;
        try { await houseRef(casaId, `miembros/${btn.dataset.expel}`).remove(); toast(`${btn.dataset.name} ya no es de la casa`); }
        catch (e) { toast('⚠️ No se pudo quitar. Solo un admin puede hacerlo.'); }
        loadHouseDetails();
      };
    });

    const now = Date.now();
    const active = Object.entries(invites).filter(([, inv]) => inv.caduca > now);
    const invitesEl = document.getElementById('houseInvites');
    invitesEl.innerHTML = active.length ? `
      <div style="margin-top:8px;">
        ${active.map(([code, inv]) => `
          <div class="member-row">
            <span class="member-name" style="font-size:0.8rem;">🔗 Invitación válida hasta el ${esc(new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(inv.caduca)))}</span>
            <button type="button" class="btn btn-ghost btn-xs" data-revoke="${esc(code)}">Anular</button>
          </div>`).join('')}
      </div>` : '';
    invitesEl.querySelectorAll('[data-revoke]').forEach(btn => {
      btn.onclick = async () => {
        try { await houseRef(casaId, `invitaciones/${btn.dataset.revoke}`).remove(); toast('Invitación anulada'); }
        catch (e) { toast('⚠️ No se pudo anular'); }
        loadHouseDetails();
      };
    });
    // Limpieza de invitaciones caducadas
    Object.entries(invites).filter(([, inv]) => !(inv.caduca > now)).forEach(([code]) => {
      houseRef(casaId, `invitaciones/${code}`).remove().catch(() => {});
    });

    const otherIds = Object.keys(houses).filter(id => id !== casaId);
    const switchEl = document.getElementById('houseSwitch');
    switchEl.innerHTML = otherIds.length ? `
      <label>Cambiar de casa</label>
      <select id="houseSelect">
        <option value="${esc(casaId)}" selected>${esc(cfg.casaNombre)}</option>
        ${otherIds.map(id => `<option value="${esc(id)}">${esc(houses[id].nombre || 'Casa')}</option>`).join('')}
      </select>` : '';
    const sel = document.getElementById('houseSelect');
    if (sel) sel.onchange = () => {
      const id = sel.value;
      if (id === casaId) return;
      closeModal();
      activateHouse(id, houses[id].nombre, true);
      toast(`🏠 Ahora estás en "${houses[id].nombre || 'Casa'}"`);
    };
  }

  document.getElementById('btnSettings').onclick = () => openSettingsModal();

  function renderAll() {
    renderCalendar();
    renderShopping();
    renderInventory();
    renderRecipes();
    renderNotificationsBadge();
  }

  // ---------------- BORRAR CUENTA Y DATOS ----------------
  // Obligatorio para Google Play: la persona puede borrar su cuenta y sus datos desde la app.
  function openDeleteAccountModal(skipHistory = false) {
    if (!currentUser) return;
    openModal(`
      <div class="modal-head">
        <h2>🗑️ Borrar mi cuenta</h2>
        <button class="close-x" data-close-modal>✕</button>
      </div>
      <p style="margin-top:0;">Se borrará <strong>para siempre</strong>:</p>
      <ul style="margin:0 0 10px; padding-left:20px; font-size:0.9rem;">
        <li>Tu cuenta de Nuestra Cocina (${esc(currentUser.email || '')}).</li>
        <li>Tu ficha en cada casa: dejarás de estar en ellas.</li>
        <li>Las casas en las que eres la última persona, con todos sus datos.</li>
        <li>Los móviles con avisos activados y lo guardado en este móvil.</li>
      </ul>
      <p class="settings-hint">Lo que añadiste en casas compartidas (recetas, comidas...) se queda para el resto de la familia. Si quieres conservar algo, descarga antes una copia de seguridad.</p>
      <label>Para confirmar, escribe <strong>BORRAR</strong></label>
      <input type="text" id="delAccConfirm" autocomplete="off" autocapitalize="characters" />
      <button type="button" class="btn btn-danger btn-block" id="btnDelAccGo" style="margin-top:12px;" disabled>Borrar mi cuenta para siempre</button>
      <div class="settings-hint">Google te pedirá que elijas tu cuenta otra vez para comprobar que eres tú.</div>
    `, { skipHistory, onRestore: () => openDeleteAccountModal(true) });

    const inp = document.getElementById('delAccConfirm');
    const go = document.getElementById('btnDelAccGo');
    inp.oninput = () => { go.disabled = inp.value.trim().toUpperCase() !== 'BORRAR'; };
    go.onclick = async () => {
      go.disabled = true;
      go.textContent = 'Borrando...';
      const ok = await deleteMyAccount();
      if (!ok) { go.disabled = false; go.textContent = 'Borrar mi cuenta para siempre'; }
    };
  }

  async function deleteMyAccount() {
    const user = currentUser;
    if (!user || !fb) return false;
    // 1) Google pide haber entrado hace poco para borrar una cuenta: se vuelve a comprobar.
    try {
      const provider = new firebase.auth.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      await user.reauthenticateWithPopup(provider);
    } catch (err) {
      if (err && err.code === 'auth/user-mismatch') toast('⚠️ Elige la misma cuenta de Google con la que entraste.', 4500);
      else if (err && err.code === 'auth/popup-blocked') toast('⚠️ El móvil bloqueó la ventana de Google. Permite las ventanas emergentes e inténtalo otra vez.', 5000);
      else if (!(err && (err.code === 'auth/popup-closed-by-user' || err.code === 'auth/cancelled-popup-request'))) toast('⚠️ No se pudo comprobar tu cuenta. ¿Hay internet?', 4000);
      return false;
    }
    try {
      stopCloud();
      // 2) Salir de cada casa (y borrar las que se quedan vacías).
      const houses = await loadMyHouses();
      for (const casaId of Object.keys(houses)) {
        try { await leaveHouseCloud(casaId, await getLeavePlan(casaId)); }
        catch (e) { console.warn('No se pudo salir de', casaId, e); }
      }
      // 3) Avisos y datos personales.
      if (messaging) await messaging.deleteToken().catch(() => {});
      await fb.db.ref(`usuarios/${user.uid}`).remove();
      // 4) La cuenta.
      await user.delete();
    } catch (err) {
      console.warn('No se pudo borrar la cuenta', err);
      toast('⚠️ No se pudo terminar de borrar la cuenta. Inténtalo de nuevo.', 4500);
      if (cfg.casaId) connectCloud(false);
      return false;
    }
    // 5) Lo guardado en este móvil.
    [LOCAL_KEY, CFG_KEY, NOTIF_META_KEY, PENDING_KEY, SHOP_HIST_KEY].forEach(k => { try { localStorage.removeItem(k); } catch (e) {} });
    closeModal();
    alert('Tu cuenta y tus datos se han borrado. ¡Gracias por usar Nuestra Cocina!');
    location.replace(location.pathname);
    return true;
  }

  // ---------------- COPIA DE SEGURIDAD ----------------
  const BACKUP_KEYS = ['calendar', 'shopping', 'recipes', 'inventory', 'categorias'];

  function exportBackup() {
    const datos = {};
    BACKUP_KEYS.forEach(k => { datos[k] = data[k] || {}; });
    const payload = {
      app: 'nuestra-cocina',
      version: 1,
      exportadoEn: new Date().toISOString(),
      casa: cfg.casaNombre || '',
      datos
    };
    const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `nuestra-cocina-copia-${toDateKey(new Date())}.json`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    cfg.lastBackup = Date.now();
    saveCfg();
    toast('💾 Copia descargada. Guárdala en Drive o mándatela por correo.', 4500);
  }

  // Deja solo lo que la app entiende (por si el archivo trae cosas raras).
  function sanitizeBackup(src) {
    const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
    const out = { calendar: {}, shopping: {}, recipes: {}, inventory: { cooked: {}, pantry: {}, cookable: {} }, categorias: {} };
    if (isObj(src.calendar)) {
      Object.entries(src.calendar).forEach(([day, slots]) => {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !isObj(slots)) return;
        SLOTS.forEach(s => {
          if (isObj(slots[s.key])) {
            out.calendar[day] = out.calendar[day] || {};
            out.calendar[day][s.key] = slots[s.key];
          }
        });
      });
    }
    ['shopping', 'recipes', 'categorias'].forEach(k => { if (isObj(src[k])) out[k] = src[k]; });
    if (isObj(src.inventory)) {
      ['cooked', 'pantry', 'cookable'].forEach(k => { if (isObj(src.inventory[k])) out.inventory[k] = src.inventory[k]; });
    }
    return out;
  }

  function countBackup(d) {
    let meals = 0, tasks = 0;
    Object.values(d.calendar).forEach(slots => {
      Object.entries(slots).forEach(([k, v]) => { const n = Object.keys(v || {}).length; if (k === 'tareas') tasks += n; else meals += n; });
    });
    return {
      recetas: Object.keys(d.recipes).length,
      comidas: meals,
      tareas: tasks,
      compra: Object.keys(d.shopping).length,
      inventario: ['cooked', 'pantry', 'cookable'].reduce((n, k) => n + Object.keys(d.inventory[k]).length, 0)
    };
  }

  function openImportBackupModal(payload, datos, skipHistory = false) {
    const c = countBackup(datos);
    const when = payload.exportadoEn ? new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(payload.exportadoEn)) : '';
    openModal(`
      <div class="modal-head">
        <h2>⬆️ Recuperar copia</h2>
        <button class="close-x" data-close-modal>✕</button>
      </div>
      <p style="margin-top:0;">Copia${payload.casa ? ` de <strong>${esc(payload.casa)}</strong>` : ''}${when ? ` del ${esc(when)}` : ''}:</p>
      <ul style="margin:0 0 12px; padding-left:20px; font-size:0.9rem;">
        <li>${c.recetas} recetas</li>
        <li>${c.comidas} comidas y ${c.tareas} tareas en el calendario</li>
        <li>${c.compra} artículos de la compra</li>
        <li>${c.inventario} cosas del inventario</li>
      </ul>
      <div style="display:flex; flex-direction:column; gap:8px;">
        <button type="button" class="btn btn-primary btn-block" id="btnImportMerge">➕ Añadir a lo que ya hay</button>
        <div class="settings-hint" style="margin-top:0;">Recupera lo que falte sin tocar lo que hay ahora.</div>
        <button type="button" class="btn btn-danger btn-block" id="btnImportReplace">♻️ Sustituir todo por la copia</button>
        <div class="settings-hint" style="margin-top:0;">Borra lo que hay ahora${cfg.casaId ? ' en la casa (para toda la familia)' : ''} y deja solo lo de la copia.</div>
      </div>
    `, { skipHistory, onRestore: () => openImportBackupModal(payload, datos, true) });

    document.getElementById('btnImportMerge').onclick = () => { closeModal(); importBackup(datos, false); };
    document.getElementById('btnImportReplace').onclick = () => {
      if (!confirm('¿Seguro? Se borrará lo que hay ahora y se pondrá lo de la copia.')) return;
      closeModal();
      importBackup(datos, true);
    };
  }

  function importBackup(datos, replace) {
    const tasks = []; // tareas con hora: hay que volver a programar sus avisos
    if (replace) {
      const notifications = data.notifications || {};
      data = { ...datos, notifications };
      ensureStructure();
      BACKUP_KEYS.forEach(k => cloudWrite(k, 'PUT', datos[k] && Object.keys(datos[k]).length ? datos[k] : null));
    } else {
      const updates = {};
      const addIfMissing = (target, src, prefix) => {
        Object.entries(src || {}).forEach(([id, v]) => {
          if (target[id] === undefined) { target[id] = v; updates[`${prefix}/${id}`] = v; }
        });
      };
      Object.entries(datos.calendar).forEach(([day, slots]) => {
        Object.entries(slots).forEach(([slot, entries]) => {
          data.calendar[day] = data.calendar[day] || {};
          data.calendar[day][slot] = data.calendar[day][slot] || {};
          addIfMissing(data.calendar[day][slot], entries, `calendar/${day}/${slot}`);
        });
      });
      addIfMissing(data.shopping, datos.shopping, 'shopping');
      addIfMissing(data.recipes, datos.recipes, 'recipes');
      addIfMissing(data.categorias, datos.categorias, 'categorias');
      ['cooked', 'pantry', 'cookable'].forEach(k => addIfMissing(data.inventory[k], datos.inventory[k], `inventory/${k}`));
      if (Object.keys(updates).length) cloudWrite('', 'PATCH', updates);
    }
    // Avisos de las tareas que aún no han pasado
    const today = toDateKey(new Date());
    Object.entries(data.calendar).forEach(([day, slots]) => {
      if (day < today) return;
      Object.entries(slots.tareas || {}).forEach(([id, t]) => {
        if (t && t.time) { t.recordatorio = null; t.recordatorioFecha = null; tasks.push([day, id, t]); }
      });
    });
    tasks.forEach(([day, id, t]) => syncTaskReminder(day, id, t));
    saveLocal();
    renderAll();
    toast(replace ? '♻️ Copia recuperada' : '➕ Copia añadida a lo que había', 3500);
  }

  // Preferencias de pantalla de este móvil (tamaño de letra y aspecto).
  function applyDisplayPrefs() {
    const root = document.documentElement;
    const keepAwakeToggle = document.getElementById('keepAwakeToggle');
    if (keepAwakeToggle) keepAwakeToggle.checked = Boolean(cfg.keepAwake);
    if (cfg.textSize && cfg.textSize !== 'normal') root.dataset.text = cfg.textSize;
    else delete root.dataset.text;
    if (cfg.theme === 'dark' || cfg.theme === 'light') root.dataset.theme = cfg.theme;
    else delete root.dataset.theme;
    // Color de la barra del sistema a juego con el aspecto.
    const dark = cfg.theme === 'dark' || (cfg.theme !== 'light' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#9a3412' : '#ea580c');
  }

  // ---------------- INICIO ----------------
  registerServiceWorker();
  setupAppLogo();
  initData();
  applyDisplayPrefs();
  initAppHistory();
  setupCalendarSwipe();
  renderAll();
  setupAuth();
  if (startTarget) goToTarget(startTarget);
})();
