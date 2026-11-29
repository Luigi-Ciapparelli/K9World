import { isBookableService } from './serviceCategories';
import { serviceColor } from './professionalCalendar';

export type StudioService = {
  id: string; name: string; service_type: string; price: number | string;
  duration_minutes: number; duration_kind: string; calendar_color?: string; active: boolean;
};
export const professionalActivities = [
  { id:'trainer', label:'Educazione e addestramento', example:'Lezione individuale' },
  { id:'boarding', label:'Pensione', example:'Pensione giornaliera' },
  { id:'handler', label:'Handler per esposizioni', example:'Preparazione al ring' },
  { id:'groomer', label:'Toelettatura', example:'Toelettatura e cura del mantello' },
] as const;
// A course is a service, not a fifth kind of professional.
export const serviceCategories = [...professionalActivities, { id:'enci_course', label:'Corso ENCI', example:'Corso di formazione' }] as const;
export const servicePalette = [
  ['#2563EB','Blu'], ['#166534','Bosco'], ['#7C3AED','Viola'], ['#B45309','Ambra'],
  ['#0E7490','Petrolio'], ['#9F1239','Bordeaux'], ['#57534E','Ardesia'], ['#9D174D','Lampone'],
] as const;
export const currency = (value: number) => value.toLocaleString('it-IT', {style:'currency',currency:'EUR'});
export type DurationParts = { days:string; hours:string; minutes:string };
export function durationParts(total: number, daily: boolean): DurationParts {
  return { days:daily ? String(Math.floor(total / 1440)) : '0',
    hours:String(daily ? Math.floor(total % 1440 / 60) : Math.floor(total / 60)), minutes:String(total % 60) };
}
export function durationMinutes(parts: DurationParts, daily: boolean): number | null {
  const values = [daily ? parts.days : '0', parts.hours, parts.minutes];
  if (!values.every(s => /^\d*$/.test(s))) return null;
  const [days, hours, minutes] = values.map(v=>Number(v || 0));
  if (minutes>59 || (daily && hours>23)) return null;
  const total=days*1440+hours*60+minutes;
  return Number.isSafeInteger(total) && total>=1 && total<=525600 ? total : null;
}
export function durationLabel(total: number) {
  if (!Number.isInteger(total) || total < 1) return 'Durata non indicata';
  const {days,hours,minutes} = durationParts(total,true);
  return [[Number(days),'giorno','giorni'],[Number(hours),'ora','ore'],[Number(minutes),'minuto','minuti']]
    .filter(([n])=>Number(n)>0).map(([n,s,p])=>`${n} ${n===1?s:p}`).join(' e ');
}
export function readServicePrice(value: string) {
  if (!/^\d+(?:[.,]\d{1,2})?$/.test(value.trim())) return null;
  const price=Number(value.trim().replace(',','.'));
  return Number.isFinite(price) && price<=100000 ? price : null;
}
export function newStudioService(type:string, id:string): StudioService {
  const category=isBookableService(type)?type:'trainer', daily=category==='boarding';
  return {id,name:'',service_type:category,price:'',duration_minutes:daily?1440:60,duration_kind:daily?'daily':'hourly',
    calendar_color:daily?'#7C3AED':'#2563EB',active:true};
}
export const formColor = (service:StudioService) => serviceColor(service.calendar_color).toUpperCase();
