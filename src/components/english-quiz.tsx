'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { BookOpen, ChevronRight, Trophy } from 'lucide-react'

const QUESTIONS = [
  {
    id: '1',
    question: 'She _____ to the gym every Monday.',
    options: ['go', 'goes', 'going', 'gone'],
    correct: 1,
  },
  {
    id: '2',
    question: 'I have _____ finished my homework.',
    options: ['yet', 'already', 'still', 'since'],
    correct: 1,
  },
  {
    id: '3',
    question: 'If it _____ tomorrow, we will stay at home.',
    options: ['rain', 'rains', 'will rain', 'rained'],
    correct: 1,
  },
  {
    id: '4',
    question: 'The book _____ I bought is very interesting.',
    options: ['who', 'which', 'whom', 'whose'],
    correct: 1,
  },
  {
    id: '5',
    question: 'He asked me where I _____ the previous night.',
    options: ['go', 'went', 'have gone', 'had gone'],
    correct: 3,
  },
  {
    id: '6',
    question: 'By next year, she _____ her degree.',
    options: ['will complete', 'will have completed', 'completes', 'has completed'],
    correct: 1,
  },
  {
    id: '7',
    question: 'I wish I _____ speak French fluently.',
    options: ['can', 'could', 'will', 'would'],
    correct: 1,
  },
  {
    id: '8',
    question: 'Neither the teacher nor the students _____ present.',
    options: ['was', 'were', 'has been', 'is'],
    correct: 1,
  },
]

const LEVELS = [
  { min: 0, max: 2, label: 'Beginner', color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { min: 3, max: 5, label: 'Intermediate', color: 'text-amber-600', bg: 'bg-amber-50' },
  { min: 6, max: 8, label: 'Advanced', color: 'text-violet-600', bg: 'bg-violet-50' },
]

export function EnglishQuiz() {
  const [step, setStep] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)

  const current = QUESTIONS[step]
  const progress = ((step + (done ? 1 : 0)) / QUESTIONS.length) * 100

  function handleAnswer(optionIndex: number) {
    if (done) return
    setSelected(optionIndex)
    if (optionIndex === current.correct) {
      setScore(s => s + 1)
    }
  }

  function handleNext() {
    if (step < QUESTIONS.length - 1) {
      setStep(s => s + 1)
      setSelected(null)
    } else {
      setDone(true)
    }
  }

  function handleRestart() {
    setStep(0)
    setSelected(null)
    setScore(0)
    setDone(false)
  }

  const resultLevel = LEVELS.find(l => score >= l.min && score <= l.max) ?? LEVELS[0]

  return (
    <section className="w-full max-w-2xl mx-auto px-4 py-8 sm:py-12">
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-violet-100 text-violet-600 mb-3">
          <BookOpen className="w-6 h-6" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Quick English Level Quiz</h2>
        <p className="text-slate-600 mt-1">Answer 8 questions to get an idea of your level.</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden">
        <div className="h-2 bg-slate-100" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <div
            className="h-full bg-violet-500 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="p-6 sm:p-8">
          {!done ? (
            <>
              <p className="text-slate-800 font-medium text-lg mb-6">{current.question}</p>
              <div className="space-y-2">
                {current.options.map((opt, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleAnswer(i)}
                    className={cn(
                      'w-full text-left px-4 py-3 rounded-xl border-2 transition-all font-medium',
                      selected === null && 'border-slate-200 hover:border-violet-300 hover:bg-violet-50/50',
                      selected === i && i === current.correct && 'border-emerald-500 bg-emerald-50 text-emerald-800',
                      selected === i && i !== current.correct && 'border-red-300 bg-red-50 text-red-800',
                      selected !== null && selected !== i && i === current.correct && 'border-emerald-500 bg-emerald-50 text-emerald-800',
                      selected !== null && i !== current.correct && i !== selected && 'border-slate-100 bg-slate-50 text-slate-500'
                    )}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              <div className="mt-6 flex justify-end">
                <Button
                  onClick={handleNext}
                  disabled={selected === null}
                  className="bg-violet-500 hover:bg-violet-600"
                >
                  {step < QUESTIONS.length - 1 ? 'Next' : 'See result'}
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </>
          ) : (
            <div className="text-center py-4">
              <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl ${resultLevel.bg} ${resultLevel.color} mb-4`}>
                <Trophy className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">Your result</h3>
              <p className="text-3xl font-bold mt-2 text-slate-900">{score} / {QUESTIONS.length}</p>
              <p className={cn('mt-2 font-semibold', resultLevel.color)}>{resultLevel.label}</p>
              <p className="text-slate-600 mt-2 text-sm max-w-md mx-auto">
                Want to improve? Book a class with us and get a personalized learning plan.
              </p>
              <Button onClick={handleRestart} variant="outline" className="mt-6">
                Retake quiz
              </Button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
