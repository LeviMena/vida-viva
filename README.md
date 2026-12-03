# Vida Viva (protótipo)

Plataforma que conecta pacientes a psicólogos. HTML + CSS + JavaScript puro (ES modules), sem build, dados no `localStorage`, videochamada via Jitsi Meet.

> **Protótipo: auth e anotações em localStorage NÃO são seguras. Para produção, use backend com autenticação real, criptografia das anotações e conformidade com a LGPD e o sigilo profissional do CFP.**

## Ver online

**https://levimena.github.io/vida-viva/** (GitHub Pages). Os dados ficam no navegador de quem acessa: cada pessoa começa com as contas de teste abaixo.

## Como rodar localmente

```bash
npx serve .
```

Abra o endereço indicado (ex.: http://localhost:3000). Para recomeçar do zero, limpe o `localStorage` do site (DevTools → Application → Local Storage).

## Contas de teste (criadas na primeira execução)

| Tipo      | E-mail              | Senha  |
|-----------|---------------------|--------|
| Paciente  | paciente@teste.com  | 123456 |
| Psicóloga | psicologo@teste.com | 123456 |

A conta de psicólogo assume o perfil **Dra. Ana Beatriz Souza** (p1), e o paciente de teste já começa com ela como psicóloga atual, para o painel ter um paciente de saída.

O paciente de teste também já vem com 3 remédios de exemplo e uma consulta marcada para daqui a 3 dias, às 14h.

## Remédios e próxima consulta

- **Painel (psicólogo)**: cada paciente tem três abas: **Consulta** (agendar, reagendar ou cancelar a próxima consulta), **Medicação** (adicionar, editar e excluir remédios: nome, dosagem, para que serve, prescrito por, horários e dias) e **Anotações**.
- **Minha conta (paciente)**: calendário da semana (segunda a domingo, com o dia de hoje destacado) com os horários de cada remédio e a consulta, e tabela com horários, nome, dosagem, para que serve, dias e quem prescreveu. É **somente leitura**: o paciente não adiciona, não exclui e não altera remédios nem doses.

## Videochamada: Google Meet ou Jitsi

- Ao agendar a consulta, o psicólogo pode colar um **link do Google Meet** (o painel tem o atalho "Criar reunião no Google Meet", que abre meet.google.com/new).
- Com link: os botões de videochamada levam ao Meet, que **abre em nova aba** (o Google não permite incorporar o Meet em outro site). Paciente e psicólogo precisam de conta Google.
- Sem link: a chamada continua no Jitsi, incorporado na página.

## Anotações durante a chamada

- Na tela da chamada, o psicólogo vê um painel de anotações ao lado do vídeo (embaixo, no celular), onde pode criar, editar e excluir anotações sem derrubar a chamada. O paciente não vê esse painel.
- Com Jitsi, vídeo e anotações ficam na mesma página. Com Google Meet, o botão abre o Meet numa janela à esquerda da tela e as anotações ficam na janela da Vida Viva, ao lado.
- Ao clicar em "Encerrar" com uma anotação ainda não salva, o site pede confirmação.

## Estrutura

`index.html`, `css/style.css`, `js/app.js` (roteador por hash), `js/auth.js` (login/cadastro/hash SHA-256), `js/store.js` (dados + regras de acesso), `js/views.js` (telas), `js/icones.js` (ícones SVG em linha). Fontes: Fraunces (títulos) e Inter (texto), via Google Fonts.

## Decisões em pontos ambíguos

- O CSS e os módulos JS são carregados com `?v=AAAAMMDD` (em `index.html` e nos `import`), para o navegador não misturar arquivos novos com antigos em cache. A cada publicação, troque o número em todos os lugares (`grep -rn "?v=" index.html js`), sempre o mesmo valor, senão um módulo pode ser carregado duas vezes.
- Abrir o `index.html` direto (file://) não funciona no Chrome, que bloqueia ES modules nesse modo; use um servidor local.
- O hash da senha é SHA-256 de `email:senha` (o e-mail serve de sal simples).
- Após o cadastro a pessoa já fica logada e volta para a ação que tentou fazer (ou para Minha conta/Painel).
- O perfil do psicólogo exige login; após entrar pelo modal, a pessoa vai para o perfil que clicou.
- "Pacientes do psicólogo" = quem o escolheu, atual ou anteriormente (ex-pacientes aparecem marcados); só se criam anotações para eles.
- Cada perfil da lista só pode ser assumido por uma conta de psicólogo.
- O paciente pode iniciar videochamada com qualquer psicólogo pelo perfil; a sala só abre para o paciente e o psicólogo dela.
- Contas de psicólogo não escolhem psicólogos.
- Quem cadastra, edita e exclui os remédios é o **psicólogo atual** do paciente. Psicólogos não prescrevem: o psicólogo registra a prescrição feita pelo médico (campo "Prescrito por"). O paciente só vê a lista; ex-psicólogos perdem o acesso. A regra é aplicada em `store.js` (`criarRemedio`, `editarRemedio`, `excluirRemedio`) e não só na interface.
- Quem agenda a próxima consulta é o psicólogo, uma por paciente; o paciente só a vê enquanto for futura e com o psicólogo atual.
- O link do Meet é colado à mão pelo psicólogo; gerar o link automaticamente exigiria a API do Google (OAuth + projeto no Google Cloud), inviável sem backend.
- Só são aceitos links no formato `https://meet.google.com/abc-defg-hij`, para evitar que outro endereço seja aberto no lugar da chamada.

## Limitações

- Tudo fica no navegador: qualquer pessoa com acesso ao DevTools lê/edita usuários, hashes e anotações. As checagens de acesso existem apenas nas funções do `store.js` e na interface.
- O hash sem custo (SHA-256 puro) é fraco contra força bruta.
- Os dados não são compartilhados entre navegadores/dispositivos: paciente e psicólogo precisam usar o mesmo navegador para se "verem" no protótipo (a videochamada funciona entre dispositivos, pois o nome da sala é determinístico: `vidaviva-<idPaciente>-<idPsicologo>`).
- O `meet.jit.si` público pode pedir login de moderador e limitar chamadas incorporadas; em produção use um servidor Jitsi próprio ou JaaS.
- Sem recuperação de senha, agendamento ou pagamentos.
