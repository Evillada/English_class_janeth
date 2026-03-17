import { createClient } from '@/lib/supabase/server'
import { LandingPage } from '@/components/landing-page'

export default async function Home() {
  let plans: unknown[] = []
  try {
    if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      const supabase = await createClient()
      const { data } = await supabase
        .from('pricing_plans')
        .select('id, name, price_per_class, classes_per_month, description')
        .eq('is_active', true)
        .order('price_per_class')
      plans = data ?? []
    }
  } catch {
    plans = []
  }
  return <LandingPage plans={plans} />
}
