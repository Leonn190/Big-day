window.Special=(()=>{
 const roles={
  family:['Pai 1','Pai 2','Irmão 1','Irmão 2','Filho 1','Filho 2','Tio problemático'],
  government:['Vice-presidente','Ministro da Economia','Ministro da Justiça','Ministro da Saúde','Ministro da Educação','Ministro da Defesa','Ministro da Ciência e Tecnologia'],
  company:['CEO','Diretor financeiro','Diretor criativo','Diretor de RH','Advogado da empresa','Estagiário'],
  labels:['Gado','Vacilão','Inimigo das mulheres','Inimigo do humor','Burro','Feio','Ruim nos jogos','Pau pequeno','Tapado','Inconfiável']
 };
 const familyGroup=role=>role.replace(/ [12]$/,'');
 function familyPlacementValid(placements){const counts=new Map(),groups=new Map();for(const [role,id] of Object.entries(placements||{})){if(!id)continue;if(!roles.family.includes(role))return false;const group=familyGroup(role);const n=(counts.get(id)||0)+1;counts.set(id,n);if(n>2)return false;const used=groups.get(id)||new Set();if(used.has(group))return false;used.add(group);groups.set(id,used)}return true}
 const traits=['Inteligência','Beleza','Cabelo','Humor','Personalidade','Estilo','Criatividade','Lábia','Força física','Gosto musical'];
 const shuffle=arr=>{arr=[...arr];for(let i=arr.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];}return arr};
 const ids=s=>Rules.people(s).map(p=>p.id);
 const reviewQuestions=()=>Rules.qs().filter(q=>['normal','tier'].includes(q.type)&&!q.private);
 const emptyReview=()=>Array.from({length:2},()=>({question:'',person:''}));
 function drawPerfect(a,s){if(a.current||a.choices.length>=10)return;let pool=ids(s).filter(id=>!a.cycle.includes(id));if(!pool.length){a.cycle=[];pool=ids(s)}a.current=shuffle(pool)[0];if(a.current)a.cycle.push(a.current)}
 function normalizeFamily(a){if(!a?.roles)return;for(const [old,key] of Object.entries({'Pai/Mãe 1':'Pai 1','Pai/Mãe 2':'Pai 2','Pai':'Pai 1','Mãe':'Pai 2','Tio fracassado':'Tio problemático'})){if(Object.hasOwn(a.roles,old)){if(!a.roles[key])a.roles[key]=a.roles[old];delete a.roles[old]}}}
 function init(q,a,s){if(q.mode==='family')normalizeFamily(a);
  if(q.mode==='perfect'){a.choices??=[];a.cycle??=[];drawPerfect(a,s)}
  if(q.mode==='predictions'&&!a.cards){a.cards=shuffle(Rules.qs().filter(q=>q.type==='normal').map(q=>q.id)).slice(0,12).map(id=>({id,person:''}));a.seen=a.cards.map(c=>c.id);a.rerolls=5}
  if(q.mode==='investment')a.money??={};
  if(['family','government','company'].includes(q.mode))a.roles??={};
  if(q.mode==='labels')a.labels??={};
  if(q.mode==='deepReview'){a.requests??=emptyReview();for(const r of a.requests){if(r.question&&!reviewQuestions().some(q=>q.id===r.question))r.question='';}}
 }
 function reroll(a){if(a.rerolls<=0||a.cards.every(c=>c.person))return false;const fixed=a.cards.filter(c=>c.person).map(c=>c.id),old=a.cards.filter(c=>!c.person).map(c=>c.id),all=Rules.qs().filter(q=>q.type==='normal').map(q=>q.id),available=all.filter(id=>!fixed.includes(id));let pool=[...shuffle(available.filter(id=>!a.seen.includes(id))),...shuffle(available.filter(id=>a.seen.includes(id)&&!old.includes(id))),...shuffle(available.filter(id=>old.includes(id)))];a.cards=a.cards.map(c=>c.person?c:{id:pool.shift(),person:''});a.seen=[...new Set([...a.seen,...a.cards.map(c=>c.id)])];a.rerolls--;return true}
 function valid(q,a,s,allowRetired=false){if(q.mode==='family')normalizeFamily(a);
  const eligible=ids(s);
  if(q.mode==='deepReview')return Array.isArray(a.requests)&&a.requests.length===2&&a.requests.every(x=>x&&reviewQuestions().some(q=>q.id===x.question)&&eligible.includes(x.person))&&new Set(a.requests.map(x=>x.question)).size===2;
  if(q.mode==='investment')return Object.entries(a.money||{}).every(([id,n])=>eligible.includes(id)&&Number.isInteger(n)&&n>=0)&&Object.values(a.money||{}).reduce((x,y)=>x+y,0)===100;
  if(q.mode==='perfect')return a.choices?.length===10&&new Set(a.choices.map(x=>x.trait)).size===10&&a.choices.every(x=>traits.includes(x.trait)&&eligible.includes(x.person));
  if(q.mode==='predictions')return a.cards?.length===12&&new Set(a.cards.map(c=>c.id)).size===12&&a.cards.every(c=>(Rules.qs().some(q=>q.id===c.id&&q.type==='normal')||allowRetired&&c.id==='n-p10')&&PARTICIPANTS.some(p=>p.id===c.person));
  if(q.mode==='labels'){
   const labels=a.labels||{};
   let has=false;
   for(const label of roles.labels){
    const row=labels[label]||{};
    for(const [id,n] of Object.entries(row)){
      if(!eligible.includes(id)||![0,1,2].includes(n)) return false;
      if(n>0) has=true;
    }
   }
   return has;
  }
  const entries=Object.entries(a.roles||{}).filter(([,id])=>id),vals=entries.map(([,id])=>id);
  if(!entries.every(([role,id])=>roles[q.mode].includes(role)&&eligible.includes(id)))return false;
  return vals.length===roles[q.mode].length&&(q.mode==='family'?familyPlacementValid(a.roles):new Set(vals).size===vals.length);
 }
 return {roles,traits,familyGroup,familyPlacementValid,shuffle,init,drawPerfect,reroll,valid,normalizeFamily,reviewQuestions,emptyReview};
})();
