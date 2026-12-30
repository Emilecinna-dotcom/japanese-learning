import { useState, useCallback, useEffect } from 'react'
import type { KanaCharacter } from '@/types/kana'

interface QuizState {
  deck: KanaCharacter[]
  currentIndex: number
  choices: KanaCharacter[]
  selected: string | null
  score: number
  phase: 'question' | 'feedback' | 'complete'
  startTime: number
  wrongIds: string[]
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function generateChoices(correct: KanaCharacter, all: KanaCharacter[], count = 4): KanaCharacter[] {
  const distractors = shuffle(all.filter(c => c.id !== correct.id)).slice(0, count - 1)
  return shuffle([correct, ...distractors])
}

const poolFor = (k: KanaCharacter, all: KanaCharacter[], groups?: KanaCharacter[][]) =>
  groups?.find(g => g.some(c => c.id === k.id)) ?? all

function buildInitialState(deckSource: KanaCharacter[], allKana: KanaCharacter[], groups?: KanaCharacter[][]): QuizState {
  const deck = shuffle(deckSource)
  return {
    deck,
    currentIndex: 0,
    choices: deck.length > 0 ? generateChoices(deck[0], poolFor(deck[0], allKana, groups)) : [],
    selected: null,
    score: 0,
    phase: 'question',
    startTime: Date.now(),
    wrongIds: [],
  }
}

// groups : si le kana est dans un groupe, les mauvaises réponses viennent de ce groupe (kana qui se ressemblent).
export function useKanaQuiz(allKana: KanaCharacter[], subset?: KanaCharacter[], groups?: KanaCharacter[][]) {
  const deckSource = subset ?? allKana

  const [state, setState] = useState<QuizState>(() => buildInitialState(deckSource, allKana, groups))

  // Réinitialise quand le filtre change (comme useVocabQuiz)
  useEffect(() => {
    setState(buildInitialState(deckSource, allKana, groups))
  }, [deckSource, allKana]) // eslint-disable-line react-hooks/exhaustive-deps

  const currentCard = state.deck[state.currentIndex] as KanaCharacter | undefined

  const answer = useCallback((choiceId: string) => {
    if (state.phase !== 'question' || !currentCard) return
    const isCorrect = choiceId === currentCard.id
    setState(prev => ({
      ...prev,
      selected: choiceId,
      score: isCorrect ? prev.score + 1 : prev.score,
      wrongIds: isCorrect ? prev.wrongIds : [...prev.wrongIds, currentCard.id],
      phase: 'feedback',
    }))
  }, [state.phase, currentCard])

  const next = useCallback(() => {
    setState(prev => {
      const nextIndex = prev.currentIndex + 1
      if (nextIndex >= prev.deck.length) {
        return { ...prev, phase: 'complete' }
      }
      const nextCard = prev.deck[nextIndex]
      return {
        ...prev,
        currentIndex: nextIndex,
        choices: generateChoices(nextCard, poolFor(nextCard, allKana, groups)),
        selected: null,
        phase: 'question',
      }
    })
  }, [allKana, groups])

  const restart = useCallback(() => {
    setState(buildInitialState(deckSource, allKana, groups))
  }, [deckSource, allKana, groups])

  const retryWrong = useCallback(() => {
    const wrongKana = allKana.filter(k => state.wrongIds.includes(k.id))
    if (wrongKana.length === 0) return
    setState(buildInitialState(wrongKana, allKana, groups))
  }, [state.wrongIds, allKana, groups])

  const durationSeconds = Math.round((Date.now() - state.startTime) / 1000)

  return {
    currentCard,
    choices: state.choices,
    selected: state.selected,
    score: state.score,
    phase: state.phase,
    currentIndex: state.currentIndex,
    total: state.deck.length,
    wrongIds: state.wrongIds,
    durationSeconds,
    answer,
    next,
    restart,
    retryWrong,
  }
}
