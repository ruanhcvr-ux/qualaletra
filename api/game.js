import {randomInt,randomBytes,createHash} from 'node:crypto';
import {db,ok,user} from '../lib/base.js';
const view=m=>({id:m.id,dica:m.dica,hash:m.hash,tentativas:m.tentativas,acertou:m.acertou,pontos:m.pontos,
 mascara:[...m.palavra].map((c,i)=>i===m.pos&&m.acertou===null?'_':c),
 ...(m.acertou!==null&&{palavra:m.palavra,pos:m.pos,salt:m.salt})});
export default async function(req,res){try{
 const u=await user(req);if(!u)return res.status(401).json({erro:'Entre na sua conta.'});
 const {acao,letra,id,desafio,pack}=req.body||{};
 if(acao==='iniciar'){
  const dia=desafio?new Date(Date.now()-3*36e5).toISOString().slice(0,10):null;
  if(dia){const a=ok(await db.from('matches').select().eq('user_id',u.id).eq('desafio',dia).maybeSingle());if(a)return res.json(view(a))}
  if(pack&&!dia){const s=ok(await db.from('subscriptions').select().eq('user_id',u.id).eq('ativa',true).in('product_id',[pack,'premium']));
   if(!s.some(x=>!x.expira||new Date(x.expira)>new Date()))return res.status(403).json({erro:'Pacote não liberado.'})}
  let q=db.from('words').select().order('id');q=pack&&!dia?q.eq('pack',pack):q.is('pack',null);
  const w=ok(await q);
  const p=dia?w[createHash('sha256').update(dia).digest().readUInt32BE(0)%w.length]:w[randomInt(w.length)];
  const salt=randomBytes(16).toString('hex'),pos=randomInt(p.palavra.length);
  const m=ok(await db.from('matches').insert({user_id:u.id,palavra:p.palavra,dica:p.dica,pos,salt,desafio:dia,hash:createHash('sha256').update(`${p.palavra}:${pos}:${salt}`).digest('hex')}).select().single());
  return res.json(view(m))}
 if(acao==='letra'&&/^[A-Z]$/.test(letra)){
  const m=ok(await db.from('matches').select().eq('id',id).eq('user_id',u.id).single());
  if(m.acertou!==null||m.tentativas.includes(letra))return res.json(view(m));
  const t=m.tentativas+letra,hit=m.palavra[m.pos]===letra;
  const n={tentativas:t,acertou:hit?true:t.length>=3?false:null,pontos:hit?(4-t.length)*10:0};
  const r=ok(await db.from('matches').update(n).eq('id',id).eq('tentativas',m.tentativas).select().maybeSingle());
  return res.json(view(r||m))}
 if(acao==='painel'){
  const h=ok(await db.from('matches').select('acertou,pontos,criado').eq('user_id',u.id).not('acertou','is',null).order('criado',{ascending:false}).limit(1000));
  return res.json({historico:h.slice(0,10),partidas:h.length,acertos:h.filter(x=>x.acertou).length,pontos:h.reduce((s,x)=>s+x.pontos,0),ranking:ok(await db.from('ranking').select())})}
 res.status(400).json({erro:'Pedido inválido.'})
}catch(e){console.error(e);res.status(500).json({erro:'Não foi possível concluir. Tente de novo.'})}}
