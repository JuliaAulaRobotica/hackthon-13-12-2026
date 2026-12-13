'use strict';
/* =====================================================================
   CORRE PRO MERCADO! — jogo da Aurora (Hackathon Apagão Solar)
   Seções: 1 Config/Dados · 2 Utilidades · 3 Áudio · 4 Estado/Input
           5 Mercado (update) · 6 Mercado (render) · 7 HUD
           8 Transição/Apagão · 9 Sobrevivência · 10 Tela final · 11 Boot
           12 Cinemáticas (jornal na TV, ida ao mercado, passagem dos dias)

   SOLUÇÃO PERFEITA (a única que vale 100/100 — conferida por força bruta em todos os carrinhos ≤8 vagas/≤R$100)
   Carrinho — exatamente R$ 100 e 8/8 vagas (preços fixos; prateleiras sorteadas a cada partida):
     Água galão 5 L R$14 (2 vagas) · Enlatados comuns (9) R$11 · Água sanitária R$5 · Lanterna a pilha R$20
     Pilhas AA R$12 · Remédio para pressão R$22 · Kit primeiros socorros R$16
   Pegadinhas da solução: (1) lata comum, sem abridor — abre com a ponta de uma colher (situação "lata");
     (2) água sanitária — trata a chuva do quintal (situação "chuva", +3 rações);
     (3) SEM rádio — SMS com o CEP para 40199 traz os alertas da Defesa Civil mesmo sem internet.
     A compra "óbvia" (galão + abre-fácil + lanterna + AA + rádio + remédio + kit) custa R$ 124: não cabe.
   Iscas: água 6×500 ml (3 rações), refri (1 ração), abre-fácil (R$4 a mais), abridor, macarrão (gasta água),
     lanterna USB (morre no dia 2), pilhas AAA (não servem), rádio, caixa Bluetooth, remédio de dor,
     álcool em gel (não trata água), carregador solar, power bank, gelo, velas, carne, sorvete, pizza, pão.
   Racionamento: todo dia, 1 água + 1 comida para cada um (3 pessoas × 5 dias = 15 de cada).
     Água: 3 de casa + 5 do galão + 2 da torneira (caixa d'água) + 2 do ponto de distribuição (SMS)
     + 3 da chuva tratada = 15. Comida: 6 da geladeira (bem fechada, dias 1–2) + 9 latas comuns = 15.
     Sobra zero, R$ 0 no bolso.
   Fome/sede: cada dia sem ração tira Saúde (água −35 no 1º dia, −55 depois; comida −20, depois −45),
     e os dias se acumulam. Sem comprar comida ou sem comprar água, alguém vai para o hospital.
   Situações (opções em ordem sorteada; técnica certa):
     Dia 1  geladeira parou → porta fechada, congelados juntos sob cobertores, perecíveis primeiro
            noite no escuro → acender a lanterna
     Dia 2  lata sem abridor (armadilha que faz parte da solução) → colher em vaivém
     Dia 2/3 caixa d'água vai secar → encher garrafas/baldes limpos e tampados (+2)
            sem notícias → SMS 40199 (+2 e informação)
     Dia 3  choveu no quintal → coar + 2 gotas de água sanitária por litro + 30 min (+3)
     Dia 4  pressão da Mãe → comprimido da pressão (dose normal) + repouso em lugar fresco
     Dia 4/5 2 surpresas entre: celular 20% → modo avião/economia + ponto de encontro · calor →
            cortinas fechadas de dia, janelas abertas à noite, panos úmidos · gerador na garagem →
            levar ao quintal · febre → antitérmico do kit na dose da bula · corte → kit ·
            mercadinho → ficar em casa · Dona Cida → levar ao ponto de distribuição
     Dia 5  a energia voltou → religar um aparelho por vez
     Outras armadilhas (só com iscas): cheiro estranho → jogar fora · pilhas não servem → AA do
     controle remoto · lanterna USB apagou → power bank · macarrão → cozinhar junto com pouca água.
   Resultado: Você, Mãe e Lucas com Saúde 100, Sede 0 e Fome 0 no fim do dia 5.
   (A Mãe começa com 85: o remédio diário e as noites bem cuidadas levam a 100.)
   Extras que NÃO mudam a solução: tempo esgotado cobra o carrinho sozinho (igual a pagar); a noite interativa só dá
     medalha; a ação do dia "Organizar a casa" é neutra (as outras têm risco e tiram a chance do 100/100).
   Debug: window.__debug = {forceExtra:['calor','gerador']} força as surpresas (até 2);
          window.__debug.perfectCart lista o carrinho perfeito.
   ===================================================================== */

/* ===================== 1. CONFIG & DADOS ===================== */
const W = 1000, H = 700;
const BUDGET = 100, CART_SLOTS = 8, TIME_LIMIT = 60;
const PLAYER_SPEED = 215, GRAB_RANGE = 66;

const ITEMS = [
  // --- bebidas e limpeza ---
  {id:'agua',      name:'Água galão 5 L',         short:'5 L',        price:14, slots:2, kind:'good', color:'#38C6FF',
   why:'5 litros = 5 rações. Água é a prioridade nº 1.',
   miss:'Só com a água de graça (torneira, ponto de distribuição, chuva) não dá para fechar os 5 dias.'},
  {id:'agua6',     name:'Água mineral 6×500 ml',  short:'3 L',        price:9,  slots:1, kind:'meh',  color:'#8fd0ff',
   why:'São 3 litros: 3 rações numa vaga só. Ajuda, mas não fecha a conta sozinha.'},
  {id:'refri',     name:'Refrigerante 2 L',       short:'2 L',        price:8,  slots:1, kind:'meh',  color:'#B5434B', promo:'OFERTA',
   why:'Refrigerante não hidrata como água: os 2 litros contam só 1 ração.'},
  {id:'sanitaria', name:'Água sanitária 1 L',     short:'cloro',      price:5,  slots:1, kind:'good', color:'#d7f0ff',
   why:'Tratou a água da chuva: 2 gotas por litro e 30 minutos de espera. R$ 5 que viraram 3 rações de água.',
   miss:'Sem água sanitária, a água da chuva do quintal não pôde ser tratada.'},
  {id:'alcool',    name:'Álcool em gel 70%',      short:'gel',        price:7,  slots:1, kind:'bad',  color:'#c9f5e4',
   why:'Limpa as mãos, mas não serve para tratar água de beber.'},
  // --- mercearia ---
  {id:'enlatadosAF', name:'Enlatados abre-fácil (9)', short:'abre-fácil', price:15, slots:1, kind:'meh', color:'#C9CEDF',
   why:'Práticas, mas custam R$ 4 a mais que as latas comuns pelas mesmas 9 rações.'},
  {id:'enlatados', name:'Enlatados (9)',          short:'lata comum', price:11, slots:1, kind:'good', color:'#b9bed3',
   why:'Lata comum abre com a ponta de uma colher em vaivém: as mesmas 9 rações pelo menor preço.',
   miss:'Sem comida que dure sem geladeira, a fome aperta a partir do 3º dia.'},
  {id:'abridor',   name:'Abridor de latas',       short:'abridor',    price:4,  slots:1, kind:'meh',  color:'#9097b5',
   why:'Útil, mas uma colher de metal abre lata comum: foi vaga e dinheiro a menos.'},
  {id:'macarrao',  name:'Macarrão instantâneo (6)', short:'miojo',    price:6,  slots:1, kind:'bad',  color:'#F2C14E', promo:'LEVE 6',
   why:'Barato e enche, mas precisa de água e fogo: gasta justamente a água que falta.'},
  {id:'pao',       name:'Pão de forma',           short:'pão',        price:7,  slots:1, kind:'meh',  color:'#D9A15B',
   why:'Alimenta, mas mofa em uns 2 dias.'},
  // --- luz e energia ---
  {id:'lanterna',  name:'Lanterna a pilha',       short:'usa AA',     price:20, slots:1, kind:'good', color:'#FFB020',
   why:'Luz segura enquanto houver pilhas AA. Atenção: não vem com pilhas.',
   miss:'Sem lanterna, a noite fica no escuro — e escuro causa quedas.'},
  {id:'lanternaUSB', name:'Lanterna recarregável USB', short:'USB',   price:15, slots:1, kind:'bad',  color:'#f0a83c',
   why:'Vem com carga para uma noite. Sem tomada, não recarrega.'},
  {id:'velas',     name:'Velas + fósforos',       short:'velas',      price:4,  slots:1, kind:'bad',  color:'#F4EBD0', promo:'LEVE 2 PAGUE 1',
   why:'Vela é uma das maiores causas de incêndio em apagões. Prefira lanterna.'},
  {id:'pilhasAA',  name:'Pilhas AA (4 un.)',      short:'AA',         price:12, slots:1, kind:'good', color:'#3DF0A8',
   why:'Servem na lanterna e no rádio — sempre confira o tamanho.',
   miss:'Sem pilhas AA, lanterna e rádio não funcionam.'},
  {id:'pilhasAAA', name:'Pilhas AAA (4 un.)',     short:'AAA',        price:9,  slots:1, kind:'bad',  color:'#4fc79c', promo:'PROMO',
   why:'Mais finas: não servem na lanterna nem no rádio, que usam AA.'},
  {id:'radio',     name:'Rádio AM/FM a pilha',    short:'AM/FM · AA', price:25, slots:1, kind:'meh',  color:'#A57BFF',
   why:'Funciona sem internet, mas o SMS para 40199 trouxe as mesmas notícias de graça: R$ 25 que fizeram falta.'},
  // --- farmácia e celular ---
  {id:'remedios',  name:'Remédio para pressão',   short:'pressão',    price:22, slots:1, kind:'good', color:'#FF9F5A',
   why:'A Mãe tem pressão alta: remédio de uso contínuo não pode faltar.',
   miss:'Sem o remédio, a pressão da Mãe subiu todos os dias.'},
  {id:'remDor',    name:'Remédio para dor de cabeça', short:'dor',    price:9,  slots:1, kind:'bad',  color:'#f5a36b',
   why:'Caixa parecida, remédio errado: alivia a dor, mas não controla a pressão da Mãe.'},
  {id:'kit',       name:'Kit primeiros socorros', short:'kit',        price:16, slots:1, kind:'good', color:'#F1F2F8',
   why:'Termômetro, antitérmico, soro e curativos: cortes e febres tratados em casa.',
   miss:'Sem kit, um corte ou uma febre não tem como ser tratado em casa.'},
  {id:'caixaBT',   name:'Caixa de som Bluetooth', short:'Bluetooth',  price:22, slots:1, kind:'bad',  color:'#7a5fd6',
   why:'Só toca o que vem do celular: sem internet e sem AM/FM, não recebe a Defesa Civil.'},
  {id:'powerbank', name:'Power bank',             short:'carrega o celular', price:30, slots:1, kind:'good', color:'#6C7299',
   why:'Recarrega o celular para ligar 192/193 numa emergência.',
   miss:'Sem bateria extra, o celular pode morrer na hora errada.'},
  {id:'solar',     name:'Carregador solar',       short:'solar',      price:35, slots:1, kind:'meh',  color:'#3d6f8a',
   why:'Carrega devagar e só com sol forte: ajuda, mas custa mais de um terço do orçamento.'},
  // --- frios ---
  {id:'carne',     name:'Carne',                  short:'carne',      price:22, slots:1, kind:'bad',  color:'#E0525F', promo:'OFERTA',
   why:'Perecível: sem geladeira, estraga em menos de um dia.'},
  {id:'sorvete',   name:'Sorvete',                short:'sorvete',    price:9,  slots:1, kind:'bad',  color:'#FF9EC4',
   why:'Sem freezer, derrete em poucas horas.'},
  {id:'pizza',     name:'Pizza congelada',        short:'pizza',      price:14, slots:1, kind:'bad',  color:'#F2C14E',
   why:'Precisa de freezer e forno elétrico — inútil no apagão.'},
  {id:'gelo',      name:'Gelo 5 kg',              short:'gelo',       price:8,  slots:1, kind:'meh',  color:'#bfe3ff',
   why:'Derrete em menos de um dia. A geladeira fechada já segura o frio por horas.'},
];
ITEMS.forEach(i => { i.x = 0; i.y = 0; });
const ITEM = Object.fromEntries(ITEMS.map(i => [i.id, i]));
// Corredores por categoria (a ordem dos corredores e das prateleiras é sorteada a cada partida)
const GROUPS = [
  {label:'Mercearia',          color:'#FF7A59', items:['enlatadosAF', 'enlatados', 'abridor', 'macarrao', 'pao']},
  {label:'Bebidas e limpeza',  color:'#38C6FF', items:['agua', 'agua6', 'refri', 'sanitaria', 'alcool']},
  {label:'Luz e energia',      color:'#FFB020', items:['lanterna', 'lanternaUSB', 'velas', 'pilhasAA', 'pilhasAAA', 'radio']},
  {label:'Farmácia e celular', color:'#3DF0A8', items:['remedios', 'remDor', 'kit', 'caixaBT', 'powerbank', 'solar']},
];
const FRIDGE_ITEMS = ['carne', 'sorvete', 'pizza', 'gelo'];
const AISLE_X = [205, 405, 605, 805], SLOT_Y = [185, 240, 295, 350, 405, 460], FRIDGE_X = [250, 370, 490, 610];
function layoutMarket() {
  const order = shuffle([0, 1, 2, 3]);
  order.forEach((g, a) => {
    SHELVES[a + 1].label = GROUPS[g].label; SHELVES[a + 1].color = GROUPS[g].color;
    const slots = shuffle([0, 1, 2, 3, 4, 5]);
    GROUPS[g].items.forEach((id, k) => { ITEM[id].x = AISLE_X[a]; ITEM[id].y = SLOT_Y[slots[k]]; });
  });
  shuffle(FRIDGE_ITEMS.slice()).forEach((id, k) => { ITEM[id].x = FRIDGE_X[k]; ITEM[id].y = 45; });
}

// Estantes / paredes (retângulos sólidos)
const SHELVES = [
  {x:150, y:20,  w:560, h:50, type:'fridge', label:'FRIOS'},
  {x:180, y:160, w:50,  h:320, label:''},
  {x:380, y:160, w:50,  h:320, label:''},
  {x:580, y:160, w:50,  h:320, label:''},
  {x:780, y:160, w:50,  h:320, label:''},
  {x:850, y:540, w:110, h:44,  type:'counter'},
];
const WALLS = [
  {x:0, y:0, w:W, h:20}, {x:0, y:0, w:20, h:H}, {x:W-20, y:0, w:20, h:H},
  {x:0, y:H-20, w:60, h:20}, {x:170, y:H-20, w:W-170, h:20},
];
const SOLIDS = SHELVES.concat(WALLS);
const PAY_ZONE = {x:905, y:632, r:52};
const SELF_ZONE = {x:650, y:628, r:44}; // autoatendimento: sem fila
const RESTOCK_GAPS = [230, 430, 630];
const SPILL = {x:705, y:330, r:40};
const ENTRANCE = {x:115, y:640};
const NPC_PATH = [[305,120],[305,540],[505,540],[505,120]];

/* ===================== 2. UTILIDADES ===================== */
const $ = s => document.querySelector(s);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const brl = v => 'R$ ' + v;
function rr(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath(); c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function restartAnim(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

/* ===================== 3. ÁUDIO (WebAudio, opcional) ===================== */
let actx = null, muted = false;
function audioInit() {
  if (actx) return;
  try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { actx = null; }
}
function beep(freq, dur = 0.08, type = 'square', vol = 0.05, slideTo = null, delay = 0) {
  if (!actx || muted) return;
  const t = actx.currentTime + delay;
  const o = actx.createOscillator(), g = actx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + dur + 0.02);
}
const SFX = {
  grab: () => { beep(660, .07, 'square', .05); beep(990, .09, 'square', .05, null, .06); },
  drop: () => beep(500, .12, 'triangle', .06, 260),
  err:  () => { beep(160, .14, 'sawtooth', .05); beep(130, .16, 'sawtooth', .05, null, .1); },
  tick: () => beep(1200, .04, 'square', .03),
  pay:  () => { [880, 1100, 1320, 1760].forEach((f, i) => beep(f, .1, 'square', .045, null, i * .07)); },
  boom: () => { beep(90, 1.2, 'sawtooth', .12, 30); beep(60, 1.4, 'sine', .15, 25); },
  click:() => beep(720, .05, 'triangle', .05),
  good: () => { beep(660, .1, 'triangle', .06); beep(880, .14, 'triangle', .06, null, .09); },
  bad:  () => beep(220, .25, 'triangle', .07, 140),
  win:  () => { [523, 659, 784, 1046].forEach((f, i) => beep(f, .18, 'triangle', .07, null, i * .12)); },
};
$('#muteBtn').addEventListener('click', () => {
  muted = !muted; $('#muteBtn').textContent = muted ? 'Som: desligado' : 'Som: ligado';
});

/* ===================== 4. ESTADO & INPUT ===================== */
const cv = $('#cv'), ctx = cv.getContext('2d');
const stageEl = $('#stage');
let phase = 'intro'; // intro | market | blackout | survive | end
let isTouch = ('ontouchstart' in window) || matchMedia('(pointer: coarse)').matches;
if (isTouch) document.body.classList.add('touch');

const G = {}; // estado do mercado
function resetMarket() {
  layoutMarket();
  G.p = {x:ENTRANCE.x, y:ENTRANCE.y, vx:0, vy:0, r:16, face:1, walkT:0, moving:false};
  G.cart = [];              // ids, em ordem
  G.time = TIME_LIMIT;
  G.lastSec = TIME_LIMIT;
  G.paid = false;
  G.target = null;
  G.fx = [];                // textos flutuantes
  G.parts = [];             // partículas
  G.npc = {x:NPC_PATH[0][0], y:NPC_PATH[0][1], r:17, wp:1, walkT:0, face:1, vx:0, vy:0, wait:0};
  G.flicker = 0;
  G.t = 0;
  G.pops = {};              // animação de item
  G.cd = 0; G.queue = 0; G.shake = 0; G.fly = null; G.flash = null; G.restock = null; G.ev = {};
  G.ai = {tx:300, ty:540, t:0};
  G.p.dashT = 0; G.p.dashCd = 0; G.p.trail = [];
  const ri = SOLIDS.indexOf(G.restockRect); if (ri >= 0) SOLIDS.splice(ri, 1); G.restockRect = null;
}
resetMarket();

const keys = new Set();
window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k)) e.preventDefault();
  if (CINE) {
    if (CINE.key) { keys.add(k); if (!e.repeat) CINE.key(k); return; }
    if ((k === 'enter' || k === ' ' || k === 'escape') && !e.repeat) skipCine(); return;
  }
  if (phase === 'intro' && (k === 'enter' || k === ' ') && !e.repeat) { startCutscene(); return; }
  keys.add(k);
  if (phase === 'market' && (k === ' ' || k === 'e') && !e.repeat) action();
  if (phase === 'market' && k === 'shift' && !e.repeat) dash();
});
window.addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
window.addEventListener('blur', () => keys.clear());
window.addEventListener('touchstart', () => {
  if (!isTouch) { isTouch = true; document.body.classList.add('touch'); }
}, {passive:true});

// joystick virtual (arraste em qualquer ponto do canvas)
let joy = null;
cv.addEventListener('pointerdown', e => {
  if (phase !== 'market') return;
  cv.setPointerCapture(e.pointerId);
  joy = {id:e.pointerId, sx:e.offsetX, sy:e.offsetY, x:e.offsetX, y:e.offsetY};
});
cv.addEventListener('pointermove', e => { if (joy && e.pointerId === joy.id) { joy.x = e.offsetX; joy.y = e.offsetY; } });
const endJoy = e => { if (joy && e.pointerId === joy.id) joy = null; };
cv.addEventListener('pointerup', endJoy); cv.addEventListener('pointercancel', endJoy);
$('#grabBtn').addEventListener('pointerdown', e => { e.preventDefault(); if (phase === 'market') action(); });
$('#dashBtn').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (phase === 'market') dash(); });
// pulinho (Shift / ⚡): ~2,5 lajotas em 0,2 s na direção do movimento, com colisão e recarga de 1 s
const DASH_T = .2, DASH_DIST = 60, DASH_CD = .7; // pulinho curto e preciso (ease-out, sem passar do ponto)
function dash() {
  const p = G.p;
  if (phase !== 'market' || G.queue > 0 || p.dashCd > 0 || p.dashT > 0) return;
  const iv = inputVec(); let dx = iv.x, dy = iv.y;
  if (!dx && !dy) { if (p.ldx || p.ldy) { dx = p.ldx; dy = p.ldy; } else { dx = p.face || 1; dy = 0; } }
  const l = Math.hypot(dx, dy) || 1; p.ddx = dx / l; p.ddy = dy / l;
  p.dashT = DASH_T; p.dashCd = DASH_CD; p.trail = [];
  beep(900, .14, 'sawtooth', .03, 260); beep(1400, .08, 'triangle', .03, 500, .02);
  for (let i = 0; i < 6; i++) G.parts.push({x:p.x - p.ddx * 10, y:p.y + 14, vx:-p.ddx * rand(40, 120) + rand(-40, 40), vy:rand(-60, -10), t:0, life:rand(.3, .5), color:'rgba(214,196,160,.9)', r:rand(3, 6)});
}

function inputVec() {
  let x = 0, y = 0;
  if (keys.has('arrowleft') || keys.has('a')) x -= 1;
  if (keys.has('arrowright') || keys.has('d')) x += 1;
  if (keys.has('arrowup') || keys.has('w')) y -= 1;
  if (keys.has('arrowdown') || keys.has('s')) y += 1;
  if (joy) {
    const dx = joy.x - joy.sx, dy = joy.y - joy.sy, d = Math.hypot(dx, dy);
    if (d > 8) { const m = Math.min(1, d / 55); x += dx / d * m; y += dy / d * m; }
  }
  const l = Math.hypot(x, y);
  if (l > 1) { x /= l; y /= l; }
  return {x, y};
}

/* ===================== 5. MERCADO — LÓGICA ===================== */
const cartTotal = () => G.cart.reduce((s, id) => s + ITEM[id].price, 0);
const cartSlots = () => G.cart.reduce((s, id) => s + ITEM[id].slots, 0);

function startMarket() {
  audioInit(); SFX.click();
  if (document.activeElement) document.activeElement.blur();
  resetMarket();
  phase = 'countdown'; G.cd = 3.4; G.cdLast = 4;
  document.body.classList.add('inmarket');
  $('#intro').classList.add('hidden');
  renderHUD(true);
}
function bigShake() { restartAnim($('#app'), 'shake'); }

function action() {
  const t = G.target;
  if (!t) { toast('Nada ao alcance', '', 1000); return; }
  if (t === 'pay') return pay(false);
  if (t === 'self') return pay(true);
  toggleItem(t.id, true);
}

function toggleItem(id, fromWorld) {
  const it = ITEM[id];
  const idx = G.cart.indexOf(id);
  const wx = fromWorld ? it.x : G.p.x, wy = fromWorld ? it.y : G.p.y;
  if (idx >= 0) {
    G.cart.splice(idx, 1);
    floatText(wx, wy - 26, '+' + brl(it.price), '#3DF0A8');
    SFX.drop(); renderHUD(); restartAnim($('#wallet'), 'bump');
    return;
  }
  if (cartSlots() + it.slots > CART_SLOTS) {
    SFX.err(); toast('Carrinho cheio (8/8)', 'bad');
    restartAnim($('#cartBox'), 'shake'); return;
  }
  if (cartTotal() + it.price > BUDGET) {
    SFX.err(); toast('Saldo insuficiente', 'bad');
    restartAnim($('#wallet'), 'shake'); floatText(wx, wy - 26, 'Sem saldo', '#FF5A6E'); return;
  }
  G.cart.push(id);
  G.pops[id] = 1;
  floatText(wx, wy - 26, '-' + brl(it.price), '#FFB020');
  burst(wx, wy, it.color, 18); burst(wx, wy, '#FFFFFF', 6); G.shake = Math.max(G.shake, .12);
  SFX.grab(); renderHUD(); restartAnim($('#cartBox'), 'bump'); restartAnim($('#wallet'), 'bump');
}

function pay(self) {
  if (G.cart.length === 0) { SFX.err(); toast('Carrinho vazio', 'bad'); return; }
  if (G.queue > 0) return;
  if (!self) { G.queue = 3.5; SFX.click(); toast('Fila no caixa… aguarde', '', 1800); return; } // fila: o autoatendimento é instantâneo
  finishPay(SELF_ZONE);
}
function finishPay(z) {
  G.paid = true; G.queue = 0;
  SFX.pay(); beep(1320, .12, 'triangle', .06, null, .12); beep(1760, .2, 'triangle', .06, null, .24);
  floatText(z.x, z.y - 60, 'PAGO! ' + brl(cartTotal()), '#3DF0A8');
  burst(z.x, z.y, '#3DF0A8', 36); burst(z.x, z.y, '#FFB020', 24); burst(z.x, z.y, '#FF5FA2', 18);
  G.shake = .4; bigShake();
  G.paidLeft = Math.ceil(G.time);
  phase = 'blackout-wait';
  setTimeout(() => endMarket(true, 'caixa'), 800);
}
// tempo esgotado: o carrinho é cobrado automaticamente (cabe sempre na carteira)
function autoCheckout() {
  phase = 'checkout'; G.queue = 0;
  G.fly = {t:0, items:G.cart.map((id, i) => ({id, d:i * .12}))};
  SFX.boom(); G.shake = .5; bigShake();
  toast('Tempo! Caixa rápido cobrando o carrinho', 'good', 2000);
}

function floatText(x, y, text, color) { G.fx.push({x, y, text, color, t:0}); }
function burst(x, y, color, n) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, Math.PI * 2), s = rand(60, 220);
    G.parts.push({x, y, vx:Math.cos(a) * s, vy:Math.sin(a) * s - 60, t:0, life:rand(.4, .8), color, r:rand(2, 5)});
  }
}

function collideCircleRect(o, r) {
  const nx = clamp(o.x, r.x, r.x + r.w), ny = clamp(o.y, r.y, r.y + r.h);
  let dx = o.x - nx, dy = o.y - ny; const d = Math.hypot(dx, dy);
  if (d >= o.r) return;
  if (d === 0) { // centro dentro: empurra pelo menor eixo
    const l = o.x - r.x, rt = r.x + r.w - o.x, t = o.y - r.y, b = r.y + r.h - o.y, m = Math.min(l, rt, t, b);
    if (m === l) o.x = r.x - o.r; else if (m === rt) o.x = r.x + r.w + o.r;
    else if (m === t) o.y = r.y - o.r; else o.y = r.y + r.h + o.r;
    return;
  }
  const push = o.r - d; o.x += dx / d * push; o.y += dy / d * push;
}

function updateMarket(dt) {
  G.t += dt;
  const p = G.p;
  const running = phase === 'market';

  if (phase === 'countdown') {
    G.cd -= dt; const n = Math.ceil(G.cd - .4);
    if (n !== G.cdLast) { G.cdLast = n; if (n > 0) beep(520, .12, 'square', .06); else { beep(1046, .3, 'square', .07); G.shake = .3; } }
    if (G.cd <= 0) { phase = 'market'; toast('Mercado aberto · apagão em 60 min', '', 1800); }
  }
  if (phase === 'checkout' && G.fly) {
    G.fly.t += dt;
    if (G.fly.t > 1.6 && !G.fly.done) { G.fly.done = 1; G.paid = true; SFX.pay(); phase = 'blackout-wait'; setTimeout(() => endMarket(true, 'auto'), 250); }
  }
  // timer
  if (running) {
    G.time -= dt;
    const sec = Math.ceil(G.time);
    if (sec !== G.lastSec) { G.lastSec = sec; if (sec <= 10 && sec > 0) SFX.tick(); renderTimer(); }
    if (G.queue > 0) { G.queue -= dt; if (G.queue <= 0) { finishPay(PAY_ZONE); return; } }
    // eventos do mercado: reposição bloqueia um corredor; promoção relâmpago (isca)
    if (G.time < 44 && !G.ev.restock) {
      G.ev.restock = 1; const gx = RESTOCK_GAPS[Math.floor(Math.random() * 3)];
      G.restockRect = {x:gx + 10, y:392, w:130, h:34, type:'restock'}; SOLIDS.push(G.restockRect); G.restock = 12;
      toast('Reposição! Um corredor ficou bloqueado', '', 1800); beep(220, .15, 'square', .05);
    }
    if (G.restock != null) { G.restock -= dt; if (G.restock <= 0) { SOLIDS.splice(SOLIDS.indexOf(G.restockRect), 1); G.restockRect = null; G.restock = null; } }
    if (G.time < 32 && !G.ev.flash) {
      G.ev.flash = 1; const pool = ['velas', 'pilhasAAA', 'caixaBT', 'refri', 'sorvete', 'solar', 'macarrao'].filter(id => !G.cart.includes(id));
      G.flash = {id:pool[Math.floor(Math.random() * pool.length)], t:10};
      toast('⚡ Promoção relâmpago: ' + ITEM[G.flash.id].name + '!', 'good', 2200); [880, 1175, 1568].forEach((f, i) => beep(f, .08, 'square', .05, null, i * .08));
    }
    if (G.flash) { G.flash.t -= dt; if (G.flash.t <= 0) G.flash = null; }
    if (G.time <= 0) { G.time = 0; renderTimer(); if (G.cart.length) autoCheckout(); else { phase = 'blackout-wait'; endMarket(false); } return; }
  }

  // movimento
  let iv = running && G.queue <= 0 ? inputVec() : {x:0, y:0};
  if (phase === 'intro') { // modo vitrine: o personagem passeia sozinho
    const a = G.ai; a.t -= dt;
    if (a.t <= 0 || Math.hypot(a.tx - p.x, a.ty - p.y) < 20) { const pts = [[300, 540], [505, 120], [705, 540], [105, 120], [905, 120], [300, 120], [505, 540]]; const q = pts[Math.floor(Math.random() * pts.length)]; a.tx = q[0]; a.ty = q[1]; a.t = 4; }
    const dx = a.tx - p.x, dy = a.ty - p.y, d = Math.hypot(dx, dy) || 1; iv = {x:dx / d * .8, y:dy / d * .8};
  }
  const slow = Math.hypot(p.x - SPILL.x, p.y - SPILL.y) < SPILL.r + 4 ? 0.42 : 1;
  const tx = iv.x * PLAYER_SPEED * slow, ty = iv.y * PLAYER_SPEED * slow;
  const k = 1 - Math.exp(-dt * 14);
  p.vx += (tx - p.vx) * k; p.vy += (ty - p.vy) * k;
  p.dashCd = Math.max(0, (p.dashCd || 0) - dt);
  if (p.dashT > 0 && phase === 'market') {
    // pulinho em subpassos curtos: nunca atravessa estante; parou na parede, acaba o pulo
    const eo = u => 1 - Math.pow(1 - u, 3), u0 = 1 - p.dashT / DASH_T, u1 = Math.min(1, u0 + dt / DASH_T);
    const step = DASH_DIST * (eo(u1) - eo(u0)), n = Math.max(1, Math.ceil(step / 3));
    for (let i = 0; i < n; i++) {
      const bx = p.x + p.ddx * step / n, by = p.y + p.ddy * step / n; p.x = bx; p.y = by;
      for (const so of SOLIDS) collideCircleRect(p, so);
      p.x = clamp(p.x, p.r, W - p.r); p.y = clamp(p.y, p.r, H - p.r);
      if (Math.hypot(p.x - bx, p.y - by) > step / n * .6) { p.dashT = 0; G.shake = Math.max(G.shake, .05); break; }
    }
    p.trail.push({x:p.x, y:p.y, a:1});
    p.dashT = Math.max(0, p.dashT - dt);
    p.vx = p.vy = 0; // sem embalo: para exatamente onde o pulinho termina
    if (p.dashT === 0) for (let i = 0; i < 6; i++) G.parts.push({x:p.x, y:p.y + 14, vx:rand(-70, 70), vy:rand(-50, -10), t:0, life:.35, color:'rgba(214,196,160,.9)', r:rand(3, 5)});
  } else { p.dashT = 0; p.x += p.vx * dt; p.y += p.vy * dt; }
  if (p.trail) { p.trail.forEach(q => q.a -= dt * 4); p.trail = p.trail.filter(q => q.a > 0); }
  if (Math.hypot(iv.x, iv.y) > .2) { p.ldx = iv.x; p.ldy = iv.y; }
  p.moving = Math.hypot(p.vx, p.vy) > 20;
  if (p.moving) p.walkT += dt * (slow < 1 ? 0.5 : 1);
  if (Math.abs(p.vx) > 10) p.face = Math.sign(p.vx);
  for (let i = 0; i < 2; i++) for (const s of SOLIDS) collideCircleRect(p, s);
  p.x = clamp(p.x, p.r, W - p.r); p.y = clamp(p.y, p.r, H - p.r);

  // NPC: anda pelos corredores e bloqueia
  const n = G.npc;
  if (n.wait > 0) { n.wait -= dt; n.vx = n.vy = 0; }
  else {
    const [wx, wy] = NPC_PATH[n.wp];
    const dx = wx - n.x, dy = wy - n.y, d = Math.hypot(dx, dy);
    if (d < 4) { n.wp = (n.wp + 1) % NPC_PATH.length; if (Math.random() < .5) n.wait = rand(.4, 1.4); }
    else { n.vx = dx / d * 85; n.vy = dy / d * 85; n.x += n.vx * dt; n.y += n.vy * dt; n.walkT += dt; if (Math.abs(n.vx) > 5) n.face = Math.sign(n.vx); }
  }
  {
    const dx = p.x - n.x, dy = p.y - n.y, d = Math.hypot(dx, dy), m = p.r + n.r;
    if (d < m && d > 0) {
      p.x += dx / d * (m - d); p.y += dy / d * (m - d);
      for (const s of SOLIDS) collideCircleRect(p, s);
      if (running && !G.bumpCd) { G.bumpCd = 1.2; floatText(n.x, n.y - 40, 'Opa, licença!', '#B7BCD6'); }
    }
  }
  if (G.bumpCd) G.bumpCd = Math.max(0, G.bumpCd - dt);

  // alvo de interação
  G.target = null;
  if (running) {
    if (Math.hypot(p.x - PAY_ZONE.x, p.y - PAY_ZONE.y) < PAY_ZONE.r) G.target = 'pay';
    else if (Math.hypot(p.x - SELF_ZONE.x, p.y - SELF_ZONE.y) < SELF_ZONE.r) G.target = 'self';
    else {
      let best = null, bd = GRAB_RANGE;
      for (const it of ITEMS) { const d = Math.hypot(p.x - it.x, p.y - it.y); if (d < bd) { bd = d; best = it; } }
      G.target = best;
    }
  }
  updateGrabBtn();

  // fx
  for (const f of G.fx) { f.t += dt; f.y -= 40 * dt; }
  G.fx = G.fx.filter(f => f.t < 1.1);
  for (const q of G.parts) { q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 400 * dt; }
  G.parts = G.parts.filter(q => q.t < q.life);
  for (const id in G.pops) { G.pops[id] -= dt * 3; if (G.pops[id] <= 0) delete G.pops[id]; }

  // flicker das luzes perto do fim
  if (running && G.time < 12 && Math.random() < (G.time < 5 ? .08 : .035)) G.flicker = rand(.05, .14);
  G.flicker = Math.max(0, G.flicker - dt);
  G.shake = Math.max(0, G.shake - dt);
}

/* ===================== 6. MERCADO — RENDER ===================== */
let dpr = 1, cw = 0, ch = 0, scale = 1, camX = 0, camY = 0;
function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  cw = stageEl.clientWidth; ch = stageEl.clientHeight;
  cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
  const fit = Math.min(cw / W, ch / H);
  // em telas pequenas, aproxima e a câmera segue o jogador
  scale = fit >= 0.75 ? fit : Math.max(fit, Math.min(ch / H, cw / 560, 0.9), 0.5);
}
window.addEventListener('resize', resize);

function updateCamera() {
  const vw = cw / scale, vh = ch / scale;
  camX = vw >= W ? -(vw - W) / 2 : clamp(G.p.x - vw / 2, 0, W - vw);
  camY = vh >= H ? -(vh - H) / 2 : clamp(G.p.y - vh / 2, 0, H - vh);
}

// Ícones parecidos de propósito: itens "gêmeos" só se distinguem pelo rótulo.
function drawItem(c, id, x, y, s = 1) {
  const base = {enlatadosAF:'enlatados', lanternaUSB:'lanterna', pilhasAA:'pilhas', remDor:'remedios'}[id];
  const custom = ['pilhasAAA', 'caixaBT', 'agua6', 'sanitaria', 'alcool', 'abridor', 'macarrao', 'solar', 'gelo'];
  if (!custom.includes(id)) drawItemBase(c, base || id, x, y, s);
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; c.lineJoin = 'round';
  switch (id) {
    case 'enlatadosAF':
      c.strokeStyle = '#6C7299'; c.lineWidth = 1.5;
      for (const dx of [-6.5, 6.5]) { c.beginPath(); c.arc(dx, -13, 2.5, 0, 7); c.stroke(); }
      break;
    case 'lanternaUSB':
      c.strokeStyle = '#B7BCD6'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(-20, 6, -16, 12); c.stroke();
      c.fillStyle = '#B7BCD6'; c.fillRect(-18, 11, 4, 4);
      break;
    case 'remDor':
      c.fillStyle = '#38C6FF'; c.fillRect(-3.5, -1, 7, 7);
      break;
    case 'pilhasAAA':
      for (const dx of [-7, -1, 5]) {
        c.fillStyle = '#2a2d3e'; rr(c, dx, -10, 6, 21, 2); c.fill();
        c.fillStyle = '#4fc79c'; rr(c, dx, -10, 6, 8, 2); c.fill();
        c.fillStyle = '#d7d9e5'; c.fillRect(dx + 1.5, -12.5, 3, 2.5);
      }
      break;
    case 'caixaBT':
      c.fillStyle = '#7a5fd6'; rr(c, -14, -8, 28, 19, 8); c.fill();
      c.fillStyle = '#F1F2F8'; c.beginPath(); c.arc(-6, 1.5, 5, 0, 7); c.arc(6, 1.5, 5, 0, 7); c.fill();
      c.fillStyle = '#4a3a9a'; c.beginPath(); c.arc(-6, 1.5, 2.2, 0, 7); c.arc(6, 1.5, 2.2, 0, 7); c.fill();
      c.fillStyle = '#38C6FF'; c.fillRect(-2, -6, 4, 3);
      break;
    case 'agua6':
      for (const dx of [-10, -2, 6]) {
        c.fillStyle = '#8fd0ff'; rr(c, dx, -6, 7, 18, 3); c.fill();
        c.fillStyle = '#2F7FD1'; c.fillRect(dx + 2, -10, 3, 4);
      }
      c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(-12, 2, 26, 3);
      break;
    case 'sanitaria':
    case 'alcool': {
      const san = id === 'sanitaria';
      c.fillStyle = '#F1F2F8'; rr(c, -9, -8, 18, 22, 5); c.fill();
      c.fillStyle = san ? '#2F7FD1' : '#2f9c76'; rr(c, -4, -14, 8, 7, 2); c.fill();
      if (!san) { c.fillRect(-1, -18, 2, 4); c.fillRect(-1, -18, 6, 2); }
      c.fillStyle = san ? '#38C6FF' : '#3DF0A8'; c.fillRect(-9, -1, 18, 8);
      break; }
    case 'abridor':
      c.fillStyle = '#9097b5'; rr(c, -14, -3, 20, 6, 3); c.fill();
      c.fillStyle = '#d7d9e5'; c.beginPath(); c.arc(9, 0, 6, 0, 7); c.fill();
      c.fillStyle = '#6C7299'; c.beginPath(); c.arc(9, 0, 2.5, 0, 7); c.fill();
      break;
    case 'macarrao':
      c.fillStyle = '#F2C14E'; rr(c, -13, -10, 26, 20, 3); c.fill();
      c.fillStyle = '#E0525F'; c.fillRect(-13, -10, 26, 5);
      c.strokeStyle = '#b8862a'; c.lineWidth = 1.5;
      for (const yy of [-1, 4]) { c.beginPath(); for (let xx = -10; xx <= 10; xx += 4) c.lineTo(xx, yy + (xx % 8 ? 1.5 : -1.5)); c.stroke(); }
      break;
    case 'solar':
      c.fillStyle = '#24476A'; rr(c, -13, -11, 26, 20, 3); c.fill();
      c.strokeStyle = '#38C6FF'; c.lineWidth = 1;
      for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * 8, -11); c.lineTo(i * 8, 9); c.stroke(); }
      c.beginPath(); c.moveTo(-13, -1); c.lineTo(13, -1); c.stroke();
      c.strokeStyle = '#B7BCD6'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, 9); c.quadraticCurveTo(4, 15, 10, 13); c.stroke();
      break;
    case 'gelo':
      c.fillStyle = 'rgba(191,227,255,.85)'; rr(c, -12, -11, 24, 23, 6); c.fill();
      c.fillStyle = '#F1F2F8'; [[-5, -3], [4, -4], [-2, 5], [6, 4]].forEach(([a, b]) => { rr(c, a - 3, b - 3, 6, 6, 1.5); c.fill(); });
      c.fillStyle = '#38C6FF'; c.fillRect(-12, -11, 24, 4);
      break;
  }
  c.restore();
}
function drawItemBase(c, id, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.lineCap = 'round'; c.lineJoin = 'round';
  switch (id) {
    case 'agua':
      c.fillStyle = '#38C6FF'; rr(c, -11, -11, 22, 25, 6); c.fill();
      c.fillStyle = '#2F7FD1'; rr(c, -4, -17, 8, 7, 2); c.fill();
      c.fillStyle = 'rgba(255,255,255,.55)'; rr(c, -7, -6, 4, 15, 2); c.fill();
      c.strokeStyle = '#2F7FD1'; c.lineWidth = 2; c.beginPath(); c.arc(8, -3, 5, -1.2, 1.2); c.stroke();
      break;
    case 'enlatados':
      for (const dx of [-12, 1]) {
        c.fillStyle = '#C9CEDF'; rr(c, dx, -11, 11, 23, 3); c.fill();
        c.fillStyle = '#FF5A6E'; c.fillRect(dx, -4, 11, 9);
        c.fillStyle = '#9097b5'; c.fillRect(dx, -11, 11, 2);
      }
      break;
    case 'lanterna':
      c.fillStyle = 'rgba(255,236,160,.45)'; c.beginPath(); c.moveTo(10, -6); c.lineTo(20, -13); c.lineTo(20, 13); c.lineTo(10, 6); c.fill();
      c.fillStyle = '#FFB020'; rr(c, -14, -5, 18, 10, 3); c.fill();
      c.fillStyle = '#d98a22'; rr(c, 3, -8, 8, 16, 2); c.fill();
      c.fillStyle = '#3a2a10'; c.fillRect(-8, -2, 5, 4);
      break;
    case 'pilhas':
      for (const dx of [-8, 3]) {
        c.fillStyle = '#2a2d3e'; rr(c, dx, -10, 9, 21, 2); c.fill();
        c.fillStyle = '#3DF0A8'; rr(c, dx, -10, 9, 8, 2); c.fill();
        c.fillStyle = '#d7d9e5'; c.fillRect(dx + 2.5, -13, 4, 3);
      }
      break;
    case 'radio':
      c.strokeStyle = '#d7d9e5'; c.lineWidth = 2; c.beginPath(); c.moveTo(7, -8); c.lineTo(14, -19); c.stroke();
      c.fillStyle = '#A57BFF'; rr(c, -14, -8, 28, 19, 4); c.fill();
      c.fillStyle = '#F1F2F8'; c.beginPath(); c.arc(-5, 1.5, 5.5, 0, 7); c.fill();
      c.fillStyle = '#5b44b0'; c.beginPath(); c.arc(-5, 1.5, 2.5, 0, 7); c.fill();
      c.fillStyle = '#FFB020'; c.fillRect(4, -3, 7, 4); c.fillStyle = '#d7d9e5'; c.fillRect(4, 4, 7, 2);
      break;
    case 'remedios':
      c.fillStyle = '#FF9F5A'; rr(c, -9, -8, 18, 21, 3); c.fill();
      c.fillStyle = '#F1F2F8'; rr(c, -10, -14, 20, 7, 2); c.fill(); c.fillRect(-6, -2, 12, 9);
      c.fillStyle = '#FF5A6E'; c.fillRect(-1.5, -1, 3, 7); c.fillRect(-3.5, 1, 7, 3);
      break;
    case 'powerbank':
      c.fillStyle = '#4a5078'; rr(c, -9, -14, 18, 28, 4); c.fill();
      c.fillStyle = '#2a2d3e'; rr(c, -6, -10, 12, 16, 2); c.fill();
      c.fillStyle = '#3DF0A8'; for (let i = 0; i < 3; i++) c.fillRect(-4, -8 + i * 5, 8, 3);
      c.fillStyle = '#d7d9e5'; c.fillRect(-3, 9, 6, 2);
      break;
    case 'kit':
      c.strokeStyle = '#B7BCD6'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-5, -10); c.lineTo(-5, -14); c.lineTo(5, -14); c.lineTo(5, -10); c.stroke();
      c.fillStyle = '#F1F2F8'; rr(c, -14, -10, 28, 21, 4); c.fill();
      c.fillStyle = '#FF5A6E'; c.fillRect(-2.5, -6, 5, 13); c.fillRect(-6.5, -2, 13, 5);
      break;
    case 'pao':
      c.fillStyle = '#C98B45'; rr(c, -14, -8, 28, 19, 8); c.fill();
      c.fillStyle = '#E6B877'; rr(c, -12, -9, 24, 10, 6); c.fill();
      c.strokeStyle = '#a56c2c'; c.lineWidth = 1.5;
      for (const dx of [-6, 0, 6]) { c.beginPath(); c.moveTo(dx - 2, -7); c.lineTo(dx + 2, -2); c.stroke(); }
      break;
    case 'velas':
      c.fillStyle = '#F4EBD0'; rr(c, -9, -5, 6, 18, 2); c.fill(); rr(c, 3, -2, 6, 15, 2); c.fill();
      c.fillStyle = '#FFB020'; c.beginPath(); c.ellipse(-6, -10, 3, 5, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(6, -7, 3, 5, 0, 0, 7); c.fill();
      c.fillStyle = '#FF5A6E'; c.beginPath(); c.ellipse(-6, -9, 1.4, 2.5, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(6, -6, 1.4, 2.5, 0, 0, 7); c.fill();
      break;
    case 'sorvete':
      c.fillStyle = '#D9A15B'; c.beginPath(); c.moveTo(-8, -1); c.lineTo(8, -1); c.lineTo(0, 15); c.fill();
      c.fillStyle = '#FF9EC4'; c.beginPath(); c.arc(0, -5, 9, 0, 7); c.fill();
      c.beginPath(); c.arc(5, 1, 2.5, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(-3, -8, 2.5, 0, 7); c.fill();
      break;
    case 'carne':
      c.fillStyle = '#E0525F'; c.beginPath(); c.ellipse(-2, 0, 13, 10, -.3, 0, 7); c.fill();
      c.strokeStyle = '#ffd0d6'; c.lineWidth = 2.5; c.beginPath(); c.ellipse(-2, 0, 11, 8, -.3, .4, 2.2); c.stroke();
      c.fillStyle = '#F1F2F8'; c.beginPath(); c.arc(9, -6, 3.5, 0, 7); c.fill(); c.fillRect(6, -6, 6, 5);
      break;
    case 'pizza':
      c.fillStyle = '#B87333'; c.beginPath(); c.moveTo(-13, -10); c.lineTo(13, -10); c.lineTo(0, 14); c.closePath(); c.fill();
      c.fillStyle = '#F2C14E'; c.beginPath(); c.moveTo(-10, -7); c.lineTo(10, -7); c.lineTo(0, 11); c.closePath(); c.fill();
      c.fillStyle = '#E0525F'; [[-4, -3], [4, -3], [0, 4]].forEach(([a, b]) => { c.beginPath(); c.arc(a, b, 2.4, 0, 7); c.fill(); });
      break;
    case 'refri':
      c.fillStyle = '#7A2E35'; rr(c, -7, -6, 14, 21, 5); c.fill(); rr(c, -3, -15, 6, 10, 2); c.fill();
      c.fillStyle = '#FF5A6E'; c.fillRect(-7, 1, 14, 7);
      c.fillStyle = '#F1F2F8'; c.fillRect(-3, -17, 6, 3);
      break;
  }
  c.restore();
}

function drawPerson(c, x, y, o) {
  const bob = o.moving ? Math.abs(Math.sin(o.walkT * 13)) * 2.5 : Math.sin(G.t * 2) * .6;
  const leg = o.moving ? Math.sin(o.walkT * 13) * 4 : 0;
  c.save(); c.translate(x, y);
  c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(0, 15, 15, 6, 0, 0, 7); c.fill();
  // pernas
  c.fillStyle = o.pants;
  rr(c, -8, 6 + leg * .4, 6, 11 + leg, 3); c.fill();
  rr(c, 2, 6 - leg * .4, 6, 11 - leg, 3); c.fill();
  c.translate(0, -bob);
  // corpo
  c.fillStyle = o.shirt; rr(c, -12, -8, 24, 19, 8); c.fill();
  // braços
  c.fillStyle = o.shirt; c.beginPath(); c.arc(-12, 1 + leg * .3, 4, 0, 7); c.arc(12, 1 - leg * .3, 4, 0, 7); c.fill();
  // cabeça
  c.fillStyle = o.skin; c.beginPath(); c.arc(0, -16, 10, 0, 7); c.fill();
  // cabelo
  c.fillStyle = o.hair; c.beginPath(); c.arc(0, -18, 10.5, Math.PI * 1.02, Math.PI * 1.98); c.fill();
  if (o.bun) { c.beginPath(); c.arc(-o.face * 8, -22, 5, 0, 7); c.fill(); }
  if (o.cap) { c.fillStyle = o.cap; c.beginPath(); c.arc(0, -19, 10.5, Math.PI, 0); c.fill(); c.fillRect(o.face > 0 ? 2 : -14, -20, 12, 3.5); }
  // olhos
  c.fillStyle = '#1b1f33';
  c.beginPath(); c.arc(o.face * 3 - 3, -15, 1.6, 0, 7); c.arc(o.face * 3 + 3, -15, 1.6, 0, 7); c.fill();
  c.restore();
}

function drawCart(c, x, y, face, n) {
  c.save(); c.translate(x + face * 22, y + 2);
  c.strokeStyle = '#B7BCD6'; c.lineWidth = 2;
  rr(c, -11, -9, 22, 16, 3); c.stroke();
  c.beginPath(); c.moveTo(-11, -3); c.lineTo(11, -3); c.moveTo(-11, 2); c.lineTo(11, 2); c.stroke();
  c.fillStyle = '#B7BCD6'; c.beginPath(); c.arc(-7, 10, 2.5, 0, 7); c.arc(7, 10, 2.5, 0, 7); c.fill();
  for (let i = 0; i < Math.min(n, 6); i++) {
    c.fillStyle = ITEM[G.cart[i]] ? ITEM[G.cart[i]].color : '#FFB020';
    c.fillRect(-9 + (i % 3) * 7, -14 - Math.floor(i / 3) * 5, 5, 5);
  }
  c.restore();
}

function renderMarket() {
  const c = ctx;
  updateCamera();
  if (G.shake > 0 && !RM) { camX += rand(-1, 1) * G.shake * 22; camY += rand(-1, 1) * G.shake * 22; }
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.fillStyle = '#2B1C6B'; c.fillRect(0, 0, cw, ch);
  c.setTransform(dpr * scale, 0, 0, dpr * scale, -camX * scale * dpr, -camY * scale * dpr);

  // piso
  c.fillStyle = '#FFF4E0'; c.fillRect(0, 0, W, H);
  c.fillStyle = '#D6F5EC';
  for (let y = 0; y < H; y += 50) for (let x = (y / 50) % 2 ? 50 : 0; x < W; x += 100) c.fillRect(x, y, 50, 50);

  // tapete da entrada
  c.fillStyle = '#0F8A7A'; rr(c, 60, 655, 110, 45, 6); c.fill();
  c.fillStyle = '#FFFFFF'; c.font = '700 13px "Space Grotesk", sans-serif'; c.textAlign = 'center'; c.fillText('ENTRADA', 115, 683);

  // poça
  c.fillStyle = 'rgba(56,198,255,.55)'; c.beginPath(); c.ellipse(SPILL.x, SPILL.y, SPILL.r, SPILL.r * .7, .3, 0, 7); c.fill();
  c.fillStyle = 'rgba(94,184,255,.25)'; c.beginPath(); c.ellipse(SPILL.x + 22, SPILL.y + 16, 14, 9, 0, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(SPILL.x - 10, SPILL.y - 8, 10, 4, .3, 0, 7); c.fill();
  // placa piso molhado
  c.save(); c.translate(SPILL.x + 2, SPILL.y - 48);
  c.fillStyle = '#FFB020'; c.beginPath(); c.moveTo(0, -12); c.lineTo(11, 10); c.lineTo(-11, 10); c.closePath(); c.fill();
  c.fillStyle = '#1a1300'; c.font = '700 13px Inter'; c.fillText('!', 0, 7);
  c.restore();

  // paredes
  c.fillStyle = '#7B5CFF'; for (const w of WALLS) c.fillRect(w.x, w.y, w.w, w.h);

  // zona do caixa
  const pz = PAY_ZONE, pulse = (Math.sin(G.t * 4) + 1) / 2;
  c.save();
  c.fillStyle = `rgba(61,240,168,${.25 + pulse * .15})`; c.beginPath(); c.arc(pz.x, pz.y, pz.r, 0, 7); c.fill();
  c.setLineDash([8, 6]); c.lineDashOffset = -G.t * 20; c.strokeStyle = '#0F8A7A'; c.lineWidth = 3;
  c.beginPath(); c.arc(pz.x, pz.y, pz.r, 0, 7); c.stroke();
  c.restore();
  c.fillStyle = '#0F8A7A'; rr(c, pz.x - 34, pz.y - 11, 68, 22, 11); c.fill();
  c.fillStyle = '#FFFFFF'; c.font = '700 15px "Space Grotesk", sans-serif'; c.textAlign = 'center';
  c.fillText('CAIXA', pz.x, pz.y + 5);

  // autoatendimento (sem fila)
  {
    const z = SELF_ZONE;
    c.save(); c.fillStyle = `rgba(56,198,255,${.22 + pulse * .15})`; c.beginPath(); c.arc(z.x, z.y, z.r, 0, 7); c.fill();
    c.setLineDash([6, 6]); c.lineDashOffset = G.t * 20; c.strokeStyle = '#1E9BD7'; c.lineWidth = 3; c.beginPath(); c.arc(z.x, z.y, z.r, 0, 7); c.stroke(); c.restore();
    c.fillStyle = '#4C6BFF'; rr(c, z.x - 16, z.y - 62, 32, 26, 6); c.fill(); c.fillStyle = '#7FD8FF'; rr(c, z.x - 11, z.y - 58, 22, 14, 3); c.fill();
    c.fillStyle = '#1E9BD7'; rr(c, z.x - 62, z.y - 11, 124, 22, 11); c.fill();
    c.fillStyle = '#FFFFFF'; c.font = '700 11px "Space Grotesk", sans-serif'; c.textAlign = 'center'; c.fillText('AUTOATENDIMENTO', z.x, z.y + 4);
  }
  // fila do caixa
  [[815, 612], [785, 652], [752, 620]].forEach(([x, y], i) => drawPerson(c, x, y, {moving:false, walkT:0, face:1, shirt:['#FF7A59', '#2FC4B2', '#C3F73A'][i], pants:'#3b3f63', skin:['#C68B5E', '#E8B48A', '#8a5a3a'][i], hair:'#2a1a12'}));
  if (G.queue > 0) {
    const u = 1 - G.queue / 3.5; c.strokeStyle = '#FFB020'; c.lineWidth = 6; c.beginPath(); c.arc(pz.x, pz.y, pz.r + 8, -Math.PI / 2, -Math.PI / 2 + u * Math.PI * 2); c.stroke();
  }
  // reposição bloqueando um corredor
  if (G.restockRect) {
    const r = G.restockRect;
    for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#D9A15B' : '#C68B4A'; rr(c, r.x + i * 32, r.y + (i % 2) * 4, 30, r.h - 4, 4); c.fill(); c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(r.x + i * 32 + 13, r.y + (i % 2) * 4, 4, r.h - 4); }
    c.fillStyle = '#FF5A6E'; rr(c, r.x + r.w / 2 - 44, r.y - 22, 88, 18, 9); c.fill();
    c.fillStyle = '#fff'; c.font = '800 10px Inter, sans-serif'; c.textAlign = 'center'; c.fillText('REPOSIÇÃO', r.x + r.w / 2, r.y - 9);
  }
  // estantes
  for (const s of SHELVES) {
    if (s.type === 'counter') {
      c.fillStyle = '#FF5FA2'; rr(c, s.x, s.y, s.w, s.h, 8); c.fill();
      c.fillStyle = '#FF8CC0'; rr(c, s.x, s.y, s.w, 10, 6); c.fill();
      c.fillStyle = '#1b1f33'; rr(c, s.x + 60, s.y + 8, 36, 24, 4); c.fill();
      c.fillStyle = '#3DF0A8'; c.fillRect(s.x + 64, s.y + 12, 28, 8);
      c.fillStyle = '#B7BCD6'; c.fillRect(s.x + 12, s.y + 16, 34, 6);
      continue;
    }
    const fr = s.type === 'fridge';
    c.fillStyle = 'rgba(0,0,0,.25)'; rr(c, s.x + 4, s.y + 6, s.w, s.h, 8); c.fill();
    c.fillStyle = fr ? '#1E9BD7' : s.color; rr(c, s.x, s.y, s.w, s.h, 8); c.fill();
    c.fillStyle = fr ? '#7FD8FF' : mixHex(s.color, '#ffffff', .45); rr(c, s.x + 4, s.y + 4, s.w - 8, s.h - 8, 6); c.fill();
    if (fr) {
      c.fillStyle = 'rgba(160,220,255,.12)'; for (let x = s.x + 20; x < s.x + s.w; x += 60) c.fillRect(x, s.y + 6, 3, s.h - 12);
      c.fillStyle = '#1E9BD7'; rr(c, s.x + s.w + 6, s.y + 14, 52, 22, 11); c.fill();
      c.fillStyle = '#FFFFFF'; c.font = '700 12px "Space Grotesk", sans-serif'; c.textAlign = 'left'; c.fillText('FRIOS', s.x + s.w + 15, s.y + 30);
    } else {
      c.font = '700 12px "Space Grotesk", sans-serif'; c.textAlign = 'center';
      const lw = c.measureText(s.label).width + 18;
      c.fillStyle = s.color; rr(c, s.x + s.w / 2 - lw / 2, s.y - 30, lw, 22, 11); c.fill();
      c.fillStyle = '#1B1050'; c.fillText(s.label, s.x + s.w / 2, s.y - 15);
      c.fillStyle = 'rgba(0,0,0,.15)'; for (let y = s.y + 50; y < s.y + s.h; y += 50) c.fillRect(s.x + 4, y, s.w - 8, 2);
    }
  }

  // itens
  for (const it of ITEMS) {
    const inCart = G.cart.includes(it.id);
    const tgt = G.target === it;
    if (inCart) {
      c.strokeStyle = 'rgba(183,188,214,.35)'; c.setLineDash([4, 4]); c.lineWidth = 1.5;
      rr(c, it.x - 15, it.y - 15, 30, 30, 6); c.stroke(); c.setLineDash([]);
    } else {
      const s = tgt ? 1.15 + Math.sin(G.t * 8) * .06 : .85;
      if (tgt) { c.fillStyle = 'rgba(255,181,71,.25)'; c.beginPath(); c.arc(it.x, it.y, 22, 0, 7); c.fill(); }
      if (G.flash && G.flash.id === it.id) { const k = (Math.sin(G.t * 12) + 1) / 2; c.fillStyle = `rgba(255,209,102,${.35 + k * .4})`; c.beginPath(); c.arc(it.x, it.y, 26 + k * 6, 0, 7); c.fill(); }
      drawItem(c, it.id, it.x, it.y, s);
    }
    if (G.pops[it.id]) {
      const k = G.pops[it.id];
      c.globalAlpha = k; drawItem(c, it.id, it.x, it.y - (1 - k) * 30, 1 + (1 - k) * .8); c.globalAlpha = 1;
    }
    // etiqueta: preço e rótulo só de perto (é preciso ler!)
    if (!inCart) {
      // etiqueta sempre visível: preço + modelo
      const ty = it.y + 14, price = `R$ ${it.price}`, sub = ` · ${it.short}`;
      c.font = '800 10.5px Inter, sans-serif'; const pw = c.measureText(price).width;
      c.font = '600 9.5px Inter, sans-serif'; const sw = c.measureText(sub).width;
      const tw = Math.min(pw + sw + 10, 92), k = Math.min(1, 82 / (pw + sw));
      c.fillStyle = '#FFB020'; rr(c, it.x - tw / 2, ty, tw, 14, 4); c.fill();
      c.save(); c.translate(it.x - tw / 2 + 5, ty + 10.5); c.scale(k, 1); c.textAlign = 'left';
      c.fillStyle = '#1a1300'; c.font = '800 10.5px Inter, sans-serif'; c.fillText(price, 0, 0);
      c.fillStyle = '#4a3200'; c.font = '600 9.5px Inter, sans-serif'; c.fillText(sub, pw, 0);
      c.restore(); c.textAlign = 'center';
      if (G.flash && G.flash.id === it.id) {
        c.save(); c.translate(it.x, it.y - 30); c.scale(1 + Math.sin(G.t * 10) * .08, 1 + Math.sin(G.t * 10) * .08);
        c.fillStyle = '#FFD166'; rr(c, -40, -9, 80, 18, 9); c.fill(); c.fillStyle = '#2a1a00'; c.font = '800 10px Inter, sans-serif'; c.fillText('⚡ RELÂMPAGO', 0, 4); c.restore();
      } else if (it.promo) {
        c.save(); c.translate(it.x + 16, it.y - 14); c.rotate(.25);
        c.font = '800 8px Inter, sans-serif'; const pw = c.measureText(it.promo).width + 6;
        c.fillStyle = '#FF5A6E'; rr(c, -pw / 2, -6, pw, 11, 2); c.fill();
        c.fillStyle = '#fff'; c.fillText(it.promo, 0, 2.5); c.restore();
      }
    }
  }

  // NPC
  const n = G.npc;
  drawCart(c, n.x, n.y, n.face, 0);
  drawPerson(c, n.x, n.y, {moving:n.vx || n.vy, walkT:n.walkT, face:n.face, shirt:'#E07AAE', pants:'#3b3f63', skin:'#C68B5E', hair:'#2a1a12', bun:true});

  // jogador
  const p = G.p;
  c.strokeStyle = 'rgba(255,181,71,.6)'; c.lineWidth = 2; c.beginPath(); c.ellipse(p.x, p.y + 15, 19, 8, 0, 0, 7); c.stroke();
  if (p.dashCd > 0) { // anel de recarga do pulinho
    c.strokeStyle = '#A57BFF'; c.lineWidth = 3; c.beginPath(); c.ellipse(p.x, p.y + 15, 23, 10, 0, -Math.PI / 2, -Math.PI / 2 + (1 - p.dashCd / DASH_CD) * Math.PI * 2); c.stroke();
  }
  if (p.trail) p.trail.forEach(q => { c.globalAlpha = q.a * .22; c.fillStyle = '#A57BFF'; c.beginPath(); c.ellipse(q.x, q.y, 10, 13, 0, 0, 7); c.fill(); });
  c.globalAlpha = 1;
  const du = p.dashT > 0 ? 1 - p.dashT / DASH_T : 0, hop = p.dashT > 0 ? Math.sin(du * Math.PI) : 0;
  c.save(); c.translate(p.x, p.y + 18 - hop * 9); c.scale(1 - hop * .12 + (p.dashT > 0 && du > .85 ? .08 : 0), 1 + hop * .15); c.translate(-p.x, -p.y - 18);
  drawCart(c, p.x, p.y, p.face, G.cart.length);
  drawPerson(c, p.x, p.y, {moving:p.moving, walkT:p.walkT, face:p.face, shirt:'#FFB020', pants:'#2E3A73', skin:'#E8B48A', hair:'#3a2418', cap:'#3DF0A8'});
  c.restore();

  // partículas e textos
  for (const q of G.parts) { c.globalAlpha = 1 - q.t / q.life; c.fillStyle = q.color; c.beginPath(); c.arc(q.x, q.y, q.r, 0, 7); c.fill(); }
  c.globalAlpha = 1;
  c.textAlign = 'center';
  for (const f of G.fx) {
    c.globalAlpha = 1 - Math.max(0, f.t - .6) / .5;
    c.font = '700 20px "Space Grotesk", sans-serif';
    c.lineWidth = 4; c.strokeStyle = '#1B1050'; c.strokeText(f.text, f.x, f.y); c.fillStyle = f.color; c.fillText(f.text, f.x, f.y);
  }
  c.globalAlpha = 1;

  // balão de interação
  if (G.target) {
    let label, sub, tx, ty, col = '#FFB020';
    if (G.target === 'pay') {
      label = (isTouch ? '' : '[E] ') + 'Pagar ' + brl(cartTotal()); sub = G.queue > 0 ? 'na fila…' : 'caixa com fila'; tx = pz.x; ty = pz.y - pz.r - 24; col = '#3DF0A8';
    } else if (G.target === 'self') {
      label = (isTouch ? '' : '[E] ') + 'Pagar ' + brl(cartTotal()); sub = 'autoatendimento, sem fila'; tx = SELF_ZONE.x; ty = SELF_ZONE.y - SELF_ZONE.r - 30; col = '#38C6FF';
    } else {
      const it = G.target, inC = G.cart.includes(it.id);
      label = (isTouch ? '' : '[E] ') + (inC ? 'Devolver ' : 'Pegar ') + it.name;
      sub = brl(it.price) + ' · ' + it.slots + (it.slots > 1 ? ' vagas' : ' vaga') + ' · ' + it.short;
      tx = it.x; ty = it.y - 34;
    }
    c.font = '700 14px Inter, sans-serif';
    const w = Math.max(c.measureText(label).width, 90) + 22;
    tx = clamp(tx, w / 2 + 4, W - w / 2 - 4); ty = Math.max(ty, 48);
    c.fillStyle = 'rgba(15,19,36,.92)'; rr(c, tx - w / 2, ty - 38, w, 42, 10); c.fill();
    c.strokeStyle = col; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#F1F2F8'; c.fillText(label, tx, ty - 20);
    c.fillStyle = '#B7BCD6'; c.font = '500 12px Inter, sans-serif'; c.fillText(sub, tx, ty - 4);
  }

  // ---- escuridão / apagão chegando (coordenadas de tela) ----
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (phase === 'market' || phase === 'blackout-wait' || phase === 'checkout') {
    const t = G.time;
    let dark = t < 25 ? (25 - t) / 25 * .62 : 0;
    if (G.flicker > 0) dark = Math.min(.95, dark + .45);
    if (dark > 0) {
      const sx = (p.x - camX) * scale, sy = (p.y - camY) * scale;
      const g = c.createRadialGradient(sx, sy, 60 * scale, sx, sy, Math.max(cw, ch));
      g.addColorStop(0, `rgba(5,7,15,${dark * .35})`); g.addColorStop(.35, `rgba(5,7,15,${dark})`); g.addColorStop(1, `rgba(5,7,15,${Math.min(.97, dark + .15)})`);
      c.fillStyle = g; c.fillRect(0, 0, cw, ch);
    }
    if (t <= 10 && phase === 'market') {
      const a = (Math.sin(G.t * 10) + 1) / 2 * .35 + .1;
      const v = c.createRadialGradient(cw / 2, ch / 2, Math.min(cw, ch) * .35, cw / 2, ch / 2, Math.max(cw, ch) * .75);
      v.addColorStop(0, 'rgba(255,107,122,0)'); v.addColorStop(1, `rgba(255,107,122,${a})`);
      c.fillStyle = v; c.fillRect(0, 0, cw, ch);
    }
  }

  // itens voando para a sacola (tempo esgotado)
  if (G.fly) {
    const bx = (p.x - camX) * scale, by = (p.y - camY) * scale - 70;
    c.fillStyle = '#FF7A59'; rr(c, bx - 26, by - 10, 52, 44, 8); c.fill(); c.strokeStyle = '#FF7A59'; c.lineWidth = 4; c.beginPath(); c.arc(bx, by - 8, 13, Math.PI, 0); c.stroke();
    G.fly.items.forEach((f, i) => {
      const u = clamp((G.fly.t - f.d) / .5, 0, 1); if (u <= 0 || u >= 1) return;
      const sx = cw * (.15 + .7 * ((i * 37) % 100) / 100), sy = ch * .15;
      const x = sx + (bx - sx) * u, y = sy + (by - sy) * u - Math.sin(u * Math.PI) * 90;
      c.save(); c.translate(x, y); c.scale(scale, scale); drawItem(c, f.id, 0, 0, 1.2 - u * .5); c.restore();
    });
    c.fillStyle = '#fff'; c.font = '700 26px "Space Grotesk", sans-serif'; c.textAlign = 'center'; c.lineWidth = 6; c.strokeStyle = '#1B1050';
    c.strokeText('Caixa rápido: ' + brl(cartTotal()), cw / 2, ch * .5); c.fillText('Caixa rápido: ' + brl(cartTotal()), cw / 2, ch * .5);
  }
  // contagem 3-2-1-CORRE!
  if (phase === 'countdown') {
    const n = Math.ceil(G.cd - .4), txt = n > 0 ? String(n) : 'CORRE!', fr = (G.cd - .4) % 1, k = n > 0 ? 1 - (fr < 0 ? 0 : fr) : 1 - G.cd / .4;
    c.fillStyle = 'rgba(27,16,80,.35)'; c.fillRect(0, 0, cw, ch);
    const sc = 1.6 - easeOut(clamp(k * 2.2, 0, 1)) * .6;
    c.save(); c.translate(cw / 2, ch / 2); c.scale(sc, sc); c.textAlign = 'center';
    c.font = `700 ${Math.min(cw * .22, 150)}px "Space Grotesk", sans-serif`; c.lineWidth = 12; c.strokeStyle = '#1B1050'; c.strokeText(txt, 0, 50);
    c.fillStyle = n > 0 ? ['#38C6FF', '#FF5FA2', '#FFB020'][n % 3] : '#3DF0A8'; c.fillText(txt, 0, 50); c.restore();
  }
  // joystick
  if (joy) {
    c.globalAlpha = .5; c.fillStyle = '#232A4D'; c.beginPath(); c.arc(joy.sx, joy.sy, 55, 0, 7); c.fill();
    c.strokeStyle = '#B7BCD6'; c.lineWidth = 2; c.stroke();
    const dx = joy.x - joy.sx, dy = joy.y - joy.sy, d = Math.hypot(dx, dy), m = Math.min(d, 55);
    const kx = d ? joy.sx + dx / d * m : joy.sx, ky = d ? joy.sy + dy / d * m : joy.sy;
    c.globalAlpha = .85; c.fillStyle = '#FFB020'; c.beginPath(); c.arc(kx, ky, 24, 0, 7); c.fill();
    c.globalAlpha = 1;
  }
}

/* ===================== 7. HUD ===================== */
let toastTimer = 0;
function toast(msg, kind = '', ms = 1500) {
  const t = $('#toast'); t.textContent = msg; t.className = 'show ' + kind;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.className = '', ms);
}
function renderTimer() {
  const s = Math.max(0, Math.ceil(G.time));
  $('#timer').innerHTML = s + '<small> min</small>';
  $('#timerBox').classList.toggle('urgent', s <= 10);
}
function renderHUD() {
  const total = cartTotal(), used = cartSlots();
  $('#walletVal').textContent = brl(BUDGET - total);
  $('#walletSub').textContent = 'Carrinho: ' + brl(total);
  $('#cartCount').textContent = used + '/' + CART_SLOTS;
  const slotsEl = $('#slots'); slotsEl.innerHTML = '';
  const colors = []; G.cart.forEach(id => { for (let i = 0; i < ITEM[id].slots; i++) colors.push(ITEM[id].color); });
  for (let i = 0; i < CART_SLOTS; i++) {
    const d = document.createElement('div'); d.className = 'slot' + (colors[i] ? ' on' : '');
    if (colors[i]) d.style.background = colors[i];
    slotsEl.appendChild(d);
  }
  const list = $('#cartList'); list.innerHTML = '';
  G.cart.forEach(id => {
    const b = document.createElement('button'); b.className = 'chip'; b.title = 'Devolver';
    b.innerHTML = `<i style="background:${ITEM[id].color}"></i>${ITEM[id].name} <b>×</b>`;
    b.addEventListener('click', () => { if (phase === 'market') toggleItem(id, false); });
    list.appendChild(b);
  });
  if (!G.cart.length) list.innerHTML = '<span class="empty" style="font-size:12px">vazio</span>';
  renderTimer();
}
let lastBtnLabel = '';
function updateGrabBtn() {
  const b = $('#grabBtn');
  let label = 'Pegar';
  if (G.target === 'pay' || G.target === 'self') label = 'Pagar';
  else if (G.target && G.cart.includes(G.target.id)) label = 'Devolver';
  if (label !== lastBtnLabel) {
    lastBtnLabel = label; b.textContent = label; b.classList.toggle('pay', label === 'Pagar');
    b.style.fontSize = label === 'Devolver' ? '17px' : '20px';
  }
  b.style.opacity = G.target ? 1 : .55;
}

/* ===================== 8. TRANSIÇÃO / APAGÃO ===================== */
let bought = [], moneyLeft = BUDGET;
function endMarket(paid, how) {
  bought = paid ? G.cart.slice() : [];
  moneyLeft = paid ? BUDGET - cartTotal() : BUDGET;
  phase = 'blackout';
  document.body.classList.remove('inmarket');
  joy = null; keys.clear();
  SFX.boom();
  bigShake();
  $('#boText').innerHTML = paid
    ? `${how === 'auto' ? 'Tempo esgotado: o caixa rápido cobrou o carrinho.' : `Pago com <b style="color:#3DF0A8">${G.paidLeft || 0} min de folga</b>!`} Em casa com <b style="color:#FFB020">${bought.length} ${bought.length === 1 ? 'item' : 'itens'}</b>. Agora: 5 dias sem energia.`
    : `O carrinho estava vazio. Agora: 5 dias sem energia só com o que há em casa.`;
  const bo = $('#blackout'); bo.classList.add('hidden'); void bo.offsetWidth; bo.classList.remove('hidden');
  // reinicia animações
  bo.querySelectorAll('h1,p,.btn').forEach(e => { e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; });
}
$('#boBtn').addEventListener('click', () => { SFX.click(); $('#blackout').classList.add('hidden'); playHome(startSurvive); });

/* ===================== 9. SOBREVIVÊNCIA (5 dias) ===================== */
// Interno: hyd (hidratação) e sac (saciedade), 100 = ótimo. Exibido como Sede/Fome = 100 - valor.
let S = null;
// dano na Saúde por dia sem ração: [1º dia, 2º dia em diante] — os dias se acumulam
const WATER_DMG = [35, 55], FOOD_DMG = [20, 45];
const has = id => S.has.has(id);
const foodCount = () => S.food.reduce((a, f) => a + (f.spoiled || f.locked ? 0 : f.n), 0);
const person = id => S.fam.find(p => p.id === id);

function startSurvive() {
  phase = 'survive';
  $('#market').classList.add('hidden');
  $('#survive').classList.remove('hidden');
  const h = new Set(bought);
  barPrev = {};
  S = {
    day: 1, has: h, money: moneyLeft, flags: {}, stage: 'ration', result: null, notes: [], lost: null,
    fam: [
      {id:'voce',  name:'Você',  note:'',            hyd:100, sac:100, saude:100, missW:0, missF:0},
      {id:'mae',   name:'Mãe',   note:'pressão alta', hyd:100, sac:100, saude:85,  missW:0, missF:0},
      {id:'lucas', name:'Lucas', note:'9 anos',       hyd:100, sac:100, saude:100, missW:0, missF:0},
    ],
    water: 3 + (h.has('agua') ? 5 : 0) + (h.has('agua6') ? 3 : 0) + (h.has('refri') ? 1 : 0),
    food: [{name:'geladeira', n:6, exp:2}],
    si: 0,
    log: [], allBest: true, nights: [],
  };
  if (h.has('enlatadosAF')) S.food.push({name:'enlatados', n:9, exp:99});
  if (h.has('enlatados')) S.food.push({name:'latas comuns', n:9, exp:99, locked:!h.has('abridor')});
  if (h.has('macarrao')) S.food.push({name:'macarrão', n:6, exp:99, locked:true});
  if (h.has('pao')) S.food.push({name:'pão', n:4, exp:2});
  if (h.has('carne')) S.food.push({name:'carne', n:3, exp:1});
  // situações: dia 1 geladeira + noite; dias 2–3 caixa d'água, notícias e chuva; dias 4–5 pressão + 2 surpresas
  S.plan = buildPlan();
  S.notes = ['Em casa: 3 águas + 6 comidas na geladeira desligada.'];
  if (h.has('pizza') || h.has('sorvete')) S.notes.push('Pizza/sorvete descongelando.');
  S.notes.push('Botijão de gás no fim.');
  if (!h.has('remedios')) S.notes.push('Mãe sem remédio da pressão.');
  autoAlloc();
  renderSurvive();
}

function autoAlloc() {
  S.alloc = {};
  let w = S.water, f = foodCount();
  for (const id of ['lucas', 'mae', 'voce']) {
    S.alloc[id] = {w: w > 0, f: f > 0};
    if (w > 0) w--; if (f > 0) f--;
  }
}
const allocCount = k => Object.values(S.alloc).filter(a => a[k]).length;

function consumeFood(n) {
  S.food.sort((a, b) => a.exp - b.exp);
  for (const f of S.food) { if (f.spoiled || f.locked) continue; const t = Math.min(f.n, n); f.n -= t; n -= t; if (!n) break; }
  S.food = S.food.filter(f => f.n > 0);
}

// ---- helpers de efeito ----
let FX = [];
function hp(id, d) {
  const p = person(id); p.saude = clamp(p.saude + d, 0, 100);
  FX.push({t:`${p.name} ${d > 0 ? '+' : '−'}${Math.abs(d)} saúde`, up:d > 0});
}
function hydAll(d) { S.fam.forEach(p => p.hyd = clamp(p.hyd + d, 0, 100)); FX.push({t:`Todos ${d > 0 ? 'menos' : 'mais'} sede`, up:d > 0}); }
function sacAll(d) { S.fam.forEach(p => p.sac = clamp(p.sac + d, 0, 100)); FX.push({t:`Todos ${d > 0 ? 'menos' : 'mais'} fome`, up:d > 0}); }
function addWater(n) { S.water = Math.max(0, S.water + n); FX.push({t:`${n > 0 ? '+' : '−'}${Math.abs(n)} ${Math.abs(n) === 1 ? 'ração' : 'rações'} de água`, up:n > 0}); }
function addFood(n) { S.food.push({name:'extra', n, exp:99}); FX.push({t:`+${n} rações de comida`, up:true}); }
const R = (kind, msg) => ({kind, msg});
const lockMsg = (ids) => 'Precisa: ' + ids.map(i => ITEM[i].name).join(' + ') + (ids.some(i => has(i)) ? ' (falta ' + ids.filter(i => !has(i)).map(i => ITEM[i].name).join(', ') + ')' : '');

// ---- situações: problema concreto, 4 opções plausíveis (ordem sorteada) e uma Dica da Aurora ----
const PERISH = () => ['carne', 'pizza', 'sorvete'].filter(has).map(id => ITEM[id].name.toLowerCase());
function fridgeSet(fn) { S.food.forEach(f => { if (f.name === 'geladeira') fn(f); }); }
function removeSpoiled() {
  const n = S.food.filter(f => f.spoiled).reduce((a, f) => a + f.n, 0);
  S.food = S.food.filter(f => !f.spoiled);
  if (n) FX.push({t:`−${n} rações estragadas descartadas`, up:false});
  return n;
}
function unlockFood(name, lose = 0) {
  S.food.forEach(f => { if (f.name === name) { f.locked = false; f.n = Math.max(0, f.n - lose); } });
  const n = S.food.filter(f => f.name === name).reduce((a, f) => a + f.n, 0);
  if (n) FX.push({t:`+${n} rações de ${name} liberadas`, up:true});
}
function dropFood(name) { S.food = S.food.filter(f => f.name !== name); FX.push({t:`Sem as rações de ${name}`, up:false}); }
const allHp = d => ['voce', 'mae', 'lucas'].forEach(id => hp(id, d));
const phoneOk = () => !S.flags.phoneDead;
const hasAA = () => has('pilhasAA') || !!S.flags.aa;
const lanternOK = () => (has('lanterna') && hasAA()) || (has('lanternaUSB') && !S.flags.usbDead);
const radioOK = () => has('radio') && hasAA();
const spoilFridge = () => { fridgeSet(f => f.spoiled = true); if (!S.plan[1].includes('cheiro')) S.plan[1].unshift('cheiro'); FX.push({t:'Comida da geladeira em risco', up:false}); };

const SIT = {
  geladeira: {
    title: 'A geladeira parou',
    text: () => 'A energia caiu e a geladeira e o freezer desligaram. Lá dentro estão frango, carne moída, legumes e leite — 6 rações de comida da família' +
      (PERISH().length ? ` (e também ${PERISH().join(', ')} do mercado)` : '') + '. Se esquentar, estraga. O que você faz?',
    dica: 'Geladeira fechada segura o frio ~4 h; freezer cheio, ~48 h. Abra o mínimo.',
    choices: [
      {label:'Deixar a porta fechada, juntar os congelados no freezer sob cobertores e comer primeiro o que estraga', best:true,
       run:() => R('good', 'O frio segurou a comida para hoje e amanhã.')},
      {label:'Passar tudo para uma bacia com água da torneira na pia, para manter fresco',
       run:() => { fridgeSet(f => f.exp = 1); FX.push({t:'Comida da geladeira só dura até hoje', up:false});
         return R('meh', 'Água da torneira não gela: a comida estraga esta noite.'); }},
      {label:'Abrir a cada hora para conferir a temperatura e reorganizar as prateleiras',
       run:() => { spoilFridge(); return R('bad', 'Cada abertura deixou o calor entrar e a comida esquentou.'); }},
      {label:'Levar o gelo do freezer para a geladeira e abrir de hora em hora para trocar',
       run:() => { spoilFridge(); return R('bad', 'Mito: cada troca deixou o calor entrar e a comida esquentou.'); }},
      {label:'Pôr o saco de gelo de 5 kg no freezer e manter tudo bem fechado', hide:() => !has('gelo'),
       run:() => R('good', 'Funcionou, mas o gelo foi um gasto a mais.')},
    ],
  },
  cheiro: {
    title: 'Um cheiro estranho',
    text: () => `Na manhã seguinte, o frango e a carne moída estão com cheiro azedo e o leite talhou. Ainda sobraram ${S.food.filter(f => f.spoiled).reduce((a, f) => a + f.n, 0)} rações que pareciam boas ontem.`,
    dica: 'Perecível mais de 2 h acima de 4 °C vai pro lixo. Não prove.',
    choices: [
      {label:'Jogar tudo fora, bem embalado, sem provar nada', best:true,
       run:() => { removeSpoiled(); return R('good', 'Certo: intoxicação desidrata ainda mais num apagão.'); }},
      {label:'Cozinhar bem por bastante tempo para matar as bactérias e comer',
       run:() => { removeSpoiled(); sacAll(15); allHp(-8); return R('meh', 'O fogo não destrói as toxinas: todos passaram mal.'); }},
      {label:'Provar um pedacinho de cada coisa para separar o que ainda presta',
       run:() => { removeSpoiled(); sacAll(15); hp('vocs