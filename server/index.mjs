import mongoose from 'mongoose'
import nodemailer from 'nodemailer'
import { createApp } from './app.mjs'
import { Challenge, Session, Student } from './models.mjs'

const resendApiKey = process.env.RESEND_API_KEY
const required = ['MONGODB_URI', 'OTP_SECRET', 'APP_ORIGIN', 'SMTP_FROM']
if (!resendApiKey) required.push('SMTP_HOST', 'SMTP_USER', 'SMTP_PASS')
const missing = required.filter(key => !process.env[key])
if (missing.length) throw new Error('Missing server configuration: ' + missing.join(', '))
const origin = new URL(process.env.APP_ORIGIN).origin
if (process.env.OTP_SECRET.length < 32) throw new Error('OTP_SECRET must contain at least 32 random characters.')
const port = Number(process.env.PORT ?? 3001)
const host = process.env.RENDER === 'true' ? '0.0.0.0' : (process.env.API_HOST ?? '127.0.0.1')
const smtpPort = Number(process.env.SMTP_PORT ?? 587)
const secureSmtp = [465, 2465].includes(smtpPort)
const transport = resendApiKey ? null : nodemailer.createTransport({
  host: process.env.SMTP_HOST, port: smtpPort, secure: secureSmtp,
  requireTLS: !secureSmtp,
  dnsTimeout: 5_000, connectionTimeout: 8_000, greetingTimeout: 8_000, socketTimeout: 10_000,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
})
await mongoose.connect(process.env.MONGODB_URI)
await Promise.all([Student.init(), Challenge.init(), Session.init()])

const app = createApp({
  origin,
  otpSecret: process.env.OTP_SECRET,
  trustProxy: process.env.TRUST_PROXY_HOPS ? Number(process.env.TRUST_PROXY_HOPS) : undefined,
  async sendOtp(email, code) {
    const message = {
      from: process.env.SMTP_FROM, to: email, subject: 'Your EconHub verification code',
      text: `Your EconHub verification code is ${code}. It expires in 10 minutes. If you did not request this code, you can ignore this email.`,
    }
    if (transport) {
      await transport.sendMail(message)
      return
    }
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${resendApiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...message, to: [email] }),
      signal: AbortSignal.timeout(12_000),
    })
    await response.arrayBuffer()
    if (!response.ok) {
      throw Object.assign(new Error('Resend rejected the verification email'), {
        code: 'RESEND_API_ERROR',
        responseCode: response.status,
      })
    }
  },
})
const server = app.listen(port, host, () => {
  const address = server.address()
  console.log(`EconHub server listening on ${address.address}:${address.port}`)
})
