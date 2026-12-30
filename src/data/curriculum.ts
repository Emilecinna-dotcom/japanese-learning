import type { KanaCharacter } from '@/types/kana'
// extension .ts : permet de lancer curriculum.check.ts avec Node
import { HIRAGANA_DAKUTEN, HIRAGANA_ROWS, HIRAGANA_YOUON } from './hiragana.ts'
import { KATAKANA_DAKUTEN, KATAKANA_ROWS, KATAKANA_YOUON } from './katakana.ts'

export type Script = 'hiragana' | 'katakana'

export interface Lesson {
  id: string
  title: string
  kind: 'lesson' | 'final' | 'extra' // extra : entraînement libre, rien n'est enregistré
  characters: KanaCharacter[]
  words: KanaCharacter[] // mots à lire une fois la leçon validée (frenchPhonetic contient le sens)
  tips?: string[]
  groups?: KanaCharacter[][] // mauvaises réponses prises dans le même groupe
}

export interface Unit {
  id: string
  script: Script
  title: string
  titleJP: string
  lessons: Lesson[]
  basics: KanaCharacter[] // tous les kana de l'unité : réserve des mauvaises réponses des QCM
}

interface LessonDef {
  title: string
  rows: string[]
  tips?: string[]
  words?: [kana: string, romaji: string, sens: string][] // katakana seulement
}

// Le test final tire ce nombre de kana au hasard dans l'unité (10 x 3 quiz = 30 questions).
export const FINAL_TEST_SIZE = 10

// Une leçon par ligne du tableau. W et N sont réunis (2 + 1 kana : trop peu pour une leçon seule).
// Un mot n'emploie que des kana déjà vus (contrôlé par curriculum.check.ts).
const BASE_LESSONS: LessonDef[] = [
  { title: 'Les voyelles', rows: ['vowels'] },
  { title: 'Ligne K', rows: ['k-row'], words: [['ケーキ', 'kēki', 'gâteau'], ['ココア', 'kokoa', 'chocolat chaud'], ['キウイ', 'kiui', 'kiwi']] },
  { title: 'Ligne S', rows: ['s-row'], words: [['アイス', 'aisu', 'glace'], ['スキー', 'sukī', 'ski'], ['ソース', 'sōsu', 'sauce'], ['ケース', 'kēsu', 'étui']] },
  { title: 'Ligne T', rows: ['t-row'], words: [['タクシー', 'takushī', 'taxi'], ['コート', 'kōto', 'manteau'], ['ツアー', 'tsuā', 'visite guidée'], ['ステーキ', 'sutēki', 'steak']] },
  { title: 'Ligne N', rows: ['n-row'], words: [['テニス', 'tenisu', 'tennis'], ['ネクタイ', 'nekutai', 'cravate'], ['ツナ', 'tsuna', 'thon'], ['ノート', 'nōto', 'cahier']] },
  { title: 'Ligne H', rows: ['h-row'], words: [['コーヒー', 'kōhī', 'café'], ['ナイフ', 'naifu', 'couteau'], ['ハート', 'hāto', 'cœur'], ['ヒーター', 'hītā', 'chauffage']] },
  { title: 'Ligne M', rows: ['m-row'], words: [['トマト', 'tomato', 'tomate'], ['スマホ', 'sumaho', 'smartphone'], ['マスク', 'masuku', 'masque'], ['ホーム', 'hōmu', 'quai de gare']] },
  { title: 'Ligne Y', rows: ['y-row'], words: [['タイヤ', 'taiya', 'pneu'], ['ヨーヨー', 'yōyō', 'yoyo'], ['ユーモア', 'yūmoa', 'humour']] },
  { title: 'Ligne R', rows: ['r-row'], words: [['カメラ', 'kamera', 'appareil photo'], ['ホテル', 'hoteru', 'hôtel'], ['トイレ', 'toire', 'toilettes'], ['カレー', 'karē', 'curry']] },
  { title: 'Ligne W et N', rows: ['w-row', 'n-standalone'], words: [['ワイン', 'wain', 'vin'], ['レストラン', 'resutoran', 'restaurant'], ['ラーメン', 'rāmen', 'ramen'], ['エアコン', 'eakon', 'climatisation']] },
]

const YOUON_TIP = 'Un petit ya, yu ou yo se colle au kana d’avant : les deux se lisent d’un seul coup. Ki + petit ya se dit « kya ».'
const SOUND_LESSONS: LessonDef[] = [
  { title: 'Ligne G', rows: ['g-row'], tips: ['Les deux petits traits ゛ changent le K en G : ka devient ga.'], words: [['ゲーム', 'gēmu', 'jeu vidéo'], ['ガム', 'gamu', 'chewing-gum'], ['グラス', 'gurasu', 'verre']] },
  { title: 'Ligne Z', rows: ['z-row'], tips: ['Avec ゛, le S devient Z : sa devient za. Exception : shi devient ji.'], words: [['チーズ', 'chīzu', 'fromage'], ['サイズ', 'saizu', 'taille'], ['クイズ', 'kuizu', 'quiz'], ['ゼロ', 'zero', 'zéro']] },
  { title: 'Ligne D', rows: ['d-row'], tips: ['Avec ゛, le T devient D : ta devient da.', 'di et du sont rares : ils se prononcent « dji » et « dzou », mais se tapent di et du.'], words: [['ドア', 'doa', 'porte'], ['サラダ', 'sarada', 'salade'], ['カード', 'kādo', 'carte'], ['ガイド', 'gaido', 'guide']] },
  { title: 'Ligne B', rows: ['b-row'], tips: ['Avec ゛, le H devient B : ha devient ba.'], words: [['バス', 'basu', 'bus'], ['ビール', 'bīru', 'bière'], ['テーブル', 'tēburu', 'table'], ['バター', 'batā', 'beurre']] },
  { title: 'Ligne P', rows: ['p-row'], tips: ['Le petit rond ゜ n’existe que sur la ligne H : ha devient pa.'], words: [['パン', 'pan', 'pain'], ['ピザ', 'piza', 'pizza'], ['スープ', 'sūpu', 'soupe'], ['デパート', 'depāto', 'grand magasin']] },
  { title: 'kya et sha', rows: ['k-youon', 'sh-youon'], tips: [YOUON_TIP], words: [['シャツ', 'shatsu', 'chemise'], ['シャワー', 'shawā', 'douche'], ['キャンプ', 'kyanpu', 'camping'], ['キャベツ', 'kyabetsu', 'chou']] },
  { title: 'cha et nya', rows: ['ch-youon', 'ny-youon'], tips: [YOUON_TIP], words: [['メニュー', 'menyū', 'menu'], ['ニュース', 'nyūsu', 'informations'], ['チョコレート', 'chokorēto', 'chocolat'], ['チャーハン', 'chāhan', 'riz sauté']] },
  { title: 'hya, mya, rya', rows: ['hy-youon', 'my-youon', 'ry-youon'], tips: [YOUON_TIP], words: [['バーベキュー', 'bābekyū', 'barbecue'], ['ボリューム', 'boryūmu', 'volume']] },
  { title: 'gya et ja', rows: ['gy-youon', 'j-youon'], tips: [YOUON_TIP], words: [['ギョーザ', 'gyōza', 'raviolis grillés'], ['ジュース', 'jūsu', 'jus de fruits'], ['ジャム', 'jamu', 'confiture'], ['ミュージアム', 'myūjiamu', 'musée']] },
  { title: 'bya et pya', rows: ['by-youon', 'py-youon'], tips: [YOUON_TIP], words: [['コンピューター', 'konpyūtā', 'ordinateur'], ['インタビュー', 'intabyū', 'interview']] },
]

const toWord = ([kana, romaji, sens]: [string, string, string]): KanaCharacter =>
  ({ id: `mot-${kana}`, kana, romaji, frenchPhonetic: sens, row: 'mot', column: 0, isDigraph: false, strokeCount: 0 })

function buildUnit(id: string, script: Script, title: string, titleJP: string, prefix: string, defs: LessonDef[], source: KanaCharacter[]): Unit {
  const lessons = defs.map((d, i): Lesson => ({
    id: `${prefix}-${i + 1}`,
    title: d.title,
    kind: 'lesson',
    characters: source.filter(c => d.rows.includes(c.row)),
    words: script === 'katakana' ? (d.words ?? []).map(toWord) : [],
    tips: d.tips,
  }))
  const basics = lessons.flatMap(l => l.characters)
  return { id, script, title, titleJP, basics, lessons: [...lessons, { id: `${prefix}-final`, title: 'Test final', kind: 'final', characters: basics, words: [] }] }
}

export const UNITS: Unit[] = [
  buildUnit('hiragana', 'hiragana', 'Hiragana', 'ひらがな', 'hira', BASE_LESSONS, HIRAGANA_ROWS.flatMap(r => r.characters)),
  buildUnit('katakana', 'katakana', 'Katakana', 'カタカナ', 'kata', BASE_LESSONS, KATAKANA_ROWS.flatMap(r => r.characters)),
  buildUnit('sons-hiragana', 'hiragana', 'Sons が', 'ぱ・きゃ', 'sons-hira', SOUND_LESSONS, [...HIRAGANA_DAKUTEN, ...HIRAGANA_YOUON]),
  buildUnit('sons-katakana', 'katakana', 'Sons ガ', 'パ・キャ', 'sons-kata', SOUND_LESSONS, [...KATAKANA_DAKUTEN, ...KATAKANA_YOUON]),
]

export const ALL_WORDS = UNITS.flatMap(u => u.lessons.flatMap(l => l.words))

// Katakana qui se ressemblent. Entraînement libre, ouvert dès le début.
const groups = ['シツソン', 'クワウフ', 'スヌアマ'].map(g => [...g].map(k => UNITS[1].basics.find(c => c.kana === k)!))
export const LOOKALIKES: Lesson = {
  id: 'kata-sosies',
  title: 'シ ou ツ ?',
  kind: 'extra',
  characters: groups.flat(),
  words: [],
  groups,
  tips: [
    'シ (shi) et ン (n) : le grand trait part du bas et remonte. Les petits traits sont empilés à gauche.',
    'ツ (tsu) et ソ (so) : le grand trait part du haut et descend. Les petits traits sont alignés en haut.',
    'フ (fu) est nu, ワ (wa) a un trait à gauche, ウ (u) a en plus un petit trait au-dessus. ク (ku) a un petit trait penché à gauche.',
    'ス (su) a une jambe qui part de côté, ヌ (nu) a un trait qui le traverse. ア (a) descend vers la gauche, マ (ma) finit par un petit trait.',
  ],
}
