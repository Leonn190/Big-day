# Acesso do Big Day (2026)

Os códigos fixos ficam em `js/participants.js`. O código do Leon libera o painel administrativo. O código e o progresso ficam no navegador. O progresso também é salvo na coleção `rascunhos`: a cada 90 segundos se houve alterações, após 10 segundos sem alterações, ao voltar ao menu e quando a conexão retorna. Ao ocultar ou fechar a página, a sincronização é tentada, mas não garantida pelo navegador. O botão Salvar continua disponível. O salvamento não bloqueia o formulário.

O envio final usa exclusivamente a coleção `votos`. O painel acompanha os rascunhos e os votos em tempo real; somente votos válidos entram na apresentação. A simulação é local. O Modo Javor utiliza `config/javor`.

As regras publicadas do Firestore precisam permitir as operações em `rascunhos`, `votos` e `config`. As regras versionadas são abertas conforme a escolha do organizador; um commit não altera automaticamente as regras publicadas no console. Sem autenticação, o banco não oferece proteção contra alterações externas.
