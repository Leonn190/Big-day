
const consultarVotos=async()=> (await import('./firebase.js?v=reopen1')).consultarVotos();
const root=document.querySelector('#admin'),{E,avatar,table,pct,money,number}=Presentation,Q=Results.qs();
let authorized=false,real=[],sim=[],source='sim',page='home',by='question',selected=Q[0].id,selectedPerson=PARTICIPANTS[0].id,notice='Valide o código do Leon no formulário para acessar o painel.',loaded=false,busy=false,stopPresentation=null,session=0,demoAccess=false;
let javorState=null,javorReady=false,javorBusy=false,javorSelected='',javorNotice='Consultando o Modo Javor…',javorUnsubscribe=null;
let reopening=new Set(),reopenNotice='';
let drafts=new Map(),draftsReady=false,draftNotice='Consultando progresso na nuvem…',draftUnsubscribe=null,voteUnsubscribe=null;
const personalCode=id=>Object.keys(ACCESS_CODES).find(k=>ACCESS_CODES[k]===id)||'';
function progressCard(p,v){
 const draft=drafts.get(p.id),state=draft?.state;
 let done=0;
 if(v)done=Q.length;
 else if(state?.identity===p.id&&state.answers&&typeof state.answers==='object'){
   done=Q.reduce((n,q)=>{try{return n+(Rules.valid(q,state.answers[q.id],state)?1:0)}catch{return n}},0);
 }
 const known=!!v||draftsReady||!!draft,total=Q.length,remaining=total-done,percent=total?Math.round(done/total*100):0;
 const status=v?'Enviado':!known?'A verificar':!draft?'Sem progresso':state?.reopenToken?'Reaberto':remaining===0?'Pronto para enviar':'Em andamento';
 const date=v?.submittedAt?.toDate?.()||draft?.savedAt?.toDate?.();
 return '<div class="bd-progress-info"><small class="bd-progress-status">'+status+'</small>'+
   (known?'<div class="bd-progress-count"><strong>'+done+'/'+total+'</strong><span>'+percent+'%</span></div><div class="bd-progress-track" role="progressbar" aria-label="Perguntas respondidas" aria-valuemin="0" aria-valuemax="'+total+'" aria-valuenow="'+done+'"><i style="width:'+percent+'%"></i></div><small>'+remaining+' faltam</small>':'<small>Consultando…</small>')+
   (date?'<time title="'+E(date.toLocaleString('pt-BR'))+'">'+(v?'Enviado':'Salvo')+' · '+E(date.toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'}))+'</time>':'')+'</div>';
}
async function watchProgress(){
 try{
   const m=await import('./firebase.js?v=reopen1');
   draftUnsubscribe?.();voteUnsubscribe?.();
   draftUnsubscribe=m.observarProgresso((docs,cache)=>{
     drafts=new Map(docs.filter(d=>d.id===d.identity&&d.state?.identity===d.id).map(d=>[d.id,d]));
     draftsReady=!cache;draftNotice=cache?'Progresso em cache · aguardando conexão.':'Progresso atualizado automaticamente conforme os rascunhos chegam à nuvem.';
     if(authorized&&!stopPresentation)render();
   },e=>{draftsReady=false;draftNotice='Não foi possível acompanhar o progresso na nuvem.';console.error(e);if(authorized&&!stopPresentation)render()});
   voteUnsubscribe=m.observarVotos((docs,cache)=>{
     if(cache)return;
     real=docs.filter(d=>d.id===d.identity&&Results.check(d));loaded=true;
     notice=real.length+' formulários válidos; '+(docs.length-real.length)+' registros inválidos ignorados.';
     if(authorized&&!stopPresentation)render();
   },e=>{console.error(e);if(!loaded)notice='Não foi possível acompanhar os envios.';if(authorized&&!stopPresentation)render()});
 }catch(e){draftNotice='Não foi possível acompanhar o progresso na nuvem.';if(authorized&&!stopPresentation)render()}
}
function javorPanel(){
 const armed=javorState?.status==='armed', used=javorState?.status==='used';
 const choices=PARTICIPANTS.filter(p=>p.id!=='leon'&&!real.some(x=>x.identity===p.id));
 const status=!javorReady?'Indisponível':armed?'Ativo · aguardando '+name(javorState.participantId):used?'Utilizado por '+name(javorState.participantId):'Desligado';
 return '<section class="bd-panel bd-javor"><div class="bd-javor-heading"><h2>Modo Javor</h2><span class="bd-javor-status '+(armed?'is-armed':'')+'">'+status+'</span></div><p>Escolha quem será registrado no próximo dispositivo sem código que tocar em Responder. O modo se desliga automaticamente após um único uso.</p><div class="bd-actions"><select id="javor-person" aria-label="Participante do Modo Javor" '+(armed||javorBusy||!javorReady?'disabled':'')+'><option value="">Escolha o participante</option>'+choices.map(p=>'<option value="'+E(p.id)+'" '+(p.id===javorSelected?'selected':'')+'>'+E(p.name)+'</option>').join('')+'</select><button class="primary" data-act="javor-arm" '+(!javorReady||armed||javorBusy||!choices.some(p=>p.id===javorSelected)?'disabled':'')+'>Ligar Modo Javor</button><button data-act="javor-cancel" '+(!javorReady||!armed||javorBusy?'disabled':'')+'>Desligar</button></div><p role="status">'+E(javorNotice)+'</p></section>';
}
async function watchJavor(){
 try{const m=await import('./firebase.js?v=reopen1');javorUnsubscribe?.();javorUnsubscribe=m.observarJavor(state=>{javorState=state;javorReady=true;javorNotice='';if(state?.status==='armed')javorSelected=state.participantId;else if(state?.status==='used'&&javorSelected===state.participantId)javorSelected='';if(authorized&&!stopPresentation)render()},e=>{javorReady=false;javorNotice='Modo Javor indisponível. Confira as regras do Firebase.';console.error(e);if(authorized&&!stopPresentation)render()})}
 catch(e){javorReady=false;javorNotice='Não foi possível conectar ao Firebase.';if(authorized&&!stopPresentation)render()}
}
async function changeJavor(arm){
 if(!authorized||!javorReady||javorBusy||arm&&!javorSelected)return;
 const id=javorSelected;javorBusy=true;javorNotice='';render();
 try{const m=await import('./firebase.js?v=reopen1');if(arm)await m.ativarJavor(id);else await m.cancelarJavor();}
 catch(e){javorNotice=e.message||'Falha ao atualizar o Modo Javor.';}
 finally{javorBusy=false;if(!stopPresentation)render()}
}
async function reopenForm(id){
 if(!authorized||reopening.has(id)||!real.some(v=>v.identity===id))return;
 if(!confirm('Reabrir o formulário de '+PARTICIPANTS.find(p=>p.id===id).name+'? As respostas serão preservadas, mas sairão dos resultados até o próximo envio.'))return;
 reopening.add(id);reopenNotice='';render();
 try{const m=await import('./firebase.js?v=reopen1');await m.reabrirFormulario(id);real=real.filter(v=>v.identity!==id);reopenNotice='Formulário reaberto. O participante já pode editar e enviar novamente.';}
 catch(e){reopenNotice='Não foi possível reabrir: '+(e.message||'erro de conexão');}
 finally{reopening.delete(id);if(!stopPresentation)render()}
}
const forms=()=>source==='real'&&authorized?real:sim;
const button=(act,label,cls='')=>'<button data-act="'+act+'" class="'+cls+'">'+label+'</button>';
const stat=(label,value)=>'<div class="bd-stat"><span>'+label+'</span><strong>'+value+'</strong></div>';
const name=id=>E(PARTICIPANTS.find(p=>p.id===id)?.name||id);
function login(){root.className='bd-admin';root.innerHTML='<div class="bd-panel bd-login"><div class="bd-kicker">THE BIG DAY / ORGANIZAÇÃO</div><h1>Área reservada.</h1><p role="status">'+E(notice)+'</p><a href="index.html">Voltar ao formulário</a></div>'}
function answer(q,a,identity){if(!a)return '—';if(a.power==='pass')return 'Pulada';if(a.abstain)return 'Abstenção';const power=a.power?' · '+E(Rules.powers[a.power]?.name||a.power):'';if(q.type==='normal')return (a.rank||[]).map((id,i)=>(i+1)+'º '+name(id)+' ('+Rules.rankVote(a.power,i,id===identity)+')').join(' · ')+power;if(q.type==='tier')return Object.entries(a.tiers||{}).map(([id,t])=>name(id)+': '+E(t)+(a.power==='ego'&&id===identity&&t!=='X'?' (−1)':'')).join(' · ')+power;if(q.mode==='deepReview')return (a.requests||[]).map(x=>E(Q.find(z=>z.id===x.question)?.title)+': '+name(x.person)).join('<br>');if(q.mode==='investment')return Object.entries(a.money||{}).filter(([,v])=>v).map(([id,v])=>name(id)+': '+money(v*100000)).join(' · ');if(q.mode==='predictions')return (a.cards||[]).map(c=>E(Q.find(x=>x.id===c.id)?.title)+': '+name(c.person)).join('<br>')+'<br>Rerolls usados: '+(5-a.rerolls);if(q.mode==='perfect')return a.choices.map(c=>E(c.trait)+': '+name(c.person)).join(' · ');if(q.mode==='labels')return Object.entries(a.labels||{}).map(([l,row])=>E(l)+': '+Object.entries(row).filter(([,n])=>n).map(([id,n])=>name(id)+' × '+n).join(', ')).join('<br>');return Object.entries(a.roles||{}).map(([role,id])=>E(role)+': '+name(id)).join(' · ')}
function raw(r){const selector=by==='question'?'<select id="question">'+Q.map(q=>'<option value="'+q.id+'" '+(q.id===selected?'selected':'')+'>'+E(q.title)+' · '+q.type+'</option>').join('')+'</select>':'<select id="person">'+PARTICIPANTS.map(p=>'<option value="'+p.id+'" '+(p.id===selectedPerson?'selected':'')+'>'+E(p.name)+'</option>').join('')+'</select>';let html='<div class="bd-actions">'+button('by-question','Por pergunta',by==='question'?'active':'')+button('by-person','Por integrante',by==='person'?'active':'')+selector+'</div>';
 if(by==='person'){const s=r.forms.find(f=>f.identity===selectedPerson);return html+'<h2>'+name(selectedPerson)+'</h2>'+(s?'<div class="bd-stats">'+Object.entries(Rules.powers).map(([k,v])=>stat(E(v.name),v.count-Rules.left(s,k)+' / '+v.count)).join('')+'</div>'+table(['Pergunta','Resposta'],Q.map(q=>[E(q.title),answer(q,s.answers[q.id],s.identity)])):'<p>Formulário pendente.</p>')}
 const q=Q.find(q=>q.id===selected)||Q[0],rows=r.normals[q.id]||r.tiers[q.id];html+='<h2>'+E(q.title)+'</h2><p>'+q.type+' · '+Results.category(q)+' · '+r.forms.filter(s=>s.answers[q.id]?.power==='pass').length+' puladas · '+r.forms.filter(s=>s.answers[q.id]?.abstain).length+' abstenções</p>';if(rows){const base=r.hypothetical[q.id];html+=table(['Pos.','Integrante','Pontos','Sem poderes','Avaliações',...(q.type==='tier'?['Média efetiva']:[]),'Relativo','Posições / tiers'],rows.map(x=>[x.eligible?x.position+'º':'—',avatar(x.id),number(x.score),number(base?.find(y=>y.id===x.id)?.score??x.base),x.votes,...(q.type==='tier'?[x.count?x.average.toLocaleString('pt-BR',{maximumFractionDigits:2}):'—']:[]),pct(x.normalized),Object.entries(x.positions||x.distribution||{}).map(([k,v])=>E(k)+': '+v).join(' · ')]));const wins=Results.winners(rows);html+='<p>Vencedores: '+(wins.map(name).join(', ')||'—')+(base?' · Sem poderes: '+(Results.winners(base).map(name).join(', ')||'—'):'')+'</p>'}else if(q.mode==='deepReview')html+=table(['Pergunta','Resposta de','Pedidos'],r.deepReviews.map(x=>[E(Q.find(q=>q.id===x.question)?.title),avatar(x.person),x.count]));else if(q.mode==='predictions')html+=table(['Pos.','Integrante','Acertos','Percentual'],r.predictions.map(x=>[x.position,avatar(x.id),x.correct+'/'+x.total,pct(x.score)]));else{for(const [label,vals] of Object.entries(r.specials[q.id]||{}))html+='<h3>'+E(label)+'</h3>'+table(['Integrante','Total'],Object.entries(vals).sort((a,b)=>b[1]-a[1]).map(([id,v])=>[avatar(id),q.mode==='investment'?money(v):v]));if(r.compositions[q.id])html+='<p>Composição ótima: '+r.compositions[q.id].items.map(x=>E(x.role)+': '+name(x.id)+' ('+x.n+')').join(' · ')+'</p>'}
 return html+'<h2>Respostas individuais</h2>'+table(['Integrante','Resposta'],r.forms.map(s=>[avatar(s.identity),answer(q,s.answers[q.id],s.identity)]));
}
function render(){if(!authorized&&!demoAccess){login();return}root.className='bd-admin';const r=page==='raw'?Results.compute(forms()):null;root.innerHTML='<div class="bd-admin-head"><div class="bd-kicker">THE BIG DAY / CENTRAL DE RESULTADOS</div><div class="bd-actions">'+button('logout','Voltar ao formulário')+'</div></div><div class="bd-panel"><h1>Central de resultados.</h1><div class="bd-actions bd-main-actions">'+button('analyze-real','Analisar Resultados Reais')+button('present-real','Apresentar Resultados Reais','primary')+button('analyze-sim','Analisar Resultados Simulados')+button('present-sim','Apresentar Resultados Simulados','primary')+'</div><h2>Envios reais · '+(loaded?real.length+' / '+PARTICIPANTS.length:'Consultando')+'</h2><div class="bd-submissions">'+PARTICIPANTS.map(p=>{const v=real.find(x=>x.identity===p.id);return '<article class="'+(v?'sent':'pending')+'">'+avatar(p.id)+progressCard(p,v)+'<button type="button" class="bd-personal-code" data-act="copy-code" data-id="'+E(p.id)+'" title="Copiar mensagem de '+E(p.name)+'" aria-label="Copiar mensagem de '+E(p.name)+'">'+E(personalCode(p.id))+'</button>'+(v?'<button type="button" class="bd-reopen" data-act="reopen-form" data-id="'+E(p.id)+'" '+(reopening.has(p.id)?'disabled':'')+'>'+(reopening.has(p.id)?'Reabrindo…':'Reabrir formulário')+'</button>':'')+'</article>'}).join('')+'</div><p class="bd-progress-note">'+E(draftNotice)+'</p><p role="status">'+E(reopenNotice)+'</p><p role="status">'+E(notice)+'</p></div>'+(authorized?javorPanel():'')+(r?'<section class="bd-panel"><h2>'+(source==='sim'?'Resultados simulados':'Resultados reais')+'</h2>'+raw(r)+'</section>':'');}
async function load(){if(!authorized)return;const stamp=session;loaded=false;notice='Consultando Firestore…';render();try{const docs=await consultarVotos();if(stamp!==session||!authorized)return;const valid=docs.filter(d=>d.id===d.identity&&Results.check(d));real=valid;loaded=true;notice=valid.length+' formulários válidos; '+(docs.length-valid.length)+' registros inválidos ignorados.'}catch(e){if(stamp!==session)return;notice='Não foi possível consultar o Firestore: '+e.message}render()}
function exitPresentation(){stopPresentation=null;page='home';render()}

root.addEventListener('click',async e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled||stopPresentation)return;switch(b.dataset.act){case 'reopen-form':await reopenForm(b.dataset.id);break;case 'copy-code':{if(!authorized)return;const code=personalCode(b.dataset.id);if(!code)return;const p=PARTICIPANTS.find(x=>x.id===b.dataset.id),message='Olá, '+p.name+'! Seu código para o The Big Day é '+code+'.';try{await navigator.clipboard.writeText(message);if(b.isConnected)b.textContent='Copiado!';setTimeout(()=>{if(b.isConnected)b.textContent=code},1000)}catch{window.prompt('Copie a mensagem:',message)}break}case 'javor-arm':await changeJavor(true);break;case 'javor-cancel':await changeJavor(false);break;case 'logout':location.href='index.html';break;case 'analyze-real':source='real';page='raw';await load();break;case 'analyze-sim':sim=Simulation.generate();source='sim';page='raw';notice='Nova simulação gerada. Nenhuma gravação no Firebase.';render();break;case 'by-question':by='question';render();break;case 'by-person':by='person';render();break;case 'present-real':case 'present-sim':{if(!authorized)return;const isSim=b.dataset.act==='present-sim';if(!isSim){await load();if(!loaded||!PARTICIPANTS.every(p=>real.some(x=>x.identity===p.id)))return;}else sim=Simulation.generate();source=isSim?'sim':'real';const r=Results.compute(forms(),{publicView:true});if(r.forms.length!==PARTICIPANTS.length)return;root.className='bd-present';stopPresentation=Presentation.start(root,r,Awards.compute(r),exitPresentation,isSim);break}}});
root.addEventListener('change',e=>{if(stopPresentation)return;if(e.target.id==='javor-person'){javorSelected=e.target.value;render();return}if(e.target.id==='question'){selected=e.target.value;render()}if(e.target.id==='person'){selectedPerson=e.target.value;render()}});
async function init(){if(participantFromCode(Store.code())!=='leon'){notice='Apenas Leon pode acessar a administração.';render();return}authorized=true;render();watchJavor();watchProgress();await load()}
login();
init();
