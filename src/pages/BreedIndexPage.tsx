import { useEffect, useState } from 'react';
import { RouteLink } from '../components/RouteLink';
import { loadFciBreeds, normalizeBreedSearch, type FciBreed } from '../lib/fciBreeds';
import { FCI_GROUP_NAMES } from '../lib/fciGroups';
import '../breed-catalogue.css';

export function BreedIndexPage({initialBreeds}:{initialBreeds?:FciBreed[]}) {
  const [breeds,setBreeds]=useState<FciBreed[]>(initialBreeds??[]),[query,setQuery]=useState(''),[error,setError]=useState(false),[tick,retry]=useState(0);
  useEffect(()=>{if(initialBreeds)return;let active=true;setError(false);loadFciBreeds().then(rows=>{if(active)setBreeds(rows);},()=>{if(active)setError(true);});return()=>{active=false;};},[initialBreeds,tick]);
  const term=normalizeBreedSearch(query),matches=term?breeds.filter(b=>normalizeBreedSearch(b.name+' '+b.slug.replace(/-/g,' ')).includes(term)).sort((a,b)=>a.name.localeCompare(b.name,'it')):[];
  return <main className="pc-breed-index"><div className="pc-breed-wrap">
    <nav aria-label="Percorso" className="pc-breadcrumbs"><RouteLink to="/impara">Impara</RouteLink><span aria-hidden>›</span><span aria-current="page">Razze</span></nav>
    <header><p className="pc-breed-eyebrow">Il quaderno di Impara</p><h1>Esplora le razze</h1><p>Cerca un cane per nome o scegli uno dei dieci gruppi FCI per conoscere la storia del suo lavoro e i suoi bisogni.</p></header>
    <label className="pc-breed-search">Cerca una razza<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Ad esempio: Beagle" maxLength={100}/></label>
    {error&&<p role="alert">Il catalogo non si è caricato. <button type="button" onClick={()=>retry(n=>n+1)}>Riprova</button></p>}
    {term&&(!breeds.length&&!error?<p role="status">Caricamento delle razze…</p>:<section aria-label="Risultati"><p role="status">{matches.length?matches.length+' '+(matches.length===1?'razza trovata':'razze trovate'):'Nessuna razza con questo nome. Prova un altro nome o scegli un gruppo.'}</p><ul className="pc-breed-results">{matches.map(b=><li key={b.slug}><RouteLink to={'/razze/'+b.slug}>{b.name}<small>Gruppo {b.fciGroup}</small></RouteLink></li>)}</ul></section>)}
    <h2>I dieci gruppi FCI</h2><ul className="pc-breed-groups">{Object.entries(FCI_GROUP_NAMES).map(([number,label])=><li key={number}><RouteLink to={'/gruppi-fci/'+number}><small>Gruppo {number}</small>{label}</RouteLink></li>)}</ul>
    <p className="pc-breed-route">Stai ancora scegliendo? <RouteLink to="/prima-del-cane">Parti dalle abitudini della tua famiglia</RouteLink>.</p>
  </div></main>;
}
