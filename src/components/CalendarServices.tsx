import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Check, Plus, Save } from 'lucide-react';
import { useUnsavedChanges } from '../lib/RouterContext';
import { supabase } from '../lib/supabase';
import { isBookableService, serviceSearchArea } from '../lib/serviceCategories';
import { currency, durationLabel, durationMinutes, durationParts, formColor, newStudioService, readServicePrice, serviceCategories, servicePalette, type StudioService } from '../lib/serviceEditor';
import '../service-editor.css';

export function CalendarServices({ services, onChange, defaultType = 'trainer', priceSettings }: { services: StudioService[]; onChange:(rows:StudioService[])=>void; defaultType?:string; priceSettings?:React.ReactNode }) {
  const [editing,setEditing]=useState<StudioService | null>(null), [notice,setNotice]=useState('');
  const addButton = useRef<HTMLButtonElement>(null);
  const serviceButtons = useRef(new Map<string, HTMLButtonElement>());
  const focusAfterClose = useRef<string | null | undefined>(undefined);
  const close = (serviceId: string | null) => {
    focusAfterClose.current = serviceId;
    setEditing(null);
  };
  useEffect(() => {
    if (editing || focusAfterClose.current === undefined) return;
    const target = serviceButtons.current.get(focusAfterClose.current ?? '') ?? addButton.current;
    target?.focus();
    focusAfterClose.current = undefined;
  }, [editing]);
  return <div className="pc-services">
    {notice && <p role="status" className="pg-success"><Check aria-hidden="true" size={17} />{notice}</p>}
    {editing ? <ServiceEditor key={editing.id} initial={editing} creating={!services.some(s=>s.id===editing.id)} onCancel={() => close(editing.id)} onSaved={saved=>{
      onChange(services.some(s=>s.id===saved.id)?services.map(s=>s.id===saved.id?{...s,...saved}:s):[saved,...services]);
      setNotice('Servizio salvato. Il calendario utilizza il colore scelto.');close(saved.id);
    }}/> : <>
      <p>Prepara ogni servizio con il prezzo totale e il tempo che occupa in agenda. Disattivandolo interrompi le nuove richieste.</p>
      <button ref={addButton} type="button" className="pg-primary" onClick={()=>{setNotice('');setEditing(newStudioService(defaultType,crypto.randomUUID()));}}><Plus size={17} aria-hidden="true"/> Aggiungi servizio</button>
      {services.length>0 && <ul className="pc-service-list">{services.map(s=><li key={s.id}>
        <span className="pc-service-dot" aria-hidden="true" style={{backgroundColor:formColor(s)}}/><div><strong>{s.name||'Servizio senza nome'}</strong><small>{currency(Number(s.price))} · {durationLabel(s.duration_minutes)} · {!isBookableService(s.service_type)?'Non più prenotabile':s.active?'Attivo':'Disattivato'}</small></div>
        <button type="button" className="pg-secondary" aria-label={`Modifica ${s.name||'servizio'}`} ref={button => { if (button) serviceButtons.current.set(s.id, button); else serviceButtons.current.delete(s.id); }}
          onClick={()=>{setNotice('');setEditing(s);}}>Modifica</button>
      </li>)}</ul>}
      {priceSettings}
    </>}
  </div>;
}

function ServiceEditor({initial,creating,onSaved,onCancel}:{initial:StudioService;creating:boolean;onSaved:(row:StudioService)=>void;onCancel:()=>void}){
  const id=useId(),form=useRef<HTMLFormElement>(null),closeButton=useRef<HTMLButtonElement>(null),keepButton=useRef<HTMLButtonElement>(null);
  const start={name:initial.name,type:initial.service_type,price:String(initial.price),kind:initial.duration_kind,parts:durationParts(initial.duration_minutes,initial.duration_kind==='daily'),color:formColor(initial),active:isBookableService(initial.service_type)&&initial.active};
  const [v,setV]=useState(start),[touchedDuration,setTouchedDuration]=useState(false),[tried,setTried]=useState(false),[confirmClose,setConfirmClose]=useState(false),[error,setError]=useState(''),[busy,setBusy]=useState(false);
  const lock=useRef(false);
  const dirty=JSON.stringify(start)!==JSON.stringify(v),daily=v.kind==='daily',duration=durationMinutes(v.parts,daily),price=readServicePrice(v.price);
  const errors={name:!v.name.trim()?'Dai un nome al servizio.':'',price:price===null?'Inserisci un prezzo tra 0 e 100.000 €, con al massimo due decimali.':'',duration:duration===null?`Inserisci una durata da 1 minuto a 365 giorni. I minuti vanno da 0 a 59${daily?' e le ore aggiuntive da 0 a 23':''}.`:''};
  useUnsavedChanges(dirty||busy);
  useEffect(()=>{if(confirmClose)keepButton.current?.focus();},[confirmClose]);
  const category=serviceCategories.find(c=>c.id===v.type),oldColor=!servicePalette.some(([c])=>c===start.color);
  const patch=(part:Partial<typeof v>)=>{setError('');setV(prev=>({...prev,...part}));};
  const updateKind=(kind:string)=>{
    if(kind===v.kind)return;
    const old=durationMinutes(v.parts,daily);
    // Changing units never rounds an existing service to a whole day.
    const total=creating && !touchedDuration ? (kind==='daily'?1440:60) : old;
    patch({kind,...(total===null?{}:{parts:durationParts(total,kind==='daily')})});
  };
  const save=async(e:FormEvent)=>{
    e.preventDefault();if(lock.current||confirmClose)return;
    setTried(true);setError('');
    const invalid=errors.name?'name':errors.price?'price':errors.duration?'duration':'';
    if(invalid || price===null||duration===null){form.current?.querySelector<HTMLInputElement>(`[data-service-input="${invalid}"]`)?.focus();return;}
    const saved:StudioService={...initial,name:v.name.trim(),price,duration_minutes:duration,duration_kind:v.kind,service_type:v.type,calendar_color:v.color,active:v.active};
    lock.current=true;setBusy(true);
    try{
      const {error:failure}=await supabase.rpc('save_my_calendar_service',{p_service_id:saved.id,p_name:saved.name,p_price:price,p_duration_minutes:duration,p_duration_kind:v.kind,p_service_type:v.type,p_calendar_color:v.color,p_active:v.active});
      if(failure)throw failure;
      onSaved(saved);
    }catch{setError('Salvataggio non confermato. I dati sono ancora qui: riprova.');}
    finally{lock.current=false;setBusy(false);}
  };
  const numberPart=(key:'days'|'hours'|'minutes',label:string,first=false)=><label>{label}<input type="text" inputMode="numeric" maxLength={7} value={v.parts[key]} data-service-input={first?'duration':undefined} aria-invalid={tried&&!!errors.duration} aria-describedby={tried&&errors.duration?id+'-duration':undefined}
    onChange={e=>{setTouchedDuration(true);patch({parts:{...v.parts,[key]:e.target.value}});}} /></label>;
  return <form className="pc-service-editor" noValidate ref={form} onSubmit={save}>
    <h2>{creating?'Nuovo servizio':'Modifica servizio'}</h2>
    <fieldset disabled={busy||confirmClose} className="pc-service-fields">
      <label>Nome del servizio<input autoFocus maxLength={120} required data-service-input="name" placeholder={`Es. ${category?.example??'Lezione individuale'}`} value={v.name} onChange={e=>patch({name:e.target.value})}
        aria-invalid={tried&&!!errors.name} aria-describedby={tried&&errors.name?id+'-name':undefined}/></label>
      {tried&&errors.name&&<p id={id+'-name'} className="pc-service-error">{errors.name}</p>}
      <div className="pc-service-two"><label>Categoria<select value={v.type} onChange={e=>patch({type:e.target.value,active:isBookableService(e.target.value)&&v.active})}>
        {!category&&<option value={v.type}>{v.type} · categoria storica</option>}{serviceCategories.map(c=><option key={c.id} value={c.id}>{c.label}</option>)}</select></label>
      <label>Prezzo per prenotazione (€)<input type="text" inputMode="decimal" maxLength={12} placeholder="Es. 35,00" required data-service-input="price" value={v.price} onChange={e=>patch({price:e.target.value})} aria-invalid={tried&&!!errors.price} aria-describedby={tried&&errors.price?id+'-price':undefined}/></label></div>
      {tried&&errors.price&&<p id={id+'-price'} className="pc-service-error">{errors.price}</p>}
      <fieldset><legend>Durata in agenda</legend><label>Tipo di durata<select value={v.kind} onChange={e=>updateKind(e.target.value)}><option value="hourly">Orario</option><option value="daily">Giornaliero</option><option value="variable">Variabile</option></select></label>
        <div className="pc-duration-parts">{daily&&numberPart('days','Giorni',true)}{numberPart('hours',daily?'Ore aggiuntive':'Ore',!daily)}{numberPart('minutes','Minuti')}</div>
        {tried&&errors.duration&&<p id={id+'-duration'} className="pc-service-error">{errors.duration}</p>}
        <p className="pc-service-hint">{v.kind==='variable'?'Indica quanto spazio riservare in agenda, anche se la prestazione ha una durata variabile.':'Il prezzo si riferisce all’intera durata.'}{duration!==null && ' Durata: '+durationLabel(duration)+'.'}</p>
      </fieldset>
      <fieldset><legend>Colore nel calendario</legend><div className="pc-service-palette">
        {[...servicePalette,...(oldColor?[[start.color,'Colore precedente']]:[])].map(([color,name])=><label key={color} className="pc-color-label" data-active={v.color===color}><input type="radio" name={id+'-color'} checked={v.color===color} onChange={()=>patch({color})}/><span className="pc-color-chip" aria-hidden="true" style={{backgroundColor:color}}/>{name}{v.color===color&&<Check size={16} aria-hidden="true"/>}</label>)}
      </div></fieldset>
      <label className="pc-service-check"><input type="checkbox" checked={v.active} disabled={!isBookableService(v.type)} onChange={e=>patch({active:e.target.checked})}/>Servizio attivo</label>
      <p className="pc-service-hint">{serviceSearchArea(v.type)}. {isBookableService(v.type)?'Le richieste sono disponibili solo per i servizi attivi di profili approvati.':'La categoria resta nello storico e non accetta nuove prenotazioni.'}</p>
    </fieldset>
    {error&&<p role="alert" className="pg-error">{error}</p>}
    {tried&&Object.values(errors).some(Boolean)&&<p role="alert" className="pc-service-error">Controlla i campi indicati prima di salvare.</p>}
    {confirmClose?<div className="pc-discard-box" role="group" aria-label="Modifiche non salvate"><p>Vuoi uscire senza salvare questo servizio?</p><button type="button" ref={keepButton} className="pg-primary" onClick={()=>{setConfirmClose(false);requestAnimationFrame(()=>closeButton.current?.focus());}}>Continua a modificare</button><button type="button" className="pg-secondary" onClick={onCancel}>Esci senza salvare</button></div>
      :<div className="pc-service-actions"><button disabled={busy} type="submit" className="pg-primary"><Save size={17} aria-hidden="true"/>{busy?'Salvataggio…':'Salva servizio'}</button><button type="button" ref={closeButton} className="pg-secondary" disabled={busy} onClick={()=>dirty?setConfirmClose(true):onCancel()}>Chiudi</button></div>}
  </form>;
}
