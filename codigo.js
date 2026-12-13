# -*- coding: utf-8 -*-
"""Dados do jogo: itens, corredores, situações, textos e fatos.

Portado de codigo/jogo.js (mesmas regras, números e textos).
As situações recebem `j` (o estado da sobrevivência, ver logica.Jogo) e
nunca importam pygame.
"""

# ---------------- configuração ----------------
W, H = 1000, 700                      # tamanho do mercado (mundo)
BUDGET, CART_SLOTS, TIME_LIMIT = 100, 8, 60
PLAYER_SPEED, GRAB_RANGE = 215, 66

# ---------------- itens ----------------
def _i(id, name, short, price, slots, kind, color, why, miss=None, promo=None):
    return dict(id=id, name=name, short=short, price=price, slots=slots, kind=kind,
                color=color, why=why, miss=miss, promo=promo, x=0, y=0)

ITEMS = [
    # --- bebidas e limpeza ---
    _i('agua', 'Água galão 5 L', '5 L', 14, 2, 'good', '#38C6FF',
       '5 litros = 5 rações. Água é a prioridade nº 1.',
       'Só com a água de graça (torneira, ponto de distribuição, chuva) não dá para fechar os 5 dias.'),
    _i('agua6', 'Água mineral 6×500 ml', '3 L', 9, 1, 'meh', '#8fd0ff',
       'São 3 litros: 3 rações numa vaga só. Ajuda, mas não fecha a conta sozinha.'),
    _i('refri', 'Refrigerante 2 L', '2 L', 8, 1, 'meh', '#B5434B',
       'Refrigerante não hidrata como água: os 2 litros contam só 1 ração.', promo='OFERTA'),
    _i('sanitaria', 'Água sanitária 1 L', 'cloro', 5, 1, 'good', '#d7f0ff',
       'Tratou a água da chuva: 2 gotas por litro e 30 minutos de espera. R$ 5 que viraram 3 rações de água.',
       'Sem água sanitária, a água da chuva do quintal não pôde ser tratada.'),
    _i('alcool', 'Álcool em gel 70%', 'gel', 7, 1, 'bad', '#c9f5e4',
       'Limpa as mãos, mas não serve para tratar água de beber.'),
    # --- mercearia ---
    _i('enlatadosAF', 'Enlatados abre-fácil (9)', 'abre-fácil', 15, 1, 'meh', '#C9CEDF',
       'Práticas, mas custam R$ 4 a mais que as latas comuns pelas mesmas 9 rações.'),
    _i('enlatados', 'Enlatados (9)', 'lata comum', 11, 1, 'good', '#b9bed3',
       'Lata comum abre com a ponta de uma colher em vaivém: as mesmas 9 rações pelo menor preço.',
       'Sem comida que dure sem geladeira, a fome aperta a partir do 3º dia.'),
    _i('abridor', 'Abridor de latas', 'abridor', 4, 1, 'meh', '#9097b5',
       'Útil, mas uma colher de metal abre lata comum: foi vaga e dinheiro a menos.'),
    _i('macarrao', 'Macarrão instantâneo (6)', 'miojo', 6, 1, 'bad', '#F2C14E',
       'Barato e enche, mas precisa de água e fogo: gasta justamente a água que falta.', promo='LEVE 6'),
    _i('pao', 'Pão de forma', 'pão', 7, 1, 'meh', '#D9A15B', 'Alimenta, mas mofa em uns 2 dias.'),
    # --- luz e energia ---
    _i('lanterna', 'Lanterna a pilha', 'usa AA', 20, 1, 'good', '#FFB020',
       'Luz segura enquanto houver pilhas AA. Atenção: não vem com pilhas.',
       'Sem lanterna, a noite fica no escuro — e escuro causa quedas.'),
    _i('lanternaUSB', 'Lanterna recarregável USB', 'USB', 15, 1, 'bad', '#f0a83c',
       'Vem com carga para uma noite. Sem tomada, não recarrega.'),
    _i('velas', 'Velas + fósforos', 'velas', 4, 1, 'bad', '#F4EBD0',
       'Vela é uma das maiores causas de incêndio em apagões. Prefira lanterna.', promo='LEVE 2 PAGUE 1'),
    _i('pilhasAA', 'Pilhas AA (4 un.)', 'AA', 12, 1, 'good', '#3DF0A8',
       'Servem na lanterna e no rádio — sempre confira o tamanho.',
       'Sem pilhas AA, lanterna e rádio não funcionam.'),
    _i('pilhasAAA', 'Pilhas AAA (4 un.)', 'AAA', 9, 1, 'bad', '#4fc79c',
       'Mais finas: não servem na lanterna nem no rádio, que usam AA.', promo='PROMO'),
    _i('radio', 'Rádio AM/FM a pilha', 'AM/FM · AA', 25, 1, 'meh', '#A57BFF',
       'Funciona sem internet, mas o SMS para 40199 trouxe as mesmas notícias de graça: R$ 25 que fizeram falta.'),
    # --- farmácia e celular ---
    _i('remedios', 'Remédio para pressão', 'pressão', 22, 1, 'good', '#FF9F5A',
       'A Mãe tem pressão alta: remédio de uso contínuo não pode faltar.',
       'Sem o remédio, a pressão da Mãe subiu todos os dias.'),
    _i('remDor', 'Remédio para dor de cabeça', 'dor', 9, 1, 'bad', '#f5a36b',
       'Caixa parecida, remédio errado: alivia a dor, mas não controla a pressão da Mãe.'),
    _i('kit', 'Kit primeiros socorros', 'kit', 16, 1, 'good', '#F1F2F8',
       'Termômetro, antitérmico, soro e curativos: cortes e febres tratados em casa.',
       'Sem kit, um corte ou uma febre não tem como ser tratado em casa.'),
    _i('caixaBT', 'Caixa de som Bluetooth', 'Bluetooth', 22, 1, 'bad', '#7a5fd6',
       'Só toca o que vem do celular: sem internet e sem AM/FM, não recebe a Defesa Civil.'),
    _i('powerbank', 'Power bank', 'carrega o celular', 30, 1, 'good', '#6C7299',
       'Recarrega o celular para ligar 192/193 numa emergência.',
       'Sem bateria extra, o celular pode morrer na hora errada.'),
    _i('solar', 'Carregador solar', 'solar', 35, 1, 'meh', '#3d6f8a',
       'Carrega devagar e só com sol forte: ajuda, mas custa mais de um terço do orçamento.'),
    # --- frios ---
    _i('carne', 'Carne', 'carne', 22, 1, 'bad', '#E0525F',
       'Perecível: sem geladeira, estraga em menos de um dia.', promo='OFERTA'),
    _i('sorvete', 'Sorvete', 'sorvete', 9, 1, 'bad', '#FF9EC4', 'Sem freezer, derrete em poucas horas.'),
    _i('pizza', 'Pizza congelada', 'pizza', 14, 1, 'bad', '#F2C14E', 'Precisa de freezer e forno elétrico — inútil no apagão.'),
    _i('gelo', 'Gelo 5 kg', 'gelo', 8, 1, 'meh', '#bfe3ff',
       'Derrete em menos de um dia. A geladeira fechada já segura o frio por horas.'),
]
ITEM = {i['id']: i for i in ITEMS}

# Corredores por categoria (a ordem dos corredores e das prateleiras é sorteada a cada partida)
GROUPS = [
    dict(label='Mercearia', color='#FF7A59', items=['enlatadosAF', 'enlatados', 'abridor', 'macarrao', 'pao']),
    dict(label='Bebidas e limpeza', color='#38C6FF', items=['agua', 'agua6', 'refri', 'sanitaria', 'alcool']),
    dict(label='Luz e energia', color='#FFB020', items=['lanterna', 'lanternaUSB', 'velas', 'pilhasAA', 'pilhasAAA', 'radio']),
    dict(label='Farmácia e celular', color='#3DF0A8', items=['remedios', 'remDor', 'kit', 'caixaBT', 'powerbank', 'solar']),
]
FRIDGE_ITEMS = ['carne', 'sorvete', 'pizza', 'gelo']
AISLE_X = [205, 405, 605, 805]
SLOT_Y = [185, 240, 295, 350, 405, 460]
FRIDGE_X = [250, 370, 490, 610]

# Estantes / paredes (retângulos sólidos)
SHELVES = [
    dict(x=150, y=20, w=560, h=50, type='fridge', label='FRIOS'),
    dict(x=180, y=160, w=50, h=320, label='', color='#888888'),
    dict(x=380, y=160, w=50, h=320, label='', color='#888888'),
    dict(x=580, y=160, w=50, h=320, label='', color='#888888'),
    dict(x=780, y=160, w=50, h=320, label='', color='#888888'),
    dict(x=850, y=540, w=110, h=44, type='counter'),
]
WALLS = [
    dict(x=0, y=0, w=W, h=20), dict(x=0, y=0, w=20, h=H), dict(x=W - 20, y=0, w=20, h=H),
    dict(x=0, y=H - 20, w=60, h=20), dict(x=170, y=H - 20, w=W - 170, h=20),
]
PAY_ZONE = dict(x=905, y=632, r=52)
SELF_ZONE = dict(x=650, y=628, r=44)   # autoatendimento: sem fila
RESTOCK_GAPS = [230, 430, 630]
SPILL = dict(x=705, y=330, r=40)
ENTRANCE = dict(x=115, y=640)
NPC_PATH = [(305, 120), (305, 540), (505, 540), (505, 120)]
FLASH_POOL = ['velas', 'pilhasAAA', 'caixaBT', 'refri', 'sorvete', 'solar', 'macarrao']

# ---------------- textos da tela inicial ----------------
INTRO = dict(
    tag='Alerta da Aurora · tempestade solar',
    title='Corre pro Mercado!',
    hook='Vai faltar luz em 1 hora. Corre, compra e cuida da família.',
    premise='Lá em casa: você, a Mãe (que tem pressão alta) e o Lucas, de 9 anos. Depois vêm 5 dias sem luz.',
    stats=[('R$ 100', 'orçamento'), ('8', 'vagas no carrinho'), ('60 s', '1 s = 1 min')],
    controls='WASD/setas: andar · Espaço/E: pegar, devolver, pagar · Shift: pulinho · R: recomeçar',
    button='JOGAR',
)

# ---------------- jornal na TV ----------------
NEWS_LINES = [
    'Boa tarde. Interrompemos a programação para um alerta importante.',
    'O Sol soltou uma explosão gigante de partículas elétricas, e ela está vindo em direção à Terra. É uma tempestade solar.',
    'Quando essas partículas chegam, elas sacodem o campo magnético do planeta. Isso cria correntes elétricas extras nos fios da rede de energia.',
    'Essas correntes podem queimar os transformadores. Para evitar um estrago maior, as companhias vão desligar a energia.',
    'É isso que chamamos de apagão solar: bairros e cidades inteiras sem luz, às vezes por dias. Internet e GPS também podem falhar.',
    'Já aconteceu antes: em 1989, no Canadá, seis milhões de pessoas ficaram nove horas no escuro por causa de uma tempestade assim.',
    'O apagão deve começar em uma hora. Garanta água, comida que não estraga, lanterna com pilhas e os seus remédios.',
]
NEWS_CPS = 30  # letras por segundo enquanto ela fala
NEWS_TICKER = ('AO VIVO · Tempestade solar: partículas do Sol atingem a Terra · Rede elétrica será desligada '
               'para proteger os transformadores · Apagão previsto em 1 hora · Defesa Civil: mande SMS com seu CEP para 40199 · ')
REP_CROP = (47, 50, 844, 464)  # x, y, w, h da tela da TV dentro de reporter.png

# ---------------- noite / fatos ----------------
SOLAR_FACTS = [
    'O Sol fica a 150 milhões de km da Terra. Mesmo assim, as partículas de uma grande explosão solar chegam aqui em 1 a 3 dias.',
    'O campo magnético da Terra funciona como um escudo e desvia quase todas essas partículas. As auroras no céu são esse escudo brilhando.',
    'Em 1859, a maior tempestade solar já registrada fez sair faíscas dos fios de telégrafo. Houve auroras até perto da linha do Equador.',
    'Cientistas vigiam o Sol o tempo todo com satélites. Assim dá para avisar a população com horas ou dias de antecedência.',
    'Satélites de GPS e de comunicação também sofrem: durante a tempestade, o sinal pode sumir ou mostrar a posição errada.',
]
NIGHT_T, NW, NH = 13, 1000, 560
NIGHT_TASKS = {
    'lucas':     dict(label='Acalmar o Lucas', ok='Lucas dormiu', x=175, y=395, r=46),
    'geladeira': dict(label='Fechar a geladeira', ok='Geladeira fechada', x=905, y=350, r=52),
    'goteira':   dict(label='Balde na goteira', ok='Balde no lugar', x=770, y=455, r=44),
    'mosquito':  dict(label='Pegar o pernilongo', ok='Pernilongo fora', x=500, y=300, r=34),
    'mae':       dict(label='Ver como a Mãe está', ok='Mãe coberta', x=560, y=400, r=48),
    'copo':      dict(label='Salvar o copo', ok='Copo salvo', x=430, y=238, r=40),
}

# ---------------- sobrevivência ----------------
WATER_DMG, FOOD_DMG = (35, 55), (20, 45)
DAY_STEPS = ['Ração', 'Ação', 'Situações', 'Noite']
DAY_ACTIONS = {
    'casa':     dict(label='Organizar a casa', sub='tranquilo, sem risco'),
    'explorar': dict(label='Explorar a rua', sub='pode achar água… ou levar um tombo'),
    'ajudar':   dict(label='Ajudar um vizinho', sub='dá 1 comida, pode ganhar 2'),
}
VERDICT = {'good': 'Mandou bem ✓', 'meh': 'Deu pra levar', 'bad': 'Essa doeu ✗'}


def brl(v):
    return 'R$ ' + str(v)


def R(kind, msg):
    return (kind, msg)


def _c(label, run, best=False, req=None, lock=None, hide=None):
    return dict(label=label, run=run, best=best, req=req, lock=lock, hide=hide)


# ---- situações: problema concreto, 4 opções plausíveis (ordem sorteada) e uma Dica da Aurora ----
def _geladeira():
    def bacia(j):
        j.fridge_set(lambda f: f.__setitem__('exp', 1))
        j.fx('A comida da geladeira só dura até hoje', False)
        return R('meh', 'Água da torneira não gela nada. A comida não passa desta noite.')

    def abrir(j):
        j.spoil_fridge()
        return R('bad', 'Cada vez que abriu, o calor entrou. A comida esquentou.')

    def gelo_troca(j):
        j.spoil_fridge()
        return R('bad', 'Isso é mito: cada troca deixou o calor entrar, e a comida esquentou.')

    def texto(j):
        p = j.perish()
        return ('A luz caiu e a geladeira ficou em silêncio. Lá dentro tem frango, carne moída, legumes e leite: 6 rações da família'
                + (' (e também ' + ', '.join(p) + ' do mercado)' if p else '') + '. Se esquentar, estraga. E agora?')
    return dict(
        title='A geladeira apagou', text=texto,
        dica='Fechada, a geladeira segura o frio umas 4 h; o freezer cheio, até 48 h. Abra pouco.',
        choices=[
            _c('Manter a porta fechada, juntar os congelados sob cobertores e comer antes o que estraga',
               lambda j: R('good', 'Deu certo! O frio aguentou: tem comida boa pra hoje e amanhã.'), best=True),
            _c('Pôr tudo numa bacia com água da torneira, pra ver se fica fresquinho', bacia),
            _c('Abrir toda hora pra ver se ainda está gelado e arrumar as prateleiras', abrir),
            _c('Passar o gelo do freezer pra geladeira e abrir de hora em hora pra trocar', gelo_troca),
            _c('Pôr o saco de gelo de 5 kg no freezer e manter tudo bem fechado',
               lambda j: R('good', 'Funcionou! Só que o gelo foi um gasto que dava pra evitar.'), hide=lambda j: not j.has('gelo')),
        ])


def _cheiro():
    def fora(j):
        j.remove_spoiled()
        return R('good', 'Doeu jogar fora, mas foi o certo: passar mal num apagão desidrata ainda mais.')

    def cozinhar(j):
        j.remove_spoiled(); j.sac_all(15); j.all_hp(-8)
        return R('meh', 'O fogo não acaba com as toxinas. Todo mundo passou mal.')

    def provar(j):
        j.remove_spoiled(); j.sac_all(15); j.hp('voce', -15); j.hp('mae', -12); j.hp('lucas', -12); j.hyd_all(-10)
        return R('bad', 'Intoxicação: vômito e diarreia na casa inteira. Que noite difícil.')

    def cheirar(j):
        j.remove_spoiled(); j.sac_all(15); j.all_hp(-10)
        return R('bad', 'Mito: comida estragada nem sempre tem cheiro. Todo mundo passou mal.')
    return dict(
        title='Que cheiro é esse?',
        text=lambda j: ('De manhã, o Lucas abre a geladeira e faz careta: o frango está azedo e o leite talhou. Sobraram '
                        + str(sum(f['n'] for f in j.food if f.get('spoiled'))) + ' rações que ontem pareciam boas.'),
        dica='Perecível que passou 2 h acima de 4 °C vai pro lixo. Nem prove.',
        choices=[
            _c('Jogar tudo fora, bem embrulhado, sem provar nada', fora, best=True),
            _c('Cozinhar bem, por bastante tempo, pra matar as bactérias e comer', cozinhar),
            _c('Provar um pedacinho de cada coisa pra ver o que ainda presta', provar),
            _c('Cheirar com calma e aproveitar o que não estiver com cheiro ruim', cheirar),
        ])


def _pilhas():
    def emprestar(j):
        j.flags['aa'] = True
        j.fx('Pilhas AA no improviso', True)
        return R('good', 'Duas do controle, duas do relógio e pronto: ' + ('a lanterna acende' if j.has('lanterna') else 'o rádio liga') + '.')

    def aluminio(j):
        j.hp('voce', -8)
        return R('bad', 'Curto-circuito! A pilha esquentou e queimou seu dedo. Ai!')
    return dict(
        title='Essas pilhas não servem!',
        text=lambda j: 'Na hora de montar a lanterna' + (' e o rádio' if j.has('radio') else '') + ', as pilhas AAA ficam dançando lá dentro. O encaixe é de pilha AA, que é mais grossa.',
        dica='Confira sempre o tamanho da pilha. No aperto, o controle e o relógio têm AA.',
        choices=[
            _c('Pegar emprestadas as pilhas AA do controle remoto e do relógio', emprestar, best=True),
            _c('Enrolar papel-alumínio nas AAA pra preencher o espaço que sobra', aluminio),
            _c('Deixar as AAA assim mesmo e prender a tampa com fita', lambda j: R('meh', 'Sem contato firme, a lanterna pisca, pisca… e apaga.')),
            _c('Guardar a lanterna e pedir pilhas pros vizinhos amanhã', lambda j: R('meh', 'Ninguém empresta: cada um está guardando as suas pilhas.')),
        ])


def _noite():
    def lanterna(j):
        if not (j.has('lanterna') and j.has_aa()):
            j.flags['usbUsed'] = True
        j.hp('lucas', 5)
        return R('good', 'Luz firme e sem fogo. O Lucas foi e voltou tranquilo.')

    def celular(j):
        j.flags['phoneLow'] = True
        j.fx('Bateria do celular −30%', False)
        return R('meh', 'Deu certo, mas lá se foi a bateria guardada pra emergência.')

    def velas(j):
        if j.rng.random() < .55:
            j.hp('voce', -15)
            if j.food_count():
                j.consume_food(min(2, j.food_count()))
                j.fx('Parte da comida queimou', False)
            return R('bad', 'A vela caiu na toalha! Vocês apagaram o fogo por pouco.')
        return R('meh', 'Deu certo, mas vela perto de criança é pedir um incêndio.')

    def fogao(j):
        j.hp('lucas', -5); j.hp('voce', -5)
        return R('bad', 'Fogo aceso a noite toda: risco de vazamento de gás e incêndio.')

    def tatear(j):
        j.hp('lucas', -15)
        return R('bad', 'O Lucas tropeçou no escuro e se machucou. Chorou um tempão.')
    return dict(
        title='Primeira noite no escuro',
        text=lambda j: 'O sol se põe e o bairro some no escuro. O Lucas puxa sua mão: “Tô com medo… e preciso ir ao banheiro.”',
        dica='A luz mais segura é a lanterna a pilha. Vela pega fogo; celular gasta bateria.',
        choices=[
            _c('Acender a lanterna e deixar no corredor', lanterna, best=True, req=lambda j: j.lantern_ok(),
               lock=lambda j: 'A lanterna usa pilhas AA' if j.has('lanterna') else j.lock_msg(['lanterna', 'pilhasAA'])),
            _c('Usar a lanterna do celular pra levar o Lucas', celular, req=lambda j: j.phone_ok(), lock=lambda j: 'Celular sem bateria'),
            _c('Acender velas no corredor e no banheiro', velas, hide=lambda j: not j.has('velas')),
            _c('Deixar uma boca do fogão acesa pra clarear a cozinha', fogao, hide=lambda j: j.has('velas')),
            _c('Ir tateando a parede no escuro, de mãos dadas', tatear),
        ])


def _usb():
    def celular(j):
        j.flags['usbDead'] = True; j.flags['phoneLow'] = True
        return R('meh', 'Resolve por um tempo, mas vai secando o celular.')

    def tomada(j):
        j.flags['usbDead'] = True
        return R('bad', 'Sem energia, tomada não carrega nada. Noite no escuro.')

    def pilhas(j):
        j.flags['usbDead'] = True
        return R('bad', 'Lanterna USB tem bateria própria: não leva pilha.')
    return dict(
        title='A lanterna USB morreu',
        text=lambda j: 'Segunda noite. A lanterna recarregável pisca e apaga: a carga de fábrica acabou, e tomada nenhuma funciona.',
        dica='Sem tomada, lanterna USB não carrega. Melhor a pilha, com pilhas de reserva.',
        choices=[
            _c('Carregar no power bank só o bastante pras noites', lambda j: R('good', 'Meia hora no power bank e a luz voltou. Ufa!'),
               best=True, req=lambda j: j.has('powerbank'), lock=lambda j: j.lock_msg(['powerbank'])),
            _c('Deixar o carregador solar na janela durante o dia', lambda j: R('good', 'Demorou, mas funcionou: à noite tinha luz de novo.'),
               hide=lambda j: not j.has('solar')),
            _c('Usar a lanterna do celular nas próximas noites', celular, req=lambda j: j.phone_ok(), lock=lambda j: 'Celular sem bateria'),
            _c('Deixar a lanterna na tomada pra carregar assim que der', tomada),
            _c('Comprar pilhas no mercadinho pra colocar nela', pilhas, hide=lambda j: j.has('solar')),
        ])


def _lata():
    def colher(j):
        j.unlock_food('latas comuns')
        return R('good', 'Uns minutinhos por lata e abre sem risco. O Lucas até ajudou!')

    def faca(j):
        j.unlock_food('latas comuns'); j.hp('voce', -8)
        return R('meh', 'Abriu, mas a faca escapou e cortou seu dedo.')

    def esquentar(j):
        j.unlock_food('latas comuns', 3); j.hp('voce', -15)
        return R('bad', 'A lata estourou! Você se queimou e lá se foram 3 rações.')

    def deixar(j):
        j.drop_food('latas comuns')
        return R('bad', 'Sem as latas, a comida não chega até o 5º dia.')
    return dict(
        title='E cadê o abridor?',
        text=lambda j: 'As latas são das comuns, sem anel. Abridor, ninguém acha. E a comida dos próximos dias está toda ali dentro.',
        dica='Sem abridor, a ponta da colher em vaivém abre a lata. Nunca esquente lata fechada.',
        choices=[
            _c('Esfregar a ponta de uma colher de metal na borda, em vaivém, até furar', colher, best=True),
            _c('Furar a tampa com a ponta de uma faca e um martelo', faca),
            _c('Esquentar a lata fechada no fogão pra tampa estufar e soltar', esquentar),
            _c('Deixar as latas de lado e economizar a comida que sobrou', deixar),
        ])


def _macarrao():
    def juntos(j):
        j.add_water(-2); j.unlock_food('macarrão')
        return R('good', 'Pouca água, nada desperdiçado, e o caldo ainda matou a sede.')

    def cru(j):
        j.unlock_food('macarrão'); j.hyd_all(-8)
        return R('meh', 'Enche a barriga, mas massa seca dá uma sede…')

    def sache(j):
        j.unlock_food('macarrão'); j.hyd_all(-25)
        return R('bad', 'Aquele sachê é puro sal. Todo mundo ficou morrendo de sede.')

    def cada(j):
        j.add_water(-4); j.unlock_food('macarrão')
        return R('bad', 'A comida rendeu, mas 4 rações de água foram embora.')
    return dict(
        title='O macarrão pede água',
        text=lambda j: 'Boa parte da comida que sobrou é macarrão instantâneo. Só que cada pacote pede 500 ml de água fervendo, e o gás está no fim.',
        dica='Prefira comida pronta: macarrão instantâneo gasta água, e água vale ouro.',
        choices=[
            _c('Cozinhar os pacotes juntos com pouca água e beber o caldo', juntos, best=True,
               req=lambda j: j.water >= 2, lock=lambda j: 'Precisa de 2 rações de água'),
            _c('Comer cru, quebradinho, sem usar o tempero', cru),
            _c('Comer cru com o sachê de tempero por cima', sache),
            _c('Cozinhar cada pacote com os 500 ml que a embalagem pede', cada,
               req=lambda j: j.water >= 4, lock=lambda j: 'Precisa de 4 rações de água'),
        ])


def _caixa():
    def encher(j):
        j.add_water(2)
        return R('good', 'Deu tempo! 2 rações de água limpa guardadas antes de a torneira secar.')

    def banheira(j):
        j.add_water(1)
        return R('meh', 'O plástico não vedou direito: só 1 ração se salvou.')
    return dict(
        title='A caixa d’água está secando',
        text=lambda j: 'Sem luz, a bomba do prédio parou e a caixa d’água não enche mais. A síndica avisa no corredor: “Gente, o que tem nos canos acaba em poucas horas!”',
        dica='Antes de a torneira secar, encha garrafas e baldes limpos e tampe tudo.',
        choices=[
            _c('Encher garrafas e baldes limpos e tampados com o que ainda sai da torneira', encher, best=True),
            _c('Encher a banheira e cobrir com um plástico pra usar depois', banheira),
            _c('Guardar em baldes abertos e pingar álcool em gel pra manter limpa', lambda j: R('bad', 'Mito: álcool em gel não limpa água. Perderam tudo.')),
            _c('Tomar um banho demorado agora, enquanto ainda tem pressão na água', lambda j: R('bad', 'Banho gostoso… e a última água dos canos foi pelo ralo.')),
        ])


def _radio():
    def sms(j):
        j.add_water(2); j.flags['info'] = True
        return R('good', 'Chegou SMS: tem água sendo distribuída na escola! +2 rações.')

    def radio(j):
        j.add_water(2); j.flags['info'] = True
        return R('good', 'O locutor avisou: tem água na escola! +2 rações.')

    def redes(j):
        j.flags['phoneLow'] = True
        j.fx('Bateria do celular −40%', False)
        return R('bad', 'Nada carregou, e o celular gastou bateria procurando sinal.')

    def rua(j):
        if j.rng.random() < .5:
            j.add_water(1); j.flags['info'] = True; j.hp('voce', -5)
            return R('meh', 'Horas no sol até um vizinho contar do ponto de água.')
        j.hp('voce', -10)
        return R('bad', 'Você rodou o dia inteiro no calor e voltou sem notícia nenhuma.')
    return dict(
        title='Ninguém sabe de nada',
        text=lambda j: 'A internet caiu, mas o celular ainda mostra um tracinho de sinal. No prédio, ninguém sabe quando a luz volta nem onde achar água.',
        dica='Sem internet, SMS funciona: mande o CEP para 40199 e receba os alertas da Defesa Civil.',
        choices=[
            _c('Mandar um SMS com o CEP para 40199 e receber os alertas da Defesa Civil', sms, best=True,
               req=lambda j: j.phone_ok(), lock=lambda j: 'Celular sem bateria'),
            _c('Ligar o rádio AM/FM e sintonizar a rádio local', radio, hide=lambda j: not j.has('radio'),
               req=lambda j: j.radio_ok(), lock=lambda j: 'O rádio usa pilhas AA'),
            _c('Ligar a caixa de som Bluetooth e procurar uma rádio', lambda j: R('bad', 'Caixa Bluetooth não é rádio. Sem internet, só silêncio.'),
               hide=lambda j: not j.has('caixaBT')),
            _c('Ficar atualizando as redes sociais até a internet voltar', redes, req=lambda j: j.phone_ok(),
               lock=lambda j: 'Celular sem bateria', hide=lambda j: j.has('radio') and j.has('caixaBT')),
            _c('Sair perguntando pela rua durante a tarde', rua),
            _c('Esperar no prédio até alguém trazer notícias', lambda j: R('meh', 'Ninguém apareceu com notícia. O dia passou em branco.'),
               hide=lambda j: j.has('caixaBT') or j.has('radio')),
        ])


def _chuva():
    def tratar(j):
        j.add_water(3)
        return R('good', 'Água tratada e segura. Mais 3 rações pra família!')

    def ferver(j):
        j.add_water(1); j.fx('O gás acabou', False)
        return R('meh', 'Ferver funciona, mas o gás acabou depois de 1 ração.')

    def beber(j):
        j.hyd_all(-10); j.all_hp(-12)
        return R('bad', 'Água de chuva sem tratar: diarreia na família inteira.')

    def gel(j):
        j.hyd_all(-10); j.all_hp(-12)
        return R('bad', 'Mito: álcool em gel não limpa água. Todo mundo passou mal.')

    def assentar(j):
        j.hyd_all(-10); j.all_hp(-10)
        return R('bad', 'A água clareou, mas os micróbios continuaram lá. Barriga doendo.')
    return dict(
        title='Choveu de madrugada!',
        text=lambda j: 'Choveu forte à noite e os baldes do quintal encheram: uns 10 litros, com folha e terra boiando. A torneira segue seca.',
        dica='Água de chuva: coe, pingue 2 gotas de água sanitária por litro e espere 30 min.',
        choices=[
            _c('Coar num pano limpo, pingar 2 gotas de água sanitária por litro e esperar 30 minutos', tratar, best=True,
               req=lambda j: j.has('sanitaria'), lock=lambda j: j.lock_msg(['sanitaria'])),
            _c('Coar num pano limpo e ferver por 1 minuto no fogão', ferver),
            _c('Coar num pano limpo e beber: água de chuva já vem limpa', beber, hide=lambda j: j.has('alcool')),
            _c('Pingar álcool em gel em cada balde pra desinfetar', gel, hide=lambda j: not j.has('alcool')),
            _c('Deixar a sujeira assentar no fundo por uma noite e beber a parte de cima', assentar),
        ])


def _pressao():
    def remedio(j):
        j.hp('mae', 15)
        return R('good', 'Em uma hora a pressão baixou. A Mãe até sorriu.')

    def dois(j):
        j.hp('mae', -15)
        return R('bad', 'Dose dobrada derrubou a pressão. A Mãe quase desmaiou.')

    def dor(j):
        j.hp('mae', -15)
        return R('bad', 'Remédio de dor não baixa pressão. A Mãe continuou mal.')

    def samu(j):
        j.hp('mae', 5)
        return R('meh', 'Te orientaram bem, mas a ambulância demorou a chegar.')

    def cha(j):
        j.hp('mae', -25)
        return R('bad', 'Chá não baixa pressão. A Mãe piorou.')
    return dict(
        title='A pressão da Mãe subiu',
        text=lambda j: 'A Mãe acorda pálida, com dor de cabeça forte e tudo girando. O calor e o susto dos últimos dias subiram a pressão.',
        dica='Remédio de uso contínuo: tenha de 7 a 15 dias em casa, sempre na dose da receita.',
        choices=[
            _c('Dar o comprimido da pressão e deixá-la deitada num lugar fresco', remedio, best=True,
               req=lambda j: j.has('remedios'), lock=lambda j: j.lock_msg(['remedios'])),
            _c('Dar dois comprimidos da pressão de uma vez pra agir mais rápido', dois, hide=lambda j: not j.has('remedios')),
            _c('Dar o remédio para dor de cabeça que veio do mercado', dor, hide=lambda j: not j.has('remDor')),
            _c('Ligar para o SAMU (192) e descrever os sintomas', samu, req=lambda j: j.phone_ok(), lock=lambda j: 'Celular sem bateria'),
            _c('Fazer um chá de camomila e esperar a tontura passar', cha),
        ])


def _celular():
    def responder(j):
        j.flags['phoneLow'] = True
        return R('meh', 'Cada respostinha gastou um pouco: já está em 8%.')

    def videos(j):
        j.flags['phoneDead'] = True; j.fx('Celular descarregou', False)
        return R('bad', 'No meio do vídeo, a tela apagou. Bateria zerada.')
    return dict(
        title='Só 20% de bateria',
        text=lambda j: 'Seu celular está com 20%, não tem onde carregar, e o grupo da família não para de apitar com mensagem e vídeo.',
        dica='Modo avião, brilho no mínimo e ponto de encontro combinado: a bateria dura dias.',
        choices=[
            _c('Ativar modo avião e economia, brilho mínimo, e combinar o ponto de encontro numa só mensagem',
               lambda j: R('good', 'Com esses 20%, o celular aguenta dias pra uma emergência.'), best=True),
            _c('Responder as mensagens da família rapidinho, de vez em quando', responder),
            _c('Assistir aos vídeos de notícias pra entender o que está acontecendo', videos),
            _c('Desligar o celular de vez e só religar quando a energia voltar', lambda j: R('meh', 'Bateria salva, mas a família ficou sem notícia sua.')),
        ])


def _calor():
    def beber(j):
        j.add_water(-3); j.hyd_all(20)
        return R('meh', 'Aliviou, mas essa água vai fazer falta depois.')

    def abrir(j):
        j.hyd_all(-15); j.hp('lucas', -5)
        return R('bad', 'Ao meio-dia só entra bafo quente. A casa ferveu.')

    def balde(j):
        j.add_water(-2)
        return R('bad', 'Duas rações no chão, e a casa ficou ainda mais abafada.')
    return dict(
        title='Calorão de 34 °C',
        text=lambda j: 'Sem ventilador, a casa vira um forno à tarde. O Lucas está largado no chão e a Mãe não para de se abanar.',
        dica='De dia, cortina fechada; à noite, janela aberta. Pano úmido e golinhos de água.',
        choices=[
            _c('Fechar as cortinas de dia, abrir as janelas à noite e usar panos úmidos na nuca',
               lambda j: R('good', 'A casa refrescou, e sem gastar uma gota.'), best=True),
            _c('Beber 3 rações extras de água ao longo da tarde', beber, req=lambda j: j.water >= 3, lock=lambda j: 'Precisa de 3 rações de água'),
            _c('Abrir todas as janelas e portas ao meio-dia pra fazer corrente de ar', abrir),
            _c('Jogar um balde de água no chão da sala pra refrescar', balde, req=lambda j: j.water >= 2, lock=lambda j: 'Precisa de 2 rações de água'),
        ])


def _gerador():
    def portao(j):
        j.hp('lucas', -5); j.hp('voce', -5)
        return R('bad', 'Portão aberto não basta: o monóxido subiu pros apartamentos.')

    def janelas(j):
        j.hp('lucas', -5)
        return R('meh', 'O gás entrou mesmo assim. O Lucas ficou com dor de cabeça.')

    def aceitar(j):
        j.hp('voce', -20); j.flags['phoneDead'] = False
        return R('bad', 'O celular carregou, mas você saiu de lá tonto e enjoado.')
    return dict(
        title='O gerador do Seu Jorge',
        text=lambda j: 'O Seu Jorge, do térreo, ligou um gerador a gasolina dentro da garagem. A fumaça sobe pelo prédio, e ele chama: “Desce aqui pra carregar o celular!”',
        dica='Gerador, só ao ar livre: o monóxido de carbono não tem cheiro e intoxica.',
        choices=[
            _c('Pedir ao Seu Jorge pra levar o gerador ao quintal, longe de portas e janelas',
               lambda j: R('good', 'Ele te ouviu. Gerador no quintal e o prédio respirando tranquilo.'), best=True),
            _c('Sugerir que ele deixe o gerador na garagem, mas com o portão aberto', portao),
            _c('Fechar as janelas de casa e não comentar nada com ele', janelas),
            _c('Aceitar o convite e carregar o celular na garagem com ele', aceitar),
        ])


def _febre():
    def kit(j):
        j.hp('lucas', 10)
        return R('good', 'Antes de clarear, a febre baixou e ele dormiu de novo.')

    def dobro(j):
        j.hp('lucas', -15)
        return R('bad', 'Dose dobrada não ajuda e pode intoxicar uma criança.')

    def compressa(j):
        j.add_water(-1); j.hp('lucas', -5)
        return R('meh', 'Aliviou um pouco, mas sem remédio a febre voltou.')

    def cobertor(j):
        j.hp('lucas', -20)
        return R('bad', 'Abafado, ele piorou: a febre subiu ainda mais.')
    return dict(
        title='Febre de madrugada',
        text=lambda j: 'Três da manhã. O Lucas acorda chorando, ardendo em febre. A casa está escura' + (' e o celular está sem bateria.' if j.flags.get('phoneDead') else '.'),
        dica='Febre: antitérmico na dose da bula, roupa leve e água. Dose dobrada, nunca.',
        choices=[
            _c('Medir com o termômetro do kit e dar o antitérmico na dose da bula', kit, best=True,
               req=lambda j: j.has('kit'), lock=lambda j: j.lock_msg(['kit'])),
            _c('Dar o dobro da dose do antitérmico pra febre baixar mais rápido', dobro,
               req=lambda j: j.has('kit'), lock=lambda j: j.lock_msg(['kit'])),
            _c('Fazer compressa com pano úmido e vestir uma roupa leve', compressa,
               req=lambda j: j.water >= 1, lock=lambda j: 'Precisa de 1 ração de água'),
            _c('Enrolar o Lucas num cobertor grosso pra ele suar a febre', cobertor),
        ])


def _corte():
    def kit(j):
        j.hp('voce', 2)
        return R('good', 'Corte limpo e bem coberto. Sem risco de infecção.')

    def pano(j):
        j.add_water(-1); j.hp('voce', -6)
        return R('meh', 'Parou de sangrar, mas pano de prato não é estéril.')

    def cafe(j):
        j.hp('voce', -20)
        return R('bad', 'Mito de vó: pó de café suja o corte e infecciona.')

    def gel(j):
        j.hp('voce', -10)
        return R('bad', 'Álcool em gel não limpa ferida. O corte infeccionou.')

    def pasta(j):
        j.hp('voce', -15)
        return R('bad', 'Mito: pasta de dente irrita a ferida e não fecha nada.')
    return dict(
        title='Ai! Cortou a mão',
        text=lambda j: ('Abrindo uma lata no escuro' if (j.has('enlatadosAF') or j.has('enlatados')) else 'Tirando um galho caído do portão')
        + ', você corta a palma da mão. Está sangrando bastante.',
        dica='Corte: pressione, lave com soro, passe antisséptico e cubra. Pó de café, nunca.',
        choices=[
            _c('Pressionar até parar, limpar com soro e antisséptico do kit e fazer o curativo', kit, best=True,
               req=lambda j: j.has('kit'), lock=lambda j: j.lock_msg(['kit'])),
            _c('Lavar com uma ração de água e enrolar num pano de prato', pano,
               req=lambda j: j.water >= 1, lock=lambda j: 'Precisa de 1 ração de água'),
            _c('Passar pó de café no corte pra estancar o sangue', cafe),
            _c('Limpar com álcool em gel e deixar o corte descoberto', gel, hide=lambda j: not j.has('alcool')),
            _c('Passar pasta de dente pra fechar o corte', pasta, hide=lambda j: j.has('alcool')),
        ])


def _mercadinho():
    def casa(j):
        need = (5 - j.day) * 3
        if j.water >= need and j.food_count() >= need:
            return R('good', 'Com estoque em casa, vocês nem precisaram encarar a fila.')
        return R('meh', 'Sem estoque, ficar em casa quer dizer apertar ainda mais o cinto.')

    def agua(j):
        j.money -= 20; j.add_water(2); j.hp('voce', -5)
        return R('meh', 'Horas no sol pra levar pouca água pelo dobro do preço.')

    def gelo(j):
        j.money = 0
        return R('bad', 'Sem geladeira, o gelo virou água e a carne estragou.')

    def velas(j):
        j.money -= 10
        return R('bad', 'Pagou caro por pilhas AAA e velas que não serviram pra nada.')
    return dict(
        title='O mercadinho abriu!',
        text=lambda j: 'O mercadinho da esquina ligou um gerador. Fila de 3 horas, tudo pelo dobro e gente nervosa. No bolso, ' + brl(j.money) + '.',
        dica='Depois que o desastre chega, tudo fica caro e some. Monte o kit antes.',
        choices=[
            _c('Ficar em casa e seguir o racionamento', casa, best=True),
            _c('Encarar a fila e comprar só água (R$ 20)', agua, req=lambda j: j.money >= 20, lock=lambda j: 'Precisa de R$ 20'),
            _c('Gastar o que sobrou em gelo e carne fresca', gelo, req=lambda j: j.money >= 10, lock=lambda j: 'Precisa de R$ 10'),
            _c('Comprar velas e pilhas que um vizinho está revendendo (R$ 10)', velas, req=lambda j: j.money >= 10, lock=lambda j: 'Precisa de R$ 10'),
        ])


def _vizinha():
    def dividir(j):
        j.add_water(-2); j.flags['cida'] = True
        return R('meh', 'Gesto bonito, mas o estoque ficou mais curto. Ela prometeu retribuir.')
    return dict(
        title='Dona Cida bate na porta',
        text=lambda j: 'É a Dona Cida, a vizinha que mora sozinha. “Meu bem, minha torneira secou e eu tô com uma sede…”',
        dica='Passe adiante: 2 gotas de água sanitária por litro e 30 minutos de espera.',
        choices=[
            _c('Levá-la ao ponto de distribuição que a Defesa Civil anunciou',
               lambda j: R('good', 'Ela pegou água no ponto da escola, e o estoque de vocês ficou intacto.'), best=True,
               req=lambda j: bool(j.flags.get('info')), lock=lambda j: 'Você não sabe onde distribuem água'),
            _c('Dar água sanitária e ensinar 2 gotas por litro na água de chuva',
               lambda j: R('good', 'Em 30 minutos ela tinha água tratada, e ainda ensinou a vizinha do lado.'),
               req=lambda j: j.has('sanitaria'), lock=lambda j: j.lock_msg(['sanitaria'])),
            _c('Dividir 2 rações da sua água com ela', dividir, req=lambda j: j.water >= 2, lock=lambda j: 'Precisa de 2 rações de água'),
            _c('Dizer que a água de chuva do balde do quintal pode ser bebida',
               lambda j: R('bad', 'Água sem tratar dá diarreia, e balde aberto vira criadouro de mosquito.'), hide=lambda j: j.has('alcool')),
            _c('Emprestar o álcool em gel pra ela desinfetar a água da chuva',
               lambda j: R('bad', 'Álcool em gel não limpa água. A Dona Cida passou mal.'), hide=lambda j: not j.has('alcool')),
        ])


def _volta():
    def freezer(j):
        j.all_hp(-8)
        return R('bad', 'Comida descongelada há dias não fica segura, nem recongelada.')
    return dict(
        title='A energia voltou!',
        text=lambda j: 'Fim da tarde do 5º dia: os postes piscam… e acendem! O Lucas grita de alegria. Mas geladeira, TV e chuveiro ficaram ligados na tomada.',
        dica='A luz voltou? Espere uns minutos e religue um aparelho por vez.',
        choices=[
            _c('Esperar uns minutos e religar um aparelho por vez, começando pela geladeira',
               lambda j: R('good', 'Tudo voltou a funcionar, sem susto. Vocês conseguiram!'), best=True),
            _c('Ligar tudo de uma vez pra conferir logo se nada queimou',
               lambda j: R('bad', 'O pico de energia da volta queimou a geladeira. Logo agora!')),
            _c('Voltar a usar a comida que ficou no freezer desligado esses dias', freezer),
            _c('Ligar a geladeira e já encher de comida nova do mercado',
               lambda j: R('meh', 'A geladeira ainda nem tinha gelado, e a comida nova estragou.')),
        ])


SIT = {
    'geladeira': _geladeira(), 'cheiro': _cheiro(), 'pilhas': _pilhas(), 'noite': _noite(), 'usb': _usb(),
    'lata': _lata(), 'macarrao': _macarrao(), 'caixa': _caixa(), 'radio': _radio(), 'chuva': _chuva(),
    'pressao': _pressao(), 'celular': _celular(), 'calor': _calor(), 'gerador': _gerador(), 'febre': _febre(),
    'corte': _corte(), 'mercadinho': _mercadinho(), 'vizinha': _vizinha(), 'volta': _volta(),
}
SIT_KEYS = ['geladeira', 'noite', 'caixa', 'radio', 'chuva', 'pressao', 'volta']
SIT_EXTRAS = ['celular', 'calor', 'gerador', 'febre', 'corte', 'mercadinho', 'vizinha']
SIT_TRAPS = ['cheiro', 'pilhas', 'usb', 'lata', 'macarrao']

# ---------------- tela final ----------------
PERFECT_CART = ['agua', 'enlatados', 'sanitaria', 'lanterna', 'pilhasAA', 'remedios', 'kit']
ITEM_TIP = {
    'agua': '5 rações de água garantidas', 'agua6': 'Só 3 rações numa vaga', 'refri': 'Não mata a sede: vale 1 ração',
    'sanitaria': 'Virou 3 rações de água limpa', 'alcool': 'Não trata água de beber', 'enlatadosAF': 'Pagou R$ 4 a mais à toa',
    'enlatados': '9 rações, abre com colher', 'abridor': 'Uma colher já resolvia', 'macarrao': 'Gasta a água que falta',
    'pao': 'Mofou em 2 dias', 'lanterna': 'Noites com luz segura', 'lanternaUSB': 'Sem tomada, não recarrega',
    'velas': 'Perigo de incêndio', 'pilhasAA': 'Tamanho certinho pra lanterna', 'pilhasAAA': 'Finas demais: não serviram',
    'radio': 'SMS 40199 já dava as notícias', 'remedios': 'A Mãe ficou bem', 'remDor': 'Não controla a pressão',
    'kit': 'Corte e febre tratados em casa', 'caixaBT': 'Não pega rádio', 'powerbank': 'Caro pelo que fez',
    'solar': 'Lento e caro demais', 'carne': 'Estraga em menos de um dia', 'sorvete': 'Derreteu em poucas horas',
    'pizza': 'Precisa de freezer e forno', 'gelo': 'Virou água em um dia',
}
SIT_INFO = {
    'geladeira': dict(name='Geladeira', best='Porta fechada', learn='Geladeira fechada segura o frio por horas.'),
    'cheiro': dict(name='Cheiro estranho', best='Jogar fora', learn='Na dúvida, jogue fora: estragado nem sempre cheira.'),
    'pilhas': dict(name='Pilha errada', best='AA do controle', learn='Lanterna e rádio usam AA: confira o tamanho.'),
    'noite': dict(name='Noite no escuro', best='Lanterna a pilha', learn='Lanterna a pilha ilumina sem fogo.'),
    'usb': dict(name='Lanterna USB', best='Power bank', learn='Sem tomada, lanterna USB não carrega.'),
    'lata': dict(name='Lata sem abridor', best='Colher em vaivém', learn='Lata comum abre com a ponta da colher.'),
    'macarrao': dict(name='Macarrão', best='Pouca água junto', learn='Miojo gasta a água que mais faz falta.'),
    'caixa': dict(name='Caixa d’água', best='Encher garrafas tampadas', learn='Encha garrafas tampadas antes de a torneira secar.'),
    'radio': dict(name='Sem notícias', best='SMS para 40199', learn='Sem internet, mande o CEP por SMS para 40199.'),
    'chuva': dict(name='Chuva no quintal', best='Coar + água sanitária', learn='2 gotas de água sanitária por litro, 30 minutos.'),
    'pressao': dict(name='Pressão da Mãe', best='Remédio na dose', learn='Remédio de uso contínuo, sempre na dose da receita.'),
    'celular': dict(name='Celular 20%', best='Modo avião', learn='No modo avião, a bateria dura dias.'),
    'calor': dict(name='Calor', best='Cortinas fechadas de dia', learn='Cortinas fechadas de dia, janelas abertas à noite.'),
    'gerador': dict(name='Gerador', best='Levar ao quintal', learn='Gerador só ao ar livre: o monóxido intoxica.'),
    'febre': dict(name='Febre', best='Antitérmico na dose', learn='Antitérmico na dose da bula, nunca em dobro.'),
    'corte': dict(name='Corte', best='Curativo do kit', learn='Aperte, lave e cubra o corte.'),
    'mercadinho': dict(name='Mercadinho', best='Ficar em casa', learn='Monte o estoque antes: depois tudo encarece.'),
    'vizinha': dict(name='Dona Cida', best='Levar ao ponto de água', learn='Dá pra ajudar o vizinho sem gastar seu estoque.'),
    'volta': dict(name='Energia voltou', best='Um aparelho por vez', learn='A luz voltou? Religue um aparelho por vez.'),
}
GENERIC = ['Deixe água e comida em lata para 3 dias em casa.', 'Tenha uma lanterna e pilhas AA de reserva.',
           'Mande seu CEP por SMS para 40199 e receba os alertas.']