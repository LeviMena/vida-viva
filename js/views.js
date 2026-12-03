import * as S from './store.js?v=20261203';
import * as A from './auth.js?v=20261203';
import { ic } from './icones.js?v=20261203';

// ---------- Utilitários ----------
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (sel, root = document) => root.querySelector(sel);

export function go(hash) {
  if (location.hash === hash) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = hash;
}
const inicio = u => (u.tipo === 'psicologo' ? '#/painel' : '#/minha-conta');
const destino = (next, u) => (next && next.startsWith('#/') && !/^#\/(login|cadastro)/.test(next) ? next : inicio(u));

const iniciais = nome => nome.replace(/^dra?\.\s*/i, '').split(/\s+/).filter(Boolean)
  .slice(0, 2).map(p => p[0].toUpperCase()).join('');
const primeiroNome = nome => nome.replace(/^dra?\.\s*/i, '').split(/\s+/)[0] || nome;
const avatar = (p, classe = '') =>
  `<span class="avatar ${classe}" style="--hue:${Number(p.hue) || 170}" aria-hidden="true">${esc(iniciais(p.nome))}</span>`;
const miniPsi = p => `<div class="mini">${avatar(p)}<div><strong>${esc(p.nome)}</strong><span class="tag">${esc(p.especialidade)}</span></div></div>`;

const fmtIso = iso => new Date(iso).toLocaleDateString('pt-BR');
const fmtData = d => { const [a, m, dia] = d.split('-'); return `${dia}/${m}/${a}`; };
const hoje = () => new Date().toLocaleDateString('sv-SE'); // AAAA-MM-DD local
const listaErros = err => `<ul>${(err.erros || [err.message]).map(e => `<li>${esc(e)}</li>`).join('')}</ul>`;

const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const ORDEM_DIAS = [1, 2, 3, 4, 5, 6, 0];
const fmtDias = ds => (ds.length === 7 ? 'Todos os dias' : ORDEM_DIAS.filter(d => ds.includes(d)).map(d => DIAS[d]).join(', '));
const fmtConsulta = dh => {
  const d = new Date(dh);
  return `${d.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })} às ${dh.slice(11, 16)}`;
};
const fmtConsultaCurta = dh => `${new Date(dh).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' })} · ${dh.slice(11, 16)}`;

export const logoSvg = (classe = '') => `<svg class="logo ${classe}" viewBox="0 0 32 32" aria-hidden="true">
  <circle cx="16" cy="16" r="15" fill="#e9e3fb"/>
  <path d="M16 25.5c-5.5-3.3-9-7.4-9-11.6A4.9 4.9 0 0 1 16 11a4.9 4.9 0 0 1 9 2.9c0 4.2-3.5 8.3-9 11.6z" fill="#0f766e"/>
  <path d="M16 13.5v10M16 18l3-2.5M16 20.5l-3-2.5" stroke="#e9e3fb" stroke-width="1.4" stroke-linecap="round" fill="none"/>
</svg>`;

const aviso = (icone, html, tipo = '') => `<p class="aviso ${tipo}">${ic(icone)}<span>${html}</span></p>`;
const contasDemo = () => `<div class="demo">
  <p><strong>Contas de demonstração</strong> (senha <code>123456</code>)</p>
  <p>Paciente: <code>paciente@teste.com</code><br>Psicóloga: <code>psicologo@teste.com</code></p>
</div>`;

// ---------- Cabeçalho ----------
export function header(el, path = '/') {
  const me = A.usuarioAtual();
  const atual = href => (path === href ? ' aria-current="page"' : '');
  el.innerHTML = `<div class="topo-in">
    <a class="marca" href="#/">${logoSvg()}<span>Vida Viva</span></a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu-principal">
      ${ic('menu', 'ic-abrir')}${ic('fechar', 'ic-fechar')}<span class="sr-only">Menu</span>
    </button>
    <nav class="menu" id="menu-principal" aria-label="Principal">
      <div class="menu-links">
        <a class="link-nav" href="#/psicologos"${atual('/psicologos')}>Psicólogos</a>
        <a class="link-nav" href="#/?secao=como-funciona">Como funciona</a>
        <a class="link-nav" href="#/?secao=profissionais">Para psicólogos</a>
        <a class="link-nav" href="#/?secao=duvidas">Dúvidas</a>
      </div>
      <div class="menu-acoes">
      ${me ? `
        <a class="usuario-chip" href="${inicio(me)}" title="${esc(me.nome)}">
          ${avatar({ nome: me.nome, hue: me.tipo === 'psicologo' ? 170 : 265 }, 'pequeno')}
          <span><strong>${esc(primeiroNome(me.nome))}</strong><small>${me.tipo === 'psicologo' ? 'Painel' : 'Minha conta'}</small></span>
        </a>
        <button class="btn btn-peq btn-fantasma" type="button" id="sair">${ic('sair')}Sair</button>`
      : `
        <a class="btn btn-peq btn-fantasma" href="#/login">Entrar</a>
        <a class="btn btn-peq btn-primario" href="#/cadastro">Criar conta</a>`}
      </div>
    </nav></div>`;
  const btn = $('.menu-btn', el);
  btn.addEventListener('click', () => {
    const aberto = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!aberto));
    el.classList.toggle('menu-aberto', !aberto);
  });
  el.classList.remove('menu-aberto');
  $('#sair', el)?.addEventListener('click', () => { A.logout(); go('#/'); });
}

// ---------- Home ----------
const mockApp = () => `<div class="mock" aria-hidden="true">
  <div class="mock-tela">
    <div class="mock-topo">${logoSvg()}<span>Olá, Marina</span></div>
    <div class="mock-consulta">
      <small>Próxima consulta</small>
      <strong>Quinta, 14:00</strong>
      <span>com Dra. Ana Beatriz · vídeo</span>
      <span class="mock-btn">${ic('video')} Entrar na sessão</span>
    </div>
    <p class="mock-titulo">Hoje</p>
    <ul class="mock-lista">
      <li class="feito"><span class="hora">08:00</span><span><strong>Sertralina</strong><small>50 mg</small></span>${ic('check')}</li>
      <li><span class="hora">12:00</span><span><strong>Vitamina D</strong><small>2.000 UI</small></span></li>
      <li><span class="hora">22:00</span><span><strong>Melatonina</strong><small>3 mg</small></span></li>
    </ul>
  </div>
  <div class="mock-flutua mock-f1">${ic('remedio')}<span><strong>Lembrete</strong><small>22:00 · Melatonina 3 mg</small></span></div>
  <div class="mock-flutua mock-f2">${ic('cadeado')}<span><strong>Anotações privadas</strong><small>Só o psicólogo vê</small></span></div>
</div>`;

const cardPsi = p => `<article class="card psi-card">
  <div class="psi-topo">${avatar(p)}<div><h3 class="psi-nome">${esc(p.nome)}</h3><p class="psi-esp">${esc(p.especialidade)}</p></div></div>
  ${p.abordagem ? `<p class="psi-abordagem">${ic('brilho')}${esc(p.abordagem)}</p>` : ''}
  <p class="bio">${esc(p.bio)}</p>
  ${(p.temas || []).length ? `<ul class="temas" aria-label="Temas">${p.temas.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
  <div class="psi-rodape">
    <span class="psi-meta">${ic('video')}Online · 50 min</span>
    <a class="btn btn-peq" href="#/psicologo/${esc(p.id)}" data-requer-login>Ver perfil${ic('seta')}</a>
  </div>
</article>`;

const FAQ = [
  ['Preciso instalar algum aplicativo?', 'Não. A Vida Viva funciona no navegador do celular ou do computador. A videochamada abre direto na página (Jitsi) ou no Google Meet, quando o psicólogo envia um link.'],
  ['Quem cadastra os meus remédios?', 'O seu psicólogo, a partir da receita do seu médico. Psicólogos não prescrevem medicamentos: eles registram a prescrição para que você tenha horários e doses organizados. Você vê tudo no seu calendário, mas não pode alterar. Para mudar algo, fale com o profissional.'],
  ['Posso trocar de psicólogo?', 'Sim, quando quiser. O histórico com os profissionais anteriores continua na sua conta, e só o psicólogo atual tem acesso à sua medicação.'],
  ['Quem vê as anotações das sessões?', 'Apenas o psicólogo que as escreveu. Nem você, nem outros profissionais, nem familiares têm acesso a essas anotações.'],
  ['E se eu estiver em crise?', 'A Vida Viva não é um serviço de emergência. Ligue para o CVV (188, 24 horas e gratuito) ou para o SAMU (192), ou procure o pronto-socorro mais próximo.'],
];

export function home(el, _p = [], q = {}) {
  const me = A.usuarioAtual();
  const atual = me?.tipo === 'paciente' && me.psicologoAtualId ? S.getPsicologo(me.psicologoAtualId) : null;
  const consulta = atual ? S.minhaProximaConsulta() : null;
  const destaques = S.getPsicologos().slice(0, 3);
  el.innerHTML = `
  ${me ? `<section class="boas-vindas">
    <p>${ic('coracao')}<span>Olá, <strong>${esc(primeiroNome(me.nome))}</strong>.
      ${me.tipo === 'psicologo' ? 'Seus pacientes e anotações estão no painel.'
        : consulta ? `Sua próxima consulta é ${esc(fmtConsulta(consulta.dataHora))}.`
        : atual ? `Seu psicólogo atual é ${esc(atual.nome)}.` : 'Que tal escolher seu psicólogo?'}</span></p>
    <a class="btn btn-peq btn-primario" href="${inicio(me)}">${me.tipo === 'psicologo' ? 'Abrir painel' : 'Minha conta'}${ic('seta')}</a>
  </section>` : ''}

  <section class="hero">
    <div class="hero-texto">
      <p class="pilula">${ic('escudo')}Psicólogos com CRP ativo · 100% online</p>
      <h1>Cuidado em saúde mental que <em>continua</em> entre as consultas.</h1>
      <p class="lead">Encontre um psicólogo, faça sessões por vídeo sem instalar nada e tenha consultas e medicação organizadas em um só lugar.</p>
      <div class="acoes">
        <a class="btn btn-primario btn-grande" href="#/psicologos">Encontrar meu psicólogo${ic('seta')}</a>
        <a class="btn btn-grande" href="#/?secao=profissionais">Sou psicólogo</a>
      </div>
      <ul class="selos">
        <li>${ic('cadeado')}Sigilo e LGPD</li>
        <li>${ic('video')}Sessões por vídeo</li>
        <li>${ic('relogio')}Sessões de 50 min</li>
      </ul>
    </div>
    ${mockApp()}
  </section>

  <section class="secao dados" aria-labelledby="h-dados">
    <h2 id="h-dados" class="sr-only">Por que o cuidado contínuo importa</h2>
    <div class="dado"><strong>18,6 mi</strong><span>de brasileiros vivem com ansiedade, a maior taxa do mundo</span><small>OMS, 2017</small></div>
    <div class="dado"><strong>11,5 mi</strong><span>de brasileiros convivem com a depressão</span><small>OMS, 2017</small></div>
    <div class="dado"><strong>63%</strong><span>dos pacientes com transtorno bipolar não seguem a medicação</span><small>Rev. Esc. Enferm. USP, 2012</small></div>
  </section>

  <section class="secao" id="como-funciona" aria-labelledby="h-como">
    <div class="secao-cab">
      <p class="eyebrow">Como funciona</p>
      <h2 id="h-como" class="titulo-secao">Três passos para começar</h2>
    </div>
    <ol class="passos">
      <li class="card passo"><span class="passo-ic">${ic('busca')}</span><span class="num">1</span>
        <h3>Escolha seu psicólogo</h3><p>Compare especialidades, abordagens e temas atendidos, e escolha quem combina com você.</p></li>
      <li class="card passo"><span class="passo-ic">${ic('video')}</span><span class="num">2</span>
        <h3>Converse por vídeo</h3><p>Sessões de 50 minutos pelo navegador, com Jitsi ou Google Meet. Sem instalar nada.</p></li>
      <li class="card passo"><span class="passo-ic">${ic('calendario')}</span><span class="num">3</span>
        <h3>Siga o plano no dia a dia</h3><p>O psicólogo agenda a próxima consulta e registra sua medicação. Você acompanha tudo no calendário da semana.</p></li>
    </ol>
  </section>

  <section class="secao publicos" id="profissionais" aria-label="Para quem é a Vida Viva">
    <div class="card publico">
      <p class="eyebrow">Para você</p>
      <h2 class="titulo-secao">Seu tratamento organizado</h2>
      <ul class="lista-check">
        <li>${ic('check')}Calendário da semana com remédios e consultas</li>
        <li>${ic('check')}Videochamada com seu psicólogo em um toque</li>
        <li>${ic('check')}Medicação registrada pelo profissional, sem risco de erro de digitação</li>
        <li>${ic('check')}Troque de psicólogo quando quiser</li>
      </ul>
      <a class="btn btn-primario" href="#/psicologos">Encontrar psicólogo${ic('seta')}</a>
    </div>
    <div class="card publico publico-escuro">
      <p class="eyebrow">Para psicólogos</p>
      <h2 class="titulo-secao">Acompanhe seus pacientes de perto</h2>
      <ul class="lista-check">
        <li>${ic('check')}Painel com todos os seus pacientes</li>
        <li>${ic('check')}Agendamento com Jitsi ou Google Meet</li>
        <li>${ic('check')}Registro da medicação prescrita pelo médico do paciente</li>
        <li>${ic('check')}Anotações privadas, inclusive durante a chamada</li>
      </ul>
      <a class="btn btn-claro" href="#/cadastro">Criar conta profissional${ic('seta')}</a>
    </div>
  </section>

  <section class="secao" aria-labelledby="h-esp">
    <div class="secao-cab secao-cab-linha">
      <div><p class="eyebrow">Especialistas</p><h2 id="h-esp" class="titulo-secao">Conheça alguns dos nossos psicólogos</h2></div>
      <a class="btn" href="#/psicologos">Ver todos${ic('seta')}</a>
    </div>
    <div class="grade">${destaques.map(cardPsi).join('')}</div>
  </section>

  <section class="secao seguranca" id="seguranca" aria-labelledby="h-seg">
    <div class="secao-cab">
      <p class="eyebrow">Privacidade e segurança</p>
      <h2 id="h-seg" class="titulo-secao">Feita para um assunto sensível</h2>
    </div>
    <div class="seg-grade">
      <div class="seg-item">${ic('cadeado')}<h3>Anotações privadas</h3><p>O que o psicólogo escreve sobre as sessões fica visível só para ele.</p></div>
      <div class="seg-item">${ic('remedio')}<h3>Medicação sob controle</h3><p>Só o psicólogo atual altera remédios, doses e horários. O paciente acompanha, sem risco de mudanças acidentais.</p></div>
      <div class="seg-item">${ic('escudo')}<h3>LGPD desde o desenho</h3><p>Dados de saúde são dados sensíveis. Coletamos só o necessário e nada é compartilhado sem consentimento.</p></div>
      <div class="seg-item">${ic('estetoscopio')}<h3>Ética profissional</h3><p>Atendimento online conforme as orientações do Conselho Federal de Psicologia (Resolução CFP nº 9/2024).</p></div>
    </div>
  </section>

  <section class="secao duvidas" id="duvidas" aria-labelledby="h-duv">
    <div class="secao-cab">
      <p class="eyebrow">Dúvidas frequentes</p>
      <h2 id="h-duv" class="titulo-secao">Perguntas que sempre recebemos</h2>
    </div>
    <div class="faq">${FAQ.map(([p, r]) => `<details class="faq-item"><summary>${esc(p)}${ic('mais')}</summary><p>${esc(r)}</p></details>`).join('')}</div>
  </section>

  <section class="cta-final">
    <h2>Cuidar da mente é um ato de coragem.</h2>
    <p>Dê o primeiro passo hoje. A gente lembra do resto.</p>
    <div class="acoes"><a class="btn btn-claro btn-grande" href="#/psicologos">Encontrar meu psicólogo${ic('seta')}</a></div>
  </section>`;

  if (q.secao) {
    const alvo = document.getElementById(q.secao);
    if (alvo) requestAnimationFrame(() => alvo.scrollIntoView({ block: 'start' }));
    else window.scrollTo(0, 0);
  }
}

// ---------- Lista de psicólogos ----------
export function lista(el) {
  const ps = S.getPsicologos();
  const esps = [...new Set(ps.map(p => p.especialidade))].sort((a, b) => a.localeCompare(b));
  el.innerHTML = `
  <section class="pagina-topo">
    <p class="eyebrow">Psicólogos</p>
    <h1>Encontre quem combina com você</h1>
    <p class="lead-pagina">Todos atendem online, por vídeo, em sessões de 50 minutos. Filtre por especialidade ou busque por um tema.</p>
  </section>
  <div class="filtros">
    <div class="busca">
      <label for="busca" class="sr-only">Buscar por nome, especialidade ou tema</label>
      ${ic('busca')}
      <input id="busca" type="search" placeholder="Busque por nome, especialidade ou tema (ex.: ansiedade, luto)" autocomplete="off">
    </div>
    <div class="chips" role="group" aria-label="Filtrar por especialidade">
      <button type="button" class="chip" aria-pressed="true" data-esp="">Todas</button>
      ${esps.map(e => `<button type="button" class="chip" aria-pressed="false" data-esp="${esc(e)}">${esc(e)}</button>`).join('')}
    </div>
  </div>
  <p id="contagem" class="muted contagem" aria-live="polite"></p>
  <div id="grade" class="grade"></div>`;
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  let esp = '';
  const desenhar = () => {
    const q = norm($('#busca').value.trim());
    const lista = ps.filter(p => (!esp || p.especialidade === esp) &&
      (!q || norm(`${p.nome} ${p.especialidade} ${p.abordagem} ${(p.temas || []).join(' ')}`).includes(q)));
    $('#grade').innerHTML = lista.map(cardPsi).join('') ||
      `<div class="card vazio">${ic('busca')}<p>Nenhum psicólogo encontrado. Tente outro termo ou especialidade.</p></div>`;
    $('#contagem').textContent = `${lista.length} ${lista.length === 1 ? 'psicólogo encontrado' : 'psicólogos encontrados'}`;
  };
  $('#busca').addEventListener('input', desenhar);
  el.querySelectorAll('.chip').forEach(b => b.addEventListener('click', () => {
    esp = b.dataset.esp;
    el.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', String(c === b)));
    desenhar();
  }));
  desenhar();
}

// ---------- Login (página, tela de bloqueio e modal) ----------
function formLogin(next, idp) {
  const qs = next ? `?next=${encodeURIComponent(next)}` : '';
  return `<form class="form" id="${idp}-form" novalidate>
    <div class="campo"><label for="${idp}-email">E-mail</label>
      <input id="${idp}-email" name="email" type="email" autocomplete="email" placeholder="voce@email.com" required></div>
    <div class="campo"><label for="${idp}-senha">Senha</label>
      <input id="${idp}-senha" name="senha" type="password" autocomplete="current-password" minlength="6" required></div>
    <div class="erros" role="alert"></div>
    <button class="btn btn-primario btn-bloco" type="submit">Entrar</button>
    <p class="muted centro">Ainda não tem conta? <a href="#/cadastro${qs}">Criar conta</a></p>
  </form>`;
}

function ligarLogin(form, next, aoEntrar) {
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const box = form.querySelector('.erros');
    box.innerHTML = '';
    const fd = new FormData(form);
    try {
      const u = await A.login(fd.get('email'), fd.get('senha'));
      aoEntrar?.();
      go(destino(next, u));
    } catch (err) {
      box.innerHTML = listaErros(err);
    }
  });
}

const authLado = () => `<aside class="auth-lado" aria-hidden="true">
  ${logoSvg('logo-auth')}
  <h2>Cuidado que continua entre as consultas.</h2>
  <ul class="lista-check">
    <li>${ic('check')}Psicólogos online, sessões por vídeo</li>
    <li>${ic('check')}Consultas e medicação no calendário</li>
    <li>${ic('check')}Anotações e dados protegidos</li>
  </ul>
</aside>`;

const authPagina = (titulo, sub, corpo) => `<div class="auth-layout">${authLado()}
  <section class="card auth"><h1>${titulo}</h1>${sub ? `<p class="muted">${sub}</p>` : ''}${corpo}</section></div>`;

export function login(el, _p, q) {
  const me = A.usuarioAtual();
  if (me) return go(destino(q.next, me));
  el.innerHTML = authPagina('Entrar', 'Bem-vindo(a) de volta.', `${formLogin(q.next, 'login')}${contasDemo()}`);
  ligarLogin($('#login-form'), q.next);
}

export function loginGate(el, next) {
  el.innerHTML = authPagina('Entre para continuar',
    'Faça login para ver perfis, escolher seu psicólogo e iniciar videochamadas.', `${formLogin(next, 'login')}${contasDemo()}`);
  ligarLogin($('#login-form'), next);
}

export function abrirLoginModal(next) {
  const dlg = $('#modal-login');
  dlg.innerHTML = `<div class="modal-corpo">
    <button class="fechar" type="button" aria-label="Fechar">${ic('fechar')}</button>
    <h2 id="modal-titulo">Entre para continuar</h2>
    <p class="muted">Para ver o perfil e falar com um psicólogo, entre na sua conta.</p>
    ${formLogin(next, 'modal')}${contasDemo()}</div>`;
  dlg.querySelector('.fechar').addEventListener('click', () => dlg.close());
  dlg.querySelector('a[href^="#/cadastro"]').addEventListener('click', () => dlg.close());
  ligarLogin(dlg.querySelector('form'), next, () => dlg.close());
  dlg.showModal();
  $('#modal-email').focus();
}

// ---------- Cadastro ----------
export function cadastro(el, _p, q) {
  const me = A.usuarioAtual();
  if (me) return go(destino(q.next, me));
  const livres = S.perfisLivres();
  const qs = q.next ? `?next=${encodeURIComponent(q.next)}` : '';
  el.innerHTML = authPagina('Criar conta', 'Leva menos de um minuto.', `
  <form class="form" id="cad-form" novalidate>
    <fieldset class="campo"><legend>Eu sou</legend>
      <div class="tipo-conta">
        <label class="tipo-op"><input type="radio" name="tipo" value="paciente" checked>
          <span>${ic('usuario')}<strong>Paciente</strong><small>Quero fazer terapia</small></span></label>
        <label class="tipo-op"><input type="radio" name="tipo" value="psicologo">
          <span>${ic('estetoscopio')}<strong>Psicólogo(a)</strong><small>Quero atender</small></span></label>
      </div>
    </fieldset>
    <div class="campo"><label for="cad-nome">Nome completo</label>
      <input id="cad-nome" name="nome" autocomplete="name" required></div>
    <div class="campo"><label for="cad-email">E-mail</label>
      <input id="cad-email" name="email" type="email" autocomplete="email" placeholder="voce@email.com" required></div>
    <div class="campo"><label for="cad-senha">Senha</label>
      <input id="cad-senha" name="senha" type="password" autocomplete="new-password" minlength="6" required aria-describedby="cad-senha-dica">
      <small id="cad-senha-dica" class="muted">Mínimo de 6 caracteres.</small></div>
    <div id="bloco-psi" hidden>
      <div class="campo"><label for="cad-perfil">Qual perfil da lista você assume?</label>
        <select id="cad-perfil" name="perfilId">
          ${livres.map(p => `<option value="${esc(p.id)}">${esc(p.nome)} (${esc(p.especialidade)})</option>`).join('')}
          <option value="novo">+ Criar um novo perfil</option>
        </select></div>
      <div id="bloco-novo" hidden>
        <div class="campo"><label for="cad-esp">Especialidade</label>
          <input id="cad-esp" name="especialidade" placeholder="Ex.: Ansiedade"></div>
        <div class="campo"><label for="cad-bio">Mini bio</label>
          <textarea id="cad-bio" name="bio" rows="3"></textarea></div>
      </div>
    </div>
    <div class="erros" role="alert"></div>
    <button class="btn btn-primario btn-bloco" type="submit">Criar conta</button>
    <p class="muted centro">Já tem conta? <a href="#/login${qs}">Entrar</a></p>
  </form>`);
  const form = $('#cad-form');
  const sync = () => {
    const psi = form.elements.tipo.value === 'psicologo';
    $('#bloco-psi').hidden = !psi;
    $('#bloco-novo').hidden = !(psi && form.elements.perfilId.value === 'novo');
  };
  form.addEventListener('change', sync);
  sync();
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const box = form.querySelector('.erros');
    box.innerHTML = '';
    try {
      const u = await A.cadastrar(Object.fromEntries(new FormData(form)));
      go(destino(q.next, u));
    } catch (err) {
      box.innerHTML = listaErros(err);
    }
  });
}

// ---------- Perfil do psicólogo ----------
export function perfil(el, [id]) {
  const p = S.getPsicologo(id);
  if (!p) return naoEncontrado(el);
  const me = A.usuarioAtual();
  const ehAtual = me.tipo === 'paciente' && me.psicologoAtualId === p.id;
  let acoes;
  if (me.tipo === 'paciente') {
    acoes = `${ehAtual
      ? `<p class="selo">${ic('check')}Seu psicólogo atual</p>`
      : '<button class="btn btn-primario btn-bloco" type="button" id="escolher">Escolher como meu psicólogo</button>'}
      <a class="btn btn-bloco" href="#/chamada/${esc(p.id)}/${esc(me.id)}">${ic('video')}Iniciar videochamada</a>`;
  } else if (me.perfilId === p.id) {
    acoes = `<p class="selo">${ic('usuario')}Este é o seu perfil público</p><a class="btn btn-primario btn-bloco" href="#/painel">Abrir painel</a>`;
  } else {
    acoes = '<p class="muted pequeno">Contas de psicólogo não escolhem psicólogos nem iniciam chamadas por aqui.</p>';
  }
  el.innerHTML = `<a class="voltar" href="#/psicologos">${ic('voltar')}Voltar para a lista</a>
  <div class="perfil-layout">
    <aside class="card perfil-lado">
      ${avatar(p, 'grande')}
      <h1>${esc(p.nome)}</h1>
      <p class="psi-esp">${esc(p.especialidade)}</p>
      <ul class="perfil-meta">
        ${p.abordagem ? `<li>${ic('brilho')}${esc(p.abordagem)}</li>` : ''}
        <li>${ic('video')}Atendimento online por vídeo</li>
        <li>${ic('relogio')}Sessões de 50 minutos</li>
      </ul>
      <div class="acoes acoes-coluna">${acoes}</div>
      <p id="msg" class="msg" role="status"></p>
    </aside>
    <div class="perfil-main">
      <section class="card"><h2>Sobre</h2><p class="bio-longa">${esc(p.bio)}</p></section>
      ${(p.temas || []).length ? `<section class="card"><h2>Temas que atende</h2>
        <ul class="temas temas-grandes">${p.temas.map(t => `<li>${esc(t)}</li>`).join('')}</ul></section>` : ''}
      <section class="card"><h2>Como funciona</h2>
        <ol class="passos-mini">
          <li><strong>Escolha</strong> este profissional como seu psicólogo atual.</li>
          <li><strong>Agende</strong>: o psicólogo marca a próxima consulta e ela aparece na sua conta.</li>
          <li><strong>Converse</strong> por vídeo no horário marcado, direto do navegador.</li>
        </ol></section>
    </div>
  </div>`;
  $('#escolher')?.addEventListener('click', () => {
    try {
      S.escolherPsicologo(p.id);
      perfil(el, [id]);
      $('#msg').textContent = `${p.nome} agora é seu psicólogo atual.`;
    } catch (err) {
      $('#msg').textContent = err.message;
    }
  });
}

// ---------- Calendário e tabela de medicação ----------
// Calendário da semana atual (segunda a domingo) com remédios e consulta.
function calendarioSemana(remedios, consulta) {
  const hojeD = new Date();
  hojeD.setHours(0, 0, 0, 0);
  const seg = new Date(hojeD);
  seg.setDate(hojeD.getDate() - ((hojeD.getDay() + 6) % 7));
  const dias = Array.from({ length: 7 }, (_, i) => { const d = new Date(seg); d.setDate(seg.getDate() + i); return d; });
  return `<div class="calendario">${dias.map(d => {
    const ehHoje = d.getTime() === hojeD.getTime();
    const itens = remedios.filter(r => r.dias.includes(d.getDay())).flatMap(r => r.horarios.map(h => ({
      h, tipo: 'remedio', html: `<span class="hora">${h}</span><span><strong>${esc(r.nome)}</strong> <small>${esc(r.dosagem)}</small></span>`,
    })));
    if (consulta && new Date(consulta.dataHora).toDateString() === d.toDateString()) {
      const h = consulta.dataHora.slice(11, 16);
      itens.push({ h, tipo: 'consulta', html: `<span class="hora">${h}</span><span><strong>Consulta</strong> <small>videochamada</small></span>` });
    }
    itens.sort((a, b) => a.h.localeCompare(b.h));
    return `<div class="dia${ehHoje ? ' hoje' : ''}"${ehHoje ? ' aria-current="date"' : ''}>
      <h4>${DIAS[d.getDay()]} <span class="muted">${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}</span>${ehHoje ? ' <small class="selo-hoje">hoje</small>' : ''}</h4>
      ${itens.length ? `<ul>${itens.map(i => `<li class="ev ev-${i.tipo}">${i.html}</li>`).join('')}</ul>` : '<p class="muted pequeno">Nada agendado</p>'}
    </div>`;
  }).join('')}</div>`;
}

function tabelaRemedios(remedios, { editavel = false } = {}) {
  if (!remedios.length) {
    return `<div class="vazio-inline">${ic('remedio')}<p>${editavel ? 'Nenhum remédio cadastrado para este paciente.' : 'Nenhum remédio cadastrado. Seu psicólogo registra aqui a medicação prescrita pelo seu médico.'}</p></div>`;
  }
  return `<div class="tabela-wrap"><table class="tabela">
    <caption class="sr-only">Remédios, horários, dosagem e finalidade</caption>
    <thead><tr><th scope="col">Horários</th><th scope="col">Remédio</th><th scope="col">Dosagem</th>
      <th scope="col">Para que serve</th><th scope="col">Dias</th><th scope="col">Prescrito por</th>
      ${editavel ? '<th scope="col"><span class="sr-only">Ações</span></th>' : ''}</tr></thead>
    <tbody>${remedios.map(r => `<tr>
      <td class="horas">${r.horarios.map(h => `<span class="hora">${h}</span>`).join(' ')}</td>
      <th scope="row">${esc(r.nome)}</th><td>${esc(r.dosagem)}</td><td>${esc(r.finalidade)}</td><td>${fmtDias(r.dias)}</td>
      <td>${r.prescritoPor ? esc(r.prescritoPor) : '<span class="muted">Não informado</span>'}</td>
      ${editavel ? `<td class="acoes-tabela">
        <button class="btn btn-peq" type="button" data-editar-remedio="${esc(r.id)}" aria-label="Editar ${esc(r.nome)}">${ic('lapis')}Editar</button>
        <button class="btn btn-peq btn-perigo" type="button" data-excluir-remedio="${esc(r.id)}" aria-label="Excluir ${esc(r.nome)}">${ic('lixeira')}Excluir</button></td>` : ''}
    </tr>`).join('')}</tbody></table></div>`;
}

// ---------- Minha conta (paciente) ----------
export function minhaConta(el) {
  const me = A.usuarioAtual();
  const atual = me.psicologoAtualId ? S.getPsicologo(me.psicologoAtualId) : null;
  const anteriores = (me.historico || []).filter(h => h.ate).reverse();
  const chamada = p => `#/chamada/${esc(p.id)}/${esc(me.id)}`;
  const consulta = S.minhaProximaConsulta();
  const remedios = S.listarRemedios();
  el.innerHTML = `<section class="pagina-topo">
    <p class="eyebrow">Minha conta</p>
    <h1>Olá, ${esc(primeiroNome(me.nome))}</h1>
    <p class="muted">${esc(me.nome)} · ${esc(me.email)}</p>
  </section>
  <div class="dash-grid">
    <section class="card consulta-card" aria-labelledby="h-consulta">
      <div class="card-cab">${ic('calendario')}<h2 id="h-consulta">Próxima consulta</h2></div>
      ${consulta && atual ? `<p class="data-consulta">${esc(fmtConsulta(consulta.dataHora))}</p>
        <p class="muted">com ${esc(atual.nome)}, por ${consulta.linkMeet ? 'Google Meet' : 'videochamada'}.</p>
        <div class="acoes">${consulta.linkMeet
          ? `<a class="btn btn-primario" href="${esc(consulta.linkMeet)}" target="_blank" rel="noopener noreferrer">${ic('video')}Entrar no Google Meet ↗</a>`
          : `<a class="btn btn-primario" href="${chamada(atual)}">${ic('video')}Entrar na videochamada</a>`}</div>`
      : '<p class="muted">Nenhuma consulta agendada. Seu psicólogo agenda a próxima pelo painel dele.</p>'}
    </section>
    <section class="card" aria-labelledby="h-atual">
      <div class="card-cab">${ic('usuario')}<h2 id="h-atual">Psicólogo atual</h2></div>
      ${atual ? `${miniPsi(atual)}
        <div class="acoes">
          <a class="btn btn-peq" href="${chamada(atual)}">${ic('video')}Videochamada</a>
          <a class="btn btn-peq" href="#/psicologo/${esc(atual.id)}">Ver perfil</a>
          <a class="btn btn-peq btn-fantasma" href="#/psicologos">Trocar</a>
        </div>`
      : `<p class="muted">Você ainda não escolheu um psicólogo.</p><a class="btn btn-primario" href="#/psicologos">Encontrar psicólogo${ic('seta')}</a>`}
    </section>
  </div>

  <section class="card bloco" aria-labelledby="h-rem">
    <div class="bloco-cab">
      <div><div class="card-cab">${ic('remedio')}<h2 id="h-rem">Minha medicação</h2></div>
        <p class="muted">Registrada pelo seu psicólogo, conforme a prescrição do seu médico.</p></div>
      <span class="selo-leitura">${ic('cadeado')}Somente leitura</span>
    </div>
    <h3>Esta semana</h3>
    ${calendarioSemana(remedios, consulta)}
    <h3 class="mt">Detalhes</h3>
    ${tabelaRemedios(remedios)}
    ${aviso('info', 'Precisa mudar algum remédio, dose ou horário? Fale com seu psicólogo ou com o médico que prescreveu. <strong>Nunca altere a medicação por conta própria.</strong>', 'aviso-info')}
  </section>

  <section class="card bloco" aria-labelledby="h-hist">
    <div class="card-cab">${ic('pessoas')}<h2 id="h-hist">Psicólogos anteriores</h2></div>
    ${anteriores.length ? `<ul class="historico">${anteriores.map(h => {
      const p = S.getPsicologo(h.psicologoId);
      return p ? `<li>${miniPsi(p)}<span class="muted">${fmtIso(h.desde)} a ${fmtIso(h.ate)}</span>
        <a class="btn btn-peq" href="${chamada(p)}">Videochamada</a></li>` : '';
    }).join('')}</ul>` : '<p class="muted">Nenhum psicólogo anterior.</p>'}
  </section>`;
}

// ---------- Painel (psicólogo) ----------
const ABAS = [['consulta', 'Consulta', 'calendario'], ['medicacao', 'Medicação', 'remedio'], ['anotacoes', 'Anotações', 'notas']];

export function painel(el, [idSel], q = {}) {
  const me = A.usuarioAtual();
  const meuPerfil = S.getPsicologo(me.perfilId);
  const pacientes = S.meusPacientes();
  const sel = pacientes.find(p => p.id === idSel) || null;
  const aba = ABAS.some(([id]) => id === q.aba) ? q.aba : 'consulta';
  const statusPac = p => {
    if (!p.atual) return 'Ex-paciente';
    const c = S.proximaConsultaDoPaciente(p.id);
    return c && new Date(c.dataHora) > new Date() ? `Consulta ${fmtConsultaCurta(c.dataHora)}` : 'Sem consulta agendada';
  };
  el.innerHTML = `<section class="pagina-topo">
    <p class="eyebrow">Painel do psicólogo</p>
    <h1>Olá, ${esc(primeiroNome(me.nome))}</h1>
    <p class="muted">${esc(me.nome)}${meuPerfil ? ` · ${esc(meuPerfil.especialidade)} · <a href="#/psicologo/${esc(meuPerfil.id)}">ver meu perfil público</a>` : ''}</p>
  </section>
  <div class="painel">
    <aside class="card pacientes" aria-labelledby="h-pac">
      <h2 id="h-pac">Pacientes <span class="contador">${pacientes.length}</span></h2>
      ${pacientes.length ? `<ul>${pacientes.map(p => `<li>
        <a href="#/painel/${esc(p.id)}${aba !== 'consulta' ? `?aba=${aba}` : ''}"${p.id === idSel ? ' aria-current="page"' : ''}>
          ${avatar({ nome: p.nome, hue: 265 })}<span><strong>${esc(p.nome)}</strong><small>${esc(statusPac(p))}</small></span>
        </a></li>`).join('')}</ul>`
      : '<p class="muted">Nenhum paciente escolheu você ainda.</p>'}
    </aside>
    <section class="painel-main" aria-label="Paciente selecionado">
      ${sel ? `<div class="card pac-cab">
          ${avatar({ nome: sel.nome, hue: 265 }, 'medio')}
          <div class="pac-info"><h2>${esc(sel.nome)}</h2><p class="muted">${esc(sel.email)}</p>
            <span class="status ${sel.atual ? 'status-ok' : ''}">${sel.atual ? 'Paciente atual' : 'Ex-paciente'}</span></div>
          <a class="btn btn-primario btn-peq" href="#/chamada/${esc(me.perfilId)}/${esc(sel.id)}">${ic('video')}Iniciar videochamada</a>
        </div>
        <nav class="abas" aria-label="Seções do paciente">${ABAS.map(([id, nome, icone]) =>
          `<a href="#/painel/${esc(sel.id)}?aba=${id}"${id === aba ? ' aria-current="page"' : ''}>${ic(icone)}${nome}</a>`).join('')}</nav>
        <div class="card aba-conteudo">${aba === 'consulta' ? abaConsulta(sel) : aba === 'medicacao' ? abaMedicacao(sel) : abaAnotacoes(sel)}</div>`
      : `<div class="card vazio">${ic('pessoas')}<h2>Selecione um paciente</h2>
          <p class="muted">Escolha alguém na lista para agendar consultas, registrar a medicação e fazer anotações.</p></div>`}
    </section>
  </div>`;
  if (!sel) return;
  const recarregar = () => painel(el, [idSel], q);
  if (aba === 'consulta') ligarConsulta(el, sel, recarregar);
  else if (aba === 'medicacao') ligarMedicacao(el, sel, recarregar);
  else ligarNotas(el, sel, recarregar);
}

function abaConsulta(sel) {
  if (!sel.atual) return aviso('info', 'Este paciente escolheu outro psicólogo. Só o psicólogo atual agenda consultas.', 'aviso-info');
  const c = S.proximaConsultaDoPaciente(sel.id);
  return `<h3>Próxima consulta</h3>
    <p class="muted">${c ? `Agendada para ${esc(fmtConsulta(c.dataHora))}${new Date(c.dataHora) <= new Date() ? ' (já passou)' : ''}${c.linkMeet ? ` · Google Meet: <a href="${esc(c.linkMeet)}" target="_blank" rel="noopener noreferrer">${esc(c.linkMeet.replace('https://', ''))}</a>` : ' · via Jitsi'}.` : 'Nenhuma consulta agendada.'}</p>
    <form id="form-consulta" class="form form-destaque" novalidate>
      <div class="campos-2">
        <div class="campo"><label for="consulta-data">Data e horário</label>
          <input id="consulta-data" name="dataHora" type="datetime-local" value="${esc(c?.dataHora || '')}" required></div>
        <div class="campo"><label for="consulta-meet">Link do Google Meet <span class="muted">(opcional)</span></label>
          <input id="consulta-meet" name="linkMeet" type="url" inputmode="url" placeholder="https://meet.google.com/abc-defg-hij"
            value="${esc(c?.linkMeet || '')}" aria-describedby="consulta-meet-dica"></div>
      </div>
      <small id="consulta-meet-dica" class="muted">
        <a href="https://meet.google.com/new" target="_blank" rel="noopener noreferrer">Criar reunião no Google Meet ↗</a>
        e cole o link. Sem link, a chamada acontece pelo Jitsi, dentro da Vida Viva.</small>
      <div class="erros" role="alert"></div>
      <div class="acoes"><button class="btn btn-primario" type="submit">${c ? 'Reagendar' : 'Agendar consulta'}</button>
        ${c ? '<button class="btn btn-fantasma" type="button" id="cancelar-consulta">Cancelar consulta</button>' : ''}</div>
    </form>`;
}

function ligarConsulta(el, sel, recarregar) {
  const fc = $('#form-consulta', el);
  fc?.addEventListener('submit', e => {
    e.preventDefault();
    try { S.definirProximaConsulta(sel.id, fc.elements.dataHora.value, fc.elements.linkMeet.value); recarregar(); }
    catch (err) { fc.querySelector('.erros').innerHTML = listaErros(err); }
  });
  $('#cancelar-consulta', el)?.addEventListener('click', () => {
    if (confirm('Cancelar a próxima consulta deste paciente?')) { S.cancelarProximaConsulta(sel.id); recarregar(); }
  });
}

const formRemedio = () => `<form id="form-remedio" class="form form-destaque" novalidate>
  <h3 id="form-remedio-titulo">Adicionar remédio</h3>
  <input type="hidden" name="id" value="">
  <div class="campos-2">
    <div class="campo"><label for="rem-nome">Nome do remédio</label><input id="rem-nome" name="nome" required></div>
    <div class="campo"><label for="rem-dose">Dosagem</label><input id="rem-dose" name="dosagem" placeholder="Ex.: 50 mg (1 comprimido)" required></div>
  </div>
  <div class="campos-2">
    <div class="campo"><label for="rem-fin">Para que serve</label><input id="rem-fin" name="finalidade" placeholder="Ex.: Ajuda a regular o sono" required></div>
    <div class="campo"><label for="rem-presc">Prescrito por <span class="muted">(opcional)</span></label>
      <input id="rem-presc" name="prescritoPor" placeholder="Ex.: Dr. Paulo Ribeiro (psiquiatra)"></div>
  </div>
  <div class="campo"><label for="rem-horas">Horários</label>
    <input id="rem-horas" name="horarios" placeholder="08:00, 20:00" inputmode="numeric" required aria-describedby="rem-horas-dica">
    <small id="rem-horas-dica" class="muted">Formato HH:MM, separados por vírgula.</small></div>
  <fieldset class="campo"><legend>Dias da semana</legend>
    <div class="dias-check">${ORDEM_DIAS.map(d => `<label class="dia-op"><input type="checkbox" name="dias" value="${d}" checked><span>${DIAS[d]}</span></label>`).join('')}</div>
  </fieldset>
  <div class="erros" role="alert"></div>
  <div class="acoes"><button class="btn btn-primario" type="submit" id="rem-salvar">${ic('mais')}Adicionar remédio</button>
    <button class="btn btn-fantasma" type="button" id="rem-cancelar" hidden>Cancelar edição</button></div>
</form>`;

function abaMedicacao(sel) {
  if (!sel.atual) return aviso('cadeado', 'Só o psicólogo atual do paciente vê e altera a medicação.', 'aviso-info');
  return `<div class="bloco-cab"><div><h3>Medicação</h3>
      <p class="muted">O paciente vê esta lista no calendário dele, mas não pode alterá-la.</p></div></div>
    ${aviso('info', 'Psicólogos não prescrevem medicamentos. Registre aqui a prescrição feita pelo médico do paciente.', 'aviso-info')}
    ${tabelaRemedios(S.listarRemediosDoPaciente(sel.id), { editavel: true })}
    ${formRemedio()}`;
}

function ligarMedicacao(el, sel, recarregar) {
  const form = $('#form-remedio', el);
  if (!form) return;
  const resetar = () => {
    form.reset();
    form.elements.id.value = '';
    $('#form-remedio-titulo', el).textContent = 'Adicionar remédio';
    $('#rem-salvar', el).innerHTML = `${ic('mais')}Adicionar remédio`;
    $('#rem-cancelar', el).hidden = true;
    form.querySelector('.erros').innerHTML = '';
  };
  form.addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(form);
    const dados = {
      nome: fd.get('nome'), dosagem: fd.get('dosagem'), finalidade: fd.get('finalidade'), prescritoPor: fd.get('prescritoPor'),
      horarios: String(fd.get('horarios')).split(','), dias: fd.getAll('dias'),
    };
    try {
      if (fd.get('id')) S.editarRemedio(fd.get('id'), dados);
      else S.criarRemedio(sel.id, dados);
      recarregar();
    } catch (err) {
      form.querySelector('.erros').innerHTML = listaErros(err);
    }
  });
  $('#rem-cancelar', el).addEventListener('click', resetar);
  el.querySelectorAll('[data-editar-remedio]').forEach(b => b.addEventListener('click', () => {
    const r = S.listarRemediosDoPaciente(sel.id).find(x => x.id === b.dataset.editarRemedio);
    if (!r) return;
    const f = form.elements;
    f.id.value = r.id;
    f.nome.value = r.nome;
    f.dosagem.value = r.dosagem;
    f.finalidade.value = r.finalidade;
    f.prescritoPor.value = r.prescritoPor || '';
    f.horarios.value = r.horarios.join(', ');
    form.querySelectorAll('input[name="dias"]').forEach(c => { c.checked = r.dias.includes(Number(c.value)); });
    $('#form-remedio-titulo', el).textContent = `Editar ${r.nome}`;
    $('#rem-salvar', el).innerHTML = `${ic('check')}Salvar alterações`;
    $('#rem-cancelar', el).hidden = false;
    form.scrollIntoView({ block: 'center' });
    f.nome.focus();
  }));
  el.querySelectorAll('[data-excluir-remedio]').forEach(b => b.addEventListener('click', () => {
    if (!confirm('Excluir este remédio da lista do paciente?')) return;
    try { S.excluirRemedio(b.dataset.excluirRemedio); recarregar(); }
    catch (err) { alert(err.message); }
  }));
}

function abaAnotacoes(sel) {
  return `${aviso('cadeado', 'Anotações privadas: visíveis somente para você.')}
    ${formNovaNota()}
    <h3>Anotações anteriores</h3>
    ${listaNotasHtml(S.listarNotas(sel.id))}`;
}

const formNovaNota = () => `<form id="nova-nota" class="form form-destaque" novalidate>
      <h3>Nova anotação</h3>
      <div class="campo"><label for="nota-data">Data da sessão</label>
        <input id="nota-data" name="data" type="date" value="${hoje()}" required></div>
      <div class="campo"><label for="nota-texto">Anotação</label>
        <textarea id="nota-texto" name="texto" rows="4" required></textarea></div>
      <div class="erros" role="alert"></div>
      <div class="acoes"><button class="btn btn-primario" type="submit">Salvar anotação</button></div>
    </form>`;

const listaNotasHtml = notas => `<ol class="lista-notas">${notas.map(n => `<li class="nota" data-id="${esc(n.id)}">
      <div class="nota-topo"><time datetime="${esc(n.data)}">${ic('calendario')}${fmtData(n.data)}</time>
        <span class="nota-acoes">
          <button class="btn btn-peq" type="button" data-acao="editar">${ic('lapis')}Editar</button>
          <button class="btn btn-peq btn-perigo" type="button" data-acao="excluir">${ic('lixeira')}Excluir</button>
        </span></div>
      <p class="nota-texto">${esc(n.texto)}</p></li>`).join('') || '<li class="muted">Nenhuma anotação ainda.</li>'}
    </ol>`;

// Painel de anotações ao lado da videochamada (só para o psicólogo). Redesenha só o painel, sem derrubar a chamada.
function painelNotasChamada(box, sel) {
  const desenhar = () => {
    box.innerHTML = `<h2>Anotações · ${esc(sel.nome)}</h2>
      ${aviso('cadeado', 'Só você vê este painel. O paciente não tem acesso.')}
      ${formNovaNota()}
      <h3>Anotações anteriores</h3>
      ${listaNotasHtml(S.listarNotas(sel.id))}`;
    ligarNotas(box, sel, desenhar);
  };
  desenhar();
}

function ligarNotas(el, sel, recarregar) {
  const form = $('#nova-nota', el);
  form.addEventListener('submit', e => {
    e.preventDefault();
    try {
      S.criarNota(sel.id, form.elements.data.value, form.elements.texto.value);
      recarregar();
    } catch (err) {
      form.querySelector('.erros').innerHTML = listaErros(err);
    }
  });
  $('.lista-notas', el).addEventListener('click', e => {
    const btn = e.target.closest('button[data-acao]');
    if (!btn) return;
    const li = btn.closest('.nota');
    const nota = S.listarNotas(sel.id).find(n => n.id === li.dataset.id);
    if (!nota) return;
    if (btn.dataset.acao === 'excluir') {
      if (confirm('Excluir esta anotação? Esta ação não pode ser desfeita.')) { S.excluirNota(nota.id); recarregar(); }
      return;
    }
    li.innerHTML = `<form class="form" novalidate>
      <div class="campo"><label for="ed-data">Data da sessão</label>
        <input id="ed-data" name="data" type="date" value="${esc(nota.data)}" required></div>
      <div class="campo"><label for="ed-texto">Anotação</label>
        <textarea id="ed-texto" name="texto" rows="4" required>${esc(nota.texto)}</textarea></div>
      <div class="erros" role="alert"></div>
      <div class="acoes"><button class="btn btn-primario btn-peq" type="submit">Salvar</button>
        <button class="btn btn-peq btn-fantasma" type="button" data-cancelar>Cancelar</button></div>
    </form>`;
    const f = li.querySelector('form');
    f.elements.texto.focus();
    f.querySelector('[data-cancelar]').addEventListener('click', recarregar);
    f.addEventListener('submit', ev => {
      ev.preventDefault();
      try { S.editarNota(nota.id, f.elements.data.value, f.elements.texto.value); recarregar(); }
      catch (err) { f.querySelector('.erros').innerHTML = listaErros(err); }
    });
  });
}

// ---------- Videochamada (Jitsi) ----------
let jitsiPromise;
function carregarJitsi() {
  if (window.JitsiMeetExternalAPI) return Promise.resolve();
  jitsiPromise ??= new Promise((ok, falha) => {
    const s = document.createElement('script');
    s.src = 'https://meet.jit.si/external_api.js';
    s.onload = ok;
    s.onerror = () => { jitsiPromise = null; falha(new Error('Falha ao carregar o Jitsi.')); };
    document.head.appendChild(s);
  });
  return jitsiPromise;
}

export function chamada(el, [idPsicologo, idPaciente]) {
  const me = A.usuarioAtual();
  const autorizado = (me.tipo === 'paciente' && me.id === idPaciente) ||
    (me.tipo === 'psicologo' && me.perfilId === idPsicologo);
  if (!autorizado) {
    el.innerHTML = `<section class="card vazio">${ic('cadeado')}<h1>Acesso negado</h1><p class="muted">Você não participa desta consulta.</p>
      <a class="btn" href="${inicio(me)}">Voltar</a></section>`;
    return;
  }
  const psi = S.getPsicologo(idPsicologo);
  const outro = me.tipo === 'paciente'
    ? (psi?.nome || 'psicólogo')
    : (S.meusPacientes().find(p => p.id === idPaciente)?.nome || 'paciente');
  const ehPsi = me.tipo === 'psicologo';
  const pacienteNotas = ehPsi ? S.meusPacientes().find(p => p.id === idPaciente) : null;
  const sair = () => {
    const rascunho = el.querySelector('#nota-texto')?.value.trim();
    if (rascunho && !confirm('Há uma anotação não salva. Encerrar mesmo assim?')) return;
    go(inicio(me));
  };
  // Para o psicólogo, a chamada fica à esquerda e as anotações à direita, na mesma janela.
  const montar = principal => {
    el.innerHTML = `<div class="chamada-layout${ehPsi ? ' com-notas' : ''}">
      <div class="chamada-principal">${principal}</div>
      ${ehPsi ? `<aside class="card notas-chamada" id="notas-chamada" aria-label="Anotações da consulta">
        ${pacienteNotas ? '' : '<p class="muted">Este paciente não está vinculado a você, então não é possível fazer anotações.</p>'}
      </aside>` : ''}
    </div>`;
    if (pacienteNotas) painelNotasChamada($('#notas-chamada', el), pacienteNotas);
    $('#encerrar', el).addEventListener('click', sair);
  };

  // Consulta com link do Google Meet: o Meet não pode ser incorporado, então abre fora da página.
  const consulta = S.consultaDaChamada(idPsicologo, idPaciente);
  if (consulta?.linkMeet) {
    montar(`<section class="card chamada-meet">
      <span class="meet-ic">${ic('video')}</span>
      <h1>Consulta com ${esc(outro)}</h1>
      <p class="data-consulta">${esc(fmtConsulta(consulta.dataHora))}</p>
      ${ehPsi
        ? `<p>O Google Meet abre numa janela à esquerda da tela, e as anotações ficam aqui ao lado.
            Se precisar, arraste esta janela para a direita (no Windows: tecla Windows + →).</p>`
        : `<p>Esta consulta acontece no <strong>Google Meet</strong>, que abre em uma nova aba.
            Deixe esta aba aberta para voltar à Vida Viva depois.</p>`}
      <div class="acoes">
        <a class="btn btn-primario btn-grande" id="abrir-meet" href="${esc(consulta.linkMeet)}" target="_blank" rel="noopener noreferrer">${ehPsi ? 'Abrir Google Meet ao lado ↗' : 'Entrar no Google Meet ↗'}</a>
        <button class="btn" type="button" id="encerrar">Encerrar</button>
      </div>
      <p class="muted pequeno">É preciso entrar com uma conta Google para participar.</p>
    </section>`);
    if (ehPsi) {
      $('#abrir-meet', el).addEventListener('click', e => {
        const largura = Math.round(screen.availWidth * 0.62);
        const jan = window.open(consulta.linkMeet, 'vidaviva-meet',
          `popup,width=${largura},height=${screen.availHeight},left=0,top=0`);
        if (jan) {
          e.preventDefault();
          try { jan.opener = null; } catch { /* sem acesso: ignora */ }
        }
      });
    }
    return;
  }

  const sala = `vidaviva-${idPaciente}-${idPsicologo}`;
  montar(`<section class="chamada">
    <div class="chamada-topo">
      <div><p class="eyebrow">Sessão por vídeo</p><h1>Consulta com ${esc(outro)}</h1></div>
      <button class="btn btn-perigo" type="button" id="encerrar">Encerrar</button>
    </div>
    <div id="jitsi" class="jitsi"><p class="muted centro">Carregando videochamada…</p></div>
    <p class="muted pequeno">${ic('cadeado')} Sala privada: <code>${esc(sala)}</code></p>
  </section>`);
  let api = null;
  let ativo = true;
  carregarJitsi().then(() => {
    if (!ativo) return;
    const alvo = $('#jitsi');
    alvo.innerHTML = '';
    api = new window.JitsiMeetExternalAPI('meet.jit.si', {
      roomName: sala,
      parentNode: alvo,
      width: '100%',
      height: '100%',
      userInfo: { displayName: me.nome },
      configOverwrite: { prejoinPageEnabled: true },
    });
    api.addListener('readyToClose', sair);
  }).catch(err => {
    if (ativo) $('#jitsi').innerHTML = `<p class="erro-box">${esc(err.message)} Verifique sua conexão.</p>`;
  });
  return () => { ativo = false; api?.dispose(); };
}

export function naoEncontrado(el) {
  el.innerHTML = `<section class="card vazio">${ic('busca')}<h1>Página não encontrada</h1>
    <p class="muted">O endereço pode ter mudado. Volte ao início para continuar.</p><a class="btn btn-primario" href="#/">Ir para o início</a></section>`;
}
