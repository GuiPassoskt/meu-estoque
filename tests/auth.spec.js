import { beforeEach, describe, expect, it, vi } from 'vitest'

const auth = vi.hoisted(() => ({
  signInWithPassword: vi.fn(),
  signInWithOAuth: vi.fn(),
  signOut: vi.fn(),
  signUp: vi.fn(),
  updateUser: vi.fn(),
  resetPasswordForEmail: vi.fn()
}))

vi.mock('@/services/supabase', () => ({
  supabase: { auth }
}))

import useAuthUser from '@/composables/UseAuthUser'

describe('useAuthUser with Supabase Auth v2', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('logs in with email and password and returns the authenticated user', async () => {
    const user = { id: 'user-1', email: 'shop@example.com' }
    auth.signInWithPassword.mockResolvedValue({ data: { user }, error: null })

    await expect(useAuthUser().login({
      email: 'shop@example.com',
      password: 'secure-password'
    })).resolves.toEqual(user)
    expect(auth.signInWithPassword).toHaveBeenCalledWith({
      email: 'shop@example.com',
      password: 'secure-password'
    })
  })

  it('preserves signup metadata and the email confirmation route', async () => {
    const user = { id: 'user-2', email: 'owner@example.com' }
    auth.signUp.mockResolvedValue({ data: { user }, error: null })

    await expect(useAuthUser().register({
      name: 'Store owner',
      email: 'owner@example.com',
      password: 'secure-password'
    })).resolves.toEqual(user)

    expect(auth.signUp).toHaveBeenCalledWith(expect.objectContaining({
      email: 'owner@example.com',
      password: 'secure-password',
      options: expect.objectContaining({
        data: { name: 'Store owner' },
        emailRedirectTo: expect.stringContaining('/me?fromEmail=registrationConfirmation')
      })
    }))
  })

  it('updates the password through the active recovery session', async () => {
    const user = { id: 'user-3' }
    auth.updateUser.mockResolvedValue({ data: { user }, error: null })

    await expect(useAuthUser().resetPassword('recovery-token', 'new-password')).resolves.toEqual(user)
    expect(auth.updateUser).toHaveBeenCalledWith({ password: 'new-password' })
  })

  it('propagates Supabase authentication errors to the UI', async () => {
    const error = new Error('Invalid login credentials')
    auth.signInWithPassword.mockResolvedValue({ data: { user: null }, error })

    await expect(useAuthUser().login({
      email: 'shop@example.com',
      password: 'wrong-password'
    })).rejects.toBe(error)
  })
})
