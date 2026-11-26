import * as S from './store.js';
import * as A from './auth.js';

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
const avatar = (p, classe = '') =>
  `<span class="avatar ${classe}" style="--hue:${Number(p.hue) || 170}" aria-hidden="true">${esc(iniciais(p.nome))}</span>`;
const miniPsi = p => `<div class="mini">${avatar(p)}<div><strong>${esc(p.nome)}</strong><span class="tag">${esc(p.especialidade)}</span></div></div>`;

const fmtIso = iso => new Date(iso).toLocaleDateString('pt-BR');
const fmtData = d => { const [a, m, dia] = d.split('-'); return `${dia}/${m}/${a}`; };
const hoje = () => new Date().toLocaleDateString('sv-SE'); // AAAA-MM-DD local
const listaErros = err => `<ul>${(err.erros || [err.message]).map(e => `<li>${esc(e)}</li>`).join('')}</ul>`;

export const logoSvg = (classe = '') => `<svg class="logo ${classe}" viewBox="0 0 32 32" aria-hidden="true">
  <circle cx="16" cy="16" r="15" fill="#e9e3fb"/>
  <path d="M16 25.5c-5.5-3.3-9-7.4-9-11.6A4.9 4.9 0 0 1 16 11a4.9 4.9 0 0 1 9 2.9c0 4.2-3.5 8.3-9 11.6z" fill="#0f766e"/>
  <path d="M16 13.5v10M16 18l3-2.5M16 20.5l-3-2.5" stroke="#e9e3fb" stroke-width="1.4" stroke-linecap="round" fill="none"/>
</svg>`;

// ---------- Cabeçalho ----------
export function header(el) {
  const me = A.usuarioAtual();
  el.innerHTML = `<div class="topo-in">
    <a class="marca" href="#/">${logoSvg()}<span>Vida Viva</span></a>
    <nav aria-label="Principal">
      <a class="link-nav" href="#/psicologos">Psicólogos</a>
      ${me ? `
        <span class="ola" title="${esc(me.nome)}">${esc(me.nome)}</span>
        <a class="btn btn-peq" href="${inicio(me)}">${me.tipo === 'psicologo' ? 'Painel' : 'Minha conta'}</a>
        <button class="btn btn-peq btn-fantasma" type="button" id="sair">Sair</button>`
      : `
        <a class="btn btn-peq btn-fantasma" href="#/login">Entrar</a>
        <a class="btn btn-peq btn-primario" href="#/cadastro">Criar conta</a>`}
    </nav></div>`;
  $('#sair', el)?.addEventListener('click', () => { A.logout(); go('#/'); });
}

// ---------- Home ----------
export function home(el) {
  const me = A.usuarioAtual();
  const atual = me?.tipo === 'paciente' && me.psicologoAtualId ? S.getPsicologo(me.psicologoAtualId) : null;
  el.innerHTML = `
  <section class="hero">
    ${logoSvg('logo-hero')}
    <h1>Vida Viva</h1>
    <p class="lead">Cuidar da mente é um ato de coragem. Encontre o psicólogo certo para você e converse por vídeo, no seu tempo.</p>
    <a class="btn btn-primario btn-grande" href="#/psicologos">Ver psicólogos</a>
  </section>
  ${atual ? `
  <section class="card destaque" aria-labelledby="h-atual">
    <h2 id="h-atual">Seu psicólogo atual</h2>
    ${miniPsi(atual)}
    ${(c => (c ? `<p class="data-consulta mt">📅 Próxima consulta: ${esc(fmtConsulta(c.dataHora))}</p>` : ''))(S.minhaProximaConsulta())}
    <div class="acoes">
      <a class="btn btn-primario" href="#/chamada/${esc(atual.id)}/${esc(me.id)}">Iniciar videochamada</a>
      <a class="btn" href="#/psicologo/${esc(atual.id)}">Ver perfil</a>
    </div>
  </section>` : ''}
  ${me?.tipo === 'psicologo' ? `
  <section class="card destaque">
    <h2>Olá, ${esc(me.nome)}</h2>
    <p>Veja seus pacientes e suas anotações de sessão.</p>
    <a class="btn btn-primario" href="#/painel">Abrir painel</a>
  </section>` : ''}
  <section class="passos" aria-label="Como funciona">
    <div class="card passo"><span class="num">1</span><h2>Escolha</h2><p>Conheça psicólogos de várias especialidades e escolha quem combina com você.</p></div>
    <div class="card passo"><span class="num">2</span><h2>Converse</h2><p>Sessões por videochamada direto do navegador, sem instalar nada.</p></div>
    <div class="card passo"><span class="num">3</span><h2>Acompanhe</h2><p>Seu psicólogo registra a evolução das sessões com total sigilo.</p></div>
  </section>`;
}

// ---------- Lista de psicólogos ----------
const cardPsi = p => `<a class="card psi-card" href="#/psicologo/${esc(p.id)}" data-requer-login>
  ${avatar(p)}
  <div><h2 class="psi-nome">${esc(p.nome)}</h2><p class="tag">${esc(p.especialidade)}</p><p class="bio">${esc(p.bio)}</p></div>
</a>`;

export function lista(el) {
  el.innerHTML = `
  <h1>Nossos psicólogos</h1>
  <p class="muted">Profissionais acolhedores, prontos para te ouvir.</p>
  <div class="busca campo">
    <label for="busca">Buscar por nome ou especialidade</label>
    <input id="busca" type="search" placeholder="Ex.: ansiedade, luto, Carlos…" autocomplete="off">
  </div>
  <p id="contagem" class="muted" aria-live="polite"></p>
  <div id="grade" class="grade"></div>`;
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const desenhar = () => {
    const q = norm($('#busca').value.trim());
    const ps = S.getPsicologos().filter(p => !q || norm(`${p.nome} ${p.especialidade}`).includes(q));
    $('#grade').innerHTML = ps.map(cardPsi).join('') || '<p>Nenhum psicólogo encontrado.</p>';
    $('#contagem').textContent = `${ps.length} psicólogo(s) encontrado(s)`;
  };
  $('#busca').addEventListener('input', desenhar);
  desenhar();
}

// ---------- Login (página, tela de bloqueio e modal) ----------
function formLogin(next, idp) {
  const qs = next ? `?next=${encodeURIComponent(next)}` : '';
  return `<form class="form" id="${idp}-form" novalidate>
    <div class="campo"><label for="${idp}-email">E-mail</label>
      <input id="${idp}-email" name="email" type="email" autocomplete="email" required></div>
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

export function login(el, _p, q) {
  const me = A.usuarioAtual();
  if (me) return go(destino(q.next, me));
  el.innerHTML = `<section class="card auth"><h1>Entrar</h1>${formLogin(q.next, 'login')}</section>`;
  ligarLogin($('#login-form'), q.next);
}

export function loginGate(el, next) {
  el.innerHTML = `<section class="card auth"><h1>Entre para continuar</h1>
    <p class="muted">Faça login para ver perfis, escolher seu psicólogo e iniciar videochamadas.</p>
    ${formLogin(next, 'login')}</section>`;
  ligarLogin($('#login-form'), next);
}

export function abrirLoginModal(next) {
  const dlg = $('#modal-login');
  dlg.innerHTML = `<div class="modal-corpo">
    <button class="fechar" type="button" aria-label="Fechar">×</button>
    <h2 id="modal-titulo">Entre para continuar</h2>
    <p class="muted">Para ver o perfil e falar com um psicólogo, entre na sua conta.</p>
    ${formLogin(next, 'modal')}</div>`;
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
  el.innerHTML = `<section class="card auth"><h1>Criar conta</h1>
  <form class="form" id="cad-form" novalidate>
    <div class="campo"><label for="cad-nome">Nome completo</label>
      <input id="cad-nome" name="nome" autocomplete="name" required></div>
    <div class="campo"><label for="cad-email">E-mail</label>
      <input id="cad-email" name="email" type="email" autocomplete="email" required></div>
    <div class="campo"><label for="cad-senha">Senha</label>
      <input id="cad-senha" name="senha" type="password" autocomplete="new-password" minlength="6" required aria-describedby="cad-senha-dica">
      <small id="cad-senha-dica" class="muted">Mínimo de 6 caracteres.</small></div>
    <fieldset class="campo"><legend>Tipo de conta</legend>
      <label class="opcao"><input type="radio" name="tipo" value="paciente" checked> Paciente</label>
      <label class="opcao"><input type="radio" name="tipo" value="psicologo"> Psicólogo(a)</label>
    </fieldset>
    <div id="bloco-psi" hidden>
      <div class="campo"><label for="cad-perfil">Qual perfil da lista você assume?</label>
        <select id="cad-perfil" name="perfilId">
          ${livres.map(p => `<option value="${esc(p.id)}">${esc(p.nome)} — ${esc(p.especialidade)}</option>`).join('')}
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
  </form></section>`;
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
      ? '<p class="selo">✓ Seu psicólogo atual</p>'
      : '<button class="btn btn-primario" type="button" id="escolher">Escolher como meu psicólogo</button>'}
      <a class="btn" href="#/chamada/${esc(p.id)}/${esc(me.id)}">Iniciar videochamada</a>`;
  } else if (me.perfilId === p.id) {
    acoes = '<p class="selo">Este é o seu perfil público.</p><a class="btn btn-primario" href="#/painel">Abrir painel</a>';
  } else {
    acoes = '<p class="muted">Contas de psicólogo não escolhem psicólogos nem iniciam chamadas por aqui.</p>';
  }
  el.innerHTML = `<a class="voltar" href="#/psicologos">← Voltar para a lista</a>
  <article class="card perfil">
    ${avatar(p, 'grande')}
    <h1>${esc(p.nome)}</h1>
    <p class="tag">${esc(p.especialidade)}</p>
    <p class="bio-longa">${esc(p.bio)}</p>
    <div class="acoes">${acoes}</div>
    <p id="msg" class="msg" role="status"></p>
  </article>`;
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

// ---------- Minha conta (paciente) ----------
const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const ORDEM_DIAS = [1, 2, 3, 4, 5, 6, 0];
const fmtDias = ds => (ds.length === 7 ? 'Todos os dias' : ORDEM_DIAS.filter(d => ds.includes(d)).map(d => DIAS[d]).join(', '));
const fmtConsulta = dh => {
  const d = new Date(dh);
  return `${d.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })} às ${dh.slice(11, 16)}`;
};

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
      <h3>${DIAS[d.getDay()]} <span class="muted">${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}</span>${ehHoje ? ' <small class="selo-hoje">hoje</small>' : ''}</h3>
      ${itens.length ? `<ul>${itens.map(i => `<li class="ev ev-${i.tipo}">${i.html}</li>`).join('')}</ul>` : '<p class="muted pequeno">Nada agendado</p>'}
    </div>`;
  }).join('')}</div>`;
}

function tabelaRemedios(remedios) {
  if (!remedios.length) return '<p class="muted">Nenhum remédio cadastrado.</p>';
  return `<div class="tabela-wrap"><table class="tabela">
    <caption class="sr-only">Remédios, horários, dosagem e finalidade</caption>
    <thead><tr><th scope="col">Horários</th><th scope="col">Remédio</th><th scope="col">Dosagem</th>
      <th scope="col">Para que serve</th><th scope="col">Dias</th><th scope="col"><span class="sr-only">Ações</span></th></tr></thead>
    <tbody>${remedios.map(r => `<tr>
      <td class="horas">${r.horarios.map(h => `<span class="hora">${h}</span>`).join(' ')}</td>
      <th scope="row">${esc(r.nome)}</th><td>${esc(r.dosagem)}</td><td>${esc(r.finalidade)}</td><td>${fmtDias(r.dias)}</td>
      <td><button class="btn btn-peq btn-perigo" type="button" data-excluir-remedio="${esc(r.id)}" aria-label="Excluir ${esc(r.nome)}">Excluir</button></td>
    </tr>`).join('')}</tbody></table></div>`;
}

const formRemedio = () => `<form id="form-remedio" class="form form-remedio" novalidate>
  <h3>Adicionar remédio</h3>
  <div class="campos-2">
    <div class="campo"><label for="rem-nome">Nome do remédio</label><input id="rem-nome" name="nome" required></div>
    <div class="campo"><label for="rem-dose">Dosagem</label><input id="rem-dose" name="dosagem" placeholder="Ex.: 50 mg (1 comprimido)" required></div>
  </div>
  <div class="campo"><label for="rem-fin">Para que serve</label><input id="rem-fin" name="finalidade" placeholder="Ex.: Ajuda a regular o sono" required></div>
  <div class="campo"><label for="rem-horas">Horários</label>
    <input id="rem-horas" name="horarios" placeholder="08:00, 20:00" inputmode="numeric" required aria-describedby="rem-horas-dica">
    <small id="rem-horas-dica" class="muted">Formato HH:MM, separados por vírgula.</small></div>
  <fieldset class="campo"><legend>Dias da semana</legend>
    <div class="dias-check">${ORDEM_DIAS.map(d => `<label class="opcao"><input type="checkbox" name="dias" value="${d}" checked> ${DIAS[d]}</label>`).join('')}</div>
  </fieldset>
  <div class="erros" role="alert"></div>
  <button class="btn btn-primario" type="submit">Adicionar remédio</button>
</form>`;

export function minhaConta(el) {
  const me = A.usuarioAtual();
  const atual = me.psicologoAtualId ? S.getPsicologo(me.psicologoAtualId) : null;
  const anteriores = (me.historico || []).filter(h => h.ate).reverse();
  const chamada = p => `#/chamada/${esc(p.id)}/${esc(me.id)}`;
  const consulta = S.minhaProximaConsulta();
  const remedios = S.listarRemedios();
  el.innerHTML = `<h1>Minha conta</h1>
  <p class="muted">${esc(me.nome)} · ${esc(me.email)}</p>
  <section class="card bloco consulta-box" aria-labelledby="h-consulta">
    <h2 id="h-consulta">Próxima consulta</h2>
    ${consulta && atual ? `<p class="data-consulta">📅 ${esc(fmtConsulta(consulta.dataHora))}</p>
      <p>com ${esc(atual.nome)}, por ${consulta.linkMeet ? 'Google Meet' : 'videochamada'}.</p>
      ${consulta.linkMeet
        ? `<a class="btn btn-primario" href="${esc(consulta.linkMeet)}" target="_blank" rel="noopener noreferrer">Entrar no Google Meet ↗</a>`
        : `<a class="btn btn-primario" href="${chamada(atual)}">Iniciar videochamada</a>`}`
    : '<p class="muted">Nenhuma consulta agendada. Seu psicólogo agenda a próxima pelo painel dele.</p>'}
  </section>
  <section class="card bloco" aria-labelledby="h-atual">
    <h2 id="h-atual">Psicólogo atual</h2>
    ${atual ? `${miniPsi(atual)}
      <div class="acoes">
        <a class="btn btn-primario" href="${chamada(atual)}">Iniciar videochamada</a>
        <a class="btn" href="#/psicologo/${esc(atual.id)}">Ver perfil</a>
        <a class="btn btn-fantasma" href="#/psicologos">Trocar de psicólogo</a>
      </div>`
    : `<p>Você ainda não escolheu um psicólogo.</p><a class="btn btn-primario" href="#/psicologos">Ver psicólogos</a>`}
  </section>
  <section class="card bloco" aria-labelledby="h-rem">
    <h2 id="h-rem">Meus remédios</h2>
    <h3>Calendário da semana</h3>
    ${calendarioSemana(remedios, consulta)}
    <h3 class="mt">Tabela de horários</h3>
    ${tabelaRemedios(remedios)}
    ${formRemedio()}
  </section>
  <section class="card bloco" aria-labelledby="h-hist">
    <h2 id="h-hist">Psicólogos anteriores</h2>
    ${anteriores.length ? `<ul class="historico">${anteriores.map(h => {
      const p = S.getPsicologo(h.psicologoId);
      return p ? `<li>${miniPsi(p)}<span class="muted">${fmtIso(h.desde)} – ${fmtIso(h.ate)}</span>
        <a class="btn btn-peq" href="${chamada(p)}">Iniciar videochamada</a></li>` : '';
    }).join('')}</ul>` : '<p class="muted">Nenhum psicólogo anterior.</p>'}
  </section>`;

  const form = $('#form-remedio', el);
  form.addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(form);
    try {
      S.criarRemedio({
        nome: fd.get('nome'), dosagem: fd.get('dosagem'), finalidade: fd.get('finalidade'),
        horarios: String(fd.get('horarios')).split(','), dias: fd.getAll('dias'),
      });
      minhaConta(el);
      $('#h-rem', el).scrollIntoView({ block: 'start' });
    } catch (err) {
      form.querySelector('.erros').innerHTML = listaErros(err);
    }
  });
  el.querySelectorAll('[data-excluir-remedio]').forEach(b => b.addEventListener('click', () => {
    if (!confirm('Excluir este remédio da sua lista?')) return;
    S.excluirRemedio(b.dataset.excluirRemedio);
    minhaConta(el);
  }));
}

// ---------- Painel (psicólogo) ----------
export function painel(el, [idSel]) {
  const me = A.usuarioAtual();
  const meuPerfil = S.getPsicologo(me.perfilId);
  const pacientes = S.meusPacientes();
  const sel = pacientes.find(p => p.id === idSel) || null;
  el.innerHTML = `<h1>Painel</h1>
  <p class="muted">${esc(me.nome)}${meuPerfil ? ` · ${esc(meuPerfil.especialidade)} · <a href="#/psicologo/${esc(meuPerfil.id)}">ver meu perfil público</a>` : ''}</p>
  <div class="painel">
    <aside class="card pacientes" aria-labelledby="h-pac">
      <h2 id="h-pac">Meus pacientes</h2>
      ${pacientes.length ? `<ul>${pacientes.map(p => `<li>
        <a href="#/painel/${esc(p.id)}"${p.id === idSel ? ' aria-current="page"' : ''}>
          ${avatar({ nome: p.nome, hue: 265 })}<span>${esc(p.nome)}${p.atual ? '' : ' <small class="muted">(ex-paciente)</small>'}</span>
        </a></li>`).join('')}</ul>`
      : '<p class="muted">Nenhum paciente escolheu você ainda.</p>'}
    </aside>
    <section class="card notas" aria-label="Anotações">
      ${sel ? blocoNotas(me, sel) : '<p class="muted">Selecione um paciente para ver as anotações.</p>'}
    </section>
  </div>`;
  if (sel) ligarNotas(el, sel, () => painel(el, [idSel]));
}

function blocoNotas(me, sel) {
  const notas = S.listarNotas(sel.id);
  return `<div class="notas-topo">
      <h2>Anotações · ${esc(sel.nome)}</h2>
      <a class="btn btn-peq" href="#/chamada/${esc(me.perfilId)}/${esc(sel.id)}">Iniciar videochamada</a>
    </div>
    ${sel.atual ? (c => `<form id="form-consulta" class="form consulta-box" novalidate>
      <div class="campo"><label for="consulta-data">Próxima consulta</label>
        <input id="consulta-data" name="dataHora" type="datetime-local" value="${esc(c?.dataHora || '')}" required></div>
      <div class="campo"><label for="consulta-meet">Link do Google Meet <span class="muted">(opcional)</span></label>
        <input id="consulta-meet" name="linkMeet" type="url" inputmode="url" placeholder="https://meet.google.com/abc-defg-hij"
          value="${esc(c?.linkMeet || '')}" aria-describedby="consulta-meet-dica">
        <small id="consulta-meet-dica" class="muted">
          <a href="https://meet.google.com/new" target="_blank" rel="noopener noreferrer">Criar reunião no Google Meet ↗</a>
          e cole o link aqui. Sem link, a chamada usa o Jitsi.</small></div>
      <p class="muted pequeno">${c ? `Agendada: ${esc(fmtConsulta(c.dataHora))}${new Date(c.dataHora) <= new Date() ? ' (já passou)' : ''}${c.linkMeet ? ` · Google Meet: <a href="${esc(c.linkMeet)}" target="_blank" rel="noopener noreferrer">${esc(c.linkMeet.replace('https://', ''))}</a>` : ' · via Jitsi'}` : 'Nenhuma consulta agendada.'}</p>
      <div class="erros" role="alert"></div>
      <div class="acoes"><button class="btn btn-primario btn-peq" type="submit">${c ? 'Reagendar' : 'Agendar'}</button>
        ${c ? '<button class="btn btn-peq btn-fantasma" type="button" id="cancelar-consulta">Cancelar consulta</button>' : ''}</div>
    </form>`)(S.proximaConsultaDoPaciente(sel.id)) : ''}
    <p class="aviso">🔒 Anotações privadas: visíveis somente para você.</p>
    ${formNovaNota()}
    ${listaNotasHtml(notas)}`;
}

const formNovaNota = () => `<form id="nova-nota" class="form nova-nota" novalidate>
      <h3>Nova anotação</h3>
      <div class="campo"><label for="nota-data">Data da sessão</label>
        <input id="nota-data" name="data" type="date" value="${hoje()}" required></div>
      <div class="campo"><label for="nota-texto">Anotação</label>
        <textarea id="nota-texto" name="texto" rows="4" required></textarea></div>
      <div class="erros" role="alert"></div>
      <button class="btn btn-primario" type="submit">Salvar anotação</button>
    </form>`;

const listaNotasHtml = notas => `<ol class="lista-notas">${notas.map(n => `<li class="nota" data-id="${esc(n.id)}">
      <div class="nota-topo"><time datetime="${esc(n.data)}">${fmtData(n.data)}</time>
        <span class="nota-acoes">
          <button class="btn btn-peq" type="button" data-acao="editar">Editar</button>
          <button class="btn btn-peq btn-perigo" type="button" data-acao="excluir">Excluir</button>
        </span></div>
      <p class="nota-texto">${esc(n.texto)}</p></li>`).join('') || '<li class="muted">Nenhuma anotação ainda.</li>'}
    </ol>`;

// Painel de anotações ao lado da videochamada (só para o psicólogo). Redesenha só o painel, sem derrubar a chamada.
function painelNotasChamada(box, sel) {
  const desenhar = () => {
    box.innerHTML = `<h2>Anotações · ${esc(sel.nome)}</h2>
      <p class="aviso">🔒 Só você vê este painel. O paciente não tem acesso.</p>
      ${formNovaNota()}
      <h3>Anotações anteriores</h3>
      ${listaNotasHtml(S.listarNotas(sel.id))}`;
    ligarNotas(box, sel, desenhar);
  };
  desenhar();
}

function ligarNotas(el, sel, recarregar) {
  const fc = $('#form-consulta', el);
  fc?.addEventListener('submit', e => {
    e.preventDefault();
    try { S.definirProximaConsulta(sel.id, fc.elements.dataHora.value, fc.elements.linkMeet.value); recarregar(); }
    catch (err) { fc.querySelector('.erros').innerHTML = listaErros(err); }
  });
  $('#cancelar-consulta', el)?.addEventListener('click', () => {
    if (confirm('Cancelar a próxima consulta deste paciente?')) { S.cancelarProximaConsulta(sel.id); recarregar(); }
  });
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
    el.innerHTML = `<section class="card"><h1>Acesso negado</h1><p>Você não participa desta consulta.</p>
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
      ${ehPsi ? `<aside class="card notas notas-chamada" id="notas-chamada" aria-label="Anotações da consulta">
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
      <h1>Consulta com ${esc(outro)}</h1>
      <p class="data-consulta">📅 ${esc(fmtConsulta(consulta.dataHora))}</p>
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
      <h1>Consulta com ${esc(outro)}</h1>
      <button class="btn btn-perigo" type="button" id="encerrar">Encerrar</button>
    </div>
    <div id="jitsi" class="jitsi"><p class="muted centro">Carregando videochamada…</p></div>
    <p class="muted pequeno">Sala: <code>${esc(sala)}</code></p>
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
  el.innerHTML = `<section class="card"><h1>Página não encontrada</h1><a class="btn" href="#/">Ir para o início</a></section>`;
}
