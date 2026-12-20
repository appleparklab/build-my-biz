(function(){
'use strict';
const fields=['price','hours','rate','extra','units','fixed'];
function check(b,msg){if(!b)throw new Error(msg)}
function calc(e){
 if(e==null)return null;
 for(const k of fields)check(typeof e[k]==='number'&&Number.isFinite(e[k])&&e[k]>=0&&e[k]<=1e10,'数値を確認してください '+k);
 check(Number.isInteger(e.units)&&e.units<=1000000,'月間件数は0〜100万の整数です');
 const cost=e.hours*e.rate+e.extra, margin=e.price-cost;
 check([cost,margin,margin*e.units-e.fixed,e.price*e.units].every(v=>Math.abs(v)<Number.MAX_SAFE_INTEGER),'金額が大きすぎます');
 return {cost,margin,monthly:margin*e.units-e.fixed,sales:e.price*e.units,even:margin>0?Math.ceil(e.fixed/margin):margin===0&&e.fixed===0?0:null,cap:e.rate>0?(e.price-e.extra)/e.rate:null};
}
function capacity(o,n=o.economics?.units){
 if(!o.economics||o.availableHours==null)return '';
 const used=Number((n*o.economics.hours).toFixed(4));
 return (used>o.availableHours?'時間超過　':'')+used+'時間 / 月'+o.availableHours+'時間';
}
const strategyFields={diagnosis:'事業の現状と課題',market:'最初に狙う顧客',edge:'選ばれる理由',tradeoff:'今はやらないこと',channel:'顧客への接点'};
const trialFields={hypothesis:'検証する仮説',baseline:'比較対象',metric:'測り方',budget:'費用・時間の上限',artifact:'試行に用意するもの',accept:'合格条件',stop:'中止条件'};
function strategyRows(d){
 return d.strategy?Object.entries(strategyFields).map(([k,v])=>[v,d.strategy[k]]):[];
}
function trialRows(o){
 const x=o.experiment;
 if(!x)return [];
 return [['担当と期限',(o.review?.owner||'未定')+' ／ '+(o.review?.due||'未定')],
  ...Object.entries(trialFields).map(([k,v])=>[v,x[k]]),
  ...x.steps.map((v,i)=>['手順 '+(i+1),v])];
}
function pilot(d){
 const lines=[];
 for(const o of d.options){
  if(!o.experiment)continue;
  lines.push('','## '+o.name,'','### 顧客に試すこと','',expand(o.test,o),'- 続行　'+o.pass,'- 見直し　'+o.fail,
   '','### 現場で試すこと','',...trialRows(o).map(([k,v])=>'- '+k+'　'+v));
 }
 if(!lines.length)return '';
 return ['# '+d.title+'　実験手順書','','現行と試行の結果を measurements.csv に分けて記録してください。未測定の項目は空欄で残します。',...lines,''].join('\n');
}
function validate(d){
 const words=(v,keys)=>keys.split(' ').forEach(k=>check(typeof v?.[k]==='string'&&v[k].trim(),k+' が空です'));
 words(d,'title business goal');
 if(d.strategy!=null)words(d.strategy,Object.keys(strategyFields).join(' '));
 if(d.recommendation!=null)words(d,'recommendation');
 for(const k of ['assets','facts'])check(Array.isArray(d[k])&&d[k].every(x=>typeof x==='string'),k+' は文字列の配列です');
 check(Array.isArray(d.sources),'sources が必要です');
 for(const s of d.sources){words(s,'title asOf url observation limit');let u=new URL(s.url);check(['https:','http:'].includes(u.protocol)&&!u.username&&!u.password,'出典URLが不正です')}
 check(Array.isArray(d.options)&&d.options.length>0&&d.options.length<=10,'候補は1〜10案です');
 for(const o of d.options){
  words(o,'name buyer payer offer why alternative risk test pass fail message');
  check(Array.isArray(o.proof)&&o.proof.every(n=>Number.isInteger(n)&&n>0&&n<=d.sources.length),'出典番号を確認してください');
  if(o.economics!=null)calc(o.economics);
  validateReview(o);
  if(o.experiment!=null){
   words(o.experiment,Object.keys(trialFields).join(' '));
   const steps=o.experiment.steps;
   check(Array.isArray(steps)&&steps.length&&steps.every(v=>typeof v==='string'&&v.trim()),'実験手順を入力してください');
  }
  if(o.availableHours!=null)check(Number.isFinite(o.availableHours)&&o.availableHours>=0,'月の作業可能時間を確認してください');
  if(o.decision!=null)check(['仮説','検証中','続行','変更','保留'].includes(o.decision.stage)&&typeof o.decision.memo==='string','案ごとのメモが不正です');
  if(o.milestones)check(Array.isArray(o.milestones)&&o.milestones.length===3&&o.milestones.every(s=>typeof s==='string'),'30/60/90日の3項目を指定してください');
 }
 d.selected??=0;d.stage??='仮説';d.memo??='';d.history??=[];
 check(Number.isInteger(d.selected)&&!!d.options[d.selected],'選択中の候補が不正です');
 check(['仮説','検証中','続行','変更','保留'].includes(d.stage)&&typeof d.memo==='string','判断の形式が違います');
 check(Array.isArray(d.history),'history は配列です');
 d.history.forEach(h=>words(h,'date kind detail'));
 return d;
}
const yen=x=>Math.round(x).toLocaleString('ja-JP')+'円';
const expand=(s,o)=>s.replaceAll('{price}',o.economics?yen(o.economics.price):'価格未定').replaceAll('{units}',o.economics?String(o.economics.units):'数量未定');
const mile=o=>o.milestones||['最初の発注と作業時間を記録','同じ条件で再受注できるか確認','累計の採算から継続か見直しかを決める'];
const interval=(e,n)=>[Math.max(0,Math.floor(e.units*0.5)),e.units,Math.ceil(e.units*1.5)][n];
function scenarios(o){
 const e=o.economics,c=calc(e);
 if(!c)return [];
 const {max}=board(o);
 return ['半分（端数切捨て）','標準','1.5倍（端数切上げ）'].map((label,i)=>{
  const n=interval(e,i),used=Math.min(n,max??n);
  return {label,n,used,net:used*c.margin-e.fixed,capacity:capacity(o,n)};
 });
}
const team=typeof module==='object'&&module.exports?require('../assets/team.json'):/*TEAM*/null;
function validateReview(o){
 const review=o.review;
 if(review!=null){
  check(typeof review==='object'&&!Array.isArray(review),'検討の形式を確認してください');
  for(const key of Object.keys(review)){
   check((Object.hasOwn(team.roles,key)||['owner','due','conflict'].includes(key))&&
     typeof review[key]==='string','担当別の記録を確認してください '+key);
  }
 }
 if(o.minutes!=null){
  check(Array.isArray(o.minutes),'検討履歴を確認してください');
  for(const m of o.minutes){
   for(const k of ['date','stage','memo','name','owner','due','conflict','status','test','pass','fail'])
    check(typeof m?.[k]==='string','検討履歴の項目を確認してください '+k);
   check(Array.isArray(m.views)&&m.views.every(row=>Array.isArray(row)&&row.length===2&&row.every(s=>typeof s==='string')),'検討の発言を確認してください');
   if(m.economics!=null)calc(m.economics);
  }
 }
}
function board(o,d={}){
 const e=o.economics,c=calc(e),r=o.review||{};
 const max=e&&e.hours>0&&o.availableHours!=null?Math.floor(o.availableHours/e.hours+1e-10):null;
 const workable=c?Math.min(max??e.units,e.units):null;
 const net=c?workable*c.margin-e.fixed:null;
 const flags=[];
 if(!e)flags.push('月次採算は未試算。必要な費用と売上を確認');
 else{
  if(c.margin<=0)flags.push('1件の限界利益がゼロ以下。単価か作業範囲を再設計');
  if(max!=null&&max<e.units)flags.push('時間超過。受けられるのは月'+max+'件まで');
  if(net<0)flags.push('対応可能な件数では月'+yen(-net)+'の赤字');
  if(net===0)flags.push('固定費差引後はゼロ。変動に耐えられるか再検討');
  if(o.availableHours==null)flags.push('対応可能時間が未確認');
 }
 const ops=!e?'月次工数は未入力':capacity(o)||'月の対応可能時間が未設定';
 const money=c?'希望件数で月'+yen(c.monthly)+'。'+(o.availableHours!=null?'対応可能な'+workable+'件では月'+yen(net)+'。':'')+'損益分岐点 '+(c.even===null?'到達不可':c.even+'件'):'月次計算なし';
 const current={discovery:o.why,research:o.proof.length?'参照資料 '+o.proof.join('、')+'。需要の裏付けは別途確認':'外部の裏付けは未確認',offer:o.payer+' ／ '+expand(o.offer,o),operations:ops,finance:money,challenge:o.risk,validation:expand(o.test,o)};
 current.strategy=d.strategy?.market;
 current.experiment=o.experiment?.hypothesis;
 const views=Object.entries(team.roles).map(([key,t])=>{
  const value=[current[key],r[key]&&'検討メモ　'+r[key]].filter(Boolean).join(' ｜ ');
  return [t.name,value||'未検討'];
 });
 return {max,workable,net,views,status:flags.join('。')||'設定した件数では黒字で時間内。需要と契約条件は別途確認',
  conflict:r.conflict||o.risk,owner:r.owner||'未定',due:r.due||'未定',test:expand(o.test,o),pass:o.pass,fail:o.fail};
}
function minute(d,date){
 validate(d);const o=d.options[d.selected];
 check(typeof date==='string'&&date.trim()&&d.memo.trim(),'日付と判断理由を入力してください');
 const m={...board(o,d),date,name:o.name,stage:d.stage,memo:d.memo,economics:o.economics?{...o.economics}:null};
 (o.minutes??=[]).push(m);return m;
}
function recordLines(b){
 return ['- 計算結果　'+b.status,...b.views.map(([role,v])=>'- '+role+'　'+v),
  '- 争点　'+b.conflict,'- 次の担当　'+b.owner+' ／ 期限　'+b.due,'- 検証　'+b.test,'- 続行　'+b.pass,'- 見直し　'+b.fail];
}
function minutesReport(d){
 const lines=['## 案ごとの検討内容と判断の履歴','', '現在の試算と検討メモ。利用者の決定は記録した時点の条件で保存されます。'];
 d.options.forEach(o=>{
  lines.push('','### '+o.name,'',...recordLines(board(o,d)));
  for(const m of o.minutes||[]){
   lines.push('','#### '+m.date+'　'+m.name+' ／ '+m.stage,'',m.memo,...recordLines(m));
  }
 });
 return lines;
}
function report(d){
 validate(d);const o=d.options[d.selected],e=o.economics,c=calc(e);
 const lines=['# '+d.title,'',d.business,'',d.goal,'',...(d.recommendation?['## 当初の事業提案','',d.recommendation,'']:[]),'## 現在の選択','',d.stage+'　'+o.name,d.memo,'','## 前提と強み',...[...d.facts,...d.assets].map(x=>'- '+x),'','## 事業案と顧客を比較'];
 for(const [i,a] of d.options.entries()){
  lines.push('','### '+(i+1)+'　'+a.name+(i===d.selected?'（選択中）':''),expand(a.offer,a),'利用者　'+a.buyer+' / 支払者　'+a.payer,'理由　'+a.why,'現状　'+a.alternative,'弱点　'+a.risk,'参照　'+(a.proof.join(', ')||'裏付け未確認'));
 }
 if(d.strategy)lines.push('','## 事業戦略','',...strategyRows(d).map(([k,v])=>'- '+k+'　'+v));
 lines.push('','## 採算の仮定（円）');
 if(c){lines.push('1件 '+yen(e.price)+'、直接費 '+e.hours+'時間 × '+yen(e.rate)+'、その他 '+yen(e.extra)+'、固定費 '+yen(e.fixed)+'/月',
 '1件の限界利益 '+yen(c.margin)+'、損益分岐点 '+(c.even===null?'到達不可':c.even+'件/月'),
 '月間 '+e.units+'件、売上 '+yen(c.sales)+'、固定費差引後 '+yen(c.monthly));
 for(const r of scenarios(o))lines.push('- '+r.label+'　希望'+r.n+'件 → 対応'+r.used+'件で '+yen(r.net)+'　'+r.capacity)}
 else lines.push('未試算。単価、直接工数、時間単価、その他変動費、月間件数、固定費を確認する。');
 lines.push('','## 最初の提案',expand(o.message,o),'','## 7日間で確かめること',expand(o.test,o),'続ける条件　'+o.pass,'見直す条件　'+o.fail,'','## 90日間の実行計画',...mile(o).map((x,i)=>'- '+(i+1)*30+'日　'+x),'','## 実際の反応',...(d.history.length?d.history.map(h=>'- '+h.date+' '+h.kind+'　'+h.detail):['未確認']),'','## 参考事例と限界');
 d.sources.forEach((s,i)=>lines.push('',''+(i+1)+'. '+s.title+'　'+s.asOf,s.url,s.observation,'留意点　'+s.limit));
 if(o.experiment)lines.push('','## 現場で試す手順','',...trialRows(o).map(([k,v])=>'- '+k+'　'+v));
 lines.push('',...minutesReport(d));
 return lines.join('\n')+'\n';
}
const api={strategyRows,trialRows,pilot,board,minute,capacity,validate,calc,report,expand,fields,mile,interval,scenarios,yen};
if(typeof module==='object'&&module.exports)module.exports=api;else window.Biz=api;
})();
