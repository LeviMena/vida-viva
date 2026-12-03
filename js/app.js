// Roteador por hash.
import { seed } from './store.js?v=20261203';
import { usuarioAtual } from './auth.js?v=20261203';
import * as V from './views.js?v=20261203';

const rotas = [
  [/^\/$/, V.home],
  [/^\/psicologos$/, V.lista],
  [/^\/login$/, V.login],
  [/^\/cadastro$/, V.cadastro],
  [/^\/psicologo\/([\w-]+)$/, V.perfil, { auth: true }],
  [/^\/minha-conta$/, V.minhaConta, { auth: true, tipo: 'paciente' }],
  [/^\/painel(?:\/([\w-]+))?$/, V.painel, { auth: true, tipo: 'psicologo' }],
  [/^\/chamada\/([\w-]+)\/([\w-]+)$/, V.chamada, { auth: true }],
];

let limpar = null;

function render() {
  const [path, qs = ''] = (location.hash.slice(1) || '/').split('?');
  const q = Object.fromEntries(new URLSearchParams(qs));
  const main = document.getElementById('conteudo');
  const dlg = document.getElementById('modal-login');
  if (dlg.open) dlg.close();
  if (typeof limpar === 'function') limpar();
  limpar = null;

  V.header(document.getElementById('topo'), path);
  const me = usuarioAtual();
  const rota = rotas.find(([re]) => re.test(path));
  if (!rota) {
    V.naoEncontrado(main);
  } else {
    const [re, view, opt = {}] = rota;
    const params = path.match(re).slice(1);
    if (opt.auth && !me) {
      V.loginGate(main, `#${path}${qs ? `?${qs}` : ''}`);
    } else if (opt.tipo && me.tipo !== opt.tipo) {
      location.hash = me.tipo === 'psicologo' ? '#/painel' : '#/minha-conta';
      return;
    } else {
      limpar = view(main, params, q);
    }
  }
  main.focus({ preventScroll: true });
  if (!q.secao) window.scrollTo(0, 0);
}

// Link "Pular para o conteúdo": foca o conteúdo sem mudar a rota.
document.querySelector('[data-pular]').addEventListener('click', e => {
  e.preventDefault();
  document.getElementById('conteudo').focus();
});

// Visitante clicando em psicólogo: abre o modal de login e guarda o destino.
document.addEventListener('click', e => {
  const link = e.target.closest('[data-requer-login]');
  if (link && !usuarioAtual()) {
    e.preventDefault();
    V.abrirLoginModal(link.getAttribute('href'));
  }
});

const dlg = document.getElementById('modal-login');
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

await seed();
window.addEventListener('hashchange', render);
render();
