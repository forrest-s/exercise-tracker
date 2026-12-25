// Adds made-up users with workouts, questions and answers, or removes them again:
//   npm run sample-data            adds them to the database in MONGODB_URI
//   npm run sample-data -- remove  removes them and everything they posted
const { existsSync } = require('fs')
const { randomBytes } = require('crypto')
const mongoose = require('mongoose')
const Comment = require('../models/questionComment')
const Exercise = require('../models/exercise')
const Forum = require('../models/forum')
const Shared = require('../models/sharedWorkout')
const Template = require('../models/template')
const User = require('../models/user')
const Workout = require('../models/workout')
const { people, questions } = require('./sample-content')

const DAY = 24 * 60 * 60 * 1000
const categoryIds = { abs: 10, arms: 8, back: 12, calves: 14, chest: 11, legs: 9, shoulders: 13, cardio: 15 }

// fixed ids, so removing can never match a real user who picked the same name
const userId = index => new mongoose.Types.ObjectId(`5a4d504c45000000000000${String(index + 1).padStart(2, '0')}`)
const users = people.map(({ username }, index) => ({ _id: userId(index), username }))
const sampleIds = users.map(each => each._id)
const byName = Object.fromEntries(users.map(each => [each.username, each]))
const idsOf = names => names.map(name => byName[name]._id)

// the app sorts questions by id, and ids start with the time they were made
const idFrom = date => new mongoose.Types.ObjectId(
  Math.floor(date.getTime() / 1000).toString(16).padStart(8, '0') + String(new mongoose.Types.ObjectId()).slice(8)
)
const ago = (now, days, hours = 0) => new Date(now.getTime() - days * DAY - hours * 60 * 60 * 1000)

// workout dates are plain days, saved as midnight UTC
function dayAgo(now, days) {
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - days)
  return new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
}

function buildWorkouts(person, now) {
  const user = byName[person.username]
  const workouts = [], exercises = [], shared = []
  for (let week = 0; week < person.weeks; week++) {
    const weeksAgo = person.weeks - 1 - week
    for (const [index, plan] of person.plans.entries()) {
      if (person.missed?.includes(`${week}-${index}`)) continue
      const days = weeksAgo * 7 + plan.daysAgo
      const saved = plan.exercises.map(({ name, category, equipment, sets }) => ({
        _id: new mongoose.Types.ObjectId(),
        name,
        category: { title: category, id: categoryIds[category] },
        equipment,
        sets: sets(week).map((set, setIndex) => ({ ...set, setNum: setIndex + 1 })),
        user: user._id
      }))
      // long enough for its cardio
      const cardio = saved.flatMap(each => each.sets).reduce((total, set) => total + (set.seconds ?? 0), 0)
      const minutes = plan.duration + (week * 7 + index * 3) % 9
      const workout = {
        _id: new mongoose.Types.ObjectId(),
        title: plan.title,
        date: dayAgo(now, days),
        createdOn: ago(now, days),
        duration: Math.max(minutes, Math.ceil(cardio / 60) + 6),
        warmUp: plan.warmUp ?? true,
        exercises: saved.map(each => each._id),
        user: user._id,
        username: user.username,
        shared: { isShared: false, sharedId: [] }
      }
      // the latest one of a plan is the one to share
      if (plan.likedBy && weeksAgo === 0) {
        const record = {
          _id: new mongoose.Types.ObjectId(),
          sharedWorkout: workout._id,
          sharedOn: workout.createdOn,
          likeWorkout: idsOf(plan.likedBy)
        }
        workout.shared = { isShared: true, sharedId: [record._id] }
        shared.push(record)
      }
      workouts.push(workout)
      exercises.push(...saved)
    }
  }
  return { workouts, exercises, shared }
}

function buildTemplates({ username, plans, templates = [] }) {
  return plans.filter(({ title }) => templates.includes(title)).map(({ title, exercises }) => ({
    user: byName[username]._id,
    name: title,
    exercises: exercises.map(({ name, category, equipment }) => ({
      name, equipment, category: { title: category, id: categoryIds[category] }
    }))
  }))
}

function buildQuestions(now) {
  const comments = []
  const forums = questions.map(({ by, daysAgo, question, category = 'Other', subcategory = 'other', likedBy, answers }) => {
    const asked = ago(now, daysAgo)
    const _id = idFrom(asked)
    const own = answers.map(answer => {
      const date = ago(now, daysAgo, -answer.hoursLater)
      return {
        _id: idFrom(date),
        comment: answer.text,
        date,
        questionId: _id,
        user: byName[answer.by]._id,
        username: answer.by,
        agree: idsOf(answer.agree)
      }
    })
    comments.push(...own)
    return {
      _id,
      question,
      date: asked,
      category,
      subcategory,
      likes: idsOf(likedBy),
      comments: own.map(each => each._id),
      user: byName[by]._id,
      username: by
    }
  })
  return { forums, comments }
}

async function addSampleData({ password, now = new Date() }) {
  const names = users.map(each => each.username)
  if (await User.exists({ _id: { $in: sampleIds } })) {
    throw new Error('The sample users are already there. Remove them first to start over.')
  }
  const taken = await User.distinct('username', { username: { $in: names } })
  if (taken.length) throw new Error(`Nothing was added: these usernames belong to other people: ${taken.join(', ')}`)

  const built = people.map(person => buildWorkouts(person, now))
  const all = key => built.flatMap(each => each[key])
  const { forums, comments } = buildQuestions(now)
  try {
    // create, not insertMany, so the passwords are encrypted
    await User.create(people.map(({ weeks }, index) => ({ ...users[index], password, memberSince: ago(now, weeks * 7 + 3) })))
    await Exercise.insertMany(all('exercises'))
    await Workout.insertMany(all('workouts'))
    await Shared.insertMany(all('shared'))
    await Template.insertMany(people.flatMap(buildTemplates))
    await Forum.insertMany(forums)
    await Comment.insertMany(comments)
  }
  catch (err) {
    // all or nothing
    await removeSampleData()
    throw err
  }
  return { users: names, workouts: all('workouts').length, shared: all('shared').length, questions: forums.length, answers: comments.length }
}

// also removes what real users did with it: their answers to sample questions and likes on sample posts
async function removeSampleData() {
  const own = { user: { $in: sampleIds } }
  const [workoutIds, questionIds, commentIds] = await Promise.all([Workout, Forum, Comment].map(model => model.distinct('_id', own)))

  await Shared.deleteMany({ sharedWorkout: { $in: workoutIds } })
  await Comment.deleteMany({ $or: [own, { questionId: { $in: questionIds } }] })
  await Forum.deleteMany(own)
  await Workout.deleteMany(own)
  await Exercise.deleteMany(own)
  await Template.deleteMany(own)
  // what the sample users left on real posts, if somebody logged in as them
  await Forum.updateMany({ comments: { $in: commentIds } }, { $pull: { comments: { $in: commentIds } } })
  for (const [model, field] of [[Forum, 'likes'], [Comment, 'agree'], [Shared, 'likeWorkout']]) {
    await model.updateMany({ [field]: { $in: sampleIds } }, { $pull: { [field]: { $in: sampleIds } } })
  }
  // last, so a removal that was cut off can be run again
  const { deletedCount } = await User.deleteMany({ _id: { $in: sampleIds } })
  return { users: deletedCount, workouts: workoutIds.length, questions: questionIds.length }
}

async function main() {
  const action = process.argv[2] ?? 'add'
  if (!['add', 'remove'].includes(action)) throw new Error('Use: npm run sample-data, or npm run sample-data -- remove')
  if (existsSync('.env')) process.loadEnvFile()
  if (!process.env.MONGODB_URI) throw new Error('Set MONGODB_URI to the database to use')

  await mongoose.connect(process.env.MONGODB_URI)
  const { host, name } = mongoose.connection
  console.log(`Database: ${name} on ${host}`)
  if (action === 'remove') {
    const removed = await removeSampleData()
    console.log(`Removed ${removed.users} users, ${removed.workouts} workouts and ${removed.questions} questions`)
    return
  }
  // random, because anyone can read this file
  const password = randomBytes(9).toString('base64url')
  const added = await addSampleData({ password })
  console.log(`Added ${added.workouts} workouts (${added.shared} shared), ${added.questions} questions and ${added.answers} answers`)
  console.log(`Users: ${added.users.join(', ')}`)
  console.log(`Password for all of them, shown only this once: ${password}`)
}

if (require.main === module) {
  main()
    .catch(err => {
      console.error(err.message)
      process.exitCode = 1
    })
    .finally(() => mongoose.disconnect())
}

module.exports = { addSampleData, removeSampleData }
