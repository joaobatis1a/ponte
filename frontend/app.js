// PONTE · protótipo do novo front (SPA com rotas por hash)
(function () {
  'use strict';

  const root = document.getElementById('root');
  const calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  // cada cópia da logo ganha IDs próprios: se uma cópia estiver escondida, as outras não perdem as máscaras
  let logoN = 0;
  const logo = () => {
    const n = logoN++;
    return window.PONTE_LOGO.replace(/id="([^"]+)"/g, `id="$1-${n}"`).replace(/url\(#([^)]+)\)/g, `url(#$1-${n})`);
  };
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));

  const COR = { laranja: '#F05A1C', amarelo: '#FFC21C', verde: '#1FA35B', azul: '#2F6FDB', rosa: '#E8457A', choco: '#2B140A' };

  /* ---------------------------------------------------------
     Contas
     --------------------------------------------------------- */
  const CONTAS = {
    jovem: {
      papel: 'Jovem', quem: 'Mostra o que já sabe e encara desafios', icone: 'jovem', cor: COR.laranja,
      pessoa: { nome: 'Ana Souza', ini: 'AS', sub: 'Olinda · nível 4' },
      nav: [
        { rota: '', nome: 'Início', ico: 'home' },
        { rota: 'desafios', nome: 'Desafios', ico: 'target', badge: 8 },
        { rota: 'manguelito', nome: 'Manguelito', ico: 'chat', dot: true },
        { rota: 'passe', nome: 'Ponte Pass', ico: 'pass' },
      ],
    },
    empresa: {
      papel: 'Empresa', quem: 'Publica desafios e encontra talentos', icone: 'empresa', cor: COR.azul,
      pessoa: { nome: 'Padaria Pão de Mel', ini: 'PM', sub: 'Casa Amarela' },
      nav: [
        { rota: '', nome: 'Painel', ico: 'home' },
        { rota: 'desafios', nome: 'Desafios', ico: 'target' },
        { rota: 'entregas', nome: 'Entregas', ico: 'file', badge: () => pendentes().length },
        { rota: 'talentos', nome: 'Talentos', ico: 'jovem', dot: true },
      ],
    },
    gestor: {
      papel: 'Gestor', quem: 'Acompanha jovens, empresas e resultados', icone: 'gestor', cor: COR.verde,
      pessoa: { nome: 'Rita Lima', ini: 'RL', sub: 'Instituto Maré Alta' },
      nav: [
        { rota: '', nome: 'Visão geral', ico: 'home' },
        { rota: 'jovens', nome: 'Jovens', ico: 'jovem', badge: () => parados().length },
        { rota: 'empresas', nome: 'Empresas', ico: 'empresa', badge: () => pendGes() },
        { rota: 'relatorios', nome: 'Relatórios', ico: 'file' },
      ],
    },
  };

  /* ---------------------------------------------------------
     Dados de demonstração (em memória)
     --------------------------------------------------------- */
  const estado = {
    nivel: 4,
    xp: 860,
    titulos: { 4: 'Aprendiz do mangue', 5: 'Caranguejo do frevo', 6: 'Mestre da maré' },
    etapa: 1, // 0 entender, 1 entregar, 2 feedback, 3 concluído
    aceitos: new Set(),
    aprovados: new Map(), // desafios que a empresa aprovou (vem da conta Empresa)
    habilidades: [
      { nome: 'Organização', v: 72, cor: COR.verde },
      { nome: 'Comunicação', v: 54, cor: COR.azul },
      { nome: 'Tecnologia', v: 38, cor: COR.rosa },
    ],
    conversa: [],
    chat: [],
    enviados: new Map(),
    concluidos: [
      { titulo: 'Fazer o cardápio da lanchonete do primo', emp: 'Lanche do Biu', cat: 'cri', xp: 80, data: '28 nov.', retorno: 'Ficou lindo e o povo agora entende os combos. Valeu, Ana!' },
      { titulo: 'Contar o estoque de material escolar', emp: 'Papelaria Estrela', cat: 'org', xp: 100, data: '14 nov.', retorno: 'Organizada demais. Achamos caixa que nem lembrava que existia.' },
      { titulo: 'Explicar o app do banco para clientes idosos', emp: 'Vitrine PE', cat: 'com', xp: 90, data: '2 nov.', retorno: 'Paciência e clareza. Os clientes adoraram a Ana.' },
    ],
    perfil: {
      nome: 'Ana Souza', bairro: 'Olinda, PE', escola: 'Ensino médio, 3º ano',
      sobre: 'Ajudo na loja da minha tia e edito vídeo nas horas vagas. Quero trabalhar com marketing.',
      interesses: new Set(['Comunicação', 'Criatividade', 'Vendas']), turnos: new Set(['Tarde', 'Fim de semana']),
      avisos: { novos: true, retorno: true, dicas: false },
    },
  };

  const DESAFIOS = [
    { id: 1, cat: 'org', catNome: 'Organização', titulo: 'Organizar o estoque de uma loja do bairro', emp: 'Mercadinho Boa Vista', ini: 'MB', dias: 5, xp: 120, nivel: 'Fácil', modo: 'Presencial · Boa Vista',
      resumo: 'O mercadinho recebeu mercadoria nova e as prateleiras viraram bagunça. A ideia é separar tudo por tipo, conferir a validade e montar uma lista do que está acabando.',
      tarefas: ['Separe os produtos por tipo e deixe as etiquetas à vista', 'Confira a validade e separe o que vence este mês', 'Monte uma lista dos 10 itens que mais faltam'],
      entrega: 'Fotos do antes e depois, e a lista em texto' },
    { id: 2, cat: 'com', catNome: 'Comunicação', titulo: 'Gravar um vídeo curto explicando um serviço', emp: 'Vitrine PE', ini: 'VP', dias: 3, xp: 90, nivel: 'Fácil', modo: 'Remoto',
      resumo: 'Uma loja de conserto de celular quer explicar, em até 1 minuto, como funciona a troca de tela. Dá pra gravar com o próprio celular.',
      tarefas: ['Escreva um roteiro curto com começo, meio e fim', 'Grave na vertical, num lugar com boa luz', 'Coloque legenda nas falas principais'],
      entrega: 'Link do vídeo (Drive, YouTube ou Instagram)' },
    { id: 3, cat: 'tec', catNome: 'Tecnologia', titulo: 'Montar uma planilha de controle de pedidos', emp: 'Nordeste Labs', ini: 'NL', dias: 7, xp: 150, nivel: 'Médio', modo: 'Remoto',
      resumo: 'Uma marmitaria anota os pedidos no caderno e se perde no fim do dia. Monte uma planilha simples que some os pedidos e mostre o total por cliente.',
      tarefas: ['Crie colunas para data, cliente, prato e valor', 'Faça a soma do dia aparecer sozinha', 'Crie uma aba com o total de cada cliente'],
      entrega: 'Link da planilha (Google Planilhas ou Excel on-line)' },
    { id: 4, cat: 'cri', catNome: 'Criatividade', titulo: 'Criar três posts para o Instagram de uma padaria', emp: 'Padaria Pão de Mel', ini: 'PM', dias: 4, xp: 110, nivel: 'Médio', modo: 'Remoto',
      resumo: 'A Pão de Mel quer divulgar o pão de queijo da tarde. Crie três posts com foto e texto curto, no jeito de falar do bairro.',
      tarefas: ['Tire ou escolha fotos bonitas dos produtos', 'Escreva legendas curtas, com um convite no final', 'Use as cores da padaria: amarelo e marrom'],
      entrega: 'As imagens dos posts e as legendas' },
    { id: 5, cat: 'ate', catNome: 'Atendimento', titulo: 'Responder dúvidas de clientes por uma semana', emp: 'Ótica Recife Antigo', ini: 'OR', dias: 6, xp: 130, nivel: 'Desafiador', modo: 'Remoto',
      resumo: 'A ótica recebe muita pergunta no WhatsApp e demora pra responder. Com um roteiro pronto, tu responde as dúvidas mais comuns durante uma semana.',
      tarefas: ['Leia o roteiro de respostas da ótica', 'Responda com educação, no mesmo dia', 'Anote as perguntas que o roteiro não cobre'],
      entrega: 'Um resumo das conversas e a lista de perguntas novas' },
    { id: 6, cat: 'org', catNome: 'Organização', titulo: 'Planejar a feirinha de artesanato do coletivo', emp: 'Coletivo Mão Boa', ini: 'CM', dias: 10, xp: 160, nivel: 'Desafiador', modo: 'Presencial · Ibura',
      resumo: 'O coletivo quer fazer uma feirinha no sábado. Ajude a montar o mapa das barracas, a lista de tarefas e o horário de cada voluntário.',
      tarefas: ['Desenhe o mapa com o lugar de cada barraca', 'Liste as tarefas e quem cuida de cada uma', 'Monte a escala de horários dos voluntários'],
      entrega: 'Foto do mapa e o documento com as listas' },
    { id: 7, cat: 'com', catNome: 'Comunicação', titulo: 'Apresentar peças numa live de 10 minutos', emp: 'Moda Afogados', ini: 'MA', dias: 5, xp: 140, nivel: 'Desafiador', modo: 'Remoto',
      resumo: 'Uma loja de roupas faz live toda quinta. Prepare e apresente três peças, falando de tecido, tamanho e preço.',
      tarefas: ['Escolha três peças e anote as informações', 'Ensaie a apresentação em voz alta', 'Faça a live e responda pelo menos três comentários'],
      entrega: 'Link da live gravada' },
    { id: 8, cat: 'tec', catNome: 'Tecnologia', titulo: 'Cadastrar produtos numa loja on-line', emp: 'Ateliê Dona Lia', ini: 'DL', dias: 4, xp: 100, nivel: 'Fácil', modo: 'Remoto',
      resumo: 'Dona Lia faz bonecas de pano e quer começar a vender pela internet. Cadastre 10 produtos com foto, descrição e preço.',
      tarefas: ['Tire as fotos com um fundo limpo', 'Escreva descrições curtas e honestas', 'Cadastre os 10 produtos na loja'],
      entrega: 'Link da loja com os produtos' },
  ];

  const MANGUELITO = {
    'Ajudo na loja da minha tia': { txt: 'Isso conta muito! Repor prateleira e atender cliente é <b>Organização</b> e <b>Atendimento</b>.', nova: 'Atendimento', cor: '#E0A200' },
    'Edito vídeo pro meu primo': { txt: 'Edição de vídeo é <b>Criatividade</b> pura, e tem empresa procurando isso agora.', nova: 'Criatividade', cor: COR.laranja },
    'Cuido dos meus irmãos': { txt: 'Cuidar de criança pede <b>Responsabilidade</b> e paciência. Empresa valoriza muito.', nova: 'Responsabilidade', cor: COR.choco },
  };


  /* ---------------------------------------------------------
     Avisos e efeitos
     --------------------------------------------------------- */
  function avisar(html, icone = 'check') {
    const t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = `${ico(icone, 20)}<span>${html}</span>`;
    $('#toasts').appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 400); }, 3200);
  }

  function confete(x, y, qtd = 60) {
    if (calmo) return;
    const cores = Object.values(COR).filter((c) => c !== COR.choco);
    for (let i = 0; i < qtd; i++) {
      const p = document.createElement('i');
      const tam = 6 + Math.random() * 8;
      p.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:${tam}px;height:${tam * (Math.random() < .5 ? 1 : .45)}px;background:${cores[i % cores.length]};border-radius:${Math.random() < .4 ? '50%' : '2px'};z-index:140;pointer-events:none`;
      document.body.appendChild(p);
      const ang = Math.random() * Math.PI * 2, dist = 120 + Math.random() * 260;
      const dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist - 160;
      p.animate([
        { transform: 'translate(-50%,-50%) rotate(0)', opacity: 1 },
        { transform: `translate(${dx}px,${dy}px) rotate(${Math.random() * 720}deg)`, opacity: 1, offset: .55 },
        { transform: `translate(${dx * 1.15}px,${dy + 320}px) rotate(${Math.random() * 1080}deg)`, opacity: 0 },
      ], { duration: 1400 + Math.random() * 900, easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = () => p.remove();
    }
  }

  // moedas de XP saindo de um elemento e voando até o anel de nível
  function moedas(de, para, qtd, aoChegar) {
    const a = de.getBoundingClientRect(), b = para.getBoundingClientRect();
    const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, x1 = b.left + b.width / 2, y1 = b.top + b.height / 2;
    if (calmo) { for (let i = 0; i < qtd; i++) aoChegar(i); return; }
    for (let i = 0; i < qtd; i++) {
      const c = document.createElement('div');
      c.className = 'coin'; c.textContent = 'XP';
      c.style.left = x0 - 11 + 'px'; c.style.top = y0 - 11 + 'px';
      document.body.appendChild(c);
      const mx = (x1 - x0) * .5 + (Math.random() - .5) * 220, my = Math.min(y0, y1) - 120 - Math.random() * 100;
      c.animate([
        { transform: 'translate(0,0) scale(.4)', opacity: 0 },
        { transform: `translate(${(Math.random() - .5) * 60}px,${-30 - Math.random() * 40}px) scale(1.1)`, opacity: 1, offset: .18 },
        { transform: `translate(${mx}px,${my - y0}px) scale(1)`, offset: .55 },
        { transform: `translate(${x1 - x0}px,${y1 - y0}px) scale(.5)`, opacity: .9 },
      ], { duration: 900 + i * 60, delay: i * 70, easing: 'cubic-bezier(.5,0,.3,1)', fill: 'forwards' });
      // o crédito não depende do fim da animação (aba em segundo plano pausa animações)
      setTimeout(() => { c.remove(); aoChegar(i); }, 900 + i * 130);
    }
  }

  // número que conta até o valor final
  function contar(el, de, ate, ms = 800) {
    const vez = (el._vez = (el._vez || 0) + 1);
    if (calmo || de === ate) { el.textContent = ate; return; }
    const t0 = performance.now();
    const passo = (t) => {
      if (el._vez !== vez) return; // uma contagem mais nova assumiu
      const k = Math.min(1, Math.max(0, (t - t0) / ms)), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(de + (ate - de) * e);
      if (k < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
    // garantia: se os quadros pararem (aba em segundo plano), o número final aparece mesmo assim
    setTimeout(() => { if (el._vez === vez) el.textContent = ate; }, ms + 60);
  }

  /* ---------------------------------------------------------
     Tela de entrada
     --------------------------------------------------------- */
  function letras(txt, cls = '') {
    let i = 0;
    return txt.split(' ').map((p) => `<span class="w ${cls}">${[...p].map((l) => `<span class="l" style="--i:${i++}">${l}</span>`).join('')}</span>`).join(' ');
  }

  function telaEntrada() {
    document.title = 'PONTE';
    const contas = Object.entries(CONTAS).map(([id, c], i) => `
      <button class="acct" data-acct="${id}" style="--i:${i}">
        <span class="acct__ico">${ico(c.icone, 28)}</span>
        <span class="acct__txt"><span class="acct__role">${c.papel}</span><span class="acct__who">${c.quem}</span></span>
        <span class="acct__go">${ico('arrow', 20)}</span>
      </button>`).join('');
    const bolhas = [[46, 10, 0, -14], [52, 14, 1.6, 18], [49, 8, 3.1, -6], [56, 12, 4.2, 10]]
      .map(([x, t, d, dx]) => `<span class="bolha" style="--x:${x}%;--s:${t}px;--d:${d}s;--dx:${dx}px"></span>`).join('');

    root.innerHTML = `
      <div class="entry">
        <section class="entry__left">
          <a class="brand" href="#/" aria-label="PONTE, início">${logo()}<b>PONTE</b></a>
          <div class="entry__main">
            <h1 aria-label="Quem você quer ser hoje?">${letras('Quem você quer ser')} ${letras('hoje?', 'hoje')}</h1>
            <p class="entry__lede">Aquilo que tu já sabe fazer também é habilidade. Escolha uma conta para ver o PONTE por dentro.</p>
            <div class="accts">${contas}</div>
          </div>
        </section>
        <section class="stage" aria-hidden="true">
          <div class="stage__wrap">
            <div class="crab-walk">
              <span class="crab-shadow"></span>
              <div class="crab-hop"><div class="crab">${logo()}</div></div>
              ${bolhas}
            </div>
          </div>
        </section>
      </div>`;

    const stage = $('.stage'), entry = $('.entry'), crab = $('.crab');
    const pula = (alto = 14) => {
      if (calmo) return;
      crab.animate([
        { transform: 'translateY(0) scale(1, 1)' },
        { transform: 'translateY(4%) scale(1.06, .92)', offset: .18 },
        { transform: `translateY(-${alto}%) scale(.96, 1.05)`, offset: .5 },
        { transform: 'translateY(2%) scale(1.04, .95)', offset: .82 },
        { transform: 'translateY(0) scale(1, 1)' },
      ], { duration: 620, easing: 'ease-in-out' });
    };

    // passar o mouse numa conta: o caranguejo pula, fica agitado e o brilho troca de cor
    $$('.acct').forEach((b) => {
      const liga = () => { stage.classList.add('agita'); entry.style.setProperty('--tint', CONTAS[b.dataset.acct].cor); pula(10); };
      const desliga = () => stage.classList.remove('agita');
      b.addEventListener('mouseenter', liga);
      b.addEventListener('focus', liga);
      b.addEventListener('mouseleave', desliga);
      b.addEventListener('blur', desliga);
      b.addEventListener('click', (ev) => entrar(b.dataset.acct, ev));
    });

    // clicar no caranguejo: pulo alto e bolhas
    crab.addEventListener('click', () => {
      pula(22);
      if (calmo) return;
      const walk = $('.crab-walk');
      for (let i = 0; i < 6; i++) {
        const b = document.createElement('span');
        b.className = 'bolha';
        b.style.cssText = `--x:${40 + Math.random() * 20}%;--s:${8 + Math.random() * 10}px;--d:${i * .08}s;--dx:${(Math.random() - .5) * 60}px;animation-iteration-count:1`;
        walk.appendChild(b);
        setTimeout(() => b.remove(), 5600);
      }
    });

    // os olhos acompanham o mouse
    const olhos = $$('.crab .eye').map((e) => ({ e, x: +e.getAttribute('cx'), y: +e.getAttribute('cy') }));
    const olhar = (ev) => {
      if (!crab.isConnected) { window.removeEventListener('pointermove', olhar); return; }
      const r = crab.getBoundingClientRect();
      const dx = ev.clientX - (r.left + r.width / 2), dy = ev.clientY - (r.top + r.height * .45);
      const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 300) * 7;
      olhos.forEach((o) => { o.e.setAttribute('cx', o.x + (dx / d) * k); o.e.setAttribute('cy', o.y + (dy / d) * k); });
    };
    window.addEventListener('pointermove', olhar);
  }

  // cada conta tem um jeito próprio de o caranguejo chegar na transição
  const C = 'translate(-50%,-50%)';
  const MOVIMENTO = {
    // jovem: salta do pé da tela, amassa ao cair e comemora beliscando
    jovem(crab, w) {
      w.classList.add('festa');
      crab.animate([
        { opacity: 0, transform: `${C} translateY(120%) scale(.7)` },
        { opacity: 1, transform: `${C} translateY(-28%) scale(.94, 1.08)`, offset: .36 },
        { transform: `${C} translateY(0) scale(1.14, .84)`, offset: .56 },
        { transform: `${C} translateY(-10%) scale(.97, 1.04)`, offset: .72 },
        { transform: `${C} translateY(0) scale(1.04, .96)`, offset: .86 },
        { opacity: 1, transform: `${C} scale(1)` },
      ], { duration: 1150, delay: 200, easing: 'ease-in-out', fill: 'both' });
    },
    // empresa: chega andando de lado, de passinho em passinho, e freia no centro
    empresa(crab) {
      const passos = [-70, -54, -39, -25, -13, -4, 1.5, 0];
      crab.animate(passos.map((x, i) => ({
        opacity: 1,
        transform: `${C} translate(${x}vw, ${i % 2 && i < 6 ? -7 : 0}%) rotate(${i < 6 ? (i % 2 ? 5 : -5) : 0}deg)`,
        offset: i / (passos.length - 1),
      })), { duration: 1250, delay: 120, easing: 'linear', fill: 'both' });
    },
    // gestor: a água do mangue sobe, os olhinhos espiam, ele salta pra fora e sacode as gotas
    gestor(crab, w) {
      const agua = document.createElement('div');
      agua.className = 'wipe__agua';
      w.appendChild(agua);
      agua.animate([{ transform: 'translateY(100%)' }, { transform: 'translateY(-6%)', offset: .75 }, { transform: 'none' }], { duration: 520, delay: 120, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' });
      crab.animate([
        { opacity: 1, transform: `${C} translateY(95%)` },
        { transform: `${C} translateY(17%)`, offset: .32, easing: 'ease-out' },
        { transform: `${C} translateY(20%) rotate(-5deg)`, offset: .44 },
        { transform: `${C} translateY(17%) rotate(5deg)`, offset: .56, easing: 'cubic-bezier(.3,0,.2,1)' },
        { transform: `${C} translateY(-22%) scale(.94, 1.08)`, offset: .76, easing: 'ease-in' },
        { transform: `${C} translateY(0) scale(1.1, .9)`, offset: .88 },
        { opacity: 1, transform: `${C} scale(1)` },
      ], { duration: 1150, delay: 300, fill: 'both' });
      const salto = 300 + 1150 * .7;
      setTimeout(() => {
        const r = crab.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * .55;
        for (let i = 0; i < 14; i++) {
          const g = document.createElement('span');
          g.className = 'wipe__gota';
          const s2 = 7 + Math.random() * 9, ang = -Math.PI / 2 + (Math.random() - .5) * 2.6, v = 90 + Math.random() * 140;
          g.style.cssText = `--s:${s2}px;left:${cx + (Math.random() - .5) * r.width * .6}px;top:${cy}px`;
          w.appendChild(g);
          const dx = Math.cos(ang) * v, dy = Math.sin(ang) * v;
          g.animate([{ transform: 'translate(0,0) rotate(-45deg) scale(.4)', opacity: 1 }, { transform: `translate(${dx}px, ${dy}px) rotate(-45deg) scale(1)`, opacity: 1, offset: .45 }, { transform: `translate(${dx * 1.4}px, ${dy + 160}px) rotate(-45deg) scale(.6)`, opacity: 0 }],
            { duration: 700 + Math.random() * 250, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'forwards' });
        }
        for (let i = 0; i < 2; i++) {
          const o = document.createElement('span');
          o.className = 'wipe__anel';
          w.appendChild(o);
          o.animate([{ transform: 'scale(.3)', opacity: .9 }, { transform: 'scale(1.8)', opacity: 0 }], { duration: 800, delay: i * 180, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' });
        }
      }, salto);
    },
  };

  // cor da conta cresce em círculo a partir do clique e cobre a tela
  async function entrar(id, ev) {
    const destino = `#/${id}`;
    if (calmo) { location.hash = destino; return; }
    const r = ev.currentTarget.getBoundingClientRect();
    const x = ev.clientX || r.left + r.width / 2, y = ev.clientY || r.top + r.height / 2;
    const raio = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const w = document.createElement('div');
    w.className = `wipe wipe--${id}`;
    w.style.background = CONTAS[id].cor;
    w.innerHTML = `<div style="position:absolute;left:50%;top:50%;width:min(36vw,260px);transform:translate(-50%,-50%)">${logo()}</div>`;
    document.body.appendChild(w);
    const crab = w.firstElementChild;
    MOVIMENTO[id](crab, w);
    await w.animate([{ clipPath: `circle(0 at ${x}px ${y}px)` }, { clipPath: `circle(${raio}px at ${x}px ${y}px)` }], { duration: 650, easing: 'cubic-bezier(.7,0,.3,1)', fill: 'forwards' }).finished;
    await espera(800);
    location.hash = destino;
    await espera(60);
    await w.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, easing: 'ease-out', fill: 'forwards' }).finished;
    w.remove();
  }

  /* ---------------------------------------------------------
     Estrutura das áreas
     --------------------------------------------------------- */
  let areaAtual = null;
  const ANEL_P = 2 * Math.PI * 18; // anel pequeno do nível na sidebar

  function estrutura(id) {
    const c = CONTAS[id], jovem = id === 'jovem';
    const href = (n) => `#/${id}${n.rota ? '/' + n.rota : ''}`;
    const extra = (n) => { const b = typeof n.badge === 'function' ? n.badge() : n.badge; return b ? `<span class="nav__badge">${b}</span>` : n.dot ? '<span class="nav__dot"><span class="sr">novidade</span></span>' : ''; };
    const itens = c.nav.map((n) => `<a class="nav__item" href="${href(n)}" data-rota="${n.rota}"><span class="nav__tile">${ico(n.ico, 20)}</span><span>${n.nome}</span>${extra(n)}</a>`).join('');
    const abas = c.nav.map((n) => `<a href="${href(n)}" data-rota="${n.rota}">${ico(n.ico, 22)}<span>${n.nome}</span></a>`).join('');
    const nivel = jovem ? `
          <a class="side__lvl" href="#/jovem/passe" aria-label="Teu nível no Ponte Pass">
            <span class="side__ring"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18" fill="none" stroke-width="5" class="bg"/><circle id="sideRing" cx="22" cy="22" r="18" fill="none" stroke-width="5" stroke-linecap="round" class="fg" stroke-dasharray="${ANEL_P}" stroke-dashoffset="${ANEL_P * (1 - estado.xp / 1000)}"/></svg><b id="sideNivel">${estado.nivel}</b></span>
            <span class="side__lvltxt"><b id="sideTitulo">${estado.titulos[estado.nivel]}</b><small><span id="sideXp">${estado.xp}</span> / 1000 XP</small></span>
          </a>` : id === 'empresa' ? `
          <a class="side__lvl" href="#/empresa/perfil" aria-label="Tua nota com os jovens: 4,9 de 5">
            <span class="side__ring"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18" fill="none" stroke-width="5" class="bg"/><circle cx="22" cy="22" r="18" fill="none" stroke-width="5" stroke-linecap="round" class="fg" stroke-dasharray="${ANEL_P}" stroke-dashoffset="${ANEL_P * (1 - 4.9 / 5)}"/></svg><b class="side__nota">4,9</b></span>
            <span class="side__lvltxt"><b>Parceira do PONTE</b><small>nota dos jovens</small></span>
          </a>` : `
          <a class="side__lvl" href="#/gestor" aria-label="Meta do semestre: 168 de 250 jovens com o primeiro desafio">
            <span class="side__ring"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18" fill="none" stroke-width="5" class="bg"/><circle cx="22" cy="22" r="18" fill="none" stroke-width="5" stroke-linecap="round" class="fg" stroke-dasharray="${ANEL_P}" stroke-dashoffset="${ANEL_P * (1 - 168 / 250)}"/></svg><b class="side__nota side__nota--p">67<small>%</small></b></span>
            <span class="side__lvltxt"><b>Meta do semestre</b><small>168 de 250 jovens</small></span>
          </a>`;
    const dica = jovem ? `
          <a class="side__mg" href="#/jovem/manguelito">
            <b>Manguelito</b><span>Achei 2 desafios com a tua cara hoje.</span><em>Conversar ${ico('arrow', 15)}</em>
            ${logo()}
          </a>` : id === 'empresa' ? `
          <a class="side__mg side__mg--emp" href="#/empresa/desafios/novo">
            <b>Novo desafio</b><span>Em 3 passos, vendo como o jovem vai ver.</span><em>Publicar ${ico('arrow', 15)}</em>
            ${logo()}
          </a>` : `
          <a class="side__mg side__mg--ges" href="#/gestor/empresas">
            <b>Fila da semana</b><span>${pendGes()} pedidos esperam tua conferência.</span><em>Conferir ${ico('arrow', 15)}</em>
            ${logo()}
          </a>`;
    const menu = (cls) => `
            <div class="menu ${cls}" role="menu" hidden>
              <div class="menu__head"><b>${c.pessoa.nome}</b><small>${c.pessoa.sub}</small></div>
              <a role="menuitem" href="#/${id}/perfil">${ico('jovem', 19)}Meu perfil</a>
              <a role="menuitem" href="#/" class="menu__sair" data-sair>${ico('logout', 19)}Sair</a>
            </div>`;
    root.innerHTML = `
      <div class="app" data-role="${id}" style="--acc:${c.cor}">
        <aside class="side">
          <a class="brand" href="#/${id}" aria-label="PONTE">${logo()}<b>PONTE</b></a>
          ${nivel}
          <span class="side__label">Menu</span>
          <nav class="nav" aria-label="Menu"><span class="nav__ghost"></span><span class="nav__ink"></span>${itens}</nav>
          ${dica}
          <div class="side__foot">
            ${menu('')}
            <button class="me" aria-haspopup="menu" aria-expanded="false">
              <span class="me__av" style="--p:${jovem ? estado.xp / 1000 : 1}"><span class="av">${c.pessoa.ini}</span></span>
              <span class="me__txt"><b>${c.pessoa.nome}</b><small>${c.pessoa.sub}</small></span>
              <span class="me__chev">${ico('chev', 18)}</span>
            </button>
          </div>
        </aside>
        <main class="main" id="main">
          <div class="top-me">
            <button class="me me--mini" aria-haspopup="menu" aria-expanded="false" aria-label="Abrir menu do perfil"><span class="av">${c.pessoa.ini}</span></button>
            ${menu('menu--top')}
          </div>
          <div class="page" id="page"></div>
        </main>
        <nav class="tabs" aria-label="Menu"><span class="tabs__ink"></span>${abas}</nav>
      </div>`;
    areaAtual = id;
    document.body.dataset.role = id;
    $$('.me').forEach((b) => ligarMenu(b, b.parentElement.querySelector('.menu')));
    $$('[data-sair]').forEach((a) => a.addEventListener('click', () => avisar(`Até logo, ${c.pessoa.nome.split(' ')[0]}!`, 'logout')));

    // um destaque claro segue o mouse pelo menu
    const nav = $('.nav'), ghost = $('.nav__ghost');
    $$('.nav__item').forEach((a) => a.addEventListener('mouseenter', () => {
      ghost.style.transform = `translateY(${a.offsetTop}px)`;
      ghost.style.opacity = a.hasAttribute('aria-current') ? 0 : 1;
    }));
    nav.addEventListener('mouseleave', () => { ghost.style.opacity = 0; });
  }

  // menu do perfil: abre no clique, fecha fora dele, no Esc ou ao escolher
  function ligarMenu(btn, menu) {
    const fechar = () => { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const abrir = menu.hidden;
      $$('.menu').forEach((m) => { m.hidden = true; });
      $$('.me').forEach((b) => b.setAttribute('aria-expanded', 'false'));
      if (abrir) { menu.hidden = false; btn.setAttribute('aria-expanded', 'true'); menu.querySelector('a').focus({ preventScroll: true }); }
    });
    menu.addEventListener('click', (ev) => { if (ev.target.closest('a')) fechar(); });
    document.addEventListener('click', (ev) => { if (!menu.hidden && !menu.contains(ev.target)) fechar(); });
    document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && !menu.hidden) { fechar(); btn.focus(); } });
  }

  function marcarMenu(rota) {
    $$('.nav__item, .tabs a').forEach((a) => {
      if (a.dataset.rota === rota) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    const ativo = $('.nav__item[aria-current]'), ink = $('.nav__ink');
    if (ink) { ink.style.opacity = ativo ? 1 : 0; if (ativo) ink.style.transform = `translateY(${ativo.offsetTop}px)`; }
    const aba = $('.tabs a[aria-current]'), tink = $('.tabs__ink');
    if (tink) { tink.style.opacity = aba ? 1 : 0; if (aba) { tink.style.width = aba.offsetWidth + 'px'; tink.style.transform = `translateX(${aba.offsetLeft}px)`; } }
  }

  /* ---------------------------------------------------------
     Jovem · Início
     --------------------------------------------------------- */
  const CIRC = 2 * Math.PI * 56;

  function saudacao() {
    const h = new Date().getHours();
    const s = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
    const d = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
    return `${s} · ${d}`;
  }

  function cartaoDesafio(d, i) {
    const st = statusDe(d.id);
    const acao = st === 'enviado' ? (estado.aprovados.has(d.id) ? `<span class="chip chip--org">${ico('check', 13)}Aprovada</span>` : '<span class="chip chip--ate">Em análise</span>')
      : `<button class="btn btn--sm btn--main ${st === 'aceito' ? 'is-done' : ''}" data-aceitar="${d.id}" ${st === 'aceito' ? 'disabled' : ''}>${st === 'aceito' ? ico('check', 16) + 'Aceito' : 'Aceitar'}</button>`;
    return `
      <article class="ch ch--${d.cat}" data-cat="${d.cat}" style="--i:${i}">
        <a class="ch__link" href="#/jovem/desafios/${d.id}" aria-label="Ver o desafio ${d.titulo}"></a>
        <div class="ch__band"><span class="ch__ico">${ico(ICONE_CAT[d.cat], 76)}</span><span class="ch__co"><span>${d.ini}</span>${d.emp}</span><span class="ch__xp">+${d.xp} XP</span></div>
        <div class="ch__body">
          <span class="chip chip--${d.cat}" style="align-self:flex-start">${d.catNome}</span>
          <h3>${d.titulo}</h3>
          <div class="ch__foot">
            <span class="ch__meta">${ico('clock', 16)}${d.dias} dias<span class="ch__dif" title="${d.nivel}" aria-label="Dificuldade: ${d.nivel}">${[1, 2, 3].map((k) => `<i class="${k <= nivelIco[d.nivel] ? 'on' : ''}"></i>`).join('')}</span></span>
            ${acao}
          </div>
        </div>
      </article>`;
  }

  const ICONE_CAT = { org: 'briefcase', com: 'chat', tec: 'bolt', cri: 'sparkle', ate: 'star' };
  const ETAPAS = ['Entender o pedido', 'Fazer a entrega', 'Receber o retorno'];
  function blocoAndamento() {
    const e = estado.etapa;
    const passos = ETAPAS.map((n, i) => `<span class="step ${i < e ? 'done' : i === e ? 'now' : ''}">${n}</span>`).join('');
    const acao = e === 1 ? '<button class="btn btn--main" id="avancar">' + ico('send', 18) + 'Enviar entrega</button>'
      : e === 2 ? '<button class="btn btn--main" id="avancar">' + ico('sparkle', 18) + 'Ver retorno da empresa</button>'
        : '<button class="btn btn--ghost" disabled>' + ico('check', 18) + 'Desafio concluído</button>';
    const dica = e === 1 ? 'Falta enviar as fotos da vitrine arrumada. Vale <b>+60 XP</b>.'
      : e === 2 ? 'A padaria já respondeu. Abra o retorno para ganhar <b>+90 XP</b>.'
        : 'Mandou bem! O selo já está no teu Ponte Pass.';
    return `<div class="card prog reveal" style="--i:5" id="prog">
      <span class="chip chip--cri">Em andamento</span>
      <h3>Arrumar a vitrine de Natal da Padaria Pão de Mel</h3>
      <p>${dica}</p>
      <div class="steps">${passos}</div>
      <div style="margin-top:16px">${acao}</div>
    </div>`;
  }

  function blocoHabilidades() {
    return `<div class="card reveal" style="--i:6">
      <div class="sec" style="margin:0 0 16px"><h2>Tuas habilidades</h2><a href="#/jovem/passe">Ponte Pass</a></div>
      <div class="skills" id="skills">${estado.habilidades.map((h) => `
        <div class="sk" style="--c:${h.cor}"><div class="sk__top"><span>${h.nome}</span><span>${h.v}%</span></div><div class="sk__bar"><i data-v="${h.v}"></i></div></div>`).join('')}
      </div></div>`;
  }

  // semana de sequência: os 6 dias anteriores feitos, hoje esperando
  function semana() {
    const letras = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'], hoje = new Date().getDay();
    return Array.from({ length: 7 }, (_, i) => {
      const dia = (hoje - 6 + i + 7) % 7, eHoje = i === 6;
      return `<span class="week__d ${eHoje ? 'hoje' : 'ok'}" style="--i:${i}"><i>${eHoje ? ico('bolt', 15) : ico('flame', 15)}</i>${eHoje ? 'hoje' : letras[dia]}</span>`;
    }).join('');
  }

  const SELOS = [
    { nome: 'Primeiro desafio', ico: 'target', cor: COR.laranja, ok: true },
    { nome: 'Organizadora', ico: 'check', cor: COR.verde, ok: true },
    { nome: 'Boa de papo', ico: 'chat', cor: COR.azul, ok: true },
    { nome: '6 dias seguidos', ico: 'flame', cor: COR.rosa, ok: true },
    { nome: 'Nível 5', ico: 'bolt', cor: '#E0A200', id: 'nivel5' },
    { nome: '10 desafios', ico: 'medal', cor: COR.choco, p: .4, txt: '4 de 10' },
  ];
  function selo(s) {
    const p = s.id === 'nivel5' ? (estado.nivel >= 5 ? 1 : estado.xp / 1000) : s.ok ? 1 : s.p;
    const ok = p >= 1;
    const sub = ok ? 'Conquistado' : s.txt || `${Math.round(p * 100)}%`;
    return `<div class="selo ${ok ? '' : 'off'}" ${s.id ? `id="${s.id}"` : ''} style="--c:${s.cor};--p:${p}">
      <span class="selo__m">${ico(s.ico, 30)}</span><b>${s.nome}</b><small>${sub}</small></div>`;
  }

  const FILTROS = [['todos', 'Todos'], ['org', 'Organização'], ['com', 'Comunicação'], ['tec', 'Tecnologia'], ['cri', 'Criatividade'], ['ate', 'Atendimento']];

  function inicioJovem(page) {
    const pct = estado.xp / 1000;
    page.innerHTML = `
      <header class="top reveal">
        <div>
          <small>${saudacao()}</small>
          <h1>E aí, ${estado.perfil.nome.split(' ')[0]}!</h1>
          <p>Faltam <b id="falta">${1000 - estado.xp} XP</b> pro próximo nível. Bora fechar hoje?</p>
        </div>
        <div class="top__acts">
          <div class="week" aria-label="6 dias seguidos. Faça um desafio hoje para manter a sequência.">
            <div class="week__k"><b>6 dias</b><small>de sequência</small></div>
            <div class="week__days">${semana()}</div>
          </div>
          <button class="icbtn" aria-label="Notificações, 2 novas">${ico('bell', 21)}<span class="dot"></span></button>
        </div>
      </header>

      <div class="grid-hero">
        <section class="lvl reveal" style="--i:1" id="lvl">
          <div class="lvl__crab">${logo()}</div>
          <div class="lvl__ring" id="ring">
            <svg viewBox="0 0 132 132"><circle class="bg" cx="66" cy="66" r="56" fill="none" stroke-width="12"/>
              <circle class="fg" cx="66" cy="66" r="56" fill="none" stroke-width="12" stroke-linecap="round" stroke-dasharray="${CIRC}" stroke-dashoffset="${CIRC}"/></svg>
            <div class="lvl__num"><div><b id="nivel">${estado.nivel}</b><small>nível</small></div></div>
          </div>
          <div class="lvl__body">
            <span class="lvl__k">Teu nível</span>
            <h2 id="titulo">${estado.titulos[estado.nivel]}</h2>
            <div class="bar"><i id="barra"></i></div>
            <div class="lvl__xp"><span><b id="xp">${estado.xp}</b> / 1000 XP</span><span id="proximo">próximo: ${estado.titulos[estado.nivel + 1]}</span></div>
            <div class="lvl__meta">
              <span class="pill">${ico('flame', 18)}6 dias seguidos</span>
              <span class="pill pill--y">${ico('star', 18)}<span id="qtdSelos">4</span> selos</span>
            </div>
          </div>
        </section>

        <section class="mg reveal" style="--i:2">
          <div class="mg__head"><span class="mg__av">${logo()}</span><div><b>Manguelito</b><small>Online agora</small></div></div>
          <div class="mg__log" id="log"></div>
          <div class="mg__quick" id="quick">${Object.keys(MANGUELITO).map((q) => `<button class="qr">${q}</button>`).join('')}</div>
        </section>
      </div>

      <div class="sec reveal" style="--i:3"><h2>Desafios pra ti</h2><a href="#/jovem/desafios">Ver todos</a></div>
      <div class="filters reveal" style="--i:3" role="group" aria-label="Filtrar desafios">
        <span class="filters__ink"></span>
        ${FILTROS.map(([k, n], i) => `<button class="fchip" data-f="${k}" aria-pressed="${i === 0}">${n}</button>`).join('')}
      </div>
      <div class="rail" id="rail">${DESAFIOS.map(cartaoDesafio).join('')}</div>

      <div class="grid-low rv">${blocoAndamento()}${blocoHabilidades()}</div>

      <div class="sec rv"><h2>Teus selos</h2><a href="#/jovem/passe">Ver no Ponte Pass</a></div>
      <div class="card selos rv">${SELOS.map(selo).join('')}</div>`;

    // barras e anel enchem depois de entrar
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!$('#lvl')) return; // a pessoa já saiu da página
      desenharNivel(pct);
      $$('#skills i').forEach((i) => { i.style.width = i.dataset.v + '%'; });
    }));

    iniciarManguelito();
    arrastarCarrossel($('#rail'));
    ligarFiltros();
    revelarAoRolar();

    $('#rail').addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-aceitar]');
      if (b) aceitar(+b.dataset.aceitar, b);
    });

    ligarAndamento();
  }

  // o cartão de nível inclina e brilha seguindo o mouse
  function inclinar(el) {
    if (calmo || !el || !window.matchMedia('(hover: hover)').matches) return;
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.transform = `perspective(900px) rotateX(${(.5 - y) * 7}deg) rotateY(${(x - .5) * 9}deg)`;
      el.style.setProperty('--mx', x * 100 + '%');
      el.style.setProperty('--my', y * 100 + '%');
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  }

  // filtros dos desafios: o marcador desliza e os cards saem e entram
  function ligarFiltros() {
    const box = $('.filters'), ink = $('.filters__ink');
    const mover = (b) => { ink.style.width = b.offsetWidth + 'px'; ink.style.transform = `translate(${b.offsetLeft}px, ${b.offsetTop}px)`; };
    requestAnimationFrame(() => mover($('.fchip[aria-pressed="true"]')));
    box.addEventListener('click', (ev) => {
      const b = ev.target.closest('.fchip');
      if (!b || b.getAttribute('aria-pressed') === 'true') return;
      $$('.fchip').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      mover(b);
      const f = b.dataset.f;
      let n = 0;
      $$('#rail .ch').forEach((card) => {
        const mostra = f === 'todos' || card.dataset.cat === f;
        if (mostra) {
          const estava = !card.hidden;
          card.hidden = false;
          if (!calmo) card.animate([{ opacity: estava ? .4 : 0, transform: 'translateY(18px) scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 450, delay: n++ * 60, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'backwards' });
        } else card.hidden = true;
      });
      $('#rail').scrollTo({ left: 0, behavior: calmo ? 'auto' : 'smooth' });
    });
    window.addEventListener('resize', () => { const b = $('.fchip[aria-pressed="true"]'); if (b) mover(b); });
  }

  // blocos de baixo aparecem quando chegam na tela
  function revelarAoRolar() {
    const els = $$('.rv');
    if (!('IntersectionObserver' in window)) { els.forEach((e) => e.classList.add('in')); return; }
    const io = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      io.unobserve(en.target);
      if (en.target.classList.contains('selos')) $$('.selo', en.target).forEach((s, i) => s.style.setProperty('--d', i * 70 + 'ms'));
    }), { threshold: .15 });
    els.forEach((e) => io.observe(e));
  }

  function desenharNivel(pct) {
    const fg = $('#ring .fg'), barra = $('#barra');
    if (fg) fg.style.strokeDashoffset = CIRC * (1 - pct);
    if (barra) barra.style.width = pct * 100 + '%';
    // a sidebar e o selo de nível acompanham
    const anel = $('#sideRing'), sxp = $('#sideXp'), av = $('.side .me__av');
    if (anel) anel.style.strokeDashoffset = ANEL_P * (1 - pct);
    if (sxp) sxp.textContent = estado.xp;
    if (av) av.style.setProperty('--p', pct);
    const s5 = $('#nivel5');
    if (s5 && s5.classList.contains('off')) { s5.style.setProperty('--p', pct); $('small', s5).textContent = `${Math.round(pct * 100)}%`; }
  }

  function alvoXP() {
    const vis = (el) => el && el.offsetParent !== null;
    return [$('#ring'), $('.side__ring')].find(vis) || null;
  }

  function ganharXP(qtd, origem) {
    const partes = 8;
    const fatias = Array.from({ length: partes }, (_, i) => Math.floor(qtd / partes) + (i < qtd % partes ? 1 : 0));
    const credita = (i) => {
      const antes = estado.xp;
      estado.xp += fatias[i];
      const subiu = estado.xp >= 1000;
      if (subiu) { estado.xp -= 1000; estado.nivel += 1; }
      const xpEl = $('#xp');
      if (xpEl) contar(xpEl, subiu ? 0 : antes, estado.xp, 300);
      if ($('#falta')) $('#falta').textContent = `${1000 - estado.xp} XP`;
      desenharNivel(estado.xp / 1000);
      const lvl = $('#lvl');
      if (lvl) { lvl.classList.remove('pop'); void lvl.offsetWidth; lvl.classList.add('pop'); }
      const anel = $('.side__ring');
      if (anel && !calmo) anel.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 300 });
      if (subiu) subirNivel();
    };
    const alvo = alvoXP();
    if (!alvo || !origem) { fatias.forEach((_, i) => credita(i)); return; }
    moedas(origem, alvo, partes, credita);
  }

  function subirNivel() {
    const t = (sel, v) => { const el = $(sel); if (el) el.textContent = v; };
    t('#nivel', estado.nivel);
    t('#titulo', estado.titulos[estado.nivel]);
    t('#proximo', `próximo: ${estado.titulos[estado.nivel + 1]}`);
    t('#sideNivel', estado.nivel);
    t('#sideTitulo', estado.titulos[estado.nivel]);
    CONTAS.jovem.pessoa.sub = `${estado.perfil.bairro.split(',')[0]} · nível ${estado.nivel}`;
    $$('.me__txt small, .menu__head small').forEach((el) => { el.textContent = CONTAS.jovem.pessoa.sub; });
    const s5 = $('#nivel5');
    if (s5) {
      s5.classList.remove('off');
      s5.style.setProperty('--p', 1);
      $('small', s5).textContent = 'Conquistado';
      t('#qtdSelos', '5');
      $('.selo__m', s5).animate([{ transform: 'scale(.6) rotate(-30deg)' }, { transform: 'scale(1.2) rotate(8deg)' }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.34,1.56,.64,1)' });
    }
    const alvo = alvoXP();
    const r = alvo ? alvo.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 3, width: 0, height: 0 };
    confete(r.left + r.width / 2, r.top + r.height / 2, 90);
    if (alvo) alvo.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.25) rotate(-8deg)' }, { transform: 'scale(1)' }], { duration: 700, easing: 'cubic-bezier(.34,1.56,.64,1)' });
    avisar(`Subiu pro <b>nível ${estado.nivel}</b>! Agora tu é ${estado.titulos[estado.nivel]}.`, 'bolt');
  }

  function ligarAndamento() {
    const b = $('#avancar');
    if (!b) return;
    b.addEventListener('click', () => {
      const ganho = estado.etapa === 1 ? 60 : 90;
      b.disabled = true;
      ganharXP(ganho, b);
      avisar(estado.etapa === 1 ? 'Entrega enviada. <b>+60 XP</b> pra ti.' : 'A padaria amou! <b>+90 XP</b> e selo de Criatividade.', estado.etapa === 1 ? 'send' : 'star');
      estado.etapa += 1;
      setTimeout(() => {
        const velho = $('#prog');
        velho.outerHTML = blocoAndamento();
        $('#prog').style.animationDelay = '0s';
        ligarAndamento();
      }, 1500);
    });
  }

  /* Manguelito: conversa curta que transforma rotina em habilidade */
  function bolha(txt, quem) {
    const log = $('#log');
    if (!log) return null;
    const b = document.createElement('div');
    b.className = `bub bub--${quem}`;
    b.innerHTML = txt;
    log.appendChild(b);
    while (log.children.length > 5) log.firstElementChild.remove();
    return b;
  }

  async function digitando(ms) {
    const log = $('#log');
    if (!log) return;
    const t = document.createElement('div');
    t.className = 'bub bub--mg typing';
    t.innerHTML = '<i></i><i></i><i></i>';
    log.appendChild(t);
    await espera(calmo ? 0 : ms);
    t.remove();
  }

  async function iniciarManguelito() {
    await espera(900);
    await digitando(900);
    bolha('Oi, Ana! Me conta uma coisa que tu faz no dia a dia.', 'mg');
    $('#quick').addEventListener('click', async (ev) => {
      const q = ev.target.closest('.qr');
      if (!q) return;
      const r = MANGUELITO[q.textContent];
      q.remove();
      $$('#quick .qr').forEach((x) => { x.disabled = true; });
      bolha(q.textContent, 'eu');
      await digitando(1100);
      bolha(r.txt, 'mg');
      await espera(400);
      const log = $('#log');
      if (!log) return;
      const f = document.createElement('div');
      f.className = 'found';
      f.innerHTML = `<i>${ico('star', 16)}</i>Nova habilidade: ${r.nova}`;
      log.appendChild(f);
      while (log.children.length > 5) log.firstElementChild.remove();
      novaHabilidade(r.nova, r.cor);
      $$('#quick .qr').forEach((x) => { x.disabled = false; });
      if (!$('#quick .qr')) $('#quick').innerHTML = '<a class="qr" href="#/jovem/manguelito" style="display:inline-flex;align-items:center;text-decoration:none">Continuar no chat</a>';
    });
  }

  function novaHabilidade(nome, cor) {
    if (estado.habilidades.some((h) => h.nome === nome)) return false;
    const h = { nome, v: 25, cor };
    estado.habilidades.push(h);
    const desc = $('#desc');
    if (desc) desc.insertAdjacentHTML('beforeend', itemDescoberta(h, true));
    const box = $('#skills');
    if (box) {
      const el = document.createElement('div');
      el.className = 'sk';
      el.style.setProperty('--c', cor);
      el.innerHTML = `<div class="sk__top"><span>${nome}</span><span>${h.v}%</span></div><div class="sk__bar"><i></i></div>`;
      box.appendChild(el);
      el.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 400, easing: 'ease-out' });
      requestAnimationFrame(() => requestAnimationFrame(() => { $('i', el).style.width = h.v + '%'; }));
    }
    avisar(`<b>${nome}</b> entrou no teu Ponte Pass.`, 'sparkle');
    return true;
  }

  // arrastar o carrossel com o mouse
  function arrastarCarrossel(el) {
    let x0 = 0, s0 = 0, ativo = false, moveu = false;
    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.target.closest('button')) return;
      ativo = true; moveu = false; x0 = e.clientX; s0 = el.scrollLeft;
    });
    window.addEventListener('pointermove', (e) => {
      if (!ativo) return;
      const dx = e.clientX - x0;
      if (Math.abs(dx) > 4) { moveu = true; el.classList.add('drag'); }
      el.scrollLeft = s0 - dx;
    });
    window.addEventListener('pointerup', () => { ativo = false; el.classList.remove('drag'); });
    el.addEventListener('click', (e) => { if (moveu) { e.stopPropagation(); e.preventDefault(); moveu = false; } }, true);
  }

  /* ---------------------------------------------------------
     Peças comuns das telas do jovem
     --------------------------------------------------------- */
  const iniciais = (nome) => { const p = nome.trim().split(/\s+/); return ((p[0] || '')[0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase(); };
  const statusDe = (id) => estado.enviados.has(id) ? 'enviado' : estado.aceitos.has(id) ? 'aceito' : 'novo';
  const desafio = (id) => DESAFIOS.find((d) => d.id === id);
  const nivelIco = { 'Fácil': 1, 'Médio': 2, 'Desafiador': 3 };

  function cabecalho(rotulo, titulo, sub, extra = '') {
    return `<header class="top reveal"><div><small>${rotulo}</small><h1>${titulo}</h1><p>${sub}</p></div>${extra ? `<div class="top__acts">${extra}</div>` : ''}</header>`;
  }

  // janela sobreposta: fecha no fundo, no Esc ou em [data-fechar]
  function abrirModal(html, rotulo) {
    const bg = document.createElement('div');
    bg.className = 'modal-bg';
    bg.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${rotulo}">${html}</div>`;
    document.body.appendChild(bg);
    document.body.style.overflow = 'hidden';
    const antes = document.activeElement;
    const fechar = () => {
      bg.classList.add('sai');
      document.removeEventListener('keydown', tecla);
      setTimeout(() => { bg.remove(); document.body.style.overflow = ''; if (antes) antes.focus({ preventScroll: true }); }, calmo ? 0 : 260);
    };
    const tecla = (e) => { if (e.key === 'Escape') fechar(); };
    document.addEventListener('keydown', tecla);
    bg.addEventListener('click', (e) => { if (e.target === bg || e.target.closest('[data-fechar]')) fechar(); });
    setTimeout(() => { const f = bg.querySelector('textarea, input, button'); if (f) f.focus(); }, 60);
    return { el: bg, fechar };
  }

  // marcador que desliza entre botões de um grupo
  function moverInk(ink, b) {
    if (!ink || !b) return;
    const primeira = !ink.style.width; // na primeira vez a tinta já nasce no lugar, sem deslizar
    if (primeira) ink.style.transition = 'none';
    ink.style.width = b.offsetWidth + 'px';
    ink.style.transform = `translate(${b.offsetLeft}px, ${b.offsetTop}px)`;
    if (primeira) { void ink.offsetWidth; ink.style.transition = ''; }
  }

  /* ---------------------------------------------------------
     Jovem · Desafios
     --------------------------------------------------------- */
  const filtroDesafios = { aba: 'pra-ti', cat: 'todos', busca: '' };

  function paginaDesafios(page) {
    const abas = [['pra-ti', 'Pra ti'], ['aceitos', 'Aceitos'], ['enviados', 'Enviados']];
    page.innerHTML = `
      ${cabecalho('Desafios', 'Bora encarar?', 'Escolha um desafio, entregue do teu jeito e ganhe XP e selos.',
        `<label class="busca">${ico('search', 20)}<input id="busca" type="search" placeholder="Buscar desafio ou empresa" aria-label="Buscar desafios" value="${filtroDesafios.busca}"></label>`)}
      <div class="seg reveal" style="--i:1" role="tablist" aria-label="Situação dos desafios">
        <span class="seg__ink"></span>
        ${abas.map(([k, n]) => `<button class="seg__b" role="tab" data-aba="${k}" aria-selected="${filtroDesafios.aba === k}">${n}<span class="seg__n" data-n="${k}"></span></button>`).join('')}
      </div>
      <div class="filters reveal" style="--i:2" role="group" aria-label="Filtrar por habilidade">
        <span class="filters__ink"></span>
        ${FILTROS.map(([k, n]) => `<button class="fchip" data-f="${k}" aria-pressed="${filtroDesafios.cat === k}">${n}</button>`).join('')}
      </div>
      <div class="grade" id="grade"></div>
      <div class="vazio" id="vazio" hidden></div>`;

    const contar = () => {
      $('[data-n="pra-ti"]').textContent = DESAFIOS.filter((d) => statusDe(d.id) === 'novo').length;
      $('[data-n="aceitos"]').textContent = DESAFIOS.filter((d) => statusDe(d.id) === 'aceito').length;
      $('[data-n="enviados"]').textContent = DESAFIOS.filter((d) => statusDe(d.id) === 'enviado').length;
    };
    const desenhar = () => {
      const q = filtroDesafios.busca.trim().toLowerCase();
      const quer = { 'pra-ti': 'novo', aceitos: 'aceito', enviados: 'enviado' }[filtroDesafios.aba];
      const lista = DESAFIOS.filter((d) => statusDe(d.id) === quer
        && (filtroDesafios.cat === 'todos' || d.cat === filtroDesafios.cat)
        && (!q || `${d.titulo} ${d.emp} ${d.catNome}`.toLowerCase().includes(q)));
      $('#grade').innerHTML = lista.map(cartaoDesafio).join('');
      const vazio = $('#vazio');
      vazio.hidden = lista.length > 0;
      if (!lista.length) {
        const msg = q ? [`Nada com “${filtroDesafios.busca}”.`, 'Tente outra palavra ou limpe a busca.', '<button class="btn btn--dark" data-limpar>Limpar busca</button>']
          : filtroDesafios.aba === 'aceitos' ? ['Tu ainda não aceitou nenhum desafio.', 'Escolha um em “Pra ti” e ele aparece aqui.', '<button class="btn btn--main" data-ir="pra-ti">Ver desafios pra ti</button>']
            : filtroDesafios.aba === 'enviados' ? ['Nenhuma solução enviada ainda.', 'Quando tu entregar um desafio, acompanha a análise por aqui.', '<button class="btn btn--main" data-ir="aceitos">Ver meus aceitos</button>']
              : ['Tu aceitou tudo dessa categoria!', 'Troque o filtro ou volte amanhã: sempre chega desafio novo.', ''];
        vazio.innerHTML = `<div class="vazio__crab">${logo()}</div><h3>${msg[0]}</h3><p>${msg[1]}</p>${msg[2]}`;
      }
      contar();
    };
    desenhar();

    const seg = $('.seg'), segInk = $('.seg__ink');
    requestAnimationFrame(() => moverInk(segInk, $('.seg__b[aria-selected="true"]')));
    seg.addEventListener('click', (e) => {
      const b = e.target.closest('.seg__b');
      if (!b) return;
      filtroDesafios.aba = b.dataset.aba;
      $$('.seg__b').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
      moverInk(segInk, b);
      desenhar();
    });
    const fInk = $('.filters__ink');
    requestAnimationFrame(() => moverInk(fInk, $('.fchip[aria-pressed="true"]')));
    $('.filters').addEventListener('click', (e) => {
      const b = e.target.closest('.fchip');
      if (!b) return;
      filtroDesafios.cat = b.dataset.f;
      $$('.fchip').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      moverInk(fInk, b);
      desenhar();
    });
    let t;
    $('#busca').addEventListener('input', (e) => { clearTimeout(t); t = setTimeout(() => { filtroDesafios.busca = e.target.value; desenhar(); }, 160); });
    $('#vazio').addEventListener('click', (e) => {
      if (e.target.closest('[data-limpar]')) { filtroDesafios.busca = ''; $('#busca').value = ''; desenhar(); }
      const ir = e.target.closest('[data-ir]');
      if (ir) $(`.seg__b[data-aba="${ir.dataset.ir}"]`).click();
    });
    $('#grade').addEventListener('click', (e) => {
      const b = e.target.closest('[data-aceitar]');
      if (!b) return;
      aceitar(+b.dataset.aceitar, b);
      setTimeout(desenhar, calmo ? 0 : 700);
    });
  }

  function aceitar(id, botao) {
    const d = desafio(id);
    estado.aceitos.add(id);
    if (botao) {
      botao.classList.add('is-done');
      botao.disabled = true;
      botao.innerHTML = ico('check', 16) + 'Aceito';
      botao.animate([{ transform: 'scale(.85)' }, { transform: 'scale(1.12)' }, { transform: 'scale(1)' }], { duration: 450, easing: 'cubic-bezier(.34,1.56,.64,1)' });
      const r = botao.getBoundingClientRect();
      confete(r.left + r.width / 2, r.top, 26);
    }
    avisar(`Desafio aceito. Tu tem <b>${d.dias} dias</b> pra entregar.`, 'target');
  }

  /* ---------------------------------------------------------
     Jovem · Página de um desafio
     --------------------------------------------------------- */
  const feitos = {}; // tarefas marcadas por desafio

  function paginaDesafio(page, id) {
    const d = desafio(id);
    if (!d) { location.hash = '#/jovem/desafios'; return; }
    feitos[id] = feitos[id] || new Set();
    page.innerHTML = `
      <a class="voltar reveal" href="#/jovem/desafios">${ico('back', 18)}Desafios</a>
      <section class="ch--${d.cat} dt reveal" style="--i:1">
        <div class="ch__band dt__band">
          <span class="ch__ico">${ico(ICONE_CAT[d.cat], 190)}</span>
          <div class="dt__emp"><span>${d.ini}</span>${d.emp}</div>
          <h1>${d.titulo}</h1>
          <div class="dt__meta">
            <span>${ico('bolt', 17)}+${d.xp} XP</span>
            <span>${ico('clock', 17)}${d.dias} dias</span>
            <span>${ico('gauge', 17)}${d.nivel}</span>
            <span>${ico('pin', 17)}${d.modo}</span>
          </div>
        </div>
      </section>
      <div class="dt__grid">
        <div class="dt__main">
          <section class="card reveal" style="--i:2">
            <h2 class="h2">O que a empresa precisa</h2>
            <p class="dt__txt">${d.resumo}</p>
          </section>
          <section class="card reveal" style="--i:3">
            <div class="dt__row"><h2 class="h2">Como fazer</h2><span class="dt__cont" id="cont"></span></div>
            <div class="dt__prog"><i id="tprog"></i></div>
            <ul class="tarefas" id="tarefas">${d.tarefas.map((t, i) => `
              <li><button class="tarefa" data-t="${i}" aria-pressed="${feitos[id].has(i)}"><span class="tarefa__box">${ico('check', 16)}</span><span>${t}</span></button></li>`).join('')}
            </ul>
            <p class="dt__nota">${ico('file', 17)}<span><b>O que entregar:</b> ${d.entrega}</span></p>
          </section>
        </div>
        <aside class="dt__side">
          <section class="acao reveal" style="--i:2" id="acao"></section>
          <section class="card emp reveal" style="--i:3">
            <span class="emp__av ch--${d.cat}">${d.ini}</span>
            <div><b>${d.emp}</b><small>${ico('star', 14)} 4,9 · ${12 + id * 3} desafios no PONTE</small></div>
          </section>
          <a class="mgcta reveal" style="--i:4" href="#/jovem/manguelito">${logo()}<span><b>Ficou com dúvida?</b>O Manguelito te ajuda a começar.</span>${ico('arrow', 18)}</a>
        </aside>
      </div>`;

    const atualizarTarefas = () => {
      const n = feitos[id].size, tot = d.tarefas.length;
      if (!$('#cont')) return; // a pessoa já saiu da página
      $('#cont').textContent = `${n} de ${tot}`;
      $('#tprog').style.width = (n / tot) * 100 + '%';
    };
    requestAnimationFrame(() => requestAnimationFrame(atualizarTarefas));
    $('#tarefas').addEventListener('click', (e) => {
      const b = e.target.closest('.tarefa');
      if (!b) return;
      const i = +b.dataset.t, on = !feitos[id].has(i);
      if (on) feitos[id].add(i); else feitos[id].delete(i);
      b.setAttribute('aria-pressed', String(on));
      if (on && !calmo) $('.tarefa__box', b).animate([{ transform: 'scale(.6) rotate(-20deg)' }, { transform: 'scale(1.2)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.34,1.56,.64,1)' });
      atualizarTarefas();
      if (on && feitos[id].size === d.tarefas.length) avisar('Tudo marcado! Agora é só enviar a solução.', 'sparkle');
    });
    desenharAcao(d);
  }

  function desenharAcao(d) {
    const box = $('#acao');
    if (!box) return;
    const st = statusDe(d.id);
    const ganhos = `<ul class="acao__ganhos">
        <li>${ico('bolt', 18)}<span><b>+${d.xp} XP</b> quando a empresa aprovar</span></li>
        <li>${ico('medal', 18)}<span>Selo de <b>${d.catNome}</b></span></li>
        <li>${ico('pass', 18)}<span>Entra no teu <b>Ponte Pass</b></span></li>
      </ul>`;
    if (st === 'novo') {
      box.innerHTML = `<span class="acao__k">Tu ganha</span><div class="acao__xp">+<b id="axp">0</b><small>XP</small></div>${ganhos}
        <button class="btn btn--main acao__btn" id="aceitar">${ico('target', 18)}Aceitar desafio</button>
        <p class="acao__obs">Depois de aceitar, tu tem ${d.dias} dias pra entregar.</p>`;
      contar($('#axp'), 0, d.xp, 900);
      $('#aceitar').addEventListener('click', (e) => { aceitar(d.id, e.currentTarget); setTimeout(() => desenharAcao(d), calmo ? 0 : 650); });
    } else if (st === 'aceito') {
      box.innerHTML = `<span class="acao__k">Desafio aceito</span>
        <div class="prazo"><b>${d.dias}</b><span>dias pra<br>entregar</span><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="27" class="bg"/><circle cx="32" cy="32" r="27" class="fg" style="--f:${1 - 1 / d.dias}"/></svg></div>
        ${ganhos}
        <button class="btn btn--main acao__btn" id="enviar">${ico('upload', 18)}Enviar solução</button>
        <button class="acao__desistir" id="desistir">Desistir do desafio</button>`;
      $('#enviar').addEventListener('click', () => modalEnvio(d));
      $('#desistir').addEventListener('click', () => { estado.aceitos.delete(d.id); avisar('Tu desistiu do desafio. Ele voltou pra “Pra ti”.', 'close'); desenharAcao(d); });
    } else if (estado.aprovados.has(d.id)) {
      const ap = estado.aprovados.get(d.id);
      box.innerHTML = `<span class="acao__k">Aprovada pela empresa</span>
        <div class="acao__xp">+<b>${d.xp}</b><small>XP</small></div>
        ${estrelas(ap.nota, 18)}
        <blockquote class="acao__ret">“${esc(ap.retorno)}”<small>${d.emp}</small></blockquote>
        <a class="btn btn--main acao__btn" href="#/jovem/passe">${ico('pass', 18)}Ver no Ponte Pass</a>`;
      if (!ap.creditado) {
        ap.creditado = true;
        setTimeout(() => {
          const alvo = $('#acao .acao__xp');
          if (!alvo) return;
          ganharXP(d.xp, alvo);
          const r = alvo.getBoundingClientRect();
          confete(r.left + r.width / 2, r.top, 70);
          avisar(`${d.emp} aprovou tua entrega! <b>+${d.xp} XP</b>`, 'medal');
        }, calmo ? 0 : 700);
      }
    } else {
      box.innerHTML = `<span class="acao__k">Solução enviada</span>
        <ol class="linha">
          <li class="ok"><i>${ico('check', 15)}</i><span><b>Enviada</b>${estado.enviados.get(d.id).data}</span></li>
          <li class="agora"><i>${ico('clock', 15)}</i><span><b>Em análise</b>A empresa responde em até 3 dias</span></li>
          <li><i>${ico('star', 15)}</i><span><b>Retorno e XP</b>+${d.xp} XP e o selo chegam aqui</span></li>
        </ol>
        <a class="btn btn--ghost acao__btn" href="#/jovem/desafios">Ver outros desafios</a>`;
    }
  }

  function modalEnvio(d) {
    const m = abrirModal(`
      <button class="modal__x" data-fechar aria-label="Fechar">${ico('close', 20)}</button>
      <span class="modal__k ch--${d.cat}"><i></i>${d.catNome} · ${d.emp}</span>
      <h2>Enviar solução</h2>
      <p class="modal__sub">${d.titulo}</p>
      <form id="fenvio" novalidate>
        <label class="campo"><span>Conta como tu fez</span>
          <textarea id="como" rows="4" maxlength="600" placeholder="Ex.: separei os produtos por tipo, fiz etiquetas novas e listei o que estava acabando."></textarea>
          <small class="campo__info"><span class="erro" id="ecomo"></span><span id="ncomo">0/600</span></small>
        </label>
        <label class="drop" id="drop">
          <input type="file" id="arqs" multiple hidden>
          <span class="drop__ico">${ico('upload', 26)}</span>
          <b>Arraste fotos ou arquivos</b><small>ou clique para escolher · ${d.entrega.toLowerCase()}</small>
        </label>
        <div class="arqs" id="lista"></div>
        <label class="campo"><span>Link (opcional)</span>
          <span class="campo__ico">${ico('link', 18)}<input id="link" type="url" placeholder="https://"></span>
        </label>
        <label class="conf"><input type="checkbox" id="conf"><span class="conf__box">${ico('check', 14)}</span>Fui eu que fiz esse trabalho</label>
        <span class="erro" id="econf"></span>
        <div class="modal__acts"><button type="button" class="btn btn--ghost" data-fechar>Cancelar</button><button class="btn btn--main" id="mandar">${ico('send', 18)}Enviar solução</button></div>
      </form>`, 'Enviar solução');
    const el = m.el, arquivos = [];
    const como = $('#como', el);
    como.addEventListener('input', () => { $('#ncomo', el).textContent = `${como.value.length}/600`; if (como.value.trim()) $('#ecomo', el).textContent = ''; });
    const listar = () => {
      $('#lista', el).innerHTML = arquivos.map((f, i) => `<span class="arq" style="--i:${i}">${ico('file', 15)}${f}<button type="button" data-rm="${i}" aria-label="Remover ${f}">${ico('close', 14)}</button></span>`).join('');
    };
    const juntar = (files) => { [...files].forEach((f) => arquivos.push(f.name)); listar(); };
    $('#arqs', el).addEventListener('change', (e) => juntar(e.target.files));
    const drop = $('#drop', el);
    ['dragenter', 'dragover'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.add('on'); }));
    ['dragleave', 'drop'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.remove('on'); }));
    drop.addEventListener('drop', (e) => juntar(e.dataTransfer.files));
    $('#lista', el).addEventListener('click', (e) => { const b = e.target.closest('[data-rm]'); if (b) { arquivos.splice(+b.dataset.rm, 1); listar(); } });
    $('#conf', el).addEventListener('change', () => { $('#econf', el).textContent = ''; });
    $('#fenvio', el).addEventListener('submit', (e) => {
      e.preventDefault();
      let ok = true;
      if (!como.value.trim()) { $('#ecomo', el).textContent = 'Escreva como tu fez o desafio para enviar.'; ok = false; }
      if (!$('#conf', el).checked) { $('#econf', el).textContent = 'Confirme que o trabalho é teu.'; ok = false; }
      if (!ok) { $('.modal', el).animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(7px)' }, { transform: 'translateX(-3px)' }, { transform: 'none' }], { duration: 320 }); return; }
      const data = new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' }).replace('.', '');
      estado.enviados.set(d.id, { data: `Hoje, ${data}`, texto: como.value.trim(), arquivos: arquivos.length });
      const daEmpresa = MEUS.find((x) => x.ponte === d.id);
      if (daEmpresa) daEmpresa.entregas.unshift({ id: ++emp.seq, jovem: 1, quando: 'Agora há pouco', texto: como.value.trim(), arqs: [...arquivos], link: $('#link', el).value.trim(), status: 'nova' });
      m.fechar();
      setTimeout(() => {
        const alvo = $('#acao .acao__btn') || $('#acao');
        ganharXP(20, alvo);
        const r = alvo.getBoundingClientRect();
        confete(r.left + r.width / 2, r.top, 50);
        avisar('Solução enviada! <b>+20 XP</b> pela entrega. O resto chega quando a empresa aprovar.', 'send');
        desenharAcao(d);
      }, calmo ? 0 : 280);
    });
  }

  /* ---------------------------------------------------------
     Jovem · Manguelito (chat completo)
     --------------------------------------------------------- */
  const REGRAS = [
    { re: /\b(oi|ol[aá]|e a[ií]|eai|bom dia|boa tarde|boa noite|salve)\b/i, txt: 'Oi, oi! Me conta: o que tu costuma fazer durante a semana, em casa, na escola ou no bairro?' },
    { re: /cozinh|bolo|doce|comida|lanche|salgad|marmita/i, txt: 'Fazer e vender comida é <b>Empreendedorismo</b>: tu calcula custo, atende e entrega. Isso é coisa séria!', hab: ['Empreendedorismo', COR.verde], des: 1 },
    { re: /loja|vend|caixa|cliente|balc[aã]o|feira/i, txt: 'Atender cliente e cuidar do caixa é <b>Atendimento</b> na veia, e ainda pede <b>Organização</b>. Tem empresa precisando disso agora.', hab: ['Atendimento', '#E0A200'], des: 5 },
    { re: /v[ií]deo|edit|tiktok|insta|post|foto|reels|design/i, txt: 'Quem edita vídeo e cuida de rede social tem <b>Criatividade</b> e entende de público. Olha esse desafio:', hab: ['Criatividade', COR.laranja], des: 4 },
    { re: /cuid|irm[aã]|crian[cç]|av[oó]|bab[aá]/i, txt: 'Cuidar de alguém pede <b>Responsabilidade</b>, paciência e organização de rotina. Empresa valoriza muito quem é de confiança.', hab: ['Responsabilidade', COR.choco] },
    { re: /planilha|excel|computador|celular|conserto|internet|programa|site/i, txt: 'Mexer com planilha e tecnologia é ouro. Isso conta como <b>Tecnologia</b> no teu Pass. Esse desafio tem tua cara:', hab: ['Tecnologia', COR.rosa], des: 3 },
    { re: /igreja|grupo|apresent|escola|time|fal|reuni|teatro/i, txt: 'Falar em grupo e puxar a turma é <b>Comunicação</b> e liderança. Bora mostrar isso numa live?', hab: ['Comunicação', COR.azul], des: 7 },
  ];
  const SUGESTOES = ['Vendo bolo no bairro', 'Ajudo no grupo da igreja', 'Mexo com planilha', 'Edito vídeo pro TikTok', 'Cuido da minha avó'];
  const DICAS = [
    'Desafio com prazo curto costuma ter menos gente concorrendo.',
    'Foto de antes e depois deixa tua entrega muito mais forte.',
    'Responder rápido o retorno da empresa conta ponto no teu perfil.',
    'Cada habilidade nova que eu descubro já vai pro teu Ponte Pass.',
  ];

  function paginaManguelito(page) {
    page.innerHTML = `
      <div class="mgp">
        <aside class="palco reveal">
          <div class="palco__top"><b>Manguelito</b><span class="palco__on"><i></i>Online</span></div>
          <div class="palco__cena" id="mgcena">
            <span class="palco__fala" id="humor"><span class="palco__txt"></span><i class="palco__cur"></i></span>
            <div class="palco__anda">
              <div class="palco__crab"><div class="palco__pulo" id="mgpulo">${logo()}</div></div>
              <span class="palco__sombra"></span>
            </div>
            <span class="palco__bolhas" aria-hidden="true">${'<i></i>'.repeat(8)}</span>
          </div>
          <div class="palco__desc">
            <div class="palco__dh"><h2>O que já descobri</h2><small id="ndesc">${estado.habilidades.length} habilidades</small></div>
            <ul class="desc desc--escuro" id="desc">${estado.habilidades.map((h) => itemDescoberta(h)).join('')}</ul>
          </div>
          <div class="palco__dica"><span class="dica__k">${ico('bolt', 15)}Dica</span><p id="dica">${DICAS[0]}</p></div>
        </aside>
        <section class="chat reveal" style="--i:1">
          <header class="chat__head">
            <div><b>Conversa</b><small>Conta do teu jeito. Cada resposta pode virar habilidade no teu Ponte Pass.</small></div>
            <span class="chat__tag">${ico('sparkle', 16)}${achadasTxt()}</span>
          </header>
          <div class="chat__log" id="clog" aria-live="polite"></div>
          <div class="chat__sug" id="csug"></div>
          <form class="chat__form" id="cform">
            <input id="cin" autocomplete="off" maxlength="300" placeholder="Conta o que tu faz no dia a dia…" aria-label="Mensagem para o Manguelito">
            <button class="chat__send" aria-label="Enviar mensagem">${ico('send', 20)}</button>
          </form>
        </section>
      </div>`;
    humor('parado', true);
    $('#cin').addEventListener('input', (e) => { if (!$('#mgcena').classList.contains('pensando')) humor(e.target.value.trim() ? 'ouvindo' : 'parado'); });
    if (!estado.chat.length) estado.chat.push({ quem: 'mg', html: 'Oi, Ana! Eu sou o Manguelito. Me conta o que tu faz no dia a dia que eu te mostro as habilidades escondidas aí.' });
    estado.chat.forEach((m) => pintarMsg(m, false));
    rolarChat(false);
    desenharSugestoes();

    $('#cform').addEventListener('submit', (e) => {
      e.preventDefault();
      const v = $('#cin').value.trim();
      if (!v) { $('#cin').focus(); return; }
      $('#cin').value = '';
      conversar(v);
    });
    $('#csug').addEventListener('click', (e) => { const b = e.target.closest('.qr'); if (b) conversar(b.textContent); });

    let k = 0;
    const roda = setInterval(() => {
      const p = $('#dica');
      if (!p) { clearInterval(roda); return; }
      k = (k + 1) % DICAS.length;
      p.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-6px)' }], { duration: 220, fill: 'forwards' }).onfinish = () => {
        p.textContent = DICAS[k];
        p.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 300, fill: 'forwards' });
      };
    }, 7000);
  }

  const achadasTxt = () => { const n = estado.chat.filter((m) => m.quem === 'achou').length; return n ? `${n} ${n === 1 ? 'achada' : 'achadas'} nesta conversa` : 'Descobre habilidades'; };
  const HUMOR = {
    parado: 'Bora descobrir o que tu já sabe?',
    ouvindo: 'Tô ouvindo… pode contar!',
    pensando: 'Hmm, deixa eu pensar…',
    achou: 'Achei uma habilidade!',
    curioso: 'Conta mais um pouquinho!',
  };
  // o balão "digita" a fala, letra por letra
  function falar(fala, texto) {
    const alvo = $('.palco__txt', fala);
    const vez = (fala._vez || 0) + 1;
    fala._vez = vez;
    if (calmo) { alvo.textContent = texto; return; }
    fala.classList.add('digitando');
    alvo.textContent = '';
    let i = 0;
    const passo = () => {
      if (fala._vez !== vez || !fala.isConnected) return;
      alvo.textContent = texto.slice(0, ++i);
      if (i < texto.length) setTimeout(passo, texto[i - 1] === ',' ? 120 : 34);
      else setTimeout(() => { if (fala._vez === vez) fala.classList.remove('digitando'); }, 500);
    };
    passo();
  }

  function humor(tipo, sempre = false) {
    const cena = $('#mgcena'), fala = $('#humor');
    if (!cena || !fala) return;
    const mudou = !cena.classList.contains(tipo);
    cena.classList.remove('parado', 'ouvindo', 'pensando', 'achou', 'curioso');
    cena.classList.add(tipo);
    if (mudou || sempre) falar(fala, HUMOR[tipo]);
    if (tipo === 'achou' && !calmo) {
      $('#mgpulo').animate([{ transform: 'none' }, { transform: 'translateY(-46px) scale(1.08, .94) rotate(-6deg)' }, { transform: 'translateY(0) scale(1.1, .88)' }, { transform: 'none' }], { duration: 750, easing: 'cubic-bezier(.34,1.56,.64,1)' });
      const r = $('#mgpulo').getBoundingClientRect();
      confete(r.left + r.width / 2, r.top + 20, 40);
    }
  }

  function itemDescoberta(h, nova = false) {
    return `<li class="${nova ? 'nova' : ''}" style="--c:${h.cor}"><i></i><span>${h.nome}</span><em><b style="width:${h.v}%"></b></em></li>`;
  }

  function desenharSugestoes() {
    const box = $('#csug');
    if (!box) return;
    const ditas = new Set(estado.chat.filter((m) => m.quem === 'eu').map((m) => m.html));
    box.innerHTML = SUGESTOES.filter((s) => !ditas.has(s)).slice(0, 3).map((s) => `<button class="qr" type="button">${s}</button>`).join('');
  }

  function pintarMsg(m, animar = true) {
    const log = $('#clog');
    if (!log) return;
    const el = document.createElement('div');
    if (m.quem === 'desafio') {
      const d = desafio(m.id);
      el.className = `cmsg cmsg--card ch--${d.cat}`;
      el.innerHTML = `<a href="#/jovem/desafios/${d.id}"><span class="cmsg__band"></span><span class="cmsg__t"><small>${d.catNome} · ${d.emp}</small><b>${d.titulo}</b></span><span class="cmsg__xp">+${d.xp} XP</span></a>`;
    } else if (m.quem === 'achou') {
      el.className = 'found';
      el.innerHTML = `<i>${ico('star', 16)}</i>Nova habilidade: ${m.html}`;
    } else {
      el.className = `cmsg cmsg--${m.quem}`;
      el.innerHTML = m.html;
    }
    if (!animar) el.style.animation = 'none';
    log.appendChild(el);
  }

  function rolarChat(suave = true) {
    const log = $('#clog');
    if (log) log.scrollTo({ top: log.scrollHeight, behavior: suave && !calmo ? 'smooth' : 'auto' });
  }

  function guardar(m) { estado.chat.push(m); pintarMsg(m); rolarChat(); }

  async function conversar(texto) {
    const limpo = texto.replace(/[<>]/g, '');
    guardar({ quem: 'eu', html: limpo });
    desenharSugestoes();
    const form = $('#cform');
    if (form) form.classList.add('ocupado');
    humor('pensando');
    const log = $('#clog');
    const t = document.createElement('div');
    t.className = 'cmsg cmsg--mg typing';
    t.innerHTML = '<i></i><i></i><i></i>';
    if (log) { log.appendChild(t); rolarChat(); }
    await espera(calmo ? 0 : 700 + Math.min(900, limpo.length * 14));
    t.remove();
    const r = REGRAS.find((x) => x.re.test(limpo));
    if (!r) { guardar({ quem: 'mg', html: 'Massa! Me conta um pouco mais: onde tu faz isso, com quem e com que frequência?' }); humor('curioso'); }
    else {
      guardar({ quem: 'mg', html: r.txt });
      if (r.hab) {
        await espera(calmo ? 0 : 350);
        if (novaHabilidade(r.hab[0], r.hab[1], true)) {
          guardar({ quem: 'achou', html: r.hab[0] });
          humor('achou');
          const n = $('#ndesc'), tag = $('.chat__tag');
          if (n) n.textContent = `${estado.habilidades.length} habilidades`;
          if (tag) tag.innerHTML = `${ico('sparkle', 16)}${achadasTxt()}`;
        } else humor('curioso');
      }
      if (r.des) { await espera(calmo ? 0 : 300); guardar({ quem: 'desafio', id: r.des }); }
    }
    if (form) form.classList.remove('ocupado');
    if (!r) return;
    if (!r.hab) humor('curioso');
    setTimeout(() => { const c = $('#mgcena'); if (c && c.classList.contains('achou')) humor('parado'); }, 3500);
  }

  /* ---------------------------------------------------------
     Jovem · Ponte Pass
     --------------------------------------------------------- */
  // código quadrado no estilo QR, gerado a partir de um texto (enfeite do Pass)
  function codigo(semente, n = 21) {
    let h = 2166136261;
    for (const ch of semente) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
    const rnd = () => { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h / 4294967296; };
    const reservado = (x, y) => (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9) || x === 6 || y === 6;
    // os três "olhos": anel 7x7 e miolo 3x3
    const olho = (x, y) => `<path fill-rule="evenodd" d="M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5z"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
    let d = '';
    for (let i = 8; i < n - 8; i += 2) d += `M${i} 6h1v1h-1zM6 ${i}h1v1h-1z`; // linhas de tempo
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!reservado(x, y) && rnd() < .5) d += `M${x} ${y}h1v1h-1z`;
    return `<svg class="qr-svg" viewBox="-1 -1 ${n + 2} ${n + 2}" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true">${olho(0, 0)}${olho(n - 7, 0)}${olho(0, n - 7)}<path d="${d}"/></svg>`;
  }

  function radar(hs = estado.habilidades) {
    const n = hs.length, c = 150, R = 104;
    const pt = (i, r) => { const a = -Math.PI / 2 + (i / n) * Math.PI * 2; return [c + Math.cos(a) * r, c + Math.sin(a) * r]; };
    const poli = (r) => hs.map((_, i) => pt(i, r).map((v) => v.toFixed(1)).join(',')).join(' ');
    const grade = [.25, .5, .75, 1].map((k) => `<polygon points="${poli(R * k)}" class="radar__g"/>`).join('');
    const eixos = hs.map((_, i) => { const [x, y] = pt(i, R); return `<line x1="${c}" y1="${c}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="radar__g"/>`; }).join('');
    const dado = hs.map((h, i) => pt(i, R * h.v / 100).map((v) => v.toFixed(1)).join(',')).join(' ');
    const pts = hs.map((h, i) => { const [x, y] = pt(i, R * h.v / 100); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="${h.cor}" class="radar__p" style="--i:${i}"/>`; }).join('');
    const rot = hs.map((h, i) => {
      const [x, y] = pt(i, R + 22), anc = Math.abs(x - c) < 8 ? 'middle' : x > c ? 'start' : 'end';
      return `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="${anc}" class="radar__t">${h.nome}<tspan dx="5" class="radar__v">${h.v}%</tspan></text>`;
    }).join('');
    return `<svg class="radar" viewBox="-60 0 420 300" role="img" aria-label="Mapa de habilidades: ${hs.map((h) => `${h.nome} ${h.v}%`).join(', ')}">${grade}${eixos}<polygon points="${dado}" class="radar__d"/>${pts}${rot}</svg>`;
  }

  function paginaPasse(page) {
    const p = estado.perfil;
    const enviados = DESAFIOS.filter((d) => statusDe(d.id) === 'enviado');
    page.innerHTML = `
      ${cabecalho('Ponte Pass', 'Teu passaporte de habilidades', 'Tudo que tu já provou que sabe, num lugar só. Mande o link pra qualquer empresa.',
        `<button class="btn btn--main" id="copiar">${ico('link', 18)}Copiar link do Pass</button>`)}
      <div class="pass-grid">
        <div class="pass-wrap reveal" style="--i:1">
          <div class="pass" id="pass" tabindex="0" role="button" aria-pressed="false" aria-label="Ponte Pass de ${p.nome}. Clique para ver o verso.">
            <div class="pass__in">
              <div class="pass__f pass__frente">
                <div class="pass__top"><span class="pass__brand">${logo()}<b>PONTE PASS</b></span><span class="pass__uf">PE</span></div>
                <div class="pass__id">
                  <span class="pass__foto">${iniciais(p.nome)}</span>
                  <div><small>Nome</small><b class="pass__nome">${p.nome}</b><small>${p.bairro}</small></div>
                </div>
                <dl class="pass__dados">
                  <div><dt>Nível</dt><dd>${estado.nivel} · ${estado.titulos[estado.nivel]}</dd></div>
                  <div><dt>Desafios</dt><dd>${estado.concluidos.length} concluídos</dd></div>
                  <div><dt>Selos</dt><dd>${estado.nivel >= 5 ? 5 : 4}</dd></div>
                  <div><dt>Desde</dt><dd>ago. 2026</dd></div>
                </dl>
                <div class="pass__pe"><span class="pass__num">PE-0423-${p.nome.split(' ')[0].toUpperCase().slice(0, 3)}</span>${codigo(p.nome)}</div>
                <span class="pass__brilho"></span>
              </div>
              <div class="pass__f pass__verso">
                <b class="pass__vt">Habilidades comprovadas</b>
                <ul class="pass__hab">${estado.habilidades.slice(0, 5).map((h) => `<li style="--c:${h.cor}">${ico('check', 15)}${h.nome}<span>${h.v}%</span></li>`).join('')}</ul>
                <div class="pass__val"><small>Validado por</small><span>${estado.concluidos.map((c) => `<i title="${c.emp}">${c.emp.split(' ').map((x) => x[0]).slice(0, 2).join('')}</i>`).join('')}</span></div>
                <div class="pass__vcrab">${logo()}</div>
              </div>
            </div>
          </div>
          <p class="pass__dica">${ico('swap', 15)}Clique no cartão pra ver o verso</p>
        </div>
        <section class="card reveal" style="--i:2">
          <div class="dt__row"><h2 class="h2">Mapa de habilidades</h2><a class="link" href="#/jovem/manguelito">Descobrir mais</a></div>
          ${radar()}
        </section>
      </div>
      <div class="sec rv"><h2>Selos</h2></div>
      <div class="card selos rv">${SELOS.map(selo).join('')}</div>
      <div class="sec rv"><h2>Histórico de desafios</h2></div>
      <ol class="hist rv">
        ${enviados.map((d) => `<li class="hist__i hist__i--analise" style="--c:var(--amarelo)"><span class="hist__dot">${ico('clock', 15)}</span><div class="hist__card"><div class="hist__top"><b>${d.titulo}</b><span class="chip chip--ate">Em análise</span></div><small>${d.emp} · ${estado.enviados.get(d.id).data}</small></div></li>`).join('')}
        ${estado.concluidos.map((c) => `<li class="hist__i" style="--c:${({ org: COR.verde, com: COR.azul, tec: COR.rosa, cri: COR.laranja, ate: '#E0A200' })[c.cat]}"><span class="hist__dot">${ico('check', 15)}</span><div class="hist__card"><div class="hist__top"><b>${c.titulo}</b><span class="hist__xp">+${c.xp} XP</span></div><small>${c.emp} · ${c.data}</small><blockquote>“${c.retorno}”</blockquote></div></li>`).join('')}
      </ol>`;

    const pass = $('#pass');
    const virar = () => { const v = pass.classList.toggle('virado'); pass.setAttribute('aria-pressed', String(v)); };
    pass.addEventListener('click', virar);
    pass.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); virar(); } });
    $('#copiar').addEventListener('click', async (e) => {
      const url = `${location.origin}${location.pathname}#/pass/PE-0423`;
      try { await navigator.clipboard.writeText(url); } catch (_) { /* sem permissão: o aviso já mostra o link */ }
      const b = e.currentTarget;
      b.innerHTML = ico('check', 18) + 'Link copiado';
      b.classList.add('is-done');
      setTimeout(() => { b.innerHTML = ico('link', 18) + 'Copiar link do Pass'; b.classList.remove('is-done'); }, 2200);
      avisar('Link do teu Ponte Pass copiado. É só colar na conversa com a empresa.', 'link');
    });
    revelarAoRolar();
  }

  /* ---------------------------------------------------------
     Jovem · Meu perfil
     --------------------------------------------------------- */
  const INTERESSES = ['Organização', 'Comunicação', 'Tecnologia', 'Criatividade', 'Atendimento', 'Vendas', 'Cozinha', 'Música', 'Esportes'];
  const TURNOS = ['Manhã', 'Tarde', 'Noite', 'Fim de semana'];
  const AVISOS = [['novos', 'Desafios novos perto de mim', 'Um aviso quando chegar desafio no teu bairro'], ['retorno', 'Retorno das empresas', 'Quando a empresa analisar tua entrega'], ['dicas', 'Dicas do Manguelito', 'Uma dica curta por semana']];

  function paginaPerfil(page) {
    const p = estado.perfil;
    const secao = (icone, cor, titulo, sub) => `<div class="pf-sec"><span class="pf-sec__ico" style="--c:${cor}">${ico(icone, 20)}</span><div><h2 class="h2">${titulo}</h2><p>${sub}</p></div></div>`;
    page.innerHTML = `
      ${cabecalho('Meu perfil', 'Teu jeito, tuas regras', 'É assim que as empresas te conhecem. Quanto mais completo, mais desafio com a tua cara.')}
      <div class="pf">
        <aside class="pf-id reveal" style="--i:1">
          <div class="pf-id__topo"><span class="pf-id__crab">${logo()}</span></div>
          <span class="pf-id__av" style="--p:${estado.xp / 1000}"><span class="av" id="pini">${iniciais(p.nome)}</span><b>${estado.nivel}</b></span>
          <h2 class="pf-id__nome" id="pnome">${p.nome}</h2>
          <p class="pf-id__local">${ico('pin', 16)}<span id="pbairro">${p.bairro}</span></p>
          <span class="pf-id__nivel">${ico('bolt', 15)}Nível ${estado.nivel} · ${estado.titulos[estado.nivel]}</span>
          <div class="pf-id__num">
            <div><b>${estado.concluidos.length}</b><small>desafios</small></div>
            <div><b>${estado.nivel >= 5 ? 5 : 4}</b><small>selos</small></div>
            <div><b>${estado.habilidades.length}</b><small>habilidades</small></div>
          </div>
          <div class="pf-comp">
            <div class="pf-comp__top"><b>Perfil <span id="cpct">0</span>% completo</b><span id="cmsg"></span></div>
            <div class="pf-comp__bar"><i id="cbar"></i></div>
            <div class="pf-comp__falta" id="cfalta"></div>
          </div>
          <a class="btn btn--dark pf-id__pass" href="#/jovem/passe">${ico('pass', 18)}Ver meu Ponte Pass</a>
        </aside>

        <form class="pf-form" id="pform" novalidate>
          <section class="card reveal" style="--i:2">
            ${secao('jovem', COR.laranja, 'Sobre ti', 'O básico pra empresa saber quem tu é.')}
            <div class="pf-duo">
              <label class="campo"><span>Nome</span><input id="f-nome" value="${p.nome}" maxlength="60" autocomplete="name"><span class="erro" id="e-nome"></span></label>
              <label class="campo"><span>Bairro e cidade</span><span class="campo__ico">${ico('pin', 18)}<input id="f-bairro" value="${p.bairro}" maxlength="60"></span></label>
            </div>
            <label class="campo"><span>Escola ou curso</span><input id="f-escola" value="${p.escola}" maxlength="80" placeholder="Ex.: Ensino médio, 2º ano"></label>
            <label class="campo"><span>Conta um pouco de ti</span><textarea id="f-sobre" rows="3" maxlength="200" placeholder="O que tu faz no dia a dia e o que quer aprender.">${p.sobre}</textarea><span class="campo__n" id="n-sobre">${p.sobre.length}/200</span></label>
          </section>
          <section class="card reveal" style="--i:3">
            ${secao('sparkle', COR.rosa, 'O que te interessa', 'O Manguelito usa isso pra escolher teus desafios.')}
            <div class="toggles" id="f-int">${INTERESSES.map((x) => `<button type="button" class="tg" aria-pressed="${p.interesses.has(x)}">${ico('check', 14)}<span>${x}</span></button>`).join('')}</div>
          </section>
          <section class="card reveal" style="--i:4">
            ${secao('clock', COR.azul, 'Quando tu pode', 'Assim só aparece desafio que cabe na tua rotina.')}
            <div class="toggles" id="f-tur">${TURNOS.map((x) => `<button type="button" class="tg" aria-pressed="${p.turnos.has(x)}">${ico('check', 14)}<span>${x}</span></button>`).join('')}</div>
          </section>
          <section class="card reveal" style="--i:5">
            ${secao('bell', COR.verde, 'Avisos', 'Escolha o que chega no teu celular.')}
            ${AVISOS.map(([k, t, s]) => `<label class="sw"><span><b>${t}</b><small>${s}</small></span><input type="checkbox" data-av="${k}" ${p.avisos[k] ? 'checked' : ''}><i></i></label>`).join('')}
          </section>
        </form>
      </div>
      <div class="salvar" id="salvar" hidden>
        <span>${ico('edit', 18)}Tu tem alterações não salvas</span>
        <div><button type="button" class="btn btn--sm salvar__des" id="descartar">Descartar</button><button type="button" class="btn btn--main btn--sm" id="gravar">Salvar alterações</button></div>
      </div>`;

    const marcados = (sel) => $$(`${sel} .tg`).filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.textContent.trim());
    const ler = () => ({
      nome: $('#f-nome').value.trim(), bairro: $('#f-bairro').value.trim(), escola: $('#f-escola').value.trim(), sobre: $('#f-sobre').value.trim(),
      interesses: marcados('#f-int'), turnos: marcados('#f-tur'),
      avisos: Object.fromEntries($$('[data-av]').map((i) => [i.dataset.av, i.checked])),
    });
    const foto = (x) => JSON.stringify({ nome: x.nome, bairro: x.bairro, escola: x.escola, sobre: x.sobre, interesses: [...x.interesses].sort(), turnos: [...x.turnos].sort(), avisos: x.avisos });
    const inicial = foto(p);

    // o quanto o perfil está completo, atualizado enquanto a pessoa preenche
    const ITENS = [
      ['nome', 'Nome', (v) => v.nome.length > 1, '#f-nome'],
      ['bairro', 'Bairro', (v) => v.bairro.length > 2, '#f-bairro'],
      ['escola', 'Escola ou curso', (v) => v.escola.length > 2, '#f-escola'],
      ['sobre', 'Sobre ti com 40+ letras', (v) => v.sobre.length >= 40, '#f-sobre'],
      ['int', '3 interesses', (v) => v.interesses.length >= 3, '#f-int .tg'],
      ['tur', 'Um horário', (v) => v.turnos.length >= 1, '#f-tur .tg'],
    ];
    let pctAntes = -1;
    const completar = () => {
      const v = ler(), faltam = ITENS.filter((it) => !it[2](v));
      const pct = Math.round(((ITENS.length - faltam.length) / ITENS.length) * 100);
      if (pctAntes < 0) void $('#cbar').offsetWidth; // registra a largura zero para a barra crescer
      $('#cbar').style.width = pct + '%';
      $('#cbar').classList.toggle('cheio', pct === 100);
      if (pctAntes >= 0) contar($('#cpct'), pctAntes, pct, 400); else $('#cpct').textContent = pct;
      if (pctAntes >= 0 && pct === 100 && pctAntes < 100) { const r = $('#cbar').getBoundingClientRect(); confete(r.right - 10, r.top, 40); }
      pctAntes = pct;
      $('#cmsg').textContent = pct === 100 ? 'Perfeito!' : pct >= 66 ? 'Quase lá' : 'Bora completar';
      $('#cfalta').innerHTML = faltam.length ? `<small>Falta:</small>${faltam.map((it) => `<button type="button" class="pf-falta" data-ir="${it[3]}">${ico('arrow', 13)}${it[1]}</button>`).join('')}` : `<small class="ok">${ico('check', 14)}Tudo preenchido. As empresas vão te achar mais fácil.</small>`;
    };
    completar();
    $('#cfalta').addEventListener('click', (e) => {
      const b = e.target.closest('[data-ir]');
      if (!b) return;
      const alvo = $(b.dataset.ir);
      alvo.scrollIntoView({ behavior: calmo ? 'auto' : 'smooth', block: 'center' });
      setTimeout(() => { alvo.focus({ preventScroll: true }); const c = alvo.closest('.card'); if (c && !calmo) c.animate([{ boxShadow: '0 0 0 0 rgba(240,90,28,0)' }, { boxShadow: '0 0 0 6px rgba(240,90,28,.25)' }, { boxShadow: '0 0 0 0 rgba(240,90,28,0)' }], { duration: 900 }); }, calmo ? 0 : 350);
    });

    // prévia ao vivo no cartão da esquerda
    const barra = $('#salvar');
    const mudou = () => {
      const v = ler();
      $('#pnome').textContent = v.nome || 'Teu nome';
      $('#pbairro').textContent = v.bairro || 'Teu bairro';
      $('#pini').textContent = v.nome ? iniciais(v.nome) : '?';
      barra.hidden = foto(v) === inicial;
      completar();
    };
    $('#pform').addEventListener('input', mudou);
    $('#pform').addEventListener('change', mudou);
    $('#f-sobre').addEventListener('input', (e) => { $('#n-sobre').textContent = `${e.target.value.length}/200`; });
    $('#f-nome').addEventListener('input', () => { $('#e-nome').textContent = ''; });
    $$('.tg').forEach((b) => b.addEventListener('click', () => {
      b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
      if (!calmo) b.animate([{ transform: 'scale(.9)' }, { transform: 'scale(1.06)' }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.34,1.56,.64,1)' });
      mudou();
    }));
    $('#descartar').addEventListener('click', () => { paginaPerfil(page); avisar('Alterações descartadas.', 'close'); });
    $('#gravar').addEventListener('click', () => {
      const v = ler();
      if (!v.nome) { $('#e-nome').textContent = 'Escreva teu nome para salvar.'; $('#f-nome').focus(); return; }
      Object.assign(estado.perfil, { nome: v.nome, bairro: v.bairro, escola: v.escola, sobre: v.sobre, interesses: new Set(v.interesses), turnos: new Set(v.turnos), avisos: v.avisos });
      atualizarPessoa();
      avisar('Perfil salvo.', 'check');
      paginaPerfil(page);
    });
  }

  // o nome e as iniciais aparecem na sidebar, no menu e nos avatares
  function atualizarPessoa() {
    const p = estado.perfil, pessoa = CONTAS.jovem.pessoa;
    pessoa.nome = p.nome;
    pessoa.ini = iniciais(p.nome);
    pessoa.sub = `${p.bairro.split(',')[0]} · nível ${estado.nivel}`;
    $$('.me__txt b, .menu__head b').forEach((el) => { el.textContent = pessoa.nome; });
    $$('.me__txt small, .menu__head small').forEach((el) => { el.textContent = pessoa.sub; });
    $$('.me .av').forEach((el) => { el.textContent = pessoa.ini; });
  }

  /* =========================================================
     EMPRESA
     ========================================================= */
  const CATS = FILTROS.slice(1);
  const nomeCat = Object.fromEntries(CATS);
  const corCat = { org: COR.verde, com: COR.azul, tec: COR.rosa, cri: COR.laranja, ate: '#E0A200' };
  const XP_BASE = { 'Fácil': 60, 'Médio': 90, 'Desafiador': 120 };
  const calcXP = (nivel, dias) => Math.round((XP_BASE[nivel] + dias * 6) / 10) * 10;
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const primeiro = (n) => n.trim().split(/\s+/)[0];
  const sacudir = (el) => { if (!calmo && el) el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-8px)' }, { transform: 'translateX(7px)' }, { transform: 'translateX(-3px)' }, { transform: 'none' }], { duration: 320 }); };

  const JOVENS = [
    { id: 1, nome: 'Ana Souza', bairro: 'Olinda', nivel: 4, feitos: 3, match: 94, hab: [['org', 72], ['com', 54], ['tec', 38]], sobre: 'Ajudo na loja da minha tia e edito vídeo nas horas vagas.', turnos: 'Tarde e fim de semana' },
    { id: 2, nome: 'Caio Ferreira', bairro: 'Casa Amarela', nivel: 3, feitos: 2, match: 91, hab: [['cri', 66], ['com', 48], ['ate', 30]], sobre: 'Desenho desde criança e cuido do Instagram da igreja.', turnos: 'Manhã' },
    { id: 3, nome: 'Bruna Alves', bairro: 'Afogados', nivel: 5, feitos: 7, match: 88, hab: [['ate', 80], ['org', 61], ['com', 57]], sobre: 'Trabalho na banca da minha mãe na feira de Afogados aos sábados.', turnos: 'Fim de semana' },
    { id: 4, nome: 'Davi Nascimento', bairro: 'Ibura', nivel: 2, feitos: 1, match: 74, hab: [['tec', 58], ['org', 34], ['ate', 22]], sobre: 'Monto e conserto computador dos vizinhos.', turnos: 'Noite' },
    { id: 5, nome: 'Júlia Melo', bairro: 'Boa Vista', nivel: 4, feitos: 4, match: 86, hab: [['com', 70], ['cri', 52], ['tec', 26]], sobre: 'Faço parte do grêmio da escola e organizo os eventos.', turnos: 'Tarde' },
    { id: 6, nome: 'Rafael Costa', bairro: 'Casa Amarela', nivel: 3, feitos: 2, match: 90, hab: [['org', 63], ['ate', 55], ['com', 28]], sobre: 'Ajudo meu pai na mercearia e cuido do caixa.', turnos: 'Manhã e tarde' },
    { id: 7, nome: 'Lara Santos', bairro: 'Várzea', nivel: 2, feitos: 1, match: 79, hab: [['cri', 49], ['tec', 41], ['com', 25]], sobre: 'Faço arte digital no celular e vendo adesivos.', turnos: 'Noite' },
    { id: 8, nome: 'Pedro Lima', bairro: 'Jaboatão', nivel: 4, feitos: 5, match: 69, hab: [['tec', 74], ['org', 40], ['com', 33]], sobre: 'Fiz o curso de planilhas da ONG do bairro.', turnos: 'Fim de semana' },
  ];
  const jovemDe = (id) => JOVENS.find((j) => j.id === id);
  const corTxt = (cat) => (cat === 'ate' || cat === 'cri' ? 'var(--choco)' : '#fff');
  const avJ = (j, cls = '') => `<span class="av ${cls}" style="background:${corCat[j.hab[0][0]]};color:${corTxt(j.hab[0][0])}">${iniciais(j.nome)}</span>`;

  const emp = {
    perfil: {
      nome: 'Padaria Pão de Mel', ramo: 'Padaria e confeitaria', bairro: 'Casa Amarela, Recife', contato: 'Dona Lúcia', insta: '@paodemel.rec',
      sobre: 'Padaria de bairro desde 1998. Pão de queijo às 16h e bolo de rolo no fim de semana.',
      areas: new Set(['cri', 'ate', 'org']), avisos: { entrega: true, aceite: true, semana: false },
    },
    favoritos: new Set([2]),
    convidados: new Set(),
    seq: 200,
    atividade: [
      { ico: 'upload', cor: COR.laranja, txt: '<b>Caio</b> enviou os posts do Instagram', q: 'há 2 h' },
      { ico: 'upload', cor: COR.verde, txt: '<b>Ana</b> enviou as fotos da vitrine de Natal', q: 'há 3 h' },
      { ico: 'upload', cor: COR.laranja, txt: '<b>Júlia</b> enviou um carrossel para o Instagram', q: 'ontem' },
      { ico: 'target', cor: '#E0A200', txt: '<b>Rafael</b> aceitou “Atender encomendas de bolo”', q: 'ontem' },
      { ico: 'star', cor: COR.azul, txt: '<b>Lara</b> deu 5 estrelas pro teu retorno', q: 'seg' },
    ],
  };

  const MEUS = [
    { id: 101, ponte: 5, cat: 'cri', titulo: 'Criar três posts para o Instagram da padaria', status: 'ativo', dias: 4, resta: 3, xp: 110, nivel: 'Médio', modo: 'Remoto', vistos: 214, aceitos: 9,
      resumo: 'A Pão de Mel quer divulgar o pão de queijo da tarde. Crie três posts com foto e texto curto, no jeito de falar do bairro.',
      tarefas: ['Tire ou escolha fotos bonitas dos produtos', 'Escreva legendas curtas, com um convite no final', 'Use as cores da padaria: amarelo e marrom'], entrega: 'Três imagens e as legendas',
      entregas: [
        { id: 1, jovem: 2, quando: 'Hoje, 9:12', texto: 'Fiz os três posts com fotos que tirei aí mesmo, às 16h, com o pão saindo do forno. Usei amarelo e marrom e escrevi as legendas do jeito que a gente fala aqui no bairro.', arqs: ['post-1-fornada.png', 'post-2-cafe.png', 'post-3-convite.png'], link: '', status: 'nova' },
        { id: 2, jovem: 5, quando: 'Ontem, 18:40', texto: 'Montei um carrossel contando a história da padaria e dois posts de oferta. Deixei um modelo pronto pra vocês repetirem toda semana.', arqs: ['carrossel.pdf'], link: 'canva.com/design/paodemel', status: 'nova' },
        { id: 3, jovem: 7, quando: 'Seg, 14:05', texto: 'Desenhei um mascote de pão de queijo e fiz três posts com ele.', arqs: ['mascote.png', 'posts.zip'], link: '', status: 'aprovada', nota: 5, retorno: 'O mascote virou xodó da clientela. Já pedimos adesivo!' },
      ] },
    { id: 102, cat: 'org', titulo: 'Arrumar a vitrine de Natal da padaria', status: 'ativo', dias: 6, resta: 5, xp: 150, nivel: 'Médio', modo: 'Presencial · Casa Amarela', vistos: 132, aceitos: 4,
      resumo: 'O Natal está chegando e a vitrine ainda está com cara de junho. Precisamos de alguém para montar uma vitrine bonita com os panetones e o bolo de rolo.',
      tarefas: ['Faça um esboço da vitrine antes de montar', 'Monte a vitrine com os produtos de Natal', 'Tire fotos do antes e do depois'], entrega: 'Fotos do antes e do depois',
      entregas: [
        { id: 4, jovem: 1, quando: 'Hoje, 7:50', texto: 'Separei os panetones por tamanho, fiz uma escadinha com caixotes e coloquei pisca-pisca. As fotos do antes e do depois estão aí.', arqs: ['antes.jpg', 'depois.jpg'], link: '', status: 'nova' },
      ] },
    { id: 103, cat: 'ate', titulo: 'Atender encomendas de bolo pelo WhatsApp num sábado', status: 'ativo', dias: 3, resta: 2, xp: 90, nivel: 'Fácil', modo: 'Remoto', vistos: 88, aceitos: 2,
      resumo: 'Sábado é dia de encomenda de bolo e a gente não dá conta. Responda os clientes no WhatsApp da padaria e anote os pedidos numa lista.',
      tarefas: ['Responda as mensagens em até 15 minutos', 'Anote cada pedido com nome, sabor e horário', 'Mande a lista dos pedidos no fim do dia'], entrega: 'A lista de pedidos do sábado', entregas: [] },
    { id: 104, cat: 'com', titulo: 'Gravar um vídeo dos bastidores da fornada', status: 'rascunho', dias: 5, resta: 5, xp: 120, nivel: 'Médio', modo: 'Presencial · Casa Amarela', vistos: 0, aceitos: 0,
      resumo: 'Queremos mostrar como o pão é feito, às 5h da manhã. Um vídeo curto, em pé, para o Instagram.',
      tarefas: ['Grave a fornada das 5h', 'Edite um vídeo de até 60 segundos', 'Coloque legenda em tudo'], entrega: 'O vídeo editado', entregas: [] },
    { id: 105, cat: 'tec', titulo: 'Montar o cardápio digital com QR code', status: 'encerrado', dias: 7, resta: 0, xp: 150, nivel: 'Desafiador', modo: 'Remoto', vistos: 301, aceitos: 11,
      resumo: 'Os clientes pedem o cardápio pelo WhatsApp toda hora. Queremos um cardápio no celular, com preços, e um QR code no balcão.',
      tarefas: ['Liste todos os produtos com preço', 'Monte o cardápio numa página simples', 'Gere o QR code e imprima pro balcão'], entrega: 'O link do cardápio e o QR code',
      entregas: [
        { id: 5, jovem: 4, quando: '12 nov.', texto: 'Fiz o cardápio numa página gratuita, separado por pães, bolos e salgados. O QR code já está no tamanho de imprimir.', arqs: ['qrcode.png'], link: 'cardapio.paodemel.com', status: 'aprovada', nota: 5, retorno: 'Ficou facinho de usar. A fila do balcão diminuiu!' },
        { id: 6, jovem: 8, quando: '10 nov.', texto: 'Montei uma planilha com os produtos e transformei num cardápio em PDF com QR code.', arqs: ['cardapio.pdf'], link: '', status: 'aprovada', nota: 4, retorno: 'Muito bom! Só faltaram as fotos dos bolos.' },
      ] },
  ];
  const meu = (id) => MEUS.find((d) => d.id === id);
  const pendentes = () => MEUS.filter((d) => d.status !== 'rascunho').flatMap((d) => d.entregas.filter((e) => e.status === 'nova').map((e) => ({ d, e })));

  // Ana é a mesma pessoa da conta Jovem: nome, bairro e nível vêm de lá
  function sincronizar() {
    const a = JOVENS[0];
    a.nome = estado.perfil.nome;
    a.bairro = estado.perfil.bairro.split(',')[0];
    a.nivel = estado.nivel;
  }
  function atualizarBadge() {
    const n = pendentes().length;
    $$('.app[data-role="empresa"] .nav__item[data-rota="entregas"]').forEach((a) => {
      let b = $('.nav__badge', a);
      if (!n) { if (b) b.remove(); return; }
      if (!b) { b = document.createElement('span'); b.className = 'nav__badge'; a.appendChild(b); }
      b.textContent = n;
      if (!calmo) b.animate([{ transform: 'scale(1.5)' }, { transform: 'none' }], { duration: 400, easing: 'cubic-bezier(.34,1.56,.64,1)' });
    });
  }
  const secaoF = (icone, cor, titulo, sub) => `<div class="pf-sec"><span class="pf-sec__ico" style="--c:${cor}">${ico(icone, 20)}</span><div><h2 class="h2">${titulo}</h2><p>${sub}</p></div></div>`;
  const estrelas = (n, tam = 15) => `<span class="estr" role="img" aria-label="${n} de 5 estrelas">${[1, 2, 3, 4, 5].map((k) => `<i class="${k <= n ? 'on' : ''}">${ico('star', tam)}</i>`).join('')}</span>`;
  const vazioMini = (titulo, txt, extra = '') => `<div class="vazio vazio--mini"><div class="vazio__crab">${logo()}</div><h3>${titulo}</h3><p>${txt}</p>${extra}</div>`;

  /* ---------- Empresa · Painel ---------- */
  function inicioEmpresa(page) {
    sincronizar();
    const p = emp.perfil, pend = pendentes();
    const pub = MEUS.filter((d) => d.status !== 'rascunho');
    const vistos = pub.reduce((s, d) => s + d.vistos, 0), aceitos = pub.reduce((s, d) => s + d.aceitos, 0);
    const ents = pub.flatMap((d) => d.entregas), aprov = ents.filter((e) => e.status === 'aprovada').length;
    const funil = [['Viram teus desafios', vistos], ['Aceitaram', aceitos], ['Entregaram', ents.length], ['Foram aprovadas', aprov]];
    const quem = ['', 'de quem viu', 'de quem aceitou', 'das entregas'];
    const ativos = MEUS.filter((d) => d.status === 'ativo');
    const top = [...JOVENS].sort((a, b) => b.match - a.match).slice(0, 4);
    page.innerHTML = `
      ${cabecalho(saudacao(), `Bom te ver, ${esc(p.contato)}!`,
        pend.length ? `<b>${pend.length} ${pend.length > 1 ? 'entregas esperam' : 'entrega espera'}</b> teu retorno. Quem responde em até 2 dias recebe mais entregas.` : 'Tudo respondido por aqui. Que tal publicar um desafio novo?',
        `<a class="btn btn--main" href="#/empresa/desafios/novo">${ico('sparkle', 18)}Publicar desafio</a>`)}
      <div class="ep-top">
        ${mesa(pend)}
        <section class="card funil reveal" style="--i:2">
          <div class="dt__row funil__h"><h2 class="h2">Do anúncio à entrega</h2><div class="mseg mseg--p" id="per" role="tablist" aria-label="Período"><span class="mseg__ink"></span><button class="mseg__b" role="tab" data-per="semana" aria-selected="false">Semana</button><button class="mseg__b" role="tab" data-per="mes" aria-selected="false">Mês</button><button class="mseg__b" role="tab" data-per="tudo" aria-selected="true">Tudo</button></div></div>
          <ol class="funil__l">${funil.map(([t, v], i) => {
            const w = 30 + 70 * Math.sqrt(v / Math.max(1, vistos));
            const conv = i ? Math.round((v / Math.max(1, funil[i - 1][1])) * 100) : null;
            return `<li style="--w:${w.toFixed(1)}%;--i:${i}" tabindex="0" role="link" title="${i < 2 ? 'Ver desafios' : 'Ver entregas'}"><span class="funil__bar"><b data-v="${v}">0</b></span><span class="funil__t">${t}${conv !== null ? `<em>${conv}% ${quem[i]}</em>` : ''}</span></li>`;
          }).join('')}</ol>
        </section>
      </div>
      <div class="ep-mid">
        <div class="ep-col">
        <section class="card reveal" style="--i:3">
          <div class="dt__row ep-h"><h2 class="h2">Desafios no ar</h2><a class="ep-link" href="#/empresa/desafios">Ver todos</a></div>
          <div class="dls">${ativos.map(linhaDesafio).join('') || vazioMini('Nenhum desafio no ar.', 'Publique um e ele aparece pros jovens na hora.', `<a class="btn btn--main" href="#/empresa/desafios/novo">${ico('sparkle', 18)}Publicar desafio</a>`)}</div>
        </section>
        ${blocoSemana()}
        </div>
        <section class="card reveal" style="--i:5">
          <div class="dt__row ep-h"><h2 class="h2">O que rolou</h2></div>
          <ol class="ativ">${emp.atividade.slice(0, 5).map((a, i) => `<li style="--c:${a.cor};--i:${i}"><i>${ico(a.ico, 15)}</i><span>${a.txt}<small>${a.q}</small></span></li>`).join('')}</ol>
        </section>
      </div>
      <div class="sec rv"><h2>Talentos que combinam contigo</h2><a href="#/empresa/talentos">Ver todos</a></div>
      <div class="tal-grid tal-grid--4 rv" id="tg">${top.map(cartaoTalento).join('')}</div>`;

    $$('.funil b[data-v]').forEach((b, i) => setTimeout(() => contar(b, 0, +b.dataset.v, 900), calmo ? 0 : 250 + i * 120));
    ligarPainel(funil.map((x) => x[1]));
    $$('.funil__l li').forEach((li, i) => {
      const ir = () => { if (i >= 2) { filtroEnt.aba = i === 3 ? 'aprovada' : 'nova'; location.hash = '#/empresa/entregas'; } else { filtroEmp.aba = 'ativo'; location.hash = '#/empresa/desafios'; } };
      li.addEventListener('click', ir);
      li.addEventListener('keydown', (e) => { if (e.key === 'Enter') ir(); });
    });
    ligarTalentos($('#tg'), (tipo, id) => { if (tipo === 'convite') { const c = $(`.tal[data-j="${id}"]`); if (c) c.outerHTML = cartaoTalento(jovemDe(id), 0); } });
    revelarAoRolar();
  }

  function mesa(pend) {
    if (!pend.length) return `
      <section class="mesa mesa--ok reveal" style="--i:1">
        <div class="mesa__txt"><span class="mesa__k">${ico('check', 16)}Mesa de avaliação</span><h2>Tudo avaliado!</h2><p>Os jovens já receberam teu retorno. Publique um desafio novo para chegar mais entregas.</p>
          <a class="btn mesa__btn" href="#/empresa/desafios/novo">${ico('sparkle', 18)}Publicar desafio</a></div>
        <span class="mesa__crab">${logo()}</span>
      </section>`;
    return `
      <section class="mesa reveal" style="--i:1">
        <div class="mesa__txt">
          <span class="mesa__k">${ico('file', 16)}Mesa de avaliação</span>
          <h2><b>${pend.length}</b> ${pend.length > 1 ? 'entregas esperando' : 'entrega esperando'}</h2>
          <p>Dê teu retorno: o jovem ganha XP e um selo novo no Ponte Pass.</p>
          <a class="btn mesa__btn" href="#/empresa/entregas">Avaliar agora ${ico('arrow', 18)}</a>
        </div>
        <div class="mesa__pilha">${pend.slice(0, 3).map(({ d, e }, i) => {
          const j = jovemDe(e.jovem);
          return `<a class="folha ch--${d.cat}" style="--i:${i}" href="#/empresa/entregas" aria-label="Entrega de ${j.nome}: ${d.titulo}">
            <span class="folha__fita"></span>
            <span class="folha__quem">${avJ(j)}<span><b>${j.nome}</b><small>${e.quando}</small></span></span>
            <p>${d.titulo}</p>
            <span class="folha__arqs">${ico('file', 14)}${e.arqs.length} ${e.arqs.length === 1 ? 'arquivo' : 'arquivos'}</span>
          </a>`;
        }).reverse().join('')}</div>
        <span class="mesa__crab">${logo()}</span>
      </section>`;
  }

  function linhaDesafio(d) {
    const novas = d.entregas.filter((e) => e.status === 'nova').length;
    return `<a class="dl ch--${d.cat}" href="#/empresa/desafios/${d.id}">
      <span class="dl__s ch__band"><span class="dl__ico">${ico(ICONE_CAT[d.cat], 22)}</span></span>
      <span class="dl__t"><b>${esc(d.titulo)}</b><small>${d.aceitos} ${d.aceitos === 1 ? 'aceitou' : 'aceitaram'} · ${d.entregas.length} ${d.entregas.length === 1 ? 'entrega' : 'entregas'}</small></span>
      ${novas ? `<span class="dl__nova">${novas} ${novas > 1 ? 'novas' : 'nova'}</span>` : ''}
      <span class="dl__prazo" title="Faltam ${d.resta} dias" style="--f:${(d.resta / d.dias).toFixed(3)}"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" class="bg"/><circle cx="20" cy="20" r="16" class="fg"/></svg><b>${d.resta}d</b></span>
    </a>`;
  }

  function cartaoTalento(j, i = 0) {
    const fav = emp.favoritos.has(j.id), conv = emp.convidados.has(j.id);
    return `<article class="tal" style="--i:${i}" data-j="${j.id}">
      <div class="tal__top">
        ${avJ(j, 'tal__av')}
        <div class="tal__id"><b>${esc(j.nome)}</b><small>${ico('pin', 13)}${esc(j.bairro)} · nível ${j.nivel}</small></div>
        <button class="tal__fav" data-fav="${j.id}" aria-pressed="${fav}" aria-label="${fav ? 'Tirar dos favoritos' : 'Favoritar'}: ${esc(j.nome)}">${ico('star', 18)}</button>
      </div>
      <div class="tal__match" style="--p:${j.match / 100}"><span class="tal__ring"><b>${j.match}%</b></span><span>combina com o que<br>tu mais precisa</span></div>
      <ul class="tal__hab">${j.hab.map(([k, v]) => `<li style="--c:${corCat[k]}"><span>${nomeCat[k]}</span><em><b style="--v:${v}%"></b></em></li>`).join('')}</ul>
      <div class="tal__f">
        <button class="btn btn--sm tal__ver" data-pass="${j.id}">${ico('pass', 16)}Ver Pass</button>
        ${conv ? `<span class="tal__conv">${ico('check', 15)}Convite enviado</span>` : `<button class="btn btn--sm btn--main" data-convidar="${j.id}">${ico('send', 15)}Convidar</button>`}
      </div>
    </article>`;
  }

  function ligarTalentos(box, depois) {
    if (!box) return;
    box.addEventListener('click', (e) => {
      const f = e.target.closest('[data-fav]');
      if (f) {
        const id = +f.dataset.fav, on = !emp.favoritos.has(id), j = jovemDe(id);
        if (on) emp.favoritos.add(id); else emp.favoritos.delete(id);
        f.setAttribute('aria-pressed', String(on));
        f.setAttribute('aria-label', `${on ? 'Tirar dos favoritos' : 'Favoritar'}: ${j.nome}`);
        if (on && !calmo) {
          f.animate([{ transform: 'scale(.6) rotate(-30deg)' }, { transform: 'scale(1.3) rotate(10deg)' }, { transform: 'none' }], { duration: 500, easing: 'cubic-bezier(.34,1.56,.64,1)' });
          const r = f.getBoundingClientRect();
          confete(r.left + r.width / 2, r.top + r.height / 2, 16);
        }
        avisar(on ? `<b>${primeiro(j.nome)}</b> está nos teus favoritos.` : `${primeiro(j.nome)} saiu dos favoritos.`, 'star');
        if (depois) depois('fav', id);
        return;
      }
      const p = e.target.closest('[data-pass]');
      if (p) { modalPass(jovemDe(+p.dataset.pass), false, depois); return; }
      const c = e.target.closest('[data-convidar]');
      if (c) modalPass(jovemDe(+c.dataset.convidar), true, depois);
    });
  }

  function modalPass(j, convite, depois) {
    const hs = j.hab.map(([k, v]) => ({ nome: nomeCat[k], v, cor: corCat[k] }));
    const ativos = MEUS.filter((d) => d.status === 'ativo');
    const m = abrirModal(`
      <button class="modal__x modal__x--escuro" data-fechar aria-label="Fechar">${ico('close', 20)}</button>
      <div class="tp">
        <div class="tp__top"><span class="pass__brand">${logo()}<b>PONTE PASS</b></span></div>
        <div class="tp__id">${avJ(j, 'tp__av')}<div><small>Nome</small><b class="tp__nome">${esc(j.nome)}</b><span>${esc(j.bairro)} · nível ${j.nivel} · ${j.feitos} ${j.feitos === 1 ? 'desafio feito' : 'desafios feitos'}</span></div>
          <span class="tp__match" style="--p:${j.match / 100}"><b>${j.match}%</b><small>combina</small></span></div>
      </div>
      <div class="tp__body">
        <p class="tp__sobre">“${esc(j.sobre)}”</p>
        <div class="tp__grid">
          <div class="tp__radar">${radar(hs)}</div>
          <dl class="tp__dados">
            <div><dt>Disponível</dt><dd>${j.turnos}</dd></div>
            <div><dt>Selos</dt><dd>${Math.max(1, j.feitos - 1)}</dd></div>
            <div><dt>Nota das empresas</dt><dd>${ico('star', 15)}4,${6 + (j.id % 4)}</dd></div>
          </dl>
        </div>
        <section class="conv" id="conv">
          <h3>Convidar para um desafio</h3>
          ${ativos.length ? `
            <div class="conv__l" role="radiogroup" aria-label="Escolha o desafio">${ativos.map((d, i) => `
              <label class="conv__o ch--${d.cat}"><input type="radio" name="convd" value="${d.id}" ${i === 0 ? 'checked' : ''}><span class="conv__dot"></span><span class="conv__t">${esc(d.titulo)}</span><small>+${d.xp} XP</small></label>`).join('')}
            </div>
            <div class="modal__acts"><button type="button" class="btn btn--ghost" data-fechar>Agora não</button><button type="button" class="btn btn--main" id="mandarConv">${ico('send', 17)}Enviar convite</button></div>`
            : `<p class="conv__nada">Publique um desafio para poder convidar.</p>`}
        </section>
      </div>`, `Ponte Pass de ${j.nome}`);
    $('.modal', m.el).classList.add('modal--pass');
    if (convite) setTimeout(() => { const c = $('#conv', m.el); c.scrollIntoView({ block: 'nearest', behavior: calmo ? 'auto' : 'smooth' }); const r = $('input:checked', c); if (r) r.focus({ preventScroll: true }); }, calmo ? 0 : 450);
    const b = $('#mandarConv', m.el);
    if (b) b.addEventListener('click', () => {
      const d = meu(+$('input[name="convd"]:checked', m.el).value);
      emp.convidados.add(j.id);
      emp.atividade.unshift({ ico: 'send', cor: COR.azul, txt: `Tu convidou <b>${primeiro(j.nome)}</b> para “${esc(d.titulo)}”`, q: 'agora' });
      const r = b.getBoundingClientRect();
      confete(r.left + r.width / 2, r.top, 30);
      m.fechar();
      avisar(`Convite enviado para <b>${primeiro(j.nome)}</b>.`, 'send');
      if (depois) depois('convite', j.id);
    });
  }

  // aprovar e pedir ajuste: o mesmo fluxo na página do desafio e na caixa de entregas
  function ligarEntregas(box, redesenhar) {
    let uma = 0;
    const umaVez = (fn) => { const v = ++uma; return () => { if (v === uma) { uma++; fn(); } }; };
    const sair = (card, depois) => {
      if (calmo) { depois(); return; }
      const h = card.offsetHeight;
      card.animate([{ opacity: 1, height: h + 'px', transform: 'none' }, { opacity: 0, height: '0px', marginBottom: '-12px', transform: 'translateX(40px)' }], { duration: 450, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' }).onfinish = depois;
      setTimeout(depois, 520); // garantia caso o fim da animação não dispare
    };
    box.addEventListener('click', (ev) => {
      const ap = ev.target.closest('[data-aprovar]'), aj = ev.target.closest('[data-ajuste]'), ps = ev.target.closest('[data-pass]');
      if (ps) { modalPass(jovemDe(+ps.dataset.pass), false); return; }
      if (!ap && !aj) return;
      const eid = +(ap || aj).dataset[ap ? 'aprovar' : 'ajuste'];
      const d = MEUS.find((x) => x.entregas.some((y) => y.id === eid));
      const e = d.entregas.find((x) => x.id === eid);
      const nm = primeiro(jovemDe(e.jovem).nome);
      const vai = umaVez(redesenhar);
      if (ap) modalAprovar(d, e, () => {
        atualizarBadge();
        const card = $(`.ent[data-e="${e.id}"]`, box);
        avisar(`Entrega aprovada! <b>${nm}</b> ganhou <b>+${d.xp} XP</b> e o selo de ${nomeCat[d.cat]}.`, 'medal');
        if (!card) { vai(); return; }
        $('.ent__f', card).innerHTML = estrelas(e.nota, 17);
        card.insertAdjacentHTML('beforeend', '<span class="carimbo bate" aria-hidden="true">Aprovada</span>');
        setTimeout(() => { if (!calmo) card.animate([{ transform: 'none' }, { transform: 'translateY(3px) scale(.99)' }, { transform: 'none' }], { duration: 240 }); const r = card.getBoundingClientRect(); confete(r.left + r.width * .78, r.top + 50, 50); }, calmo ? 0 : 330);
        setTimeout(() => sair(card, vai), calmo ? 0 : 1700);
      });
      else modalAjuste(d, e, () => {
        atualizarBadge();
        avisar(`Pedido de ajuste enviado para <b>${nm}</b>.`, 'send');
        const card = $(`.ent[data-e="${e.id}"]`, box);
        if (card) sair(card, vai); else vai();
      });
    });
  }

  /* ---------- Empresa · Entregas (caixa de avaliação de todos os desafios) ---------- */
  const filtroEnt = { aba: 'nova', des: 'todos' };

  function paginaEntregas(page) {
    sincronizar();
    const abas = [['nova', 'Para avaliar'], ['ajuste', 'Em ajuste'], ['aprovada', 'Aprovadas']];
    page.innerHTML = `
      ${cabecalho('Entregas', 'Mesa de avaliação', 'Tudo o que os jovens enviaram, de todos os teus desafios. Quem responde rápido recebe mais entregas.')}
      <div class="seg reveal" style="--i:1" role="tablist" aria-label="Situação das entregas">
        <span class="seg__ink"></span>
        ${abas.map(([k, n]) => `<button class="seg__b" role="tab" data-aba="${k}" aria-selected="${filtroEnt.aba === k}">${n}<span class="seg__n" data-n="${k}"></span></button>`).join('')}
      </div>
      <div class="filters reveal" style="--i:2" role="group" aria-label="Filtrar por desafio" id="fdes"></div>
      <div class="ents ents--caixa" id="ents"></div>`;
    const todas = () => MEUS.flatMap((d) => d.entregas.map((e) => ({ d, e })));
    const desenhar = () => {
      abas.forEach(([k]) => { $(`[data-n="${k}"]`).textContent = todas().filter((x) => x.e.status === k).length || ''; });
      const comEntregas = MEUS.filter((d) => d.entregas.some((e) => e.status === filtroEnt.aba));
      if (filtroEnt.des !== 'todos' && !comEntregas.some((d) => d.id === filtroEnt.des)) filtroEnt.des = 'todos';
      $('#fdes').innerHTML = `<span class="filters__ink"></span>` + [['todos', 'Todos os desafios'], ...comEntregas.map((d) => [d.id, d.titulo])].map(([k, n]) =>
        `<button class="fchip fchip--des" data-f="${k}" aria-pressed="${filtroEnt.des === k}">${k !== 'todos' ? `<i style="background:${corCat[meu(k).cat]}"></i>` : ''}${esc(n)}</button>`).join('');
      requestAnimationFrame(() => moverInk($('#fdes .filters__ink'), $('#fdes .fchip[aria-pressed="true"]')));
      const lista = todas().filter(({ d, e }) => e.status === filtroEnt.aba && (filtroEnt.des === 'todos' || d.id === filtroEnt.des));
      const vz = {
        nova: ['Tudo avaliado!', 'Nenhuma entrega esperando. Os jovens já receberam teu retorno.', `<a class="btn btn--main" href="#/empresa/desafios/novo">${ico('sparkle', 18)}Publicar desafio</a>`],
        ajuste: ['Nenhum ajuste pendente.', 'Quando tu pedir um ajuste, a entrega espera aqui até o jovem reenviar.', ''],
        aprovada: ['Nenhuma entrega aprovada ainda.', 'As entregas que tu aprovar ficam guardadas aqui, com teu retorno.', ''],
      }[filtroEnt.aba];
      $('#ents').innerHTML = lista.length ? lista.map(({ d, e }, i) => cartaoEntrega(d, e, i, true)).join('') : vazioMini(...vz);
    };
    desenhar();
    const segInk = $('.seg__ink');
    requestAnimationFrame(() => moverInk(segInk, $('.seg__b[aria-selected="true"]')));
    $('.seg').addEventListener('click', (e) => {
      const b = e.target.closest('.seg__b');
      if (!b) return;
      filtroEnt.aba = b.dataset.aba;
      $$('.seg__b').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
      moverInk(segInk, b);
      desenhar();
    });
    $('#fdes').addEventListener('click', (e) => {
      const b = e.target.closest('.fchip');
      if (!b) return;
      filtroEnt.des = b.dataset.f === 'todos' ? 'todos' : +b.dataset.f;
      desenhar();
    });
    ligarEntregas($('#ents'), desenhar);
  }

  /* ---------- Empresa · Desafios (cards com a trilha de cada desafio) ---------- */
  function cartaoMeu(d, i) {
    const novas = d.entregas.filter((e) => e.status === 'nova').length;
    const aprov = d.entregas.filter((e) => e.status === 'aprovada').length;
    const passos = [['Viram', d.vistos], ['Aceitaram', d.aceitos], ['Entregaram', d.entregas.length], ['Aprovadas', aprov]];
    const alcance = passos.filter(([, v]) => v > 0).length;
    const quem = [...new Set(d.entregas.map((e) => e.jovem))].slice(0, 4).map(jovemDe);
    const prazo = d.status === 'ativo' ? `<div class="dc__prazo" style="--f:${(1 - d.resta / d.dias).toFixed(3)}"><span>${ico('clock', 15)}${d.resta <= 1 ? 'Termina amanhã' : `${d.resta} de ${d.dias} dias restantes`}</span><i><b></b></i></div>`
      : d.status === 'rascunho' ? `<div class="dc__prazo dc__prazo--off"><span>${ico('edit', 15)}Rascunho: ainda ninguém vê</span></div>`
        : `<div class="dc__prazo dc__prazo--off"><span>${ico('check', 15)}Encerrado com ${aprov} ${aprov === 1 ? 'aprovada' : 'aprovadas'}</span></div>`;
    return `<article class="dc ch--${d.cat}" style="--i:${i}">
      <a class="ch__link" href="#/empresa/desafios/${d.id}" aria-label="Abrir ${esc(d.titulo)}"></a>
      <div class="ch__band dc__band">
        <span class="ch__ico">${ico(ICONE_CAT[d.cat], 120)}</span>
        <div class="dc__top">${situacao(d, true)}<span class="dc__xp">+${d.xp} XP</span></div>
        <h3>${esc(d.titulo)}</h3>
        <span class="dc__meta">${nomeCat[d.cat]} · ${d.nivel} · ${esc(d.modo)}</span>
      </div>
      <div class="dc__body">
        <ol class="trilha" style="--a:${Math.max(0, alcance - 1) / 3}">${passos.map(([n, v], k) => `<li class="${v > 0 ? 'on' : ''}" style="--k:${k}"><b>${v}</b><span>${n}</span></li>`).join('')}</ol>
        ${prazo}
        <div class="dc__foot">
          <span class="dc__avs">${quem.map((j) => avJ(j)).join('')}<small>${d.entregas.length ? `${d.entregas.length} ${d.entregas.length === 1 ? 'entrega' : 'entregas'}` : 'Nenhuma entrega ainda'}</small></span>
          ${novas ? `<a class="btn btn--main btn--sm dc__cta" href="#/empresa/entregas" data-ir-entregas>${ico('check', 16)}Avaliar ${novas}</a>` : `<span class="dc__ir">Abrir ${ico('arrow', 16)}</span>`}
        </div>
      </div>
    </article>`;
  }
  const cartaoNovo = () => `<a class="dc dc--novo" href="#/empresa/desafios/novo"><span class="dc__mais">${ico('plus', 28)}</span><b>Criar um desafio</b><small>Em 3 passos, vendo como o jovem vai ver.</small></a>`;

  /* ---------- Empresa · Painel: números por período e gráfico da semana ---------- */
  const PERIODO = { semana: [.16, .2, .34, .34], mes: [.48, .55, .7, .67], tudo: [1, 1, 1, 1] };
  const SEMANA = [['S', 1], ['T', 3], ['Q', 2], ['Q', 4], ['S', 2], ['S', 5], ['D', 1]];

  function ligarPainel(numeros) {
    const lis = $$('.funil__l li');
    let atual = 'tudo';
    const aplicar = (per) => {
      const f = PERIODO[per];
      const vals = numeros.map((v, i) => Math.max(per === 'tudo' ? v : Math.min(v, 1), Math.round(v * f[i])));
      for (let i = 1; i < vals.length; i++) vals[i] = Math.min(vals[i], vals[i - 1]);
      const quem = ['', 'de quem viu', 'de quem aceitou', 'das entregas'];
      lis.forEach((li, i) => {
        const b = $('b', li), antes = +b.textContent || 0;
        contar(b, antes, vals[i], 600);
        li.style.setProperty('--w', (30 + 70 * Math.sqrt(vals[i] / Math.max(1, vals[0]))).toFixed(1) + '%');
        const em = $('em', li);
        if (em) em.textContent = `${Math.round((vals[i] / Math.max(1, vals[i - 1])) * 100)}% ${quem[i]}`;
      });
      atual = per;
    };
    const ink = $('#per .mseg__ink');
    requestAnimationFrame(() => moverInk(ink, $('#per .mseg__b[aria-selected="true"]')));
    $('#per').addEventListener('click', (e) => {
      const b = e.target.closest('.mseg__b');
      if (!b || b.dataset.per === atual) return;
      $$('#per .mseg__b').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
      moverInk(ink, b);
      aplicar(b.dataset.per);
    });
    // a semana: passar o mouse mostra o número do dia
    const sem = $('#sem'), dica = $('#semDica');
    if (!sem) return;
    const mostrar = (bar) => {
      $$('.sem__b', sem).forEach((x) => x.classList.toggle('foco', x === bar));
      dica.innerHTML = bar ? `<b>${bar.dataset.v}</b> ${+bar.dataset.v === 1 ? 'entrega' : 'entregas'} ${bar.dataset.dia}` : `<b>${SEMANA.reduce((s, x) => s + x[1], 0)}</b> entregas nos últimos 7 dias`;
    };
    sem.addEventListener('pointerover', (e) => { const b = e.target.closest('.sem__b'); if (b) mostrar(b); });
    sem.addEventListener('focusin', (e) => { const b = e.target.closest('.sem__b'); if (b) mostrar(b); });
    sem.addEventListener('pointerleave', () => mostrar(null));
    sem.addEventListener('focusout', () => mostrar(null));
    mostrar(null);
  }

  function blocoSemana() {
    const max = Math.max(...SEMANA.map((x) => x[1]));
    const nomes = ['na segunda', 'na terça', 'na quarta', 'na quinta', 'na sexta', 'no sábado', 'hoje'];
    return `<section class="card sem reveal" style="--i:4">
      <div class="dt__row ep-h"><h2 class="h2">Entregas da semana</h2><small class="funil__k" id="semDica"></small></div>
      <div class="sem__g" id="sem">${SEMANA.map(([l, v], i) => `<button type="button" class="sem__b ${i === 6 ? 'hoje' : ''}" data-v="${v}" data-dia="${nomes[i]}" style="--h:${(v / max).toFixed(3)};--i:${i}" aria-label="${v} entregas ${nomes[i]}"><i></i><span>${i === 6 ? 'Hoje' : l}</span></button>`).join('')}</div>
    </section>`;
  }

  /* ---------- Empresa · Meus desafios ---------- */
  const filtroEmp = { aba: 'ativo' };

  function paginaDesafiosEmp(page) {
    sincronizar();
    const abas = [['ativo', 'No ar'], ['rascunho', 'Rascunhos'], ['encerrado', 'Encerrados']];
    page.innerHTML = `
      ${cabecalho('Desafios', 'Teus desafios', 'Veja até onde cada desafio chegou: quem viu, quem aceitou, quem entregou.',
        `<a class="btn btn--main" href="#/empresa/desafios/novo">${ico('sparkle', 18)}Publicar desafio</a>`)}
      <div class="seg reveal" style="--i:1" role="tablist" aria-label="Situação dos desafios">
        <span class="seg__ink"></span>
        ${abas.map(([k, n]) => `<button class="seg__b" role="tab" data-aba="${k}" aria-selected="${filtroEmp.aba === k}">${n}<span class="seg__n">${MEUS.filter((d) => d.status === k).length || ''}</span></button>`).join('')}
      </div>
      <div class="mds" id="mds"></div>`;
    const desenhar = () => {
      const lista = MEUS.filter((d) => d.status === filtroEmp.aba);
      const vz = {
        ativo: ['Nenhum desafio no ar.', 'Publique um e ele aparece pros jovens na hora.', `<a class="btn btn--main" href="#/empresa/desafios/novo">${ico('sparkle', 18)}Publicar desafio</a>`],
        rascunho: ['Nenhum rascunho guardado.', 'Quando tu salvar um desafio sem publicar, ele espera aqui.', ''],
        encerrado: ['Nenhum desafio encerrado ainda.', 'Quando o prazo de um desafio acabar, ele vem pra cá com as entregas.', ''],
      }[filtroEmp.aba];
      $('#mds').innerHTML = lista.length ? lista.map(cartaoMeu).join('') + (filtroEmp.aba === 'ativo' ? cartaoNovo() : '') : vazioMini(...vz);
      $('#mds').classList.toggle('mds--vazio', !lista.length);
    };
    desenhar();
    const segInk = $('.seg__ink');
    requestAnimationFrame(() => moverInk(segInk, $('.seg__b[aria-selected="true"]')));
    $('.seg').addEventListener('click', (e) => {
      const b = e.target.closest('.seg__b');
      if (!b) return;
      filtroEmp.aba = b.dataset.aba;
      $$('.seg__b').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
      moverInk(segInk, b);
      desenhar();
    });
  }

  function situacao(d, claro) {
    const c = claro ? ' st--claro' : '';
    if (d.status === 'ativo') return `<span class="st st--ativo${c}"><i></i>No ar · ${d.resta <= 1 ? 'termina amanhã' : `faltam ${d.resta} dias`}</span>`;
    if (d.status === 'rascunho') return `<span class="st${c}">${ico('edit', 14)}Rascunho</span>`;
    return `<span class="st${c}">${ico('check', 14)}Encerrado</span>`;
  }

  /* ---------- Empresa · Página de um desafio ---------- */
  const abaEnt = {};

  function paginaDesafioEmp(page, id) {
    sincronizar();
    const d = meu(id);
    if (!d) { location.hash = '#/empresa/desafios'; return; }
    if (!abaEnt[id]) abaEnt[id] = d.entregas.some((e) => e.status === 'nova') || !d.entregas.length ? 'nova' : 'aprovada';
    page.innerHTML = `
      <a class="voltar reveal" href="#/empresa/desafios">${ico('back', 18)}Desafios</a>
      <section class="ch--${d.cat} dt reveal" style="--i:1">
        <div class="ch__band dt__band">
          <span class="ch__ico">${ico(ICONE_CAT[d.cat], 190)}</span>
          <div class="dt__st">${situacao(d, true)}</div>
          <h1>${esc(d.titulo)}</h1>
          <div class="dt__meta"><span>${ico('bolt', 17)}+${d.xp} XP</span><span>${ico('clock', 17)}${d.dias} dias</span><span>${ico('gauge', 17)}${d.nivel}</span><span>${ico('pin', 17)}${esc(d.modo)}</span></div>
        </div>
      </section>
      <div class="dt__grid">
        <div class="dt__main">
          <section class="card reveal" style="--i:2">
            <div class="ents__head"><h2 class="h2">Entregas</h2>
              <div class="mseg" role="tablist" aria-label="Situação das entregas"><span class="mseg__ink"></span>
                ${[['nova', 'Novas'], ['aprovada', 'Aprovadas'], ['ajuste', 'Ajustes']].map(([k, n]) => `<button class="mseg__b" role="tab" data-aba="${k}" aria-selected="${abaEnt[id] === k}">${n}<span data-n="${k}"></span></button>`).join('')}
              </div>
            </div>
            <div class="ents" id="ents"></div>
          </section>
        </div>
        <aside class="dt__side">
          <section class="card nums reveal" style="--i:2">
            <div><b data-v="${d.vistos}">0</b><span>viram</span></div>
            <div><b data-v="${d.aceitos}">0</b><span>${d.aceitos === 1 ? 'aceitou' : 'aceitaram'}</span></div>
            <div><b data-v="${d.entregas.length}">0</b><span>${d.entregas.length === 1 ? 'entregou' : 'entregaram'}</span></div>
          </section>
          <section class="card reveal" style="--i:3">
            <h2 class="h2">O pedido</h2>
            <p class="ped__txt">${esc(d.resumo)}</p>
            <ol class="ped__l">${d.tarefas.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>
            <p class="dt__nota">${ico('file', 17)}<span><b>Entrega:</b> ${esc(d.entrega)}</span></p>
          </section>
          <div class="dacoes reveal" style="--i:4" id="dacoes"></div>
        </aside>
      </div>`;

    $$('.nums b[data-v]').forEach((b) => contar(b, 0, +b.dataset.v, 900));
    const ink = $('.mseg__ink');
    const desenharEnts = () => {
      const aba = abaEnt[id];
      ['nova', 'aprovada', 'ajuste'].forEach((k) => { $(`[data-n="${k}"]`).textContent = d.entregas.filter((e) => e.status === k).length || ''; });
      const lista = d.entregas.filter((e) => e.status === aba);
      const vz = {
        nova: d.status === 'rascunho' ? ['Ainda é rascunho.', 'Publique o desafio para começar a receber entregas.'] : ['Nenhuma entrega nova.', 'Quando um jovem enviar, ela aparece aqui e tu recebe um aviso.'],
        aprovada: ['Nenhuma entrega aprovada.', 'As entregas que tu aprovar ficam guardadas aqui, com teu retorno.'],
        ajuste: ['Nenhum ajuste pedido.', 'Se uma entrega precisar de melhora, peça um ajuste e ela vem pra cá.'],
      }[aba];
      $('#ents').innerHTML = lista.length ? lista.map((e, i) => cartaoEntrega(d, e, i)).join('') : vazioMini(...vz);
      requestAnimationFrame(() => moverInk(ink, $('.mseg__b[aria-selected="true"]')));
    };
    desenharEnts();
    $('.mseg').addEventListener('click', (e) => {
      const b = e.target.closest('.mseg__b');
      if (!b) return;
      abaEnt[id] = b.dataset.aba;
      $$('.mseg__b').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
      desenharEnts();
    });

    ligarEntregas($('#ents'), desenharEnts);

    const acoes = () => {
      const box = $('#dacoes');
      if (d.status === 'rascunho') {
        box.innerHTML = `<button class="btn btn--main acao__btn" id="dpub">${ico('sparkle', 18)}Publicar agora</button><button class="btn btn--ghost acao__btn" id="dedit">${ico('edit', 17)}Continuar editando</button>`;
        $('#dpub').addEventListener('click', (ev) => {
          d.status = 'ativo'; d.resta = d.dias;
          publicarParaJovens(d);
          const r = ev.currentTarget.getBoundingClientRect();
          confete(r.left + r.width / 2, r.top, 70);
          avisar('Desafio publicado! Já aparece pros jovens.', 'sparkle');
          paginaDesafioEmp(page, id);
        });
        $('#dedit').addEventListener('click', () => { studio = studioDe(d); location.hash = '#/empresa/desafios/novo'; });
      } else if (d.status === 'ativo') {
        box.innerHTML = `<button class="btn btn--ghost acao__btn" id="denc">${ico('close', 17)}Encerrar desafio</button><p class="dacoes__obs">Ao encerrar, ninguém mais aceita. As entregas continuam aqui.</p>`;
        let armado = 0;
        $('#denc').addEventListener('click', (ev) => {
          const b = ev.currentTarget;
          if (!armado) { armado = setTimeout(() => { armado = 0; b.classList.remove('perigo'); b.innerHTML = `${ico('close', 17)}Encerrar desafio`; }, 3500); b.classList.add('perigo'); b.innerHTML = `${ico('close', 17)}Clique de novo para encerrar`; return; }
          clearTimeout(armado);
          d.status = 'encerrado'; d.resta = 0;
          avisar('Desafio encerrado.', 'check');
          paginaDesafioEmp(page, id);
        });
      } else {
        box.innerHTML = `<button class="btn btn--ghost acao__btn" id="dreab">${ico('swap', 17)}Reabrir por mais 7 dias</button>`;
        $('#dreab').addEventListener('click', () => { d.status = 'ativo'; d.resta = 7; avisar('Desafio reaberto por mais 7 dias.', 'clock'); paginaDesafioEmp(page, id); });
      }
    };
    acoes();
  }

  function cartaoEntrega(d, e, i, comDesafio) {
    const j = jovemDe(e.jovem);
    const pe = e.status === 'nova' ? `
        <button class="ent__pass" data-pass="${j.id}">${ico('pass', 16)}Ver Ponte Pass</button>
        <span class="ent__bts"><button class="btn btn--ghost btn--sm" data-ajuste="${e.id}">${ico('edit', 15)}Pedir ajuste</button><button class="btn btn--main btn--sm" data-aprovar="${e.id}">${ico('check', 16)}Aprovar entrega</button></span>`
      : e.status === 'aprovada' ? `${estrelas(e.nota, 17)}${e.retorno ? `<blockquote class="ent__ret">${esc(e.retorno)}</blockquote>` : ''}`
        : `<blockquote class="ent__ret ent__ret--aj"><b>Tu pediu:</b> ${esc(e.pedido)}</blockquote>`;
    return `<article class="ent ent--${e.status}" style="--i:${i}" data-e="${e.id}">
      ${comDesafio ? `<a class="ent__des ch--${d.cat}" href="#/empresa/desafios/${d.id}"><i></i>${esc(d.titulo)}</a>` : ''}
      <header class="ent__h">${avJ(j)}<div><b>${esc(j.nome)}</b><small>Nível ${j.nivel} · ${esc(j.bairro)}</small></div><span class="ent__q">${ico('clock', 14)}${e.quando}</span></header>
      <p class="ent__txt">${esc(e.texto)}</p>
      ${e.arqs.length || e.link ? `<div class="ent__arqs">${e.arqs.map((a) => `<span class="arq arq--ro">${ico('file', 15)}${esc(a)}</span>`).join('')}${e.link ? `<span class="arq arq--ro">${ico('link', 15)}${esc(e.link)}</span>` : ''}</div>` : ''}
      <footer class="ent__f">${pe}</footer>
      ${e.status === 'aprovada' ? '<span class="carimbo" aria-hidden="true">Aprovada</span>' : ''}
    </article>`;
  }

  function modalAprovar(d, e, feito) {
    const j = jovemDe(e.jovem), nm = primeiro(j.nome);
    const ROT = ['Toque nas estrelas', 'Precisa melhorar', 'Deu pro gasto', 'Boa entrega', 'Muito boa', 'Incrível!'];
    const RAP = ['Caprichou nos detalhes', 'Entregou antes do prazo', 'Muito criativo', 'Explicou tudo direitinho', 'Vamos chamar de novo'];
    let nota = 0;
    const m = abrirModal(`
      <button class="modal__x" data-fechar aria-label="Fechar">${ico('close', 20)}</button>
      <span class="modal__k ch--${d.cat}"><i></i>${nomeCat[d.cat]} · +${d.xp} XP</span>
      <h2>Aprovar entrega</h2>
      <p class="modal__sub">${esc(j.nome)} · ${esc(d.titulo)}</p>
      <div class="campo"><span>Que nota tu dá?</span>
        <div class="estrelas" role="radiogroup" aria-label="Nota da entrega">${[1, 2, 3, 4, 5].map((k) => `<button type="button" role="radio" aria-checked="false" aria-label="${k} ${k > 1 ? 'estrelas' : 'estrela'}" data-k="${k}">${ico('star', 30)}</button>`).join('')}<span class="estrelas__t" id="nrot">${ROT[0]}</span></div>
        <span class="erro" id="enota"></span>
      </div>
      <div class="campo"><span>O que ${esc(nm)} mostrou</span>
        <div class="toggles" id="mhab">${CATS.map(([k, n]) => `<button type="button" class="tg" data-k="${k}" aria-pressed="${k === d.cat}">${ico('check', 14)}<span>${n}</span></button>`).join('')}</div>
        <small class="campo__info"><span>Essas habilidades ficam comprovadas no Ponte Pass.</span></small>
      </div>
      <label class="campo"><span>Teu retorno</span>
        <textarea id="ret" rows="3" maxlength="400" placeholder="Conte o que ficou bom e o que dá pra melhorar na próxima."></textarea>
        <span class="rap">${RAP.map((r) => `<button type="button" class="rap__b">${ico('plus', 14)}${r}</button>`).join('')}</span>
        <small class="campo__info"><span class="erro" id="eret"></span><span id="nret">0/400</span></small>
      </label>
      <div class="modal__acts"><button type="button" class="btn btn--ghost" data-fechar>Cancelar</button><button type="button" class="btn btn--main" id="aprovar">${ico('check', 18)}Aprovar e enviar retorno</button></div>`, 'Aprovar entrega');
    const el = m.el, bts = $$('.estrelas button', el);
    const pintar = (n) => bts.forEach((b, i) => b.classList.toggle('on', i < n));
    bts.forEach((b, i) => {
      b.addEventListener('mouseenter', () => { pintar(i + 1); $('#nrot', el).textContent = ROT[i + 1]; });
      b.addEventListener('click', () => {
        nota = i + 1;
        pintar(nota);
        $('#nrot', el).textContent = ROT[nota];
        bts.forEach((x, k) => x.setAttribute('aria-checked', String(k === i)));
        $('#enota', el).textContent = '';
        if (!calmo) bts.slice(0, nota).forEach((x, k) => x.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35) rotate(-12deg)' }, { transform: 'none' }], { duration: 420, delay: k * 50, easing: 'cubic-bezier(.34,1.56,.64,1)' }));
      });
    });
    $('.estrelas', el).addEventListener('mouseleave', () => { pintar(nota); $('#nrot', el).textContent = ROT[nota]; });
    $$('#mhab .tg', el).forEach((b) => b.addEventListener('click', () => b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'))));
    const ret = $('#ret', el);
    const contarRet = () => { $('#nret', el).textContent = `${ret.value.length}/400`; if (ret.value.trim().length >= 10) $('#eret', el).textContent = ''; };
    ret.addEventListener('input', contarRet);
    $$('.rap__b', el).forEach((b) => b.addEventListener('click', () => {
      const t = b.textContent.trim();
      ret.value = ret.value.trim() ? `${ret.value.trim().replace(/[.!]?$/, '.')} ${t}.` : `${t}.`;
      contarRet();
      b.disabled = true;
      ret.focus();
    }));
    $('#aprovar', el).addEventListener('click', () => {
      let ok = true;
      if (!nota) { $('#enota', el).textContent = 'Escolha uma nota de 1 a 5.'; ok = false; }
      if (ret.value.trim().length < 10) { $('#eret', el).textContent = `Escreva um retorno curto para ${nm}.`; ok = false; }
      if (!ok) { sacudir($('.modal', el)); return; }
      Object.assign(e, { status: 'aprovada', nota, retorno: ret.value.trim(), habs: $$('#mhab .tg[aria-pressed="true"]', el).map((b) => b.dataset.k) });
      emp.atividade.unshift({ ico: 'check', cor: COR.verde, txt: `Tu aprovou a entrega de <b>${esc(nm)}</b>`, q: 'agora' });
      // a Ana é a mesma da conta Jovem: a aprovação chega lá
      const meuDesafio = MEUS.find((x) => x.entregas.includes(e));
      if (e.jovem === 1 && meuDesafio && meuDesafio.ponte) estado.aprovados.set(meuDesafio.ponte, { nota, retorno: e.retorno, creditado: false });
      m.fechar();
      setTimeout(feito, calmo ? 0 : 280);
    });
  }

  function modalAjuste(d, e, feito) {
    const j = jovemDe(e.jovem), nm = primeiro(j.nome);
    const m = abrirModal(`
      <button class="modal__x" data-fechar aria-label="Fechar">${ico('close', 20)}</button>
      <span class="modal__k ch--${d.cat}"><i></i>${esc(j.nome)}</span>
      <h2>Pedir ajuste</h2>
      <p class="modal__sub">${esc(nm)} recebe teu pedido e pode enviar a entrega de novo.</p>
      <label class="campo"><span>O que precisa mudar?</span>
        <textarea id="aj" rows="4" maxlength="400" placeholder="Ex.: As fotos ficaram escuras. Dá pra tirar de novo com a luz da manhã?"></textarea>
        <small class="campo__info"><span class="erro" id="eaj"></span><span id="naj">0/400</span></small>
      </label>
      <div class="modal__acts"><button type="button" class="btn btn--ghost" data-fechar>Cancelar</button><button type="button" class="btn btn--main" id="pedir">${ico('send', 17)}Enviar pedido</button></div>`, 'Pedir ajuste');
    const el = m.el, aj = $('#aj', el);
    aj.addEventListener('input', () => { $('#naj', el).textContent = `${aj.value.length}/400`; if (aj.value.trim().length >= 10) $('#eaj', el).textContent = ''; });
    $('#pedir', el).addEventListener('click', () => {
      if (aj.value.trim().length < 10) { $('#eaj', el).textContent = `Explique para ${nm} o que precisa mudar.`; sacudir($('.modal', el)); return; }
      Object.assign(e, { status: 'ajuste', pedido: aj.value.trim() });
      emp.atividade.unshift({ ico: 'edit', cor: '#E0A200', txt: `Tu pediu um ajuste para <b>${esc(nm)}</b>`, q: 'agora' });
      m.fechar();
      setTimeout(feito, calmo ? 0 : 280);
    });
  }

  /* ---------- Empresa · Novo desafio (3 passos com prévia ao vivo) ---------- */
  let studio = null;
  const novoStudio = () => ({ passo: 0, titulo: '', cat: 'cri', resumo: '', tarefas: ['', ''], entrega: '', modo: 'Remoto', dias: 5, nivel: 'Médio', editId: null });
  const studioDe = (d) => ({ passo: 0, titulo: d.titulo, cat: d.cat, resumo: d.resumo, tarefas: [...d.tarefas], entrega: d.entrega, modo: d.modo.split(' · ')[0], dias: d.dias, nivel: d.nivel, editId: d.id });
  const EXEMPLOS = ['Ex.: Faça um esboço antes de começar', 'Ex.: Monte a vitrine com os produtos', 'Ex.: Tire fotos do antes e do depois', 'Ex.: Mande a lista do que usou', 'Ex.: Conte o que aprendeu'];
  const DICAS_S = [
    'Títulos que começam com um verbo, como “Criar” ou “Organizar”, recebem mais aceites.',
    'Três passos curtos funcionam melhor que um texto longo. O jovem marca cada um quando termina.',
    'Prazos de 3 a 7 dias costumam receber mais entregas.',
  ];

  function publicarParaJovens(d) {
    if (DESAFIOS.some((x) => x.id === d.id)) return;
    const p = emp.perfil;
    DESAFIOS.unshift({ id: d.id, cat: d.cat, catNome: nomeCat[d.cat], titulo: d.titulo, emp: p.nome, ini: iniciais(p.nome), dias: d.dias, xp: d.xp, nivel: d.nivel, modo: d.modo, resumo: d.resumo, tarefas: d.tarefas, entrega: d.entrega });
    d.ponte = d.id;
    emp.atividade.unshift({ ico: 'sparkle', cor: COR.azul, txt: `Tu publicou “${esc(d.titulo)}”`, q: 'agora' });
  }

  function paginaNovo(page) {
    sincronizar();
    if (!studio) studio = novoStudio();
    const s = studio, p = emp.perfil, bairroCurto = p.bairro.split(',')[0];
    const PASSOS = ['O pedido', 'Passo a passo', 'Prazo e XP'];
    page.innerHTML = `
      <a class="voltar reveal" href="#/empresa/desafios">${ico('back', 18)}Desafios</a>
      <header class="top reveal"><div><small>${s.editId ? 'Editar rascunho' : 'Novo desafio'}</small><h1>Bora criar um desafio</h1><p>Três passos rápidos. Do lado, tu vê o card do jeito que os jovens vão ver.</p></div></header>
      <div class="studio">
        <div class="studio__main">
          <ol class="passos reveal" style="--i:1" aria-label="Passos">
            <span class="passos__trilho"><i></i></span>
            ${PASSOS.map((n, i) => `<li><button type="button" class="passo" data-p="${i}"><i>${i + 1}</i><span>${n}</span></button></li>`).join('')}
          </ol>
          <section class="card studio__card reveal" style="--i:2"><div id="stp"></div></section>
          <div class="studio__nav reveal" style="--i:3" id="snav"></div>
        </div>
        <aside class="studio__side reveal" style="--i:2">
          <span class="studio__k">${ico('eye', 16)}Assim os jovens vão ver</span>
          <article class="ch prev">
            <div class="ch__band"><span class="ch__ico"></span><span class="ch__co"><span>${iniciais(p.nome)}</span>${esc(p.nome)}</span><span class="ch__xp"></span></div>
            <div class="ch__body"><span class="chip" style="align-self:flex-start"></span><h3></h3>
              <div class="ch__foot"><span class="ch__meta">${ico('clock', 16)}<span class="pv-dias"></span><span class="ch__dif"><i></i><i></i><i></i></span></span><span class="btn btn--sm prev__ok">Aceitar</span></div>
            </div>
          </article>
          <div class="alc">
            <div class="alc__top"><span class="alc__avs">${JOVENS.slice(1, 5).map((j) => avJ(j)).join('')}</span><span class="alc__n"><b id="alc">0</b> jovens combinam</span></div>
            <p id="alct"></p>
          </div>
          <p class="studio__dica" id="sdica"></p>
        </aside>
      </div>`;

    const card = $('.prev');
    let alcAntes = 0;
    const alcance = () => {
      const base = { org: 46, com: 52, tec: 31, cri: 58, ate: 40 }[s.cat];
      const f = { Remoto: 1, Presencial: .55, 'Híbrido': .8 }[s.modo] * { 'Fácil': 1.15, 'Médio': 1, 'Desafiador': .7 }[s.nivel] * (s.dias < 3 ? .8 : 1);
      const n = Math.max(3, Math.round(base * f));
      contar($('#alc'), alcAntes, n, 500);
      alcAntes = n;
      $('#alct').textContent = s.modo === 'Presencial' ? `Moram perto de ${bairroCurto} e têm ${nomeCat[s.cat]} no Ponte Pass.` : `No Recife todo, com ${nomeCat[s.cat]} no Ponte Pass.`;
    };
    let catAntes = null;
    const atualizarPrev = () => {
      card.className = `ch prev ch--${s.cat}`;
      if (catAntes !== s.cat) {
        $('.ch__ico', card).innerHTML = ico(ICONE_CAT[s.cat], 76);
        if (catAntes && !calmo) card.animate([{ transform: 'scale(.95) rotate(-2deg)' }, { transform: 'scale(1.02) rotate(.6deg)' }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.34,1.56,.64,1)' });
        catAntes = s.cat;
      }
      const h3 = $('h3', card);
      h3.textContent = s.titulo.trim() || 'O título do teu desafio aparece aqui';
      h3.classList.toggle('ph', !s.titulo.trim());
      const chip = $('.chip', card);
      chip.className = `chip chip--${s.cat}`;
      chip.textContent = nomeCat[s.cat];
      $('.ch__xp', card).textContent = `+${calcXP(s.nivel, s.dias)} XP`;
      $('.pv-dias', card).textContent = `${s.dias} ${s.dias === 1 ? 'dia' : 'dias'}`;
      $$('.ch__dif i', card).forEach((x, k) => x.classList.toggle('on', k < nivelIco[s.nivel]));
      alcance();
    };

    const linhaTarefa = (t, i) => `<li class="tsk__i"><i>${i + 1}</i><input value="${esc(t)}" maxlength="90" placeholder="${EXEMPLOS[i]}" aria-label="Passo ${i + 1}" data-t="${i}"><button type="button" class="tsk__rm" data-rm="${i}" aria-label="Remover passo ${i + 1}" ${s.tarefas.length < 2 ? 'disabled' : ''}>${ico('close', 16)}</button></li>`;
    const campos = (n) => {
      if (n === 0) return `
        <label class="campo"><span>Título do desafio</span><input id="s-tit" maxlength="80" value="${esc(s.titulo)}" placeholder="Ex.: Criar o cardápio de Natal da padaria"><small class="campo__info"><span class="erro" id="e-tit"></span><span id="n-tit">${s.titulo.length}/80</span></small></label>
        <div class="campo"><span>Que habilidade ele pede?</span>
          <div class="cats" role="radiogroup" aria-label="Habilidade">${CATS.map(([k, nm]) => `<button type="button" role="radio" class="catp ch--${k}" data-k="${k}" aria-checked="${s.cat === k}"><i>${ico(ICONE_CAT[k], 20)}</i><span>${nm}</span></button>`).join('')}</div>
        </div>
        <label class="campo"><span>O que tu precisa</span><textarea id="s-res" rows="4" maxlength="400" placeholder="Conte como contaria pra um vizinho. Ex.: a vitrine ainda está com cara de junho e o Natal está chegando.">${esc(s.resumo)}</textarea><small class="campo__info"><span class="erro" id="e-res"></span><span id="n-res">${s.resumo.length}/400</span></small></label>`;
      if (n === 1) return `
        <div class="campo"><span>Passo a passo pro jovem</span>
          <ol class="tsk" id="tsk">${s.tarefas.map(linhaTarefa).join('')}</ol>
          <button type="button" class="tsk__add" id="addt" ${s.tarefas.length >= 5 ? 'disabled' : ''}>${ico('plus', 18)}Adicionar passo</button>
          <small class="campo__info"><span class="erro" id="e-tsk"></span><span id="n-tsk">${s.tarefas.length}/5</span></small>
        </div>
        <label class="campo"><span>O que o jovem entrega no fim</span><span class="campo__ico">${ico('file', 18)}<input id="s-ent" maxlength="90" value="${esc(s.entrega)}" placeholder="Ex.: Fotos do antes e do depois"></span><small class="campo__info"><span class="erro" id="e-ent"></span></small></label>
        <div class="campo"><span>Onde acontece</span>
          <div class="modos" role="radiogroup" aria-label="Onde acontece">${[['Remoto', 'link', 'De casa, pelo celular'], ['Presencial', 'pin', `Na empresa, em ${esc(bairroCurto)}`], ['Híbrido', 'swap', 'Um pouco de cada']].map(([m, ic, sub]) => `<button type="button" role="radio" class="modo" data-m="${m}" aria-checked="${s.modo === m}"><i>${ico(ic, 18)}</i><b>${m}</b><small>${sub}</small></button>`).join('')}</div>
        </div>`;
      return `
        <div class="campo"><span>Prazo para entregar</span>
          <div class="prz"><span class="prz__n"><b id="przN">${s.dias}</b><span id="przT">${s.dias === 1 ? 'dia' : 'dias'}</span></span><input type="range" id="s-dias" min="1" max="14" value="${s.dias}" aria-label="Prazo em dias" style="--v:${((s.dias - 1) / 13).toFixed(3)}"></div>
          <div class="prz__marcas"><span>1 dia</span><span>1 semana</span><span>2 semanas</span></div>
        </div>
        <div class="campo"><span>Dificuldade</span>
          <div class="difs" role="radiogroup" aria-label="Dificuldade">${['Fácil', 'Médio', 'Desafiador'].map((nm, i) => `<button type="button" role="radio" class="difp" data-n="${nm}" aria-checked="${s.nivel === nm}"><span class="ch__dif">${[1, 2, 3].map((k) => `<i class="${k <= i + 1 ? 'on' : ''}"></i>`).join('')}</span><b>${nm}</b><small>${['Dá pra fazer em poucas horas', 'Pede um pouco de pesquisa', 'Várias etapas ou experiência'][i]}</small></button>`).join('')}</div>
        </div>
        <div class="xpbox"><span class="acao__k">O jovem ganha</span><div class="acao__xp">+<b id="sxp">${calcXP(s.nivel, s.dias)}</b><small>XP</small></div><p>O PONTE calcula pelo prazo e pela dificuldade, pra ficar justo com todo mundo.</p><span class="xpbox__crab">${logo()}</span></div>`;
    };

    const erro = (idc, msg) => { const e = $(idc); if (e) e.textContent = msg; return !msg; };
    const valido = (n, mostrar) => {
      if (n === 0) {
        const a = s.titulo.trim().length >= 8 ? '' : 'Escreva um título com pelo menos 8 letras.';
        const b = s.resumo.trim().length >= 20 ? '' : 'Conte um pouco mais: pelo menos 20 letras.';
        if (mostrar) { erro('#e-tit', a); erro('#e-res', b); }
        return !a && !b;
      }
      if (n === 1) {
        const a = s.tarefas.some((t) => t.trim()) ? '' : 'Escreva pelo menos um passo.';
        const b = s.entrega.trim() ? '' : 'Diga o que o jovem entrega no fim.';
        if (mostrar) { erro('#e-tsk', a); erro('#e-ent', b); }
        return !a && !b;
      }
      return true;
    };

    const ligar = (n) => {
      if (n === 0) {
        $('#s-tit').addEventListener('input', (e) => { s.titulo = e.target.value; $('#n-tit').textContent = `${s.titulo.length}/80`; if (s.titulo.trim().length >= 8) erro('#e-tit', ''); atualizarPrev(); });
        $('#s-res').addEventListener('input', (e) => { s.resumo = e.target.value; $('#n-res').textContent = `${s.resumo.length}/400`; if (s.resumo.trim().length >= 20) erro('#e-res', ''); });
        $$('.catp').forEach((b) => b.addEventListener('click', () => {
          s.cat = b.dataset.k;
          $$('.catp').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
          if (!calmo) $('i', b).animate([{ transform: 'scale(.7) rotate(-20deg)' }, { transform: 'scale(1.15)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.34,1.56,.64,1)' });
          atualizarPrev();
        }));
      } else if (n === 1) {
        const lista = $('#tsk');
        const redesenhar = (foco) => {
          lista.innerHTML = s.tarefas.map(linhaTarefa).join('');
          $('#addt').disabled = s.tarefas.length >= 5;
          $('#n-tsk').textContent = `${s.tarefas.length}/5`;
          if (foco !== undefined) { const inp = $(`input[data-t="${foco}"]`, lista); if (inp) inp.focus(); }
        };
        lista.addEventListener('input', (e) => { const i = e.target.dataset.t; if (i === undefined) return; s.tarefas[+i] = e.target.value; if (e.target.value.trim()) erro('#e-tsk', ''); });
        lista.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.dataset.t !== undefined) { e.preventDefault(); if (s.tarefas.length < 5) { s.tarefas.push(''); redesenhar(s.tarefas.length - 1); } } });
        lista.addEventListener('click', (e) => {
          const b = e.target.closest('[data-rm]');
          if (!b || s.tarefas.length < 2) return;
          const li = b.closest('li'), i = +b.dataset.rm;
          const fim = () => { s.tarefas.splice(i, 1); redesenhar(); };
          if (calmo) fim(); else li.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(30px)' }], { duration: 220, easing: 'ease-in' }).onfinish = fim;
        });
        $('#addt').addEventListener('click', () => {
          if (s.tarefas.length >= 5) return;
          s.tarefas.push('');
          redesenhar(s.tarefas.length - 1);
          const li = lista.lastElementChild;
          if (!calmo && li) li.animate([{ opacity: 0, transform: 'translateY(-8px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.34,1.56,.64,1)' });
        });
        $('#s-ent').addEventListener('input', (e) => { s.entrega = e.target.value; if (s.entrega.trim()) erro('#e-ent', ''); });
        $$('.modo').forEach((b) => b.addEventListener('click', () => { s.modo = b.dataset.m; $$('.modo').forEach((x) => x.setAttribute('aria-checked', String(x === b))); atualizarPrev(); }));
      } else {
        const r = $('#s-dias');
        let xpAntes = calcXP(s.nivel, s.dias);
        const xp = () => { const v = calcXP(s.nivel, s.dias); contar($('#sxp'), xpAntes, v, 400); xpAntes = v; };
        r.addEventListener('input', () => {
          s.dias = +r.value;
          r.style.setProperty('--v', ((s.dias - 1) / 13).toFixed(3));
          $('#przN').textContent = s.dias;
          $('#przT').textContent = s.dias === 1 ? 'dia' : 'dias';
          xp(); atualizarPrev();
        });
        $$('.difp').forEach((b) => b.addEventListener('click', () => {
          s.nivel = b.dataset.n;
          $$('.difp').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
          if (!calmo) $$('.ch__dif i', b).forEach((x, k) => x.animate([{ transform: 'scaleY(.3)' }, { transform: 'scaleY(1.2)' }, { transform: 'none' }], { duration: 380, delay: k * 60, easing: 'cubic-bezier(.34,1.56,.64,1)' }));
          xp(); atualizarPrev();
        }));
      }
    };

    const nav = () => {
      const n = s.passo, box = $('#snav');
      box.innerHTML = `
        <div>${n > 0 ? `<button type="button" class="btn btn--ghost" id="svolta">${ico('back', 18)}Voltar</button>` : ''}</div>
        <div class="studio__nav-d"><button type="button" class="btn btn--ghost" id="srasc">${ico('edit', 17)}Salvar rascunho</button>
        ${n < 2 ? `<button type="button" class="btn btn--main" id="sprox">Continuar ${ico('arrow', 18)}</button>` : `<button type="button" class="btn btn--main" id="spub">${ico('sparkle', 18)}Publicar desafio</button>`}</div>`;
      if ($('#svolta')) $('#svolta').addEventListener('click', () => irPara(n - 1, -1));
      if ($('#sprox')) $('#sprox').addEventListener('click', () => { if (valido(n, true)) irPara(n + 1, 1); else sacudir($('.studio__card')); });
      $('#srasc').addEventListener('click', () => {
        if (!s.titulo.trim()) { if (s.passo !== 0) irPara(0, -1); erro('#e-tit', 'Dê pelo menos um título para guardar o rascunho.'); sacudir($('.studio__card')); return; }
        salvar('rascunho');
        avisar('Rascunho salvo. Ele fica em “Rascunhos”.', 'edit');
        filtroEmp.aba = 'rascunho';
        location.hash = '#/empresa/desafios';
      });
      if ($('#spub')) $('#spub').addEventListener('click', (ev) => {
        for (const k of [0, 1]) if (!valido(k, false)) { irPara(k, -1); valido(k, true); sacudir($('.studio__card')); return; }
        const b = ev.currentTarget, r = b.getBoundingClientRect();
        const d = salvar('ativo');
        confete(r.left + r.width / 2, r.top, 90);
        const pr = card.getBoundingClientRect();
        confete(pr.left + pr.width / 2, pr.top + 30, 50);
        if (!calmo) card.animate([{ transform: 'none' }, { transform: 'translateY(-26px) rotate(-2deg) scale(1.04)' }, { transform: 'translateY(-14px) scale(1.02)' }], { duration: 700, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'forwards' });
        avisar('Desafio publicado! Já aparece pros jovens.', 'sparkle');
        b.disabled = true;
        setTimeout(() => { location.hash = `#/empresa/desafios/${d.id}`; }, calmo ? 0 : 950);
      });
    };

    const salvar = (status) => {
      const tarefas = s.tarefas.map((t) => t.trim()).filter(Boolean);
      const base = {
        cat: s.cat, titulo: s.titulo.trim(), dias: s.dias, resta: s.dias, xp: calcXP(s.nivel, s.dias), nivel: s.nivel,
        modo: s.modo === 'Remoto' ? 'Remoto' : `${s.modo} · ${bairroCurto}`, resumo: s.resumo.trim() || 'Detalhes a combinar com a empresa.',
        tarefas: tarefas.length ? tarefas : ['Combine os detalhes com a empresa'], entrega: s.entrega.trim() || 'A combinar',
      };
      let d = s.editId && meu(s.editId);
      if (d) Object.assign(d, base, { status });
      else { d = { id: ++emp.seq, ...base, status, vistos: 0, aceitos: 0, entregas: [] }; MEUS.unshift(d); }
      if (status === 'ativo') publicarParaJovens(d);
      studio = null;
      return d;
    };

    const irPara = (n, dir) => {
      s.passo = n;
      const box = $('#stp');
      box.innerHTML = campos(n);
      ligar(n);
      if (!calmo && dir) box.animate([{ opacity: 0, transform: `translateX(${dir * 30}px)` }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' });
      $$('.passo').forEach((b, i) => { b.classList.toggle('feito', i < n); b.classList.toggle('agora', i === n); if (i === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      $('.passos').style.setProperty('--p', n / 2);
      $('#sdica').innerHTML = `${ico('bolt', 16)}<span>${DICAS_S[n]}</span>`;
      nav();
      if (dir) { const f = $('#stp input, #stp textarea'); if (f && window.matchMedia('(hover: hover)').matches) f.focus({ preventScroll: true }); }
    };
    $('.passos').addEventListener('click', (e) => {
      const b = e.target.closest('.passo');
      if (!b) return;
      const alvo = +b.dataset.p;
      if (alvo <= s.passo) { irPara(alvo, alvo < s.passo ? -1 : 0); return; }
      for (let k = s.passo; k < alvo; k++) if (!valido(k, true)) { sacudir($('.studio__card')); return; }
      irPara(alvo, 1);
    });
    atualizarPrev();
    irPara(s.passo, 0);
    inclinar(card);
  }

  /* ---------- Empresa · Talentos ---------- */
  const filtroTal = { aba: 'todos', cat: 'todos', busca: '' };

  function paginaTalentos(page) {
    sincronizar();
    const abas = [['todos', 'Todos'], ['fav', 'Favoritos'], ['conv', 'Convidados']];
    page.innerHTML = `
      ${cabecalho('Talentos', 'Gente boa perto de ti', 'Jovens com habilidades provadas em desafios reais. Quem mais combina contigo aparece primeiro.',
        `<label class="busca">${ico('search', 20)}<input id="tbusca" type="search" placeholder="Buscar por nome ou bairro" aria-label="Buscar talentos" value="${esc(filtroTal.busca)}"></label>`)}
      <div class="seg reveal" style="--i:1" role="tablist" aria-label="Quais talentos">
        <span class="seg__ink"></span>
        ${abas.map(([k, n]) => `<button class="seg__b" role="tab" data-aba="${k}" aria-selected="${filtroTal.aba === k}">${n}<span class="seg__n" data-n="${k}"></span></button>`).join('')}
      </div>
      <div class="filters reveal" style="--i:2" role="group" aria-label="Filtrar por habilidade">
        <span class="filters__ink"></span>
        ${FILTROS.map(([k, n]) => `<button class="fchip" data-f="${k}" aria-pressed="${filtroTal.cat === k}">${n}</button>`).join('')}
      </div>
      <div class="tal-grid" id="tg"></div>
      <div id="tvazio"></div>`;
    const contarAbas = () => {
      $('[data-n="todos"]').textContent = JOVENS.length;
      $('[data-n="fav"]').textContent = emp.favoritos.size || '';
      $('[data-n="conv"]').textContent = emp.convidados.size || '';
    };
    const desenhar = () => {
      const q = filtroTal.busca.trim().toLowerCase();
      const lista = [...JOVENS].sort((a, b) => b.match - a.match).filter((j) =>
        (filtroTal.aba === 'todos' || (filtroTal.aba === 'fav' ? emp.favoritos.has(j.id) : emp.convidados.has(j.id)))
        && (filtroTal.cat === 'todos' || j.hab.some(([k]) => k === filtroTal.cat))
        && (!q || `${j.nome} ${j.bairro}`.toLowerCase().includes(q)));
      $('#tg').innerHTML = lista.map(cartaoTalento).join('');
      const vz = q ? [`Ninguém com “${esc(filtroTal.busca)}”.`, 'Tente outro nome ou bairro.', '<button class="btn btn--dark" data-limpar>Limpar busca</button>']
        : filtroTal.aba === 'fav' ? ['Nenhum favorito ainda.', 'Toque na estrela de um talento pra guardar aqui.', '<button class="btn btn--main" data-ir="todos">Ver todos os talentos</button>']
          : filtroTal.aba === 'conv' ? ['Tu ainda não convidou ninguém.', 'Abra o Pass de um talento e convide pra um desafio.', '<button class="btn btn--main" data-ir="todos">Ver todos os talentos</button>']
            : ['Ninguém com essa habilidade por enquanto.', 'Troque o filtro: sempre chega gente nova no PONTE.', ''];
      $('#tvazio').innerHTML = lista.length ? '' : vazioMini(...vz);
      contarAbas();
    };
    desenhar();
    const segInk = $('.seg__ink');
    requestAnimationFrame(() => moverInk(segInk, $('.seg__b[aria-selected="true"]')));
    $('.seg').addEventListener('click', (e) => {
      const b = e.target.closest('.seg__b');
      if (!b) return;
      filtroTal.aba = b.dataset.aba;
      $$('.seg__b').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
      moverInk(segInk, b);
      desenhar();
    });
    const fInk = $('.filters__ink');
    requestAnimationFrame(() => moverInk(fInk, $('.fchip[aria-pressed="true"]')));
    $('.filters').addEventListener('click', (e) => {
      const b = e.target.closest('.fchip');
      if (!b) return;
      filtroTal.cat = b.dataset.f;
      $$('.fchip').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      moverInk(fInk, b);
      desenhar();
    });
    let t;
    $('#tbusca').addEventListener('input', (e) => { clearTimeout(t); t = setTimeout(() => { filtroTal.busca = e.target.value; desenhar(); }, 160); });
    $('#tvazio').addEventListener('click', (e) => {
      if (e.target.closest('[data-limpar]')) { filtroTal.busca = ''; $('#tbusca').value = ''; desenhar(); }
      const ir = e.target.closest('[data-ir]');
      if (ir) $(`.seg__b[data-aba="${ir.dataset.ir}"]`).click();
    });
    ligarTalentos($('#tg'), (tipo) => { if (tipo === 'convite' || filtroTal.aba !== 'todos') desenhar(); else contarAbas(); });
  }

  /* ---------- Empresa · Meu perfil ---------- */
  function paginaPerfilEmp(page) {
    const p = emp.perfil;
    const pub = MEUS.filter((d) => d.status !== 'rascunho').length;
    const ajudaram = new Set(MEUS.flatMap((d) => d.entregas.map((e) => e.jovem))).size;
    const AV = [['entrega', 'Entrega nova', 'Quando um jovem enviar uma solução'], ['aceite', 'Desafio aceito', 'Quando alguém aceitar um desafio teu'], ['semana', 'Resumo da semana', 'Toda segunda, com os números da semana']];
    page.innerHTML = `
      ${cabecalho('Meu perfil', 'A cara da tua empresa', 'É assim que os jovens conhecem vocês antes de aceitar um desafio.')}
      <div class="pf">
        <aside class="pf-id pf-id--emp reveal" style="--i:1">
          <div class="pf-id__topo"><span class="pf-id__crab">${logo()}</span></div>
          <span class="pf-id__av" style="--p:.98"><span class="av av--emp" id="pini">${iniciais(p.nome)}</span></span>
          <h2 class="pf-id__nome" id="pnome">${esc(p.nome)}</h2>
          <p class="pf-id__local">${ico('pin', 16)}<span id="pbairro">${esc(p.bairro)}</span></p>
          <span class="pf-id__nivel">${ico('star', 15)}4,9 · nota dos jovens</span>
          <div class="pf-id__num">
            <div><b>${pub}</b><small>desafios</small></div>
            <div><b>${ajudaram}</b><small>jovens</small></div>
            <div><b>1,8d</b><small>pra responder</small></div>
          </div>
          <div class="pf-vis">
            <small>Assim tu aparece nos desafios</small>
            <div class="emp emp--vis"><span class="emp__av" id="pvav">${iniciais(p.nome)}</span><div><b id="pvnome">${esc(p.nome)}</b><small>${ico('star', 14)} 4,9 · ${pub} desafios no PONTE</small></div></div>
          </div>
          <a class="btn btn--dark pf-id__pass" href="#/empresa/desafios">${ico('target', 18)}Ver meus desafios</a>
        </aside>
        <form class="pf-form" id="pform" novalidate>
          <section class="card reveal" style="--i:2">
            ${secaoF('empresa', COR.azul, 'Sobre a empresa', 'O básico pro jovem saber com quem vai trabalhar.')}
            <div class="pf-duo">
              <label class="campo"><span>Nome da empresa</span><input id="f-nome" value="${esc(p.nome)}" maxlength="60" autocomplete="organization"><span class="erro" id="e-nome"></span></label>
              <label class="campo"><span>Ramo</span><input id="f-ramo" value="${esc(p.ramo)}" maxlength="60" placeholder="Ex.: Padaria e confeitaria"></label>
            </div>
            <div class="pf-duo">
              <label class="campo"><span>Bairro e cidade</span><span class="campo__ico">${ico('pin', 18)}<input id="f-bairro" value="${esc(p.bairro)}" maxlength="60"></span></label>
              <label class="campo"><span>Quem responde os jovens</span><input id="f-contato" value="${esc(p.contato)}" maxlength="40"></label>
            </div>
            <label class="campo"><span>Instagram ou site</span><span class="campo__ico">${ico('link', 18)}<input id="f-insta" value="${esc(p.insta)}" maxlength="80" placeholder="@suaempresa"></span></label>
            <label class="campo"><span>Conta um pouco da empresa</span><textarea id="f-sobre" rows="3" maxlength="300" placeholder="O que vocês fazem e o que o jovem vai encontrar aí.">${esc(p.sobre)}</textarea><span class="campo__n" id="n-sobre">${p.sobre.length}/300</span></label>
          </section>
          <section class="card reveal" style="--i:3">
            ${secaoF('target', COR.laranja, 'O que vocês mais precisam', 'O PONTE sugere talentos com essas habilidades.')}
            <div class="toggles" id="f-areas">${CATS.map(([k, n]) => `<button type="button" class="tg" data-k="${k}" aria-pressed="${p.areas.has(k)}">${ico('check', 14)}<span>${n}</span></button>`).join('')}</div>
          </section>
          <section class="card reveal" style="--i:4">
            ${secaoF('bell', COR.verde, 'Avisos', 'Escolha o que chega pra vocês.')}
            ${AV.map(([k, t, sub]) => `<label class="sw"><span><b>${t}</b><small>${sub}</small></span><input type="checkbox" data-av="${k}" ${p.avisos[k] ? 'checked' : ''}><i></i></label>`).join('')}
          </section>
        </form>
      </div>
      <div class="salvar" id="salvar" hidden>
        <span>${ico('edit', 18)}Tu tem alterações não salvas</span>
        <div><button type="button" class="btn btn--sm salvar__des" id="descartar">Descartar</button><button type="button" class="btn btn--main btn--sm" id="gravar">Salvar alterações</button></div>
      </div>`;

    const ler = () => ({
      nome: $('#f-nome').value.trim(), ramo: $('#f-ramo').value.trim(), bairro: $('#f-bairro').value.trim(), contato: $('#f-contato').value.trim(),
      insta: $('#f-insta').value.trim(), sobre: $('#f-sobre').value.trim(),
      areas: $$('#f-areas .tg[aria-pressed="true"]').map((b) => b.dataset.k).sort(),
      avisos: Object.fromEntries($$('[data-av]').map((i) => [i.dataset.av, i.checked])),
    });
    const foto = (x) => JSON.stringify({ ...x, areas: [...x.areas].sort() });
    const inicial = foto({ nome: p.nome, ramo: p.ramo, bairro: p.bairro, contato: p.contato, insta: p.insta, sobre: p.sobre, areas: [...p.areas], avisos: p.avisos });
    const mudou = () => {
      const v = ler(), ini = v.nome ? iniciais(v.nome) : '?';
      $('#pnome').textContent = v.nome || 'Nome da empresa';
      $('#pvnome').textContent = v.nome || 'Nome da empresa';
      $('#pbairro').textContent = v.bairro || 'Bairro';
      $('#pini').textContent = ini;
      $('#pvav').textContent = ini;
      $('#salvar').hidden = foto(v) === inicial;
    };
    $('#pform').addEventListener('input', mudou);
    $('#pform').addEventListener('change', mudou);
    $('#f-sobre').addEventListener('input', (e) => { $('#n-sobre').textContent = `${e.target.value.length}/300`; });
    $('#f-nome').addEventListener('input', () => { $('#e-nome').textContent = ''; });
    $$('#f-areas .tg').forEach((b) => b.addEventListener('click', () => {
      b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
      if (!calmo) b.animate([{ transform: 'scale(.9)' }, { transform: 'scale(1.06)' }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.34,1.56,.64,1)' });
      mudou();
    }));
    $('#descartar').addEventListener('click', () => { paginaPerfilEmp(page); avisar('Alterações descartadas.', 'close'); });
    $('#gravar').addEventListener('click', () => {
      const v = ler();
      if (!v.nome) { $('#e-nome').textContent = 'Escreva o nome da empresa para salvar.'; $('#f-nome').focus(); return; }
      Object.assign(p, { ...v, areas: new Set(v.areas) });
      const pessoa = CONTAS.empresa.pessoa;
      pessoa.nome = p.nome; pessoa.ini = iniciais(p.nome); pessoa.sub = p.bairro.split(',')[0];
      $$('.me__txt b, .menu__head b').forEach((el) => { el.textContent = pessoa.nome; });
      $$('.me__txt small, .menu__head small').forEach((el) => { el.textContent = pessoa.sub; });
      $$('.me .av').forEach((el) => { el.textContent = pessoa.ini; });
      avisar('Perfil salvo.', 'check');
      paginaPerfilEmp(page);
    });
  }

  /* ---------------------------------------------------------
     GESTOR · quem coordena o PONTE no território
     --------------------------------------------------------- */
  // bairros no mapa (x, y numa área de 600 x 340, com os rios do Recife)
  const BAIRROS = [
    { id: 'olinda', nome: 'Olinda', x: 466, y: 50, jovens: 38, ativos: 32, feitos: 64, emp: 1, forte: 'com' },
    { id: 'casa-amarela', nome: 'Casa Amarela', x: 262, y: 82, jovens: 34, ativos: 29, feitos: 52, emp: 1, forte: 'cri' },
    { id: 'boa-vista', nome: 'Boa Vista', x: 384, y: 162, jovens: 27, ativos: 23, feitos: 41, emp: 2, forte: 'com' },
    { id: 'santo-amaro', nome: 'Santo Amaro', x: 506, y: 150, jovens: 12, ativos: 9, feitos: 14, emp: 1, forte: 'ate' },
    { id: 'varzea', nome: 'Várzea', x: 70, y: 150, jovens: 19, ativos: 10, feitos: 17, emp: 0, forte: 'cri', alerta: 'Nenhuma empresa no bairro: metade dos jovens está parada.' },
    { id: 'afogados', nome: 'Afogados', x: 286, y: 236, jovens: 31, ativos: 26, feitos: 47, emp: 1, forte: 'ate' },
    { id: 'brasilia-teimosa', nome: 'Brasília Teimosa', x: 478, y: 262, jovens: 13, ativos: 11, feitos: 19, emp: 0, forte: 'com' },
    { id: 'ibura', nome: 'Ibura', x: 196, y: 300, jovens: 22, ativos: 11, feitos: 15, emp: 0, forte: 'tec', alerta: 'Muita gente nova e nenhuma empresa por perto.' },
    { id: 'jaboatao', nome: 'Jaboatão', x: 86, y: 284, jovens: 18, ativos: 14, feitos: 22, emp: 0, forte: 'tec' },
  ];
  const bairroDe = (nome) => BAIRROS.find((b) => b.nome === nome);
  const TOTAL_J = BAIRROS.reduce((s, b) => s + b.jovens, 0);

  const ges = {
    perfil: { org: 'Instituto Maré Alta', nome: 'Rita Lima', cargo: 'Coordenadora do PONTE no Recife', fone: '(81) 9 9999-0000', territorio: new Set(BAIRROS.map((b) => b.id)), avisos: { fila: true, parados: true, semana: true } },
    toques: new Set(),
    jovens: [
      { id: 9, nome: 'Mateus Oliveira', bairro: 'Ibura', nivel: 1, feitos: 0, match: 62, hab: [['tec', 30], ['org', 22], ['com', 18]], sobre: 'Gosto de jogo e queria aprender a mexer com computador.', turnos: 'Tarde' },
      { id: 10, nome: 'Camila Rocha', bairro: 'Várzea', nivel: 1, feitos: 1, match: 70, hab: [['cri', 44], ['com', 30], ['ate', 20]], sobre: 'Faço trança e quero divulgar meu trabalho.', turnos: 'Manhã' },
      { id: 11, nome: 'Thiago Pereira', bairro: 'Santo Amaro', nivel: 2, feitos: 1, match: 75, hab: [['ate', 46], ['com', 38], ['org', 25]], sobre: 'Ajudo no bar do meu tio no fim de semana.', turnos: 'Fim de semana' },
      { id: 12, nome: 'Yasmin Barros', bairro: 'Brasília Teimosa', nivel: 3, feitos: 3, match: 84, hab: [['com', 64], ['cri', 40], ['org', 31]], sobre: 'Apresento o sarau da escola e escrevo poesia.', turnos: 'Tarde' },
      { id: 13, nome: 'Gabriel Freitas', bairro: 'Ibura', nivel: 1, feitos: 0, match: 58, hab: [['org', 26], ['tec', 20], ['ate', 14]], sobre: 'Acabei de entrar. Quero meu primeiro desafio!', turnos: 'Noite' },
      { id: 14, nome: 'Letícia Araújo', bairro: 'Olinda', nivel: 2, feitos: 2, match: 77, hab: [['cri', 55], ['tec', 33], ['com', 29]], sobre: 'Faço bordado e vendo na feira de Olinda.', turnos: 'Fim de semana' },
    ],
    // dias desde o último movimento no app e quem chegou agora
    ult: { 1: 0, 2: 1, 3: 2, 4: 19, 5: 3, 6: 1, 7: 16, 8: 5, 9: 22, 10: 15, 11: 4, 12: 2, 13: 0, 14: 9 },
    novos: new Set([13, 11]),
    fila: [
      { id: 'f1', nome: 'Oficina do Zé', ramo: 'Mecânica de motos', bairro: 'Ibura', resp: 'José Carlos', desde: 'há 2 dias', quer: ['tec', 'org'],
        nota: 'Quer ajuda pra organizar o estoque de peças e fazer orçamento pelo celular.', docs: { cnpj: true, endereco: true, conversa: false } },
      { id: 'f2', nome: 'Salão Bela Raiz', ramo: 'Salão de beleza afro', bairro: 'Várzea', resp: 'Dayane Silva', desde: 'há 3 dias', quer: ['com', 'cri'],
        nota: 'Quer divulgar o salão no Instagram e montar uma tabela de preços bonita.', docs: { cnpj: true, endereco: true, conversa: true } },
      { id: 'f3', nome: 'Gráfica Ponto Certo', ramo: 'Gráfica rápida', bairro: 'Boa Vista', resp: 'Sérgio Mendes', desde: 'há 5 dias', quer: ['cri', 'ate'],
        nota: 'Quer alguém pra criar modelos de convite e atender clientes no balcão.', docs: { cnpj: false, endereco: true, conversa: true } },
    ],
    revisar: [
      { id: 301, emp: 'Mercadinho Boa Vista', cat: 'ate', titulo: 'Ficar no caixa do mercadinho no sábado', dias: 1, carga: 'Sábado, das 8h às 18h', xp: 90, nivel: 'Fácil', modo: 'Presencial · Boa Vista',
        resumo: 'Precisamos de alguém no caixa no sábado inteiro, porque a moça do caixa vai faltar.',
        tarefas: ['Atender os clientes no caixa', 'Fechar o caixa no fim do dia'], entrega: 'O fechamento do caixa',
        alertas: ['Dia inteiro no caixa parece trabalho, não desafio de aprendizado.', 'Mexe com dinheiro sem ninguém acompanhando.'], checks: {} },
      { id: 302, emp: 'Nordeste Labs', cat: 'tec', titulo: 'Testar o app novo e anotar o que confunde', dias: 4, carga: 'Cerca de 3 horas no total', xp: 120, nivel: 'Médio', modo: 'Remoto',
        resumo: 'Lançamos um app de agendamento pra salões. Queremos que alguém use como cliente e conte onde se perdeu.',
        tarefas: ['Use o app pra marcar e desmarcar um horário', 'Anote tudo que confundiu, com print', 'Sugira duas melhorias'], entrega: 'Uma lista com prints e sugestões',
        alertas: [], checks: {} },
    ],
    parceiras: [
      { nome: 'Mercadinho Boa Vista', bairro: 'Boa Vista', ramo: 'Mercadinho', nota: 4.8, desafios: 6, jovens: 14, resp: '1,2d' },
      { nome: 'Vitrine PE', bairro: 'Boa Vista', ramo: 'Agência de comunicação', nota: 4.9, desafios: 9, jovens: 21, resp: '0,8d' },
      { nome: 'Nordeste Labs', bairro: 'Santo Amaro', ramo: 'Tecnologia', nota: 4.7, desafios: 5, jovens: 12, resp: '2,4d' },
      { nome: 'Lanche do Biu', bairro: 'Afogados', ramo: 'Lanchonete', nota: 5, desafios: 3, jovens: 6, resp: '1,0d' },
      { nome: 'Papelaria Estrela', bairro: 'Olinda', ramo: 'Papelaria', nota: 4.6, desafios: 4, jovens: 9, resp: '3,1d', alerta: true },
    ],
    abaEmp: 'fila', abaJ: 'todos', bairro: 'todos', busca: '', periodo: 'mes',
  };
  const CHECK_REV = [
    ['aprende', 'É desafio de aprendizado, não trabalho de graça'],
    ['carga', 'Cabe na rotina de quem estuda (até 4 horas por dia)'],
    ['seguro', 'Lugar e tarefa seguros para quem tem de 16 a 24 anos'],
    ['retorno', 'Está claro o que o jovem ganha e aprende'],
  ];
  const DOCS = [['cnpj', 'CNPJ ou MEI conferido'], ['endereco', 'Endereço confere com o bairro'], ['conversa', 'Conversa com o responsável feita']];

  const redeJovens = () => { sincronizar(); return [...JOVENS, ...ges.jovens]; };
  const situacaoJ = (j) => (ges.novos.has(j.id) ? 'novo' : ges.ult[j.id] >= 14 ? 'parado' : 'ativo');
  const parados = () => redeJovens().filter((j) => situacaoJ(j) === 'parado' && !ges.toques.has(j.id));
  const pendGes = () => ges.fila.length + ges.revisar.length;
  const parceirasTodas = () => [{ nome: emp.perfil.nome, bairro: emp.perfil.bairro.split(',')[0], ramo: emp.perfil.ramo, nota: 4.9, desafios: MEUS.filter((d) => d.status !== 'rascunho').length, jovens: new Set(MEUS.flatMap((d) => d.entregas.map((e) => e.jovem))).size, resp: '1,8d' }, ...ges.parceiras];
  const hojeTxt = () => new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' });
  const quando = (d) => (d === 0 ? 'hoje' : d === 1 ? 'ontem' : `há ${d} dias`);

  function atualizarBadgeGes() {
    const n = pendGes();
    [['empresas', n], ['jovens', parados().length]].forEach(([rota, v]) => $$(`.app[data-role="gestor"] .nav__item[data-rota="${rota}"]`).forEach((a) => {
      let b = $('.nav__badge', a);
      if (!v) { if (b) b.remove(); return; }
      if (!b) { b = document.createElement('span'); b.className = 'nav__badge'; a.appendChild(b); }
      if (b.textContent === String(v)) return;
      b.textContent = v;
      if (!calmo) b.animate([{ transform: 'scale(1.5)' }, { transform: 'none' }], { duration: 400, easing: 'cubic-bezier(.34,1.56,.64,1)' });
    }));
    const s = $('.side__mg--ges span');
    if (s) s.textContent = n ? `${n} ${n === 1 ? 'pedido espera' : 'pedidos esperam'} tua conferência.` : 'Nenhum pedido esperando. Tudo em dia!';
  }

  /* ---------- Gestor · Visão geral ---------- */
  function mapaTerritorio() {
    const raio = (b) => 12 + Math.sqrt(b.jovens) * 3.6;
    return `<svg class="terr__mapa" viewBox="0 0 600 340" role="group" aria-label="Mapa dos bairros do PONTE">
      ${BAIRROS.map((b, i) => `<g class="terr__b ${b.alerta ? 'alerta' : ''} ${ges.perfil.territorio.has(b.id) ? '' : 'fora'}" tabindex="0" role="button" data-b="${b.id}" style="--i:${i}" aria-label="${b.nome}: ${b.jovens} jovens">
        <circle class="terr__halo" cx="${b.x}" cy="${b.y}" r="${raio(b) + 7}"/>
        <circle class="terr__c" cx="${b.x}" cy="${b.y}" r="${raio(b)}"/>
        <text x="${b.x}" y="${b.y + 7}" class="terr__n">${b.jovens}</text>
        <text x="${b.x}" y="${b.y + raio(b) + 19}" class="terr__l">${b.nome}</text>
      </g>`).join('')}
    </svg>`;
  }

  function infoBairro(b) {
    if (!b) {
      const ativos = BAIRROS.reduce((s, x) => s + x.ativos, 0), feitos = BAIRROS.reduce((s, x) => s + x.feitos, 0);
      return `<span class="terr__k">${ico('pin', 14)}Recife e região</span>
        <h2><b>${TOTAL_J}</b> jovens em ${BAIRROS.length} bairros</h2>
        <p>${ativos} se mexeram nas últimas duas semanas e já fizeram ${feitos} desafios. Escolha um bairro no mapa pra ver de perto.</p>
        <div class="terr__leg"><span><i></i>Tamanho: jovens no bairro</span><span><i class="al"></i>Precisa de atenção</span></div>`;
    }
    const pct = Math.round((b.ativos / b.jovens) * 100);
    return `<span class="terr__k">${ico('pin', 14)}${b.nome}</span>
      <h2><b>${b.jovens}</b> jovens</h2>
      <div class="terr__bar" style="--p:${pct / 100}"><i></i><span>${pct}% ativos</span></div>
      <dl class="terr__dl"><div><dt>Desafios feitos</dt><dd>${b.feitos}</dd></div><div><dt>Empresas</dt><dd>${b.emp}</dd></div><div><dt>Mais forte em</dt><dd><span class="chip chip--${b.forte}">${nomeCat[b.forte]}</span></dd></div></dl>
      ${b.alerta ? `<p class="terr__al">${ico('bolt', 15)}${b.alerta}</p>` : ''}
      <a class="btn btn--sm terr__ir" href="#/gestor/jovens" data-ver-bairro="${b.nome}">Ver jovens de ${b.nome} ${ico('arrow', 15)}</a>`;
  }

  const SEMANAS = [['3 nov', 18], ['10 nov', 22], ['17 nov', 19], ['24 nov', 27], ['1 dez', 31], ['8 dez', 29], ['15 dez', 36], ['Agora', 41]];
  function graficoSemanas() {
    const W = 520, H = 170, max = 45, px = (i) => 20 + i * ((W - 40) / (SEMANAS.length - 1)), py = (v) => H - 24 - (v / max) * (H - 44);
    const pts = SEMANAS.map(([, v], i) => [px(i), py(v)]);
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], m = (x1 - x0) / 2; d += `C${x0 + m} ${y0} ${x1 - m} ${y1} ${x1} ${y1}`; }
    return `<svg class="sem-l" viewBox="0 0 ${W} ${H}" id="semL" aria-label="Desafios concluídos por semana">
      ${[0, 15, 30, 45].map((v) => `<line class="sem-l__g" x1="20" x2="${W - 20}" y1="${py(v)}" y2="${py(v)}"/>`).join('')}
      <path class="sem-l__area" d="${d}L${pts.at(-1)[0]} ${H - 24}L${pts[0][0]} ${H - 24}Z"/>
      <path class="sem-l__linha" d="${d}" pathLength="1"/>
      <line class="sem-l__guia" id="semGuia" x1="0" x2="0" y1="14" y2="${H - 24}"/>
      ${pts.map(([x, y], i) => `<g class="sem-l__p" data-i="${i}" tabindex="0" role="img" aria-label="${SEMANAS[i][1]} desafios na semana de ${SEMANAS[i][0]}"><rect x="${x - 26}" y="0" width="52" height="${H}" fill="transparent"/><circle cx="${x}" cy="${y}" r="5.5"/><text x="${x}" y="${H - 4}">${SEMANAS[i][0]}</text></g>`).join('')}
    </svg>`;
  }

  function inicioGestor(page) {
    const p = ges.perfil, rede = redeJovens();
    const habRede = CATS.map(([k, n]) => [k, n, rede.reduce((s, j) => s + (j.hab.find((h) => h[0] === k)?.[1] || 0), 0)]).sort((a, b) => b[2] - a[2]);
    const maxH = habRede[0][2];
    const parc = parceirasTodas().length;
    const metas = [
      ['Jovens com o 1º desafio feito', 168, 250, 'jovens'],
      ['Empresas parceiras', parc, 10, 'empresas'],
      ['Habilidades comprovadas', 412, 600, 'selos'],
      ['Entregas com retorno em até 2 dias', 81, 90, '%'],
    ];
    page.innerHTML = `
      ${cabecalho(saudacao(), `Oi, ${primeiro(p.nome)}!`, `<b>${pendGes()} pedidos</b> esperam tua conferência e <b>${parados().length} jovens</b> estão parados há mais de duas semanas.`,
        `<a class="btn btn--main" href="#/gestor/relatorios">${ico('file', 18)}Ver relatório do mês</a>`)}
      <div class="g-top">
        <section class="terr reveal" style="--i:1">
          <div class="terr__info" id="tinfo" aria-live="polite">${infoBairro(null)}</div>
          <div class="terr__wrap">${mapaTerritorio()}</div>
        </section>
        <section class="card pede reveal" style="--i:2">
          <div class="dt__row ep-h"><h2 class="h2">Precisa de ti</h2><small class="funil__k">hoje</small></div>
          <ul class="pede__l" id="pede"></ul>
        </section>
      </div>
      <section class="metas reveal" style="--i:3" aria-label="Metas do semestre">
        ${metas.map(([t, v, m, u], i) => `<div class="meta" style="--p:${Math.min(1, v / m).toFixed(3)};--i:${i}"><span class="meta__t">${t}</span><b><span data-v="${v}">0</span>${u === '%' ? '%' : ''}<small> / ${m}${u === '%' ? '%' : ''}</small></b><i class="meta__bar"><em></em></i><small class="meta__f">${v >= m ? 'Meta batida!' : `Faltam ${m - v}${u === '%' ? ' pontos' : ` ${u}`}`}</small></div>`).join('')}
      </section>
      <div class="g-mid">
        <section class="card reveal" style="--i:4">
          <div class="dt__row ep-h"><h2 class="h2">Desafios concluídos por semana</h2><small class="funil__k" id="semLdica"></small></div>
          ${graficoSemanas()}
        </section>
        <section class="card reveal" style="--i:5">
          <div class="dt__row ep-h"><h2 class="h2">Habilidades da rede</h2><small class="funil__k">pontos somados</small></div>
          <ul class="hrede">${habRede.map(([k, n, v], i) => `<li style="--c:${corCat[k]};--w:${(v / maxH).toFixed(3)};--i:${i}"><span>${n}</span><em><b></b></em><strong>${v}</strong></li>`).join('')}</ul>
        </section>
      </div>`;

    const pede = () => {
      const itens = [
        [ges.fila.length, 'empresa', COR.azul, ges.fila.length === 1 ? 'empresa quer entrar no PONTE' : 'empresas querem entrar no PONTE', 'fila'],
        [ges.revisar.length, 'target', COR.laranja, ges.revisar.length === 1 ? 'desafio pra revisar antes de ir ao ar' : 'desafios pra revisar antes de ir ao ar', 'revisar'],
        [parados().length, 'clock', COR.rosa, parados().length === 1 ? 'jovem parado há mais de 14 dias' : 'jovens parados há mais de 14 dias', 'parados'],
      ].filter((x) => x[0]);
      $('#pede').innerHTML = itens.length ? itens.map(([n, ic, cor, txt, k], i) => `<li style="--c:${cor};--i:${i}"><a href="${k === 'parados' ? '#/gestor/jovens' : '#/gestor/empresas'}" data-pede="${k}">
        <span class="pede__n">${n}</span><span class="pede__t">${txt}</span><span class="pede__ico">${ico(ic, 18)}</span></a></li>`).join('')
        : `<li class="pede__ok">${vazioMini('Tudo em dia!', 'Nenhum pedido esperando por ti agora.')}</li>`;
    };
    pede();
    $('#pede').addEventListener('click', (e) => {
      const a = e.target.closest('[data-pede]');
      if (!a) return;
      if (a.dataset.pede === 'parados') { ges.abaJ = 'parado'; ges.bairro = 'todos'; } else ges.abaEmp = a.dataset.pede;
    });

    // mapa: passar o mouse (ou focar) num bairro mostra os números dele
    const info = $('#tinfo');
    let atual = null;
    const mostrar = (id) => {
      if (id === atual) return;
      atual = id;
      $$('.terr__b').forEach((g) => g.classList.toggle('on', g.dataset.b === id));
      $('.terr__mapa').classList.toggle('foco', !!id);
      info.innerHTML = infoBairro(BAIRROS.find((b) => b.id === id));
      if (!calmo) info.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.22,1,.36,1)' });
    };
    const mapa = $('.terr__mapa');
    let fixo = null;
    mapa.addEventListener('pointerover', (e) => { const g = e.target.closest('.terr__b'); if (g) mostrar(g.dataset.b); });
    mapa.addEventListener('pointerleave', () => mostrar(fixo));
    mapa.addEventListener('focusin', (e) => { const g = e.target.closest('.terr__b'); if (g) mostrar(g.dataset.b); });
    mapa.addEventListener('click', (e) => { const g = e.target.closest('.terr__b'); fixo = g && fixo !== g.dataset.b ? g.dataset.b : null; mostrar(fixo || (g && g.dataset.b)); });
    mapa.addEventListener('keydown', (e) => { const g = e.target.closest('.terr__b'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); fixo = g.dataset.b; mostrar(fixo); } });
    info.addEventListener('click', (e) => { const a = e.target.closest('[data-ver-bairro]'); if (a) { ges.bairro = a.dataset.verBairro; ges.abaJ = 'todos'; } });

    $$('.meta [data-v]').forEach((b, i) => setTimeout(() => contar(b, 0, +b.dataset.v, 900), calmo ? 0 : 300 + i * 120));

    // gráfico: passar o mouse mostra a semana
    const dica = $('#semLdica'), guia = $('#semGuia');
    const ver = (g) => {
      $$('.sem-l__p').forEach((x) => x.classList.toggle('on', x === g));
      if (!g) { dica.innerHTML = `<b>${SEMANAS.reduce((s, x) => s + x[1], 0)}</b> em 8 semanas`; guia.style.opacity = 0; return; }
      const [nome, v] = SEMANAS[+g.dataset.i], c = $('circle', g);
      guia.setAttribute('x1', c.getAttribute('cx')); guia.setAttribute('x2', c.getAttribute('cx')); guia.style.opacity = 1;
      dica.innerHTML = `<b>${v}</b> desafios ${nome === 'Agora' ? 'nesta semana' : `na semana de ${nome}`}`;
    };
    const sl = $('#semL');
    sl.addEventListener('pointerover', (e) => ver(e.target.closest('.sem-l__p')));
    sl.addEventListener('focusin', (e) => ver(e.target.closest('.sem-l__p')));
    sl.addEventListener('pointerleave', () => ver(null));
    sl.addEventListener('focusout', () => ver(null));
    ver(null);
  }

  /* ---------- Gestor · Jovens ---------- */
  function linhaJovem(j, i) {
    const st = situacaoJ(j), dias = ges.ult[j.id], toque = ges.toques.has(j.id);
    const stTxt = { novo: 'Chegou agora', parado: `Parado ${quando(dias)}`, ativo: `Ativo ${quando(dias)}` }[st];
    return `<article class="gj gj--${st}" style="--i:${i}" data-j="${j.id}">
      ${avJ(j, 'gj__av')}
      <div class="gj__id"><b>${esc(j.nome)}</b><small>${ico('pin', 13)}${esc(j.bairro)} · nível ${j.nivel}</small></div>
      <div class="gj__hab" aria-label="Habilidades">${j.hab.map(([k, v]) => `<span style="--c:${corCat[k]};--v:${v}%" title="${nomeCat[k]}: ${v}%"><i></i></span>`).join('')}</div>
      <div class="gj__num"><b>${j.feitos}</b><small>${j.feitos === 1 ? 'desafio' : 'desafios'}</small></div>
      <span class="gj__st"><i></i>${stTxt}</span>
      <div class="gj__acts">
        <button class="btn btn--sm btn--ghost" data-pass="${j.id}">${ico('pass', 16)}Ver Pass</button>
        ${toque ? `<span class="gj__ok">${ico('check', 15)}Toque enviado</span>` : `<button class="btn btn--sm ${st === 'ativo' ? 'btn--ghost' : 'btn--main'}" data-toque="${j.id}">${ico('send', 15)}Dar um toque</button>`}
      </div>
    </article>`;
  }

  function modalToque(lista, depois) {
    const um = lista.length === 1, j = lista[0];
    const RAP = um
      ? [`Oi, ${primeiro(j.nome)}! Tem desafio novo perto de ti, em ${j.bairro}.`, 'Sentimos tua falta! Bora ver os desafios da semana?', 'Travou em algum desafio? Me chama que eu te ajudo.']
      : ['Tem desafio novo no teu bairro esta semana!', 'Sentimos tua falta! Bora ver os desafios da semana?', 'Travou em algum desafio? Me chama que eu te ajudo.'];
    const m = abrirModal(`
      <button class="modal__x" data-fechar aria-label="Fechar">${ico('close', 20)}</button>
      <span class="modal__k" style="--c:${COR.verde}"><i></i>${um ? `Para ${esc(j.nome)}` : `Para ${lista.length} jovens parados`}</span>
      <h2 class="modal__t">Dar um toque</h2>
      <p class="modal__sub">Uma mensagem curta e carinhosa costuma trazer o jovem de volta.</p>
      ${um ? '' : `<div class="toque__avs">${lista.slice(0, 7).map((x) => avJ(x)).join('')}${lista.length > 7 ? `<span class="av">+${lista.length - 7}</span>` : ''}</div>`}
      <label class="campo"><span>Mensagem</span>
        <textarea id="tmsg" rows="3" maxlength="240" placeholder="Escreva do teu jeito."></textarea>
        <span class="rap">${RAP.map((r) => `<button type="button" class="rap__b">${ico('plus', 14)}${r}</button>`).join('')}</span>
        <small class="campo__info"><span class="erro" id="etmsg"></span><span id="ntmsg">0/240</span></small>
      </label>
      <div class="toggles" id="tcanal" role="group" aria-label="Por onde enviar"><button type="button" class="tg" data-k="app" aria-pressed="true">${ico('check', 14)}<span>No app</span></button><button type="button" class="tg" data-k="zap" aria-pressed="true">${ico('check', 14)}<span>WhatsApp</span></button></div>
      <div class="modal__acts"><button type="button" class="btn btn--ghost" data-fechar>Cancelar</button><button type="button" class="btn btn--main" id="tenviar">${ico('send', 18)}Enviar toque</button></div>`, 'Dar um toque');
    const el = m.el, tx = $('#tmsg', el);
    const n = () => { $('#ntmsg', el).textContent = `${tx.value.length}/240`; $('#etmsg', el).textContent = ''; };
    tx.addEventListener('input', n);
    $$('.rap__b', el).forEach((b) => b.addEventListener('click', () => { tx.value = b.textContent.trim(); n(); tx.focus(); }));
    $$('#tcanal .tg', el).forEach((b) => b.addEventListener('click', () => b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'))));
    $('#tenviar', el).addEventListener('click', () => {
      if (tx.value.trim().length < 5) { $('#etmsg', el).textContent = 'Escreva a mensagem ou escolha uma sugestão.'; sacudir(tx); tx.focus(); return; }
      if (!$('#tcanal .tg[aria-pressed="true"]', el)) { $('#etmsg', el).textContent = 'Escolha por onde enviar.'; sacudir($('#tcanal', el)); return; }
      lista.forEach((x) => ges.toques.add(x.id));
      m.fechar();
      avisar(um ? `Toque enviado para <b>${primeiro(j.nome)}</b>.` : `Toque enviado para <b>${lista.length} jovens</b>.`, 'send');
      depois();
    });
  }

  function paginaJovensGes(page) {
    const abas = [['todos', 'Todos'], ['parado', 'Precisam de atenção'], ['novo', 'Chegaram agora']];
    page.innerHTML = `
      ${cabecalho('Jovens', 'Quem está no PONTE', 'Acompanhe cada jovem do território e dê um toque em quem sumiu.',
        `<label class="busca">${ico('search', 20)}<input id="gbusca" type="search" placeholder="Buscar por nome" aria-label="Buscar jovens" value="${esc(ges.busca)}"></label>`)}
      <div class="seg reveal" style="--i:1" role="tablist" aria-label="Situação dos jovens">
        <span class="seg__ink"></span>
        ${abas.map(([k, n]) => `<button class="seg__b" role="tab" data-aba="${k}" aria-selected="${ges.abaJ === k}">${n}<span class="seg__n" data-n="${k}"></span></button>`).join('')}
      </div>
      <div class="filters reveal" style="--i:2" role="group" aria-label="Filtrar por bairro" id="gbairros"></div>
      <div id="gaviso"></div>
      <div class="gjs" id="gjs"></div>`;
    const desenhar = () => {
      if (!$('#gjs')) return;
      atualizarBadgeGes();
      const rede = redeJovens(), q = ges.busca.trim().toLowerCase();
      abas.forEach(([k]) => { $(`[data-n="${k}"]`).textContent = k === 'todos' ? rede.length : (k === 'parado' ? parados().length : rede.filter((j) => situacaoJ(j) === k).length) || ''; });
      const temB = [...new Set(rede.map((j) => j.bairro))].sort((a, b) => a.localeCompare(b));
      if (ges.bairro !== 'todos' && !temB.includes(ges.bairro)) temB.push(ges.bairro);
      $('#gbairros').innerHTML = `<span class="filters__ink"></span>` + ['todos', ...temB].map((b) => `<button class="fchip" data-f="${esc(b)}" aria-pressed="${ges.bairro === b}">${b === 'todos' ? 'Todos os bairros' : esc(b)}</button>`).join('');
      requestAnimationFrame(() => moverInk($('#gbairros .filters__ink'), $('#gbairros .fchip[aria-pressed="true"]')));
      const ordem = { parado: 0, novo: 1, ativo: 2 };
      const lista = rede.filter((j) => (ges.abaJ === 'todos' || (ges.abaJ === 'parado' ? situacaoJ(j) === 'parado' : situacaoJ(j) === ges.abaJ))
        && (ges.bairro === 'todos' || j.bairro === ges.bairro) && (!q || j.nome.toLowerCase().includes(q)))
        .sort((a, b) => ordem[situacaoJ(a)] - ordem[situacaoJ(b)] || ges.ult[b.id] - ges.ult[a.id]);
      const semToque = lista.filter((j) => situacaoJ(j) === 'parado' && !ges.toques.has(j.id));
      $('#gaviso').innerHTML = ges.abaJ === 'parado' && semToque.length > 1
        ? `<div class="gaviso reveal"><span>${ico('clock', 18)}<b>${semToque.length} jovens</b> estão sem entrar há mais de 14 dias.</span><button class="btn btn--sm btn--main" id="toqueTodos">${ico('send', 15)}Dar um toque em todos</button></div>` : '';
      const b = bairroDe(ges.bairro);
      const vz = q ? [`Ninguém com “${esc(ges.busca)}”.`, 'Confira o nome ou tente outro bairro.', '<button class="btn btn--dark" data-limpar>Limpar busca</button>']
        : ges.abaJ === 'parado' ? ['Ninguém parado por aqui!', b ? `Os jovens de ${b.nome} estão se mexendo.` : 'Todo mundo se mexeu nas últimas duas semanas.', '']
          : ['Ninguém nesse filtro.', 'Troque o bairro ou a aba.', ''];
      $('#gjs').innerHTML = lista.length ? lista.map(linhaJovem).join('') : vazioMini(...vz);
    };
    desenhar();
    const segInk = $('.seg__ink');
    requestAnimationFrame(() => moverInk(segInk, $('.seg__b[aria-selected="true"]')));
    $('.seg').addEventListener('click', (e) => {
      const b = e.target.closest('.seg__b');
      if (!b) return;
      ges.abaJ = b.dataset.aba;
      $$('.seg__b').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
      moverInk(segInk, b);
      desenhar();
    });
    $('#gbairros').addEventListener('click', (e) => { const b = e.target.closest('.fchip'); if (b) { ges.bairro = b.dataset.f; desenhar(); } });
    let t;
    $('#gbusca').addEventListener('input', (e) => { clearTimeout(t); t = setTimeout(() => { ges.busca = e.target.value; desenhar(); }, 160); });
    page.addEventListener('click', (e) => {
      if (e.target.closest('[data-limpar]')) { ges.busca = ''; $('#gbusca').value = ''; desenhar(); return; }
      const ps = e.target.closest('[data-pass]');
      if (ps) { modalPass(redeJovens().find((j) => j.id === +ps.dataset.pass), false); return; }
      const tq = e.target.closest('[data-toque]');
      if (tq) { modalToque([redeJovens().find((j) => j.id === +tq.dataset.toque)], desenhar); return; }
      if (e.target.closest('#toqueTodos')) modalToque(parados().filter((j) => ges.bairro === 'todos' || j.bairro === ges.bairro), desenhar);
    });
  }

  /* ---------- Gestor · Empresas ---------- */
  function cartaoFila(f, i) {
    return `<article class="fila" style="--i:${i}" data-f="${f.id}">
      <div class="fila__top"><span class="av av--emp">${iniciais(f.nome)}</span><div><b>${esc(f.nome)}</b><small>${esc(f.ramo)} · ${ico('pin', 13)}${esc(f.bairro)}</small></div><span class="fila__q">${ico('clock', 14)}${f.desde}</span></div>
      <p class="fila__nota">“${esc(f.nota)}”<small>${esc(f.resp)}, responsável</small></p>
      <div class="fila__quer"><small>Quer jovens com</small>${f.quer.map((k) => `<span class="chip chip--${k}">${nomeCat[k]}</span>`).join('')}</div>
      <ul class="docs">${DOCS.map(([k, n]) => `<li><button type="button" class="doc" data-doc="${k}" aria-pressed="${!!f.docs[k]}"><i>${ico('check', 14)}</i>${n}</button></li>`).join('')}</ul>
      <span class="erro fila__erro"></span>
      <div class="fila__acts"><button class="btn btn--sm btn--ghost" data-recusar="${f.id}">Recusar</button><button class="btn btn--sm btn--main" data-aceitar="${f.id}">${ico('check', 16)}Aprovar empresa</button></div>
    </article>`;
  }

  function cartaoRevisao(d, i) {
    const ok = CHECK_REV.filter(([k]) => d.checks[k]).length;
    return `<article class="rev ch--${d.cat}" style="--i:${i}" data-r="${d.id}">
      <div class="rev__band ch__band"><span class="ch__ico">${ico(ICONE_CAT[d.cat], 110)}</span><small>${esc(d.emp)} · ${nomeCat[d.cat]}</small><h3>${esc(d.titulo)}</h3><span class="rev__meta">${ico('clock', 14)}${esc(d.carga)} · +${d.xp} XP</span></div>
      <div class="rev__body">
        <p class="rev__res">${esc(d.resumo)}</p>
        ${d.alertas.length ? `<div class="rev__al"><b>${ico('bolt', 16)}O PONTE notou</b><ul>${d.alertas.map((a) => `<li>${esc(a)}</li>`).join('')}</ul></div>` : `<div class="rev__al rev__al--ok"><b>${ico('check', 16)}Nada estranho por aqui</b></div>`}
        <div class="rev__ck"><div class="rev__ckh"><b>Antes de liberar</b><small><span data-ok>${ok}</span> de ${CHECK_REV.length}</small></div>
          ${CHECK_REV.map(([k, n]) => `<button type="button" class="doc" data-ck="${k}" aria-pressed="${!!d.checks[k]}"><i>${ico('check', 14)}</i>${n}</button>`).join('')}
        </div>
        <span class="erro fila__erro"></span>
        <div class="fila__acts"><button class="btn btn--sm btn--ghost" data-mudar="${d.id}">${ico('edit', 15)}Pedir mudança</button><button class="btn btn--sm btn--main" data-liberar="${d.id}">${ico('sparkle', 16)}Liberar pro ar</button></div>
      </div>
    </article>`;
  }

  function cartaoParceira(p, i) {
    return `<article class="parc ${p.nova ? 'parc--nova' : ''}" style="--i:${i}">
      <div class="parc__top"><span class="av av--emp">${iniciais(p.nome)}</span><div><b>${esc(p.nome)}</b><small>${esc(p.ramo)} · ${esc(p.bairro)}</small></div></div>
      ${p.nova ? `<p class="parc__nova">${ico('sparkle', 15)}Acabou de entrar. Ajude a publicar o primeiro desafio.</p>` : `<div class="parc__nota">${estrelas(Math.round(p.nota), 15)}<b>${String(p.nota).replace('.', ',')}</b></div>`}
      <dl class="parc__dl"><div><dt>Desafios</dt><dd>${p.desafios}</dd></div><div><dt>Jovens</dt><dd>${p.jovens}</dd></div><div class="${p.alerta ? 'lento' : ''}"><dt>Responde em</dt><dd>${p.resp}</dd></div></dl>
      ${p.alerta ? `<p class="parc__al">${ico('clock', 14)}Demora pra dar retorno aos jovens</p>` : ''}
    </article>`;
  }

  function modalMotivo(titulo, sub, rotuloBtn, opcoes, feito) {
    const m = abrirModal(`
      <button class="modal__x" data-fechar aria-label="Fechar">${ico('close', 20)}</button>
      <h2 class="modal__t">${titulo}</h2>
      <p class="modal__sub">${sub}</p>
      <label class="campo"><span>Mensagem pra empresa</span>
        <textarea id="mmot" rows="3" maxlength="300" placeholder="Explique o motivo com calma."></textarea>
        <span class="rap">${opcoes.map((r) => `<button type="button" class="rap__b">${ico('plus', 14)}${r}</button>`).join('')}</span>
        <small class="campo__info"><span class="erro" id="emmot"></span><span id="nmmot">0/300</span></small>
      </label>
      <div class="modal__acts"><button type="button" class="btn btn--ghost" data-fechar>Cancelar</button><button type="button" class="btn btn--main" id="mok">${ico('send', 18)}${rotuloBtn}</button></div>`, titulo);
    const el = m.el, tx = $('#mmot', el);
    const n = () => { $('#nmmot', el).textContent = `${tx.value.length}/300`; $('#emmot', el).textContent = ''; };
    tx.addEventListener('input', n);
    $$('.rap__b', el).forEach((b) => b.addEventListener('click', () => { tx.value = (tx.value.trim() ? tx.value.trim() + ' ' : '') + b.textContent.trim(); n(); tx.focus(); }));
    $('#mok', el).addEventListener('click', () => {
      if (tx.value.trim().length < 10) { $('#emmot', el).textContent = 'Escreva o motivo, com pelo menos 10 letras.'; sacudir(tx); tx.focus(); return; }
      m.fechar();
      feito(tx.value.trim());
    });
  }

  function paginaEmpresasGes(page) {
    const abas = [['fila', 'Querem entrar'], ['revisar', 'Desafios pra revisar'], ['parceiras', 'Parceiras']];
    page.innerHTML = `
      ${cabecalho('Empresas', 'Quem oferece desafios', 'Confira as empresas novas e cada desafio antes de ele chegar aos jovens.')}
      <div class="seg reveal" style="--i:1" role="tablist" aria-label="Empresas">
        <span class="seg__ink"></span>
        ${abas.map(([k, n]) => `<button class="seg__b" role="tab" data-aba="${k}" aria-selected="${ges.abaEmp === k}">${n}<span class="seg__n" data-n="${k}"></span></button>`).join('')}
      </div>
      <div id="gemp"></div>`;
    const desenhar = () => {
      if (!$('#gemp')) return;
      $('[data-n="fila"]').textContent = ges.fila.length || '';
      $('[data-n="revisar"]').textContent = ges.revisar.length || '';
      $('[data-n="parceiras"]').textContent = parceirasTodas().length;
      const box = $('#gemp');
      if (ges.abaEmp === 'fila') box.innerHTML = ges.fila.length ? `<div class="filas">${ges.fila.map(cartaoFila).join('')}</div>` : vazioMini('Ninguém na fila.', 'Quando uma empresa pedir pra entrar, ela aparece aqui.', '');
      else if (ges.abaEmp === 'revisar') box.innerHTML = ges.revisar.length ? `<div class="revs">${ges.revisar.map(cartaoRevisao).join('')}</div>` : vazioMini('Nenhum desafio pra revisar.', 'Os desafios liberados já estão no ar para os jovens.', '<a class="btn btn--main" href="#/gestor">Voltar pra visão geral</a>');
      else box.innerHTML = `<div class="parcs">${parceirasTodas().sort((a, b) => !!b.nova - !!a.nova || b.jovens - a.jovens).map(cartaoParceira).join('')}</div>`;
    };
    desenhar();
    const segInk = $('.seg__ink');
    requestAnimationFrame(() => moverInk(segInk, $('.seg__b[aria-selected="true"]')));
    const irAba = (k) => {
      ges.abaEmp = k;
      const b = $(`.seg__b[data-aba="${k}"]`);
      $$('.seg__b').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
      moverInk(segInk, b);
      desenhar();
    };
    $('.seg').addEventListener('click', (e) => { const b = e.target.closest('.seg__b'); if (b) irAba(b.dataset.aba); });

    const carimbar = (card, txt, depois) => {
      card.insertAdjacentHTML('beforeend', `<span class="carimbo bate" aria-hidden="true">${txt}</span>`);
      setTimeout(() => { const r = card.getBoundingClientRect(); confete(r.left + r.width * .7, r.top + 60, 50); }, calmo ? 0 : 330);
      let feito = false;
      const fim = () => { if (!feito) { feito = true; depois(); } };
      setTimeout(() => {
        if (calmo) { fim(); return; }
        card.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(20px) scale(.96)' }], { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' }).onfinish = fim;
        setTimeout(fim, 450); // garantia caso o fim da animação não dispare
      }, calmo ? 0 : 1500);
    };
    const erro = (card, txt) => { const e = $('.fila__erro', card); e.textContent = txt; sacudir(card); };

    $('#gemp').addEventListener('click', (e) => {
      const doc = e.target.closest('.doc');
      if (doc) {
        const card = doc.closest('[data-f], [data-r]'), on = doc.getAttribute('aria-pressed') !== 'true';
        doc.setAttribute('aria-pressed', String(on));
        $('.fila__erro', card).textContent = '';
        if (card.dataset.f) ges.fila.find((x) => x.id === card.dataset.f).docs[doc.dataset.doc] = on;
        else {
          const d = ges.revisar.find((x) => x.id === +card.dataset.r);
          d.checks[doc.dataset.ck] = on;
          $('[data-ok]', card).textContent = CHECK_REV.filter(([k]) => d.checks[k]).length;
        }
        if (on && !calmo) $('i', doc).animate([{ transform: 'scale(.4)' }, { transform: 'scale(1.25)' }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.34,1.56,.64,1)' });
        return;
      }
      const ac = e.target.closest('[data-aceitar]');
      if (ac) {
        const f = ges.fila.find((x) => x.id === ac.dataset.aceitar), card = ac.closest('.fila');
        const falta = DOCS.filter(([k]) => !f.docs[k]).map(([, n]) => n.toLowerCase());
        if (falta.length) { erro(card, `Antes de aprovar, falta: ${falta.join(', ')}.`); return; }
        ac.disabled = true;
        avisar(`<b>${esc(f.nome)}</b> agora é parceira do PONTE.`, 'medal');
        carimbar(card, 'Parceira', () => {
          ges.fila = ges.fila.filter((x) => x !== f);
          const bb = bairroDe(f.bairro); if (bb) bb.emp++;
          ges.parceiras.unshift({ nome: f.nome, bairro: f.bairro, ramo: f.ramo, nota: 0, desafios: 0, jovens: 0, resp: '—', nova: true });
          atualizarBadgeGes(); desenhar();
        });
        return;
      }
      const rc = e.target.closest('[data-recusar]');
      if (rc) {
        const f = ges.fila.find((x) => x.id === rc.dataset.recusar);
        modalMotivo(`Recusar ${esc(f.nome)}?`, 'A empresa recebe tua mensagem e pode pedir de novo depois.', 'Recusar e avisar',
          ['Não conseguimos confirmar o CNPJ.', 'O endereço fica fora do território do programa.', 'Os desafios propostos parecem trabalho, não aprendizado.'], () => {
            ges.fila = ges.fila.filter((x) => x !== f);
            avisar(`${esc(f.nome)} foi avisada.`, 'send');
            atualizarBadgeGes(); desenhar();
          });
        return;
      }
      const lb = e.target.closest('[data-liberar]');
      if (lb) {
        const d = ges.revisar.find((x) => x.id === +lb.dataset.liberar), card = lb.closest('.rev');
        const falta = CHECK_REV.filter(([k]) => !d.checks[k]).length;
        if (falta) { erro(card, falta === 1 ? 'Confira o último item antes de liberar.' : `Confira os ${falta} itens antes de liberar.`); return; }
        lb.disabled = true;
        if (!DESAFIOS.some((x) => x.id === d.id)) DESAFIOS.unshift({ id: d.id, cat: d.cat, catNome: nomeCat[d.cat], titulo: d.titulo, emp: d.emp, ini: iniciais(d.emp), dias: d.dias, xp: d.xp, nivel: d.nivel, modo: d.modo, resumo: d.resumo, tarefas: d.tarefas, entrega: d.entrega });
        avisar(`<b>${esc(d.titulo)}</b> está no ar para os jovens.`, 'sparkle');
        carimbar(card, 'No ar', () => { ges.revisar = ges.revisar.filter((x) => x !== d); atualizarBadgeGes(); desenhar(); });
        return;
      }
      const md = e.target.closest('[data-mudar]');
      if (md) {
        const d = ges.revisar.find((x) => x.id === +md.dataset.mudar);
        modalMotivo('Pedir mudança', `A ${esc(d.emp)} recebe teu pedido e reenvia o desafio ajustado.`, 'Enviar pedido',
          ['Divida em turnos de até 4 horas.', 'Tire a parte de mexer com dinheiro sozinho.', 'Diga o que o jovem vai aprender com isso.'], () => {
            ges.revisar = ges.revisar.filter((x) => x !== d);
            avisar(`Pedido de mudança enviado para <b>${esc(d.emp)}</b>.`, 'send');
            atualizarBadgeGes(); desenhar();
          });
      }
    });
  }

  /* ---------- Gestor · Relatórios ---------- */
  function paginaRelatorios(page) {
    const PER = { mes: ['Dezembro de 2026', 1], semestre: ['2º semestre de 2026', 4.6] };
    let ordem = ['jovens', -1];
    const linhas = () => {
      return BAIRROS.map((b) => ({ ...b, feitosP: Math.round(b.feitos * (ges.periodo === 'mes' ? .38 : 1)), pct: Math.round((b.ativos / b.jovens) * 100) }));
    };
    page.innerHTML = `
      ${cabecalho('Relatórios', 'O PONTE em números', 'Um resumo pronto pra mostrar a parceiros, à escola ou a quem apoia o programa.',
        `<button class="btn btn--ghost" id="copiar">${ico('link', 18)}Copiar resumo</button><button class="btn btn--main" id="imprimir">${ico('file', 18)}Imprimir ou salvar PDF</button>`)}
      <div class="mseg mseg--p reveal" style="--i:1" id="rper" role="tablist" aria-label="Período do relatório"><span class="mseg__ink"></span><button class="mseg__b" role="tab" data-per="mes" aria-selected="${ges.periodo === 'mes'}">Este mês</button><button class="mseg__b" role="tab" data-per="semestre" aria-selected="${ges.periodo === 'semestre'}">Semestre</button></div>
      <article class="rel reveal" style="--i:2" id="rel"></article>`;
    const desenhar = () => {
      const [nomeP, k] = PER[ges.periodo], ls = linhas(k);
      const feitos = ls.reduce((s, b) => s + b.feitosP, 0), ativos = BAIRROS.reduce((s, b) => s + b.ativos, 0);
      const novos = Math.round(23 * k), selos = Math.round(96 * k), emps = parceirasTodas().filter((p) => !p.nova).length;
      const [campo, dir] = ordem;
      const ord = [...ls].sort((a, b) => (typeof a[campo] === 'string' ? a[campo].localeCompare(b[campo]) : a[campo] - b[campo]) * dir);
      const rede = redeJovens();
      const habs = CATS.map(([c, n]) => [c, n, Math.round(rede.filter((j) => j.hab.some((h) => h[0] === c)).length * 6.5 * k)]).sort((a, b) => b[2] - a[2]);
      const maxH = habs[0][2];
      const falas = MEUS.flatMap((d) => d.entregas.filter((e) => e.status === 'aprovada' && e.retorno).map((e) => [e.retorno, emp.perfil.nome, jovemDe(e.jovem).nome])).concat(estado.concluidos.map((c) => [c.retorno, c.emp, estado.perfil.nome])).slice(0, 3);
      const cab = (c, n) => `<th scope="col"><button data-ord="${c}" aria-sort="${campo === c ? (dir > 0 ? 'ascending' : 'descending') : 'none'}">${n}${campo === c ? ico('chev', 14) : ''}</button></th>`;
      $('#rel').innerHTML = `
        <header class="rel__cab"><span class="rel__marca">${logo()}<b>PONTE</b></span><div><small>Relatório do programa</small><h2>${nomeP}</h2><span>${esc(ges.perfil.org)} · Recife e região</span></div></header>
        <p class="rel__lead">Em ${ges.periodo === 'mes' ? 'dezembro' : 'seis meses'}, <b>${feitos} desafios</b> foram concluídos por jovens de <b>${BAIRROS.length} bairros</b>. ${ativos} dos ${TOTAL_J} jovens se mexeram nas últimas duas semanas, e <b>${selos} habilidades</b> foram comprovadas por empresas do território.</p>
        <div class="rel__nums">${[[feitos, 'desafios concluídos'], [novos, 'jovens novos'], [selos, 'habilidades comprovadas'], [emps, 'empresas parceiras']].map(([v, t]) => `<div><b data-v="${v}">${v}</b><small>${t}</small></div>`).join('')}</div>
        <h3 class="rel__h">Por bairro</h3>
        <div class="rel__tab"><table><thead><tr>${cab('nome', 'Bairro')}${cab('jovens', 'Jovens')}${cab('pct', 'Ativos')}${cab('feitosP', 'Desafios')}${cab('emp', 'Empresas')}</tr></thead>
          <tbody>${ord.map((b) => `<tr class="${b.alerta ? 'al' : ''}"><th scope="row">${b.nome}${b.alerta ? `<span class="rel__dot" title="${esc(b.alerta)}"></span>` : ''}</th><td>${b.jovens}</td><td><span class="rel__pct" style="--p:${b.pct / 100}"><i></i>${b.pct}%</span></td><td>${b.feitosP}</td><td>${b.emp}</td></tr>`).join('')}</tbody></table></div>
        <div class="rel__duo">
          <div><h3 class="rel__h">Habilidades comprovadas</h3><ul class="hrede hrede--rel">${habs.map(([c, n, v], i) => `<li style="--c:${corCat[c]};--w:${(v / maxH).toFixed(3)};--i:${i}"><span>${n}</span><em><b></b></em><strong>${v}</strong></li>`).join('')}</ul></div>
          <div><h3 class="rel__h">O que as empresas disseram</h3>${falas.map(([t, e, j]) => `<blockquote class="rel__q">“${esc(t)}”<cite>${esc(e)}, sobre ${esc(primeiro(j))}</cite></blockquote>`).join('')}</div>
        </div>
        <footer class="rel__pe"><span>Gerado pelo PONTE em ${hojeTxt()}</span><span>Bairros que pedem atenção: ${BAIRROS.filter((b) => b.alerta).map((b) => b.nome).join(' e ')}</span></footer>`;
    };
    desenhar();
    const ink = $('#rper .mseg__ink');
    requestAnimationFrame(() => moverInk(ink, $('#rper .mseg__b[aria-selected="true"]')));
    $('#rper').addEventListener('click', (e) => {
      const b = e.target.closest('.mseg__b');
      if (!b || b.dataset.per === ges.periodo) return;
      ges.periodo = b.dataset.per;
      $$('#rper .mseg__b').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
      moverInk(ink, b);
      desenhar();
      $$('#rel [data-v]').forEach((el) => contar(el, 0, +el.dataset.v, 700));
    });
    $('#rel').addEventListener('click', (e) => {
      const b = e.target.closest('[data-ord]');
      if (!b) return;
      ordem = ordem[0] === b.dataset.ord ? [ordem[0], -ordem[1]] : [b.dataset.ord, b.dataset.ord === 'nome' ? 1 : -1];
      desenhar();
      $(`[data-ord="${ordem[0]}"]`, $('#rel')).focus();
    });
    $('#imprimir').addEventListener('click', () => window.print());
    $('#copiar').addEventListener('click', async () => {
      const txt = `${$('.rel__cab h2').textContent} · ${$('.rel__lead').textContent}`;
      try { await navigator.clipboard.writeText(txt); avisar('Resumo copiado. É só colar onde quiser.', 'check'); }
      catch { avisar('Não deu pra copiar automaticamente. Selecione o texto do relatório e copie.', 'close'); }
    });
  }

  /* ---------- Gestor · Meu perfil ---------- */
  function paginaPerfilGes(page) {
    const p = ges.perfil;
    const AV = [['fila', 'Empresa nova na fila', 'Quando uma empresa pedir pra entrar'], ['parados', 'Jovens parados', 'Quando alguém completar 14 dias sem entrar'], ['semana', 'Resumo da semana', 'Toda segunda, com os números do território']];
    page.innerHTML = `
      ${cabecalho('Meu perfil', 'Quem coordena o PONTE', 'Os jovens e as empresas veem esses dados quando precisam falar contigo.')}
      <div class="pf">
        <aside class="pf-id pf-id--ges reveal" style="--i:1">
          <div class="pf-id__topo"><span class="pf-id__crab">${logo()}</span></div>
          <span class="pf-id__av" style="--p:1"><span class="av" id="pini">${iniciais(p.nome)}</span></span>
          <h2 class="pf-id__nome" id="pnome">${esc(p.nome)}</h2>
          <p class="pf-id__local">${ico('gestor', 16)}<span id="porg">${esc(p.org)}</span></p>
          <span class="pf-id__nivel">${ico('pin', 15)}<span id="pterr">${p.territorio.size}</span>&nbsp;bairros no território</span>
          <div class="pf-id__num">
            <div><b>${TOTAL_J}</b><small>jovens</small></div>
            <div><b>${parceirasTodas().length}</b><small>empresas</small></div>
            <div><b>${BAIRROS.reduce((s, b) => s + b.feitos, 0)}</b><small>desafios</small></div>
          </div>
          <a class="btn btn--dark pf-id__pass" href="#/gestor/relatorios">${ico('file', 18)}Ver relatório</a>
        </aside>
        <form class="pf-form" id="pform" novalidate>
          <section class="card reveal" style="--i:2">
            ${secaoF('gestor', COR.verde, 'Contato', 'Como os jovens e as empresas te encontram.')}
            <div class="pf-duo">
              <label class="campo"><span>Teu nome</span><input id="f-nome" value="${esc(p.nome)}" maxlength="50" autocomplete="name"><span class="erro" id="e-nome"></span></label>
              <label class="campo"><span>Cargo</span><input id="f-cargo" value="${esc(p.cargo)}" maxlength="60"></label>
            </div>
            <div class="pf-duo">
              <label class="campo"><span>Instituição</span><input id="f-org" value="${esc(p.org)}" maxlength="60" autocomplete="organization"><span class="erro" id="e-org"></span></label>
              <label class="campo"><span>Telefone</span><input id="f-fone" value="${esc(p.fone)}" maxlength="20" inputmode="tel" autocomplete="tel"></label>
            </div>
          </section>
          <section class="card reveal" style="--i:3">
            ${secaoF('pin', COR.laranja, 'Território', 'Os bairros que tu acompanha. Eles aparecem no teu mapa.')}
            <div class="toggles" id="f-terr">${BAIRROS.map((b) => `<button type="button" class="tg" data-k="${b.id}" aria-pressed="${p.territorio.has(b.id)}">${ico('check', 14)}<span>${b.nome}</span></button>`).join('')}</div>
            <span class="erro" id="e-terr"></span>
          </section>
          <section class="card reveal" style="--i:4">
            ${secaoF('bell', COR.azul, 'Avisos', 'Escolha o que chega pra ti.')}
            ${AV.map(([k, t, sub]) => `<label class="sw"><span><b>${t}</b><small>${sub}</small></span><input type="checkbox" data-av="${k}" ${p.avisos[k] ? 'checked' : ''}><i></i></label>`).join('')}
          </section>
        </form>
      </div>
      <div class="salvar" id="salvar" hidden>
        <span>${ico('edit', 18)}Tu tem alterações não salvas</span>
        <div><button type="button" class="btn btn--sm salvar__des" id="descartar">Descartar</button><button type="button" class="btn btn--main btn--sm" id="gravar">Salvar alterações</button></div>
      </div>`;
    const ler = () => ({
      nome: $('#f-nome').value.trim(), cargo: $('#f-cargo').value.trim(), org: $('#f-org').value.trim(), fone: $('#f-fone').value.trim(),
      territorio: $$('#f-terr .tg[aria-pressed="true"]').map((b) => b.dataset.k).sort(),
      avisos: Object.fromEntries($$('[data-av]').map((i) => [i.dataset.av, i.checked])),
    });
    const inicial = JSON.stringify({ nome: p.nome, cargo: p.cargo, org: p.org, fone: p.fone, territorio: [...p.territorio].sort(), avisos: p.avisos });
    const mudou = () => {
      const v = ler();
      $('#pnome').textContent = v.nome || 'Teu nome';
      $('#porg').textContent = v.org || 'Instituição';
      $('#pini').textContent = v.nome ? iniciais(v.nome) : '?';
      $('#pterr').textContent = v.territorio.length;
      $('#salvar').hidden = JSON.stringify(v) === inicial;
    };
    $('#pform').addEventListener('input', mudou);
    $('#pform').addEventListener('change', mudou);
    $$('#f-terr .tg').forEach((b) => b.addEventListener('click', () => {
      b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
      $('#e-terr').textContent = '';
      if (!calmo) b.animate([{ transform: 'scale(.9)' }, { transform: 'scale(1.06)' }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.34,1.56,.64,1)' });
      mudou();
    }));
    $('#descartar').addEventListener('click', () => { paginaPerfilGes(page); avisar('Alterações descartadas.', 'close'); });
    $('#gravar').addEventListener('click', () => {
      const v = ler();
      if (!v.nome) { $('#e-nome').textContent = 'Escreva teu nome para salvar.'; $('#f-nome').focus(); return; }
      if (!v.org) { $('#e-org').textContent = 'Escreva o nome da instituição.'; $('#f-org').focus(); return; }
      if (!v.territorio.length) { $('#e-terr').textContent = 'Escolha pelo menos um bairro.'; sacudir($('#f-terr')); return; }
      Object.assign(p, { ...v, territorio: new Set(v.territorio) });
      const pessoa = CONTAS.gestor.pessoa;
      pessoa.nome = p.nome; pessoa.ini = iniciais(p.nome); pessoa.sub = p.org;
      $$('.me__txt b, .menu__head b').forEach((el) => { el.textContent = pessoa.nome; });
      $$('.me__txt small, .menu__head small').forEach((el) => { el.textContent = pessoa.sub; });
      $$('.me .av').forEach((el) => { el.textContent = pessoa.ini; });
      avisar('Perfil salvo.', 'check');
      paginaPerfilGes(page);
    });
  }

  /* ---------------------------------------------------------
     Rotas
     --------------------------------------------------------- */
  function rotear() {
    const [id, rota = '', sub] = location.hash.replace(/^#\/?/, '').split('/');
    if (!CONTAS[id]) { areaAtual = null; delete document.body.dataset.role; telaEntrada(); window.scrollTo(0, 0); return; }
    if (areaAtual !== id) estrutura(id);
    const c = CONTAS[id];
    const item = rota === 'perfil' ? { rota: 'perfil', nome: 'Meu perfil' } : c.nav.find((n) => n.rota === rota) || c.nav[0];
    const page = $('#page');
    $$('.menu').forEach((m) => { m.hidden = true; });
    $$('.me').forEach((b) => b.setAttribute('aria-expanded', 'false'));
    let titulo = item.nome;
    if (id === 'jovem') {
      if (item.rota === '') inicioJovem(page);
      else if (item.rota === 'desafios' && sub) { paginaDesafio(page, +sub); titulo = (desafio(+sub) || {}).titulo || titulo; }
      else if (item.rota === 'desafios') paginaDesafios(page);
      else if (item.rota === 'manguelito') paginaManguelito(page);
      else if (item.rota === 'passe') paginaPasse(page);
      else if (item.rota === 'perfil') paginaPerfil(page);
    } else if (id === 'empresa') {
      if (item.rota === '') inicioEmpresa(page);
      else if (item.rota === 'desafios' && sub === 'novo') { paginaNovo(page); titulo = 'Novo desafio'; }
      else if (item.rota === 'desafios' && sub) { paginaDesafioEmp(page, +sub); titulo = (meu(+sub) || {}).titulo || titulo; }
      else if (item.rota === 'desafios') paginaDesafiosEmp(page);
      else if (item.rota === 'entregas') paginaEntregas(page);
      else if (item.rota === 'talentos') paginaTalentos(page);
      else if (item.rota === 'perfil') paginaPerfilEmp(page);
    } else {
      if (item.rota === '') inicioGestor(page);
      else if (item.rota === 'jovens') paginaJovensGes(page);
      else if (item.rota === 'empresas') paginaEmpresasGes(page);
      else if (item.rota === 'relatorios') paginaRelatorios(page);
      else if (item.rota === 'perfil') paginaPerfilGes(page);
    }
    document.title = `${titulo} · PONTE`;
    requestAnimationFrame(() => marcarMenu(item.rota));
    window.scrollTo(0, 0);
  }

  window.addEventListener('hashchange', rotear);
  window.addEventListener('resize', () => { const a = $('.nav__item[aria-current]'); if (a) marcarMenu(a.dataset.rota); });
  rotear();
})();
