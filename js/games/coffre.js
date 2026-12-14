// Le Coffre : révision en rappel libre, correction immédiate, note honnête.
import { h, screen, input, onEnter, matchAnswer, norm, listScore, pointsPop, esc } from '../core/ui.js';
import { S, dayKey, dayDiff, shuffle } from '../core/store.js';
import { recordReview, recordLoci } from '../core/engine.js';
import { faceSVG } from '../core/faces.js';
import { speak } from '../core/speech.js';
import { gradeFor, listResultView, codeView, codeFields, codeScore, codeDiff, firstWordButton, fillFirst, GIVEN_GRADE } from './common.js';
import { codeParts, codeSize } from '../data/codes.js';
import { THEME_BY_ID, FACT_BY_ID } from '../data/culture.js';
import { ideaHint } from './savoir.js';

const SRC_LABEL = { mavie: 'Ma vie', story: 'Fil rouge', sketch: 'Croquis', names: 'Qui est-ce ?', digits: 'Code secret', palace: 'Palais', oral: 'Message reçu', reading: 'Lecture active', vocab: "Mots d'ailleurs", weekend: 'Défi du week-end', culture: 'Savoir du jour', major: 'Mes 100 images' };

function ageLabel(item) {
  const d = dayDiff(dayKey(item.created), dayKey());
  return d === 0 ? 'appris aujourd’hui' : d === 1 ? 'appris hier' : `appris il y a ${d} jours`;
}

function header(item) {
  const theme = THEME_BY_ID[item.extra?.theme];
  return h('div', { class: 'review-meta' }, h('span', { class: 'tag' }, theme ? `${theme.icon} ${theme.name}` : SRC_LABEL[item.src] || 'Coffre'), h('span', { class: 'muted' }, ageLabel(item)));
}

function gradeButtons(done, { okDefault = true } = {}) {
  return h('div', { class: 'grade-row' },
    h('button', { class: 'btn grade hard', onclick: () => done(2) }, 'Difficile'),
    h('button', { class: `btn grade good ${okDefault ? 'primary' : ''}`, onclick: () => done(3) }, 'Bien'),
    h('button', { class: 'btn grade easy', onclick: () => done(4) }, 'Facile'));
}

// Chaîne vide plutôt que null : replaceChildren écrirait « null » à l'écran.
function hintBlock(item) {
  if (!item.hint && !item.extra?.why) return '';
  return h('div', null,
    item.hint && h('div', { class: 'hint' }, h('span', { class: 'muted' }, 'Ton astuce : '), item.hint),
    item.src === 'culture' && ideaHint(FACT_BY_ID[item.extra?.fid]?.idea, item.hint),
    item.extra?.why && h('p', { class: 'muted small' }, item.extra.why));
}

function speakBtn(item) {
  if (!item.extra?.voice) return null;
  return h('button', { class: 'icon-btn speak', onclick: () => speak(item.prompt, { lang: item.extra.voice, rate: 0.9 }) }, '🔊');
}

// Une question simple : taper la réponse, ou y répondre de tête.
function reviewCard(stage, item) {
  return stage.ask((done) => {
    const wrap = h('div', { class: 'screen review' });
    const f = input({ placeholder: item.extra?.kind === 'date' ? 'L’année' : 'Ta réponse', inputmode: item.extra?.kind === 'date' ? 'numeric' : null, 'data-autofocus': '' });
    const feedback = h('div');
    let locked = false;
    const validate = (giveUp = false) => {
      if (locked) return;
      locked = true;
      const ok = !giveUp && matchAnswer(f.value, item.answer);
      f.disabled = true;
      actions.remove();
      const expected = item.answer.split('|')[0];
      feedback.replaceChildren(
        h('div', { class: `feedback ${ok ? 'ok' : 'ko'}` }, h('div', { class: 'fb-title' }, ok ? '✓ Bien retrouvé' : giveUp ? 'La réponse était :' : '✗ Pas tout à fait'), h('div', { class: 'fb-answer' }, expected)),
        hintBlock(item),
        ok ? gradeButtons((g) => done({ g, typed: true }))
          : h('div', { class: 'stack' },
            h('button', { class: 'btn primary', onclick: () => done({ g: 1, typed: true }) }, 'Compris, suivant'),
            !giveUp && h('button', { class: 'btn ghost small', onclick: () => feedback.replaceChildren(h('p', { class: 'muted' }, 'D’accord, c’était juste. Comment c’était ?'), gradeButtons((g) => done({ g, typed: true }), { okDefault: false })) }, 'En fait, j’avais bon')),
      );
    };
    const mental = () => {
      if (locked) return;
      locked = true;
      actions.remove();
      f.remove();
      feedback.replaceChildren(
        h('div', { class: 'feedback neutral' }, h('div', { class: 'fb-title' }, 'Réponse'), h('div', { class: 'fb-answer' }, item.answer.split('|')[0])),
        hintBlock(item),
        h('p', { class: 'muted center' }, 'L’avais-tu retrouvée de tête ?'),
        h('div', { class: 'grade-row' }, h('button', { class: 'btn grade again', onclick: () => done({ g: 1, typed: false }) }, 'Non'), h('button', { class: 'btn grade hard', onclick: () => done({ g: 2, typed: false }) }, 'Difficile'), h('button', { class: 'btn grade good', onclick: () => done({ g: 3, typed: false }) }, 'Bien'), h('button', { class: 'btn grade easy', onclick: () => done({ g: 4, typed: false }) }, 'Facile')));
    };
    onEnter(f, () => (f.value.trim() ? validate() : null));
    const actions = h('div', { class: 'stack' },
      h('button', { class: 'btn primary', onclick: () => validate() }, 'Valider'),
      h('div', { class: 'row center' },
        h('button', { class: 'btn ghost small', onclick: () => validate(true) }, 'Je ne sais pas'),
        h('button', { class: 'btn ghost small', onclick: mental }, 'Répondre de tête')));
    wrap.append(header(item), h('div', { class: 'prompt-row' }, h('div', { class: 'prompt' }, item.prompt), speakBtn(item)), f, actions, feedback);
    return wrap;
  });
}

function reviewFace(stage, item) {
  const { seed, female, job, v = 1 } = item.extra;
  return stage.ask((done) => {
    const fName = input({ placeholder: 'Prénom', 'data-autofocus': '', autocapitalize: 'words' });
    const fJob = input({ placeholder: 'Métier (bonus)' });
    onEnter(fName, () => fJob.focus());
    const feedback = h('div');
    let locked = false;
    const validate = () => {
      if (locked) return;
      locked = true;
      const ok = matchAnswer(fName.value, item.answer);
      const jobOk = matchAnswer(fJob.value, job);
      btn.remove();
      feedback.replaceChildren(
        h('div', { class: `feedback ${ok ? 'ok' : 'ko'}` }, h('div', { class: 'fb-title' }, ok ? '✓ C’est bien ' + item.answer : '✗ C’était ' + item.answer), h('div', { class: 'muted' }, `${job}${jobOk ? ' ✓' : ''}`)),
        hintBlock(item),
        ok ? gradeButtons((g) => done({ g, typed: true })) : h('button', { class: 'btn primary', onclick: () => done({ g: 1, typed: true }) }, 'Compris, suivant'));
    };
    onEnter(fJob, validate);
    const btn = h('button', { class: 'btn primary', onclick: validate }, 'Valider');
    return h('div', { class: 'screen review' }, header(item), h('div', { class: 'face', html: faceSVG(seed, female, 150, v) }), h('p', { class: 'center' }, 'Qui est-ce ?'), fName, fJob, btn, feedback);
  });
}

function reviewCode(stage, item) {
  return stage.ask((done) => {
    const parts = codeParts(item);
    const feedback = h('div');
    let locked = false;
    const validate = () => {
      if (locked) return;
      locked = true;
      const values = form.values();
      const score = codeScore(values, parts);
      btn.remove();
      const ok = score === 1;
      feedback.replaceChildren(
        h('div', { class: `feedback ${ok ? 'ok' : score >= 0.8 ? 'mid' : 'ko'}` }, h('div', { class: 'fb-title' }, ok ? '✓ Parfait' : `${Math.round(score * 100)} % retrouvés`), ok ? codeView(parts) : codeDiff(parts, values)),
        hintBlock(item),
        ok ? gradeButtons((g) => done({ g, typed: true, score })) : h('button', { class: 'btn primary', onclick: () => done({ g: gradeFor(score) === 3 ? 2 : gradeFor(score), typed: true, score }) }, 'Suivant'));
    };
    const form = codeFields(parts, validate);
    const btn = h('button', { class: 'btn primary', onclick: validate }, 'Valider');
    return h('div', { class: 'screen review' }, header(item), h('div', { class: 'prompt' }, item.prompt), h('p', { class: 'muted center' }, codeSize(parts)), form.el, btn, feedback);
  });
}

// Les listes tirées au hasard ne se distinguent que par leur date, qu'on ne retient pas : on ne sait plus laquelle est demandée.
// On donne l'initiale de leur premier mot, et celle du suivant seulement si une liste du même genre commence pareil.
const DATED_LISTS = ['story', 'sketch', 'weekend', 'palace'];

function listInitials(item) {
  if (!DATED_LISTS.includes(item.src) || item.extra?.stored) return [];
  const initial = (w) => norm(w)[0];
  const others = Object.values(S.items).filter((o) => o.id !== item.id && o.type === 'list' && o.src === item.src && !o.extra?.stored && o.extra?.palace === item.extra?.palace);
  const max = Math.min(3, item.answer.length - 1);
  let n = 1;
  while (n < max && others.some((o) => item.answer.slice(0, n).every((w, i) => initial(w) === initial(o.answer[i] || '')))) n++;
  return item.answer.slice(0, n).map((w) => w[0].toUpperCase());
}

// Dans ces listes, on peut aussi demander le premier mot entier, contre quelques points.
const REVEAL_LISTS = ['story', 'sketch', 'weekend'];

function initialsLine({ ordered, cues }, letters) {
  const who = (i) => (cues ? (i ? `celui de «\u00a0${cues[i].l}\u00a0»` : `le mot de «\u00a0${cues[i].l}\u00a0»`)
    : ordered ? ['le premier mot', 'le deuxième', 'le troisième'][i]
      : i ? 'un autre' : 'un des mots');
  return `Indice : ${letters.map((l, i) => `${who(i)}${i ? ' par' : ' commence par'}\u00a0${l}`).join(', ')}`;
}

// Une révision sur deux à partir de la troisième, les lieux d'un palais arrivent dans le désordre :
// on vérifie le lien entre chaque lieu et son image (« Qu'y a-t-il sur le frigo ? »), pas seulement l'enchaînement.
// Les réponses restent rangées par lieu : la correction se lit ensuite dans l'ordre de la promenade.
function reviewList(stage, item) {
  const { ordered, cues } = item.extra;
  const n = item.answer.length;
  const jumbled = !!cues && n > 2 && (item.m.reps || 0) >= 2 && item.m.reps % 2 === 0;
  return stage.ask((done) => {
    const subtitle = jumbled ? `${n} lieux, dans le désordre : va directement à chacun` : ordered ? `${n} éléments, dans l’ordre` : `${n} éléments, dans n’importe quel ordre`;
    const letters = listInitials(item);
    const wrap = h('div', { class: 'screen review' }, header(item), h('div', { class: 'prompt' }, item.prompt), h('p', { class: 'muted center' }, subtitle), letters.length ? h('p', { class: 'list-cue initials' }, initialsLine(item.extra, letters)) : '');
    const fields = Array.from({ length: n }, (_, i) => input({ placeholder: `${letters[i] || ''}…`, 'aria-label': `Élément ${i + 1}` }));
    const shown = jumbled ? shuffle(fields.map((_, i) => i)) : fields.map((_, i) => i);
    shown.forEach((i, k) => onEnter(fields[i], () => (k + 1 < n ? fields[shown[k + 1]].focus() : fields[i].blur())));
    fields[shown[0]].setAttribute('data-autofocus', '');
    const list = h('div', { class: 'recall-list' }, shown.map((i) => h('label', { class: 'recall-row' }, h('span', { class: 'recall-cue' }, cues ? h('span', null, h('span', { class: 'cue-emoji' }, cues[i].e), ' ', cues[i].l) : `${i + 1}.`), fields[i])));
    let given = false;
    const reveal = REVEAL_LISTS.includes(item.src) ? firstWordButton(item.answer[0], n, (w) => { given = true; wrap.querySelector('p.list-cue.initials')?.remove(); fillFirst(fields, w); }) : '';
    const feedback = h('div');
    const btn = h('button', { class: 'btn primary', onclick: () => {
      const answers = fields.map((f) => f.value);
      const { res, score, places } = listScore(answers, item.answer, ordered, { byPlace: jumbled, hinted: given });
      if (ordered) recordLoci(item.extra.palace, cues, res);
      list.remove();
      if (reveal) reveal.remove();
      btn.remove();
      const g = Math.min(gradeFor(score), given ? GIVEN_GRADE : 3);
      feedback.replaceChildren(
        h('div', { class: `feedback ${score >= 0.9 ? 'ok' : score >= 0.6 ? 'mid' : 'ko'}` }, h('div', { class: 'fb-title' }, `${Math.round(score * 100)} % retrouvés`)),
        listResultView(item.answer, res, { cues, places }),
        hintBlock(item),
        g === 3 ? gradeButtons((gg) => done({ g: gg, typed: true, score })) : h('button', { class: 'btn primary', onclick: () => done({ g, typed: true, score }) }, 'Suivant'));
    } }, 'Valider');
    wrap.append(reveal, list, btn, feedback);
    return wrap;
  });
}

export function reviewItem(stage, item) {
  if (item.type === 'face') return reviewFace(stage, item);
  if (item.type === 'code') return reviewCode(stage, item);
  if (item.type === 'list') return reviewList(stage, item);
  return reviewCard(stage, item);
}

/**
 * Enchaîne les révisions. Un élément raté revient une fois en fin de série, après correction.
 * ctx 'c' (Coffre du jour) ou 'f' (révision libre).
 */
export async function runReviews(stage, items, { ctx = 'c', title = 'Le Coffre' } = {}) {
  const queue = items.slice();
  const retried = new Set();
  let total = 0, ok = 0, pts = 0, i = 0;
  const planned = queue.length;
  while (queue.length) {
    const item = queue.shift();
    stage.setTitle(`${title} · ${Math.min(i + 1, planned)}/${planned}`);
    stage.setProgress(i / planned);
    const r = await reviewItem(stage, item);
    const retry = retried.has(item.id);
    const res = recordReview(item, r.g, { score: r.score, typed: r.typed, ctx: retry ? 'r' : ctx });
    if (!retry) { total++; if (res.ok) ok++; }
    pts += res.pts;
    pointsPop(res.pts);
    if (!res.ok && !retried.has(item.id) && item.type !== 'list') {
      retried.add(item.id);
      queue.push(item);
    } else i++;
  }
  stage.setProgress(1);
  stage.setTitle(title);
  return { total, ok, pts };
}

export function coffreSummary(stage, { total, ok, pts }, extra) {
  return screen(stage, {
    icon: '🗝️', title: 'Coffre refermé',
    text: [`${ok} rappels réussis sur ${total}.`, pts ? `+${pts} points de mémoire` : null, 'Les éléments ratés reviendront dès demain.'].filter(Boolean),
    body: extra,
  });
}

export { esc };
