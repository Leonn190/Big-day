import { initializeApp, getApp, getApps } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import { getFirestore, collection, doc, setDoc, getDocsFromServer, getDocFromServer, runTransaction, serverTimestamp } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';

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
  // Um documento por participante.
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

export async function recuperarProgresso(id) {
  const official=await getDocFromServer(doc(votos,id));
  if(official.exists()){const v=official.data();return {...v,questionSet:2,index:0,finished:true,onlineSent:true,review:false,updatedAt:v.submittedAt?.toDate().toISOString()};}
  const draft=await getDocFromServer(doc(db,'rascunhos',id));
  return draft.exists()?draft.data().state:null;
}
export async function salvarProgresso(id,state) {
  if(state.identity!==id||state.onlineSent||!Object.keys(Rules.powers).every(k=>Rules.left(state,k)>=0))throw Error('Progresso inválido.');
  const data=JSON.parse(JSON.stringify({...state,finished:false,onlineSent:false}));
  const ref=doc(db,'rascunhos',id);
  await runTransaction(db,async tx=>{
    const previous=await tx.get(ref);
    if(previous.exists()&&Date.parse(previous.data().state.updatedAt)>Date.parse(data.updatedAt))throw Error('Existe um progresso mais recente na nuvem. Entre novamente.');
    tx.set(ref,{identity:id,state:data,savedAt:serverTimestamp()});
  });
}
