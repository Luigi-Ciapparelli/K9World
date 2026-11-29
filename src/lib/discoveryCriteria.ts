// URL state shared by the everyday, sport and exhibition directories.
export type Directory = 'daily' | 'sport' | 'exhibitions';
export type SearchSubject = 'all' | 'professional' | 'facility';
export type DirectorySort = 'name' | 'distance' | 'experience' | 'price';
export const EXPERIENCE_STEPS = [0, 10, 20] as const;
export const NO_PRICE_LIMIT = 200;
export const PRICE_STEPS = [25, 50, 80, 120] as const;

function numberParam(params: URLSearchParams, name: string, min: number, max: number) {
  const raw = params.get(name);
  if (raw === null || !raw.trim()) return null;
  const n = Number(raw);
  return Number.isFinite(n) && n >= min && n <= max ? n : null;
}

export function queryCoordinates(params: URLSearchParams) {
  const lat = numberParam(params, 'lat', -90, 90), lng = numberParam(params, 'lng', -180, 180);
  return lat !== null && lng !== null ? {lat, lng} : null;
}

export function readDirectoryFilters(params: URLSearchParams) {
  const subject = params.get('subject');
  const price = numberParam(params, 'max_price', 10, NO_PRICE_LIMIT);
  const experience = numberParam(params, 'experience_step', 0, EXPERIENCE_STEPS.length - 1);
  const sort = params.get('sort');
  return {
    subject: (subject === 'facility' || subject === 'professional' ? subject : 'all') as SearchSubject,
    price: price ?? NO_PRICE_LIMIT,
    experience: experience !== null && Number.isInteger(experience) ? experience : 0,
    sort: (sort === 'name' || sort === 'distance' || sort === 'experience' || sort === 'price' ? sort : null) as DirectorySort | null,
  };
}

/** A navigation tile may already carry type=trainer. Merely landing there is not a failed search. */
export function hasDirectoryIntent(params: URLSearchParams, directory: Directory) {
  const filters = readDirectoryFilters(params);
  const type = params.get('type');
  return params.get('cerca') === '1' || Boolean(params.get('address')?.trim() || queryCoordinates(params) ||
    (directory === 'sport' && params.get('discipline')) || (directory === 'daily' && (type === 'boarding' || ['hunting','livestock'].includes(params.get('training') ?? ''))) ||
    (directory === 'exhibitions' && type === 'handler') || filters.subject !== 'all' ||
    filters.price < NO_PRICE_LIMIT || filters.experience > 0);
}

export function changeDirectoryQuery(path: string, choices: Record<string,string | null>) {
  const [base, raw = ''] = path.split('?');
  const query = new URLSearchParams(raw);
  Object.entries(choices).forEach(([key,value]) => value === null ? query.delete(key) : query.set(key,value));
  return base + (query.size ? '?' + query.toString() : '');
}

type Municipality = {lat: number;lng: number};
/** Use a catalogue town, never a device's precise coordinates in a shareable URL. */
export function nearestMunicipality<T extends Municipality>(lat: number, lng: number, towns: T[]): T | null {
  const scale = Math.cos(lat * Math.PI / 180);
  let best: T | null = null, shortest = Infinity;
  for (const town of towns) {
    const d = (town.lat - lat) ** 2 + ((town.lng - lng) * scale) ** 2;
    if (d < shortest) {best = town; shortest = d;}
  }
  // Do not label a position outside the catalogue as the closest Italian town hundreds of km away.
  return shortest < (55 / 111) ** 2 ? best : null;
}
