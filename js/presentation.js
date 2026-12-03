window.Presentation=(function presentationModule(){
 const E=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const person=id=>PARTICIPANTS.find(p=>p.id===id), name=id=>E(person(id)?.name||id), pct=x=>Number.isFinite(x)?(100*x).toFixed(1).replace('.',',')+'%':'—', number=x=>Number(x).toLocaleString('pt-BR',{maximumFractionDigits:2}), money=x=>Number(x).toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0});
 const avatar=(id,extra='')=>'<div class="bd-person '+extra+'"><img src="'+E(person(id)?.photo||'')+'" alt=""><b>'+name(id)+'</b></div>';
 const group=id=>id.split('|').map(x=>avatar(x)).join('');
 const blank=()=>'<div class="bd-empty">Sem dados suficientes para uma revelação.</div>';
 function table(headers,rows){return '<table class="bd-table"><thead><tr>'+headers.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table>'}
 const badge=(label,value)=>'<div class="bd-stat"><span>'+label+'</span><strong>'+value+'</strong></div>';
 const ranking=(rows,fmt=number)=>table(['Pos.','Integrante','Resultado'],rows.filter(r=>r.eligible!==false).map(r=>[r.position+'º','<span class="bd-inline">'+avatar(r.id)+'</span>',fmt(r.score)]));
 const bar=(r,max,format=number)=>'<div class="bd-bar">'+avatar(r.id)+'<div class="bd-track"><i style="--width:'+Math.max(0,100*r.score/(max||1))+'%"></i></div><strong>'+format(r.score)+'</strong></div>';
 function special(r,q,step){const groups=r.specials[q.id]||{},mode=q.mode;if(!r.forms.length)return blank();
 if(mode==='predictions'){const rows=r.predictions;return step?'<div class="bd-special-grid"><section>'+table(['Pos.','Integrante','Acertos','%'],rows.filter(x=>x.eligible).map(x=>[x.position+'º','<span class="bd-inline">'+avatar(x.id)+'</span>',x.correct+'/'+x.total,pct(x.score)]))+'</section><section><h2>Top 3 previsores</h2>'+rows.filter(x=>x.position<=3&&x.eligible).map(x=>'<div class="bd-award-person">'+avatar(x.id)+badge('Acertos',x.correct+'/'+x.total)+'</div>').join('')+(step>=2?'<h2>Previsões raras</h2>'+ rare(r):'')+'</section></div>':blank()}
 if(mode==='labels'){const labels=Special.roles.labels,ids=Results.ids(),totals=Object.fromEntries(ids.map(id=>[id,Results.sum(labels.map(l=>groups[l]?.[id]||0))])),byLabel=labels.map(l=>({l,n:Results.sum(Object.values(groups[l]||{}))})).sort((a,b)=>b.n-a.n);const max=Math.max(1,...Object.values(groups).flatMap(x=>Object.values(x)));return '<div class="bd-heat">'+table(['Rótulo',...ids.map(id=>avatar(id))],labels.map((l,i)=>[E(l),...ids.map(id=>{const v=groups[l]?.[id]||0;return step>=Math.ceil((i+1)/2)?'<span style="--heat:'+v/max+'">'+v+'</span>':'—'})]))+'</div>'+(step>=6?'<div class="bd-stats">'+badge('Total',Results.sum(Object.values(totals)))+badge('Mais utilizado',E(byLabel[0].l))+badge('Mais receberam',Object.entries(totals).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([id,n])=>name(id)+' '+n).join(' · '))+'</div><div class="bd-note">'+ids.map(id=>name(id)+': '+labels.filter(l=>(groups[l]?.[id]||0)===Math.max(...labels.map(k=>groups[k]?.[id]||0))).map(E).join('/')).join(' · ')+'</div><p class="bd-note">'+byLabel.map(x=>E(x.l)+' '+x.n).join(' · ')+'</p>':'')}
 const roles=mode==='perfect'?Special.traits:Special.roles[mode],assignment=r.compositions[q.id];return '<div class="bd-roles '+mode+'">'+roles.map((role,i)=>{const options=Object.entries(groups[role]||{}).sort((a,b)=>b[1]-a[1]);const selected=assignment?.items.find(x=>x.role===role);const winners=selected?(selected.n?[selected.id]:[]):options.filter(x=>x[1]===options[0]?.[1]).map(x=>x[0]);return '<article class="bd-role"><h3>'+E(role)+'</h3><div class="bd-role-people">'+(step>i?(winners.length?winners.map(id=>avatar(id)).join(''):'—'):'<div class="bd-silhouette">?</div>')+'</div>'+(step>i?'<small>'+ (selected?selected.n:options[0]?.[1]||0)+' votos · '+options.slice(0,3).map(([id,n])=>name(id)+' '+n).join(' / ')+'</small>':'')+'</article>'}).join('')+'</div>'+(assignment?.ties>1?'<p class="bd-note">Há '+number(assignment.ties)+' composições ótimas empatadas; exibimos uma delas.</p>':'')
 }
 function rare(r){return Object.entries(r.predictionCategories).sort((a,b)=>a[1].correct/a[1].total-b[1].correct/b[1].total||b[1].total-a[1].total).slice(0,5).map(([id,n])=>'<p>'+E(Results.qs().find(q=>q.id===id)?.title)+' · '+n.correct+'/'+n.total+' acertos ('+pct(n.correct/n.total)+')</p>').join('')||'Nenhuma previsão avaliável.'}
 function award(a,step){return '<div class="bd-trophy">'+E(a.icon)+'</div><p class="bd-sub">'+E(a.description)+'</p>'+(step===0?'':!a.winners.length?blank():step===1?'<div class="bd-nominees">'+a.nominees.map(x=>'<article>'+group(x.id)+'</article>').join('')+'</div>':'<div class="bd-champions">'+a.winners.map(x=>'<article>'+group(x.id)+'</article>').join('')+'</div><h2 class="bd-gold">'+(a.winners.length>1?'Empate oficial':'Título conquistado')+'</h2>'+([0,1,2,10].includes(a.index)?'<p class="bd-sub">'+number(a.winners[0].score)+' · '+E(a.description)+'</p>':''))}
 const relLabels=['Maior sintonia','Menor sintonia','Quem mais favoreceu','Quem mais te favoreceu','Maior hater','Quem menos favoreceu'];
 function card(c,step){return '<div class="bd-card"><aside>'+avatar(c.id,'bd-profile')+table(['Resultados','Vitórias','Pódios','Top 5'],[['Geral',...c.stat.all],['Positivas',...c.stat.positive],['Negativas',...c.stat.negative]])+'</aside><section class="bd-card-detail">'+(step>=1?'<h3>Títulos conquistados</h3><div class="bd-titles">'+(c.titles.length?c.titles.map(a=>'<span>'+E(a.icon)+' '+E(a.title)+(a.partner?' · '+name(a.partner):'')+'</span>').join(''):'<span>—</span>')+'</div>':'')+(step>=2?'<h3>Categorias com mais avaliações</h3>'+table(['Categoria','Pos.','Pontos','Relativo'],c.most.map(x=>[E(x.q.title)+' <small>· '+({positive:'positiva',negative:'negativa',neutral:'neutra'})[Results.category(x.q)]+'</small>',x.row.position+'º',number(x.row.score),pct(x.relative)])):'')+'<div class="bd-relations">'+c.relationships.map((xs,i)=>step>=3+Math.floor(i/2)?'<article><h4>'+relLabels[i]+'</h4>'+ (xs.length?xs.map(x=>avatar(x.id)+ '<small>'+pct(x.score)+'</small>').join(''):'<small>Sem dados suficientes</small>')+'</article>':'').join('')+'</div></section></div>'}

 const color=id=>person(id)?.color||'#999';
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const bands=['S','A','B','C','D'];
 function coloredAvatar(id){return '<div class="bd-color-person" style="--person:'+color(id)+'">'+avatar(id)+'</div>'}
 function pie(rows,key,label){
  const total=Results.sum(rows.map(x=>Math.max(0,x[key]||0)));let angle=-Math.PI/2;
  const pt=a=>[100+92*Math.cos(a),100+92*Math.sin(a)].join(' ');
  const paths=rows.filter(x=>x[key]>0).map(x=>{const ratio=x[key]/total,end=angle+ratio*Math.PI*2;
   const tip=name(x.id)+' · '+number(x[key])+' pts · '+number(x.votes||0)+' votos/avaliações · '+pct(ratio);
   const attrs=' fill="'+color(x.id)+'" tabindex="0" aria-label="'+tip+'" data-tip="'+tip+'"';
   const shape=ratio>=.999999?'<circle cx="100" cy="100" r="92"'+attrs+'/>':'<path d="M100 100 L'+pt(angle)+' A92 92 0 '+(ratio>.5?1:0)+' 1 '+pt(end)+' Z"'+attrs+'/>';
   angle=end;return shape;
  }).join('');
  return '<section class="bd-pie"><h2>'+label+'</h2><svg viewBox="0 0 200 200" role="img" aria-label="'+label+'">'+(paths||'<circle cx="100" cy="100" r="92" fill="#ffffff12"/>')+'</svg><div class="bd-pie-total">'+number(total)+' pontos</div><div class="bd-pie-tip" role="status">'+(total?'Passe o mouse sobre uma fatia':'Sem pontos')+'</div></section>';
 }
 function details(rows,isTier){
  const sorted=[...rows].sort((a,b)=>b.score-a.score||b.first-a.first||a.id.localeCompare(b.id));
  const ranked=sorted.map((x,i)=>{const pos=isTier?sorted.findIndex(y=>y.score===x.score)+1:x.position;
   return '<tr><td>'+pos+'º</td><td>'+coloredAvatar(x.id)+'</td>'+(isTier?'<td class="bd-pos">+'+number(x.positive)+'</td><td class="bd-neg">−'+number(x.negative)+'</td>':'')+'<td><strong>'+number(x.score)+'</strong></td></tr>';
  }).join('');
  return '<div class="bd-detail-screen '+(isTier?'is-tier':'')+'"><div class="bd-pie-side">'+(isTier?pie(rows,'positive','Pontos positivos')+pie(rows,'negative','Pontos negativos'):pie(rows,'score','Distribuição da pontuação'))+'</div><section class="bd-ranking-panel"><h2>Ranking completo</h2><table class="bd-table"><thead><tr><th>Pos.</th><th>Integrante</th>'+(isTier?'<th>Positivos</th><th>Negativos</th><th>Saldo</th>':'<th>Pontos</th>')+'</tr></thead><tbody>'+ranked+'</tbody></table></section></div>';
 }
 function initDynamic(host,s,r){
  if(s.type==='normal'){
   if(s.q.private)return null;
   const rows=r.normals[s.q.id],max=Math.max(1,...rows.map(x=>x.score));
   host.innerHTML='<div class="bd-live-podium">'+[2,1,3].map(pos=>{const items=rows.filter(x=>x.eligible&&x.position===pos),score=items[0]?.score||0;
    return '<div class="bd-live-place p'+pos+'" data-place="'+pos+'" style="--height:'+Math.max(5,score/max*65)+'%"><div class="bd-live-winners" hidden>'+items.map(x=>coloredAvatar(x.id)).join('')+'</div><div class="bd-live-column"><b>'+pos+'º</b><strong data-score="'+score+'">—</strong></div></div>';
   }).join('')+'</div>';
   return {kind:'normal',rows};
  }
  if(s.type==='tier'){
   const rows=r.tiers[s.q.id],order=[...PARTICIPANTS].map(p=>rows.find(x=>x.id===p.id)).filter(Boolean);
   host.innerHTML='<div class="bd-live-tier"><div class="bd-tiers">'+bands.map((band,i)=>'<div class="bd-tier" style="--tier:'+['#dfac53','#d76d4d','#c58d52','#a5a15a','#6b968b'][i]+'"><strong>'+band+'</strong><div data-band="'+band+'"></div></div>').join('')+'</div><div class="bd-unrated" data-band="none"><small>Sem avaliação</small></div><div class="bd-tier-tray" aria-label="Próximos integrantes"></div></div>';
   return {kind:'tier',rows,order};
  }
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
  if(state.kind==='normal'){
   if(step===4){host.innerHTML=details(state.rows,false);return animate&&!reduced()?350:0}
   const place=host.querySelector('[data-place="'+(4-step)+'"]');if(!place)return 0;
   const value=place.querySelector('[data-score]'),winner=place.querySelector('.bd-live-winners');place.classList.add('shown');countUp(value,+value.dataset.score,duration);
   const reveal=()=>{if(!place.isConnected)return;winner.hidden=false;if(duration)winner.animate([{opacity:0,transform:'translateY(12px) scale(.88)'},{opacity:1,transform:'none'}],{duration:380,fill:'both'});if(step===3&&duration&&winner.children.length){place.classList.add('victory');place.animate([{filter:'brightness(1)'},{filter:'brightness(1.8)'},{filter:'brightness(1)'}],{duration:1000})}};
   if(duration)setTimeout(reveal,duration);else reveal();return duration?duration+(step===3?1000:420):0;
  }
  if(state.kind==='tier'){
   if(step===9){host.innerHTML=details(state.rows,true);return animate&&!reduced()?350:0}
   const batch=state.order.slice(Math.floor((step-1)/2)*3,Math.floor((step-1)/2)*3+3),tray=host.querySelector('.bd-tier-tray');
   if(step%2){for(const x of batch){const item=document.createElement('div');item.className='bd-tier-item';item.dataset.id=x.id;item.innerHTML=coloredAvatar(x.id);tray.append(item);if(duration)item.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:320,fill:'both'})}return duration?330:0}
   const moves=batch.map(x=>{const item=tray.querySelector('[data-id="'+x.id+'"]');return {item,x,first:item.getBoundingClientRect()}});
   for(const m of moves){const target=host.querySelector('[data-band="'+(m.x.band||'none')+'"]');target.append(m.item);if(!m.x.band)target.classList.add('has-unrated')}
   for(const m of moves){const last=m.item.getBoundingClientRect();if(duration)m.item.animate([{transform:'translate('+(m.first.left-last.left)+'px,'+(m.first.top-last.top)+'px) scale('+m.first.width/Math.max(1,last.width)+')'},{transform:'none'}],{duration,easing:'cubic-bezier(.22,.8,.25,1)'})}return duration;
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
 function titleEntrance(stage){
  if(reduced())return 0;const h=stage.querySelector('.bd-slide>h1'),host=stage.querySelector('.bd-content');if(!h||!host)return 0;
  const rect=h.getBoundingClientRect(),range=document.createRange();range.selectNodeContents(h);const textWidth=range.getBoundingClientRect().width,dy=stage.getBoundingClientRect().height/2-(rect.top+rect.height/2),scale=Math.min(2.7,Math.max(1,stage.clientWidth*.89/Math.max(1,textWidth)));
  h.animate([{transform:'translateY('+dy+'px) scale('+scale+')',opacity:0},{transform:'translateY('+dy+'px) scale('+scale+')',opacity:1,offset:.18},{transform:'translateY('+dy+'px) scale('+scale+')',offset:.42},{transform:'none',opacity:1}],{duration:1250,easing:'cubic-bezier(.25,.7,.25,1)'});
  host.animate([{opacity:0},{opacity:0,offset:.55},{opacity:1}],{duration:1250});return 1250;
 }

 function start(root,r,awards,onExit,demo){
 const Q=Results.qs(),slides=[{type:'intro',title:'THE BIG DAY',max:1},...Q.filter(q=>q.type!=='special').map(q=>({type:q.type,title:q.title,q,max:q.private?0:q.type==='tier'?9:4})),...Q.filter(q=>q.type==='special').map(q=>({type:'special',title:q.title,q,max:({investment:5,predictions:2,labels:6,perfect:10})[q.mode]||Special.roles[q.mode].length})),...awards.awards.map(a=>({type:'award',title:a.title,a,max:2})),...PARTICIPANTS.map(p=>({type:'card',title:p.name,c:awards.cards[p.id],max:5})),{type:'end',title:'THE BIG DAY',max:0}];
 let index=0,step=0,nav=false,locked=false,lastIndex=-1,lastStep=0,dynamic=null,timer=0;const previousBodyOverflow=document.body.style.overflow;document.body.style.overflow='hidden';
 function render(){const s=slides[index],fresh=lastIndex!==index,forward=!fresh&&step===lastStep+1;let html='';if(s.type==='intro')html='<div class="bd-opening"><div class="bd-year">2026</div><h1>THE<br>BIG DAY</h1><p> A GRANDE NOITE DA CALL </p>'+(step?'<div class="bd-stats">'+badge('Participantes',r.stats.participants)+badge('Respostas',r.stats.questions)+badge('Votos / avaliações',r.stats.votes)+badge('Poderes',r.stats.powers)+badge('Previsões',r.stats.predictions)+badge('Investimentos',money(r.stats.money))+'</div>':'')+'</div>';else if(s.type==='end')html='<div class="bd-opening"><h1>THE BIG DAY<br>2026</h1><p>Obrigado por fazer parte desta história.</p><div class="bd-nominees">'+PARTICIPANTS.map(p=>avatar(p.id)).join('')+'</div><p>ATÉ A PRÓXIMA · MEGA FORMS</p></div>';else if(s.type==='normal'&&s.q.private)html='<div class="bd-empty">Categoria reservada — disponível apenas ao administrador.</div>';else if(s.type==='normal'||s.type==='tier'||s.q?.mode==='investment')html='';else if(s.type==='special')html=special(r,s.q,step);else if(s.type==='award')html=award(s.a,step);else html=card(s.c,step);
 const markup='<div class="bd-stage act-'+s.type+'"><div class="bd-glow"></div><header><span>THE BIG DAY / 2026</span><span>'+ (demo?'SIMULAÇÃO · ':'')+String(index+1).padStart(2,'0')+' / '+slides.length+'</span></header><main class="bd-slide">'+(['intro','end'].includes(s.type)?'':'<div class="bd-kicker">'+({normal:'CATEGORIA',tier:'TIER LIST',special:'ESPECIAL',award:'SECRET AWARDS',card:'FICHA INDIVIDUAL'})[s.type]+'</div><h1>'+E(s.title)+'</h1>')+'<div class="bd-content">'+html+'</div></main><footer><div class="bd-progress"><i style="width:'+100*(index+(step/(s.max+1)))/slides.length+'%"></i></div><div class="bd-controls"><button data-c="back">←</button><button data-c="next">Revelar →</button><button data-c="all">Tudo</button><button data-c="prevcat">Categoria −</button><button data-c="nextcat">Categoria +</button><button data-c="nav">Navegar</button><button data-c="full">Tela cheia</button><button data-c="restart">Reiniciar</button><button data-c="exit">Sair</button></div></footer>'+(nav?'<div class="bd-nav"><label>Ir para categoria <select id="bd-jump">'+slides.map((s,i)=>'<option value="'+i+'" '+(i===index?'selected':'')+'>'+(i+1)+' · '+E(s.title)+'</option>').join('')+'</select></label></div>':'')+'</div>';

 const template=document.createElement('template');template.innerHTML=markup;const nextStage=template.content.firstElementChild;let delay=0;
 if(fresh){root.replaceChildren(nextStage);const host=root.querySelector('.bd-content');dynamic=initDynamic(host,s,r);if(dynamic)for(let i=1;i<=step;i++)dynamicStep(host,dynamic,i,false);if(['normal','tier','special'].includes(s.type)&&step===0)delay=titleEntrance(nextStage)}
 else {
  const stage=root.firstElementChild,host=stage.querySelector('.bd-content');const nextHost=nextStage.querySelector('.bd-content');
  if(dynamic){if(forward)delay=dynamicStep(host,dynamic,step,true);else if(step!==lastStep){host.replaceChildren();dynamic=initDynamic(host,s,r);for(let i=1;i<=step;i++)dynamicStep(host,dynamic,i,false)}}
  else reconcile(host,nextHost);
  reconcile(stage.querySelector('footer'),nextStage.querySelector('footer'));
  const oldNav=stage.querySelector('.bd-nav'),newNav=nextStage.querySelector('.bd-nav');if(oldNav&&newNav)reconcile(oldNav,newNav);else if(oldNav)oldNav.remove();else if(newNav)stage.append(newNav);
 }
 lastIndex=index;lastStep=step;clearTimeout(timer);locked=delay>0;if(locked)timer=setTimeout(()=>locked=false,delay);
 }

 function change(action){if(action==='exit'){cleanup();onExit();return}if(action==='full'){if(document.fullscreenElement)document.exitFullscreen?.();else root.requestFullscreen?.().catch(()=>{});return}if(locked)return;const s=slides[index];if(action==='next'){if(step<s.max)step++;else if(index<slides.length-1){index++;step=0}}if(action==='back'){if(step>0)step--;else if(index>0){index--;step=slides[index].max}}if(action==='all')step=s.max;if(action==='nextcat'){index=Math.min(index+1,slides.length-1);step=0}if(action==='prevcat'){index=Math.max(index-1,0);step=0}if(action==='restart'){index=0;step=0;lastIndex=-1}if(action==='nav')nav=!nav;render()}
 function click(e){const b=e.target.closest('[data-c]');if(b){change(b.dataset.c);return}if(!e.target.closest('select,.bd-nav,footer,[data-tip]'))change('next')}
 function keys(e){if(e.repeat||e.target.matches('input,select,textarea,button'))return;const action={' ':'next',ArrowRight:'next',ArrowLeft:'back',ArrowDown:'nextcat',ArrowUp:'prevcat',a:'all',f:'full',Escape:'exit'}[e.key];if(action){e.preventDefault();change(action)}}
 function jump(e){if(locked)return;if(e.target.id==='bd-jump'){index=+e.target.value;step=0;nav=false;render()}}
 function cleanup(){clearTimeout(timer);root.removeEventListener('pointerover',pieTip);root.removeEventListener('pointermove',pieTip);root.removeEventListener('pointerout',hideTip);root.removeEventListener('focusin',pieTip);root.removeEventListener('focusout',hideTip);root.removeEventListener('click',click);root.removeEventListener('change',jump);document.removeEventListener('keydown',keys);document.body.style.overflow=previousBodyOverflow;if(document.fullscreenElement===root)document.exitFullscreen?.()}
 function pieTip(e){const el=e.target.closest?.('[data-tip]');if(!el)return;const pie=el.closest('.bd-pie'),tip=pie.querySelector('.bd-pie-tip');tip.textContent=el.dataset.tip;tip.classList.add('active');if(e.type==='pointermove'){const rect=pie.getBoundingClientRect();tip.style.left=Math.min(Math.max(e.clientX-rect.left,12),rect.width-12)+'px';tip.style.top=Math.max(10,e.clientY-rect.top-16)+'px'}else if(e.type==='focusin'){tip.style.left='50%';tip.style.top='45%'}} function hideTip(e){const el=e.target.closest?.('[data-tip]');if(el&&!e.relatedTarget?.closest?.('[data-tip]'))el.closest('.bd-pie').querySelector('.bd-pie-tip').classList.remove('active')}
 root.addEventListener('pointerover',pieTip);root.addEventListener('pointermove',pieTip);root.addEventListener('pointerout',hideTip);root.addEventListener('focusin',pieTip);root.addEventListener('focusout',hideTip);root.addEventListener('click',click);root.addEventListener('change',jump);document.addEventListener('keydown',keys);render();return cleanup
 }
 return {start,avatar,E,table,pct,number,money};
})();
