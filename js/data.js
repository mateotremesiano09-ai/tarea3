'use strict';
/* =========================================================
   PIZZERÍA PIXEL — datos y constantes
   (los textos van en español; se traducen al mostrarse con t())
   ========================================================= */

const W = 320, H = 180;                 // resolución lógica del canvas (×6 = 1920×1080)
const DAY_LEN = 120;                    // segundos de juego por jornada (11:00 → 23:00)
const OPEN_H = 11, HOURS = 12;
const HOUR_LEN = DAY_LEN / HOURS;       // 10 s de juego por hora
const SAVE_KEY = 'pizzeriaPixel_v1';    // misma clave que la v1: las partidas viejas se migran
const CFG_KEY = 'pizzeriaPixel_cfg';
const SAVE_VERSION = 4;   // v4: la partida arranca en un terreno vacío
const GOAL_CASH = 5000, GOAL_REP = 4;

// Versión demo (opcional, por si en itch.io publicás una demo gratis aparte del juego completo):
// capítulos 1-2 de la campaña y 7 días de modo libre. node tools/build-itch.js --demo arma ese zip
// (o abrí el juego con ?demo para probarla).
const DEMO_BUILD = false;
const DEMO = DEMO_BUILD || /[?&]demo\b/.test(location.search);
const DEMO_CHAPTERS = 2, DEMO_DAYS = 7;
const VERSION = '1.0';
// Página del juego en itch.io (ej. 'https://usuario.itch.io/pizzeria-pixel'). Vacío = no se muestran los links.
const ITCH_URL = '';


const OVEN_SLOTS = 2;
// Lugares en la fila: con la segunda caja la fila avanza más rápido y entra más gente esperando
const queueMax = () => (S.registers > 1 ? 12 : 9);
const MAX_COOKS = 4, MAX_WAITERS = 2, MAX_MOTOS = 2, MAX_BRANCHES = 3;
const MENU_MAX = 6, MAX_TOPS = 3;       // recetas en el menú · ingredientes extra por receta propia
const WAITER_WAGE = 25, MOTO_WAGE = 25, CASHIER_WAGE = 20;
const REGISTER_COST = 700;               // segunda caja con cajero: la fila avanza al doble en las horas pico

// La partida arranca con un terreno vacío y un presupuesto: primero hay que construir lo básico
const START_BUDGET = 2300;
const BUILD = {
  local: { n: 'Obra del local', cost: 900, d: 'Paredes, piso, luz, gas y baño. Sin la obra no se puede instalar nada.' },
  mostrador: { n: 'Mostrador y caja', cost: 250, d: 'Donde la gente hace el pedido y paga.' },
};
const OVEN_COST = [300, 250, 500, 900];   // el primero es el horno eléctrico básico
const DECOR = [
  { n: 'Plantas en la vidriera', cost: 150 },
  { n: 'Guirnalda de luces', cost: 400 },
  { n: 'Cartel de neón y cuadros', cost: 900 },
];
const FRIDGE = [
  { n: 'Heladera chica', cap: 180, life: 0, cost: 150 },
  { n: 'Heladera grande', cap: 320, life: 0, cost: 250 },
  { n: 'Cámara de frío', cap: 500, life: 2, cost: 700 },
];
const WOOD_COST = 800, TRAIN_COST = 300;
const DELIVERY_COST = 600, MOTO_COST = 400;
const BRANCH_COST = [4000, 6000, 9000], BRANCH_REP = 3.5;
const LOANS = [500, 1500, 3000], LOAN_RATE = 0.2, LOAN_DAYS = 10;
const FAINA_CD = 5;                     // segundos de juego entre fainás
const TURBO_LEN = 12, TURBO_CD = 60;    // "¡A full!"

// ---------- Salón: grilla del editor (baldosas de 9 px) ----------
const TILE = 9, GY0 = 62;               // la grilla arranca donde arranca el piso
const GC = 17, GR0 = 7, GR1 = 12;       // columnas 0..16 · fila 7 = pasillo · filas 8..12 = muebles
const AREA = [
  { cols: 9, cost: 0, rent: 0 },
  { cols: 13, cost: 600, rent: 20, n: 'Ampliar el salón' },
  { cols: 17, cost: 1200, rent: 40, n: 'Ampliar el salón hasta el fondo' },
];
const ITEMS = {
  mesa:    { n: 'Mesa (2 sillas)', w: 4, h: 2, cost: 120, amb: 0 },
  planta:  { n: 'Planta', w: 1, h: 1, cost: 40, amb: 1 },
  farol:   { n: 'Farol', w: 1, h: 1, cost: 70, amb: 1.5 },
  bebidas: { n: 'Heladera de bebidas', w: 2, h: 2, cost: 250, amb: 0.5, d: 'Los que se sientan compran una bebida (+$2).' },
  tele:    { n: 'Tele para el fútbol', w: 2, h: 1, cost: 300, amb: 1, d: 'Los días de partido viene más gente y los hinchas quedan felices.' },
  rocola:  { n: 'Rocola', w: 2, h: 2, cost: 350, amb: 4, d: 'Pone mucho ambiente.' },
};

// ---------- Clientes ----------
// will = cuánto pagan · pat = paciencia · tip = propina
const CTYPES = {
  familia:    { n: 'Familias',    s: 'Fam', will: 1.0,  pat: 1.1,  tip: 1.2 },
  estudiante: { n: 'Estudiantes', s: 'Est', will: 0.85, pat: 1.0,  tip: 0.6 },
  oficinista: { n: 'Oficinistas', s: 'Ofi', will: 1.2,  pat: 0.75, tip: 1.0 },
  jubilado:   { n: 'Jubilados',   s: 'Jub', will: 0.9,  pat: 1.4,  tip: 1.1 },
  turista:    { n: 'Turistas',    s: 'Tur', will: 1.35, pat: 1.0,  tip: 1.4 },
  hincha:     { n: 'Hinchas',     s: 'Hin', will: 1.0,  pat: 0.9,  tip: 0.8 },
};
// Quién viene según la hora (modo libre; la campaña lo ajusta por barrio)
const MIX = [
  { to: 14, w: { familia: 1, estudiante: 2, oficinista: 4, jubilado: 2, turista: 1, hincha: 1 } },
  { to: 18, w: { familia: 1, estudiante: 3, oficinista: 1, jubilado: 3, turista: 2, hincha: 1 } },
  { to: 24, w: { familia: 4, estudiante: 2, oficinista: 1, jubilado: 1, turista: 1, hincha: 2 } },
];

// ---------- Ingredientes ----------
// p = precio por unidad · life = días que dura · sup = costo del proveedor (0 = disponible)
// c = colores para dibujarlo · like = gusto de cada tipo de cliente (-2 a 2)
const L = (familia, estudiante, oficinista, jubilado, turista, hincha) => ({ familia, estudiante, oficinista, jubilado, turista, hincha });
const ING = {
  masa:      { n: 'Masa',      p: 1,   life: 2, base: true },
  salsa:     { n: 'Salsa',     p: 0.5, life: 4, base: true },
  queso:     { n: 'Queso',     p: 1.5, life: 3, base: true },
  cebolla:   { n: 'Cebolla',   p: 0.5, life: 5, sup: 0,   c: ['#efe6d2'],            like: L(1, 0, 0, 2, 1, 1) },
  jamon:     { n: 'Jamón',     p: 2,   life: 3, sup: 0,   c: ['#f1948a'],            like: L(2, 1, 0, 1, 0, 1) },
  morron:    { n: 'Morrón',    p: 1,   life: 3, sup: 0,   c: ['#27ae60', '#e74c3c'], like: L(1, -1, 1, 1, 1, 0) },
  pepperoni: { n: 'Pepperoni', p: 2,   life: 6, sup: 150, c: ['#a93226'],            like: L(1, 2, 0, -1, 1, 2) },
  aceitunas: { n: 'Aceitunas', p: 1.5, life: 8, sup: 100, c: ['#2d3436'],            like: L(-1, -1, 1, 1, 1, 0) },
  huevo:     { n: 'Huevo',     p: 1,   life: 4, sup: 80,  c: ['#ffffff', '#f9ca24'], like: L(1, 0, -1, 2, -1, 1) },
  panceta:   { n: 'Panceta',   p: 2.5, life: 4, sup: 200, c: ['#e17055'],            like: L(0, 2, 1, -1, 0, 2) },
  rucula:    { n: 'Rúcula',    p: 2,   life: 2, sup: 200, c: ['#6ab04c'],            like: L(-1, -1, 2, 0, 2, -2) },
  anana:     { n: 'Ananá',     p: 2,   life: 4, sup: 150, c: ['#fdcb6e'],            like: L(1, 2, -1, -2, 1, -2) },
  palmitos:  { n: 'Palmitos',  p: 3,   life: 6, sup: 250, c: ['#f5f0d0'],            like: L(0, -1, 1, 1, 2, -1) },
  calabresa: { n: 'Calabresa', p: 2,   life: 5, sup: 180, c: ['#b03a2e', '#e8a07a'], like: L(1, 2, 0, 0, -1, 2) },
  choclo:    { n: 'Choclo',    p: 1,   life: 4, sup: 100, c: ['#f7d046'],            like: L(2, 0, 0, 2, -1, 0) },
  roquefort: { n: 'Roquefort', p: 3,   life: 6, sup: 250, c: ['#eef2f3', '#5d8aa8'], like: L(-1, -2, 2, 1, 2, -1) },
};
const TOPS = Object.keys(ING).filter(k => !ING[k].base);
const START_INGS = ['masa', 'salsa', 'queso', 'cebolla', 'jamon', 'morron'];

// Recetas clásicas (se aprenden pagando). bonus = cariño extra de la gente por ser un clásico.
const PIZZAS = [
  { id: 'muzza', n: 'Muzzarella',          base: 10, time: 6,  unlock: 0,    bonus: 0.6, ing: { masa: 1, salsa: 1, queso: 1 } },
  { id: 'fuga',  n: 'Fugazzeta',           base: 12, time: 7,  unlock: 150,  bonus: 0.2, ing: { masa: 1, queso: 1, cebolla: 1 } },
  { id: 'pepe',  n: 'Pepperoni',           base: 15, time: 7,  unlock: 350,  bonus: 0.2, ing: { masa: 1, salsa: 1, queso: 1, pepperoni: 1 } },
  { id: 'choclo', n: 'Choclo',             base: 14, time: 7,  unlock: 400,  bonus: 0.3, ing: { masa: 1, queso: 1, choclo: 1 } },
  { id: 'calab', n: 'Calabresa',           base: 16, time: 7,  unlock: 500,  bonus: 0.3, ing: { masa: 1, salsa: 1, queso: 1, calabresa: 1 } },
  { id: 'jym',   n: 'Jamón y Morrón',      base: 17, time: 8,  unlock: 700,  bonus: 0.2, ing: { masa: 1, salsa: 1, queso: 1, jamon: 1, morron: 1 } },
  { id: 'esp',   n: 'Especial de la Casa', base: 25, time: 10, unlock: 1500, bonus: 0.5, ing: { masa: 1, salsa: 1, queso: 2, cebolla: 1, pepperoni: 1, jamon: 1, morron: 1 } },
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
// Semana: el día 1 es lunes. flow = cuánta gente viene (el promedio de la semana da 1) · mix = quién viene más o menos
const WEEK = [
  { n: 'Lunes', s: 'Lun', flow: 0.85 },
  { n: 'Martes', s: 'Mar', flow: 0.9 },
  { n: 'Miércoles', s: 'Mié', flow: 0.95 },
  { n: 'Jueves', s: 'Jue', flow: 1 },
  { n: 'Viernes', s: 'Vie', flow: 1.1, mix: { estudiante: 1.4, hincha: 1.3 } },
  { n: 'Sábado', s: 'Sáb', flow: 1.2, mix: { familia: 1.6, turista: 1.4, oficinista: 0.3 } },
  { n: 'Domingo', s: 'Dom', flow: 1, mix: { familia: 1.8, jubilado: 1.3, oficinista: 0.2 } },
];
const weekday = d => WEEK[(Math.max(1, d) - 1) % 7];

const WEATHER = [
  { id: 'sol',    n: 'Soleado', w: 4,   flow: 1,    deliv: 1,   d: 'Día normal.' },
  { id: 'nube',   n: 'Nublado', w: 3,   flow: 1,    deliv: 1.2, d: 'Algunos prefieren pedir a domicilio.' },
  { id: 'lluvia', n: 'Lluvia',  w: 2,   flow: 0.7,  deliv: 2.5, d: 'Poca gente en el local, muchísimo delivery.' },
  { id: 'calor',  n: 'Calor',   w: 1.5, flow: 0.85, deliv: 1,   d: 'Menos gente y con menos paciencia.', pat: 0.8 },
  { id: 'frio',   n: 'Frío',    w: 1.5, flow: 1.1,  deliv: 1.5, d: 'Con frío dan más ganas de pizza.' },
];

// Estaciones (solo modo libre): cada una dura una semana y cambia el clima, quién viene y el ingrediente de la temporada
const SEASON_LEN = 7;
const SEASONS = [
  { id: 'primavera', n: 'Primavera', d: 'Días lindos y gente en la calle.', ing: 'morron',
    weather: { sol: 1.4, nube: 1, lluvia: 0.9, calor: 0.5, frio: 0.4 }, mix: { familia: 1.2, jubilado: 1.2 }, flow: 1.05 },
  { id: 'verano', n: 'Verano', d: 'Calor y turistas: la rambla se llena y el delivery afloja.', ing: 'palmitos',
    weather: { sol: 1.6, nube: 0.8, lluvia: 0.6, calor: 2.4, frio: 0 }, mix: { turista: 1.7, familia: 1.2, oficinista: 0.8 }, flow: 1.05, deliv: 0.85 },
  { id: 'otono', n: 'Otoño', d: 'Vuelven las clases y la oficina: más estudiantes y oficinistas.', ing: 'choclo',
    weather: { sol: 0.9, nube: 1.6, lluvia: 1.3, calor: 0.3, frio: 0.9 }, mix: { estudiante: 1.4, oficinista: 1.3, turista: 0.7 }, flow: 1 },
  { id: 'invierno', n: 'Invierno', d: 'Frío y lluvia: explota el delivery y se piden pizzas contundentes.', ing: 'calabresa',
    weather: { sol: 0.6, nube: 1.1, lluvia: 1.6, calor: 0, frio: 2.6 }, mix: { familia: 1.2, hincha: 1.2, turista: 0.5 }, flow: 1, deliv: 1.3 },
];

// Desafío del día: 5 jornadas con el mismo escenario para todos (se guarda aparte de la partida)
const CHAL_DAYS = 5, CHAL_KEY = 'pizzeriaPixel_chal', DAILY_KEY = 'pizzeriaPixel_daily';
const CHAL_TWISTS = [
  { id: 'lluvia', n: 'Semana de lluvia', d: 'Llueve todos los días. Arrancás con delivery y una moto.' },
  { id: 'cruceros', n: 'Temporada de cruceros', d: 'Todos los días llega un crucero lleno de turistas.' },
  { id: 'criticos', n: 'Semana de críticos', d: 'Todos los días viene un crítico gastronómico.' },
  { id: 'queso', n: 'Queso por las nubes', d: 'El queso cuesta el doble toda la semana.' },
  { id: 'copa', n: 'Copa América', d: 'Partido todos los días. Arrancás con una tele en el salón.' },
  { id: 'pepino', n: 'Don Pepino en guerra', d: 'La pizzería rival arranca con 3,8 estrellas.' },
  { id: 'chico', n: 'Local chiquito', d: 'Arrancás con poca plata, una mesa y un solo horno.' },
];

// Noticias de la mañana (afectan todo el día). mix = cambia quién viene.
const NEWS = [
  { id: 'partido',  n: 'Partido de fútbol',      d: 'Juega la celeste: el barrio se llena de hinchas.', flow: 1.5, mix: { hincha: 5 } },
  { id: 'feriado',  n: 'Feriado',                d: 'Las familias salen a comer (+30% clientes).', flow: 1.3, mix: { familia: 2 } },
  { id: 'festival', n: 'Festival en la plaza',   d: 'Más clientes, muchos turistas y dispuestos a gastar.', flow: 1.3, will: 1.1, mix: { turista: 3 } },
  { id: 'crucero',  n: 'Llegó un crucero',       d: 'El puerto se llena de turistas.', flow: 1.2, mix: { turista: 4 } },
  { id: 'parciales', n: 'Semana de parciales',   d: 'Los estudiantes salen a comer algo barato.', flow: 1.1, mix: { estudiante: 3 } },
  { id: 'queso',    n: 'Suba del queso',         d: 'El queso cuesta el doble hoy.', price: { queso: 2 } },
  { id: 'harina',   n: 'Oferta de harina',       d: 'La masa sale a mitad de precio hoy.', price: { masa: 0.5 } },
  { id: 'critico',  n: 'Visita un crítico',      d: 'Un crítico gastronómico viene hoy. Atendelo rápido y bien.' },
  { id: 'paro',     n: 'Paro de transporte',     d: 'Menos gente en la calle, más pedidos por delivery.', flow: 0.75, deliv: 1.6, mix: { oficinista: 0.5 } },
  { id: 'promo',    n: '2x1 en lo de Don Pepino', d: 'La pizzería rival hace promo y te saca clientes hoy.', flow: 0.8, rival: true },
];

const ACH = [
  { id: 'primera',   n: 'Primera porción',     d: 'Vendé tu primera pizza.' },
  { id: 'cien',      n: 'Cien pizzas',         d: 'Vendé 100 pizzas.' },
  { id: 'mil',       n: 'Mil pizzas',          d: 'Vendé 1.000 pizzas.' },
  { id: 'recetario', n: 'Recetario completo',  d: 'Aprendé todas las recetas clásicas.' },
  { id: 'chef',      n: 'Cocinero creativo',   d: 'Inventá 3 recetas propias.' },
  { id: 'anana',     n: 'Polémica',            d: 'Vendé 20 pizzas con ananá.' },
  { id: 'ambiente',  n: 'Lindo boliche',       d: 'Llegá a 10 de ambiente en el salón.' },
  { id: 'estrella4', n: 'Cuatro estrellas',    d: 'Llegá a 4 estrellas de reputación.' },
  { id: 'estrella5', n: 'Perfección',          d: 'Llegá a 4,8 estrellas de reputación.' },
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
  { id: 'concurso',  n: 'Jurado conquistado',  d: 'Ganá un concurso de pizzas.' },
  { id: 'tricampeon', n: 'Tricampeón',         d: 'Ganá 3 concursos de pizzas.' },
  { id: 'estaciones', n: 'Las cuatro estaciones', d: 'Llegá al día 29 en el modo libre (un año entero).' },
  { id: 'desafio',   n: 'Desafiante',          d: 'Terminá un desafío del día.' },
  { id: 'record',    n: 'Récord del barrio',   d: 'Hacé 2.500 puntos en un desafío del día.' },
];

// Tutorial contextual: cada pista aparece una sola vez por partida
const HINTS = {
  welcome:  'Este es tu terreno. Con el presupuesto hacé la obra del local e instalá mostrador, horno y heladera (pestaña Hoy o Local). Después comprá insumos y abrí la pizzería.',
  insumos:  'Los insumos se vencen y la heladera tiene lugar limitado. Comprá lo que vas a usar: mirá cuántos días dura cada cosa.',
  recetas:  'Podés inventar tus propias pizzas. Cada tipo de cliente tiene sus gustos: la tira de colores muestra a quién le gusta cada receta.',
  editor:   'Este es tu salón: elegí un mueble abajo y tocá el piso para ubicarlo. Las sillas tienen que quedar con lugar para llegar.',
  patience: 'La barrita sobre la cabeza es la paciencia. Tocá a un cliente para regalarle una porción de fainá (gasta 1 de masa) y calmarlo.',
  dirty:    'Quedó una mesa sucia: nadie se sienta ahí y baja la satisfacción. Tocála para limpiarla (o contratá un mozo).',
  tired:    'Un cocinero está cansado y trabaja más lento. Tocálo para mandarlo a descansar un ratito cuando termine lo que está haciendo.',
  turbo:    'Se está llenando. El botón de turbo acelera la cocina unos segundos, pero cansa a los cocineros. Atajo: tecla T.',
  report:   'Este es el cierre del día. Fijate por qué perdiste clientes: el consejo de abajo te orienta.',
  delivery: '¡Entró un pedido por teléfono! Cuando sale del horno, una moto lo lleva sola.',
  contest:  'Hoy hay concurso de pizzas. En la pestaña Hoy elegí qué receta presentar antes de abrir: el jurado premia según el tema.',
};

const COOK_NAMES = ['Tano', 'Luigi', 'Marta', 'Pocho', 'Rita', 'Beto', 'Nacho', 'Sofi', 'Chiche', 'Gino',
  'Lula', 'Toto', 'Mirta', 'Rulo', 'Pepa', 'Fito', 'Coca', 'Lalo', 'Nena', 'Rocco'];

const SKIN = ['#f5cba7', '#e0ac69', '#c68642', '#8d5524', '#ffdbac'];
const HAIR = ['#2c1b0e', '#6b3e1e', '#d4a017', '#1a1a1a', '#a0522d', '#7f8c8d', '#c0392b'];
const SHIRT = ['#3498db', '#e67e22', '#9b59b6', '#16a085', '#f1c40f', '#e84393', '#2ecc71', '#34495e', '#d35400'];
const PANTS = ['#2c3e50', '#34495e', '#5d4037', '#1e3799', '#4a4a4a'];
