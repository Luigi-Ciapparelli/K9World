import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Award, ChevronDown, HelpCircle, BookOpen, GraduationCap, LogOut, Menu, Search, Trophy, User, X } from 'lucide-react';
import { useAuth } from '../lib/AuthContext';
import { useRouter } from '../lib/RouterContext';
import { RouteLink } from './RouteLink';
import { ThemeToggle } from './ThemeToggle';
import '../public-entry.css';
import '../navigation-final.css';

export function Navbar() {
  const { user, profile, signOut } = useAuth();
  const { path, navigate } = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [logoutError, setLogoutError] = useState('');
  const [leaving, setLeaving] = useState(false);
  const header = useRef<HTMLElement>(null);
  const mobileButton = useRef<HTMLButtonElement>(null);
  const basePath = path.split('?')[0];
  const onPublicHome = basePath === '/';
  const authPage = ['/signin','/signup'].includes(basePath);
  const isPro = profile?.role === 'professional';
  const dashboard = profile?.role === 'admin' ? '/admin' : profile?.role === 'professional' ? '/pro' : '/owner';
  const close = () => {setMobileOpen(false);setExpanded(null);};

  useEffect(close, [path]);
  useEffect(() => {
    if (!mobileOpen && !expanded) return;
    const outside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!header.current?.contains(target)) close();
      else if (target instanceof Element && !target.closest('.pc-nav-group')) setExpanded(null);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (expanded) { header.current?.querySelector<HTMLButtonElement>('[aria-controls="pc-sub-'+expanded+'"]')?.focus(); setExpanded(null); }
      else {close();mobileButton.current?.focus();}
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [mobileOpen, expanded]);

  const leave = async () => {
    if (leaving) return;
    setLeaving(true); setLogoutError('');
    try { await signOut(); close(); navigate('/'); }
    catch { setLogoutError('Uscita non riuscita. Controlla la connessione e riprova.'); }
    finally { setLeaving(false); }
  };
  const links = [
    { to: '/search?type=trainer', label: 'Trova aiuto per il cane', icon: Search, active: basePath === '/search', kind: 'help', options: [['Addestratori','/search?type=trainer'],['Pensioni','/search?type=boarding'],['Toelettatura','/esposizioni?type=groomer'],['Handler per esposizioni','/esposizioni?type=handler'],['Allenamento sportivo','/sport']] },
    { to: '/impara', label: 'Impara', icon: BookOpen, active: basePath.startsWith('/impara') || ['/prima-del-cane','/scegliere-allevatore','/razze'].includes(basePath) || /^\/(razze|gruppi-fci)\//.test(basePath), kind: 'learn', options: [['Lezioni','/impara'],['Esercizi','/impara/esercizi'],['Razze e gruppi FCI','/razze'],['Prima del cane: il test','/prima-del-cane'],['Guida agli allevatori','/scegliere-allevatore']] },
    { to: '/sport', label: 'Sport cinofili', icon: Trophy, active: basePath === '/sport', kind: 'sport' },
    { to: '/esposizioni', label: 'Esposizioni', icon: Award, active: basePath === '/esposizioni', kind: 'sport' },
  ];

  if(authPage) return <header className="pc-site-header pc-auth-header"><div className="pc-auth-strip">
    <RouteLink to="/" className="pc-brand" aria-label="PortaleCinofilo, pagina iniziale"><img src="/brand/portalecinofilo-mark.png" width="32" height="32" alt=""/><span>PortaleCinofilo</span></RouteLink>
    <ThemeToggle/></div></header>;
  return (
    <header ref={header} className={`pc-site-header pc-public-header${onPublicHome ? ' pc-home-header' : ''}${mobileOpen ? ' is-open' : ''}`}>
      <div className="pc-header-top pc-entry-container">
        <RouteLink to="/" className="pc-brand" aria-label="PortaleCinofilo, pagina iniziale" onClick={close}>
          <img src="/brand/portalecinofilo-mark.png" alt="" width="40" height="40" />
          <span>PortaleCinofilo<small>Conoscere. Capire. Vivere insieme.</small></span>
        </RouteLink>
        <div className="pc-header-utilities">
          <button type="button" className="pc-icon-button pc-desktop-help" aria-label="Aiuto sul portale" aria-haspopup="dialog" onClick={e=>window.dispatchEvent(new CustomEvent('pc:help',{detail:e.currentTarget}))}><HelpCircle size={18} aria-hidden/></button><ThemeToggle />
          {!isPro && <RouteLink to="/become-pro" aria-label="Gestionale per professionisti" className="pc-pro-link" aria-current={basePath === '/become-pro' ? 'page' : undefined}>
            <GraduationCap size={17} aria-hidden="true" /> <span>Gestionale</span>
          </RouteLink>}
          {user ? <>
            <RouteLink to={dashboard} className="pc-account-link"><User size={17} aria-hidden="true" /><span>{isPro?'Il mio Studio':'La tua area'}</span></RouteLink>

            <button type="button" disabled={leaving} onClick={leave} className="pc-icon-button" aria-label="Esci dall’account"><LogOut size={19} /></button>
          </> : <>
            <RouteLink to="/signin" className="pc-login-link">Accedi</RouteLink>
            <RouteLink to="/signup" className="pc-register-link">Registrati</RouteLink>
          </>}
        </div>
        <div className="pc-mobile-controls">
          {onPublicHome && !isPro && <RouteLink to="/become-pro" onClick={close} className="pc-mobile-studio" aria-label="Gestionale per professionisti e centri">Gestionale</RouteLink>}
          <RouteLink to={user ? dashboard : '/signin'} className="pc-mobile-account" aria-label={isPro ? 'Il mio Studio' : user ? 'Apri la tua area' : 'Accedi'}>
            {user ? <User size={20} /> : <><span className="pc-login-word">Accedi</span><User className="pc-login-icon" size={19} aria-hidden="true" /></>}
          </RouteLink>
          <button ref={mobileButton} type="button" className="pc-icon-button" onClick={() => setMobileOpen(!mobileOpen)} aria-label={mobileOpen ? 'Chiudi menu' : 'Apri menu'} aria-expanded={mobileOpen} aria-controls="pc-primary-navigation">
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>
      {logoutError && <p role="alert" className="pc-entry-container py-3 text-sm text-rose-700">{logoutError}</p>}
      <nav id="pc-primary-navigation" aria-label="Navigazione principale" className="pc-primary-nav pc-entry-container">
        {links.map(({to,label,icon:Icon,active,kind,options}) => {
          const open=expanded===kind;
          return <div key={to} className={'pc-nav-group'+(active?' is-active':'')}>
            <div className="pc-nav-row"><RouteLink to={to} onClick={close} className={`pc-nav-tile pc-nav-${kind}${active?' is-current':''}`} aria-current={active?'page':undefined}>
              <Icon size={17} aria-hidden="true"/><span>{label}</span>{active && <span className="pc-active-mark" aria-hidden="true">✓</span>}
            </RouteLink>{options && <button type="button" className="pc-sub-toggle" aria-label={kind==='learn'?'Esplora Impara':'Scegli un servizio'} aria-expanded={open} aria-controls={'pc-sub-'+kind} onClick={()=>setExpanded(open?null:kind)}><ChevronDown size={15} aria-hidden="true"/></button>}</div>
            {options && <div id={'pc-sub-'+kind} className="pc-subnav" hidden={!open}>{options.map(([name,href])=><RouteLink to={href} key={href} onClick={close}>{name}</RouteLink>)}</div>}
          </div>;
        })}
        <div className="pc-mobile-extras">
          {!isPro && <RouteLink to="/become-pro" onClick={close} className="pc-pro-link"><GraduationCap size={18} aria-hidden="true" /> Gestionale per professionisti</RouteLink>}
          {user ? <>
            <RouteLink to={dashboard} onClick={close} className="pc-account-link"><User size={18} aria-hidden="true" /> {isPro?'Il mio Studio':'La tua area'}</RouteLink>
            <RouteLink to="/account/contacts" onClick={close} className="pc-pro-link">Profilo e recapiti</RouteLink>
            <button type="button" disabled={leaving} onClick={leave} className="pc-pro-link"><LogOut size={18} aria-hidden="true" /> Esci</button>
          </> : <RouteLink to="/signup" onClick={close} className="pc-register-link">Registrati</RouteLink>}
          <div className="pc-mobile-theme"><ThemeToggle /></div>
          <button type="button" className="pc-pro-link" onClick={()=>{close();window.dispatchEvent(new CustomEvent('pc:help',{detail:mobileButton.current}));}}>Aiuto</button>
        </div>
      </nav>
      {user && profile && !profile.email_verified && <RouteLink to="/account/contacts" className="pc-verification-notice">
        <AlertCircle size={16} aria-hidden="true" /><span>Conferma la tua email per attivare le prenotazioni.</span>
      </RouteLink>}
    </header>
  );
}
