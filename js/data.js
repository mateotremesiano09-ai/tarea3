'use strict';
/* =========================================================
   PIZZERÍA PIXEL — datos y constantes
   ========================================================= */

const W = 320, H = 180;                 // resolución lógica del canvas
const DAY_LEN = 120;                    // segundos de juego por jornada (11:00 → 23:00)
const OPEN_H = 11, HOURS = 12;
const HOUR_LEN = DAY_LEN / HOURS;       // 10 s de juego por hora
const SAVE_KEY = 'pizzeriaPixel_v1';    // misma clave que la v1: las partidas viejas se migran
const CFG_KEY = 'pizzeriaPixel_cfg';
const SAVE_VERSION = 2;
const GOAL_CASH = 5000, GOAL_REP = 4;

const QUEUE_MAX = 9, OVEN_SLOTS = 2;
const MAX_COOKS = 4, MAX_WAITERS = 2, MAX_MOTOS = 2, MAX_TABLES = 8, MAX_BRANCHES = 3;
const WAITER_WAGE = 25, MOTO_WAGE = 25;

const OVEN_COST = [0, 250, 500, 900];
const DECOR = [
  { n: 'Plantas y macetas', cost: 150 },
  { n: 'Guirnalda de luces', cost: 400 },
  { n: 'Cartel de neón y cuadros', cost: 900 },
];
const FRIDGE = [
  { n: 'Heladera chica', cap: 180, life: 0 },
  { n: 'Heladera grande', cap: 320, life: 0, cost: 250 },
  { n: 'Cámara de frío', cap: 500, life: 2, cost: 700 },
];
const TABLE_COST = 120, WOOD_COST = 800, TRAIN_COST = 300;
const DELIVERY_COST = 600, MOTO_COST = 400;
const BRANCH_COST = [4000, 6000, 9000], BRANCH_REP = 3.5;
const LOANS = [500, 1500, 3000], LOAN_RATE = 0.2, LOAN_DAYS = 10;
const FAINA_CD = 5;                     // segundos de juego entre fainás
const TURBO_LEN = 12, TURBO_CD = 60;    // "¡A full!"

// p = precio por unidad · life = días que dura antes de vencerse
const ING = {
  masa:      { n: 'Masa',      p: 1,   life: 2 },
  salsa:     { n: 'Salsa',     p: 0.5, life: 4 },
  queso:     { n: 'Queso',     p: 1.5, life: 3 },
  cebolla:   { n: 'Cebolla',   p: 0.5, life: 5 },
  pepperoni: { n: 'Pepperoni', p: 2,   life: 6 },
  jamon:     { n: 'Jamón',     p: 2,   life: 3 },
  morron:    { n: 'Morrón',    p: 1,   life: 3 },
};

// pop = popularidad base (qué tan seguido la piden)
const PIZZAS = [
  { id: 'muzza', n: 'Muzzarella',          base: 10,  time: 6,  unlock: 0,    pop: 3,   ing: { masa: 1, salsa: 1, queso: 1 }, tops: [] },
  { id: 'fuga',  n: 'Fugazzeta',           base: 12, time: 7,  unlock: 150,  pop: 2,   ing: { masa: 1, queso: 1, cebolla: 1 }, tops: ['#efe6d2'] },
  { id: 'pepe',  n: 'Pepperoni',           base: 15, time: 7,  unlock: 350,  pop: 2.5, ing: { masa: 1, salsa: 1, queso: 1, pepperoni: 1 }, tops: ['#a93226'] },
  { id: 'jym',   n: 'Jamón y Morrón',      base: 17, time: 8,  unlock: 700,  pop: 2,   ing: { masa: 1, salsa: 1, queso: 1, jamon: 1, morron: 1 }, tops: ['#f1948a', '#27ae60'] },
  { id: 'esp',   n: 'Especial de la Casa', base: 25, time: 10, unlock: 1500, pop: 1.5, ing: { masa: 1, salsa: 1, queso: 2, cebolla: 1, pepperoni: 1, jamon: 1, morron: 1 }, tops: ['#a93226', '#27ae60', '#efe6d2'] },
];
const PZ = Object.fromEntries(PIZZAS.map(p => [p.id, p]));

const MARKETING = [
  { id: 0, n: 'Sin publicidad', cost: 0, mult: 1 },
  { id: 1, n: 'Volantes en el barrio', cost: 25, mult: 1.25 },
  { id: 2, n: 'Aviso en la radio', cost: 90, mult: 1.6 },
];

const RANKS = [
  [0, 'Puesto callejero'], [500, 'Pizzería de barrio'], [2000, 'Pizzería conocida'],
  [5000, 'Pizzería famosa'], [12000, 'Leyenda de la muzza'], [30000, 'Imperio de la pizza'],
];

// w = peso al sortear · flow = clientes en el local · deliv = pedidos por teléfono
const WEATHER = [
  { id: 'sol',    n: '☀️ Soleado', w: 4,   flow: 1,    deliv: 1,   d: 'Día normal.' },
  { id: 'nube',   n: '⛅ Nublado', w: 3,   flow: 1,    deliv: 1.2, d: 'Algunos prefieren pedir a domicilio.' },
  { id: 'lluvia', n: '🌧️ Lluvia',  w: 2,   flow: 0.7,  deliv: 2.5, d: 'Poca gente en el local, muchísimo delivery.' },
  { id: 'calor',  n: '🥵 Calor',   w: 1.5, flow: 0.85, deliv: 1,   d: 'Menos gente y con menos paciencia.', pat: 0.8 },
  { id: 'frio',   n: '🥶 Frío',    w: 1.5, flow: 1.1,  deliv: 1.5, d: 'Con frío dan más ganas de pizza.' },
];

// Noticias de la mañana (afectan todo el día)
const NEWS = [
  { id: 'partido',  n: '⚽ Partido de fútbol',      d: 'Mucha gente y todos quieren pepperoni.', flow: 1.5, fav: 'pepe' },
  { id: 'feriado',  n: '🎉 Feriado',                d: 'La gente sale a comer (+30% clientes).', flow: 1.3 },
  { id: 'festival', n: '🎪 Festival en la plaza',   d: 'Más clientes y dispuestos a gastar más.', flow: 1.3, will: 1.1 },
  { id: 'queso',    n: '🧀 Suba del queso',         d: 'El queso cuesta el doble hoy.', price: { queso: 2 } },
  { id: 'harina',   n: '🌾 Oferta de harina',       d: 'La masa sale a mitad de precio hoy.', price: { masa: 0.5 } },
  { id: 'critico',  n: '🎩 Visita un crítico',      d: 'Un crítico gastronómico viene hoy. Atendelo rápido y bien.' },
  { id: 'paro',     n: '🚌 Paro de transporte',     d: 'Menos gente en la calle, más pedidos por delivery.', flow: 0.75, deliv: 1.6 },
  { id: 'promo',    n: '📉 2x1 en la competencia',  d: 'La pizzería rival hace promo y te saca clientes hoy.', flow: 0.8, rival: true },
];

const ACH = [
  { id: 'primera',   n: 'Primera porción',     d: 'Vendé tu primera pizza.' },
  { id: 'cien',      n: 'Cien pizzas',         d: 'Vendé 100 pizzas.' },
  { id: 'mil',       n: 'Mil pizzas',          d: 'Vendé 1.000 pizzas.' },
  { id: 'recetario', n: 'Recetario completo',  d: 'Aprendé todas las recetas.' },
  { id: 'estrella4', n: 'Cuatro estrellas',    d: 'Llegá a 4★ de reputación.' },
  { id: 'estrella5', n: 'Perfección',          d: 'Llegá a 4,8★ de reputación.' },
  { id: 'impecable', n: 'Día impecable',       d: 'Atendé 25 o más clientes en un día sin perder ninguno.' },
  { id: 'lleno',     n: 'Casa llena',          d: 'Tené todas las sillas ocupadas a la vez (mínimo 8).' },
  { id: 'critico',   n: 'Paladar exigente',    d: 'Dejá contento a un crítico gastronómico.' },
  { id: 'cumple',    n: 'Feliz cumpleaños',    d: 'Entregá un pedido grande a tiempo.' },
  { id: 'delivery',  n: 'Rutero',              d: 'Hacé 50 deliveries.' },
  { id: 'limpieza',  n: 'Trapo en mano',       d: 'Limpiá 30 mesas vos mismo.' },
  { id: 'remontada', n: 'Remontada',           d: 'Salí de números rojos.' },
  { id: 'rico',      n: 'Caja fuerte',         d: 'Juntá $10.000 en caja.' },
  { id: 'sucursal',  n: 'Franquicia',          d: 'Abrí tu primera sucursal.' },
  { id: 'imperio',   n: 'Imperio de la muzza', d: 'Tené 3 sucursales.' },
];

// Tutorial contextual: cada pista aparece una sola vez por partida
const HINTS = {
  welcome:  '👋 ¡Bienvenido! Esto es la mañana: acá preparás el día. Revisá las pestañas y cuando estés listo tocá "¡Abrir la pizzería!".',
  insumos:  '📦 Los insumos se vencen y la heladera tiene lugar limitado. Comprá lo que vas a usar: mirá cuántos días dura cada cosa.',
  patience: '😤 La barrita sobre la cabeza es la paciencia. Tocá a un cliente para regalarle una porción de fainá (gasta 1 de masa) y calmarlo.',
  dirty:    '🧽 Quedó una mesa sucia: nadie se sienta ahí y baja la satisfacción. Tocála para limpiarla (o contratá un mozo).',
  tired:    '😓 Un cocinero está cansado y trabaja más lento. Tocálo para mandarlo a descansar un ratito cuando termine lo que está haciendo.',
  turbo:    '🔥 ¡Se llena! El botón 🔥 pone la cocina "a full" unos segundos, pero cansa a los cocineros. Atajo: tecla T.',
  report:   '📋 Este es el cierre del día. Fijate por qué perdiste clientes: el consejo de abajo te orienta.',
  delivery: '🛵 ¡Entró un pedido por teléfono! Cuando sale del horno, una moto lo lleva sola.',
};

const COOK_NAMES = ['Tano', 'Luigi', 'Marta', 'Pocho', 'Rita', 'Beto', 'Nacho', 'Sofi', 'Chiche', 'Gino',
  'Lula', 'Toto', 'Mirta', 'Rulo', 'Pepa', 'Fito', 'Coca', 'Lalo', 'Nena', 'Rocco'];

const SKIN = ['#f5cba7', '#e0ac69', '#c68642', '#8d5524', '#ffdbac'];
const HAIR = ['#2c1b0e', '#6b3e1e', '#d4a017', '#1a1a1a', '#a0522d', '#7f8c8d', '#c0392b'];
const SHIRT = ['#3498db', '#e67e22', '#9b59b6', '#16a085', '#f1c40f', '#e84393', '#2ecc71', '#34495e', '#d35400'];
const PANTS = ['#2c3e50', '#34495e', '#5d4037', '#1e3799', '#4a4a4a'];
