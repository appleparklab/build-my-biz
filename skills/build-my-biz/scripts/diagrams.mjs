// Dependency-free 16:9 editorial plates. Text is inert. All coordinates are in the same 1600 x 900 space.
import model from './model.cjs';

const ink='#0b192f', blue='#0055c7', dim='#536480', quiet='#738093';
const xml=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function requireThat(ok,msg){if(!ok)throw Error('図解: '+msg)}
function label(v,max,k){
 requireThat(typeof v==='string'&&v.trim()&&Array.from(v).length<=max&&!/[\p{Cc}\p{Cf}]/u.test(v),k+' は改行なしで1〜'+max+'字');
}
function check(d,o,g){
 requireThat(g,'選択案の diagram を用意してください');
 for(const [k,n] of Object.entries({claim:27,offer:39,revenue:32,cost:32,decision:35,focus:27,reason:46}))label(g[k],n,k);
 const {actors,edges,path}=g;
 requireThat(Array.isArray(actors)&&actors.length>=2&&actors.length<=6,'主体は2〜6列');
 requireThat(Array.isArray(edges)&&edges.length>=2&&edges.length<=8,'関係は2〜8本');
 const index=(i,a)=>Number.isInteger(i)&&i>=1&&i<=a.length;
 for(const k of ['user','payer','provider'])requireThat(index(g[k],actors),k+' の主体番号');
 requireThat(g.provider!==g.payer,'提供側と支払側を分けてください');
 for(const a of actors){
  label(a?.name,6,'主体名');label(a.job,16,'担う仕事');label(a.gain,16,'得るもの');label(a.risk,16,'負担と拒否条件');
 }
 requireThat(new Set(actors.map(a=>a.name.trim())).size===actors.length,'同じ主体は一列にまとめてください');
 const seen=new Set();
 for(const [i,e] of edges.entries()){
  requireThat(index(e?.from,actors)&&index(e?.to,actors)&&e.from!==e.to,'関係 '+(i+1)+' の始点・終点');
  seen.add(e.from);seen.add(e.to);
  label(e.action,14,'関係 '+(i+1));label(e.note,240,'根拠箇所または検証手順');
  requireThat(['提供','利用','対価','費用','紹介','情報','承認','影響'].includes(e.kind),'関係の種類');
  requireThat(['根拠','仮説','不明'].includes(e.status),'証拠区分');
  if(e.status==='根拠')requireThat((index(e.source,d.sources)&&o.proof.includes(e.source)&&e.fact==null)||
    (index(e.fact,d.facts)&&d.facts[e.fact-1].trim()&&e.source==null),'関係 '+(i+1)+' の出典か本文事実を一つ指定');
  else requireThat(e.fact==null&&e.source==null,'仮説・不明に確定の参照番号を付けない');
 }
 requireThat(seen.size===actors.length,'孤立した主体があります');
 requireThat(edges.some(e=>e.kind==='対価'&&e.from===g.payer),'支払者からの対価が必要です');
 requireThat(edges.some(e=>e.kind==='提供'&&e.from===g.provider),'提供者からの提供が必要です');
 requireThat(Array.isArray(path)&&path.length>0&&new Set(path).size===path.length,'強調経路を一つ指定');
 let last;
 for(const i of path){
  requireThat(index(i,edges)&&(!last||last.to===edges[i-1].from),'強調経路の向きと番号を確認してください');
  last=edges[i-1];
 }
}
const T=(x,y,v,z=26,c=ink,b=500,a='start')=>`<text x="${x}" y="${y}" text-anchor="${a}" font-size="${z}" font-weight="${b}" fill="${c}">${xml(v)}</text>`;
const L=(x,y,u,h,c='#cad3de',w=1,dash='')=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${h}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash||'none'}"/>`;
const num=i=>String(i+1).padStart(2,'0');
const plate=(id,section,title,body,foot)=>
 `<svg xmlns="http://www.w3.org/2000/svg" lang="ja" viewBox="0 0 1600 900" width="1600" height="900" font-family="'Noto Sans JP','Yu Gothic',sans-serif"><title>${xml(title)}</title><rect width="1600" height="900" fill="white"/>`+
 T(84,77,id+'     /     '+section,23,blue,700)+T(1516,77,'BUILD MY BIZ',18,dim,600,'end')+
 T(81,170,title,49,ink,700)+body+L(84,801,1516,801)+T(84,852,foot,23,dim)+'</svg>';
const yen=x=>x.toLocaleString('ja-JP',{maximumFractionDigits:2})+'円';
function overview(o,g){
 const e=o.economics,b=model.board(o),q=b.workable,c=model.calc(e);
 const terms=c?['月間売上',yen(e.price*q),'変動費と固定費',yen(c.cost*q+e.fixed),'月間損益',yen(b.net)]:
  ['利用者',g.actors[g.user-1].name,'支払者',g.actors[g.payer-1].name,'採算','未試算'];
 const line=(y,k,v)=>T(84,y,k,26,dim)+T(310,y,v,32);
 return plate('01','事業の判断',g.claim,T(84,247,g.offer,32,dim)+
  [0,2,4].map((n,i)=>{const x=84+i*486,v=terms[n+1];return T(x,368,terms[n],24,dim)+
   T(x,457,v,Math.min(60,Math.floor(435/v.length)),i===2?blue:ink,700)}).join('')+
  L(84,518,1516,518)+line(586,'収益の条件',g.revenue)+line(656,'費用の条件',g.cost)+line(726,'次の判断',g.decision),
  c?'仮定の月次試算　処理可能な '+q+' 件で計算。単価・工数・固定費は evidence.txt 参照。':'数値は未確認。必要な条件と検証手順は evidence.txt を参照。');
}
function flows(g,focus){
 const x=i=>Math.round(610+(i-1)*842/(g.actors.length-1)), y=i=>324+Math.round(i*417/(g.edges.length-1));
 const heads=g.actors.map((a,i)=>T(x(i+1),258,a.name,23,ink,700,'middle')+L(x(i+1),279,x(i+1),769)).join('');
 const rows=g.edges.map((e,i)=>{
  const hit=focus&&g.path.includes(i+1), col=hit?blue:focus?quiet:ink;
  const a=x(e.from),b=x(e.to),v=y(i),s=Math.sign(b-a);
  const evidence=e.status==='根拠'?(e.source?'出典 '+e.source:'本文 '+e.fact):e.status;
  return `<g id="edge-${i+1}">`+T(84,v+8,num(i),20,col)+T(143,v+8,e.kind,21,col)+
   T(211,v+8,e.action,21,col,hit?700:500)+T(555,v+8,evidence,19,col,500,'end')+
   L(a,v,b-12*s,v,col,hit?5:2,e.status==='仮説'?'12 7':e.status==='不明'?'3 7':'')+
   `<circle cx="${a}" cy="${v}" r="5" fill="${col}"/><path d="M${b} ${v} l${-16*s} -8 v16Z" fill="${col}"/></g>`;
 }).join('');
 return plate(focus?'03':'02',focus?'一つの経路':'取引の全体像',focus?g.focus:'誰が、誰に、何を渡すか',
  heads+T(84,258,'関係と根拠',23,dim,600)+rows,focus?g.reason:'実線は根拠あり、破線は仮説、点線は不明。各行の出所と検証方法は evidence.txt を参照。');
}
function actors(g){
 const row=(y,v,c,w)=>v.map((t,i)=>T([84,367,760,1153][i],y,t,22,c,w)).join('');
 return plate('08','当事者','誰にとって、どこが取引の障害になるか',
  row(256,['主体と立場','担う仕事','受け取る価値','負担・断る条件'],dim,600)+
  g.actors.map((a,i)=>{
   const y=322+Math.round(i*400/(g.actors.length-1));
   const roles=[['user','利用'],['payer','支払'],['provider','提供']].filter(([k])=>g[k]===i+1).map(t=>t[1]);
   return L(84,y-39,1516,y-39)+row(y,[a.name,a.job,a.gain,a.risk],ink,500)+T(84,y+27,roles.join('・')||'関係者',18,blue);
  }).join(''),'役割別の整理。根拠の有無は02の各行と evidence.txt を照合する。');
}
export function diagrams(d){
 const o=d.options[d.selected],g=o.diagram;
 check(d,o,g);
 const notes=g.edges.map((e,i)=>{
  const s=d.sources[e.source-1];
  return [num(i)+'　'+g.actors[e.from-1].name+' → '+g.actors[e.to-1].name+'　'+e.kind+'　'+e.action+'　'+e.status,
   e.note,s?'出典 '+e.source+'　'+s.title+'　'+s.asOf+'　'+s.url+'\n'+s.observation+'\n限界　'+s.limit:
    e.fact?'本文 '+e.fact+'　'+d.facts[e.fact-1]:'未確認'].join('\n');
 });
 const ledger=[d.title+'　'+o.name,g.claim,g.offer,g.revenue,g.cost,g.decision,
  '強調した順序　'+g.path.join(' → '),g.focus,g.reason,...notes,
  '仮定の月次試算　売上＝単価×処理件数。費用＝（工数×時給＋その他変動費）×処理件数＋月間固定費。',
  JSON.stringify({assumptions:o.economics??null,availableHours:o.availableHours??null,workable:model.board(o).workable},null,2),
  '試行　'+model.expand(o.test,o),'合格　'+o.pass,'見直し　'+o.fail].join('\n\n');
 return {'01-decision.svg':overview(o,g),'02-structure.svg':flows(g,false),'03-path.svg':flows(g,true),'08-actors.svg':actors(g),'evidence.txt':ledger+'\n'};
}
