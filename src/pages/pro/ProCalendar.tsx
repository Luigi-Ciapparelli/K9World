import '../../studio-tools.css';
import { useStudioAgenda } from '../../components/StudioAgendaContext';
import { RouteLink } from '../../components/RouteLink';
import { CalendarConnections } from '../../components/CalendarConnections';
import {shiftsForDay,type InstructorShifts} from '../../lib/instructorShifts';
import {absenceTimeLabel,type InstructorAbsence} from '../../lib/instructorTimeOff';
import { ManualAppointmentDialog } from '../../components/ManualAppointmentDialog';
import { useManualAppointments, type ManualAppointment } from '../../lib/manualAppointments';
import { BookingInstructor, InstructorLoadError } from '../../components/BookingInstructor';
import { useBookingInstructors, type CentreTeam } from '../../lib/centreTeam';
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { ClientPortrait, useClientPortraits } from '../../components/ClientPortrait';
import { CalendarDays, CalendarPlus, ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';
import { useAuth } from '../../lib/AuthContext';
import { useBookingDetails } from '../../lib/useBookingDetails';
import { useRouter } from '../../lib/RouterContext';
import { supabase } from '../../lib/supabase';
import { ProLayout } from './ProLayout';
import { StatusBadge } from '../owner/OwnerDashboard';
import { BookingConversation } from '../../components/BookingConversation';
import {
  acceptanceError, addDays, bookingOnDay, calendarDateTime, calendarTime, dayLabel,
  monthDays, romeDay, serviceColor, shiftMonth, type CalendarBooking, type Schedule,
} from '../../lib/professionalCalendar';

const button = 'rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-semibold disabled:cursor-wait disabled:opacity-50';
const primary = 'rounded-xl bg-emerald-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50';
const input = 'mt-1 block w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-stone-900';

export function ProCalendar() {
  const { user, profile } = useAuth();
  const {path}=useRouter();
  const creating = new URLSearchParams(path.split('?')[1]).get('new') === '1';
  return <ProLayout active={creating ? 'new-appointment' : 'calendar'}>{user && profile?.role === 'professional'
    ? <CalendarContent key={user.id} />
    : <p className="p-6">Accedi con il tuo account professionista per consultare il calendario.</p>}
  </ProLayout>;
}

function CalendarContent() {
  const { path, navigate } = useRouter();
  const eligibility = useStudioAgenda();
  const mayCreate = eligibility.status === 'done' && eligibility.step?.kind === 'ready';
  const { user } = useAuth();
  const creating = new URLSearchParams(path.split('?')[1]).get('new') === '1';
  const [editing, setEditing] = useState<ManualAppointment | undefined>();
  const openNew = () => { setEditing(undefined); navigate('/pro/calendar?new=1'); };
  const closeDialog = () => { setEditing(undefined); if (creating) navigate('/pro/calendar'); };
  const today = romeDay();
  const requestedDay = new URLSearchParams(path.split('?')[1] || '').get('giorno') || '';
  const validDay = /^20\d{2}-\d{2}-\d{2}$/.test(requestedDay) && Number.isFinite(Date.parse(requestedDay+'T12:00:00Z')) && addDays(requestedDay,0)===requestedDay;
  const initialDay = validDay ? requestedDay : today;
  const [month, setMonth] = useState(initialDay.slice(0, 7));
  const [selected, setSelected] = useState(initialDay);
  const [bookings, setBookings] = useState<CalendarBooking[]>([]);
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reload, setReload] = useState(0);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ error: boolean; text: string } | null>(null);
  const [service, setService] = useState('all');
  const [team, setTeam] = useState<CentreTeam | null>(null);
  const [teamError, setTeamError] = useState(false);
  const [instructor, setInstructor] = useState('all');
  const [absences, setAbsences] = useState<InstructorAbsence[]>([]);
  const [absenceError, setAbsenceError] = useState(false);
  const [absenceLoading, setAbsenceLoading] = useState(false);
  const [weekly,setWeekly]=useState<InstructorShifts|null>(null);
  const [weeklyError,setWeeklyError]=useState(false);
  const [weeklyLoading,setWeeklyLoading]=useState(false);
  const [showClosed, setShowClosed] = useState(false);
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [privateNote, setPrivateNote] = useState('');
  const [uncertainPeriod, setUncertainPeriod] = useState(false);
  const attempt = useRef<{ p_request_id: string; p_start_date: string; p_end_date: string; p_private_note: string } | null>(null);
  const lock = useRef(false);
  const mounted = useRef(false);
  const days = useMemo(() => monthDays(month), [month]);
  const from = days[0];
  const to = addDays(days[41], 1);
  const manual = useManualAppointments(user?.id, from, to, reload);
  const refresh = () => setReload((n) => n + 1);
  const instructors = useBookingInstructors(bookings.map(b => b.id), reload);

  useEffect(() => {
    let active = true;
    setTeamError(false);
    void (async () => {
      try {
        const {data, error} = await supabase.rpc('get_my_centre_team');
        if (error || typeof data?.enabled !== 'boolean' || !Array.isArray(data?.members)) throw error || new Error('Incomplete roster');
        if (active) {
          const current = data as CentreTeam;
          setTeam(current);
          setInstructor(value => current.enabled && (['all', 'unassigned'].includes(value) || current.members.some(m => m.id === value)) ? value : 'all');
        }
      } catch { if (active) { setTeamError(true); setTeam(null); setInstructor('all'); } }
    })();
    return () => { active = false; };
  }, [reload]);

  useEffect(() => {
    let active = true;
    setAbsences([]); setAbsenceError(false); setAbsenceLoading(false);
    if (!team?.enabled || ['all','unassigned'].includes(instructor)) return;
    setAbsenceLoading(true);
    void (async () => {
      try {
        const {data,error}=await supabase.rpc('get_instructor_time_off',{p_instructor_id:instructor,p_from:from,p_until:to});
        if(error)throw error;
        if(active)setAbsences(data||[]);
      }catch{if(active)setAbsenceError(true);}
      finally{if(active)setAbsenceLoading(false);}
    })();
    return()=>{active=false;};
  },[instructor,from,to,reload,team?.enabled]);

  useEffect(()=>{
    let active=true;setWeekly(null);setWeeklyError(false);setWeeklyLoading(false);
    if(!team?.enabled||['all','unassigned'].includes(instructor))return;
    setWeeklyLoading(true);
    void Promise.resolve(supabase.rpc('get_instructor_weekly_shifts',{p_instructor_id:instructor})).then(({data,error})=>{
      if(!active)return;if(error||!data||!Array.isArray(data.slots)){setWeeklyError(true);return;}setWeekly(data as InstructorShifts);
    }).catch(()=>{if(active)setWeeklyError(true);}).finally(()=>{if(active)setWeeklyLoading(false);});
    return()=>{active=false;};
  },[instructor,reload,team?.enabled]);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true); setLoadError(false); setBookings([]); setSchedule(null);
    void (async () => {
      try {
        const scheduleResult = await supabase.rpc('get_my_schedule', { p_from: from, p_to: to });
        if (scheduleResult.error || typeof scheduleResult.data?.paused !== 'boolean' || !Array.isArray(scheduleResult.data?.periods)) {
          throw scheduleResult.error || new Error('Incomplete schedule');
        }
        const rows: CalendarBooking[] = [];
        for (let offset = 0; ; offset += 200) {
          if (!active) return;
          const result = await supabase.rpc('get_my_booking_calendar', { p_from: from, p_to: to, p_limit: 200, p_offset: offset });
          if (result.error) throw result.error;
          const page = (result.data || []) as CalendarBooking[];
          rows.push(...page);
          if (page.length < 200) break;
        }
        if (active) {
          setBookings(Array.from(new Map(rows.map((row) => [row.id, row])).values()));
          setSchedule(scheduleResult.data as Schedule);
        }
      } catch { if (active) setLoadError(true); }
      finally { if (active) setLoading(false); }
    })();
    return () => { active = false; };
  }, [from, to, reload]);

  const instructorFilterReady = instructor === 'all' || (!instructors.loading && !instructors.error);
  const visible = bookings.filter((booking) => (showClosed || !['cancelled', 'declined'].includes(booking.status))
    && (service === 'all' || (booking.service_id || 'deleted') === service)
    && instructorFilterReady && (instructor === 'all' || (instructor === 'unassigned'
      ? instructors.rows[booking.id]?.can_assign && !instructors.rows[booking.id]?.instructor_id
      : instructors.rows[booking.id]?.instructor_id === instructor)));
  const visibleManual = manual.rows.filter(a => (service === 'all' || a.service_id === service)
    && (instructor === 'all' || (instructor === 'unassigned' ? !a.instructor_id : a.instructor_id === instructor)));
  const selectedManual = visibleManual.filter(a => bookingOnDay(a, selected));
  const monthEvents = [...visible.map(b => ({ ...b, label: [b.client_name,b.service_name,instructors.rows[b.id]?.instructor_name].filter(Boolean).join(' · '), key: 'web-'+b.id })),
    ...visibleManual.map(a => ({ ...a, label: [a.dog_label,a.service_name,a.instructor_name].filter(Boolean).join(' · '), key:'manual-'+a.id }))].sort((a,b)=>Date.parse(a.start_at)-Date.parse(b.start_at));
  const selectedBookings = visible.filter((booking) => bookingOnDay(booking, selected));
  const selectedBookingIds = selectedBookings.map(booking => booking.id);
  const portraits = useClientPortraits([], selectedBookingIds, reload);
  const details = useBookingDetails(selectedBookingIds, reload);
  const selectedPeriods = schedule?.periods.filter((period) => period.start_date <= selected && period.end_date >= selected) || [];
  const legend = Array.from(new Map([...bookings, ...manual.rows].map((booking) => [booking.service_id || 'deleted', booking])).entries());

  const perform = async (work: () => Promise<string>) => {
    if (lock.current || loading || !schedule) return;
    lock.current = true; setBusy(true); setNotice(null);
    try {
      const text = await work();
      if (mounted.current) setNotice({ error: false, text });
    } catch (error) {
      if (mounted.current) setNotice({ error: true, text: acceptanceError(error) });
    } finally {
      lock.current = false;
      if (mounted.current) { setBusy(false); refresh(); }
    }
  };
  const changeStatus = (id: string, status: 'accepted' | 'declined' | 'completed') => void perform(async () => {
    if (status === 'completed' && !confirm('Confermi che il servizio è stato effettivamente svolto? Non segnare come completata una mancata presenza.')) return 'Nessuna modifica effettuata.';
    const result = await supabase.rpc('change_booking_status', { p_booking_id: id, p_new_status: status });
    if (result.error) throw result.error;
    return status === 'accepted' ? 'Richiesta accettata.' : status === 'declined' ? 'Richiesta rifiutata.' : 'Appuntamento completato.';
  });
  const togglePause = () => void perform(async () => {
    const paused = !schedule?.paused;
    const result = await supabase.rpc('set_my_booking_pause', { p_paused: paused });
    if (result.error) throw result.error;
    return paused ? 'Nuove richieste sospese. Gli appuntamenti già presenti restano nel calendario.' : 'Ricezione delle nuove richieste riattivata.';
  });
  const addPeriod = async (event: FormEvent) => {
    event.preventDefault();
    if (lock.current || loading || !schedule) return;
    const request = attempt.current || { p_request_id: crypto.randomUUID(), p_start_date: startDate, p_end_date: endDate, p_private_note: privateNote.trim() };
    attempt.current = request;
    lock.current = true; setBusy(true); setNotice(null);
    try {
      const { data, error } = await supabase.rpc('add_my_time_off', request);
      if (error) throw error;
      if (!data?.[0]) throw new Error('Missing confirmation');
      if (!mounted.current) return;
      const count = Number(data[0].accepted_bookings);
      setNotice({ error: count > 0, text: count > 0
        ? `Indisponibilità registrata. Ci sono ${count} appuntamenti già accettati in questo periodo: restano confermati. Contatta i clienti per concordare eventuali cambiamenti.`
        : 'Indisponibilità registrata. Le nuove richieste e le accettazioni sovrapposte sono bloccate fino al termine del periodo.' });
      setMonth(request.p_start_date.slice(0, 7)); setSelected(request.p_start_date);
      setUncertainPeriod(false); setPrivateNote(''); attempt.current = null;
    } catch (error) {
      if (!mounted.current) return;
      const code = (error as { code?: string })?.code;
      const rejected = code === '22023' || code === '42501';
      if (rejected) attempt.current = null;
      setUncertainPeriod(!rejected);
      setNotice({ error: true, text: rejected
        ? 'Periodo non salvato. Controlla le date: massimo 366 giorni compresi e termine non già passato.'
        : 'Esito non confermato. Usa “Riprova lo stesso invio”: verrà conservato un solo periodo, anche se il primo invio è già arrivato.' });
    } finally {
      lock.current = false;
      if (mounted.current) { setBusy(false); refresh(); }
    }
  };
  const removePeriod = (id: string) => {
    if (!window.confirm('Rimuovere questa indisponibilità? Sarà nuovamente possibile ricevere e accettare richieste in queste date.')) return;
    void perform(async () => {
      const result = await supabase.rpc('remove_my_time_off', { p_period_id: id });
      if (result.error) throw result.error;
      return result.data ? 'Indisponibilità rimossa.' : 'Il periodo non è più presente. Calendario aggiornato.';
    });
  };
  const jump = (id: string) => {
    const target = document.getElementById(id);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'start' });
  };
  const moveDay = (day: string) => { setMonth(day.slice(0, 7)); setSelected(day); };
  const moveMonth = (amount: number) => {
    const next = shiftMonth(month, amount);
    setMonth(next); setSelected(`${next}-01`); setService('all');
  };

  return <div className="pg-agenda-page mx-auto max-w-7xl space-y-5 px-4 py-6 text-stone-900 sm:px-6">
    {(creating || editing) && <ManualAppointmentDialog key={editing?.id || 'new'} initial={editing} initialDay={selected} team={team} teamError={teamError} onClose={closeDialog}
      onSaved={(date, removed) => { closeDialog(); setSelected(date); setMonth(date.slice(0,7)); setService('all'); setInstructor('all'); setNotice({error:false,text:removed?'Appuntamento rimosso.':'Appuntamento salvato in agenda.'}); refresh(); }} />}
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div><p className="pc-kicker">La tua attività</p><h1 className="mt-2 text-3xl font-semibold">Calendario e disponibilità</h1>
        <p className="mt-2 text-sm text-stone-600">Impegni per servizio, richieste e periodi di assenza. Date e orari seguono l’ora italiana.</p></div>
      <div className="flex flex-wrap gap-2">{mayCreate ? <button type="button" className="pg-agenda-cta" onClick={openNew}><CalendarPlus size={19} /> Nuovo appuntamento</button> : eligibility.status === 'error' ? <button type="button" className={button} onClick={eligibility.retry}>Ricontrolla il profilo</button> : eligibility.step ? <RouteLink className={button} to={eligibility.step.to}>{eligibility.step.label}</RouteLink> : null}<button type="button" disabled={busy || loading} onClick={refresh} className={button}><RefreshCw className="mr-2 inline h-4 w-4" />Aggiorna</button>
        </div>
    </header>
    {eligibility.step && !mayCreate && <p className="text-sm" role="status">{eligibility.step.note}</p>}
    <nav className="pc-work-shortcuts" aria-label="Strumenti del calendario">
      <button type="button" onClick={() => jump('pc-calendar-filters')}>Filtri</button>
      <button type="button" onClick={() => jump('pc-calendar-month')}>Mese</button>
      <button type="button" onClick={() => navigate('/pro/settings?step=services')}>Servizi e colori</button>
      <button type="button" onClick={() => jump('pc-calendar-connections')}>Sincronizzazione</button>
      <button type="button" onClick={() => jump('pc-calendar-absence')}>Indisponibilità</button>
    </nav>
    {notice && <p role={notice.error ? 'alert' : 'status'} className={`rounded-2xl border p-4 text-sm ${notice.error ? 'border-amber-300 bg-amber-50 text-amber-950' : 'border-emerald-200 bg-emerald-50 text-emerald-950'}`}>{notice.text}</p>}
    {loadError && <div role="alert" className="rounded-2xl border border-rose-200 bg-white p-5"><p>Calendario non caricato. Riprova tra poco.</p><button type="button" onClick={refresh} className={`${button} mt-3`}>Riprova</button></div>}
    {manual.error && <p role="alert" className="pg-agenda-warning">Appuntamenti manuali non caricati. Verifica prima di considerare libero un orario. <button onClick={refresh}>Riprova agenda privata</button></p>}
    {manual.loading && <p role="status" className="text-sm">Caricamento appuntamenti manuali…</p>}
    <div className="pc-work-calendar">
    <section aria-label="Impegni del giorno" className="space-y-3">
      <div className="pc-work-day-heading"><p className="pc-kicker">Agenda del giorno</p>
        <div className="pc-work-day-controls"><button type="button" aria-label="Giorno precedente" className={button} onClick={() => moveDay(addDays(selected,-1))}><ChevronLeft size={17} /></button><button type="button" className={button} onClick={() => moveDay(today)}>Oggi</button><button type="button" aria-label="Giorno successivo" className={button} onClick={() => moveDay(addDays(selected,1))}><ChevronRight size={17} /></button></div>
      </div>
      <div className="pg-agenda-day"><h2 className="text-xl font-bold capitalize">{dayLabel(selected, true)}</h2>{mayCreate && <button type="button" className="pg-agenda-secondary" onClick={openNew}><CalendarPlus size={17} /> Aggiungi in questo giorno</button>}</div>
      {(loading || !instructorFilterReady) && <p role="status" className="text-sm">Caricamento delle prenotazioni del giorno…</p>}
      {weekly&&<div className="rounded-xl bg-stone-50 p-3 text-sm"><p className="font-semibold">Turni dell’istruttore · ora italiana</p><p className="mt-1">{weekly.enabled?(shiftsForDay(weekly.slots,selected).map(s=>`${s.start}–${s.end}`).join(' · ')||'Fuori turno per questo giorno'):'Nessun limite settimanale attivo'}</p><p className="mt-2">Le assenze restano valide. Le lezioni già fissate sono conservate.</p></div>}
      {absences.filter(p=>p.start_date<=selected&&p.end_date>=selected).length>0&&<div className="rounded-xl bg-amber-50 p-3 text-sm text-amber-950"><p className="font-semibold">Indisponibilità dell’istruttore selezionato</p><ul className="mt-2 space-y-1">{absences.filter(p=>p.start_date<=selected&&p.end_date>=selected).map((p,index)=><li key={index}>{absenceTimeLabel(p)}</li>)}</ul><p className="mt-2">Le lezioni già fissate restano confermate. Le schede segnalano quelle che si sovrappongono.</p></div>}
      {selectedPeriods.length > 0 && <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-950">Giorno segnato come indisponibile. Gli impegni già accettati restano confermati.</p>}
      {!loading && !loadError && instructorFilterReady && !manual.error && !manual.loading && !selectedManual.length && !selectedBookings.length && <p className="rounded-xl border border-stone-200 bg-white p-5 text-sm text-stone-600">Nessun impegno per questo giorno e questi filtri.</p>}
      {[...selectedBookings.map(booking=>({kind:'online' as const, booking, start:booking.start_at})), ...selectedManual.map(appointment=>({kind:'manual' as const, appointment, start:appointment.start_at}))].sort((a,b)=>Date.parse(a.start)-Date.parse(b.start)).map(entry => {
        if (entry.kind==='manual') { const a=entry.appointment; return <article key={'manual-'+a.id} className="pg-manual-card" style={{borderLeftColor:serviceColor(a.calendar_color)}}>
          <div><small>Segnato in agenda</small><h3>{a.service_name}{a.dog_label ? ' · '+a.dog_label : ''}</h3><p>{calendarDateTime(a.start_at)} – {calendarDateTime(a.end_at)}{a.instructor_name ? ' · '+a.instructor_name : ''}</p></div>
          <div className="flex flex-wrap items-center gap-2"><a href="/impara/esercizi" target="_blank" rel="noopener noreferrer" className="text-sm font-semibold underline">Apri gli esercizi pubblici</a><button type="button" className="pg-agenda-secondary" onClick={()=>setEditing(a)}>Modifica</button></div></article>; }
        const booking = entry.booking;
        const detail = details.rows[booking.id];
        return <article key={booking.id} className="rounded-2xl border border-stone-200 border-l-4 bg-white p-5" style={{ borderLeftColor: serviceColor(booking.calendar_color) }}>
        <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-bold flex items-center gap-3"><ClientPortrait src={portraits[booking.id]} name={booking.client_name} />{booking.client_name}</h3><p className="mt-1 text-sm">{booking.service_name}</p></div><StatusBadge status={booking.status} /></div>
        {detail ? (
          <div className="mt-2 break-words text-sm">
            <p><strong>{detail.dog_names.length > 1 ? 'Cani' : 'Cane'}:</strong> {detail.dog_names.join(', ') || 'Dato non disponibile'}</p>
            {detail.dogs_unavailable && detail.dog_names.length > 0 && <p>Alcuni nomi non sono disponibili per questa prenotazione.</p>}
          </div>
        ) : details.loading ? (
          <p className="mt-2 text-sm" role="status">Caricamento dati del cane.</p>
        ) : (
          <p className="mt-2 text-sm">Dati del cane non disponibili. <button type="button" className="underline" onClick={details.retry}>Riprova dettagli</button></p>
        )}
        <p className="mt-3 text-sm text-stone-600">{calendarDateTime(booking.start_at)} – {calendarDateTime(booking.end_at)} · {Number(booking.price || 0).toLocaleString('it-IT', { style: 'currency', currency: 'EUR' })}</p>
        <div className="mt-3 rounded-xl bg-stone-50 p-3"><p className="text-xs font-bold text-stone-600">Note del cliente</p><p className="mt-1 whitespace-pre-wrap break-words text-sm">{booking.notes?.trim() || 'Nessuna nota inserita.'}</p></div>
        <BookingInstructor row={instructors.rows[booking.id]} professional onSaved={instructors.reload} />
        <div className="mt-4 flex flex-wrap gap-2"><BookingConversation practiceLesson={booking.status === 'completed' && ['trainer','enci_course'].includes(booking.service_type)} bookingId={booking.id} professional requestNotes={booking.notes} />{booking.status === 'pending' && <><button type="button" disabled={busy} onClick={() => changeStatus(booking.id, 'accepted')} className={primary}>Accetta</button><button type="button" disabled={busy} onClick={() => changeStatus(booking.id, 'declined')} className={button}>Rifiuta</button></>}
          {booking.status === 'accepted' && <button type="button" disabled={busy} onClick={() => changeStatus(booking.id, 'completed')} className={primary}>Segna completata</button>}</div>
      </article>; })}
    </section>
    <div className="pc-work-month-column">
    <section id="pc-calendar-month" tabIndex={-1} aria-label="Calendario mensile" className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
        <h2 className="text-xl font-bold capitalize">{new Intl.DateTimeFormat('it-IT', { timeZone: 'UTC', month: 'long', year: 'numeric' }).format(new Date(`${month}-01T12:00:00Z`))}</h2>
        <div className="flex gap-2"><button type="button" disabled={busy} aria-label="Mese precedente" onClick={() => moveMonth(-1)} className={button}><ChevronLeft className="h-5 w-5" /></button>
          <button type="button" disabled={busy} aria-label="Mese successivo" onClick={() => moveMonth(1)} className={button}><ChevronRight className="h-5 w-5" /></button></div>
      </div>
      {(loading || !instructorFilterReady) && !visibleManual.length ? <p role="status" className="p-6 text-stone-600">{instructors.error ? 'Ripristina il caricamento degli istruttori o mostra tutti gli impegni.' : 'Caricamento impegni…'}</p> : <>
        <div className="grid grid-cols-7 border-t border-stone-200 bg-stone-50 text-center text-xs font-bold">{['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'].map((day) => <div key={day} className="py-2">{day}</div>)}</div>
        <div className="grid grid-cols-7">{days.map((day) => {
          const events = monthEvents.filter((booking) => bookingOnDay(booking, day));
          const dayAbsences = absences.filter(p=>p.start_date<=day&&p.end_date>=day);
          const instructorAbsent = dayAbsences.some(p=>!p.start_time);
          const instructorPartial = !instructorAbsent && dayAbsences.length>0;
            const blocked = schedule?.periods.some((period) => period.start_date <= day && period.end_date >= day);
          const selectedDay = day === selected;
          return <button type="button" key={day} onClick={() => moveDay(day)} aria-pressed={selectedDay}
            aria-label={`${dayLabel(day, true)}: ${events.length} impegni${blocked ? ', indisponibile' : ''}${instructorAbsent ? ', istruttore assente' : ''}${instructorPartial ? ', fasce orarie non disponibili' : ''}`}
            className={`min-w-0 border-t border-r border-stone-200 p-1 text-left align-top sm:p-2 ${selectedDay ? 'bg-emerald-50 ring-2 ring-inset ring-emerald-800' : blocked ? 'bg-amber-50' : 'bg-white'} ${day.slice(0, 7) !== month ? 'text-stone-400' : 'text-stone-900'}`}>
            <div className="pc-work-month-cell"><span className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-sm font-semibold ${day === today ? 'bg-emerald-900 text-white' : ''}`}>{Number(day.slice(-2))}</span>
              {blocked && <span className="block truncate text-[10px] font-bold text-amber-900" title="Indisponibile">Indisponibile</span>}
              {weekly?.enabled&&!shiftsForDay(weekly.slots,day).length&&<span className="block break-words rounded bg-stone-100 px-1 text-[10px] text-stone-700">Fuori turno</span>}
              {instructorAbsent && <span className="block break-words rounded bg-amber-100 px-1 text-[10px] text-amber-950">Istruttore assente</span>}
              {instructorPartial && <span className="block break-words rounded bg-amber-100 px-1 text-[10px] text-amber-950">Orari bloccati</span>}
              {events.slice(0, 3).map((booking) => <span key={booking.key} className="mt-1 block truncate border-l-4 pl-1 text-[10px] text-stone-800 sm:text-xs" style={{ borderLeftColor: serviceColor(booking.calendar_color) }}>
                {romeDay(booking.start_at) === day ? calendarTime(booking.start_at) : '↳'} <span className="hidden sm:inline">{booking.label}</span><span className="sm:hidden">{booking.service_name}</span>
              </span>)}
              {events.length > 3 && <span className="mt-1 block text-xs font-semibold text-stone-700">+{events.length - 3}</span>}
            </div>
          </button>;
        })}</div>
      </>}
    </section>
    </div>
    </div>
    <section aria-label="Filtri del calendario" id="pc-calendar-filters" tabIndex={-1} className="pc-card">
      <h2 className="px-4 pt-4 text-lg font-bold">Filtri del calendario</h2>
      <div className="flex flex-wrap items-end gap-4 border-t border-stone-100 px-4 py-3">
        <label className="text-sm font-semibold">Servizio<select value={service} onChange={(e) => setService(e.target.value)} className={input}><option value="all">Tutti i servizi</option>{legend.map(([id, booking]) => <option key={id} value={id}>{booking.service_name}</option>)}</select></label>
        {team?.enabled && <div className="min-w-0 max-w-full"><label htmlFor="calendar-instructor" className="text-sm font-semibold">Istruttore</label><select id="calendar-instructor" value={instructor} onChange={e => setInstructor(e.target.value)} disabled={loading || instructors.loading || instructors.error} className={`${input} max-w-full`}>
          <option value="all">Tutti gli impegni del centro</option><option value="unassigned">Lezioni accettate da assegnare</option>
          {team.members.map(member => <option key={member.id} value={member.id}>{member.display_name}{member.active ? '' : ' (inattivo)'}</option>)}
        </select></div>}
        <label className="flex items-center gap-2 pb-2 text-sm"><input type="checkbox" checked={showClosed} onChange={(e) => setShowClosed(e.target.checked)} />Mostra anche annullate e rifiutate</label>
      </div>
      {team?.enabled && <p className="px-4 pb-3 text-xs text-stone-600">Il filtro istruttore riguarda le lezioni assegnate. Colori per servizio e indisponibilità dell’intero centro restano visibili.</p>}
      {team?.enabled && <p className="px-4 pb-3 text-sm"><button className="underline" onClick={()=>navigate('/pro/team')}>Gestisci indisponibilità degli istruttori</button></p>}
      {weeklyLoading&&<p role="status" className="px-4 pb-3 text-sm">Caricamento turni…</p>}
      {weeklyError&&<p role="alert" className="px-4 pb-3 text-sm">Turni non caricati: non considerare libere le fasce senza lezioni. <button className="underline" onClick={refresh}>Riprova turni</button></p>}
      {absenceLoading && <p role="status" className="px-4 pb-3 text-sm">Caricamento assenze dell’istruttore…</p>}
      {absenceError && <p role="alert" className="px-4 pb-3 text-sm">Assenze dell’istruttore non caricate: non considerare libere le fasce senza lezioni. <button className="underline" onClick={refresh}>Riprova</button></p>}
      {teamError && <p role="alert" className="px-4 pb-3 text-sm">Elenco istruttori non caricato: sono mostrati tutti gli impegni. <button className="underline" onClick={refresh}>Riprova</button></p>}
      {instructors.error && <div className="px-4"><InstructorLoadError retry={instructors.reload} />{instructor !== 'all' && <button className="mb-3 underline text-sm" onClick={() => setInstructor('all')}>Mostra tutti gli impegni</button>}</div>}
      <div className="flex flex-wrap gap-x-4 gap-y-2 px-4 pb-4 text-xs">{legend.map(([id, booking]) => <span key={id} className="inline-flex items-center gap-1.5"><span className="h-3 w-3 rounded-full border border-stone-300" aria-hidden="true" style={{ backgroundColor: serviceColor(booking.calendar_color) }} />{booking.service_name}</span>)}</div>
    </section>
    <div id="pc-calendar-connections" tabIndex={-1}><CalendarConnections professional /></div>
    <section id="pc-calendar-absence" tabIndex={-1} aria-label="Ricezione delle richieste" className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-5">
      <div><h2 className="font-bold">{loading ? 'Caricamento disponibilità…' : schedule ? schedule.paused ? 'Nuove richieste sospese' : 'Ricezione richieste attiva' : 'Disponibilità non caricata'}</h2>
        <p className="mt-1 max-w-2xl text-sm text-stone-600">La sospensione dura fino alla riattivazione. Per un’assenza con termine automatico, aggiungi un periodo di indisponibilità. Gli appuntamenti accettati restano confermati.</p></div>
      <button type="button" disabled={busy || loading || !schedule} onClick={togglePause} className={primary}>{schedule?.paused ? 'Riattiva nuove richieste' : 'Sospendi nuove richieste'}</button>
    </section>
    <section className="rounded-2xl border border-stone-200 bg-white p-5">
      <h2 className="text-xl font-bold"><CalendarDays className="mr-2 inline h-5 w-5" />Periodi di indisponibilità</h2>
      <p className="mt-2 text-sm text-stone-600">Entrambe le date sono comprese. Il blocco termina a mezzanotte dopo l’ultimo giorno, secondo l’ora italiana. Eventuali appuntamenti già accettati restano confermati e vengono segnalati dopo il salvataggio.</p>
      <form onSubmit={(event) => void addPeriod(event)} className="mt-4">
        <fieldset disabled={busy || loading || !schedule || uncertainPeriod} className="grid gap-3 sm:grid-cols-2 disabled:opacity-60">
          <label className="text-sm font-semibold">Primo giorno<input type="date" required value={startDate} min={today} onChange={(e) => { setStartDate(e.target.value); if (e.target.value > endDate) setEndDate(e.target.value); }} className={input} /></label>
          <label className="text-sm font-semibold">Ultimo giorno<input type="date" required value={endDate} min={startDate || today} max={startDate ? addDays(startDate, 365) : undefined} onChange={(e) => setEndDate(e.target.value)} className={input} /></label>
          <label className="text-sm font-semibold sm:col-span-2">Promemoria privato (facoltativo)<input value={privateNote} maxLength={500} onChange={(e) => setPrivateNote(e.target.value)} placeholder="Visibile solo a te" className={input} /></label>
        </fieldset>
        <button type="submit" disabled={busy || loading || !schedule} className={`${primary} mt-4`}>{busy ? 'Aggiornamento…' : uncertainPeriod ? 'Riprova lo stesso invio' : 'Aggiungi indisponibilità'}</button>
      </form>
      <h3 className="mt-6 font-bold">Periodi che attraversano il mese visualizzato</h3>
      {schedule && !schedule.periods.length && <p className="mt-2 text-sm text-stone-600">Nessun periodo di indisponibilità in questa vista.</p>}
      <div className="mt-3 space-y-3">{schedule?.periods.map((period) => <div key={period.id} className="rounded-xl border border-stone-200 p-4">
        <p className="font-semibold">{dayLabel(period.start_date)} – {dayLabel(period.end_date)}</p>
        {period.private_note && <p className="mt-1 whitespace-pre-wrap break-words text-sm text-stone-600">{period.private_note}</p>}
        {period.accepted_bookings > 0 && <p className="mt-2 text-sm font-semibold text-amber-900">{period.accepted_bookings} appuntamenti già accettati da gestire con i clienti.</p>}
        <button type="button" disabled={busy || loading} onClick={() => removePeriod(period.id)} className={`${button} mt-3`}>Rimuovi indisponibilità</button>
      </div>)}</div>
    </section>
  </div>;
}
