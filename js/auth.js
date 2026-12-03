import * as S from './store.js?v=20261203';

export class ErroValidacao extends Error {
  constructor(erros) {
    super(erros.join(' '));
    this.erros = erros;
  }
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validar(email, senha) {
  const erros = [];
  if (!EMAIL_RE.test(email || '')) erros.push('Informe um e-mail válido (ex.: nome@dominio.com).');
  if ((senha || '').length < 6) erros.push('A senha deve ter no mínimo 6 caracteres.');
  return erros;
}

export async function login(email, senha) {
  email = (email || '').trim().toLowerCase();
  const erros = validar(email, senha);
  if (erros.length) throw new ErroValidacao(erros);
  const u = S.findUserByEmail(email);
  if (!u || u.senhaHash !== (await S.hashSenha(email, senha))) {
    throw new ErroValidacao(['E-mail ou senha incorretos.']);
  }
  S.setSessao(u.id);
  return S.publicUser(u);
}

export async function cadastrar(d) {
  const nome = (d.nome || '').trim();
  const email = (d.email || '').trim().toLowerCase();
  const senha = d.senha || '';
  const tipo = d.tipo;
  const erros = [];
  if (nome.length < 2) erros.push('Informe seu nome.');
  erros.push(...validar(email, senha));
  if (!['paciente', 'psicologo'].includes(tipo)) erros.push('Escolha o tipo de conta.');
  if (EMAIL_RE.test(email) && S.findUserByEmail(email)) erros.push('Já existe uma conta com este e-mail.');

  let perfilId = null;
  if (tipo === 'psicologo') {
    if (d.perfilId === 'novo') {
      if (!(d.especialidade || '').trim()) erros.push('Informe a especialidade do novo perfil.');
    } else if (!S.perfisLivres().some(p => p.id === d.perfilId)) {
      erros.push('Escolha um perfil de psicólogo disponível.');
    } else {
      perfilId = d.perfilId;
    }
  }
  if (erros.length) throw new ErroValidacao(erros);

  if (tipo === 'psicologo' && d.perfilId === 'novo') {
    perfilId = S.addPsicologo({
      nome,
      especialidade: d.especialidade.trim(),
      bio: (d.bio || '').trim() || 'Perfil recém-criado na Vida Viva.',
    }).id;
  }

  const u = S.addUser({
    id: S.uid('u'),
    nome,
    email,
    senhaHash: await S.hashSenha(email, senha),
    tipo,
    ...(tipo === 'paciente' ? { psicologoAtualId: null, historico: [] } : { perfilId }),
  });
  S.setSessao(u.id);
  return S.publicUser(u);
}

export const logout = () => S.setSessao(null);
export const usuarioAtual = S.usuarioAtual;
