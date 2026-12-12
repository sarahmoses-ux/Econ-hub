import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'

type Props = { signup?: boolean; signedIn: boolean; onVerified: () => void }

async function post(path: string, body: object) {
  const signal = AbortSignal.timeout(35_000)
  const response = await fetch(path, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal,
  }).catch(error => {
    if (signal.aborted) throw new Error('The server is taking too long. Try again shortly.')
    throw error
  })
  if (!response.headers.get('Content-Type')?.includes('application/json')) {
    throw new Error('The student sign-in server is unavailable.')
  }
  const data = await response.json()
  if (!response.ok) throw new Error(data.error ?? 'The request could not be completed.')
  return data
}

export function StudentAuth({ signup = false, signedIn, onVerified }: Props) {
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [challenge, setChallenge] = useState('')
  const [pending, setPending] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const codeInput = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  useEffect(() => {
    if (challenge) codeInput.current?.focus()
  }, [challenge])
  if (signedIn) return <Navigate replace to="/dashboard" />

  async function send() {
    setPending(true)
    setError('')
    setMessage('')
    try {
      const data = await post('/api/auth/request-code', { email })
      setChallenge(data.challengeId)
      setCode('')
      setMessage('The code expires in 10 minutes. Check your spam folder if the email hasn’t arrived.')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The code could not be sent.')
    } finally {
      setPending(false)
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return
    if (!challenge) return send()
    setPending(true)
    setError('')
    try {
      const data = await post('/api/auth/verify-code', { email, challengeId: challenge, code })
      onVerified()
      navigate(data.needsSetup ? '/start' : '/dashboard', { replace: true })
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The code could not be verified.')
    } finally {
      setPending(false)
    }
  }

  return <div className="wrap section narrow">
    <header className="page-heading"><span className="eyebrow">STUDENT ACCOUNT</span>
      <h1>{challenge ? 'Verify your email' : signup ? 'Create your EconHub account' : 'Log in to EconHub'}</h1>
      <p>{challenge ? `Enter the six-digit code sent to ${email.trim()}.` : signup
        ? 'Verify your email to create your account. Then choose your university and academic level.'
        : 'Use your email to receive a one-time sign-in code.'}</p>
    </header>
    <form className="panel setup-form" onSubmit={submit}>
      {challenge
        ? <label>Verification code<input ref={codeInput} value={code}
          onChange={event => setCode(event.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric"
          autoComplete="one-time-code" pattern="[0-9]{6}" required disabled={pending} /></label>
        : <label>Email address<input value={email} onChange={event => setEmail(event.target.value)} type="email"
          autoComplete="email" maxLength={254} required disabled={pending} /></label>}
      {message && <p role="status">{message}</p>}
      {error && <p role="alert">{error}</p>}
      <button className="button primary" disabled={pending}>{pending ? 'Please wait…' : challenge ? 'Verify and continue' : 'Send verification code'}</button>
      {challenge && <div className="actions">
        <button type="button" className="button outline" disabled={pending} onClick={() => void send()}>Resend code</button>
        <button type="button" className="button outline" disabled={pending} onClick={() => { setChallenge(''); setError(''); setMessage('') }}>Change email</button>
      </div>}
    </form>
    {!challenge && <p>{signup ? 'Already have an account? ' : 'New to EconHub? '}<Link className="text-link" to={signup ? '/login' : '/signup'}>{signup ? 'Log in' : 'Sign up'}</Link></p>}
  </div>
}
