'use client'

import { createBrowserClient } from '@supabase/ssr'
import { useRouter, useSearchParams } from 'next/navigation'
import { GoogleOAuthProvider, GoogleLogin, CredentialResponse } from '@react-oauth/google'
import { useState, Suspense } from 'react'
import Link from 'next/link'
import { ArrowLeft, ChevronDown, Eye, EyeOff, LoaderCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ThemeToggle } from '@/components/theme-toggle'
import { useTheme } from '@/components/theme-provider'

const errorMessages: Record<string, string> = {
  'auth/invalid-credential': 'Invalid email or password. Please try again.',
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/user-not-found': 'No account found with this email.',
  'auth/wrong-password': 'Incorrect password. Please try again.',
  'auth/email-already-in-use': 'An account with this email already exists.',
  'auth/weak-password': 'Password should be at least 6 characters.',
  'auth/too-many-requests': 'Too many failed attempts. Please try again later.',
  'auth/user-disabled': 'This account has been disabled.',
  'auth/operation-not-allowed': 'Email/password login is not enabled.',
  'auth/network-request-failed': 'Network error. Please check your connection.',
  'auth/internal-error': 'An internal error occurred. Please try again.',
  'auth/invalid-api-key': 'Server configuration error. Please contact support.',
  'auth/unauthenticated-domain': 'This domain is not authorized for login.',
}

const getErrorMessage = (error: any) => {
  if (error?.code && errorMessages[error.code]) {
    return errorMessages[error.code]
  }
  if (error?.message) {
    const message = error.message.toLowerCase()
    if (message.includes('network') || message.includes('fetch')) {
      return 'Network error. Please check your connection.'
    }
    if (message.includes('timeout')) {
      return 'Request timed out. Please try again.'
    }
    return error.message
  }
  return 'Something went wrong. Please try again.'
}

function LoginForm() {
  const router = useRouter()
  const { resolvedTheme } = useTheme()
  const searchParams = useSearchParams()
  const [error, setError] = useState<{ message: string; type: 'error' | 'success' } | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showEmailForm, setShowEmailForm] = useState(false)
  
  const handleGoogleSuccess = async (credentialResponse: CredentialResponse) => {
    try {
      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
      )

      if (credentialResponse.credential) {
        const { error } = await supabase.auth.signInWithIdToken({
          provider: 'google',
          token: credentialResponse.credential,
        })
        
        if (error) throw error
        
        // Successful login, redirect back to where they came from
        const nextUrl = searchParams.get('next') || '/'
        router.push(nextUrl)
        router.refresh()
      }
    } catch (err: any) {
      setError({ message: err.message || 'Failed to authenticate', type: 'error' })
    }
  }

  const handleEmailLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    
    const formData = new FormData(e.currentTarget)
    const email = formData.get('email') as string
    const password = formData.get('password') as string

    if (!email || !password) {
      setError({ message: 'Please fill in all fields.', type: 'error' })
      return
    }

    setIsLoading(true)

    try {
      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
      )

      let { data, error: signInError } = await supabase.auth.signInWithPassword({ email, password })
      
      if (signInError && signInError.message.includes('Invalid login credentials')) {
        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({ 
          email, 
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`
          }
        })
        
        if (signUpError) {
          if (signUpError.message.includes('already registered') || signUpError.message.includes('User already registered')) {
            throw new Error('Invalid password. Please try again.')
          } else {
            throw signUpError
          }
        }
        
        if (signUpData.user?.identities != null && signUpData.user.identities.length === 0) {
          throw new Error('Email already registered. If you used Google to sign in before, please use the "Continue with Google" option, or check your password.')
        }

        if (signUpData.user && !signUpData.session) {
          throw { message: 'Account created! Please check your email to verify and continue logging in.', type: 'success' }
        }
        
      } else if (signInError) {
        throw signInError
      }

      // Successful login - redirect will happen
      const nextUrl = searchParams.get('next') || '/'
      router.push(nextUrl)
      router.refresh()
    } catch (err: any) {
      if (err.type === 'success') {
        setError(err)
      } else {
        console.error("Login error:", err)
        setError({ message: getErrorMessage(err), type: 'error' })
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || ''}>
      <div className="flex min-h-dvh flex-col bg-background">
        <header className="mx-auto flex w-full max-w-[688px] items-center justify-between px-4 sm:px-6">
          <Button asChild variant="ghost">
            <Link href="/"><ArrowLeft className="size-4" aria-hidden="true" /> Apps</Link>
          </Button>
          <ThemeToggle />
        </header>
        <main className="mx-auto my-auto w-full max-w-[408px] px-6 py-12">
          <h1 className="app-title text-center">Sign in</h1>
          <p className="mt-2 text-center text-muted-foreground">Sign in to use the apps.</p>
          <div className="mt-7 flex justify-center">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => setError({ message: 'Google sign-in failed. Try again or use email.', type: 'error' })}
              theme={resolvedTheme === 'dark' ? 'filled_black' : 'outline'}
              size="large"
              text="signin_with"
              shape="pill"
            />
          </div>
          <div className="mt-3 flex justify-center">
            <Button type="button" variant="ghost" aria-expanded={showEmailForm} aria-controls="email-sign-in"
              onClick={() => setShowEmailForm((visible) => !visible)}>
              {showEmailForm ? 'Hide email sign-in' : 'Use email'}
              <ChevronDown className={`size-4 transition-transform ${showEmailForm ? 'rotate-180' : ''}`} aria-hidden="true" />
            </Button>
          </div>

          {error && (
            <p role={error.type === 'success' ? 'status' : 'alert'} className={`mt-4 text-center text-sm ${error.type === 'success' ? 'text-foreground' : 'text-destructive'}`}>
              {error.message}
            </p>
          )}

          <form id="email-sign-in" hidden={!showEmailForm} onSubmit={handleEmailLogin} className="mt-5 space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="email" className="text-sm font-medium">Email</label>
              <Input id="email" name="email" type="email" autoComplete="email" required disabled={isLoading} placeholder="you@example.com" />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="password" className="text-sm font-medium">Password</label>
              <div className="relative">
                <Input id="password" name="password" type={showPassword ? 'text' : 'password'} className="pr-12"
                  autoComplete="current-password" required disabled={isLoading} />
                <Button type="button" variant="ghost" size="icon" className="absolute right-0.5 top-0.5"
                  aria-label={showPassword ? 'Hide password' : 'Show password'} disabled={isLoading}
                  onClick={() => setShowPassword((visible) => !visible)}>
                  {showPassword ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
                </Button>
              </div>
            </div>
            <Button type="submit" size="lg" disabled={isLoading} className="w-full">
              {isLoading && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
              {isLoading ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>
        </main>
      </div>
    </GoogleOAuthProvider>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="grid min-h-dvh place-items-center text-muted-foreground">Opening sign-in…</main>}>
      <LoginForm />
    </Suspense>
  )
}
