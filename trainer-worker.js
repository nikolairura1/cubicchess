const I=(x,y,z)=>x+8*y+64*z,C=i=>[i%8,(i>>3)%8,i>>6], inside=a=>a.every(v=>v>=0&&v<8), add=(a,d,k=1)=>a.map((v,j)=>v+d[j]*k),side=p=>!p?0:p===p.toUpperCase()?1:-1,sq=i=>{let [x,y,z]=C(i);return 'abcdefgh'[x]+(y+1)+'·'+(z+1)}, glyph={P:'♙',R:'♖',N:'♘',B:'♗',Q:'♕',K:'♔',p:'♟︎',r:'♜',n:'♞',b:'♝',q:'♛',k:'♚'},names={P:'Pawn',R:'Rook',N:'Knight',B:'Bishop',Q:'Queen',K:'King'};
const V=[],N=[];for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)if(x||y||z)V.push([x,y,z]);for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++)for(let z=-2;z<=2;z++)if([Math.abs(x),Math.abs(y),Math.abs(z)].sort().join()==='0,1,2')N.push([x,y,z]);const D={R:V.filter(v=>v.filter(Boolean).length===1),B:V.filter(v=>v.filter(Boolean).length>=2),Q:V,K:V,N},forward=c=>[[0,c,0],[0,0,c],[0,c,c]],attacks=c=>forward(c).flatMap(d=>[-1,1].map(x=>[x,d[1],d[2]])),home=c=>c===1?0:7,rights={0:2,7:1,504:8,511:4};
function start(){let b=Array(512).fill(''),fresh=Array(512).fill(false);for(const c of [1,-1])for(let x=0;x<8;x++){let h=home(c),p='RNBQKBNR'[x];b[I(x,h,h)]=c===1?p:p.toLowerCase();for(const [y,z] of [[h+c,h],[h,h+c],[h+c,h+c]]){let i=I(x,y,z);b[i]=c===1?'P':'p';fresh[i]=true}}return {b,fresh,t:1,r:15,ep:null,half:0,last:null,label:''}}
function attacked(s,t,c){let a=C(t);for(let f=0;f<512;f++){let p=s.b[f];if(side(p)!==c)continue;let k=p.toUpperCase(),o=C(f),d=a.map((v,j)=>v-o[j]);if(k==='P'||k==='N'){if((k==='P'?attacks(c):N).some(v=>v.every((x,j)=>x===d[j])))return true;continue}let n=Math.max(...d.map(Math.abs)),axes=d.filter(Boolean).length;if(!n||k==='K'&&n!==1||k==='R'&&axes!==1||k==='B'&&axes<2||!d.every(x=>!x||Math.abs(x)===n))continue;let step=d.map(Math.sign),clear=true;for(let j=1;j<n;j++)if(s.b[I(...add(o,step,j))]){clear=false;break}if(clear)return true}return false}
const check=(s,c=s.t)=>attacked(s,s.b.indexOf(c===1?'K':'k'),-c);
function pseudo(s,only=-1){let out=[];for(let f=0;f<512;f++){if(only>=0&&f!==only)continue;let p=s.b[f],c=side(p);if(c!==s.t)continue;let a=C(f),k=p.toUpperCase();function emit(t,flag='',extra=null){if(s.b[t]?.toUpperCase()==='K')return;let [,y,z]=C(t),far=home(-c);for(const q of k==='P'&&y===far&&z===far?['Q','R','B','N']:[''])out.push({f,t,q,flag,extra})}if(k==='P'){for(const d of forward(c)){let q=add(a,d);if(!inside(q)||s.b[I(...q)])continue;emit(I(...q));let two=add(a,d,2);if(s.fresh[f]&&d[1]&& !d[2]&&a[1]===home(c)+c&&inside(two)&&!s.b[I(...two)])emit(I(...two),'double')}for(const d of attacks(c)){let q=add(a,d);if(!inside(q))continue;let t=I(...q);if(side(s.b[t])===-c)emit(t);else if(s.ep&&s.ep.t===t&&!s.b[t]&&s.b[s.ep.f]===(c===1?'p':'P')&&a[1]===C(s.ep.f)[1])emit(t,'ep',s.ep.f)}}else{for(const d of D[k])for(let j=1;j<=(k==='K'||k==='N'?1:7);j++){let q=add(a,d,j);if(!inside(q))break;let t=I(...q);if(side(s.b[t])===c)break;emit(t);if(s.b[t])break}if(k==='K'&&a[0]===4&&a[1]===home(c)&&a[2]===home(c)&&!check(s,c))for(const d of [-1,1]){let rx=d===1?7:0,r=I(rx,a[1],a[2]),bit=c===1?(d===1?1:2):(d===1?4:8);if(!(s.r&bit)||s.b[r]!== (c===1?'R':'r'))continue;let clear=true;for(let x=4+d;x!==rx;x+=d)if(s.b[I(x,a[1],a[2])])clear=false;let transit=I(4+d,a[1],a[2]),dest=I(4+2*d,a[1],a[2]),tmp={...s,b:s.b.slice()};tmp.b[f]='';tmp.b[transit]=p;if(clear&&!attacked(tmp,transit,-c))emit(dest,'castle',{rook:r,to:transit})}}}return out}
function apply(s,m){let b=s.b.slice(),fresh=s.fresh.slice(),p=b[m.f],cap=!!b[m.t]||m.flag==='ep';b[m.f]='';b[m.t]=m.q?(s.t===1?m.q:m.q.toLowerCase()):p;fresh[m.f]=fresh[m.t]=false;if(m.flag==='ep'){b[m.extra]='';fresh[m.extra]=false}if(m.flag==='castle'){b[m.extra.to]=b[m.extra.rook];b[m.extra.rook]=''}let r=s.r;if(p.toUpperCase()==='K')r&=s.t===1?~3:~12;r&=~(rights[m.f]||0);r&=~(rights[m.t]||0);return {b,fresh,t:-s.t,r,ep:m.flag==='double'?{t:(m.f+m.t)/2,f:m.t}:null,half:p.toUpperCase()==='P'||cap?0:s.half+1,last:m,label:p.toUpperCase()+sq(m.f)+(cap?' × ':' – ')+sq(m.t)+(m.q?'='+m.q:'')}}
const legal=(s,f=-1)=>pseudo(s,f).filter(m=>!check(apply(s,m),s.t)),key=s=>s.b.map(p=>p||'.').join('')+s.t+':'+s.r+':'+s.fresh.map(x=>x?1:0).join('')+':'+(s.ep&&legal(s).some(m=>m.flag==='ep')?s.ep.t:'-');

const BASE={P:100,N:340,B:520,R:460,Q:1050,advance:6,center:4,check:22,shelter:0,development:0};

const END_BASE={egMobility:22,egEdge:24,egKing:18,egPiece:7,egThreat:24,egCheck:45,egPawn:32,egSupport:12},END_RANGES={egMobility:[4,100],egEdge:[0,100],egKing:[0,100],egPiece:[0,60],egThreat:[0,100],egCheck:[0,150],egPawn:[5,160],egSupport:[0,80]};
const END_COORD=Array.from({length:512},(_,i)=>C(i));
const END_NEIGH=END_COORD.map(a=>V.map(d=>add(a,d)).filter(inside).map(a=>I(...a)));
function endAttacked(b,t,army,ignore=-1){
 const a=END_COORD[t];
 for(const [f,k,color] of army){if(f===t)continue;const o=END_COORD[f],dx=a[0]-o[0],dy=a[1]-o[1],dz=a[2]-o[2],x=Math.abs(dx),y=Math.abs(dy),z=Math.abs(dz),n=Math.max(x,y,z),axes=(x>0)+(y>0)+(z>0);
 if(k==='P'){if(x===1&&(dy===0||dy===color)&&(dz===0||dz===color)&&(dy||dz))return true;continue}
 if(k==='N'){if(n===2&&x+y+z===3&&axes===2)return true;continue}
 if(!n||(k==='K'&&n!==1)||(k==='R'&&axes!==1)||(k==='B'&&axes<2)||(x&&x!==n)||(y&&y!==n)||(z&&z!==n))continue;
 const step=Math.sign(dx)+8*Math.sign(dy)+64*Math.sign(dz);let clear=true;for(let j=1;j<n;j++){let q=f+j*step;if(q!==ignore&&b[q]){clear=false;break}}if(clear)return true;
 }return false;
}
function endgame(s,w){
 let armies=[[],[]],material=[0,0],kings=[-1,-1],count=0;
 for(let i=0;i<512;i++){let p=s.b[i];if(!p)continue;count++;if(count>16)return 0;let c=side(p),j=c===1?0:1,k=p.toUpperCase();armies[j].push([i,k,c]);if(k==='K')kings[j]=i;else material[j]+=w[k]||0}
 if(kings.some(i=>i<0))return 0;
 let total=0;
 for(let j=0;j<2;j++){let other=1-j,adv=material[j]-material[other];if(adv<80)continue;
 let target=kings[other],a=END_COORD[target],own=kings[j],army=armies[j],safe=0;
 for(let t of END_NEIGH[target]){if(side(s.b[t])===(other===0?1:-1))continue;if(!endAttacked(s.b,t,army,target))safe++}
 let edge=a.reduce((n,x)=>n+Math.min(x,7-x),0);
 let distance=(i)=>Math.max(...END_COORD[i].map((v,k)=>Math.abs(v-a[k])));
 let approach=army.filter(p=>p[1]!=='K'&&p[1]!=='P').reduce((n,p)=>n+Math.max(0,7-distance(p[0])),0);
 let threats=armies[other].filter(p=>p[1]!=='K'&&p[1]!=='P'&&endAttacked(s.b,p[0],army)).length;
 let E=k=>w[k]??END_BASE[k];
 let pawns=army.filter(p=>p[1]==='P'),pawnValue=0;
 for(const [i,,color] of pawns){let p=END_COORD[i],far=home(-color),remaining=Math.max(Math.abs(p[1]-far),Math.abs(p[2]-far)),support=Math.max(...END_COORD[own].map((v,k)=>Math.abs(v-p[k])));pawnValue+=E('egPawn')*(7-remaining)+E('egSupport')*(7-support)}
 let pressure=E('egMobility')*(26-safe)+E('egEdge')*(9-edge)+E('egKing')*(7-distance(own))+E('egPiece')*approach+E('egThreat')*threats+(endAttacked(s.b,target,army)?E('egCheck'):0);
 total+=(j===0?1:-1)*pawnValue;
 total+=(j===0?1:-1)*pressure*Math.min(1,adv/500);
 }return total;
}
function evaluate(s,c,w=BASE){let v=0;for(let i=0;i<512;i++){let p=s.b[i];if(!p)continue;let k=p.toUpperCase(),a=C(i),color=side(p),h=home(color),n=w[k]||0;if(k==='P')n+=w.advance*(Math.abs(a[1]-h)+Math.abs(a[2]-h));else if(k==='K'){let shelter=0;for(const d of V){let q=add(a,d);if(inside(q)&&side(s.b[I(...q)])===color)shelter++}n+=w.shelter*shelter}else{n+=w.center*(10.5-a.reduce((n,x)=>n+Math.abs(x-3.5),0));if(a[1]!==h||a[2]!==h)n+=w.development}v+=color*c*n}return v+c*endgame(s,w)}
function repetitionCost(n,seen){const count=seen.get(key(n))||0;return [0,30,120,600,100000000][Math.min(4,count)]}
function ai(s,depth,w=BASE,rng=Math.random,seen=new Map()){let c=s.t,ms=legal(s);if(!ms.length)return null;let end=s.b.filter(Boolean).length<=16;let ranked=ms.map(m=>{let n=apply(s,m),cost=repetitionCost(n,seen),checking=check(n),v=evaluate(n,c,w)+(checking?w.check:0)+rng()*3-cost;return {m,n,v,cost,checking}}).sort((a,b)=>b.v-a.v);if(end){for(const a of ranked)if(a.checking&&!legal(a.n).length)return a.m}if(depth===1){if(end&&evaluate(s,c,w)>100){let safe=ranked.find(a=>a.checking||legal(a.n).length);if(safe)return safe.m}return ranked[0].m;}let best=null,high=-Infinity;const candidates=ranked.slice(0,18);if(end)for(const a of ranked.slice(18))if(a.checking&&a.cost<100000000)candidates.push(a);for(const {m,n,cost} of candidates){let replies=legal(n),v=Infinity;if(!replies.length)v=check(n)?1e7:0;else if(cost>=100000000)v=-100000000;else for(const r of replies){let next=apply(n,r),checking=check(next),score=evaluate(next,c,w)-(checking?w.check:0)-cost;if(end&&checking&&!legal(next).length)score=-1e7;v=Math.min(v,score);if(v<high)break}if(v>high){high=v;best=m}}return best||ranked[0].m}
function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
function mateDiagram(s){
 const marks=new Map(),rays=[],king=s.b.indexOf(s.t===1?'K':'k');
 const mark=(i,kind)=>{const rank={path:1,escape:2,attacker:3,king:4};if(!marks.has(i)||rank[kind]>rank[marks.get(i)])marks.set(i,kind)};
 function trace(pos,t){const a=C(t),c=-s.t;for(let f=0;f<512;f++){let p=pos.b[f];if(side(p)!==c)continue;let k=p.toUpperCase(),o=C(f),d=a.map((v,j)=>v-o[j]),path=[];
 if(k==='P'||k==='N'){if(!(k==='P'?attacks(c):N).some(v=>v.every((x,j)=>x===d[j])))continue}
 else{let n=Math.max(...d.map(Math.abs)),axes=d.filter(Boolean).length;if(!n||k==='K'&&n!==1||k==='R'&&axes!==1||k==='B'&&axes<2||!d.every(x=>!x||Math.abs(x)===n))continue;let step=d.map(Math.sign);for(let j=1;j<n;j++)path.push(I(...add(o,step,j)));if(path.some(i=>pos.b[i]))continue}
 mark(f,'attacker');for(let i of path)mark(i,'path');rays.push({f,t,jump:k==='N'});
 }}
 mark(king,'king');trace(s,king);
 for(const d of V){let a=add(C(king),d);if(!inside(a))continue;let t=I(...a);if(side(s.b[t])===s.t||s.b[t]?.toUpperCase()==='K')continue;let next={...s,b:s.b.slice()};next.b[king]='';next.b[t]=s.b[king];if(attacked(next,t,-s.t)){mark(t,'escape');trace(next,t)}}
 return {marks,rays};
}
function match(job){let s=job.curriculum?endStart(job.kind,job.seed,job.color):start(),rng=random(job.seed),seen=new Map(),candidate=job.color,lastFrame=0;for(let ply=0;;ply++){let ms=legal(s);if(job.stream&&(ply===0||Date.now()-lastFrame>=50||!ms.length)){lastFrame=Date.now();self.postMessage({type:'position',id:job.id,kind:job.curriculum?job.kind:null,ply,board:s.b.slice(),turn:s.t,last:s.last,check:check(s),terminal:!ms.length?(check(s)?'mate':'stalemate'):null,mate:!ms.length&&check(s)?(()=>{const d=mateDiagram(s);return {marks:[...d.marks],rays:d.rays}})():null})}if(!ms.length)return {score:check(s)?(s.t===candidate?0:1):.5,reason:check(s)?'mate':'stalemate',ply};let k=key(s),n=(seen.get(k)||0)+1;seen.set(k,n);if(n>=5)return {score:-1,reason:'repetition',ply};if(s.b.filter(Boolean).length===2)return {score:.5,reason:'draw',ply};if(job.curriculum&&ply>=job.limit)return {score:0,reason:'unconverted',ply};let m=ai(s,job.depth,s.t===candidate?job.candidate:job.opponent,rng,seen);s=apply(s,m)}}
self.onmessage=e=>{try{self.postMessage({id:e.data.id,...match(e.data)})}catch(err){self.postMessage({id:e.data.id,error:String(err)})}};


// Reproducible, legal, sparse positions. The stronger side is always the candidate.
const CURRICULUM=[['Q'],['Q','Q'],['R','R'],['P'],['R'],['Q','B']];
function endStart(kind,seed,color){
 const rng=random(seed),pieces=CURRICULUM[kind],pick=n=>Math.floor(rng()*n),flip=a=>color===1?a:a.map(v=>7-v);
 for(let tries=0;tries<2000;tries++){
  let s={b:Array(512).fill(''),fresh:Array(512).fill(false),t:color,r:0,ep:null,half:0,last:null,label:''};
  let put=(p,a,c)=>{let i=I(...flip(a));if(s.b[i])return false;s.b[i]=c===1?p:p.toLowerCase();return true};
  let king=[pick(8),pick(8),pick(8)];
  if(tries%3!==2)king[pick(3)]=pick(2)*7;
  if(!put('K',king,-color))continue;
  let pawn=[pick(8),3+pick(4),3+pick(4)];
  let own=kind===3?pawn.map(v=>Math.max(0,Math.min(7,v+pick(3)-1))):[pick(8),pick(8),pick(8)];
  if(!put('K',own,color))continue;
  if(!pieces.every(p=>put(p,p==='P'?pawn:[pick(8),pick(8),pick(8)],color)))continue;
  if(check(s,1)||check(s,-1)||!legal(s).length)continue;
  return s;
 }
 throw Error('Could not generate legal endgame');
}
