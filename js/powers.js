window.Rules = (() => {
 const powers={pass:{name:'Passar',icon:'↠',count:7,desc:'Pula a pergunta.'},expand:{name:'Expansão',icon:'⤢',count:3,desc:'Aumenta as posições disponíveis.'},boost:{name:'Potencializar',icon:'⇧',count:3,desc:'Faz seus votos valerem mais.'},convict:{name:'Convicto',icon:'◎',count:2,desc:'Faz o primeiro lugar valer bem mais.'},ego:{name:'Ego',icon:'♛',count:1,desc:'Permite votar em si mesmo, com penalidade.'}};
 const ranks={base:[10,7,5,4],expand:[10,7,5,4,3,2,1],boost:[12,9,6,5],convict:[14,7,5,4]};
 const tiers={base:{S:7,A:3,B:0,C:-3,D:-7},boost:{S:9,A:4,B:0,C:-4,D:-9},expand:{'S+':10,S:7,A:3,B:0,C:-3,D:-7,F:-10}};
 const qs=()=>QUESTIONS.filter(q=>q.enabled!==false);
 const people=(s,p)=>PARTICIPANTS.filter(x=>x.id!==s.identity||p==='ego');
 const left=(s,k)=>powers[k].count-qs().filter(q=>s.answers[q.id]?.power===k).length;
 const points=p=>ranks[p]||ranks.base;
 const tierPoints=p=>tiers[p]||tiers.base;
 const description=(q,k)=>k==='expand'&&q.type==='tier'?'Adiciona novos níveis à tier list.':powers[k]?.desc||'';
 const rankVote=(power,position,self=false)=>position<0?0:power==='ego'&&self?-1:points(power)[position]||0;
 const tierVote=(power,tier,self=false)=>!tier||tier==='X'?null:power==='ego'&&self?-1:tierPoints(power)[tier];
 const compatible=(q,k)=>q.type!=='special'&&(k!=='convict'||q.type==='normal');
 function valid(q,a,s){if(!a)return false;if(q.type==='special')return Special.valid(q,a,s);if(a.power==='pass'||a.abstain&&q.private)return true;const ids=people(s,a.power).map(p=>p.id);if(q.type==='normal'){const r=a.rank||[];return r.length>0&&r.length<=points(a.power).length&&new Set(r).size===r.length&&r.every(id=>ids.includes(id));}const t=a.tiers||{};return Object.keys(t).length===ids.length&&ids.every(id=>Object.hasOwn(t,id)&&(t[id]==='X'||Object.hasOwn(tierPoints(a.power),t[id])))&&['S+','F'].every(k=>Object.values(t).filter(v=>v===k).length<=1);}
 return {powers,qs,people,left,points,tierPoints,description,rankVote,tierVote,compatible,valid};
})();
