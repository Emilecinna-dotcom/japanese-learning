import type { KanaCharacter, KanaRow } from '@/types/kana'
// extension .ts : permet de lancer curriculum.check.ts avec Node
import { HIRAGANA_ROWS } from './hiragana.ts'
import { KATAKANA_ROWS } from './katakana.ts'

export interface Lesson {
  id: string
  title: string
  kind: 'lesson' | 'final'
  characters: KanaCharacter[]
}

export interface Unit {
  id: 'hiragana' | 'katakana'
  title: string
  titleJP: string
  lessons: Lesson[]
  basics: KanaCharacter[] // les 46 kana de base : réserve des mauvaises réponses des QCM
}

// Le test final tire ce nombre de kana au hasard parmi les 46 (10 x 3 quiz = 30 questions).
export const FINAL_TEST_SIZE = 10

// Une leçon par ligne du tableau. W et N sont réunis (2 + 1 kana : trop peu pour une leçon seule).
const LESSON_DEFS = [
  { title: 'Les voyelles', rows: ['vowels'] },
  { title: 'Ligne K', rows: ['k-row'] },
  { title: 'Ligne S', rows: ['s-row'] },
  { title: 'Ligne T', rows: ['t-row'] },
  { title: 'Ligne N', rows: ['n-row'] },
  { title: 'Ligne H', rows: ['h-row'] },
  { title: 'Ligne M', rows: ['m-row'] },
  { title: 'Ligne Y', rows: ['y-row'] },
  { title: 'Ligne R', rows: ['r-row'] },
  { title: 'Ligne W et N', rows: ['w-row', 'n-standalone'] },
]

function buildUnit(id: Unit['id'], title: string, titleJP: string, prefix: string, rows: KanaRow[]): Unit {
  const basics = rows.flatMap(r => r.characters)
  return {
    id,
    title,
    titleJP,
    basics,
    lessons: [
      ...LESSON_DEFS.map((d, i) => ({
        id: `${prefix}-${i + 1}`,
        title: d.title,
        kind: 'lesson' as const,
        characters: rows.filter(r => d.rows.includes(r.id)).flatMap(r => r.characters),
      })),
      { id: `${prefix}-final`, title: 'Test final', kind: 'final' as const, characters: basics },
    ],
  }
}

export const UNITS: Unit[] = [
  buildUnit('hiragana', 'Hiragana', 'ひらがな', 'hira', HIRAGANA_ROWS),
  buildUnit('katakana', 'Katakana', 'カタカナ', 'kata', KATAKANA_ROWS),
]
