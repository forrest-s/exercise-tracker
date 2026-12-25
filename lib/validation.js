const { z } = require('zod')
const { httpError } = require('./http')

const text = max => z.string().trim().min(1, 'is required').max(max, `must be ${max} characters or fewer`)
const amount = z.coerce.number().min(0, "can't be negative")
const objectId = z.string().regex(/^[0-9a-f]{24}$/i, 'is not a valid id')

const signupBody = z.object({
  username: z.string().regex(/^\S+$/, "can't be empty or contain spaces").max(50, 'must be 50 characters or fewer').toLowerCase(),
  // bcrypt ignores anything after 72 bytes
  password: z.string().min(8, 'must be at least 8 characters').max(72, 'must be 72 characters or fewer')
})
// accounts made before the signup rules can still log in
const loginBody = z.object({
  username: z.string().min(1, 'is required').toLowerCase(),
  password: z.string().min(1, 'is required')
})
const equipment = z.enum(['barbell', 'dumbbell', 'kettlebell', 'machine', 'bodyweight', 'cardio'])
// which exercise it is
const exerciseInfo = {
  name: text(200),
  category: z.object({ title: z.string().max(50), id: z.number() }).optional(),
  id: z.string().max(100).optional()
}
const exerciseBody = z.object({
  ...exerciseInfo,
  desc: z.string().max(20000).optional(),
  equipment: equipment.optional(),
  sets: z.array(z.object({
    setNum: z.number(),
    reps: amount.optional(),
    weight: amount.optional(),
    miles: amount.optional(),
    seconds: amount.optional()
  })).max(100).default([])
}).refine(
  ({ equipment, sets }) => sets.every(({ reps, weight, seconds }) =>
    equipment === 'cardio' ? seconds !== undefined : reps !== undefined && weight !== undefined),
  { path: ['sets'], message: 'need a time for cardio, or reps and weight for anything else' }
)
const workoutBody = z.object({
  title: text(200),
  date: z.iso.date('must be a date'),
  duration: amount,
  warmUp: z.union([z.boolean(), z.stringbool()]).optional(),
  // ids of saved exercises, or new exercises to save with the workout
  exercises: z.array(z.union([objectId, exerciseBody])).max(100).default([])
})
const templateBody = z.object({
  name: text(200),
  exercises: z.array(z.object({ ...exerciseInfo, equipment })).min(1, 'are required').max(100)
})
const shareBody = z.object({ sharedWorkout: objectId })
const questionBody = z.object({
  question: text(2000),
  category: z.string().max(50).optional(),
  subcategory: z.string().max(50).optional()
})
const commentBody = z.object({ comment: text(2000) })

// returns only the fields in the schema, or throws a 400 that names the first bad field
function parse(schema, body) {
  const result = schema.safeParse(body ?? {})
  if (result.success) return result.data
  const { path, message } = result.error.issues[0]
  throw httpError(400, `${path.join('.')}: ${message}`)
}

module.exports = {
  parse, signupBody, loginBody, exerciseBody, workoutBody, templateBody, shareBody, questionBody, commentBody
}
