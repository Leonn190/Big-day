// Conexão do The Big Day com o Firestore (SDK Web via CDN, sem npm).
// Importar em um script type="module" ou via import('./js/firebase.js').
// Exemplo: await enviarVotos(estado.identity, estado);
// Exemplo: const votos = await consultarVotos();
// Publique firestore.rules: somente administrador lê, participantes criam uma vez.
// A identidade escolhida no frontend não autentica o participante.
import { initializeApp, getApp, getApps } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import { getFirestore, collection, doc, setDoc, getDocsFromServer, serverTimestamp } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';

export const firebaseConfig = {
  apiKey: 'AIzaSyAX0oQNOMBsO69sO9f_7Qkdt0DQ4ByM238',
  authDomain: 'bigday-d415b.firebaseapp.com',
  projectId: 'bigday-d415b',
  storageBucket: 'bigday-d415b.firebasestorage.app',
  messagingSenderId: '839559890927',
  appId: '1:839559890927:web:7b34fe8f22d9cf0c04d81a'
};

export const app = getApps().some(item => item.name === 'bigday') ? getApp('bigday') : initializeApp(firebaseConfig, 'bigday');
export const db = getFirestore(app);
export const votos = collection(db, 'votos');

export async function enviarVotos(participanteId, estado) {
  if (typeof participanteId !== 'string' || !/^[a-z0-9_-]+$/i.test(participanteId)) {
    throw new Error('ID de participante inválido.');
  }
  if (!estado || estado.identity !== participanteId || !estado.answers || typeof estado.answers !== 'object' || Array.isArray(estado.answers)) {
    throw new Error('Formulário inválido.');
  }
  // Um documento por participante. Um segundo envio é negado pelas regras.
  // Não salvar códigos de acesso nem dados de login no documento público.
  const dados = JSON.parse(JSON.stringify({
    identity: participanteId,
    schemaVersion: estado.schemaVersion ?? 1,
    answers: Object.fromEntries(Object.entries(estado.answers).map(([id,a])=>[id,a.power==='pass'?{power:'pass'}:a.abstain?{abstain:true}:a]))
  }));
  await setDoc(doc(votos, participanteId), {
    ...dados,
    submittedAt: serverTimestamp()
  });
}

export async function consultarVotos() {
  const snapshot = await getDocsFromServer(votos);
  return snapshot.docs.map(item => ({ ...item.data(), id: item.id }));
}
