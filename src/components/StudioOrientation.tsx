import { useRef, useState } from 'react';
import { CalendarDays, Eye } from 'lucide-react';
import '../studio-orientation.css';

const examples = [
  {time:'09:00',service:'Lezione individuale',dog:'Milo'},
  {time:'11:00',service:'Puppy class',dog:'Nocciola'},
];

/** No client records or booking API: leaving the demo discards the example. */
export function AgendaDemo() {
  const ref=useRef<HTMLDialogElement>(null), opener=useRef<HTMLButtonElement>(null);
  const [added,setAdded]=useState(false),[slot,setSlot]=useState('14:00');
  return <><button type="button" className="pg-demo-launch" ref={opener} aria-haspopup="dialog" onClick={()=>{setAdded(false);setSlot('14:00');ref.current?.showModal();}}><CalendarDays size={16} aria-hidden="true"/>Prova l’agenda con un esempio</button>
    <dialog className="pg-orientation-dialog" ref={ref} aria-labelledby="demo-day-title" aria-describedby="demo-day-note" onClose={()=>opener.current?.focus()}>
      <p className="pg-eyebrow">Studio · Dati dimostrativi</p><h2 id="demo-day-title">Una giornata al campo</h2><p id="demo-day-note">Prova a inserire una lezione di esempio. I nomi sono inventati; la prova si cancella quando chiudi.</p>
      <ul className="pg-demo-slots">{[...examples,...(added?[{time:slot,service:'Passeggiata al guinzaglio',dog:'Luna'}]:[])].map(x=><li key={x.time}><time>{x.time}</time><span><strong>{x.service}</strong><small>{x.dog}</small></span></li>)}</ul>
      {!added?<form onSubmit={e=>{e.preventDefault();setAdded(true);}}><label>Orario della lezione di esempio<select value={slot} onChange={e=>setSlot(e.target.value)}><option>14:00</option><option>16:00</option></select></label><button type="submit" className="pg-primary">Aggiungi la lezione di esempio</button></form>:<p role="status">Lezione di Luna aggiunta alle {slot} in questa prova.</p>}
      <button type="button" className="pg-secondary" onClick={()=>ref.current?.close()}>Chiudi la prova</button>
    </dialog></>;
}

type Preview = {name:string;bio:string;area:string;cover:string|null;avatar:string|null;services:{id:string;name:string;price:number|string}[]};
export function SavedProfilePreview({name,bio,area,cover,avatar,services}:Preview){
  const ref=useRef<HTMLDialogElement>(null),opener=useRef<HTMLButtonElement>(null);
  return <><button type="button" ref={opener} className="pg-secondary" aria-haspopup="dialog" onClick={()=>ref.current?.showModal()}><Eye size={17} aria-hidden="true"/>Anteprima privata del profilo</button>
    <dialog ref={ref} aria-labelledby="saved-pro-preview" onClose={()=>opener.current?.focus()} className="pg-orientation-dialog">
      <p className="pg-eyebrow">Visibile solo a te · Dati salvati</p><h2 id="saved-pro-preview">Anteprima del profilo</h2><p>Questi sono i contenuti che hai preparato. Aprire l’anteprima non pubblica il profilo.</p>
      {cover&&<img className="pg-preview-banner" src={cover} alt="Banner del profilo"/>}
      <div className="pg-preview-heading">{avatar&&<img src={avatar} alt="Immagine del profilo"/>}<div><h3>{name.trim()||'Nome da inserire'}</h3><p>{area.trim()||'Zona da indicare'}</p></div></div>
      <p>{bio.trim()||'Aggiungi una presentazione per raccontare come lavori.'}</p>
      <h3>I servizi</h3>{services.length?<ul className="pg-demo-slots">{services.map(s=><li key={s.id}><strong>{s.name}</strong><span>{new Intl.NumberFormat('it-IT',{style:'currency',currency:'EUR'}).format(Number(s.price))}</span></li>)}</ul>:<p>Quando attiverai un servizio, lo vedrai qui.</p>}
      <button className="pg-secondary" type="button" onClick={()=>ref.current?.close()}>Chiudi anteprima</button>
    </dialog></>;
}
