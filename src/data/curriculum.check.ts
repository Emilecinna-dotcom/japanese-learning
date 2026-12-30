// Contrôle du parcours. Lancer : node src/data/curriculum.check.ts
import { UNITS, FINAL_TEST_SIZE, LOOKALIKES, ALL_WORDS } from './curriculum.ts'
import { HIRAGANA_ROWS } from './hiragana.ts'
import { KATAKANA_ROWS } from './katakana.ts'

function eq<T>(actual: T, expected: T, label: string) {
  if (actual !== expected) throw new Error(`${label} : attendu ${String(expected)}, obtenu ${String(actual)}`)
}

eq(UNITS.map(u => u.id).join(','), 'hiragana,katakana,sons-hiragana,sons-katakana', 'les quatre unités, dans l’ordre')

// Identifiants uniques sur tout le parcours (ils servent de clé de progression et d'adresse)
const ids = UNITS.flatMap(u => u.lessons.map(l => l.id))
eq(new Set(ids).size, ids.length, 'identifiants de leçon uniques')
// Ne jamais les renommer : la progression déjà enregistrée sur les téléphones serait perdue
eq(UNITS[0].lessons.map(l => l.id).join(','), 'hira-1,hira-2,hira-3,hira-4,hira-5,hira-6,hira-7,hira-8,hira-9,hira-10,hira-final', 'identifiants hiragana inchangés')
eq(UNITS[1].lessons.map(l => l.id).join(','), 'kata-1,kata-2,kata-3,kata-4,kata-5,kata-6,kata-7,kata-8,kata-9,kata-10,kata-final', 'identifiants katakana inchangés')

for (const [unit, rows, script] of [[UNITS[0], HIRAGANA_ROWS, /^\p{Script=Hiragana}$/u], [UNITS[1], KATAKANA_ROWS, /^\p{Script=Katakana}$/u]] as const) {
  const lessons = unit.lessons.filter(l => l.kind === 'lesson')
  const final = unit.lessons.filter(l => l.kind === 'final')
  const allBasic = rows.flatMap(r => r.characters).map(c => c.id)

  eq(allBasic.length, 46, `${unit.id} : 46 kana de base`)
  eq(lessons.length, 10, `${unit.id} : nombre de leçons`)
  eq(final.length, 1, `${unit.id} : un seul test final`)
  eq(unit.lessons[unit.lessons.length - 1].kind, 'final', `${unit.id} : le test final est en dernier`)

  // Chaque kana de base apparaît dans exactement une leçon
  const inLessons = lessons.flatMap(l => l.characters.map(c => c.id))
  eq([...inLessons].sort().join(','), [...allBasic].sort().join(','), `${unit.id} : aucun kana en double ou manquant`)

  // Aucun mélange d'alphabets
  for (const c of final[0].characters) if (!script.test(c.kana)) throw new Error(`${unit.id} : ${c.kana} n'est pas du bon alphabet`)

  // Chaque leçon a assez de kana pour un seuil de 80 % qui ait du sens
  for (const l of lessons) if (l.characters.length < 3) throw new Error(`${l.id} : moins de 3 kana`)

  // Le test final couvre tous les kana, on en tire FINAL_TEST_SIZE
  eq(final[0].characters.length, allBasic.length, `${unit.id} : le test final couvre tous les kana`)
  eq(FINAL_TEST_SIZE <= allBasic.length && FINAL_TEST_SIZE >= 10, true, 'taille du test final raisonnable')
}

// Même leçon, même lecture dans les deux alphabets (repère une faute de saisie dans les données)
eq(UNITS[1].lessons.map(l => l.characters.map(c => c.romaji).join()).join('|'), UNITS[0].lessons.map(l => l.characters.map(c => c.romaji).join()).join('|'), 'mêmes lectures dans le même ordre')

// Sons modifiés : 25 kana à ゛ ou ゜ et 33 combinaisons, chacun dans une seule leçon, dans le bon alphabet
for (const [unit, script] of [[UNITS[2], /^\p{Script=Hiragana}+$/u], [UNITS[3], /^\p{Script=Katakana}+$/u]] as const) {
  const kana = unit.lessons.filter(l => l.kind === 'lesson').flatMap(l => l.characters)
  eq(kana.length, 58, `${unit.id} : 58 sons`)
  eq(new Set(kana.map(c => c.kana)).size, 58, `${unit.id} : aucun doublon`)
  eq(new Set(kana.map(c => c.romaji)).size, 58, `${unit.id} : une seule bonne réponse par lecture`)
  for (const c of kana) if (!script.test(c.kana)) throw new Error(`${unit.id} : ${c.kana} n'est pas du bon alphabet`)
}
eq(UNITS[3].lessons.map(l => l.characters.map(c => c.romaji).join()).join('|'), UNITS[2].lessons.map(l => l.characters.map(c => c.romaji).join()).join('|'), 'sons : mêmes lectures dans les deux alphabets')

// Un mot n'utilise que des kana déjà appris dans une leçon précédente ou dans celle-ci
const known = new Set(['ー'])
for (const unit of [UNITS[1], UNITS[3]]) for (const l of unit.lessons.filter(l => l.kind === 'lesson')) {
  for (const c of l.characters) known.add(c.kana)
  for (const w of l.words) for (const k of w.kana.match(/.[ャュョ]?/gu)!) if (!known.has(k)) throw new Error(`${l.id} : ${w.kana} utilise ${k}, pas encore appris`)
}
eq(new Set(ALL_WORDS.map(w => w.kana)).size, ALL_WORDS.length, 'mots uniques')
eq(new Set(ALL_WORDS.map(w => w.frenchPhonetic)).size, ALL_WORDS.length, 'sens uniques (sinon deux bonnes réponses)')

// Katakana qui se ressemblent : assez de voisins pour 4 choix, aucun kana dans deux groupes
const twins = LOOKALIKES.groups!.flat()
eq(new Set(twins.map(c => c.id)).size, twins.length, 'groupes sans doublon')
for (const g of LOOKALIKES.groups!) eq(g.length, 4, 'groupe de 4')
