import {readFile} from 'node:fs/promises';
import {profileShell} from '../server/profile-shell.mjs';
import {directoryResponse,publicReader,unavailable} from '../server/public-directory.mjs';
let catalog;
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
 if(!['GET','HEAD'].includes(req.method)){res.setHeader('Allow','GET, HEAD');return res.status(405).end();}
 let answer;
 try {
  const read=publicReader(process.env.VITE_SUPABASE_URL,process.env.VITE_SUPABASE_ANON_KEY);
  answer=await directoryResponse({mode:req.query.mode,value:req.query.value,read,
   towns:async()=>catalog??=(JSON.parse(await readFile(new URL('../public/data/italian-cities.json',import.meta.url),'utf8'))),
   shell:profileShell});
 }catch{answer=unavailable();}
 if(answer.code===503)res.setHeader('Retry-After','120');
 res.setHeader('Content-Type',answer.type);return res.status(answer.code).end(req.method==='HEAD'?'':answer.body);
}
