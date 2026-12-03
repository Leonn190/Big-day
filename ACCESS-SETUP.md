# Acesso do Big Day (2026)

Os códigos fixos ficam em `js/participants.js`. O código do Leon é `191919` e libera o painel administrativo. Não há Firebase Authentication, coleção de códigos ou sessões no Firestore. O código e o progresso ficam no navegador; somente o envio final usa a coleção `votos`. O painel consulta essa coleção para verificar os 12 formulários válidos. A simulação é local.

O site utiliza a configuração Firebase existente. As regras versionadas neste repositório permitem leitura sem autenticação e criação de um documento válido por integrante. Se as regras publicadas já permitem a leitura e a gravação de votos, nenhuma configuração adicional é necessária. Um commit não altera automaticamente as regras publicadas no console.
