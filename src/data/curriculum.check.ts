// Contrôle du parcours. Lancer : node src/data/curriculum.check.ts
import { UNITS, FINAL_TEST_SIZE } from './curriculum.ts'
import { HIRAGANA_ROWS } from './hiragana.ts'
import { KATAKANA_ROWS } from './katakana.ts'

function eq<T>(actual: T, expected: T, label: string) {
  if (actual !== expected) throw new Error(`${label} : attendu ${String(expected)}, obtenu ${String(actual)}`)
}

eq(UNITS.map(u => u.id).join(','), 'hiragana,katakana', 'les deux unités, dans l’ordre')

// Identifiants uniques sur tout le parcours (ils servent de clé de progression et d'adresse)
const ids = UNITS.flatMap(u => u.lessons.map(l => l.id))
eq(new Set(ids).size, ids.length, 'identifiants de leçon uniques')
// Ne jamais les renommer : la progression déjà enregistrée sur les téléphones serait perdue
eq(UNITS[0].lessons.map(l => l.id).join(','), 'hira-1,hira-2,hira-3,hira-4,hira-5,hira-6,hira-7,hira-8,hira-9,hira-10,hira-final', 'identifiants hiragana inchangés')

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
