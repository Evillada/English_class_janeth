import { createClient } from '@/lib/supabase/server'
import { LandingPage } from '@/components/landing-page'

export default async function Home() {
  const supabase = await createClient()
  const { data: plans } = await supabase
    .from('pricing_plans')
    .select('id, name, price_per_class, classes_per_month, description')
    .eq('is_active', true)
    .order('price_per_class')

  return <LandingPage plans={plans ?? []} />
}
