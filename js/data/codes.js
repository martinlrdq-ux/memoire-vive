// Ce qu'on retient dans « Code secret » : des numéros comme on en croise vraiment en France.
// Portables en 06 ou 07 (10 chiffres), plaques AB-123-CD, codes de porte, d'alarme ou de casier.
// Un secret = { context, parts: [{ kind, v, label }] } ; v sans espaces ni tirets.
import { pick, sample } from '../core/store.js';
import { NAMES_F, NAMES_M } from './people.js';

const digit = (from = 0, to = 9) => from + Math.floor(Math.random() * (to - from + 1));
const digits = (n) => Array.from({ length: n }, (_, i) => digit(i ? 0 : 1)).join('');

// 06 puis n'importe quoi, ou 07 suivi de 3 à 8 : les tranches de portables réellement attribuées.
export const phone = () => (Math.random() < 0.6 ? `06${digit(1)}` : `07${digit(3, 8)}`) + Array.from({ length: 7 }, () => digit()).join('');

// Plaque française depuis 2009 : deux lettres, trois chiffres, deux lettres. Jamais I, O ni U (confondus avec 1, 0 et V),
// jamais SS ; les premières lettres vont de A à G, comme les voitures qui roulent aujourd'hui.
const PLATE_LETTERS = [...'ABCDEFGHJKLMNPQRSTVWXYZ'];
export function plate() {
  let end;
  do end = pick(PLATE_LETTERS) + pick(PLATE_LETTERS); while (end === 'SS');
  return pick([...'ABCDEFG']) + pick(PLATE_LETTERS) + String(digit(1, 999)).padStart(3, '0') + end;
}

const isPlate = (v) => /^[A-Z]{2}\d{3}[A-Z]{2}$/.test(v);

// Une vraie plaque tapée dans « Ma vie », quels que soient les tirets et les majuscules ; null sinon.
export function plateOf(s) {
  const v = String(s).toUpperCase().replace(/[\s-]/g, '');
  return isPlate(v) ? v : null;
}

// Les blocs habituels : AB-123-CD, 06 12 34 56 78.
export const codeSep = (v, i) => (isPlate(v) ? (i === 2 || i === 5 ? '-' : '') : i && i % 2 === 0 ? ' ' : '');
export const formatCode = (v) => [...v].map((c, i) => codeSep(v, i) + c).join('');

// « de Paul », « d’Armand », « de Hugo » : l'élision devant une voyelle.
const of = (name) => (/^[AEIOUÉÈÊÎ]/.test(name) ? `d’${name}` : `de ${name}`);

const SIX = [
  () => `Le code du casier ${of(pick(NAMES_F))}`,
  () => `Le numéro d’adhérent ${of(pick(NAMES_M))} à la médiathèque`,
  () => 'Le code de l’alarme du bureau',
  () => 'Le code du portail de la maison de vacances',
  () => 'Le numéro de ton dossier à la mairie',
  () => 'Le code du coffre de la chambre d’hôtel',
];

const tel = (name) => ({ kind: 'tel', v: phone(), label: name });
const people = (n) => sample([...new Set([...NAMES_F, ...NAMES_M])], n);

export function makeSecret(n) {
  const r = Math.random();
  if (n < 10) {
    if (r < 0.4) return { context: `La plaque de la voiture ${of(pick(NAMES_M.concat(NAMES_F)))}`, parts: [{ kind: 'plaque', v: plate() }] };
    return { context: pick(SIX)(), parts: [{ kind: 'code', v: digits(n) }] };
  }
  if (n < 20) {
    const [a] = people(1);
    if (r < 0.65) return { context: `Le portable ${of(a)}`, parts: [{ kind: 'tel', v: phone() }] };
    return { context: `La voiture ${of(a)}, au parking`, parts: [{ kind: 'plaque', v: plate(), label: 'La plaque' }, { kind: 'code', v: digits(4), label: 'Le code du parking' }] };
  }
  if (n < 30 && r < 0.3) return { context: 'Les plaques de trois voitures', parts: people(3).map((name) => ({ kind: 'plaque', v: plate(), label: name })) };
  const names = people(Math.ceil(n / 10));
  return { context: names.length === 2 ? 'Deux numéros de portable' : names.length === 4 ? 'Quatre numéros de portable' : `${names.length} numéros de portable`, parts: names.map(tel) };
}

// « 10 chiffres », « 4 lettres et 3 chiffres ».
export function codeSize(parts) {
  const all = parts.map((p) => p.v).join('');
  const letters = all.replace(/\d/g, '').length, nums = all.length - letters;
  return letters ? `${letters} lettres et ${nums} chiffres` : `${nums} chiffres`;
}

// Les codes rangés avant décembre 2026, ou saisis dans « Ma vie », n'ont qu'un seul morceau.
export const codeParts = (item) => item.extra?.parts || [{ kind: 'code', v: item.answer }];
