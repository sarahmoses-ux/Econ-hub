import { createHash, createHmac, randomBytes, randomInt } from 'node:crypto'
import { resolve } from 'node:path'
import express from 'express'
import { rateLimit } from 'express-rate-limit'
import { Challenge, Session, Student } from './models.mjs'
import { universities } from '../src/data/curriculum.ts'
import { lessonPaths, questions } from '../src/features/equilibrium.ts'

import { createPulseFeed } from '../worker/pulse.mjs'
import { indicators } from '../src/data/indicators.ts'

const tenMinutes = 10 * 60_000
const sessionDuration = 14 * 24 * 60 * 60_000
const cookieName = 'econhub_session'
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const normalizeEmail = value => typeof value === 'string' ? value.trim().toLowerCase() : ''
const tokenHash = value => createHash('sha256').update(value).digest('hex')

function readSession(request) {
  const token = /(?:^|;\s*)econhub_session=([a-f0-9]{64})(?:;|$)/.exec(request.headers.cookie ?? '')?.[1]
  return token ? tokenHash(token) : null
}

function snapshot(student) {
  const { name, university, level } = student.profile
  return {
    auth: 'email-otp',
    needsSetup: !student.profileSaved,
    student: { name, university, level },
    progress: { completed: student.completed, latestQuiz: student.latestQuiz },
  }
}

export function createApp({ origin, otpSecret, sendOtp, trustProxy }) {
  const app = express()
  const cookie = { httpOnly: true, secure: origin.startsWith('https:'), sameSite: 'lax', path: '/' }
  const digest = (email, challengeId, code) => createHmac('sha256', otpSecret).update(`${email}\n${challengeId}\n${code}`).digest('hex')
  app.disable('x-powered-by')
  if (trustProxy !== undefined) app.set('trust proxy', trustProxy)
  app.use('/api', (req, res, next) => {
    res.set({ 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' })
    if (!['GET', 'HEAD'].includes(req.method) && req.get('origin') !== origin) {
      return res.status(403).json({ error: 'Open EconHub to make changes.' })
    }
    next()
  })
  app.use('/api', express.json({ limit: '8kb' }))

  const limit = (count, error) => rateLimit({
    windowMs: tenMinutes, limit: count, standardHeaders: 'draft-8', legacyHeaders: false,
    message: { error },
  })

  app.post('/api/auth/request-code', limit(20, 'Too many code requests. Try again later.'), async (req, res) => {
    const email = normalizeEmail(req.body?.email)
    if (!emailPattern.test(email) || email.length > 254) return res.status(400).json({ error: 'Enter a valid email address.' })
    const now = new Date()
    const challengeId = randomBytes(24).toString('hex')
    const code = String(randomInt(0, 1_000_000)).padStart(6, '0')
    try {
      await Challenge.updateOne(
        { _id: email, resendAfter: { $lte: now } },
        { $set: { challengeId, digest: digest(email, challengeId, code), attempts: 0,
          resendAfter: new Date(+now + 60_000), expiresAt: new Date(+now + tenMinutes) } },
        { upsert: true },
      )
    } catch (error) {
      if (error.code === 11000) return res.status(429).json({ error: 'Wait a minute before requesting another code.' })
      throw error
    }
    try {
      await sendOtp(email, code)
    } catch (error) {
      console.error('EconHub verification email failed', error.code ?? error.name, error.responseCode ?? '')
      await Challenge.deleteOne({ _id: email, challengeId })
      return res.status(503).json({ error: 'The email could not be sent. Try again shortly.' })
    }
    return res.json({ challengeId })
  })

  app.post('/api/auth/verify-code', limit(50, 'Too many verification attempts. Try again later.'), async (req, res) => {
    const email = normalizeEmail(req.body?.email)
    const { challengeId, code } = req.body ?? {}
    if (!emailPattern.test(email) || email.length > 254 || typeof code !== 'string' || !/^\d{6}$/.test(code) ||
      typeof challengeId !== 'string' || !/^[a-f0-9]{48}$/.test(challengeId)) {
      return res.status(400).json({ error: 'Enter the six-digit code from your email.' })
    }
    const challenge = { _id: email, challengeId, expiresAt: { $gt: new Date() }, attempts: { $lt: 5 } }
    const consumed = await Challenge.findOneAndDelete({ ...challenge, digest: digest(email, challengeId, code) })
    if (!consumed) {
      await Challenge.updateOne(challenge, { $inc: { attempts: 1 } })
      return res.status(400).json({ error: 'This code is incorrect or expired. Request a new code if needed.' })
    }

    let student
    try {
      student = await Student.findOneAndUpdate({ email }, { $setOnInsert: { email } }, { upsert: true, returnDocument: 'after' })
    } catch (error) {
      if (error.code !== 11000) throw error
      student = await Student.findOne({ email })
    }
    const token = randomBytes(32).toString('hex')
    const previous = readSession(req)
    if (previous) await Session.deleteOne({ _id: previous })
    await Session.create({ _id: tokenHash(token), studentId: student._id, expiresAt: new Date(Date.now() + sessionDuration) })
    return res.cookie(cookieName, token, { ...cookie, maxAge: sessionDuration }).json({ needsSetup: !student.profileSaved })
  })

  app.post('/api/auth/logout', async (req, res) => {
    const hash = readSession(req)
    if (hash) await Session.deleteOne({ _id: hash })
    return res.clearCookie(cookieName, cookie).sendStatus(204)
  })

  async function requireStudent(req, res, next) {
    const hash = readSession(req)
    const session = hash && await Session.findOne({ _id: hash, expiresAt: { $gt: new Date() } }).lean()
    const student = session && await Student.findById(session.studentId).lean()
    if (!student) return res.status(401).json({ auth: 'email-otp', error: 'Sign in to open your student dashboard.' })
    req.student = student
    next()
  }

  app.get('/api/account', requireStudent, (req, res) => res.json(snapshot(req.student)))
  app.put('/api/account', requireStudent, async (req, res) => {
    const body = req.body
    const profile = body?.student
    const validProfile = profile && typeof profile.name === 'string' && profile.name.trim().length <= 40 &&
      universities.some(item => item.id === profile.university) && [100, 200, 300, 400].includes(profile.level)
    const validScore = score => Number.isInteger(score) && score >= 0 && score <= questions.length
    let change
    switch (body?.action) {
      case 'profile':
        if (validProfile) change = { $set: { profile: { name: profile.name.trim(), university: profile.university, level: profile.level }, profileSaved: true } }
        break
      case 'lesson':
        if (lessonPaths.includes(body.path)) change = { $addToSet: { completed: body.path } }
        break
      case 'quiz':
        if (validScore(body.score)) change = { $set: { latestQuiz: body.score } }
        break
      case 'import': {
        const progress = body.progress
        if (!validProfile || !Array.isArray(progress?.completed) || progress.completed.length > lessonPaths.length ||
          !progress.completed.every(path => lessonPaths.includes(path)) ||
          (progress.latestQuiz !== null && !validScore(progress.latestQuiz))) break
        const literal = value => ({ $literal: value })
        change = [{ $set: {
          profile: { $cond: ['$profileSaved', '$profile', literal({
            name: profile.name.trim(), university: profile.university, level: profile.level,
          })] },
          profileSaved: true,
          completed: { $setUnion: ['$completed', literal(progress.completed)] },
          latestQuiz: { $ifNull: ['$latestQuiz', literal(progress.latestQuiz)] },
        } }]
        break
      }
    }
    if (!change) return res.status(400).json({ error: 'Invalid account update.' })
    const updated = await Student.findByIdAndUpdate(req.student._id, change, {
      returnDocument: 'after', updatePipeline: Array.isArray(change),
    }).lean()
    return res.json(snapshot(updated))
  })

  const pulse = createPulseFeed(indicators)
  app.get('/api/pulse', async (_req, res) => res.json(await pulse()))
  app.use('/api', (_req, res) => res.status(404).json({ error: 'This service is unavailable on this server.' }))
  app.use('/assets', express.static(resolve('dist/assets'), { immutable: true, maxAge: '1y' }))
  app.get('/students.jpg', (_req, res) => res.sendFile(resolve('dist/students.jpg')))
  app.get('/', (_req, res) => res.sendFile(resolve('dist/index.html')))
  app.use((error, _req, res, _next) => {
    if (error.status === 400 || error.status === 413) return res.status(error.status).json({ error: 'Invalid request.' })
    console.error('EconHub request failed', error.name, error.code ?? '')
    return res.status(503).json({ error: 'EconHub could not complete this request. Try again.' })
  })
  return app
}
