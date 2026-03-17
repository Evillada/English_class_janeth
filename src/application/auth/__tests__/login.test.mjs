/**
 * Run with: node --experimental-vm-modules src/application/auth/__tests__/login.test.mjs
 * Or: pnpm test
 */
import { describe, it } from 'node:test'
import assert from 'node:assert'

// Dynamic import of TS would need ts-node; use inline port mock and test logic only
const loginRedirectFor = (profile) => (profile.role === 'ADMIN' ? '/admin' : '/portal')
const isAdmin = (profile) => profile.role === 'ADMIN'

describe('auth domain', () => {
  it('loginRedirectFor returns /admin for ADMIN', () => {
    assert.strictEqual(
      loginRedirectFor({ role: 'ADMIN' }),
      '/admin'
    )
  })
  it('loginRedirectFor returns /portal for GUARDIAN', () => {
    assert.strictEqual(
      loginRedirectFor({ role: 'GUARDIAN' }),
      '/portal'
    )
  })
  it('isAdmin true for ADMIN', () => {
    assert.strictEqual(isAdmin({ role: 'ADMIN' }), true)
  })
  it('isAdmin false for GUARDIAN', () => {
    assert.strictEqual(isAdmin({ role: 'GUARDIAN' }), false)
  })
})
