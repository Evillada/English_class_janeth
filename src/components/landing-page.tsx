'use client'

import Link from 'next/link'
import { BookOpen, Users, GraduationCap, Briefcase, MessageCircle, Instagram, Facebook } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { EnglishQuiz } from '@/components/english-quiz'

interface Plan {
  id: string
  name: string
  price_per_class: number
  classes_per_month?: number | null
  description?: string | null
}

interface LandingPageProps {
  plans: Plan[]
}

const SERVICES = [
  { icon: Users, title: 'Kids & Teens', desc: 'Fun, age-appropriate lessons for young learners.' },
  { icon: GraduationCap, title: 'Adults', desc: 'Flexible schedules and real-world communication skills.' },
  { icon: Briefcase, title: 'Business English', desc: 'Professional vocabulary and meetings practice.' },
]

export function LandingPage({ plans }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200/60">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-semibold text-slate-900">
            <div className="w-8 h-8 bg-violet-500 rounded-lg flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-white" />
            </div>
            English Classes
          </Link>
          <Link href="/login">
            <Button variant="outline" size="sm" className="border-violet-200 text-violet-700 hover:bg-violet-50">
              Sign In
            </Button>
          </Link>
        </div>
      </header>

      <main>
        <section className="max-w-6xl mx-auto px-4 py-16 sm:py-24 text-center">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 tracking-tight">
            Learn English <span className="text-violet-500">your way</span>
          </h1>
          <p className="mt-4 text-lg sm:text-xl text-slate-600 max-w-2xl mx-auto">
            Private and group classes for all ages. Flexible schedules and experienced teachers.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 justify-center">
            <Link href="/login">
              <Button size="lg" className="bg-violet-500 hover:bg-violet-600 text-base px-6">
                Get Started
              </Button>
            </Link>
            <a href="#quiz">
              <Button size="lg" variant="outline" className="text-base px-6">
                Take a level quiz
              </Button>
            </a>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-4 py-12 sm:py-16 border-t border-slate-100">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 text-center mb-10">What we offer</h2>
          <div className="grid sm:grid-cols-3 gap-6">
            {SERVICES.map((s) => (
              <div
                key={s.title}
                className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="w-12 h-12 rounded-xl bg-violet-100 flex items-center justify-center text-violet-600 mb-4">
                  <s.icon className="w-6 h-6" />
                </div>
                <h3 className="font-semibold text-slate-900 text-lg">{s.title}</h3>
                <p className="text-slate-600 mt-1">{s.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {plans.length > 0 && (
          <section className="max-w-6xl mx-auto px-4 py-12 sm:py-16 border-t border-slate-100">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 text-center mb-10">Plans & pricing</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {plans.map((plan) => (
                <div
                  key={plan.id}
                  className="p-6 rounded-2xl bg-white border-2 border-slate-200 hover:border-violet-200 transition-colors"
                >
                  <h3 className="font-semibold text-slate-900 text-lg">{plan.name}</h3>
                  <p className="mt-2 text-2xl font-bold text-violet-600">
                    ${(plan.price_per_class / 1000).toFixed(0)}k <span className="text-sm font-normal text-slate-500">/ class</span>
                  </p>
                  {plan.classes_per_month && (
                    <p className="text-slate-600 text-sm mt-1">{plan.classes_per_month} classes per month</p>
                  )}
                  {plan.description && <p className="text-slate-500 text-sm mt-2">{plan.description}</p>}
                  <Link href="/login" className="mt-4 block">
                    <Button variant="outline" className="w-full">Book a class</Button>
                  </Link>
                </div>
              ))}
            </div>
          </section>
        )}

        <section id="quiz" className="border-t border-slate-100 bg-slate-50/50">
          <EnglishQuiz />
        </section>

        <section className="max-w-6xl mx-auto px-4 py-12 sm:py-16 border-t border-slate-100">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 text-center mb-10">Latest news</h2>
          <div className="text-center text-slate-500 py-8 rounded-2xl bg-slate-50 border border-dashed border-slate-200">
            <p>No posts yet. Check back soon!</p>
          </div>
        </section>

        <section className="max-w-6xl mx-auto px-4 py-12 sm:py-16 border-t border-slate-100">
          <h2 className="text-2xl font-bold text-slate-900 text-center mb-8">Follow us</h2>
          <div className="flex justify-center gap-4">
            <a href="#" className="p-3 rounded-xl bg-slate-100 text-slate-600 hover:bg-violet-100 hover:text-violet-600 transition-colors" aria-label="Instagram">
              <Instagram className="w-5 h-5" />
            </a>
            <a href="#" className="p-3 rounded-xl bg-slate-100 text-slate-600 hover:bg-violet-100 hover:text-violet-600 transition-colors" aria-label="Facebook">
              <Facebook className="w-5 h-5" />
            </a>
            <a href="#" className="p-3 rounded-xl bg-slate-100 text-slate-600 hover:bg-violet-100 hover:text-violet-600 transition-colors" aria-label="WhatsApp">
              <MessageCircle className="w-5 h-5" />
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-slate-50 py-8">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-semibold text-slate-700">
            <BookOpen className="w-4 h-4 text-violet-500" />
            English Classes
          </div>
          <p className="text-slate-500 text-sm">© {new Date().getFullYear()} English Classes. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
