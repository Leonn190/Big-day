# The Big Day 2026 — central de resultados

## Acesso
- Abra `admin.html` diretamente (GitHub Pages: https://leonn190.github.io/Big-day/admin.html). Não há link no formulário. A URL não é uma credencial.
- **Experimentar com dados simulados** funciona sem conta; nunca lê ou grava dados do Firebase. Clique **Gerar resultados simulados** para gerar 12 formulários novos, **Analisar resultados** ou **Iniciar apresentação**.
- **Antes de receber votos reais**, publique as regras de segurança abaixo. O código no GitHub não publica regras no Firebase automaticamente.

## Segurança do Firestore
1. Firebase Console > Authentication > Sign-in method: habilite Email/Password. Em Users, crie a conta exclusiva do organizador.
2. Defina a custom claim `admin: true` para o UID dessa conta usando o Firebase Admin SDK num ambiente privado. Use Application Default Credentials (ou credencial de serviço guardada localmente, nunca no GitHub). Exemplo Node.js, com `npm install firebase-admin` num diretório privado:
```js
const { initializeApp, applicationDefault } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
initializeApp({ credential: applicationDefault(), projectId: 'bigday-d415b' });
const uid = 'UID_DA_CONTA_DO_ORGANIZADOR';
(async () => {
  const auth = getAuth();
  const user = await auth.getUser(uid);
  await auth.setCustomUserClaims(uid, { ...user.customClaims, admin: true });
  console.log('Permissão configurada');
})().catch(console.error);
```
3. Firebase Console > Firestore Database > Rules: cole e publique o conteúdo de `firestore.rules`. Alternativamente, com CLI autenticada: `firebase deploy --only firestore:rules --project bigday-d415b`.
4. Entre em admin.html com a conta criada (faça logout/login se a claim foi adicionada após a autenticação). Teste que uma conta comum não consegue consultar `votos`.
5. O formulário continua sem autenticação de participante: cada ID real pode criar um documento uma única vez, mas alguém que conheça o ID pode se passar por ele. Os documentos não podem ser editados/excluídos pelo cliente. Para um evento com risco de fraude, autentique também os votantes e valide as respostas num backend confiável.
6. A regra exige os 70 IDs de resposta em quantidade (não valida o conteúdo integral). A validação completa é feita no processador antes de aceitar resultados. Se as perguntas mudarem, revise a regra de contagem.

## Apresentação
Clique ou Espaço/→ para revelar; ← volta uma etapa; ↑/↓ troca categoria; A revela tudo; F tela cheia. Os controles no rodapé também oferecem navegação, reinício e saída. A apresentação real usa uma fotografia dos dados consultados, não muda enquanto está no palco. A interface não recebe respostas individuais em suas telas.

## Regras de cálculo
- Pontuações normais e tiers existentes em powers.js. Normais: pontos, depois primeiros lugares; empates persistentes mantêm a mesma posição. Sem votos não há conquista. Hipótese sem poderes: mantém respostas observadas, remove auto-votos e limita a quatro posições; não estima respostas de perguntas puladas.
- Tiers: classificação oficial pela média dos pontos efetivos recebidos, incluindo os poderes; empate na média é oficial. Métricas normalizadas usam uma escala fixa de 10 pontos (independente do poder), em [-1,1]. As faixas da apresentação mantêm a combinação de desempenho absoluto (referência S normal = 7) e relativo ao grupo. Os rankings separados positivos e negativos mantêm a soma dos respectivos pontos. X não é avaliação. Ordem dentro de um tier não muda a pontuação.
- Balanceamento: normal 10/7/5/4; Expansão 10/7/5/4/3/2/1; Potencializar 12/9/6/5; Convicto 14/7/5/4. Tiers S/A/B/C/D: +7/+3/0/−3/−7; Potencializar +9/+4/0/−4/−9; Expansão acrescenta S+ (+10) e F (−10), uma vaga cada. Os limites de uso não mudam.
- As fichas contam apenas normais e tiers classificáveis. As tiers são positivas por representarem qualidade/proximidade, salvo gosto musical (neutra). Investimentos e xingamentos têm classificação própria, mas não contam como vitórias; montagens são neutras.
- Relações comparam oportunidades em perguntas equivalentes, excluem os próprios membros ao calcular sintonia e exigem ao menos três questões comparáveis. Para comparação com o coletivo, são necessários três outros avaliadores. Favorecimento usa média de pontos normalizados; tiers positivas são convertidas para [0,1]. Relações empatadas mostram todos os empatados.
- Estrategista: soma da mudança média de posições e mudança de vencedores ao retirar o poder de cada resposta. Polêmico: variância normalizada. Advogado: favorecimento acima da média dos outros ponderado pelo baixo apoio coletivo.
- Novos Secret Awards: Amor Não Correspondido usa a diferença absoluta entre as médias de favorecimento positivo de uma dupla, com pelo menos um lado em 0,30 ou mais. A Panelinha e Guerra Civil usam respectivamente a média das seis relações positivas ou negativas direcionadas entre os três membros. Cada relação exige três oportunidades comparáveis e só participam resultados estritamente positivos. Os títulos de grupo são atribuídos a todos os membros vencedores; empates são oficiais.
- Investidor: soma da fração do orçamento aplicada em cada integrante multiplicada pela fração do patrimônio coletivo recebido por ele. Não é retorno financeiro. Montagens: otimização exata de atribuição sem repetição; quando há empate, exibe uma solução ótima e informa a quantidade.
- Previsões: acertos sobre previsões finais avaliáveis; empate no vencedor conta como acerto. Todas as categorias participam da apresentação, das previsões públicas e das fichas públicas, conforme os critérios de cada resultado. A lista de cinco categorias das fichas usa pontos relativos nas normais e proporção de avaliações nas tiers.
- Não existe poder de anonimato no powers.js atual. Perguntas marcadas private são excluídas do modo apresentação, inclusive das métricas derivadas. O painel bruto autenticado permite inspecioná-las. Respostas com marcação de anonimato reconhecida são excluídas das métricas públicas; se um novo poder for criado, integre-o ao validador e ao processador antes de usá-lo.
- Dados simulados são gerados apenas em memória, sem envio ao Firebase. A importação de JSON autenticada é contingência local, não altera o banco.

## Arquivos
`results.js`: processador; `simulation.js`: simulador; `awards.js`: 22 Secret Awards (14 individuais, 6 duplas e 2 trios), relações e fichas; `presentation.js` + `results.css`: palco; `admin.js` + `admin.html`: central; `app.js` + `firebase.js`: envio oficial.
