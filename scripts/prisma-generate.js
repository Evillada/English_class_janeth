#!/usr/bin/env node
'use strict'
// Run prisma generate. Use dummy DB URL if not set (e.g. on Vercel build where app uses Supabase).
if (!process.env.DATABASE_URL) process.env.DATABASE_URL = 'postgresql://localhost:5432/build'
if (!process.env.DIRECT_URL) process.env.DIRECT_URL = 'postgresql://localhost:5432/build'
require('child_process').execSync('npx prisma generate', { stdio: 'inherit' })
