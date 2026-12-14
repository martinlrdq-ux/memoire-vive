// Briques communes aux jeux : présentation de la technique, pause avant rappel, saisie de listes.
import { h, screen, input, onEnter, matchAnswer, codeOf, digitHits, digitScore } from '../core/ui.js';
import { S, save } from '../core/store.js';
import { codeSep, formatCode } from '../data/codes.js';
import { CATALOG } from './catalog.js';

export async function intro(ctx, id, { force = false } = {}) {
  const g = CATALOG[id];
  if (S.seenIntro[id] && !force) {
    await screen(ctx.stage, {
      icon: g.icon, title: g.name, text: g.desc,
      body: h('details', { class: 'why' }, h('summary', null, 'Rappel : pourquoi ça marche'), h('p', null, g.why), h('p', { class: 'muted' }, g.hard)),
      buttons: [{ label: 'Commencer' }],
    });
    return;
  }
  await screen(ctx.stage, {
    icon: g.icon, title: g.name,
    body: h('div', { class: 'intro' },
      h('div', { class: 'intro-block' }, h('h4', null, 'Pourquoi ça marche'), h('p', null, g.why)),
      h('div', { class: 'intro-block' }, h('h4', null, 'Pourquoi ça paraît difficile'), h('p', null, g.hard)),
      g.steps && h('div', { class: 'intro-block' }, h('h4', null, 'Comment faire'), h('ol', null, g.steps.map((s) => h('li', null, s))))),
    buttons: [{ label: 'C’est parti' }],
  });
  S.seenIntro[id] = true;
  save();
}

// Pause entre l'encodage et le rappel : interface vide, consigne claire.
export function recallBreak(ctx, text = 'Sans aide, restitue ce que tu viens d’apprendre.') {
  if (ctx.beforeRecall) return ctx.beforeRecall(text);
  return screen(ctx.stage, { icon: '🔁', title: 'Rappel', text, buttons: [{ label: 'Je suis prêt' }] });
}

// Dévoile le premier mot d'une liste : souvent, il suffit à faire revenir tous les autres. Il ne rapporte rien.
export function firstWordButton(word, n, onUse) {
  const box = h('div', { class: 'row center' });
  box.append(h('button', { class: 'btn ghost small', type: 'button', onclick: () => {
    box.replaceChildren(h('p', { class: 'list-cue' }, `💡 Le premier mot : ${word}`));
    onUse(word);
  } }, `💡 Voir le premier mot (−${Math.round(100 / n)} %)`));
  return box;
}

export const GIVEN_GRADE = 2; // avec un indice, le rappel n'est jamais noté mieux que « Difficile » : la liste revient plus tôt

// Le premier mot dévoilé prend la première case, verrouillée, et le curseur passe à la suite.
export function fillFirst(fields, word) {
  fields[0].value = word;
  fields[0].disabled = true;
  fields.slice(1).find((f) => !f.value.trim())?.focus();
}

// Rappel d'une liste dans l'ordre, avec des repères (lieux) ou des numéros.
// reveal : { word, onUse } propose de dévoiler le premier mot.
export function recallOrdered(stage, { title, subtitle, n, cues, reveal }) {
  return stage.ask((done) => {
    const fields = Array.from({ length: n }, (_, i) => input({ placeholder: '…', 'aria-label': `Élément ${i + 1}` }));
    fields.forEach((f, i) => onEnter(f, () => (fields[i + 1] ? fields[i + 1].focus() : f.blur())));
    fields[0].setAttribute('data-autofocus', '');
    return h('div', { class: 'screen' },
      h('h2', null, title),
      subtitle && h('p', { class: 'muted' }, subtitle),
      reveal && firstWordButton(reveal.word, n, (w) => { fillFirst(fields, w); reveal.onUse(); }),
      h('div', { class: 'recall-list' }, fields.map((f, i) => h('label', { class: 'recall-row' },
        h('span', { class: 'recall-cue' }, cues ? h('span', null, h('span', { class: 'cue-emoji' }, cues[i].e), ' ', cues[i].l) : `${i + 1}.`), f))),
      h('div', { class: 'screen-actions' }, h('button', { class: 'btn primary', onclick: () => done(fields.map((f) => f.value)) }, 'Valider')),
    );
  });
}

// Rappel libre, dans n'importe quel ordre : on ajoute les mots un par un.
export function recallFree(stage, { title, subtitle, n, reveal }) {
  return stage.ask((done) => {
    const got = [];
    const chips = h('div', { class: 'chips' });
    const count = h('span', { class: 'muted' }, `0 / ${n}`);
    const f = input({ placeholder: 'Un mot, puis Entrée', 'data-autofocus': '' });
    const put = (v) => {
      got.push(v);
      chips.append(h('span', { class: 'chip' }, v));
      count.textContent = `${got.length} / ${n}`;
      f.focus();
    };
    const add = () => {
      const v = f.value.trim();
      if (!v) return;
      f.value = '';
      put(v);
    };
    onEnter(f, add);
    return h('div', { class: 'screen' },
      h('h2', null, title),
      subtitle && h('p', { class: 'muted' }, subtitle),
      reveal && firstWordButton(reveal.word, n, (w) => { if (!got.some((g) => matchAnswer(g, w))) put(w); reveal.onUse(); }),
      h('div', { class: 'row' }, f, h('button', { class: 'btn secondary small', onclick: add }, 'Ajouter')),
      count, chips,
      h('div', { class: 'screen-actions' }, h('button', { class: 'btn primary', onclick: () => { add(); done(got); } }, 'J’ai fini')),
    );
  });
}

// Une réponse, puis la correction tout de suite sur le même écran, avant de passer à la suite.
// check(valeurs) renvoie { ok, kind?, title, detail? } ; la promesse rend { values, ...check }.
export function askChecked(stage, { top, fields, check, next = 'Suivant' }) {
  return stage.ask((done) => {
    const feedback = h('div', { class: 'stack' });
    let locked = false;
    const validate = () => {
      if (locked) return;
      locked = true;
      const values = fields.map((f) => f.value);
      const r = check(values);
      fields.forEach((f) => { f.disabled = true; });
      btn.remove();
      const go = h('button', { class: 'btn primary', onclick: () => done({ values, ...r }) }, next);
      feedback.replaceChildren(
        h('div', { class: `feedback ${r.kind || (r.ok ? 'ok' : 'ko')}` }, h('div', { class: 'fb-title' }, r.title), r.detail),
        h('div', { class: 'screen-actions' }, go));
      go.focus();
      feedback.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    };
    fields.forEach((f, i) => onEnter(f, () => (fields[i + 1] ? fields[i + 1].focus() : validate())));
    fields[0].setAttribute('data-autofocus', '');
    const btn = h('button', { class: 'btn primary', onclick: validate }, 'Valider');
    return h('div', { class: 'screen' }, top, fields, h('div', { class: 'screen-actions' }, btn), feedback);
  });
}

// Suite de chiffres attendue, les chiffres non retrouvés en rouge, et ce qui a été tapé.
// pairs : en blocs, comme à l'apprentissage (06 12 34…, AB-123-CD) ; cls : le style du grand affichage.
export function digitDiff(expected, typed, { pairs = false, cls = 'fb-answer' } = {}) {
  const t = codeOf(typed, expected);
  const hits = digitHits(t, expected);
  return h('div', null,
    h('div', { class: `${cls} mono digit-diff` }, [...expected].flatMap((d, i) => [pairs ? codeSep(expected, i) : null, h('span', { class: hits[i] ? null : 'bad' }, d)])),
    h('div', { class: 'muted' }, `Tu as tapé : ${t || '—'}`));
}

// Un code affiché en grand : une plaque ressemble à une plaque, un portable se lit par paires.
export function codeView(parts) {
  return h('div', { class: 'stack' }, parts.map((p) => h('div', null,
    p.label && h('div', { class: 'muted center' }, p.label),
    p.kind === 'plaque' ? h('div', { class: 'plate' }, h('span', { class: 'plate-f' }, 'F'), h('span', { class: 'mono' }, formatCode(p.v)))
      : h('div', { class: 'big-digits mono' }, formatCode(p.v)))));
}

// Les champs pour restituer un code, un par morceau (deux portables, une plaque et un code…).
export function codeFields(parts, onDone) {
  const fields = parts.map((p) => input(p.kind === 'plaque' ? { placeholder: 'AB-123-CD', autocapitalize: 'characters', 'aria-label': p.label || 'La plaque' }
    : { placeholder: 'Les chiffres', inputmode: 'numeric', 'aria-label': p.label || 'Les chiffres' }));
  fields.forEach((f, i) => onEnter(f, () => (fields[i + 1] ? fields[i + 1].focus() : onDone())));
  fields[0].setAttribute('data-autofocus', '');
  return {
    el: h('div', { class: 'stack' }, fields.map((f, i) => (parts[i].label ? h('label', { class: 'field' }, h('span', null, parts[i].label), f) : f))),
    values: () => fields.map((f) => f.value),
  };
}

// Chaque morceau pèse selon sa longueur.
export const codeScore = (values, parts) => parts.reduce((s, p, i) => s + digitScore(values[i], p.v) * p.v.length, 0) / parts.reduce((s, p) => s + p.v.length, 0);

export const codeDiff = (parts, values, cls) => h('div', { class: 'stack' }, parts.map((p, i) => h('div', null,
  p.label && h('div', { class: 'muted center' }, p.label), digitDiff(p.v, values[i], { pairs: true, cls }))));

const PLACE_NOTE = {
  given: 'Donné en indice : il compte comme non retrouvé.',
  shift: 'Décalé : le bon mot, dans le bon ordre, mais pas dans la bonne case. Il compte quand même.',
  moved: 'Pas à sa place : retrouvé, mais hors de l’ordre. Il compte pour moitié.',
};

export function listResultView(expected, res, { cues, places } = {}) {
  const notes = ['given', 'shift', 'moved'].filter((k) => places?.some((p) => p.state === k));
  const list = h('ul', { class: 'result-list' }, expected.map((e, i) => {
    const { state, typed } = places?.[i] || {};
    return h('li', { class: res[i] ? 'ok' : state === 'moved' || state === 'given' ? 'mid' : 'ko' },
      h('span', { class: 'mark' }, res[i] ? '✓' : state === 'moved' ? '↕' : state === 'given' ? '💡' : '✗'),
      cues && h('span', { class: 'muted' }, `${cues[i].e} ${cues[i].l} · `),
      h('strong', null, e),
      state === 'given' && h('span', { class: 'muted' }, ' · donné en indice'),
      state === 'shift' && h('span', { class: 'muted' }, ' · décalé'),
      state === 'moved' && h('span', { class: 'muted' }, ' · pas à sa place'),
      typed ? h('span', { class: 'muted' }, ` (tu as écrit « ${typed} »)`) : null);
  }));
  return notes.length ? h('div', { class: 'stack' }, notes.map((k) => h('p', { class: 'muted small' }, PLACE_NOTE[k])), list) : list;
}

export const gradeFor = (score) => (score >= 0.9 ? 3 : score >= 0.6 ? 2 : 1);

export function resultScreen(stage, { score, pts, body, title, text }) {
  const pct = Math.round(score * 100);
  const msg = text || (pct >= 85 ? 'Excellent : demain, on vérifie que ça tient.' : pct >= 60 ? 'Bien joué. Les erreurs corrigées maintenant reviendront plus tôt.' : 'C’est difficile, et c’est normal au début. L’effort compte plus que le score.');
  return screen(stage, {
    icon: pct >= 85 ? '🌟' : pct >= 60 ? '👍' : '🌱',
    title: title || `${pct} % retrouvés`,
    text: [msg, pts ? `+${pts} points de mémoire` : null].filter(Boolean),
    body,
  });
}

export function checkLive(text, words) {
  return words.map((w) => matchAnswer(text, w));
}
