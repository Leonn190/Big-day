/* IDs permanentes. Edite títulos, enabled e ordem aqui. */
/* Ordem anterior para preservar a posição de quem já começou. */
window.PREVIOUS_QUESTION_ORDER = ["n-p01","n-n01","n-u01","t-01","n-n02","n-p02","n-n03","n-p03","t-02","n-n04","n-p04","n-n05","s-investment","n-p05","n-n06","n-p06","n-n07","t-03","n-p07","n-n08","n-u02","t-04","n-n09","n-p08","n-n10","s-family","n-p09","n-n11","n-n12","t-05","n-p11","n-p22","n-n25","t-06","n-n13","n-p12","n-n14","n-p13","t-08","n-n15","n-u03","n-n16","t-09","n-p14","n-n17","n-p15","t-10","n-n18","n-p16","n-n19","n-p17","t-11","n-n20","n-p18","n-n21","s-labels","n-p19","n-n22","n-u04","n-n23","t-12","n-p20","n-n24","n-p21","t-13","s-predictions"];
window.QUESTIONS = [
  {
    "id": "n-p01",
    "type": "normal",
    "category": "positive",
    "title": "De quem você mais se aproximou ao longo de 2026?",
    "private": false
  },
  {
    "id": "n-n01",
    "type": "normal",
    "category": "negative",
    "title": "De quem você mais se afastou ao longo de 2026?",
    "private": false
  },
  {
    "id": "n-u01",
    "type": "normal",
    "category": "neutral",
    "title": "Com quem do grupo você mais conversou em toda a sua vida?",
    "private": false
  },
  {
    "id": "t-01",
    "type": "tier",
    "title": "Inteligência",
    "labels": {
      "S+": "Intelecto fora da curva.",
      "S": "Extremamente inteligente.",
      "A": "Acima da média.",
      "B": "Na média.",
      "C": "Tem dificuldade com o básico.",
      "D": "Raciocínio questionável.",
      "F": "O cérebro funciona no modo economia de energia."
    }
  },
  {
    "id": "n-n02",
    "type": "normal",
    "category": "negative",
    "title": "Mais bosta.",
    "private": false
  },
  {
    "id": "n-p02",
    "type": "normal",
    "category": "positive",
    "title": "Quem você procuraria caso fosse expulso de casa?",
    "private": false
  },
  {
    "id": "n-n03",
    "type": "normal",
    "category": "negative",
    "title": "Mais insuportável quando bebe.",
    "private": false
  },
  {
    "id": "t-02",
    "type": "tier",
    "title": "O quanto você confia nessa pessoa?",
    "labels": {
      "S+": "Confiaria minha vida sem pensar duas vezes.",
      "S": "Contaria meu maior segredo.",
      "A": "Posso contar com essa pessoa.",
      "B": "Depende da situação.",
      "C": "Ficaria com um pé atrás.",
      "D": "Não confiaria nem um segredo simples.",
      "F": "Me venderia por uma coxinha."
    }
  },
  {
    "id": "n-p03",
    "type": "normal",
    "category": "positive",
    "title": "Quem mais busca unir o grupo?",
    "private": false
  },
  {
    "id": "n-n04",
    "type": "normal",
    "category": "negative",
    "title": "Mais chances de ser preso.",
    "private": false
  },
  {
    "id": "n-p04",
    "type": "normal",
    "category": "positive",
    "title": "Quem você escolheria para trocar de vida?",
    "private": false
  },
  {
    "id": "s-investment",
    "type": "special",
    "mode": "investment",
    "title": "Investimento",
    "subtitle": "Quem terá mais sucesso no futuro?"
  },
  {
    "id": "n-n05",
    "type": "normal",
    "category": "negative",
    "title": "Quem mais perde aura?",
    "private": false
  },
  {
    "id": "n-p05",
    "type": "normal",
    "category": "positive",
    "title": "Se você matasse alguém, para quem contaria?",
    "private": false
  },
  {
    "id": "n-n06",
    "type": "normal",
    "category": "negative",
    "title": "Menor rola.",
    "private": false
  },
  {
    "id": "t-03",
    "type": "tier",
    "title": "Qualidade do humor",
    "labels": {
      "S+": "Patrimônio humorístico da humanidade.",
      "S": "Consegue fazer qualquer situação ficar engraçada.",
      "A": "Frequentemente me faz rir.",
      "B": "Acerta algumas e erra outras.",
      "C": "Raramente tem graça.",
      "D": "Inimigo do humor.",
      "F": "Transforma qualquer conversa do grupo em um velório."
    }
  },
  {
    "id": "n-p06",
    "type": "normal",
    "category": "positive",
    "title": "Quem estaria mais disposto a se sacrificar por outro integrante do grupo?",
    "private": false
  },
  {
    "id": "n-n07",
    "type": "normal",
    "category": "negative",
    "title": "De quem você mais sente nojo?",
    "private": false
  },
  {
    "id": "n-p07",
    "type": "normal",
    "category": "positive",
    "title": "Quem mais evoluiu como pessoa em 2026?",
    "private": false
  },
  {
    "id": "t-04",
    "type": "tier",
    "title": "Aparência",
    "labels": {
      "S+": "Obra de arte.",
      "S": "Muito bonito.",
      "A": "Bonito.",
      "B": "Ok.",
      "C": "Feio.",
      "D": "Muito feio.",
      "F": "Mais feio que bater na mãe."
    }
  },
  {
    "id": "n-n08",
    "type": "normal",
    "category": "negative",
    "title": "Mais talarico.",
    "private": false
  },
  {
    "id": "n-u02",
    "type": "normal",
    "category": "neutral",
    "title": "Quem mais bebe?",
    "private": false
  },
  {
    "id": "n-n09",
    "type": "normal",
    "category": "negative",
    "title": "Mais chances de broxar no ato.",
    "private": false
  },
  {
    "id": "s-family",
    "type": "special",
    "mode": "family",
    "title": "Monte sua família",
    "subtitle": "Escolha 2 pais, 2 filhos, 2 irmãos e 1 tio problemático."
  },
  {
    "id": "n-p08",
    "type": "normal",
    "category": "positive",
    "title": "Mais romântico.",
    "private": false
  },
  {
    "id": "n-n10",
    "type": "normal",
    "category": "negative",
    "title": "Mais caloteiro.",
    "private": false
  },
  {
    "id": "n-p09",
    "type": "normal",
    "category": "positive",
    "title": "Quem faria o melhor governo se fosse eleito presidente do Brasil?",
    "private": false
  },
  {
    "id": "t-05",
    "type": "tier",
    "title": "Cabelo",
    "labels": {
      "S+": "Cabelo de comercial.",
      "S": "Impecável.",
      "A": "Bonito.",
      "B": "Normal.",
      "C": "Pouco bonito.",
      "D": "Muito feio.",
      "F": "Nem o melhor corte salva."
    }
  },
  {
    "id": "n-n11",
    "type": "normal",
    "category": "negative",
    "title": "Mais mentiroso.",
    "private": false
  },
  {
    "id": "n-n12",
    "type": "normal",
    "category": "negative",
    "title": "Mais hipócrita.",
    "private": false
  },
  {
    "id": "n-p11",
    "type": "normal",
    "category": "positive",
    "title": "Mais estiloso.",
    "private": false
  },
  {
    "id": "t-06",
    "type": "tier",
    "title": "Habilidade nos jogos",
    "labels": {
      "S+": "Carrega qualquer time.",
      "S": "Pro player.",
      "A": "Muito bom.",
      "B": "Mediano.",
      "C": "Ruim.",
      "D": "Bot.",
      "F": "Pior que jogar a menos."
    }
  },
  {
    "id": "n-p22",
    "type": "normal",
    "category": "positive",
    "title": "Mais calmo.",
    "private": false
  },
  {
    "id": "n-n25",
    "type": "normal",
    "category": "negative",
    "title": "Quem perde a paciência com mais facilidade?",
    "private": false
  },
  {
    "id": "t-08",
    "type": "tier",
    "title": "Humildade e ego",
    "labels": {
      "S+": "Não se coloca acima de ninguém.",
      "S": "Humilde até quando vence.",
      "A": "Reconhece os próprios limites.",
      "B": "Ego equilibrado.",
      "C": "Se acha mais do que deveria.",
      "D": "Acredita ser superior aos demais.",
      "F": "Acha que o universo gira ao seu redor."
    }
  },
  {
    "id": "n-n13",
    "type": "normal",
    "category": "negative",
    "title": "Pior gosto para mulheres.",
    "private": false
  },
  {
    "id": "n-p12",
    "type": "normal",
    "category": "positive",
    "title": "Melhor nos esportes.",
    "private": false
  },
  {
    "id": "n-n14",
    "type": "normal",
    "category": "negative",
    "title": "Mais chances de cair num golpe óbvio.",
    "private": false
  },
  {
    "id": "t-09",
    "type": "tier",
    "title": "Força física",
    "labels": {
      "S+": "Boss final.",
      "S": "Monstro.",
      "A": "Forte.",
      "B": "Mediano.",
      "C": "Fraco.",
      "D": "Frango.",
      "F": "Perde para uma sacola."
    }
  },
  {
    "id": "n-p13",
    "type": "normal",
    "category": "positive",
    "title": "Quem você escolheria para estar ao seu lado em uma briga?",
    "private": false
  },
  {
    "id": "n-n15",
    "type": "normal",
    "category": "negative",
    "title": "Mais calvo.",
    "private": false
  },
  {
    "id": "n-u03",
    "type": "normal",
    "category": "neutral",
    "title": "Mais tímido.",
    "private": false
  },
  {
    "id": "t-10",
    "type": "tier",
    "title": "Como seria dividir uma casa com essa pessoa?",
    "labels": {
      "S+": "Moraria junto pelo resto da vida.",
      "S": "Moraria junto tranquilamente por anos.",
      "A": "Seria uma boa experiência.",
      "B": "Suportaria algum tempo.",
      "C": "Não aguentaria uma semana.",
      "D": "Não aceitaria morar junto.",
      "F": "Preferiria morar na rua."
    }
  },
  {
    "id": "n-n16",
    "type": "normal",
    "category": "negative",
    "title": "Quem deve acumular mais títulos negativos neste Big Day?",
    "private": false
  },
  {
    "id": "n-p14",
    "type": "normal",
    "category": "positive",
    "title": "Com quem você mais gostaria de fazer uma viagem internacional?",
    "private": false
  },
  {
    "id": "n-n17",
    "type": "normal",
    "category": "negative",
    "title": "Mais vingativo.",
    "private": false
  },
  {
    "id": "t-11",
    "type": "tier",
    "title": "Sobrevivência em um apocalipse zumbi",
    "labels": {
      "S+": "Reconstruiria a civilização.",
      "S": "Sobreviveria até o fim.",
      "A": "Sobreviveria por anos.",
      "B": "Sobreviveria por meses.",
      "C": "Morreria na primeira semana.",
      "D": "Morreria no primeiro dia.",
      "F": "Paciente zero."
    }
  },
  {
    "id": "n-p15",
    "type": "normal",
    "category": "positive",
    "title": "Quem tem mais habilidade tocando um instrumento musical?",
    "private": false
  },
  {
    "id": "n-n18",
    "type": "normal",
    "category": "negative",
    "title": "Quem tem a higiene pessoal mais questionável do grupo?",
    "private": false
  },
  {
    "id": "n-p16",
    "type": "normal",
    "category": "positive",
    "title": "Melhor lábia.",
    "private": false
  },
  {
    "id": "s-labels",
    "type": "special",
    "mode": "labels",
    "title": "Tabela de xingamentos",
    "subtitle": "Associe rótulos. Você pode deixar espaços em branco."
  },
  {
    "id": "n-n19",
    "type": "normal",
    "category": "negative",
    "title": "Maior gado do grupo.",
    "private": false
  },
  {
    "id": "n-p17",
    "type": "normal",
    "category": "positive",
    "title": "Quem você escolheria para defender seu ponto de vista em uma discussão?",
    "private": false
  },
  {
    "id": "n-n20",
    "type": "normal",
    "category": "negative",
    "title": "Quem mais muda de personalidade quando tem uma mulher por perto?",
    "private": false
  },
  {
    "id": "t-12",
    "type": "tier",
    "title": "Como estará sua amizade com essa pessoa em 2030?",
    "labels": {
      "S+": "Super amizade para a vida toda.",
      "S": "Continuaremos extremamente próximos.",
      "A": "Manteremos uma amizade presente.",
      "B": "Amigos que conversam de vez em quando.",
      "C": "Só nos veremos em encontros do grupo.",
      "D": "Provavelmente perderemos contato.",
      "F": "Seremos praticamente desconhecidos."
    }
  },
  {
    "id": "n-p18",
    "type": "normal",
    "category": "positive",
    "title": "Mais criativo.",
    "private": false
  },
  {
    "id": "n-n21",
    "type": "normal",
    "category": "negative",
    "title": "Mais gay.",
    "private": false
  },
  {
    "id": "n-p19",
    "type": "normal",
    "category": "positive",
    "title": "Quem você escolheria para abrir uma empresa?",
    "private": false
  },
  {
    "id": "t-13",
    "type": "tier",
    "title": "Gosto musical",
    "labels": {
      "S+": "DJ oficial do grupo.",
      "S": "Gosto musical impecável.",
      "A": "Passaria o AUX.",
      "B": "Tem músicas boas e ruins.",
      "C": "Dificilmente ouviria a playlist.",
      "D": "Proibido de chegar perto da JBL.",
      "F": "Crime contra a música."
    }
  },
  {
    "id": "n-n22",
    "type": "normal",
    "category": "negative",
    "title": "Maior número de punhetas batidas.",
    "private": false
  },
  {
    "id": "n-u04",
    "type": "normal",
    "category": "neutral",
    "title": "Quem mais mudou em 2026, considerando aparência e jeito?",
    "private": false
  },
  {
    "id": "n-n23",
    "type": "normal",
    "category": "negative",
    "title": "Mais tempo livre.",
    "private": false
  },
  {
    "id": "s-deep-review",
    "type": "special",
    "mode": "deepReview",
    "title": "Quais respostas você gostaria de analisar a fundo?",
    "subtitle": "Escolha duas perguntas diferentes e, em cada uma, um integrante."
  },
  {
    "id": "n-p20",
    "type": "normal",
    "category": "positive",
    "title": "Mais sortudo.",
    "private": false
  },
  {
    "id": "n-n24",
    "type": "normal",
    "category": "negative",
    "title": "Com quem você menos gostaria de trocar de vida?",
    "private": false
  },
  {
    "id": "n-p21",
    "type": "normal",
    "category": "positive",
    "title": "Quem você mais respeita?",
    "private": false
  },
  {
    "id": "s-predictions",
    "type": "special",
    "mode": "predictions",
    "title": "Previsões do grupo",
    "subtitle": "Quem você acha que vai ganhar cada categoria?"
  }
];
