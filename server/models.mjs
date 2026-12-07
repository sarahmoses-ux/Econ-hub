import mongoose from 'mongoose'

const { Schema, model } = mongoose

export const Student = model('Student', new Schema({
  email: { type: String, required: true, unique: true },
  profile: {
    name: { type: String, default: '' },
    university: { type: String, default: 'mcpherson' },
    level: { type: Number, default: 100 },
  },
  profileSaved: { type: Boolean, default: false },
  completed: { type: [String], default: [] },
  latestQuiz: { type: Number, default: null },
}, { timestamps: true }))

const challengeSchema = new Schema({
  _id: String,
  challengeId: { type: String, required: true },
  digest: { type: String, required: true },
  attempts: { type: Number, required: true },
  resendAfter: { type: Date, required: true },
  expiresAt: { type: Date, required: true },
})
challengeSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })
export const Challenge = model('EmailChallenge', challengeSchema)

const sessionSchema = new Schema({
  _id: String,
  studentId: { type: Schema.Types.ObjectId, required: true },
  expiresAt: { type: Date, required: true },
})
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })
export const Session = model('StudentSession', sessionSchema)
