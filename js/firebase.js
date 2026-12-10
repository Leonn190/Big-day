import { initializeApp, getApp, getApps } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import { getFirestore, collection, doc, setDoc, getDocsFromServer, getDocFromServer, runTransaction, serverTimestamp, onSnapshot } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';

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
  // Envio final imutável no fluxo normal, inclusive entre dispositivos.
  const ref=doc(votos,participanteId);
  await runTransaction(db,async tx=>{
    const [previous,draft]=await Promise.all([tx.get(ref),tx.get(doc(db,'rascunhos',participanteId))]);
    if(previous.exists()) throw Object.assign(Error('Respostas já enviadas. Entre novamente.'),{code:'draft-finalized'});
    if((draft.data()?.state?.reopenToken??null)!==(estado.reopenToken??null))throw Object.assign(Error('O formulário foi reaberto. Entre novamente para recuperar as respostas.'),{code:'draft-conflict'});
    tx.set(ref,{...dados,submittedAt:serverTimestamp()});
  });
}

export async function consultarVotos() {
  const snapshot = await getDocsFromServer(votos);
  return snapshot.docs.map(item => ({ ...item.data(), id: item.id }));
}

// Reabertura atômica: o voto sai da apuração e volta a ser um rascunho.
export async function reabrirFormulario(id) {
  if(!PARTICIPANTS.some(p=>p.id===id))throw Error('Participante inválido.');
  const voteRef=doc(votos,id),draftRef=doc(db,'rascunhos',id);
  const reopenToken=crypto.randomUUID();
  await runTransaction(db,async tx=>{
    const vote=await tx.get(voteRef);
    if(!vote.exists())throw Error('Este formulário já está aberto.');
    const v=vote.data();
    if(v.identity!==id||!v.answers||typeof v.answers!=='object')throw Error('Respostas inválidas; reabertura cancelada.');
    const now=new Date().toISOString();
    const state={...Store.fresh(id),schemaVersion:v.schemaVersion??1,answers:v.answers,review:true,updatedAt:now,reopenToken};
    tx.set(draftRef,{identity:id,state,savedAt:serverTimestamp(),reopenedAt:serverTimestamp()});
    tx.delete(voteRef);
  });
}
export async function recuperarProgresso(id) {
  const official=await getDocFromServer(doc(votos,id));
  if(official.exists()){const v=official.data();return {...v,questionSet:2,index:0,finished:true,onlineSent:true,review:false,updatedAt:v.submittedAt?.toDate().toISOString()};}
  const draft=await getDocFromServer(doc(db,'rascunhos',id));
  return draft.exists()?draft.data().state:null;
}
export async function salvarProgresso(id,state,expectedVersion) {
  if(state.identity!==id||state.onlineSent||!Object.keys(Rules.powers).every(k=>Rules.left(state,k)>=0))throw Error('Progresso inválido.');
  const data=JSON.parse(JSON.stringify({...state,finished:false,onlineSent:false}));
  const ref=doc(db,'rascunhos',id);
  await runTransaction(db,async tx=>{
    const [previous,official]=await Promise.all([tx.get(ref),tx.get(doc(votos,id))]);
    if(official.exists()) throw Object.assign(Error('Respostas já enviadas. Entre novamente.'),{code:'draft-finalized'});
    if((previous.data()?.state?.reopenToken??null)!==(state.reopenToken??null))throw Object.assign(Error('O formulário foi reaberto. Entre novamente.'),{code:'draft-conflict'});
    const version=previous.exists()?(previous.data().state?.updatedAt??null):null;
    if((expectedVersion!==undefined&&version!==expectedVersion)||(version&&Date.parse(version)>Date.parse(data.updatedAt)))throw Object.assign(Error('Existe outro progresso na nuvem. Entre novamente.'),{code:'draft-conflict'});
    tx.set(ref,{identity:id,state:data,savedAt:serverTimestamp()});
  });
}

 
// Modo Javor: um passe global, consumido atomicamente por um único dispositivo.
const javorRef = doc(db, 'config', 'javor');
function javorParticipant(id) { return id !== 'leon' && PARTICIPANTS.some(p => p.id === id); }
export function observarJavor(onChange, onError) {
  return onSnapshot(javorRef, snap => onChange(snap.exists() ? snap.data() : null), onError);
}
export async function ativarJavor(id) {
  if (!javorParticipant(id)) throw Error('Escolha um participante válido.');
  await runTransaction(db, async tx => {
    const [current, vote] = await Promise.all([tx.get(javorRef), tx.get(doc(votos,id))]);
    if (current.exists() && current.data().status === 'armed') throw Error('Já existe uma autorização ativa. Cancele-a primeiro.');
    if (vote.exists()) throw Error('Este participante já enviou as respostas.');
    tx.set(javorRef, {participantId:id,status:'armed',updatedAt:serverTimestamp()});
  });
}
export async function cancelarJavor() {
  await runTransaction(db, async tx => {
    const current = await tx.get(javorRef);
    if (current.exists() && current.data().status === 'armed') {
      tx.update(javorRef, {status:'cancelled',updatedAt:serverTimestamp()});
    }
  });
}
export async function consumirJavor() {
  return runTransaction(db, async tx => {
    const current = await tx.get(javorRef);
    if (!current.exists() || current.data().status !== 'armed') return null;
    const id = current.data().participantId;
    if (!javorParticipant(id)) return null;
    const vote = await tx.get(doc(votos,id));
    if (vote.exists()) return null;
    tx.update(javorRef, {status:'used',updatedAt:serverTimestamp()});
    return id;
  });
}

// Acompanhamento ao vivo; os rascunhos nunca são usados na apuração.
export function observarProgresso(onChange,onError){
  return onSnapshot(collection(db,'rascunhos'),{includeMetadataChanges:true},snap=>onChange(snap.docs.map(d=>({...d.data(),id:d.id})),snap.metadata.fromCache),onError);
}
export function observarVotos(onChange,onError){
  return onSnapshot(votos,{includeMetadataChanges:true},snap=>onChange(snap.docs.map(d=>({...d.data(),id:d.id})),snap.metadata.fromCache),onError);
}
