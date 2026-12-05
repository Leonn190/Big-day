window.Awards=(function awardsModule(){
 const {qs,ids,mean,sum,rank,value,category,comparable}=Results;
 const originalDefinitions=[
 ['O Protagonista','✦','Mais vitórias competitivas.'],['O Figurante','◌','Menos aparições no Top 5 das perguntas normais.'],['O Vice Eterno','Ⅱ','Mais segundos lugares.'],['O Inimigo Público','⚑','Maior pontuação relativa em categorias negativas.'],['O Intocável','♛','Melhor desempenho relativo nas positivas.'],['O Dedicado','✎','Maior aproveitamento das oportunidades de resposta.'],['O NPC','◎','Mais alinhado à opinião coletiva dos demais.'],['O Estrategista','♜','Maior mudança nos resultados causada por seus poderes.'],['O Narcisista','♙','Votou em si mesmo usando o Ego.'],['O Do Contra','↯','Mais distante da opinião coletiva dos demais.'],['O Dicionário de Ofensas','▤','Maior variedade de xingamentos recebidos.'],['O Hater','⚡','Maior concentração de avaliações negativas em uma pessoa.'],['O Advogado do Diabo','⚖','Mais apoio positivo a quem teve pouco apoio dos outros.'],['O Polêmico','◐','Maior divergência nas avaliações recebidas.'],['Almas Gêmeas','♡','Maior semelhança de respostas.'],['Água e Óleo','≈','Menor semelhança de respostas.'],['Melhores Amigos','∞','Maior favorecimento positivo recíproco.'],['Inimigos Mortais','⚔','Maior avaliação negativa recíproca.'],['Os Rivais','♞','Mais disputas próximas pelas primeiras posições.'],['Amor Não Correspondido','💔','Maior diferença de favorecimento positivo entre duas pessoas, com apoio relevante de um dos lados.'],['A Panelinha','♟','Trio com maior favorecimento positivo entre seus membros.'],['Guerra Civil','⚔','Trio com maior concentração de avaliações negativas entre seus membros.']];

 // Pesos assinados: positivo favorece pontuação alta; negativo favorece pontuação baixa.
 const legendaryDefinitions=[
  ["O Farmador de Aura","✨","Presença, estilo e respeito em uma só pessoa.",[["t-04","Aparência",1],["t-05","Cabelo",1],["n-p11","Mais estiloso",1],["n-p21","Mais respeitado",1],["n-n05","Mais perde aura",-1.5],["label:Feio","Feio",-0.5]]],
  ["O Boss Final","👑","Preparado para qualquer desafio.",[["t-09","Força física",1],["t-06","Habilidade nos jogos",1],["n-p12","Melhor nos esportes",1],["n-p13","Companhia para uma briga",1],["t-11","Apocalipse zumbi",1]]],
  ["O Porto Seguro","🛡️","A pessoa com quem se pode contar.",[["t-02","Confiança",1.5],["n-p02","Procuraria se expulso de casa",1],["n-p06","Sacrifício por outro integrante",1],["n-p05","Contaria um grande segredo",1],["n-n11","Mais mentiroso",-1],["label:Inconfiável","Inconfiável",-0.5]]],
  ["A Alma da Call","❤️","O coração da amizade e da união do grupo.",[["n-p03","União do grupo",1.5],["n-p01","Aproximação em 2026",1],["t-12","Amizade em 2030",1],["t-03","Qualidade do humor",1],["n-u01","Conversas ao longo da vida",1]]],
  ["O Cérebro da Call","🧠","Inteligência, criatividade e raciocínio.",[["t-01","Inteligência",2],["n-p18","Mais criativo",1],["n-p16","Melhor lábia",1],["n-p17","Defender um ponto de vista",1],["n-n14","Cair em golpe",-1],["label:Burro","Burro",-0.25],["label:Tapado","Tapado",-0.25]]],
  ["O Magnata","💰","A aposta do grupo para o futuro.",[["investment","Investimento recebido",2],["n-p19","Abrir uma empresa",1.5],["n-p09","Melhor presidente",1],["n-p04","Trocar de vida",1],["n-p07","Evolução em 2026",1]]],
  ["O Homem de Família","🏡","Quem todo mundo gostaria de ter na família.",[["family:Pai","Escolhido como pai",1.5],["family:Irmão","Escolhido como irmão",1],["family:Filho","Escolhido como filho",1],["t-10","Dividir uma casa",1],["n-p08","Mais romântico",1],["family:Tio problemático","Tio problemático",-0.5]]],
  ["O Geneticamente Privilegiado","🧬","Os atributos do personagem vieram no máximo.",[["t-04","Aparência",1.5],["t-05","Cabelo",1],["t-09","Força física",1],["t-01","Inteligência",1],["n-n15","Mais calvo",-0.5],["n-p20","Mais sortudo",1],["label:Feio","Feio",-0.5],["label:Pau pequeno","Pau pequeno",-0.25],["n-n06","Menor rola",-0.25]]],
  ["O Monge","☯️","A paz interior acima de qualquer conflito.",[["n-p22","Mais calmo",2],["t-08","Humildade",1.5],["n-n25","Perde a paciência",-1],["n-n17","Mais vingativo",-1],["n-n03","Insuportável quando bebe",-0.5]]],
  ["O Ministro da Resenha","🎙️","A garantia de entretenimento da call.",[["t-03","Qualidade do humor",2],["label:Inimigo do humor","Inimigo do humor",-1.5],["n-p14","Viagem internacional",1],["t-13","Gosto musical",0.5],["n-u03","Mais tímido",-1],["n-u02","Quem mais bebe",0.5],["n-p15","Instrumentos musicais",0.5]]],
  ["O Judas","🐍","A lealdade mais questionada pelo grupo.",[["t-02","Confiança",-1.5],["n-n11","Mais mentiroso",1],["n-n12","Mais hipócrita",1],["n-n08","Mais talarico",1],["n-n10","Mais caloteiro",1],["label:Vacilão","Vacilão",0.5],["label:Inconfiável","Inconfiável",0.5]]],
  ["O Gado Supremo","🐂","Quando o assunto é mulher, perde o rumo.",[["n-n19","Maior gado",1.5],["n-n20","Muda perto de mulheres",1.5],["n-n13","Pior gosto para mulheres",1],["n-p08","Mais romântico",0.5],["label:Gado","Gado",1],["label:Inimigo das mulheres","Inimigo das mulheres",0.5]]],
  ["O Inquilino do Inferno","☣️","Dividir uma casa seria uma aventura e tanto.",[["t-10","Dividir uma casa",-2],["n-n18","Higiene questionável",1.5],["n-n07","Mais causa nojo",1],["t-13","Gosto musical",-0.5],["n-p14","Viagem internacional",-1],["n-u02","Quem mais bebe",0.25],["n-n04","Chances de ser preso",0.25]]],
  ["O Fantasma","👻","A presença cada vez mais rara na história da call.",[["n-n01","Afastamento em 2026",1.5],["n-p01","Aproximação em 2026",-1],["t-12","Amizade em 2030",-1.5],["n-u01","Conversas ao longo da vida",-1],["n-u03","Mais tímido",0.5]]],
  ["O Imperador do Ego","🪞","O personagem principal do próprio universo.",[["t-08","Humildade",-2],["n-n12","Mais hipócrita",1],["n-n17","Mais vingativo",1],["n-n25","Perde a paciência",1],["n-p21","Mais respeitado",-1]]],
  ["O Homem Resenha 0","🪦","Capaz de transformar uma resenha em velório.",[["t-03","Qualidade do humor",-2],["label:Inimigo do humor","Inimigo do humor",1.5],["n-n03","Insuportável quando bebe",1],["n-p14","Viagem internacional",-1],["n-u03","Mais tímido",0.5]]],
  ["O Perdedor de Aura","📉","Protagonista das maiores perdas de moral.",[["n-n05","Mais perde aura",2],["n-n02","Mais bosta",1],["n-n09","Chances de broxar",1],["n-n14","Cair em golpe",1],["n-p11","Mais estiloso",-1],["label:Tapado","Tapado",0.25],["label:Vacilão","Vacilão",0.25],["label:Pau pequeno","Pau pequeno",0.25],["n-n06","Menor rola",0.25],["n-n22","Maior número de punhetas",0.25]]],
  ["O Bot Humano","🤖","Até o modo tutorial apresenta dificuldades.",[["t-06","Habilidade nos jogos",-2],["n-p12","Melhor nos esportes",-1],["t-09","Força física",-1],["t-11","Apocalipse zumbi",-1],["label:Ruim nos jogos","Ruim nos jogos",1]]],
  ["O Herdeiro do Sofá","🛋️","Todo o tempo do mundo, sem pressa de usá-lo.",[["n-n23","Mais tempo livre",2],["n-p07","Evolução em 2026",-1],["investment","Investimento recebido",-1],["n-p19","Abrir uma empresa",-1],["n-n24","Menos gostaria de trocar de vida",1]]],
  ["A Anta","🫏","O raciocínio no modo economia de energia.",[["t-01","Inteligência",-2],["n-n14","Cair em golpe",1.5],["label:Burro","Burro",1.5],["label:Tapado","Tapado",1],["n-p17","Defender um ponto de vista",-0.5]]]
 ];
 function legendaryAwards(r,people,offset){
  const cache=new Map();
  function metric(key){
   if(cache.has(key))return cache.get(key);
   let raw;
   if(key==='investment'){
    const values=r.specials['s-investment']?.Investimentos;
    raw=people.map(id=>values?values[id]||0:null);
   }else if(key.startsWith('label:')){
    const groups=r.specials['s-labels'],label=key.slice(6);
    raw=people.map(id=>groups&&r.forms.some(s=>Results.active(s.answers['s-labels']))?groups[label]?.[id]||0:null);
   }else if(key.startsWith('family:')){
    const groups=r.specials['s-family'],role=key.slice(7);
    raw=people.map(id=>groups&&Object.keys(groups).length?sum(Object.entries(groups).filter(([name])=>name===role||name.startsWith(role+' ')).map(([,row])=>row[id]||0)):null);
   }else{
    const normalRows=r.normals[key],tierRows=r.tiers[key],rows=normalRows||tierRows||[];
    raw=people.map(id=>{const row=rows.find(x=>x.id===id);return normalRows?(row?.opportunities?row.score:null):(row?.count?row.average:null)});
   }
   const valid=raw.filter(Number.isFinite),lo=valid.length?Math.min(...valid):0,hi=valid.length?Math.max(...valid):0;
   const values=Object.fromEntries(people.map((id,i)=>[id,!Number.isFinite(raw[i])?null:hi===lo?.5:(raw[i]-lo)/(hi-lo)]));
   const result={values,available:valid.length>0};cache.set(key,result);return result;
  }
  return legendaryDefinitions.map(([title,icon,description,items],i)=>{
   const criteria=items.map(([key,label,signed])=>({key,label,weight:Math.abs(signed),direction:signed>0?'up':'down'}));
   const total=sum(criteria.map(c=>c.weight));
   // Critérios sem dados ou sem variação são neutros; não premiam ausência de avaliação.
   const candidates=r.forms.length<3||!criteria.some(c=>metric(c.key).available)?[]:rank(people.filter(id=>criteria.some(c=>metric(c.key).values[id]!==null)).map(id=>{
    const score=sum(criteria.map(c=>{const v=metric(c.key).values[id]??.5;return c.weight*(c.direction==='up'?v:1-v)}))/total;
    return {id,score};
   }));
   return {title,icon,description,index:offset+i,legendary:true,tone:i<10?'positive':'negative',criteria,totalWeight:total,candidates,winners:candidates.filter(x=>x.position===1),nominees:candidates.filter(x=>x.position<=3),pair:false,groupSize:1};
  });
 }
 const competitive=q=>q.type==='normal'||q.type==='tier';
 function compute(r){
 const forms=r.forms,people=ids(),questions=qs().filter(q=>competitive(q)&&(!r.publicView||!q.private)),fmap=Object.fromEntries(forms.map(s=>[s.identity,s])),rows=q=>r.normals[q.id]||r.tiers[q.id]||[],find=(q,id)=>rows(q).find(x=>x.id===id),valid=(q,s)=>s&&comparable(q,s.answers[q.id]),MIN=3;
 const pairs=[],trios=[],direct={};for(const a of people){direct[a]={};for(const b of people){if(a===b)continue;const s=fmap[a],pos=[],neg=[],rawPos=[],rawNeg=[];for(const q of questions){if(!valid(q,s))continue;const v=value(q,s,b);if(v===null)continue;const answer=s.answers[q.id],raw=q.type==='normal'?(Rules.points(answer.power)[(answer.rank||[]).indexOf(b)]||0):Rules.tierPoints(answer.power)[answer.tiers[b]];if(category(q)==='positive'){pos.push(q.type==='tier'?(v+1)/2:v);rawPos.push(raw)}if(category(q)==='negative'){neg.push(v);rawNeg.push(raw)}}direct[a][b]={pos:pos.length>=MIN?mean(pos):null,neg:neg.length>=MIN?mean(neg):null,pn:pos.length,nn:neg.length,rawPos:rawPos.length>=MIN?sum(rawPos):null,rawNeg:rawNeg.length>=MIN?sum(rawNeg):null}}}
 for(let i=0;i<people.length;i++)for(let j=i+1;j<people.length;j++){const a=people[i],b=people[j],s=fmap[a],t=fmap[b],sim=[];let rivals=0,contests=0;for(const q of questions){if(valid(q,s)&&valid(q,t)){const vals=people.filter(id=>id!==a&&id!==b).map(id=>[value(q,s,id),value(q,t,id)]).filter(x=>x.every(v=>v!==null));if(vals.length>=3){if(q.type==='tier')sim.push(1-mean(vals.map(([x,y])=>Math.abs(x-y)/2)));else{const union=sum(vals.map(([x,y])=>Math.max(x,y)));if(union>0)sim.push(sum(vals.map(([x,y])=>Math.min(x,y)))/union)}}}if(q.type==='normal'){const x=find(q,a),y=find(q,b);if(x?.eligible&&y?.eligible&&x.position<=3&&y.position<=3){contests++;rivals+=1-Math.abs(x.score-y.score)/Math.max(x.score,y.score,1)}}}const both=(key)=>direct[a][b][key]===null||direct[b][a][key]===null?null:Math.min(direct[a][b][key],direct[b][a][key]);pairs.push({id:a+'|'+b,people:[a,b],similarity:sim.length>=MIN?mean(sim):null,n:sim.length,friend:both('pos'),enemy:both('neg'),rivals:contests?rivals:null,unrequited:direct[a][b].pos!==null&&direct[b][a].pos!==null&&Math.max(direct[a][b].pos,direct[b][a].pos)>=.30?Math.abs(direct[a][b].pos-direct[b][a].pos):null})}
 for(let i=0;i<people.length;i++)for(let j=i+1;j<people.length;j++)for(let k=j+1;k<people.length;k++){
 const members=[people[i],people[j],people[k]],links=members.flatMap(a=>members.filter(b=>a!==b).map(b=>direct[a][b]));
 const score=key=>links.every(x=>x[key]!==null)?mean(links.map(x=>x[key])):null;
 trios.push({id:members.join('|'),people:members,clique:score('pos'),civilWar:score('neg')});
 }
 const cards={},individual={};for(const id of people){
 const s=fmap[id],stat={};for(const c of ['all','positive','negative']){const x=questions.filter(q=>(c==='all'||category(q)===c)&&find(q,id)?.eligible).map(q=>find(q,id).position);stat[c]=[x.filter(p=>p===1).length,x.filter(p=>p<=3).length,x.filter(p=>p<=5).length]}
 const participation={};for(const c of ['all','positive','negative']){const available=questions.filter(q=>q.type==='normal'&&(c==='all'||category(q)===c)&&rows(q).some(x=>x.eligible));participation[c]=available.length?sum(available.map(q=>find(q,id)?.score||0)):null}
 const scores=c=>questions.filter(q=>category(q)===c&&find(q,id)?.eligible).map(q=>{const v=find(q,id).normalized;return q.type==='tier'?(v+1)/2:v});
 const normal=questions.filter(q=>q.type==='normal'),received=normal.map(q=>find(q,id)),align=[],disagree=[],dev=[];let capacity=0,used=0,ego=0,impact=0,opportunities=0;
 for(const q of questions){
 const eligible=people.map(p=>forms.filter(f=>valid(q,f)).map(f=>value(q,f,p)).filter(v=>v!==null));const ownIndex=people.indexOf(id),vals=eligible[ownIndex];if(vals.length>=MIN)disagree.push(mean(vals.map(v=>(v-mean(vals))**2))/(q.type==='tier'?1:.25));
 if(!valid(q,s))continue;const a=s.answers[q.id];const available=Rules.people(s,a.power).map(p=>p.id);capacity+=q.type==='normal'?Rules.points(a.power).length:available.length;used+=q.type==='normal'?a.rank.length:Object.values(a.tiers).filter(t=>t!=='X').length;
 if(a.power==='ego'&&(q.type==='normal'?(a.rank||[]).includes(id):Boolean(a.tiers?.[id]&&a.tiers[id]!=='X')))ego++;
 if(a.power&&a.power!=='ego'&&a.power!=='pass'||a.power==='ego'){const baseAnswer=q.type==='normal'?{rank:(a.rank||[]).filter(x=>x!==id).slice(0,4)}:{tiers:Object.fromEntries(Object.entries(a.tiers||{}).filter(([x])=>x!==id).map(([x,t])=>[x,t==='S+'?'S':t==='F'?'D':t]))};const f= forms.filter(x=>valid(q,x)).map(x=>x.identity===id?{...x,answers:{...x.answers,[q.id]:baseAnswer}}:x);const base=q.type==='normal'?Results.normal(q,f):Results.tier(q,f);impact+=mean(rows(q).map(x=>Math.abs(x.position-(base.find(y=>y.id===x.id)?.position||x.position))))+(Results.winners(rows(q)).join()===Results.winners(base).join()?0:1);opportunities++}
 const diffs=[];for(const p of available.filter(x=>x!==id)){const v=value(q,s,p),others=forms.filter(f=>f.identity!==id&&valid(q,f)).map(f=>value(q,f,p)).filter(v=>v!==null);if(v===null||others.length<MIN)continue;const avg=mean(others);diffs.push(Math.abs(v-avg)/(q.type==='tier'?2:1));if(category(q)==='positive'){const own=q.type==='tier'?(v+1)/2:v,collective=q.type==='tier'?(avg+1)/2:avg;dev.push(own*Math.max(0,own-collective)*(1-collective))}}if(diffs.length>=3)align.push(1-mean(diffs));
 }
 if(s)for(const q of qs().filter(q=>q.mode==='labels')){const a=s.answers[q.id];if(!comparable(q,a))continue;capacity+=Special.roles.labels.length*(people.length-1);used+=sum(Object.values(a.labels||{}).map(row=>Object.values(row).filter(n=>n>0).length))}
 const labels=r.specials['s-labels']||{},variety=Object.values(labels).filter(row=>row[id]>0).length,negatives=Object.values(direct[id]).map(x=>x.neg).filter(x=>x!==null),negTotal=sum(negatives);
 const pScores=scores('positive'),nScores=scores('negative');
 individual[id]=[stat.all[0],received.filter(x=>x?.eligible&&x.position<=5).length,questions.filter(q=>find(q,id)?.eligible&&find(q,id).position===2).length,nScores.length>=MIN?mean(nScores):null,pScores.length>=MIN?mean(pScores):null,capacity?used/capacity:null,align.length>=MIN?mean(align):null,opportunities?impact:null,s&&ego>0?ego:null,align.length>=MIN?1-mean(align):null,variety||null,negTotal>0?Math.max(...negatives)/negTotal:null,dev.length>=MIN?mean(dev):null,disagree.length>=MIN?mean(disagree):null];
 const most=questions.map(q=>({q,row:find(q,id)})).filter(x=>x.row?.eligible).sort((a,b)=>b.row.score-a.row.score||a.row.position-b.row.position||a.q.id.localeCompare(b.q.id)).slice(0,5);
 const related=pairs.filter(p=>p.people.includes(id)&&p.similarity!==null).map(p=>({id:p.people.find(x=>x!==id),score:p.similarity}));const choices=(dir,key)=>people.filter(p=>p!==id).map(p=>({id:p,score:dir==='out'?direct[id][p][key]:direct[p][id][key]})).filter(x=>x.score!==null);
 const extreme=(xs,low=false)=>{if(!xs.length)return [];const best=low?Math.min(...xs.map(x=>x.score)):Math.max(...xs.map(x=>x.score));return xs.filter(x=>Math.abs(x.score-best)<1e-9)};
 const rivals=pairs.filter(p=>p.people.includes(id)&&p.rivals!==null&&p.rivals>0).map(p=>({id:p.people.find(x=>x!==id),score:p.rivals}));
 const ignored=people.filter(p=>p!==id).map(p=>{const vals=questions.filter(q=>q.type==='normal'&&valid(q,s)).map(q=>value(q,s,p)).filter(v=>v!==null);return {id:p,score:vals.length>=MIN?vals.filter(v=>v>0).length/vals.length:null}}).filter(x=>x.score!==null);
 cards[id]={id,stat,participation,most,titles:[],relationships:[extreme(related),extreme(related,true),extreme(choices('out','rawPos')),extreme(choices('in','rawPos')),extreme(choices('in','rawNeg').filter(x=>x.score>0)),extreme(choices('out','rawPos'),true),extreme(rivals),extreme(ignored,true)]};
 }
 const pairKeys=['similarity','similarity','friend','enemy','rivals','unrequited'],trioKeys=['clique','civilWar'];
 const awards=originalDefinitions.map(([title,icon,description],i)=>({title,icon,description,i})).filter(x=>x.i!==10&&x.i!==18).map(({title,icon,description,i})=>{
 const groupSize=i<14?1:i<20?2:3;
 let candidates=groupSize===1?people.filter(id=>forms.length>=MIN&&(i===1?questions.some(q=>q.type==='normal'&&rows(q).some(x=>x.eligible)):i===0||i===2?questions.some(q=>find(q,id)?.eligible):true)).map(id=>({id,score:individual[id][i]})):groupSize===2?pairs.map(p=>({id:p.id,score:p[pairKeys[i-14]]})):trios.map(t=>({id:t.id,score:t[trioKeys[i-20]]}));
 candidates=candidates.filter(x=>x.score!==null&&Number.isFinite(x.score)&&(![0,2,7,8,10,11,12,16,17,18,19,20,21].includes(i)||x.score>0));
 const low=i===1||i===15;
 candidates=rank(candidates,(a,b)=>low?a.score-b.score:b.score-a.score);
 const winners=candidates.filter(x=>x.position===1);
 const award={title,icon,description,index:i,candidates,winners,nominees:candidates.filter(x=>x.position<=3),pair:groupSize===2,groupSize};
 for(const w of winners){const members=w.id.split('|');for(const id of members){const partners=members.filter(x=>x!==id);cards[id].titles.push({...award,partners,partner:partners.length===1?partners[0]:undefined})}}
 return award;
 });
 for(const award of legendaryAwards(r,people,originalDefinitions.length)){awards.push(award);for(const w of award.winners)cards[w.id].titles.push({...award,partners:[]});}
 return {awards,cards,pairs,trios,direct}
 }
 return {compute,definitions:originalDefinitions.filter((_,i)=>i!==10&&i!==18),legendaryDefinitions};
})();
