// Code secret : regrouper en blocs (niveau 1), puis système majeur (niveau 2).
import { h, screen, input, onEnter, textarea } from '../core/ui.js';
import { S, save } from '../core/store.js';
import { makeSecret, codeSize } from '../data/codes.js';
import { MAJOR_SOUNDS, MAJOR_ORDER, majorWords, majorLearned } from '../data/major.js';
import { levelInfo, startBatch, createItem, recordReview, techUnlocked } from '../core/engine.js';
import { intro, recallBreak, resultScreen, gradeFor, codeView, codeFields, codeScore, codeDiff } from './common.js';

export function majorTable() {
  return h('div', { class: 'major-table' }, MAJOR_SOUNDS.map(([d, s, tip]) => h('div', { class: 'major-cell' }, h('strong', null, d), h('span', null, s), h('small', { class: 'muted' }, tip))));
}

// Les coupes proposées au départ : AB | 123 | CD pour une plaque, des paires pour des chiffres.
const firstCuts = (p) => (p.kind === 'plaque' ? [2, 5] : Array.from({ length: Math.ceil(p.v.length / 2) - 1 }, (_, i) => 2 * i + 2));

function encodeBlocks(stage, parts) {
  return stage.ask((done) => {
    const cuts = parts.map((p) => new Set(firstCuts(p)));
    const rows = parts.map(() => h('div', { class: 'digit-row' }));
    const meanings = parts.map(() => h('div', { class: 'stack' }));
    const blocks = (k) => {
      const out = [];
      [...parts[k].v].forEach((d, i) => { if (!i || cuts[k].has(i)) out.push({ at: i, v: '' }); out[out.length - 1].v += d; });
      return out;
    };
    const values = {};
    const render = (k) => {
      rows[k].replaceChildren(...[...parts[k].v].flatMap((d, i) => [
        i > 0 ? h('button', { class: `cut ${cuts[k].has(i) ? 'on' : ''}`, 'aria-label': 'Couper ici', onclick: () => { cuts[k].has(i) ? cuts[k].delete(i) : cuts[k].add(i); render(k); } }) : '',
        h('span', { class: 'digit' }, d),
      ]));
      meanings[k].replaceChildren(...blocks(k).map((b) => {
        const key = `${k}:${b.at}`;
        const f = input({ placeholder: /[A-Z]/.test(b.v) ? 'des initiales, un mot…' : 'une date, un âge, un lieu…', value: values[key] || '' });
        f.addEventListener('input', () => { values[key] = f.value; });
        return h('label', { class: 'recall-row' }, h('span', { class: 'recall-cue mono' }, b.v), f);
      }));
    };
    parts.forEach((_, k) => render(k));
    const summary = (k) => blocks(k).map((b) => (values[`${k}:${b.at}`] ? `${b.v} = ${values[`${k}:${b.at}`]}` : b.v)).join(' · ');
    return h('div', { class: 'screen' },
      h('h2', null, 'Découpe en blocs'),
      h('p', { class: 'muted' }, 'Touche entre deux caractères pour couper ou recoller. Puis donne un sens à chaque bloc si tu peux.'),
      parts.map((p, k) => [p.label && h('h4', null, p.label), rows[k], meanings[k]]),
      h('div', { class: 'screen-actions' }, h('button', { class: 'btn primary', onclick: () => done(parts.map((_, k) => summary(k)).join(' / ')) }, 'J’ai mémorisé')),
    );
  });
}

// Les lettres d'une plaque n'ont pas de mot-image : on leur trouve un mot ou des initiales.
const majorChunks = (p) => (p.kind === 'plaque'
  ? [{ chunk: p.v.slice(0, 2) }, ...majorWords(p.v.slice(2, 5)), { chunk: p.v.slice(5) }] : majorWords(p.v));

function encodeMajor(stage, parts) {
  return stage.ask((done) => {
    const pairs = parts.flatMap(majorChunks);
    const fields = pairs.map((p) => {
      const f = input({ placeholder: p.word ? `ex. : ${p.word}` : 'un mot ou des initiales' });
      return { p, f };
    });
    fields.forEach(({ f }, i) => onEnter(f, () => (fields[i + 1] ? fields[i + 1].f.focus() : story.focus())));
    const story = textarea({ placeholder: 'Relie les images en une histoire (ou place-les dans ton palais)', rows: 3 });
    return h('div', { class: 'screen' },
      h('h2', null, 'Système majeur'),
      h('details', { class: 'why' }, h('summary', null, 'La table des sons'), majorTable(), h('p', { class: 'muted small' }, 'Seuls les sons consonnes comptent : 32 → m + n → « mine ».')),
      h('div', { class: 'recall-list' }, fields.map(({ p, f }) => h('label', { class: 'recall-row' }, h('span', { class: 'recall-cue mono' }, p.chunk), f,
        p.word && h('button', { class: 'btn ghost small', onclick: () => { f.value = p.word; } }, 'Idée')))),
      story,
      h('div', { class: 'screen-actions' }, h('button', { class: 'btn primary', onclick: () => {
        const words = fields.map(({ p, f }) => `${p.chunk} ${f.value.trim() || p.word || ''}`.trim()).join(' · ');
        done(story.value.trim() ? `${words} — ${story.value.trim()}` : words);
      } }, 'J’ai mémorisé')),
    );
  });
}

export async function play(ctx) {
  const { stage } = ctx;
  await intro(ctx, 'code');
  const lv = levelInfo('digits');
  const n = ctx.size || lv.size;
  const { context, parts } = makeSecret(n);
  const recommended = n >= 20 ? 'major' : 'blocs';
  const mode = await screen(stage, {
    icon: '🔢', title: `${codeSize(parts)} à retenir`,
    text: n >= 20 ? 'À cette longueur, le système majeur devient vraiment utile.' : 'Commence par les blocs. Le système majeur est là quand tu veux l’essayer.',
    body: !S.seenIntro.major ? h('details', { class: 'why' }, h('summary', null, 'C’est quoi, le système majeur ?'), h('p', null, 'Chaque chiffre devient un son : 0 = s, 1 = t, 2 = n, 3 = m, 4 = r, 5 = l, 6 = ch, 7 = k, 8 = f, 9 = p. On ajoute des voyelles pour former des mots : 14 = t + r = « tour », 92 = b + n = « bonnet ». Les mots se transforment en images faciles à retenir.'), majorTable()) : null,
    buttons: recommended === 'major'
      ? [{ label: 'Système majeur', value: 'major' }, { label: 'Blocs', value: 'blocs' }]
      : [{ label: 'Blocs', value: 'blocs' }, { label: 'Système majeur', value: 'major' }],
  });
  if (mode === 'major') { S.seenIntro.major = true; save(); }
  await screen(stage, { icon: '🔐', title: context, body: codeView(parts), text: 'Regarde bien. Tu vas maintenant l’encoder.', buttons: [{ label: 'Encoder' }] });
  const hint = mode === 'major' ? await encodeMajor(stage, parts) : await encodeBlocks(stage, parts);
  await recallBreak(ctx, `Retape « ${context.toLowerCase()} » sans le regarder.`);
  const values = await stage.ask((done) => {
    const form = codeFields(parts, () => done(form.values()));
    return h('div', { class: 'screen' }, h('h2', null, context), h('p', { class: 'muted' }, codeSize(parts)), form.el, h('div', { class: 'screen-actions' }, h('button', { class: 'btn primary', onclick: () => done(form.values()) }, 'Valider')));
  });
  const score = codeScore(values, parts);
  const batch = startBatch('digits', n, { mode });
  const item = createItem({ type: 'code', src: 'digits', prompt: context, answer: parts.map((p) => p.v).join(''), hint, extra: { parts }, batch });
  const g = score === 1 ? 3 : score >= 0.8 ? 2 : 1;
  const r = recordReview(item, g, { score, ctx: 'i', annex: ctx.annex });
  // « Mes 100 images » s'ouvre avec le chapitre des chiffres.
  const learnMore = mode === 'major' && techUnlocked('digits') && majorLearned().size < MAJOR_ORDER.length;
  await resultScreen(stage, { score, pts: r.pts, body: h('div', null, codeDiff(parts, values, 'big-digits'), h('p', { class: 'hint' }, hint),
    learnMore && h('p', { class: 'tip' }, '💡 Pour aller plus vite : apprends tes images par cœur, 10 par jour, dans Jeux › Exercices annexes › « Mes 100 images ».')) });
  return { score };
}

export { gradeFor };
