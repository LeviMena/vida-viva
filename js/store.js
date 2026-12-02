// Camada de dados (localStorage). Protótipo: NÃO é seguro para produção.
const K = {
  users: 'vv_users',
  psis: 'vv_psicologos',
  notas: 'vv_notas',
  sessao: 'vv_sessao',
  seed: 'vv_seed_v1',
  remedios: 'vv_remedios',
  consultas: 'vv_consultas',
  seed2: 'vv_seed_v2',
};

const read = (k, d = []) => {
  try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; }
};
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));

export const uid = (prefixo = '') =>
  prefixo + (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(16).slice(2) + Date.now().toString(16))
    .replace(/-/g, '').slice(0, 16);

export async function sha256(txt) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
// Hash simples: SHA-256 de "email:senha" (o e-mail funciona como sal).
export const hashSenha = (email, senha) => sha256(`${email.trim().toLowerCase()}:${senha}`);

const PSICOLOGOS_SEED = [
  { id: 'p1', nome: 'Dra. Ana Beatriz Souza', especialidade: 'Ansiedade', hue: 170,
    abordagem: 'TCC e Mindfulness', temas: ["Ansiedade", "Crises de pânico", "Insônia"],
    bio: 'Ajudo pessoas a entenderem e acolherem a ansiedade, com técnicas práticas de regulação emocional e respiração.' },
  { id: 'p2', nome: 'Dr. Carlos Mendes', especialidade: 'Depressão', hue: 260,
    abordagem: 'Terapia Cognitivo-Comportamental', temas: ["Depressão", "Autoestima", "Rotina"],
    bio: 'Atendimento humanizado para quem atravessa a depressão, com foco em reconstruir rotina, vínculos e sentido.' },
  { id: 'p3', nome: 'Dra. Juliana Rocha', especialidade: 'Terapia de casal', hue: 320,
    abordagem: 'Terapia Sistêmica', temas: ["Relacionamentos", "Comunicação", "Conflitos"],
    bio: 'Espaço seguro para casais melhorarem a comunicação, resolverem conflitos e fortalecerem a parceria.' },
  { id: 'p4', nome: 'Dr. Rafael Lima', especialidade: 'TCC (Terapia Cognitivo-Comportamental)', hue: 200,
    abordagem: 'TCC', temas: ["Hábitos", "Ansiedade", "Procrastinação"],
    bio: 'Trabalho com TCC para identificar padrões de pensamento e construir hábitos mais saudáveis, passo a passo.' },
  { id: 'p5', nome: 'Dra. Mariana Alves', especialidade: 'Psicologia infantil', hue: 40,
    abordagem: 'Ludoterapia', temas: ["Crianças", "Orientação de pais", "Escola"],
    bio: 'Atendo crianças e orientação de pais, usando o brincar como ponte para expressar sentimentos.' },
  { id: 'p6', nome: 'Dr. Eduardo Martins', especialidade: 'Luto', hue: 230,
    abordagem: 'Humanista', temas: ["Luto", "Perdas", "Mudanças de vida"],
    bio: 'Acompanho processos de luto e perdas com escuta cuidadosa, respeitando o tempo de cada pessoa.' },
  { id: 'p7', nome: 'Dra. Fernanda Costa', especialidade: 'Transtornos alimentares', hue: 290,
    abordagem: 'Abordagem integrativa', temas: ["Alimentação", "Imagem corporal", "Autoestima"],
    bio: 'Cuidado integral da relação com a comida e com o corpo, em diálogo com nutricionistas e médicos.' },
  { id: 'p8', nome: 'Dr. Thiago Nunes', especialidade: 'Estresse e burnout', hue: 150,
    abordagem: 'TCC', temas: ["Burnout", "Estresse", "Carreira"],
    bio: 'Apoio a profissionais sobrecarregados a recuperar energia, limites saudáveis e equilíbrio entre vida e trabalho.' },
];

export async function seed() {
  if (!localStorage.getItem(K.seed)) await seedBase();
  if (!localStorage.getItem(K.seed2)) seedSaude();
}

// Remédios e próxima consulta de exemplo para o paciente de teste.
function seedSaude() {
  if (getUsers().some(u => u.id === 'u-paciente-teste')) {
    const todos = [0, 1, 2, 3, 4, 5, 6];
    write(K.remedios, [...read(K.remedios),
      { id: uid('r'), idPaciente: 'u-paciente-teste', nome: 'Sertralina', dosagem: '50 mg (1 comprimido)',
        finalidade: 'Antidepressivo, para ansiedade e humor', horarios: ['08:00'], dias: todos,
        prescritoPor: 'Dr. Paulo Ribeiro (psiquiatra)', cadastradoPor: 'p1' },
      { id: uid('r'), idPaciente: 'u-paciente-teste', nome: 'Melatonina', dosagem: '3 mg',
        finalidade: 'Ajuda a regular o sono', horarios: ['22:00'], dias: todos,
        prescritoPor: 'Dr. Paulo Ribeiro (psiquiatra)', cadastradoPor: 'p1' },
      { id: uid('r'), idPaciente: 'u-paciente-teste', nome: 'Vitamina D', dosagem: '2.000 UI (1 cápsula)',
        finalidade: 'Suplementação de vitamina D', horarios: ['12:00'], dias: [1, 3, 5],
        prescritoPor: 'Dr. Paulo Ribeiro (psiquiatra)', cadastradoPor: 'p1' },
    ]);
    const d = new Date();
    d.setDate(d.getDate() + 3);
    write(K.consultas, [...read(K.consultas),
      { idPaciente: 'u-paciente-teste', idPsicologo: 'p1', dataHora: `${d.toLocaleDateString('sv-SE')}T14:00` }]);
  }
  localStorage.setItem(K.seed2, '1');
}

async function seedBase() {
  const agora = new Date().toISOString();
  write(K.psis, PSICOLOGOS_SEED);
  write(K.users, [
    { id: 'u-paciente-teste', nome: 'Paciente Teste', email: 'paciente@teste.com',
      senhaHash: await hashSenha('paciente@teste.com', '123456'), tipo: 'paciente',
      psicologoAtualId: 'p1', historico: [{ psicologoId: 'p1', desde: agora, ate: null }] },
    { id: 'u-psicologo-teste', nome: 'Ana Beatriz Souza', email: 'psicologo@teste.com',
      senhaHash: await hashSenha('psicologo@teste.com', '123456'), tipo: 'psicologo', perfilId: 'p1' },
  ]);
  write(K.notas, []);
  localStorage.setItem(K.seed, '1');
}

// ---------- Usuários e sessão ----------
const getUsers = () => read(K.users);
const saveUsers = us => write(K.users, us);

export function publicUser(u) {
  if (!u) return null;
  const { senhaHash, ...resto } = u;
  return resto;
}
export const findUserByEmail = email => getUsers().find(u => u.email === email.trim().toLowerCase()) || null;
export function addUser(u) {
  const us = getUsers();
  us.push(u);
  saveUsers(us);
  return u;
}

export const setSessao = id => (id ? localStorage.setItem(K.sessao, id) : localStorage.removeItem(K.sessao));
export function usuarioAtual() {
  const id = localStorage.getItem(K.sessao);
  return id ? publicUser(getUsers().find(u => u.id === id)) : null;
}

// ---------- Psicólogos (perfis públicos) ----------
const EXTRAS = Object.fromEntries(PSICOLOGOS_SEED.map(p => [p.id, p]));
export const getPsicologos = () => read(K.psis).map(p => ({ abordagem: '', temas: [], ...p,
  ...(EXTRAS[p.id] ? { abordagem: EXTRAS[p.id].abordagem, temas: EXTRAS[p.id].temas } : {}) }));
export const getPsicologo = id => getPsicologos().find(p => p.id === id) || null;

export function addPsicologo({ nome, especialidade, bio }) {
  const ps = getPsicologos();
  const p = { id: uid('p'), nome, especialidade, bio, hue: Math.floor(Math.random() * 360) };
  ps.push(p);
  write(K.psis, ps);
  return p;
}

// Perfis ainda não assumidos por nenhuma conta de psicólogo.
export function perfisLivres() {
  const usados = new Set(getUsers().filter(u => u.perfilId).map(u => u.perfilId));
  return getPsicologos().filter(p => !usados.has(p.id));
}

// ---------- Paciente: psicólogo atual ----------
export function escolherPsicologo(psicologoId) {
  const me = usuarioAtual();
  if (!me || me.tipo !== 'paciente') throw new Error('Apenas pacientes podem escolher um psicólogo.');
  if (!getPsicologo(psicologoId)) throw new Error('Psicólogo não encontrado.');
  const us = getUsers();
  const u = us.find(x => x.id === me.id);
  if (u.psicologoAtualId === psicologoId) return;
  const agora = new Date().toISOString();
  u.historico = u.historico || [];
  const aberto = u.historico.find(h => !h.ate);
  if (aberto) aberto.ate = agora;
  u.historico.push({ psicologoId, desde: agora, ate: null });
  u.psicologoAtualId = psicologoId;
  saveUsers(us);
}

// ---------- Psicólogo: pacientes e anotações privadas ----------
function psicologoLogado() {
  const me = usuarioAtual();
  if (!me || me.tipo !== 'psicologo' || !me.perfilId) throw new Error('Acesso negado.');
  return me;
}

// Pacientes que escolheram este psicólogo (atuais e anteriores).
export function meusPacientes() {
  const me = psicologoLogado();
  return getUsers()
    .filter(u => u.tipo === 'paciente' &&
      (u.psicologoAtualId === me.perfilId || (u.historico || []).some(h => h.psicologoId === me.perfilId)))
    .map(u => ({ id: u.id, nome: u.nome, email: u.email, atual: u.psicologoAtualId === me.perfilId }))
    .sort((a, b) => (b.atual - a.atual) || a.nome.localeCompare(b.nome));
}

const todasNotas = () => read(K.notas);
const dataValida = d => /^\d{4}-\d{2}-\d{2}$/.test(d || '');

function validarNota(data, texto) {
  if (!dataValida(data)) throw new Error('Informe uma data válida.');
  if (!(texto || '').trim()) throw new Error('A anotação não pode ficar vazia.');
}

export function listarNotas(idPaciente) {
  const me = psicologoLogado();
  return todasNotas()
    .filter(n => n.idPsicologo === me.perfilId && n.idPaciente === idPaciente)
    .sort((a, b) => b.data.localeCompare(a.data) || b.criadoEm.localeCompare(a.criadoEm));
}

export function criarNota(idPaciente, data, texto) {
  const me = psicologoLogado();
  if (!meusPacientes().some(p => p.id === idPaciente)) throw new Error('Este paciente não está vinculado a você.');
  validarNota(data, texto);
  const ns = todasNotas();
  const n = { id: uid('n'), idPsicologo: me.perfilId, idPaciente, data, texto: texto.trim(), criadoEm: new Date().toISOString() };
  ns.push(n);
  write(K.notas, ns);
  return n;
}

function notaDoPsicologo(ns, id) {
  const me = psicologoLogado();
  const n = ns.find(x => x.id === id);
  if (!n || n.idPsicologo !== me.perfilId) throw new Error('Acesso negado.');
  return n;
}

export function editarNota(id, data, texto) {
  const ns = todasNotas();
  const n = notaDoPsicologo(ns, id);
  validarNota(data, texto);
  Object.assign(n, { data, texto: texto.trim(), editadoEm: new Date().toISOString() });
  write(K.notas, ns);
  return n;
}

export function excluirNota(id) {
  const ns = todasNotas();
  notaDoPsicologo(ns, id);
  write(K.notas, ns.filter(n => n.id !== id));
}

// ---------- Medicação ----------
// Quem cadastra, altera e exclui a medicação é o psicólogo atual do paciente, registrando a prescrição médica.
// O paciente só consulta a lista (somente leitura): não pode mudar remédios, doses nem horários.
function pacienteLogado() {
  const me = usuarioAtual();
  if (!me || me.tipo !== 'paciente') throw new Error('Acesso negado.');
  return me;
}
const HORA_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
const ordenarRemedios = rs => rs.sort((a, b) => a.horarios[0].localeCompare(b.horarios[0]) || a.nome.localeCompare(b.nome));

// Paciente: só leitura.
export function listarRemedios() {
  const me = pacienteLogado();
  return ordenarRemedios(read(K.remedios).filter(r => r.idPaciente === me.id));
}

// Psicólogo: só para pacientes atuais dele.
function exigirPacienteAtual(idPaciente) {
  const me = psicologoLogado();
  if (!meusPacientes().some(p => p.id === idPaciente && p.atual)) {
    throw new Error('Só o psicólogo atual do paciente pode ver e alterar a medicação.');
  }
  return me;
}

export function listarRemediosDoPaciente(idPaciente) {
  exigirPacienteAtual(idPaciente);
  return ordenarRemedios(read(K.remedios).filter(r => r.idPaciente === idPaciente));
}

function validarRemedio({ nome, dosagem, finalidade, horarios, dias, prescritoPor }) {
  nome = (nome || '').trim();
  dosagem = (dosagem || '').trim();
  finalidade = (finalidade || '').trim();
  prescritoPor = (prescritoPor || '').trim();
  const hs = [...new Set((horarios || []).map(h => String(h).trim()).filter(Boolean))].sort();
  const ds = [...new Set((dias || []).map(Number))].filter(d => d >= 0 && d <= 6).sort();
  const erros = [];
  if (!nome) erros.push('Informe o nome do remédio.');
  if (!dosagem) erros.push('Informe a dosagem.');
  if (!finalidade) erros.push('Informe para que serve.');
  if (!hs.length || hs.some(h => !HORA_RE.test(h))) erros.push('Informe os horários no formato HH:MM, separados por vírgula (ex.: 08:00, 20:00).');
  if (!ds.length) erros.push('Marque ao menos um dia da semana.');
  if (erros.length) throw Object.assign(new Error(erros.join(' ')), { erros });
  return { nome, dosagem, finalidade, horarios: hs, dias: ds, prescritoPor };
}

export function criarRemedio(idPaciente, dados) {
  const me = exigirPacienteAtual(idPaciente);
  const r = { id: uid('r'), idPaciente, ...validarRemedio(dados),
    cadastradoPor: me.perfilId, atualizadoEm: new Date().toISOString() };
  write(K.remedios, [...read(K.remedios), r]);
  return r;
}

function remedioEditavel(rs, id) {
  const r = rs.find(x => x.id === id);
  if (!r) throw new Error('Remédio não encontrado.');
  exigirPacienteAtual(r.idPaciente);
  return r;
}

export function editarRemedio(id, dados) {
  const rs = read(K.remedios);
  const r = remedioEditavel(rs, id);
  const me = usuarioAtual();
  Object.assign(r, validarRemedio(dados), { cadastradoPor: me.perfilId, atualizadoEm: new Date().toISOString() });
  write(K.remedios, rs);
  return r;
}

export function excluirRemedio(id) {
  const rs = read(K.remedios);
  remedioEditavel(rs, id);
  write(K.remedios, rs.filter(x => x.id !== id));
}

// ---------- Próxima consulta (psicólogo agenda, paciente vê) ----------
const DATAHORA_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

// Aceita só links de reunião do Google Meet (ex.: https://meet.google.com/abc-defg-hij).
const MEET_RE = /^https:\/\/meet\.google\.com\/[a-z]{3}-[a-z]{4}-[a-z]{3}(\?[\w=&%.-]*)?$/;

export function definirProximaConsulta(idPaciente, dataHora, linkMeet = '') {
  const me = psicologoLogado();
  if (!meusPacientes().some(p => p.id === idPaciente && p.atual)) throw new Error('Só é possível agendar para pacientes atuais.');
  if (!DATAHORA_RE.test(dataHora || '')) throw new Error('Informe a data e o horário da consulta.');
  if (new Date(dataHora) <= new Date()) throw new Error('Escolha uma data e horário no futuro.');
  linkMeet = (linkMeet || '').trim();
  if (linkMeet && !MEET_RE.test(linkMeet)) {
    throw new Error('Cole um link válido do Google Meet (ex.: https://meet.google.com/abc-defg-hij).');
  }
  const cs = read(K.consultas).filter(c => !(c.idPaciente === idPaciente && c.idPsicologo === me.perfilId));
  cs.push({ idPaciente, idPsicologo: me.perfilId, dataHora, ...(linkMeet ? { linkMeet } : {}) });
  write(K.consultas, cs);
}

export function cancelarProximaConsulta(idPaciente) {
  const me = psicologoLogado();
  write(K.consultas, read(K.consultas).filter(c => !(c.idPaciente === idPaciente && c.idPsicologo === me.perfilId)));
}

export function proximaConsultaDoPaciente(idPaciente) {
  const me = psicologoLogado();
  return read(K.consultas).find(c => c.idPaciente === idPaciente && c.idPsicologo === me.perfilId) || null;
}

// Consulta futura do paciente logado com o psicólogo atual dele.
export function minhaProximaConsulta() {
  const me = pacienteLogado();
  if (!me.psicologoAtualId) return null;
  const c = read(K.consultas).find(x => x.idPaciente === me.id && x.idPsicologo === me.psicologoAtualId);
  return c && new Date(c.dataHora) > new Date() ? c : null;
}

// Consulta entre um psicólogo e um paciente, só para quem participa dela.
export function consultaDaChamada(idPsicologo, idPaciente) {
  const me = usuarioAtual();
  const participa = me && ((me.tipo === 'paciente' && me.id === idPaciente) ||
    (me.tipo === 'psicologo' && me.perfilId === idPsicologo));
  if (!participa) throw new Error('Acesso negado.');
  return read(K.consultas).find(c => c.idPaciente === idPaciente && c.idPsicologo === idPsicologo) || null;
}
