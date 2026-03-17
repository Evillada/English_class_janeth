import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  serverExternalPackages: ['@react-pdf/renderer'],
  allowedDevOrigins: ['localhost', '127.0.0.1', '0.0.0.0'],
  // Reduce bundle: solo importar lo que se usa de estas librerías
  experimental: {
    optimizePackageImports: [
      'lucide-react',
      '@radix-ui/react-checkbox',
      '@radix-ui/react-dialog',
      '@radix-ui/react-dropdown-menu',
      '@radix-ui/react-label',
      '@radix-ui/react-select',
      '@radix-ui/react-tabs',
      'recharts',
    ],
  },
  env: {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
    // CRON_SECRET: no default; set in Vercel so cron endpoint is protected
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID ?? 'placeholder',
    GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET ?? 'placeholder',
    GOOGLE_REDIRECT_URI:
      process.env.GOOGLE_REDIRECT_URI ?? 'http://localhost:3000/api/calendar/callback',
  },
}

export default nextConfig
