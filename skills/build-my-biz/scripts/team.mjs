import {readFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const catalog=JSON.parse(readFileSync(new URL('../assets/team.json',import.meta.url),'utf8'));
export const specialists=Object.keys(catalog.roles);
export function agenda(name='all'){
 const rounds=name==='all'?['discover','design','review','decide']:[name];
 const meetings=rounds.map(key=>{
  if(!Object.hasOwn(catalog.workshops,key))throw Error('工程名は all / '+Object.keys(catalog.workshops).join(' / '));
  return {key,...catalog.workshops[key]};
 });
 const roles=[...new Set(meetings.flatMap(r=>r.roles))].map(id=>{
  if(!Object.hasOwn(catalog.roles,id))throw Error('担当を確認してください');
  const file=fileURLToPath(new URL('../../bmb-'+id+'/SKILL.md',import.meta.url));
  if(!existsSync(file))throw Error('専門スキルがありません。リポジトリ全体から install.mjs を実行してください。 '+file);
  const instructions=readFileSync(file,'utf8');
  if(!instructions.split(/\r?\n/).includes('name: bmb-'+id))throw Error('担当名が一致しません '+file);
  return {id,...catalog.roles[id],file,instructions};
 });
 return {meetings,roles};
}
