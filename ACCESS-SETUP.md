# Acesso do Big Day (2026)

1. No Firebase Authentication, habilite o provedor Anônimo.
2. No Firestore, crie a coleção `accessCodes`. Cada documento tem ID igual ao código pessoal de seis dígitos e um campo string `identity` (ID em js/participants.js). Distribua os códigos privadamente; não os coloque no GitHub.
3. Publique o conteúdo de `firestore.rules` no console. O commit do GitHub não publica regras no Firebase.
4. O acesso cria uma sessão técnica por usuário anônimo; o progresso do formulário fica em localStorage, separado por participante. Somente o envio final grava em votos. O envio é único por participante.
5. A apresentação real exige Leon e os 12 formulários válidos do conjunto atual. Simulações não gravam votos. Formulários antigos de 70 perguntas não são válidos no conjunto atual; verifique se existem antes de abrir a votação.

Os códigos de seis dígitos são uma barreira simples, não uma autenticação forte: a leitura por ID permite tentativas de adivinhação. Para exposição pública com dados sensíveis, use autenticação individual robusta ou backend com limitação de tentativas.
