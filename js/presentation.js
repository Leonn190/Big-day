window.Presentation=(function presentationModule(){
 const E=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const person=id=>PARTICIPANTS.find(p=>p.id===id), name=id=>E(person(id)?.name||id), pct=x=>Number.isFinite(x)?(100*x).toFixed(1).replace('.',',')+'%':'—', number=x=>Number(x).toLocaleString('pt-BR',{maximumFractionDigits:2}), money=x=>Number(x).toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0});
 const avatar=(id,extra='')=>'<div class="bd-person '+extra+'"><img src="'+E(person(id)?.photo||'')+'" alt=""><b>'+name(id)+'</b></div>';
 const group=id=>id.split('|').map(x=>avatar(x)).join('');
 const awardPartners=t=>(t.partners||(t.partner?[t.partner]:[])).map(id=>person(id)?.name||id).join(' e ');
 const blank=()=>'<div class="bd-empty">Sem dados suficientes para uma revelação.</div>';
 function table(headers,rows){return '<table class="bd-table"><thead><tr>'+headers.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table>'}
 const badge=(label,value)=>'<div class="bd-stat"><span>'+label+'</span><strong>'+value+'</strong></div>';
 const ranking=(rows,fmt=number)=>table(['Pos.','Integrante','Resultado'],rows.filter(r=>r.eligible!==false).map(r=>[r.position+'º','<span class="bd-inline">'+avatar(r.id)+'</span>',fmt(r.score)]));
 const bar=(r,max,format=number)=>'<div class="bd-bar">'+avatar(r.id)+'<div class="bd-track"><i style="--width:'+Math.max(0,100*r.score/(max||1))+'%"></i></div><strong>'+format(r.score)+'</strong></div>';
 function deepAnswer(q,a){if(!a)return '<p>Sem resposta.</p>';if(a.power==='pass')return '<p>Usou o poder de Passar.</p>';if(a.abstain)return '<p>Abstenção.</p>';const power=a.power?'<p class="bd-note">Poder: '+E(Rules.powers[a.power]?.name||a.power)+'</p>':'';const row=(label,id,extra='')=>[E(label),id?avatar(id):'—',E(extra)];let rows=[];if(q.type==='normal')rows=(a.rank||[]).map((id,i)=>row((i+1)+'º',id,Rules.rankVote(a.power,i,id===a.identity)+' pts'));else if(q.type==='tier')rows=Object.entries(a.tiers||{}).sort((a,b)=>['S+','S','A','B','C','D','F','X'].indexOf(a[1])-['S+','S','A','B','C','D','F','X'].indexOf(b[1])).map(([id,t])=>row(t,id));else if(q.mode==='investment')rows=Object.entries(a.money||{}).filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1]).map(([id,n])=>row('Investimento',id,money(n*100000)));else if(q.mode==='predictions')rows=(a.cards||[]).map(c=>row(Results.qs().find(x=>x.id===c.id)?.title||'Categoria',c.person));else if(q.mode==='labels')rows=Object.entries(a.labels||{}).flatMap(([label,vals])=>Object.entries(vals||{}).filter(([,n])=>n>0).map(([id,n])=>row(label,id,'× '+n)));else if(q.mode==='perfect')rows=(a.choices||[]).map(c=>row(c.trait,c.person));else rows=Object.entries(a.roles||{}).map(([role,id])=>row(role,id));return power+(rows.length?table(['Escolha','Integrante','Detalhe'],rows):'<p>Sem escolhas.</p>')}
 function deepReview(r,step){const items=r.deepReviews||[];if(!items.length)return blank();if(step===0)return '<div class="bd-empty">'+items.length+' respostas selecionadas para análise a fundo.</div>';const item=items[Math.min(step,items.length)-1],q=Results.qs().find(x=>x.id===item.question),target=r.forms.find(s=>s.identity===item.person);return '<section class="bd-deep-review"><div class="bd-deep-review-head">'+avatar(item.person)+'<div><h2>'+E(q.title)+'</h2><p class="bd-note">Resposta '+step+' de '+items.length+' · '+item.count+' '+(item.count===1?'pedido':'pedidos')+'</p></div></div><div class="bd-deep-review-scroll">'+deepAnswer(q,{...target.answers[q.id],identity:target.identity})+'</div></section>'}
 function special(r,q,step){const groups=r.specials[q.id]||{},mode=q.mode;if(!r.forms.length)return blank();
 if(mode==='deepReview')return deepReview(r,step);
 if(mode==='predictions'){const rows=r.predictions;return step?'<div class="bd-special-grid"><section>'+table(['Pos.','Integrante','Acertos','%'],rows.filter(x=>x.eligible).map(x=>[x.position+'º','<span class="bd-inline">'+avatar(x.id)+'</span>',x.correct+'/'+x.total,pct(x.score)]))+'</section><section><h2>Top 3 previsores</h2>'+rows.filter(x=>x.position<=3&&x.eligible).map(x=>'<div class="bd-award-person">'+avatar(x.id)+badge('Acertos',x.correct+'/'+x.total)+'</div>').join('')+(step>=2?'<h2>Previsões raras</h2>'+ rare(r):'')+'</section></div>':blank()}

 if(['family','company'].includes(mode))return rolePairs(groups,mode,step);
 const roles=mode==='perfect'?Special.traits:Special.roles[mode],assignment=r.compositions[q.id];return '<div class="bd-roles '+mode+'">'+roles.map((role,i)=>{const options=Object.entries(groups[role]||{}).sort((a,b)=>b[1]-a[1]);const selected=assignment?.items.find(x=>x.role===role);const winners=selected?(selected.n?[selected.id]:[]):options.filter(x=>x[1]===options[0]?.[1]).map(x=>x[0]);return '<article class="bd-role"><h3>'+E(role)+'</h3><div class="bd-role-people">'+(step>i?(winners.length?winners.map(id=>avatar(id)).join(''):'—'):'<div class="bd-silhouette">?</div>')+'</div>'+(step>i?'<small>'+ (selected?selected.n:options[0]?.[1]||0)+' votos · '+options.slice(0,3).map(([id,n])=>name(id)+' '+n).join(' / ')+'</small>':'')+'</article>'}).join('')+'</div>'+(assignment?.ties>1?'<p class="bd-note">Há '+number(assignment.ties)+' composições ótimas empatadas; exibimos uma delas.</p>':'')
 }
 function rolePairs(groups,mode,step){
  return '<div class="bd-roles bd-role-pairs '+mode+'">'+Special.roles[mode].map((role,i)=>{
   const options=Object.entries(groups[role]||{}).filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
   const slot=pos=>{const reveal=i*2+(pos===2?1:2),entry=options[pos-1],shown=step>=reveal;return '<div class="bd-role-slot place-'+pos+'" data-reveal="'+reveal+'"><span>'+pos+'º</span>'+(shown?(entry?coloredAvatar(entry[0])+'<small>'+number(entry[1])+' votos</small>':'<div class="bd-silhouette">—</div><small>Sem votos</small>'):'<div class="bd-silhouette">?</div><small>&nbsp;</small>')+'</div>'};
   return '<article class="bd-role"><h3>'+E(role)+'</h3><div class="bd-role-people">'+slot(1)+slot(2)+'</div></article>'
  }).join('')+'</div>'
 }
 function rare(r){return Object.entries(r.predictionCategories).sort((a,b)=>a[1].correct/a[1].total-b[1].correct/b[1].total||b[1].total-a[1].total).slice(0,5).map(([id,n])=>'<p>'+E(Results.qs().find(q=>q.id===id)?.title)+' · '+n.correct+'/'+n.total+' acertos ('+pct(n.correct/n.total)+')</p>').join('')||'Nenhuma previsão avaliável.'}
 const awardMetrics=[
  ['Vitórias','count'],['Aparições no Top 5','count'],['Segundos lugares','count'],
  ['Desempenho negativo relativo','percent'],['Desempenho positivo relativo','percent'],
  ['Aproveitamento','percent'],['Alinhamento com o grupo','percent'],['Impacto nos resultados','index'],
  ['Votos em si mesmo','count'],['Distância da opinião coletiva','percent'],
  ['Xingamentos diferentes','count'],['Concentração negativa','percent'],
  ['Índice de apoio','index'],['Índice de divergência','index'],
  ['Semelhança das respostas','percent'],['Semelhança das respostas','percent'],
  ['Favorecimento recíproco','percent'],['Avaliação negativa recíproca','percent'],
  ['Índice de rivalidade','index'],['Diferença de favorecimento','percent'],
  ['Favorecimento entre os três','percent'],['Avaliação negativa entre os três','percent']
 ];
 function awardScore(a,x){
  const [label,kind]=a.legendary?['Índice lendário','percent']:(awardMetrics[a.index]||['Resultado','index']);
  const score=(kind==='percent'?100*x.score:x.score).toLocaleString('pt-BR',{maximumFractionDigits:kind==='count'?0:6})+(kind==='percent'?'%':'');
  return '<div class="aw-stat" title="'+E(label+' · '+String(x.score))+'"><strong>'+E(score)+'</strong><small>'+E(label)+'</small></div>';
 }
 function awardFlightPool(a){
  const ranked=a.candidates.slice();
  if((a.groupSize||1)===1){
   const present=new Set(ranked.map(x=>x.id));
   return ranked.concat(PARTICIPANTS.filter(p=>!present.has(p.id)).map(p=>({id:p.id,position:Infinity})));
  }
  return ranked.slice(0,12);
 }
 function awardSurvivors(a,step){
  const pool=awardFlightPool(a),target=[12,8,5,3,2,1][Math.max(0,Math.min(5,step))];
  const limit=Math.max(pool.filter(x=>x.position===1).length,Math.min(pool.length,Math.ceil(pool.length*target/12)));
  return pool.slice(0,limit);
 }
 function awardHash(id,index){let h=2166136261^(index+1);for(const ch of id)h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0}
 function awardMembers(id){return '<div class="aw-members" style="--members:'+id.split('|').length+'">'+group(id)+'</div>'}
 function podiumGroups(rows){
  const groups=new Map();
  for(const row of rows){
   if(row.eligible===false||!Number.isFinite(row.position))continue;
   if(!groups.has(row.position))groups.set(row.position,[]);
   groups.get(row.position).push(row);
  }
  return [...groups.values()].slice(0,3);
 }
 const awardInfoButton=a=>a.legendary?'<button type="button" class="aw-info" data-award-info="'+a.index+'" title="Saiba mais" aria-label="Saiba mais sobre '+E(a.title)+'"><span aria-hidden="true">ⓘ</span><span class="aw-info-label">Saiba mais</span></button>':'';
 function awardInfoDialog(a){
  const colors=['#e7b85e','#e16673','#63b7d6','#80c99a','#a995e5','#e89b65','#d77eb7','#a8bd70','#7f9be7','#cbb7a8'];
  const items=a.criteria.map((c,i)=>({...c,color:colors[i%colors.length],ratio:c.weight/a.totalWeight}));
  let angle=-Math.PI/2;
  const slices=items.filter(c=>c.ratio>0).map(c=>{
   const tip=c.label+' · '+number(c.weight)+' · '+pct(c.ratio);
   const attrs=' fill="'+c.color+'" tabindex="0" aria-label="'+E(tip)+'" data-tip="'+E(tip)+'" data-label="'+E(c.label)+'" data-value="'+c.weight+'" data-ratio="'+c.ratio+'" data-unit="peso"';
   const shape=pieSlice(angle,c.ratio,attrs);angle+=c.ratio*Math.PI*2;return shape;
  }).join('');
  return '<div class="aw-info-top"><div><small>TÍTULO LENDÁRIO</small><h2>'+E(a.icon)+' '+E(a.title)+'</h2><p>'+E(a.description)+'</p></div><button type="button" data-award-close aria-label="Fechar">✕</button></div><div class="aw-info-body"><section class="bd-pie aw-weight-pie"><svg viewBox="0 0 200 200" role="group" aria-label="Distribuição dos pesos dos critérios">'+slices+'</svg><div class="bd-pie-tip" role="status"></div></section><div class="aw-weight-list">'+items.map(c=>'<div class="aw-weight-row"><i style="background:'+c.color+'"></i><div><b>'+E(c.label)+'</b><small>'+(c.direction==='up'?'↑ Mais pontos favorecem':'↓ Menos pontos favorecem')+' · peso '+number(c.weight)+'</small></div><strong>'+pct(c.ratio)+'</strong></div>').join('')+'</div></div><p class="aw-info-note">Cada categoria é normalizada entre 0 e 100% antes da média ponderada. As fatias mostram o peso máximo de cada critério, não a contribuição de um integrante específico. Sem dados ou sem diferença, o critério é neutro.</p>';
 }
 function award(a,step){
  const header='<div class="aw-heading"><span class="aw-symbol">'+E(a.icon)+'</span><p>'+E(a.description)+'</p>'+awardInfoButton(a)+'</div>';
  if(!a.winners.length)return header+blank();
  const size=a.groupSize||1,final=step>=5,pool=awardFlightPool(a);
  const survivors=awardSurvivors(a,step);
  let scene='';
  if(final){
   const groups=podiumGroups(a.candidates);
   scene='<div class="aw-podium'+(a.winners.length>1?' aw-tied':'')+'">'+[2,1,3].map(slot=>{
    const entries=groups[slot-1]||[],pos=entries[0]?.position;
    return '<section class="aw-place aw-place-'+slot+'"><div class="aw-medal">'+(slot===1?(entries.length>1?'Empate oficial':'Título conquistado'):pos?pos+'º lugar':'')+'</div><div class="aw-place-list">'+entries.map(x=>'<article class="aw-final-entry" data-award-id="'+E(x.id)+'">'+awardMembers(x.id)+awardScore(a,x)+'</article>').join('')+'</div></section>';
   }).join('')+'</div>';
  }else{
   const active=survivors.slice().sort((x,y)=>awardHash(x.id,a.index)-awardHash(y.id,a.index)||x.id.localeCompare(y.id));
   const n=active.length,spacing=Math.min(30,92/Math.max(1,n)),tile=Math.min(42,spacing*.86);
   const face=[15,23,32,42,51][Math.min(4,step)];
   scene=active.map((x,i)=>{
    const left=50+(i-(n-1)/2)*spacing,top=55-step*2;
    const hash=awardHash(x.id,a.index);
    return '<article class="aw-flight-card" data-award-id="'+E(x.id)+'" style="left:'+left+'%;top:'+top+'%;--tile:'+tile+'cqw;--face:'+face+'cqh;--bob:'+(2.8+(hash%13)/10)+'s;--phase:-'+(hash%29)/10+'s"><div class="aw-fly-inner">'+awardMembers(x.id)+'</div></article>';
   }).join('');
  }
  return header+'<div class="aw-arena aw-group-'+size+(final?' aw-finale':'')+'" data-award-step="'+step+'"><div class="aw-air" aria-hidden="true"></div><div class="aw-halo" aria-hidden="true"></div>'+scene+'</div><div class="aw-caption" aria-live="polite">'+(final?(a.winners.length>1?a.winners.length+' vencedores empatados':'Resultado oficial'):(survivors.length+' de '+pool.length+' '+(size===1?'integrantes':size===2?'duplas finalistas':'trios finalistas')+' na disputa'))+'</div>';
 }
 function awardEnter(host,wait=0){
  if(reduced())return 0;
  const nodes=[...host.querySelectorAll('.aw-flight-card')];if(!nodes.length)return 0;
  nodes.forEach((el,i)=>el.animate([{transform:'translateY(45px) scale(.92)',opacity:0},{transform:'none',opacity:1}],{duration:540,delay:wait+Math.min(i,8)*28,easing:'cubic-bezier(.18,.75,.23,1)',fill:'both'}));
  return wait+770;
 }
 function awardTransition(host,nextHost,step,forward){
  const oldArena=host.querySelector('.aw-arena'),oldNodes=new Map();
  if(forward&&!reduced()&&oldArena)for(const el of oldArena.querySelectorAll('.aw-flight-card')){
   const visual=el.querySelector('.aw-fly-inner'),rect=visual.getBoundingClientRect();
   oldNodes.set(el.dataset.awardId,{node:visual.cloneNode(true),rect});
  }
  host.replaceChildren(...nextHost.childNodes);
  const arena=host.querySelector('.aw-arena');if(!arena||!oldNodes.size)return 0;
  const final=step>=5,rect=arena.getBoundingClientRect();
  const newNodes=[...arena.querySelectorAll(final?'.aw-place-1 [data-award-id]':'.aw-flight-card')],survivors=new Set(newNodes.map(el=>el.dataset.awardId));
  const duration=final?900:820;
  for(const el of newNodes){
   const old=oldNodes.get(el.dataset.awardId),visual=el.querySelector(final?'.aw-members':'.aw-fly-inner'),target=final?visual:el;
   if(!old){target.animate([{opacity:0,transform:'translateY(24px) scale(.9)'},{opacity:1,transform:'none'}],{duration:620,easing:'ease-out',fill:'both'});continue}
   const now=visual.getBoundingClientRect();
   const dx=old.rect.left+old.rect.width/2-now.left-now.width/2,dy=old.rect.top+old.rect.height/2-now.top-now.height/2;
   const scale=old.rect.width/Math.max(1,now.width);
   target.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+scale+')'},{transform:'translateY(-22px) scale(1.015)',offset:.78},{transform:'none'}],{duration,easing:'cubic-bezier(.23,.65,.25,1)',fill:'both'});
  }
  for(const [id,old] of oldNodes){
   if(survivors.has(id))continue;
   const el=document.createElement('div');el.className='aw-falling';el.setAttribute('aria-hidden','true');el.append(old.node);
   Object.assign(el.style,{left:(old.rect.left-rect.left)+'px',top:(old.rect.top-rect.top)+'px',width:old.rect.width+'px',height:old.rect.height+'px'});
   arena.append(el);
   const drop=el.animate([{transform:'translateY(0)',opacity:1},{transform:'translateY('+Math.max(24,rect.height*.07)+'px)',opacity:.95,offset:.24},{transform:'translateY('+Math.max(80,rect.height*.29)+'px)',opacity:0}],{duration:720,easing:'cubic-bezier(.35,.05,.75,.65)',fill:'both'});
   drop.finished.then(()=>el.remove(),()=>el.remove());
  }
  arena.querySelector('.aw-air')?.animate([{opacity:.35,transform:'translateY(-28px) scale(1)'},{opacity:.65,offset:.4},{opacity:.25,transform:'translateY(65px) scale(1.08)'}],{duration,easing:'ease-out'});
  if(final){
   const champion=arena.querySelector('.aw-place-1');
   champion?.querySelector('.aw-medal')?.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{delay:650,duration:420,fill:'both'});
   champion?.querySelectorAll('.aw-stat').forEach(el=>el.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{delay:700,duration:420,fill:'both'}));
   arena.querySelector('.aw-halo')?.animate([{opacity:0,transform:'scale(.65)'},{opacity:.85,transform:'scale(1.12)',offset:.45},{opacity:.5,transform:'scale(1)'}],{delay:540,duration:820,fill:'both'});
   arena.querySelectorAll('.aw-place-2,.aw-place-3').forEach((el,i)=>el.animate([{opacity:0,transform:'translateY(25px) scale(.9)'},{opacity:1,transform:'none'}],{delay:1180+i*90,duration:500,easing:'ease-out',fill:'both'}));
   return 1780;
  }
  return duration;
 }
 const relLabels=['Maior sintonia','Menor sintonia','Quem mais você favoreceu','Quem mais te favoreceu','Seu maior hater','Quem você menos favoreceu','Maior rival','Pessoa mais ignorada'];
 const relTone=['good','bad','good','good','bad','bad','rival','muted'];
 const relValue=(x,i)=>i===6?number(x.score)+' índice':i>=2&&i<=5?number(x.score)+' pts':pct(x.score);
 const phaseOf=step=>step<=1?0:step<=3?1:step<=8?2:step===9?3:4;
 const pages=['ESTATÍSTICAS','CONQUISTAS E DESTAQUES','RELAÇÕES','XINGAMENTOS','FICHA COMPLETA'];
 const statRows=c=>['all','positive','negative'].map((key,i)=>({key,label:['Geral','Positivas','Negativas'][i],values:[...c.stat[key],c.participation[key]]}));
 function profileStats(c,shown){return '<div class="pf-stats"><div class="pf-stat-grid'+(shown?'':' waiting')+'"><div></div>'+['Vitórias','Pódios','Top 5','Participação'].map((x,i)=>'<div class="pf-stat-head tone-'+i+'"><span>'+['♛','◆','★','◉'][i]+'</span>'+x+'</div>').join('')+statRows(c).map(row=>'<div class="pf-stat-row '+row.key+'"><strong>'+row.label+'</strong>'+row.values.map((v,i)=>'<div><b'+(shown&&v!==null?' data-count="'+v+'" data-format="'+'int'+'"':'')+'>'+(shown?(v===null?'—':number(v)):'—')+'</b></div>').join('')+'</div>').join('')+'</div><p class="pf-note">Participação: soma dos pontos recebidos nas perguntas normais, incluindo poderes.</p></div>'}
 function profileTitles(c){return '<div class="pf-awards '+(c.titles.length>12?'dense':c.titles.length>6?'compact':'')+'">'+(c.titles.length?c.titles.map(t=>'<article class="'+(t.legendary?'pf-legendary':'pf-secret')+'"><span>'+E(t.icon)+'</span><div><b>'+E(t.title)+'</b>'+(awardPartners(t)?'<small>com '+E(awardPartners(t))+'</small>':'')+'</div>'+awardInfoButton(t)+'</article>').join(''):'<p class="pf-empty">Nenhum título conquistado</p>')+'</div>'}
 function profileHighlights(c){return '<div class="pf-highlights">'+(c.most.length?c.most.map(x=>'<article class="'+E(Results.category(x.q))+'"><strong class="pf-place p'+x.row.position+'">'+x.row.position+'º</strong><b>'+E(x.q.title)+'</b><div class="pf-score"><b>'+number(x.row.score)+'</b><small>pts</small></div></article>').join(''):'<p class="pf-empty">Sem categorias avaliáveis</p>')+'</div>'}
 function profileRelations(c,reveal){return '<div class="pf-relations">'+relLabels.map((label,i)=>{const xs=c.relationships[i]||[],shown=i<reveal;return '<article class="pf-relation '+relTone[i]+(shown?' shown':' pending')+'"><h3>'+label+'</h3>'+(shown?(xs.length?'<div class="pf-rel-people'+(xs.length>2?' many':'')+'" style="--people:'+Math.min(5,xs.length)+'">'+xs.map(x=>avatar(x.id)).join('')+'</div><strong class="pf-rel-score">'+relValue(xs[0],i)+'</strong>'+(xs.length>1?'<small>Empate</small>':''):'<div class="pf-question">—</div><small>Sem dados suficientes</small>'):'<div class="pf-question">?</div><small>À espera da revelação</small>')+'</article>'}).join('')+'</div>'}
 function labelScore(groups,label,id){return groups[label]?.[id]||0}
 function profileLabelData(c,r){const labels=Special.roles.labels,groups=r.specials[Results.qs().find(q=>q.mode==='labels')?.id]||{};return {max:Math.max(1,...labels.flatMap(label=>Results.ids().map(id=>labelScore(groups,label,id)))),values:labels.map(label=>({label,value:labelScore(groups,label,c.id)})).sort((a,b)=>b.value-a.value)}}
 function profileLabels(c,r){const {max,values}=profileLabelData(c,r),total=Results.sum(values.map(x=>x.value));return '<div class="pf-labels"><div class="pf-total"><span>Total de pontos</span><strong data-count="'+total+'" data-format="int">'+number(total)+'</strong></div><div class="pf-label-bars">'+values.map((x,i)=>'<div class="pf-label-bar'+(i===0&&x.value>0?' leader':'')+'"><span>'+E(x.label)+'</span><div class="bd-track"><i style="--width:'+100*x.value/max+'%"></i></div><strong>'+number(x.value)+'</strong></div>').join('')+'</div><p class="pf-note">Pontos recebidos · mesma escala para todos os integrantes</p></div>'}
 const panel=(title,body,extra='')=>'<section class="pf-panel '+extra+'"><h2>'+title+'</h2>'+body+'</section>';
 function card(c,step,r){const phase=phaseOf(step),reveal=Math.max(0,Math.min(8,(step-4)*2));let body='';
  if(phase===0)body=panel('Desempenho nas categorias',profileStats(c,step>=1),'pf-stat-panel');
  if(phase===1)body='<div class="pf-achievements">'+panel('Títulos conquistados',profileTitles(c))+panel('Categorias de destaque',step>=3?profileHighlights(c):'<div class="pf-empty pf-await"><strong>?</strong><small>Próxima revelação</small></div>','pf-highlight-panel')+'</div>';
  if(phase===2)body=profileRelations(c,reveal);
  if(phase===3)body=panel('Xingamentos recebidos',profileLabels(c,r),'pf-label-panel');
  if(phase===4)body='<div class="pf-summary">'+panel('Estatísticas',profileStats(c,true),'pf-s-stats')+panel('Relações',profileRelations(c,8),'pf-s-relations')+panel('Títulos conquistados',profileTitles(c),'pf-s-titles')+panel('Categorias de destaque',profileHighlights(c),'pf-s-highlights')+panel('Xingamentos recebidos',profileLabels(c,r),'pf-s-labels')+'</div>';
  return '<div class="pf-shell"><div class="pf-header">'+avatar(c.id)+'<div class="pf-page"><span>FICHA INDIVIDUAL</span><strong>'+pages[phase]+'</strong><div class="pf-dots">'+pages.map((_,i)=>'<i class="'+(i<=phase?'on':'')+'"></i>').join('')+'</div></div></div><div class="pf-body phase-'+phase+'">'+body+'</div></div>'
 }
 function animateProfile(host,step,old,fresh){if(reduced())return 0;const body=host.querySelector('.pf-body');
  if(fresh){host.querySelector('.pf-header')?.animate([{opacity:0,transform:'translateY(12px) scale(.94)'},{opacity:1,transform:'none'}],{duration:500,easing:'ease-out'});return 400}
  if(step<=old)return 0;
  if(phaseOf(step)!==phaseOf(old))body?.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:400,easing:'ease-out'});
  if(step===1||step===9){const nodes=[...host.querySelectorAll('[data-count]')],begin=performance.now(),duration=700;const tick=now=>{const t=Math.min(1,(now-begin)/duration),f=1-(1-t)**3;for(const el of nodes){if(!el.isConnected)continue;const v=Number(el.dataset.count)*f;el.textContent=el.dataset.format==='pct'?pct(v):number(Math.round(v))}if(t<1&&nodes.some(el=>el.isConnected))requestAnimationFrame(tick)};requestAnimationFrame(tick);return duration}
  if(step>=5&&step<=8){[...host.querySelectorAll('.pf-relation.shown')].slice(-2).forEach((slot,i)=>slot.animate([{opacity:.25,transform:'scale(.92)',filter:'brightness(1.7)'},{opacity:1,transform:'scale(1.035)',offset:.65},{opacity:1,transform:'none',filter:'none'}],{duration:440,delay:i*75,easing:'ease-out'}));return 520}
  if(step===3)host.querySelector('.pf-highlight-panel')?.animate([{opacity:.15,transform:'translateX(10px)'},{opacity:1,transform:'none'}],{duration:400});return 400
 }
 async function downloadProfile(c,r){
  const canvas=document.createElement('canvas');canvas.width=1920;canvas.height=1080;const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas indisponível');
  const bg=ctx.createLinearGradient(0,0,1920,1080);bg.addColorStop(0,'#32121e');bg.addColorStop(1,'#10090c');ctx.fillStyle=bg;ctx.fillRect(0,0,1920,1080);
  const ink='#fff0f3',gold='#f2cb79',muted='#d2aeb9';
  function box(x,y,w,h,fill='#28171e'){ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x,y,w,h,Math.min(12,h/2,w/2));ctx.fill()}
  function txt(v,x,y,size=23,color=ink,weight=600,max=Infinity){ctx.font=weight+' '+size+'px system-ui,sans-serif';while(ctx.measureText(String(v)).width>max&&size>8){size--;ctx.font=weight+' '+size+'px system-ui,sans-serif'}ctx.fillStyle=color;ctx.fillText(String(v),x,y)}
  const ids=[...new Set([c.id,...c.relationships.flat().map(x=>x.id)])],images={};await Promise.all(ids.map(id=>new Promise(resolve=>{const im=new Image();im.onload=()=>{images[id]=im;resolve()};im.onerror=resolve;im.src=person(id)?.photo||''})));
  function photo(id,x,y,n){const im=images[id];ctx.save();ctx.beginPath();ctx.roundRect(x,y,n,n,n*.12);ctx.clip();ctx.fillStyle='#63303e';ctx.fillRect(x,y,n,n);if(im){const side=Math.min(im.naturalWidth,im.naturalHeight);ctx.drawImage(im,(im.naturalWidth-side)/2,(im.naturalHeight-side)/2,side,side,x,y,n,n)}ctx.restore()}
  function pane(x,y,w,h,title){box(x,y,w,h);txt(title,x+20,y+32,24,gold,800,w-40)}
  txt('THE BIG DAY / 2026',35,40,22,muted,800);photo(c.id,810,18,96);txt(person(c.id)?.name||c.id,926,78,48,ink,800,740);
  pane(30,140,910,290,'ESTATÍSTICAS');const cols=[245,410,575,740];['Vitórias','Pódios','Top 5','Participação'].forEach((v,i)=>txt(v,cols[i],218,23,muted));statRows(c).forEach((row,i)=>{const y=272+i*51,col=['#fff0f3','#79e1a3','#ff8195'][i];txt(row.label,55,y,27,col,800);row.values.forEach((v,j)=>txt(v===null?'—':number(v),cols[j],y,33,col,800))});txt('Participação: pontos recebidos nas perguntas normais.',55,410,18,muted);
  pane(960,140,930,290,'RELAÇÕES');relLabels.forEach((label,i)=>{const x=975+(i%4)*225,y=182+Math.floor(i/4)*116,xs=c.relationships[i]||[];box(x,y,216,108,'#382129');txt(label,x+8,y+20,16,muted,700,200);if(!xs.length){txt('Sem dados',x+8,y+61,20,muted);return}const count=xs.length,ncol=count>4?5:Math.max(1,count),cell=Math.floor(198/ncol),n=count>4?17:Math.min(36,cell-3);xs.forEach((v,j)=>{const px=x+8+(j%ncol)*cell,py=y+25+Math.floor(j/ncol)*30;photo(v.id,px,py,n);txt(person(v.id)?.name||v.id,px,py+n+10,count>4?9:12,ink,700,cell-2)});txt(relValue(xs[0],i),x+8,y+100,14,relTone[i]==='bad'?'#f58294':'#78d99d',700,200)});
  pane(30,450,445,600,'TÍTULOS CONQUISTADOS');const count=c.titles.length,ac=count>8?2:1,ar=Math.max(1,Math.ceil(count/ac)),ah=count>16?42:count>8?55:64,aw=405/ac;const ay=500+Math.max(0,(530-ar*ah)/2);if(!count)txt('Nenhum título conquistado',50,530,24,muted,600,405);c.titles.forEach((v,i)=>{const x=50+(i%ac)*aw,y=ay+Math.floor(i/ac)*ah;box(x,y,aw-6,ah-5,v.legendary?'#5a3c1b':'#38252b');txt(v.icon+' '+v.title,x+8,y+Math.min(28,ah*.48),count>8?18:22,gold,700,aw-20);if(awardPartners(v))txt('com '+awardPartners(v),x+8,y+Math.min(48,ah*.82),count>8?13:16,muted,500,aw-20)});
  pane(495,450,445,600,'CATEGORIAS DE DESTAQUE');c.most.forEach((v,i)=>{const y=500+i*104;box(510,y,415,90,'#38252b');txt(v.row.position+'º',522,y+38,30,gold,800);txt(v.q.title,585,y+34,22,ink,700,325);txt(number(v.row.score)+' pontos',585,y+65,20,muted,700,325)});
  pane(960,450,930,600,'XINGAMENTOS RECEBIDOS');const {max,values}=profileLabelData(c,r);txt('Total: '+number(Results.sum(values.map(x=>x.value)))+' pontos',1600,483,21,muted,700,265);values.forEach((v,i)=>{const y=533+i*48;txt(v.label,980,y,22,ink,600,250);box(1250,y-20,540,21,'#49303a');if(v.value>0)box(1250,y-20,540*v.value/max,21,i===0?'#f4637a':'#b94258');txt(number(v.value),1810,y,23,ink,800,60)});txt('Mesma escala para todos os integrantes.',980,1032,18,muted);
  const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Falha ao exportar PNG')),'image/png'));const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='Big-Day-2026-'+c.id+'.png';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)
 }
 function initLabels(host,groups){
  const labels=[...Special.roles.labels,'Total'],ids=Results.ids();
  host.innerHTML='<div class="bd-label-wrap"><div class="bd-label-status" aria-live="polite">Aguardando a primeira revelação · 0 / '+labels.length+'</div><div class="bd-label-grid" style="--label-count:'+labels.length+';--member-count:'+ids.length+'"><div class="bd-label-row bd-label-head"><div>Integrante</div>'+labels.map((label,i)=>'<div data-label-head="'+i+'">'+E(label)+'</div>').join('')+'</div><div class="bd-label-body">'+ids.map((id,i)=>'<div class="bd-label-row bd-label-member" data-member-index="'+i+'"><div class="bd-label-name">'+coloredAvatar(id)+'</div>'+labels.map((label,j)=>'<div class="bd-label-cell" data-label-cell="'+j+'"><span>—</span></div>').join('')+'</div>').join('')+'</div></div></div>';
  return {kind:'labels',groups,labels,ids};
 }
 function revealLabel(host,state,step,duration){
  const col=step-1,label=state.labels[col];if(label===undefined)return 0;
  const body=host.querySelector('.bd-label-body'),rows=[...body.children],score=row=>{const id=state.ids[Number(row.dataset.memberIndex)];return label==='Total'?Results.sum(Special.roles.labels.map(l=>labelScore(state.groups,l,id))):labelScore(state.groups,label,id)};
  const first=new Map(rows.map(row=>[row,row.getBoundingClientRect().top]));
  const max=Math.max(0,...rows.map(score));
  host.querySelectorAll('.bd-label-current').forEach(el=>el.classList.remove('bd-label-current'));
  host.querySelectorAll('.bd-label-winner').forEach(el=>el.classList.remove('bd-label-winner'));
  const head=host.querySelector('[data-label-head="'+col+'"]');head.classList.add('bd-label-revealed','bd-label-current');
  host.querySelector('.bd-label-status').textContent=label+' · '+step+' / '+state.labels.length;
  for(const row of rows){
   const value=score(row),cell=row.querySelector('[data-label-cell="'+col+'"]');
   cell.classList.add('bd-label-revealed','bd-label-current');
   cell.style.setProperty('--heat',value/(max||1));
   if(max>0&&value===max)cell.classList.add('bd-label-winner');
   countUp(cell.firstElementChild,value,duration);
  }
  rows.sort((a,b)=>score(b)-score(a));
  for(const row of rows)body.append(row);
  if(duration)for(const row of rows){
   const dy=first.get(row)-row.getBoundingClientRect().top;
   if(dy)row.animate([{transform:'translateY('+dy+'px)'},{transform:'none'}],{duration,easing:'cubic-bezier(.2,.75,.25,1)'});
  }
  return duration;
 }
 const color=id=>person(id)?.color||'#999';
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const bands=['S','A','B','C','D'];
 function coloredAvatar(id){return '<div class="bd-color-person" style="--person:'+color(id)+'">'+avatar(id)+'</div>'}
 function pieSlice(angle,ratio,attrs){
  const end=angle+ratio*Math.PI*2,mid=(angle+end)/2;
  const pt=a=>[100+92*Math.cos(a),100+92*Math.sin(a)].join(' ');
  attrs+=' data-tip-angle="'+mid+'"';
  const shape=ratio>=.999999?'<circle cx="100" cy="100" r="92"'+attrs+'/>':'<path d="M100 100 L'+pt(angle)+' A92 92 0 '+(ratio>.5?1:0)+' 1 '+pt(end)+' Z"'+attrs+'/>';
  return shape+(ratio>=.065?'<text class="bd-pie-label" x="'+(ratio>=.999999?100:100+64*Math.cos(mid))+'" y="'+(ratio>=.999999?100:100+64*Math.sin(mid))+'">'+pct(ratio)+'</text>':'');
 }
 function pie(rows,key,label,unit){
  const total=Results.sum(rows.map(x=>Math.max(0,x[key]||0)));let angle=-Math.PI/2;
  const paths=[...rows].sort((a,b)=>Results.ids().indexOf(a.id)-Results.ids().indexOf(b.id)).filter(x=>x[key]>0).map(x=>{const ratio=x[key]/total;
   const tip=name(x.id)+' · '+number(x[key])+' '+unit+' · '+pct(ratio);
   const attrs=' fill="'+color(x.id)+'" tabindex="0" aria-label="'+tip+'" data-tip="'+tip+'" data-id="'+E(x.id)+'" data-value="'+x[key]+'" data-ratio="'+ratio+'" data-unit="'+unit+'"';
   const shape=pieSlice(angle,ratio,attrs);angle+=ratio*Math.PI*2;return shape;
  }).join('');
  return '<section class="bd-pie"><h2>'+label+'</h2><svg viewBox="0 0 200 200" role="group" aria-label="'+label+'">'+(paths||'<circle cx="100" cy="100" r="92" fill="#ffffff12"/>')+'</svg><div class="bd-pie-total">'+number(total)+' '+unit+'</div><div class="bd-pie-tip" role="status"></div></section>';
 }
 function warnings(usage){
  const messages={pass:['pularam esta pergunta','pulou esta pergunta'],boost:['utilizaram votos mais valiosos','utilizou votos mais valiosos'],convict:['utilizaram o Rank Convicto','utilizou o Rank Convicto'],expand:['utilizaram a extensão de rank','utilizou a extensão de rank'],ego:['utilizaram o Vale Ego','utilizou o Vale Ego']};
  const items=Object.entries(messages).filter(([k])=>(usage?.[k]||0)>=1).map(([k,v])=>{const n=usage[k];return '<span>'+n+' '+(n===1?'pessoa '+v[1]:'pessoas '+v[0])+'.</span>'});
  return items.length?'<div class="bd-power-notices">'+items.join('')+'</div>':''
 }
 function chart(rows,mode,first=false,base=false){
  const key=first?(base?'baseFirst':'first'):(base?'base':'score'),unit=mode==='family'||first?(mode==='tier'?'avaliações':'votos'):'pontos';
  return pie(rows,key,first?(mode==='tier'?'Quantidade de avaliações':'Votos diretos em primeiro lugar'):base?'Distribuição sem poderes':'Distribuição da pontuação',unit)
 }
 function details(rows,mode='normal',usage){
  const ranked=rows.map(x=>'<tr><td>'+x.position+'º</td><td><div class="bd-ranked-person"><i style="--person:'+color(x.id)+'"></i>'+coloredAvatar(x.id)+'</div></td><td class="bd-official"><strong>'+number(x.score)+'</strong></td>'+(mode==='family'?'':'<td>'+number(x.base)+'</td><td>'+number(x.first)+'</td>')+'</tr>').join('');
  return '<div class="bd-detail-screen"><div class="bd-pie-side"><div class="bd-chart">'+chart(rows,mode)+'</div>'+(mode==='family'?'':'<div class="bd-filters" aria-label="Filtros do gráfico">'+(mode==='tier'?'':'<button type="button" data-filter="first" aria-pressed="false">Apenas primeiros lugares</button>')+'<button type="button" data-filter="base" aria-pressed="false">Sem poderes</button></div>')+'</div><section class="bd-ranking-panel"><h2>Ranking completo</h2><table class="bd-table"><thead><tr><th>Pos.</th><th>Integrante</th><th>'+(mode==='family'?'Votos':'Pontuação oficial')+'</th>'+(mode==='family'?'':'<th>Pontos sem poderes</th><th>'+(mode==='tier'?'Avaliações':'Primeiros lugares')+'</th>')+'</tr></thead><tbody>'+ranked+'</tbody></table>'+warnings(usage)+'</section></div>';
 }
 function normalRows(r,q){
  return (r.normals[q.id]||[]).map(x=>({...x,base:r.hypothetical[q.id]?.find(y=>y.id===x.id)?.score??x.base,baseFirst:x.first-r.forms.filter(s=>s.identity===x.id&&Results.active(s.answers[q.id])&&(!r.publicView||!Results.confidential(q,s.answers[q.id]))&&s.answers[q.id].rank?.[0]===x.id).length}))
 }
 function tierRows(r,q,sign){
  const positive=sign==='positive';
  return Results.rank((r.tiers[q.id]||[]).map(x=>({id:x.id,score:x[sign],base:positive?x.basePositive:x.baseNegative,first:positive?x.positiveVotes:x.negativeVotes,baseFirst:positive?x.basePositiveVotes:x.baseNegativeVotes,eligible:x[sign]>0})));
 }
 const tierTitles={
  't-01':['Quem são os mais inteligentes?','Quem são os menos inteligentes?'],
  't-02':['Quem são os mais confiáveis?','Quem são os menos confiáveis?'],
  't-03':['Quem são os mais engraçados?','Quem são os menos engraçados?'],
  't-04':['Quem são os mais bonitos?','Quem são os mais feios?'],
  't-05':['Quem tem o melhor cabelo?','Quem tem o pior cabelo?'],
  't-06':['Quem joga melhor?','Quem joga pior?'],
  't-07':['Quem tem o melhor temperamento?','Quem tem o pior temperamento?'],
  't-08':['Quem são os mais humildes?','Quem são os menos humildes?'],
  't-09':['Quem são os mais fortes?','Quem são os menos fortes?'],
  't-10':['Com quem seria melhor morar?','Com quem seria pior morar?'],
  't-11':['Quem sobreviveria melhor ao apocalipse?','Quem sobreviveria pior ao apocalipse?'],
  't-12':['Quem estará mais próximo em 2030?','Quem estará mais distante em 2030?'],
  't-13':['Quem tem o melhor gosto musical?','Quem tem o pior gosto musical?']
 };
 function initDynamic(host,s,r){
  if(s.type==='normal'){
   if(s.q.private)return null;
   const rows=s.rows||normalRows(r,s.q),max=Math.max(1,...rows.map(x=>x.score)),groups=podiumGroups(rows);
   host.innerHTML=groups.length?'<div class="bd-live-podium">'+[2,1,3].filter(slot=>groups[slot-1]).map(slot=>{const items=groups[slot-1],pos=items[0].position,score=items[0].score;
    return '<div class="bd-live-place p'+slot+'" data-place="'+slot+'" style="--height:'+Math.max(5,score/max*(items.length>4?42:65))+'%;--winner-size:'+(items.length>4?'min(3.8vw,7vh)':items.length>2?'min(4.8vw,9vh)':'min(6vw,110px)')+'"><div class="bd-live-winners" hidden>'+items.map(x=>coloredAvatar(x.id)).join('')+'</div><div class="bd-live-column"><b>'+pos+'º</b><strong data-score="'+score+'">—</strong></div></div>';
   }).join('')+'</div>':blank();
   return {kind:'normal',rows,places:groups.length,mode:s.mode||'normal',usage:s.mode==='family'?null:r.powerUsage[s.q.id]};
  }
  if(s.type==='tier'){
   const rows=r.tiers[s.q.id],order=[...PARTICIPANTS].map(p=>rows.find(x=>x.id===p.id)).filter(Boolean);
   host.innerHTML='<div class="bd-live-tier"><div class="bd-tiers">'+bands.map((band,i)=>'<div class="bd-tier" style="--tier:'+['#dfac53','#d76d4d','#c58d52','#a5a15a','#6b968b','#677394'][i]+'"><strong>'+band+'</strong><div data-band="'+band+'"></div></div>').join('')+'</div><div class="bd-tier-tray" aria-label="Integrantes ainda não revelados">'+order.map(x=>'<div class="bd-tier-item" data-id="'+E(x.id)+'" role="button" tabindex="0" aria-label="Revelar '+name(x.id)+'">'+coloredAvatar(x.id)+'</div>').join('')+'</div></div>';
   return {kind:'tier',rows,order,history:s.history};
  }
  if(s.q?.mode==='labels')return initLabels(host,r.specials[s.q.id]||{});
  if(s.q?.mode==='investment'){
   const rows=[...r.investments].reverse(),max=Math.max(1,...rows.map(x=>x.score));
   host.innerHTML='<div class="bd-invest"><div class="bd-invest-chart">'+rows.map(x=>'<div class="bd-invest-slot" data-invest="'+x.id+'" style="--person:'+color(x.id)+';--height:'+100*x.score/max+'%"><div class="bd-invest-plot"><div class="bd-invest-bar"><strong>'+money(x.score)+'</strong></div></div><div class="bd-invest-person">'+coloredAvatar(x.id)+'</div></div>').join('')+'</div><div class="bd-invest-top" hidden><h2>Melhores investidores</h2><div>'+r.investors.filter(x=>x.eligible).slice(0,5).map(x=>'<article>'+coloredAvatar(x.id)+'<b>'+x.position+'º · '+pct(x.score)+'</b></article>').join('')+'</div><p class="bd-note">Índice fictício ponderado pela participação no patrimônio coletivo.</p></div></div>';
   return {kind:'investment',rows};
  }
  return null;
 }
 function countUp(el,n,duration){
  if(!duration){el.textContent=number(n);return}
  const t=performance.now();el.textContent='0';function tick(now){if(!el.isConnected)return;const p=Math.min(1,(now-t)/duration);el.textContent=number(Math.round(n*(1-(1-p)**3)));if(p<1)requestAnimationFrame(tick)}requestAnimationFrame(tick);
 }
 function dynamicStep(host,state,step,animate){
  const duration=animate&&!reduced()?850:0;
  if(state.kind==='labels')return revealLabel(host,state,step,duration);
  if(state.kind==='normal'){
   if(step===state.places+1){host.innerHTML=details(state.rows,state.mode,state.usage);return animate&&!reduced()?350:0}
   const place=host.querySelector('[data-place="'+(state.places+1-step)+'"]');if(!place)return 0;
   const value=place.querySelector('[data-score]'),winner=place.querySelector('.bd-live-winners');place.classList.add('shown');countUp(value,+value.dataset.score,duration);
   const reveal=()=>{if(!place.isConnected)return;winner.hidden=false;if(duration)winner.animate([{opacity:0,transform:'translateY(12px) scale(.88)'},{opacity:1,transform:'none'}],{duration:380,fill:'both'});if(step===state.places&&duration&&winner.children.length){place.classList.add('victory');place.animate([{filter:'brightness(1)'},{filter:'brightness(1.8)'},{filter:'brightness(1)'}],{duration:1000})}};
   if(duration)setTimeout(reveal,duration);else reveal();return duration?duration+(step===state.places?1000:420):0;
  }
  if(state.kind==='tier'){
   const tray=host.querySelector('.bd-tier-tray'),batch=(state.history[step-1]||[]).map(id=>state.order.find(x=>x.id===id)).filter(Boolean);
   const items=[...tray.children],first=new Map(items.map(el=>[el,el.getBoundingClientRect()]));
   const moves=batch.map(x=>({x,item:tray.querySelector('[data-id="'+x.id+'"]')})).filter(m=>m.item);
   for(const m of moves){const band=m.x.band==='F'?'D':m.x.band||'B',target=host.querySelector('[data-band="'+band+'"]');m.item.removeAttribute('role');m.item.removeAttribute('tabindex');m.item.removeAttribute('aria-label');if(!m.x.band){m.item.title='Sem avaliação; exibido na faixa neutra B';m.item.classList.add('bd-unrated-member')}target.append(m.item)}
   if(duration)for(const el of items){const last=el.getBoundingClientRect(),old=first.get(el),dx=old.left-last.left,dy=old.top-last.top,k=old.width/Math.max(1,last.width);el.animate([{transform:'translate('+dx+'px,'+dy+'px) scale('+k+')'},{transform:'none'}],{duration,easing:'cubic-bezier(.25,.65,.3,1)',fill:'both'})}
   return duration;
  }
  if(state.kind==='investment'){
   if(step===5){const top=host.querySelector('.bd-invest-top');top.hidden=false;if(duration)top.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:450,fill:'both'});return duration?450:0}
   for(const x of state.rows.slice((step-1)*3,step*3)){const slot=host.querySelector('[data-invest="'+x.id+'"]');slot.classList.add('shown');if(!duration)slot.querySelector('.bd-invest-bar').style.transition='none'}return duration;
  }
  return 0;
 }
 // Reconcile unchanged DOM nodes instead of rebuilding the stage on every reveal.
 function reconcile(old,next){
  if(old.nodeType!==next.nodeType||old.nodeName!==next.nodeName){old.replaceWith(next.cloneNode(true));return}
  if(old.nodeType===3){if(old.nodeValue!==next.nodeValue)old.nodeValue=next.nodeValue;return}
  if(old.nodeType!==1||old.isEqualNode(next))return;
  for(const a of [...old.attributes])if(!next.hasAttribute(a.name))old.removeAttribute(a.name);
  for(const a of [...next.attributes])if(old.getAttribute(a.name)!==a.value)old.setAttribute(a.name,a.value);
  for(let i=0;i<next.childNodes.length;i++){if(old.childNodes[i])reconcile(old.childNodes[i],next.childNodes[i]);else old.append(next.childNodes[i].cloneNode(true))}
  while(old.childNodes.length>next.childNodes.length)old.lastChild.remove();
 }
 function titleEntrance(stage,wait=0){
  if(reduced())return 0;
  const profile=stage.classList.contains('act-card'),h=stage.querySelector(profile?'.pf-header>.bd-person b':'.bd-slide>h1'),host=stage.querySelector('.bd-content');if(!h||!host)return 0;
  const rect=h.getBoundingClientRect(),range=document.createRange();range.selectNodeContents(h);
  const textRect=range.getBoundingClientRect(),bounds=stage.getBoundingClientRect(),dy=bounds.top+bounds.height/2-(rect.top+rect.height/2),dx=bounds.left+bounds.width/2-(rect.left+rect.width/2);
  const scale=Math.min(2.7,Math.max(1,stage.clientWidth*.88/Math.max(1,textRect.width)),Math.max(1,bounds.height*.36/Math.max(1,textRect.height)));
  const center='translate('+dx+'px,'+dy+'px) scale('+scale+')';
  h.animate([{transform:center,opacity:0},{transform:center,opacity:1,offset:.18},{transform:center,offset:.42},{transform:'none',opacity:1}],{delay:wait,duration:1250,easing:'cubic-bezier(.25,.7,.25,1)',fill:'backwards'});
  const reveal=profile?stage.querySelectorAll('.pf-body,.pf-page,.pf-header>.bd-person img'): [host];
  for(const el of reveal)el.animate([{opacity:0},{opacity:0,offset:.55},{opacity:1}],{delay:wait,duration:1250,fill:'backwards'});
  return wait+1250;
 }
 const sectionSlide=(title,icon,subtitle)=>({type:'section',title,icon,subtitle,max:0});
 function start(root,r,awards,onExit,demo){
 const Q=Results.qs(),slides=[{type:'intro',title:'THE BIG DAY',max:0},sectionSlide('Categorias Regulares','✦','As votações e tier lists da call'),...Q.filter(q=>q.type!=='special').flatMap(q=>q.type==='tier'&&!q.private?[{type:'tier',title:q.title,q,max:12,history:[]},...['positive','negative'].map((sign,i)=>({type:'tierResult',title:tierTitles[q.id]?.[i]||q.title+' — '+(i?'negativa':'positiva'),q,sign,rows:tierRows(r,q,sign),max:0}))]:[{type:q.type,title:q.title,q,max:q.private?0:4}]),sectionSlide('Categorias Especiais','◆','Montagens, investimento, xingamentos, análise a fundo e previsões'),...Q.filter(q=>q.type==='special').flatMap(q=>[{type:'special',title:q.title,q,max:q.mode==='deepReview'?(r.deepReviews||[]).length:({investment:5,predictions:2,labels:Special.roles.labels.length+1,perfect:10})[q.mode]||Special.roles[q.mode].length*(['family','company'].includes(q.mode)?2:1)}]),sectionSlide('Categorias Secretas','✦','Os prêmios secretos da call'),...awards.awards.filter(a=>!a.legendary).map(a=>({type:'award',title:a.title,a,max:a.winners.length?5:0})),sectionSlide('Títulos Lendários','♛','As grandes conquistas de 2026'),...awards.awards.filter(a=>a.legendary).map(a=>({type:'award',title:a.title,a,max:a.winners.length?5:0})),sectionSlide('Fichas Pessoais','◉','A ficha de cada integrante'),...PARTICIPANTS.map(p=>({type:'card',title:p.name,c:awards.cards[p.id],max:10})),sectionSlide('Encerramento','✦','Obrigado por fazer parte desta história'),{type:'end',title:'THE BIG DAY',max:0}];
 for(const slide of slides)if(slide.type==='normal'&&!slide.q.private)slide.max=podiumGroups(slide.rows||normalRows(r,slide.q)).length+1;
 let index=0,step=0,nav=false,locked=false,lastIndex=-1,lastStep=0,dynamic=null,timer=0;const previousBodyOverflow=document.body.style.overflow;document.body.style.overflow='hidden';
 function render(){const s=slides[index],fresh=lastIndex!==index,forward=!fresh&&step===lastStep+1;let html='';if(s.type==='intro')html='<div class="bd-opening bd-intro"><div class="bd-year">2026</div><h1>THE<br>BIG DAY</h1><div class="bd-intro-band"><div class="bd-intro-track">'+[false,true].map(copy=>'<div class="bd-intro-set"'+(copy?' aria-hidden="true"':'')+'>'+[0,1,2].map(i=>PARTICIPANTS.map(p=>'<img src="'+E(p.photo)+'" alt="'+(copy||i?'':E(p.name))+'" draggable="false">').join('')).join('')+'</div>').join('')+'</div></div></div>';else if(s.type==='section')html='<div class="bd-section-card"><span>'+E(s.icon)+'</span><small>THE BIG DAY / 2026</small><strong>'+E(s.title)+'</strong><p>'+E(s.subtitle)+'</p></div>';else if(s.type==='end')html='<div class="bd-opening"><h1>THE BIG DAY<br>2026</h1><p>Obrigado por fazer parte desta história.</p><div class="bd-nominees">'+PARTICIPANTS.map(p=>avatar(p.id)).join('')+'</div><p>ATÉ A PRÓXIMA · MEGA FORMS</p></div>';else if(s.type==='normal'&&s.q.private)html='<div class="bd-empty">Categoria reservada — disponível apenas ao administrador.</div>';else if(s.type==='tierResult')html=details(s.rows,'tier',r.powerUsage[s.q.id]);else if(s.type==='normal'||s.type==='tier'||['investment','labels'].includes(s.q?.mode))html='';else if(s.type==='special')html=special(r,s.q,step);else if(s.type==='award')html=award(s.a,step);else html=card(s.c,step,r);
 const markup='<div class="bd-stage act-'+s.type+(s.a?.legendary?' act-legendary':'')+'"><div class="bd-glow"></div><header><span>THE BIG DAY / 2026</span><span>'+ (demo?'SIMULAÇÃO · ':'')+String(index+1).padStart(2,'0')+' / '+slides.length+'</span></header><main class="bd-slide">'+(['intro','end','card','section'].includes(s.type)?'':'<div class="bd-kicker">'+({normal:'CATEGORIA',tier:'TIER LIST',tierResult:'TIER LIST · RESULTADOS',special:'ESPECIAL',award:s.a?.legendary?'TÍTULOS LENDÁRIOS':'SECRET AWARDS',card:'FICHA INDIVIDUAL'})[s.type]+'</div><h1>'+E(s.title)+'</h1>')+'<div class="bd-content">'+html+'</div></main><footer><div class="bd-progress"><i style="width:'+100*(index+(step/(s.max+1)))/slides.length+'%"></i></div><div class="bd-controls"><button data-c="back">←</button><button data-c="next">Revelar →</button><button data-c="all">'+(s.type==='card'?'Ficha completa':'Tudo')+'</button>'+(s.type==='card'&&step===10?'<button data-c="download">Salvar ficha PNG</button>':'')+'<button data-c="prevcat">Categoria −</button><button data-c="nextcat">Categoria +</button><button data-c="nav">Navegar</button><button data-c="full">Tela cheia</button><button data-c="restart">Reiniciar</button><button data-c="exit">Sair</button></div></footer>'+(nav?'<div class="bd-nav"><label>Ir para categoria <select id="bd-jump">'+slides.map((s,i)=>'<option value="'+i+'" '+(i===index?'selected':'')+'>'+(i+1)+' · '+E(s.title)+'</option>').join('')+'</select></label></div>':'')+'</div>';

 const template=document.createElement('template');template.innerHTML=markup;const nextStage=template.content.firstElementChild;let delay=0;
 if(fresh){root.replaceChildren(nextStage);const host=root.querySelector('.bd-content');dynamic=initDynamic(host,s,r);if(dynamic)for(let i=1;i<=step;i++)dynamicStep(host,dynamic,i,false);if(s.type==='award'&&step===0){delay=Math.max(titleEntrance(nextStage),awardEnter(host,780))}else if(s.type==='card')delay=step===0?titleEntrance(nextStage):animateProfile(host,step,0,true);else if(['normal','tier','special'].includes(s.type)&&step===0)delay=titleEntrance(nextStage);else if(s.type==='section')delay=reduced()?0:600}
 else {
  const stage=root.firstElementChild,host=stage.querySelector('.bd-content');const nextHost=nextStage.querySelector('.bd-content');
  if(dynamic){if(forward)delay=dynamicStep(host,dynamic,step,true);else if(step!==lastStep){host.replaceChildren();dynamic=initDynamic(host,s,r);for(let i=1;i<=step;i++)dynamicStep(host,dynamic,i,false)}}
  else if(s.type==='award'){if(step!==lastStep)delay=awardTransition(host,nextHost,step,forward)}
  else if(s.type!=='tierResult'){reconcile(host,nextHost);if(s.type==='card'&&forward)delay=animateProfile(host,step,lastStep,false);if(forward&&['family','company'].includes(s.q?.mode)&&s.type==='special'&&!reduced()){const slot=host.querySelector('[data-reveal="'+step+'"]');slot?.animate([{opacity:.25,transform:'scale(.86)',filter:'brightness(1.6)'},{opacity:1,transform:'scale(1.05)',offset:.65,filter:'brightness(1.15)'},{opacity:1,transform:'none',filter:'brightness(1)'}],{duration:460,easing:'ease-out'});delay=460}}
  reconcile(stage.querySelector('footer'),nextStage.querySelector('footer'));
  const oldNav=stage.querySelector('.bd-nav'),newNav=nextStage.querySelector('.bd-nav');if(oldNav&&newNav)reconcile(oldNav,newNav);else if(oldNav)oldNav.remove();else if(newNav)stage.append(newNav);
 }
 lastIndex=index;lastStep=step;clearTimeout(timer);locked=delay>0;if(locked)timer=setTimeout(()=>locked=false,delay);
 }

 function launchIntro(){
  const stage=root.firstElementChild,track=stage.querySelector('.bd-intro-track'),title=stage.querySelector('.bd-intro h1');
  const duration=1500,animation=track.getAnimations()[0],started=performance.now();
  locked=true;
  const flash=document.createElement('div');flash.className='bd-intro-flash';stage.append(flash);
  title.animate([{transform:'scale(1)',filter:'brightness(1)'},{transform:'scale(1.1)',filter:'brightness(1.3)',offset:.35},{transform:'scale(2.8)',filter:'brightness(2.2)'}],{duration,easing:'cubic-bezier(.45,.02,.85,.85)',fill:'forwards'});
  flash.animate([{opacity:0},{opacity:0,offset:.38},{opacity:1}],{duration,easing:'ease-in',fill:'forwards'});
  function accelerate(now){
   if(!stage.isConnected)return;
   const p=Math.min(1,(now-started)/duration);
   animation?.updatePlaybackRate(1+35*p*p);
   if(p<1)requestAnimationFrame(accelerate);
  }
  requestAnimationFrame(accelerate);
  timer=setTimeout(()=>{
   index=1;step=0;render();
   const cover=document.createElement('div');cover.className='bd-intro-flash';root.firstElementChild.append(cover);
   cover.animate([{opacity:1},{opacity:0}],{duration:480,easing:'ease-out',fill:'forwards'}).finished.then(()=>cover.remove(),()=>cover.remove());
  },duration);
 }
 function change(action,individual){if(action==='exit'){cleanup();onExit();return}if(action==='full'){if(document.fullscreenElement)document.exitFullscreen?.();else root.requestFullscreen?.().catch(()=>{});return}if(locked)return;const s=slides[index];if(action==='download'){if(s.type==='card'&&step===s.max)downloadProfile(s.c,r).catch(e=>alert('Não foi possível salvar a ficha: '+e.message));return}if(action==='next'&&s.type==='intro'&&!reduced()){launchIntro();return}if((action==='next'||action==='all')&&s.type==='tier'){const done=new Set(s.history.slice(0,step).flat()),remaining=PARTICIPANTS.map(p=>p.id).filter(id=>!done.has(id));if(remaining.length){const batch=action==='all'?remaining:individual&&remaining.includes(individual)?[individual]:Special.shuffle(remaining).slice(0,4);s.history.splice(step);s.history.push(batch);step++;s.max=remaining.length===batch.length?step:12;render();return}if(action==='all')return;if(index<slides.length-1){index++;step=0}render();return}if(action==='next'){if(step<s.max)step++;else if(index<slides.length-1){index++;step=0}}if(action==='back'){if(step>0)step--;else if(index>0){index--;step=slides[index].type==='tier'?slides[index].history.length:slides[index].max}}if(action==='all')step=s.max;if(action==='nextcat'){index=Math.min(index+1,slides.length-1);step=0}if(action==='prevcat'){index=Math.max(index-1,0);step=0}if(action==='restart'){for(const slide of slides)if(slide.type==='tier'){slide.history=[];slide.max=12}index=0;step=0;lastIndex=-1}if(action==='nav')nav=!nav;render()}
 function showAwardInfo(a){
  if(!a?.legendary)return;
  const dialog=document.createElement('dialog');dialog.className='aw-info-dialog';dialog.innerHTML=awardInfoDialog(a);
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});root.firstElementChild.append(dialog);dialog.showModal();
 }
 function click(e){const info=e.target.closest('[data-award-info]');if(info){showAwardInfo(awards.awards.find(a=>a.index===Number(info.dataset.awardInfo)));return}const dialog=e.target.closest('.aw-info-dialog');if(dialog){if(e.target===dialog||e.target.closest('[data-award-close]'))dialog.close();return}const filter=e.target.closest('[data-filter]');if(filter){const screen=filter.closest('.bd-detail-screen'),s=slides[index],mode=s.type==='tierResult'?'tier':dynamic?.mode||'normal',rows=s.type==='tierResult'?s.rows:dynamic?.rows;if(!rows)return;filter.setAttribute('aria-pressed',String(filter.getAttribute('aria-pressed')!=='true'));const first=screen.querySelector('[data-filter="first"]')?.getAttribute('aria-pressed')==='true',base=screen.querySelector('[data-filter="base"]').getAttribute('aria-pressed')==='true',target=screen.querySelector('.bd-chart');target.innerHTML=chart(rows,mode,first,base);if(!reduced())target.animate([{opacity:.35},{opacity:1}],{duration:250});return}const tierItem=e.target.closest('.bd-tier-tray [data-id]');if(tierItem){change('next',tierItem.dataset.id);return}const b=e.target.closest('[data-c]');if(b){change(b.dataset.c);return}if(!e.target.closest('button,select,option'))change('next')}
 function keys(e){if(root.querySelector('.aw-info-dialog[open]'))return;if(e.repeat||e.target.matches('input,select,textarea,button'))return;if((e.key==='Enter'||e.key===' ')&&e.target.matches('.bd-tier-tray [data-id]')){e.preventDefault();change('next',e.target.dataset.id);return}const action={' ':'next',ArrowRight:'next',ArrowLeft:'back',ArrowDown:'nextcat',ArrowUp:'prevcat',a:'all',f:'full',Escape:'exit'}[e.key];if(action){e.preventDefault();change(action)}}
 function jump(e){if(locked)return;if(e.target.id==='bd-jump'){index=+e.target.value;step=0;nav=false;render()}}
 function cleanup(){clearTimeout(timer);root.removeEventListener('pointerover',pieTip);root.removeEventListener('pointerout',hideTip);root.removeEventListener('focusin',pieTip);root.removeEventListener('focusout',hideTip);root.removeEventListener('click',click);root.removeEventListener('change',jump);document.removeEventListener('keydown',keys);document.body.style.overflow=previousBodyOverflow;if(document.fullscreenElement===root)document.exitFullscreen?.()}
 function pieTip(e){const el=e.target.closest?.('[data-tip]');if(!el)return;const pie=el.closest('.bd-pie'),tip=pie.querySelector('.bd-pie-tip');tip.innerHTML=(el.dataset.label?'':'<img src="'+E(person(el.dataset.id)?.photo||'')+'" alt="">')+'<div><strong>'+(el.dataset.label?E(el.dataset.label):name(el.dataset.id))+'</strong><small>'+number(+el.dataset.value)+' '+E(el.dataset.unit)+' · '+pct(+el.dataset.ratio)+'</small></div>';tip.classList.add('active');
  const svg=el.ownerSVGElement, matrix=svg.getScreenCTM(), angle=Number(el.dataset.tipAngle);
  if(!matrix||!Number.isFinite(angle))return;
  const point=(x,y)=>new DOMPoint(x,y).matrixTransform(matrix), center=point(100,100), edge=point(100+92*Math.cos(angle),100+92*Math.sin(angle));
  const origin=pie.getBoundingClientRect(), bounds=(pie.closest('.aw-info-dialog')||pie.closest('.bd-slide')||root).getBoundingClientRect(), rect=tip.getBoundingClientRect();
  const w=rect.width,h=rect.height,gap=10,margin=6,left=Math.max(margin,bounds.left+margin),right=Math.min(window.innerWidth-margin,bounds.right-margin),top=Math.max(margin,bounds.top+margin),bottom=Math.min(window.innerHeight-margin,bounds.bottom-margin);
  const clamp=(v,min,max)=>Math.max(min,Math.min(Math.max(min,max),v));
  const dx=edge.x-center.x,dy=edge.y-center.y;
  const candidates=[{x:edge.x+gap,y:edge.y-h/2,priority:dx},{x:edge.x-w-gap,y:edge.y-h/2,priority:-dx},{x:edge.x-w/2,y:edge.y+gap,priority:dy},{x:edge.x-w/2,y:edge.y-h-gap,priority:-dy}];
  for(const pos of candidates){pos.cx=clamp(pos.x,left,right-w);pos.cy=clamp(pos.y,top,bottom-h);pos.cost=Math.abs(pos.x-pos.cx)+Math.abs(pos.y-pos.cy)}
  candidates.sort((a,b)=>a.cost-b.cost||b.priority-a.priority);const pos=candidates[0];
  const sx=origin.width/(pie.offsetWidth||1)||1,sy=origin.height/(pie.offsetHeight||1)||1;
  tip.style.left=(pos.cx-origin.left)/sx+'px';tip.style.top=(pos.cy-origin.top)/sy+'px'} function hideTip(e){const el=e.target.closest?.('[data-tip]');if(el&&!e.relatedTarget?.closest?.('[data-tip]'))el.closest('.bd-pie').querySelector('.bd-pie-tip').classList.remove('active')}
 root.addEventListener('pointerover',pieTip);root.addEventListener('pointerout',hideTip);root.addEventListener('focusin',pieTip);root.addEventListener('focusout',hideTip);root.addEventListener('click',click);root.addEventListener('change',jump);document.addEventListener('keydown',keys);render();return cleanup
 }
 return {start,avatar,E,table,pct,number,money};
})();
