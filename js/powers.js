window.Rules = (() => {
 const powers={pass:{name:'Passar',icon:'↠',count:5,desc:'Pula a pergunta sem pontuar.'},expand:{name:'Expansão',icon:'⤢',count:4,desc:'7 posições ou tiers S+ (+10) e F (−10).'},boost:{name:'Potencializar',icon:'ϟ',count:3,desc:'Reforça os votos: 12, 9, 6 e 5 pontos ou tiers ±9 e ±4.'},convict:{name:'Convicto',icon:'◎',count:2,desc:'Primeiro lugar vale 14 pontos.'},ego:{name:'Ego',icon:'♛',count:1,desc:'Permite votar em si mesmo.'}};
 const ranks={base:[10,7,5,4],expand:[10,7,5,4,3,2,1],boost:[12,9,6,5],convict:[14,7,5,4]};
 const tiers={base:{S:7,A:3,B:0,C:-3,D:-7},boost:{S:9,A:4,B:0,C:-4,D:-9},expand:{'S+':10,S:7,A:3,B:0,C:-3,D:-7,F:-10}};
 const qs=()=>QUESTIONS.filter(q=>q.enabled!==false);
 const people=(s,p)=>PARTICIPANTS.filter(x=>x.id!==s.identity||p==='ego');
 const left=(s,k)=>powers[k].count-Object.values(s.answers).filter(a=>a.power===k).length;
 const points=p=>ranks[p]||ranks.base;
 const tierPoints=p=>tiers[p]||tiers.base;
 const compatible=(q,k)=>q.type!=='special'&&(k!=='convict'||q.type==='normal');
 function valid(q,a,s){if(!a)return false;if(q.type==='special')return Special.valid(q,a,s);if(a.power==='pass'||a.abstain&&q.private)return true;const ids=people(s,a.power).map(p=>p.id);if(q.type==='normal'){const r=a.rank||[];return r.length>0&&r.length<=points(a.power).length&&new Set(r).size===r.length&&r.every(id=>ids.includes(id));}const t=a.tiers||{};return Object.keys(t).length===ids.length&&ids.every(id=>Object.hasOwn(t,id)&&(t[id]==='X'||Object.hasOwn(tierPoints(a.power),t[id])))&&['S+','F'].every(k=>Object.values(t).filter(v=>v===k).length<=1);}
 return {powers,qs,people,left,points,tierPoints,compatible,valid};
})();
