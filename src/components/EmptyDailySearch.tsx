import { useEffect, useState, type ReactNode } from 'react';
import { cityLabel, loadItalianCities, normalizeCitySearch, type ItalianCity } from '../lib/italianCities';
import { PRIVACY_CONTACT as editorialEmail } from '../lib/legalNotices';
import { RouteLink } from './RouteLink';

type Props = {
  service: 'trainer' | 'boarding';
  address: string | null;
  onChangeZone: () => void;
  lessonReturn?: ReactNode;
};

function municipalityLabel(cities: ItalianCity[], address: string | null) {
  const query = normalizeCitySearch(address ?? '');
  if (!query) return '';
  const qualified = cities.find(city => normalizeCitySearch(cityLabel(city)) === query);
  if (qualified) return cityLabel(qualified);
  return cities.find(city => normalizeCitySearch(city.name) === query)?.name ?? '';
}

export function EmptyDailySearch({ service, address, onChangeZone, lessonReturn }: Props) {
  const [cities, setCities] = useState<ItalianCity[]>([]);
  useEffect(() => {
    if (!address?.trim()) return;
    let active = true;
    loadItalianCities().then(result => {
      if (active) setCities(result);
    }).catch(() => {
      // The draft can also be completed by hand when the list of towns is unavailable.
    });
    return () => { active = false; };
  }, [address]);

  const town = municipalityLabel(cities, address);
  const serviceName = service === 'trainer' ? 'educazione e addestramento' : 'pensione per cani';
  const subject = `Richiesta di informazioni: ${serviceName}${town ? ` a ${town}` : ''}`;
  const body = [
    'Buongiorno,',
    `cerco un servizio di ${serviceName}.`,
    `Comune: ${town || '[scrivi il tuo comune]'}`,
    'Sapete indicarmi se ci sono professionisti che coprono questa zona?',
    'Grazie.',
  ].join('\r\n');
  const draft = `mailto:${editorialEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return <section className="pc-card pc-no-results" aria-label="Nessun risultato">
    <h3>Nessun risultato per {serviceName}{town && ` a ${town}`}</h3>
    <p>Puoi chiedere informazioni alla redazione di PortaleCinofilo. Si aprirà una bozza nella tua app di posta, indirizzata a <span className="inline-block max-w-full break-words">{editorialEmail}</span>.</p>
    <div>
      <a className="pc-btn pc-btn-primary" href={draft}>Scrivi alla redazione</a>
      {lessonReturn}
      <button type="button" className="pc-btn pc-btn-secondary" onClick={onChangeZone}>Cambia zona</button>
      {!lessonReturn && <RouteLink to="/impara" className="underline">Esplora Impara</RouteLink>}
    </div>
  </section>;
}
