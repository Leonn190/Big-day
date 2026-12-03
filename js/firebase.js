// Conexão do The Big Day com o Firestore (SDK Web via CDN, sem npm).
// Importar em um script type="module" ou via import('./js/firebase.js').
// Exemplo: await enviarVotos(estado.identity, estado);
// Exemplo: const votos = await consultarVotos();
// Publique firestore.rules e configure os códigos privados e a autenticação anônima.
// As regras vinculam cada sessão ao participante autenticado pelo código.
import { initializeApp, getApp, getApps } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import { getFirestore, collection, doc, setDoc, getDocFromServer, getDocsFromServer, serverTimestamp } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';

import { getAuth, signInAnonymously, signOut } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';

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
const auth=getAuth(app);
export async function acessarCodigo(code){
  if(!/^\d{6}$/.test(code))throw new Error('Digite os seis números do código.');
  await auth.authStateReady();
  if(auth.currentUser && !auth.currentUser.isAnonymous) await signOut(auth);
  const user=auth.currentUser || (await signInAnonymously(auth)).user;
  const lookup=await getDocFromServer(doc(db,'accessCodes',code));
  const identity=lookup.data()?.identity;
  if(!lookup.exists()||!window.PARTICIPANTS.some(p=>p.id===identity))throw new Error('Código inválido.');
  await setDoc(doc(db,'accessSessions',user.uid),{code,identity});
  return identity;
}
export async function sairCodigo(){await auth.authStateReady();if(auth.currentUser)await signOut(auth);}
export async function consultarMeuVoto(identity){const snap=await getDocFromServer(doc(votos,identity));return snap.exists()?snap.data():null;}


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
