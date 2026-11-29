import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { loadFciBreeds, normalizeBreedSearch, mixedBreedName, type FciBreed } from '../lib/fciBreeds';
import { useComboboxDismiss } from '../lib/useComboboxDismiss';
import { useVisibleOption } from '../lib/useVisibleOption';
import '../breed-field.css';

type Props = {
  id: string;
  label: string;
  value: string;
  selectedSlug?: string | null;
  onChange: (name: string, breed: FciBreed | null) => void;
};

export function BreedField({ id, label, value, selectedSlug, onChange }: Props) {
  const [breeds, setBreeds] = useState<FciBreed[]>([]);
  const [catalog, setCatalog] = useState<'loading' | 'ready' | 'unavailable'>('loading');
  const [attempt, setAttempt] = useState(0);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const field = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let current = true;
    setCatalog('loading');
    loadFciBreeds().then(rows => {
      if (current) { setBreeds(rows); setCatalog('ready'); }
    }, () => { if (current) setCatalog('unavailable'); });
    return () => { current = false; };
  }, [attempt]);

  const query = normalizeBreedSearch(value);
  const matches = query.length >= 2 ? breeds.filter(breed => normalizeBreedSearch(breed.name).includes(query))
    .sort((a, b) => Number(normalizeBreedSearch(b.name).startsWith(query)) - Number(normalizeBreedSearch(a.name).startsWith(query))
      || a.name.localeCompare(b.name, 'it')).slice(0, 12) : [];
  const options: (FciBreed | null)[] = [...matches, null];
  const selected = selectedSlug ? breeds.find(item => item.slug === selectedSlug) : null;
  const activeId = open && active >= 0 && active < options.length ? id + '-option-' + active : undefined;
  const hint = catalog === 'loading' ? 'Caricamento del catalogo FCI…'
    : catalog === 'unavailable' ? 'Il catalogo FCI non è disponibile.'
    : query.length < 2 ? 'Scrivi almeno due lettere per cercare una razza.'
    : matches.length ? '' : 'Nessuna razza FCI trovata.';

  useVisibleOption(activeId);

  const close = useCallback(() => { setOpen(false); setActive(-1); }, []);
  useComboboxDismiss(open, field, close);
  function choose(breed: FciBreed | null) {
    onChange(breed?.name ?? mixedBreedName, breed);
    close();
  }
  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'Escape' && open) {
      event.preventDefault();
      event.stopPropagation();
      close();
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
      setActive(event.key === 'ArrowDown' ? (active + 1) % options.length : active <= 0 ? options.length - 1 : active - 1);
    } else if (event.key === 'Enter' && activeId) {
      event.preventDefault();
      choose(options[active]);
    }
  }

  return <div className="pc-breed-field" ref={field} onBlur={event => {
    if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
    if (selectedSlug || value === mixedBreedName) return;
    if (query === 'meticcio') onChange(mixedBreedName, null);
    else {
      const exact = breeds.find(item => normalizeBreedSearch(item.name) === query);
      if (exact) onChange(exact.name, exact);
    }
  }}>
    <label htmlFor={id}>{label}</label>
    <input id={id} ref={input} type="text" role="combobox" required autoComplete="off"
      aria-autocomplete="list" aria-controls={id + '-list'} aria-expanded={open} aria-activedescendant={activeId}
      value={value} placeholder="Razza, es. Rottweiler" onFocus={() => setOpen(true)}
      onChange={event => {
        const text = event.target.value;
        const exact = breeds.find(breed => normalizeBreedSearch(breed.name) === normalizeBreedSearch(text));
        onChange(text, exact ?? null);
        setOpen(true); setActive(-1);
      }} onKeyDown={onKeyDown} />
    <div className="pc-breed-popup" hidden={!open}>
      {hint && <p role="status">{hint}</p>}
      <ul id={id + '-list'} role="listbox" aria-label="Razze suggerite">
        {options.map((breed, index) => <li key={breed?.slug ?? 'mixed'} id={id + '-option-' + index} role="option"
          aria-selected={active === index} onMouseDown={event => event.preventDefault()} onClick={() => choose(breed)}>
          <strong>{breed?.name ?? mixedBreedName}</strong>
          <small>{breed ? 'Gruppo FCI ' + breed.fciGroup + ' · ' + breed.fciGroupName : 'Nessun gruppo FCI'}</small>
        </li>)}
      </ul>
      {catalog === 'unavailable' && <button type="button" onClick={() => { setAttempt(n => n + 1); input.current?.focus(); }}>Riprova a caricare le razze</button>}
    </div>
    {selected && !open && <p className="pc-breed-group">Gruppo FCI {selected.fciGroup} · {selected.fciGroupName}</p>}
  </div>;
}
