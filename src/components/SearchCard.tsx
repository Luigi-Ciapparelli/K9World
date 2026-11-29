import { useCallback, useEffect, useId, useMemo, useRef, useState, type Ref } from 'react';
import '../discovery.css';
import { useComboboxDismiss } from '../lib/useComboboxDismiss';
import { useVisibleOption } from '../lib/useVisibleOption';
import { nearestMunicipality, queryCoordinates } from '../lib/discoveryCriteria';
import {
  Home,
  Check,
  Award,
  MapPin,
  Search,
  Scissors,
  GraduationCap,
  Navigation,
} from 'lucide-react';
import { readTrainingFocus, TRAINING_ACTIVITIES, type TrainingFocus } from '../lib/trainerSpecializations';
import { useSportDisciplines } from '../lib/sportSearch';
import { useRouter } from '../lib/RouterContext';
import { cityLabel, loadItalianCities, normalizeCitySearch, type ItalianCity } from '../lib/italianCities';
import type { ServiceCategoryType } from '../lib/serviceCategories';

const dailyServices: Array<{ id: ServiceCategoryType; label: string; icon: typeof Home }> = [
  { id: 'trainer', label: 'Addestratori', icon: GraduationCap },
  { id: 'boarding', label: 'Pensioni', icon: Home },
];
const exhibitionServices: typeof dailyServices = [
  { id: 'groomer', label: 'Toelettatura', icon: Scissors },
  { id: 'handler', label: 'Handler per esposizioni', icon: Award },
];

// ECOSYSTEM_PASS_V1
export function SearchCard({ compact = false, sport = false, exhibitions = false, cityInputRef }: { compact?: boolean; sport?: boolean; exhibitions?: boolean; cityInputRef?: Ref<HTMLInputElement> }) {
  const services = exhibitions ? exhibitionServices : dailyServices;
  const catalog = useSportDisciplines(sport);
  const [discipline, setDiscipline] = useState('');
  const [trainingFocus, setTrainingFocus] = useState<TrainingFocus>('companion');
  const { path, navigate } = useRouter();
  const [service, setServizio] = useState<ServiceCategoryType>(exhibitions ? 'groomer' : 'trainer');
  const [address, setAddress] = useState('');
  const geoRequest = useRef<symbol | null>(null);
  const [locationMessage, setLocationMessage] = useState('');
  const [locationLoading, setLocationLoading] = useState(false);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [highlight, setHighlight] = useState(-1);
  const optionsId = useId() + '-cities';
  const [cities, setCities] = useState<ItalianCity[]>([]);
  const [selectedCity, setSelectedCity] = useState<ItalianCity | null>(null);
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lng: number } | null>(null);

  const params = new URLSearchParams(path.split('?')[1] || '');
  const currentType = params.get('type'), nextAddress = params.get('address') || '', currentDiscipline = params.get('discipline') || '';
  const focusId = params.get('training'), point = queryCoordinates(params), lat = point?.lat, lng = point?.lng;
  useEffect(() => {
    setServizio(sport ? 'trainer' : services.find(s => s.id === currentType)?.id || (exhibitions ? 'groomer' : 'trainer'));
    setDiscipline(currentDiscipline);
    setTrainingFocus(readTrainingFocus(focusId) || 'companion');
    setAddress(nextAddress);setSelectedCity(null);
    setGpsCoords(lat !== undefined && lng !== undefined ? {lat,lng} : null);
    setSuggestionsOpen(false);setHighlight(-1);
    setLocationMessage(''); setLocationLoading(false);
    return () => { geoRequest.current = null; };
  }, [sport, exhibitions, services, currentType, currentDiscipline, focusId, nextAddress, lat, lng]);

  useEffect(() => {
    let active = true;

    loadItalianCities()
      .then((data) => {
        if (active) setCities(data);
      })
      .catch((error) => {
        console.error('Errore caricamento comuni italiani:', error);
      });

    return () => {
      active = false;
    };
  }, []);

  const suggestions = useMemo(() => {
    const needle = normalizeCitySearch(address);

    if (needle.length < 2 || selectedCity || gpsCoords) return [];

    return cities
      .filter((city) =>
        normalizeCitySearch(
          `${city.name} ${city.province} ${city.region}`
        ).includes(needle)
      )
      .sort((a, b) => {
        const aStarts = normalizeCitySearch(a.name).startsWith(needle);
        const bStarts = normalizeCitySearch(b.name).startsWith(needle);

        if (aStarts !== bStarts) return aStarts ? -1 : 1;
        return a.name.localeCompare(b.name, 'it');
      })
      .slice(0, 8);
  }, [address, cities, selectedCity, gpsCoords]);

  const listOpen = suggestionsOpen && suggestions.length > 0;
  const activeId = listOpen && suggestions[highlight] ? optionsId + '-' + suggestions[highlight].code : undefined;
  const cityField = useRef<HTMLDivElement>(null);
  const dismissCities = useCallback(() => { setSuggestionsOpen(false); setHighlight(-1); }, []);
  useComboboxDismiss(suggestionsOpen, cityField, dismissCities);
  useVisibleOption(activeId);

  const selectSuggestion = (city: ItalianCity) => {
    geoRequest.current = null;
    setAddress(cityLabel(city));setSelectedCity(city);setGpsCoords(null);
    setSuggestionsOpen(false);setHighlight(-1);setLocationMessage('');setLocationLoading(false);
  };

  const handleCerca = (focusOverride?: TrainingFocus) => {
    setSuggestionsOpen(false);setHighlight(-1);
    let city = selectedCity;
    if (!city && address.trim()) {
      const needle = normalizeCitySearch(address);
      const matching = cities.filter(c => normalizeCitySearch(cityLabel(c)) === needle || normalizeCitySearch(c.name) === needle);
      city = matching.length === 1 ? matching[0] : null;
    }

    const coords =
      gpsCoords ||
      (city ? { lat: city.lat, lng: city.lng } : null);

    const params = new URLSearchParams({
      type: sport || focusOverride ? 'trainer' : service,
      cerca: '1',
    });
    if (address.trim()) params.set('address', address.trim());

    const currentParams = path.includes('?')
      ? new URLSearchParams(path.split('?')[1])
      : new URLSearchParams();
    ['source', 'topic', 'intent', 'subject', 'max_price', 'experience_step', 'sort'].forEach((key) => {
      const value = currentParams.get(key);
      if (value) params.set(key, value);
    });

    if (coords) {
      params.set('lat', String(coords.lat));
      params.set('lng', String(coords.lng));
    }

    if (!sport && !exhibitions && (focusOverride || service === 'trainer')) {
      const focus = focusOverride || trainingFocus;
      if (focus !== 'companion') params.set('training', focus);
    }
    if (sport && discipline) params.set('discipline', discipline);
    if (sport) params.set('context', 'sport');
    if (exhibitions) params.set('context', 'exhibitions');
    navigate(`${sport ? '/sport' : exhibitions ? '/esposizioni' : '/search'}?${params.toString()}`);
  };

  const handleUseLocation = () => {
    const sequence = Symbol(); geoRequest.current = sequence;
    if (!navigator.geolocation) {
      setLocationMessage('La posizione non è disponibile. Puoi scrivere il comune.'); return;
    }
    setLocationLoading(true);setLocationMessage('');setSuggestionsOpen(false);setHighlight(-1);
    navigator.geolocation.getCurrentPosition(async pos => {
      try {
        const catalogue = cities.length ? cities : await loadItalianCities();
        if (sequence !== geoRequest.current) return;
        const nearest = nearestMunicipality(pos.coords.latitude, pos.coords.longitude, catalogue);
        if (!nearest) {setLocationMessage('Non trovo un comune italiano vicino. Scrivi la città in cui vuoi cercare.');return;}
        setSelectedCity(nearest);setGpsCoords(null);setAddress(cityLabel(nearest));
        setLocationMessage('Comune individuato. La ricerca parte dal centro del comune.');
      } catch {
        if (sequence === geoRequest.current) setLocationMessage('Non riesco a trovare il comune. Scrivi la città e premi Cerca.');
      } finally {if (sequence === geoRequest.current) setLocationLoading(false);}
    }, () => {
      if (sequence !== geoRequest.current) return;
      setLocationLoading(false); setLocationMessage('Posizione non disponibile. Inserisci il comune e premi Cerca.');
    }, {enableHighAccuracy: true, maximumAge: 0, timeout: 10000});
  };

  return (
    <form role="search" aria-label={sport ? 'Ricerca per disciplina' : exhibitions ? 'Ricerca per esposizioni' : 'Ricerca di aiuto per il cane'}
      onSubmit={e => {e.preventDefault(); handleCerca();}} className={`pc-card pc-discovery-search ${compact ? 'p-4 md:p-5' : 'p-5 md:p-6'}`}>
      {sport ? <div className="mb-4">
        <label htmlFor="sport-discipline" className="block text-sm font-bold mb-2">Disciplina sportiva</label>
        {catalog.error ? <div role="alert"><p>{catalog.error}</p><button type="button" className="underline mt-2" onClick={catalog.retry}>Riprova</button></div>
          : <select id="sport-discipline" value={discipline} disabled={catalog.loading}
              onChange={e => setDiscipline(e.target.value)} className="w-full rounded-xl border border-[var(--pc-line)] bg-[var(--pc-paper)] p-3 text-[var(--pc-ink-950)]">
              <option value="">{catalog.loading ? 'Caricamento discipline…' : 'Tutte le discipline'}</option>
              {discipline && !catalog.loading && !catalog.disciplines.some(d => d.id === discipline) && <option value={discipline}>Disciplina non disponibile</option>}
              {catalog.disciplines.map(d => <option key={d.id} value={d.id}>{d.label}</option>)}
            </select>}
        {catalog.disciplines.find(d => d.id === discipline)?.description && <p className="mt-2 text-sm text-[var(--pc-muted-600)]">{catalog.disciplines.find(d => d.id === discipline)?.description}</p>}
      </div> : <>
      <p className="text-sm font-bold text-[var(--pc-ink-950)] mb-2">
        Servizio
      </p>

      <div className="grid grid-cols-2 gap-2 mb-4">
        {services.map((s) => {
          const Icon = s.icon;
          const active = service === s.id;

          return (
            <button
              key={s.id}
              type="button"
              onClick={() => { setServizio(s.id); setTrainingFocus('companion'); }}
              aria-pressed={active}
              className={`flex flex-col items-center justify-center gap-1.5 py-3 rounded-xl border-2 transition ${
                active
                  ? 'border-[var(--pc-forest-700)] bg-[var(--pc-forest-100)] text-[var(--pc-forest-900)]'
                  : 'border-[var(--pc-line)] hover:border-[var(--pc-forest-700)] text-[var(--pc-ink-800)]'
              }`}
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              <span className="inline-flex items-center gap-1 text-sm font-semibold">{active && <Check size={15} aria-hidden="true"/>}{s.label}</span>
            </button>
          );
        })}
      </div>

      </>}

      {!sport && !exhibitions && service === 'trainer' && trainingFocus !== 'companion' && <div className="mb-4">
        <p className="font-semibold">{TRAINING_ACTIVITIES.find(item => item.id === trainingFocus)?.label}</p>
        <button type="button" onClick={() => handleCerca('companion')} className="text-sm underline min-h-[44px] text-[var(--pc-forest-700)]">Torna all’educazione quotidiana</button>
      </div>}
      <label htmlFor="search-address" className="pc-search-city-label">Città o zona <span>(facoltativa)</span></label>
      <div className="pc-search-fields">
        <div className="pc-search-city-group" ref={cityField}>
          <div className="pc-search-city-field"><MapPin aria-hidden="true" size={18}/>
            <input id="search-address" ref={cityInputRef} name="address" type="text" autoComplete="off"
              role="combobox" aria-autocomplete="list" aria-expanded={listOpen} aria-controls={optionsId}
              aria-activedescendant={activeId}
              placeholder="Es. Rimini" value={address} maxLength={120}
              onChange={e => {geoRequest.current = null;setAddress(e.target.value);setSelectedCity(null);setGpsCoords(null);setLocationLoading(false);setLocationMessage('');setSuggestionsOpen(true);setHighlight(-1);}}
              onKeyDown={e => {
                if (e.nativeEvent.isComposing) return;
                if (e.key==='Escape' && listOpen) {e.preventDefault();e.stopPropagation();setSuggestionsOpen(false);setHighlight(-1);return;}
                if (e.key==='ArrowDown' || e.key==='ArrowUp') {
                  if (address.trim().length<2 || selectedCity || gpsCoords) return;
                  e.preventDefault();setSuggestionsOpen(true);
                  if (suggestions.length) setHighlight(i => e.key==='ArrowDown' ? (i+1)%suggestions.length : (i<1?suggestions.length-1:i-1));
                } else if (e.key==='Enter' && activeId) {
                  e.preventDefault();selectSuggestion(suggestions[highlight]);
                }
              }} />
          </div>
          <ul id={optionsId} hidden={!listOpen} role="listbox" className="pc-city-options" aria-label="Comuni suggeriti">
            {suggestions.map((city, i) => <li key={city.code} role="option" id={optionsId+'-'+city.code} aria-selected={highlight===i}
              onMouseDown={e=>e.preventDefault()} onClick={() => selectSuggestion(city)}>
              <strong>{city.name}</strong> <span>({city.province}) · {city.region}</span>
            </li>)}
          </ul>
        </div>
        <button type="submit" className="pc-btn pc-btn-primary pc-search-submit"><Search size={18} aria-hidden="true" />{sport ? 'Trova addestratore per disciplina' : 'Cerca'}</button>
      </div>
      <div className="pc-search-position">
        <button type="button" onClick={handleUseLocation} disabled={locationLoading}><Navigation size={15} aria-hidden="true"/>Usa la mia posizione</button>
        <span aria-live="polite">{locationLoading ? 'Rilevamento in corso…' : locationMessage}</span>
      </div>
      {!sport && !exhibitions && service === 'trainer' && <details className="pc-search-specialisms">
        <summary>Attività con bestiame o cani da caccia</summary>
        <div>{TRAINING_ACTIVITIES.filter(item => item.id !== 'companion').map(item => <button key={item.id} type="button"
          aria-pressed={trainingFocus === item.id} onClick={() => handleCerca(item.id)}>{item.label}</button>)}</div>
      </details>}

    </form>
  );
}
