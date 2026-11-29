import { useState } from 'react';
import { BookOpen, CalendarDays, HelpCircle, Dog, Home, LogOut, UserRound } from 'lucide-react';
import { useAuth } from '../lib/AuthContext';
import { useRouter } from '../lib/RouterContext';
import { RouteLink } from './RouteLink';
import { ThemeToggle } from './ThemeToggle';

const destinations = [
  { label: 'Inizio', to: '/owner', Icon: Home, matches: (p:string) => p === '/owner' },
  { label: 'I miei cani', to: '/owner/dogs', Icon: Dog, matches: (p:string) => p.startsWith('/owner/dogs') || p === '/owner/relationships' },
  { label: 'Prenotazioni', to: '/owner/bookings', Icon: CalendarDays, matches: (p:string) => p === '/owner/bookings' },
  { label: 'Lezioni', to: '/owner/passes', Icon: BookOpen, matches: (p:string) => ['/owner/passes','/owner/subscriptions'].includes(p) },
  { label: 'Profilo', to: '/account/contacts', Icon: UserRound, matches: (p:string) => p.startsWith('/account/') },
];

export function OwnerAreaNav() {
  const {profile, signOut} = useAuth();
  const {path, navigate} = useRouter();
  const [error,setError]=useState(''), [busy,setBusy]=useState(false);
  const current = path.split('?')[0];
  const leave = async () => {if(busy)return;setBusy(true);setError('');try{await signOut();navigate('/');}catch{setError('Non sei uscito. Controlla la connessione e riprova.');}finally{setBusy(false);}};
  return <header className="pc-site-header pc-owner-header">
    <div className="pc-owner-menubar"><RouteLink to="/" aria-label="PortaleCinofilo, pagina iniziale" className="pc-brand"><img src="/brand/portalecinofilo-mark.png" alt="" width="32" height="32"/><span>PortaleCinofilo</span></RouteLink>
      <span className="pc-area-name">Area cliente</span>
      <div className="pc-owner-tools"><ThemeToggle/><button type="button" aria-label="Aiuto nell’area cliente" aria-haspopup="dialog" onClick={e=>window.dispatchEvent(new CustomEvent('pc:help',{detail:e.currentTarget}))}><HelpCircle size={20} aria-hidden/></button><button type="button" disabled={busy} onClick={leave} aria-label="Esci dall’account"><LogOut size={19} aria-hidden/></button></div>
    </div>
    <nav className="pc-owner-tabs" aria-label="Area cliente">{destinations.map(({to,label,Icon,matches})=>{
      const active=matches(current);return <RouteLink to={to} key={to} className={active?'is-current':''} aria-current={active?(to===current?'page':'location'):undefined}><Icon size={19} aria-hidden/><span>{label}</span></RouteLink>;
    })}</nav>
    {profile && !profile.email_verified && current!=='/account/contacts' && <RouteLink to="/account/contacts" className="pc-verification-notice">Conferma la tua email per attivare le prenotazioni.</RouteLink>}
    {error&&<p role="alert">{error}</p>}
  </header>;
}
