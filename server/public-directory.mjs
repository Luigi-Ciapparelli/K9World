// These pages use the same anonymous, approved-only projection as the public React profile.
// No user session is accepted. Only directory entries with an unambiguous municipality get a city page.
export const SITE='https://www.portalecinofilo.com';
export const uuid=s=>typeof s==='string'&&/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const key=s=>String(s??'').normalize('NFC').toLocaleLowerCase('it').replace(/\s+/g,' ').trim();
const slug=s=>key(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export function townsIndex(towns) {
 const labels=new Map(),names=new Map(),paths=new Map();
 for(const c of towns) {
  const t={...c,slug:slug(c.name)+'-'+c.province.toLowerCase()};paths.set(t.slug,t);
  const n=key(c.name); names.set(n,names.has(n)?null:t);
  for(const name of [c.name+' ('+c.province+')',c.name+', '+c.province,c.name+' '+c.province])labels.set(key(name),t);
 }
 return {paths,recognize:label=>labels.get(key(label))||names.get(key(label))||null};
}
export function publicReader(base,keyValue,fetcher=fetch){
 const project=new URL(base);
 if(project.protocol!=='https:' || !keyValue || keyValue.startsWith('sb_secret_'))throw Error('Directory unavailable');
 return async(params)=>{
  const target=new URL('/rest/v1/public_professional_profiles',project);target.search=new URLSearchParams(params);
  const res=await fetcher(target,{headers:{apikey:keyValue,Authorization:'Bearer '+keyValue},redirect:'error',signal:AbortSignal.timeout(4500)});
  if(!res.ok)throw Error('Directory unavailable');const rows=await res.json();
  if(!Array.isArray(rows)||rows.some(r=>!uuid(r?.id)))throw Error('Directory unavailable');return rows;
 };
}
async function collect(read,columns){
 const rows=[];let cursor='';
 for(let n=0;n<101;n++){
  const page=await read({select:columns,order:'id.asc',limit:'500',...(cursor?{id:'gt.'+cursor}:{})});
  if(!page.length)return rows;
  for(const r of page){if(!uuid(r.id)||r.id<=cursor)throw Error('Unexpected order');cursor=r.id;rows.push(r);}
  if(rows.length>49500)throw Error('Split the directory before 50,000 URLs');
 }
 throw Error('Directory page limit');
}
const result=(code,body,type='text/html; charset=utf-8')=>({code,body,type});
const layout=(title,body,canonical='',index=true)=>'<!doctype html><html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>'+esc(title)+' | PortaleCinofilo</title><meta name="robots" content="'+(index?'index, follow':'noindex, follow')+'">'+(canonical?'<link rel="canonical" href="'+SITE+esc(canonical)+'">':'')+'<link rel="stylesheet" href="/directory.css"></head><body><header><a href="/"><img src="/brand/app-192.png" width="36" height="36" alt="">PortaleCinofilo</a><a href="/search">Trova aiuto per il cane</a></header><main>'+body+'</main><footer><a href="/contact">Contatti</a> · <a href="/privacy">Informativa privacy</a></footer></body></html>';
const missing=()=>result(404,layout('Pagina non disponibile','<h1>Pagina non disponibile</h1><p>Il profilo o la zona non sono presenti nell’elenco pubblico.</p><a href="/search">Cerca un professionista</a>','',false));
export async function directoryResponse({mode,value,read,towns,shell}) {
 if(mode==='profile'){
  if(!uuid(value))return missing();
  const [row]=await read({select:'id,display_name,bio,zone_text',id:'eq.'+value,limit:'1'});if(!row||row.id.toLowerCase()!==value.toLowerCase())return missing();
  const name=row.display_name||'Professionista',canonical='/p/'+row.id;
  const title=esc(name+(row.zone_text?' · '+row.zone_text:'')+' | PortaleCinofilo'),desc=esc(String(row.bio||'Profilo e servizi del professionista.').slice(0,180));
  const markup='<main class="pc-card mx-auto max-w-4xl p-6"><a href="/search">Trova aiuto per il cane</a><h1 class="pc-display text-4xl">'+esc(name)+'</h1><p>'+esc(row.zone_text)+'</p><p>'+esc(row.bio)+'</p></main>';
  const doc=await shell();
  if(!doc.includes('<div id="root">')||!doc.includes('Caricamento del profilo professionista'))throw Error('Missing profile shell');
  return result(200,doc.replace(/<title>[^<]*<\/title>/,()=>'<title>'+title+'</title><link rel="canonical" href="'+SITE+canonical+'"><meta property="og:url" content="'+SITE+canonical+'">')
   .replace(/(<meta (?:name="(?:twitter:)?description"|property="og:description") content=")[^"]*(")/g,(_,a,b)=>a+desc+b)
   .replace(/(<meta (?:name="twitter:title"|property="og:title") content=")[^"]*(")/g,(_,a,b)=>a+title+b)
   .replace('<main><p>Caricamento del profilo professionista…</p></main>',()=>markup));
 }
 if(!['map','towns','town'].includes(mode))return missing();
 const lookup=townsIndex(await towns());if(mode==='town'&&!lookup.paths.has(value))return missing();
 const records=await collect(read,mode==='map'?'id,zone_text':'id,zone_text,display_name');
 const cities=new Map();
 for(const row of records){const c=lookup.recognize(row.zone_text);if(c){if(!cities.has(c.slug))cities.set(c.slug,{town:c,rows:[]});cities.get(c.slug).rows.push(row);}}
 if(mode==='map'){
  const paths=[...records.map(r=>'/p/'+r.id),...(cities.size?['/professionisti-in']:[]),...[...cities.keys()].sort().map(sl=>'/professionisti-in/'+sl)];
  if(paths.length>50000)throw Error('Split sitemap');
  return result(200,'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(p=>'<url><loc>'+SITE+esc(p)+'</loc></url>').join('')+'</urlset>','application/xml; charset=utf-8');
 }
 if(mode==='towns'){
  const list=[...cities.values()].sort((a,b)=>a.town.name.localeCompare(b.town.name,'it'));
  return result(200,layout('Professionisti per comune','<p>PortaleCinofilo / Ricerca</p><h1>Professionisti per comune</h1>'+(list.length?'<p>Comuni dichiarati da almeno un profilo approvato. Per cercare anche nei dintorni usa la ricerca per zona.</p><ul>'+list.map(({town,rows})=>'<li><a href="/professionisti-in/'+town.slug+'">'+esc(town.name)+' ('+esc(town.province)+')</a> · '+rows.length+(rows.length===1?' profilo':' profili')+'</li>').join('')+'</ul>':'<p>Non ci sono ancora comuni con profili pubblici identificabili. Puoi già cercare un servizio per zona.</p>')+'<a href="/search">Cerca nella tua zona</a>','/professionisti-in',!!list.length));
 }
 const hit=cities.get(value);if(!hit)return missing();
 const label=hit.town.name+' ('+hit.town.province+')',title='Professionisti cinofili a '+label;
 return result(200,layout(title,'<nav aria-label="Percorso"><a href="/professionisti-in">Tutti i comuni</a></nav><h1>'+esc(title)+'</h1><p>Questi profili indicano il comune come zona. Apri la scheda per vedere i servizi attivi e la copertura.</p><ul>'+hit.rows.sort((a,b)=>String(a.display_name).localeCompare(String(b.display_name),'it')).map(r=>'<li><a href="/p/'+r.id+'">'+esc(r.display_name||'Professionista')+'</a></li>').join('')+'</ul><a href="/search?type=trainer&amp;cerca=1&amp;address='+esc(encodeURIComponent(label))+'">Cerca anche nei dintorni</a>','/professionisti-in/'+hit.town.slug));
}
export function unavailable(){return result(503,layout('Elenco temporaneamente non disponibile','<h1>Non riesco a caricare l’elenco.</h1><p>Riprova tra poco o torna alla <a href="/search">ricerca</a>.</p>','',false));}
