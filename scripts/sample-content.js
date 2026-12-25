// The made-up people and posts that sample-data.js adds. Each plan is a workout done once a week.
// sets get the week number, starting at 0, so the weights go up over time.

const lift = (name, category, equipment, start, step, reps, every = 1) => ({
  name,
  category,
  equipment,
  sets: week => reps.map(count => ({ weight: start + step * Math.floor(week / every), reps: count }))
})
const bodyweight = (name, category, reps, every = 2) => ({
  name,
  category,
  equipment: 'bodyweight',
  sets: week => reps.map(count => ({ weight: 0, reps: count + Math.floor(week / every) }))
})
// pace is in seconds per mile and gets a little faster every week
const distance = (name, miles, addMiles, pace) => ({
  name,
  category: 'cardio',
  equipment: 'cardio',
  sets: week => {
    const total = Math.round((miles + addMiles * week) * 10) / 10
    return [{ miles: total, seconds: Math.round(total * (pace - week * 4)) }]
  }
})
const timed = (name, minutes) => ({
  name,
  category: 'cardio',
  equipment: 'cardio',
  sets: week => [{ miles: 0, seconds: (minutes + week) * 60 }]
})

const people = [
  {
    username: 'mayalifts',
    weeks: 10,
    missed: ['3-1', '6-2'],
    templates: ['Push day', 'Leg day'],
    plans: [
      {
        title: 'Push day', daysAgo: 5, duration: 52, likedBy: ['tomasg', 'priyak'],
        exercises: [
          lift('Bench Press', 'chest', 'barbell', 85, 5, [8, 8, 6], 2),
          lift('Dumbbell Shoulder Press', 'shoulders', 'dumbbell', 25, 5, [10, 9, 8], 4),
          lift('Triceps Pushdown', 'arms', 'machine', 30, 5, [12, 12, 10], 3)
        ]
      },
      {
        title: 'Pull day', daysAgo: 3, duration: 48,
        exercises: [
          lift('Bent Over Rowing', 'back', 'barbell', 75, 5, [8, 8, 8], 2),
          lift('Lat Pulldown', 'back', 'machine', 70, 5, [10, 10, 9], 3),
          lift('Dumbbell Curl', 'arms', 'dumbbell', 15, 5, [12, 10, 10], 5)
        ]
      },
      {
        title: 'Leg day', daysAgo: 1, duration: 58, likedBy: ['hankbarbell', 'deshawnruns', 'priyak'],
        exercises: [
          lift('Barbell Squat', 'legs', 'barbell', 115, 5, [5, 5, 5]),
          lift('Romanian Deadlift', 'legs', 'barbell', 95, 5, [8, 8, 8], 2),
          lift('Standing Calf Raise', 'calves', 'machine', 90, 10, [15, 15, 12], 3)
        ]
      }
    ]
  },
  {
    username: 'deshawnruns',
    weeks: 9,
    missed: ['4-0'],
    templates: ['Easy run'],
    plans: [
      { title: 'Easy run', daysAgo: 6, duration: 32, warmUp: false, exercises: [distance('Running', 3, 0.1, 610)] },
      {
        title: 'Core and bike', daysAgo: 4, duration: 45,
        exercises: [distance('Cycling', 8, 0.5, 235), bodyweight('Crunches', 'abs', [20, 20, 15]), bodyweight('Leg Raises', 'abs', [12, 12, 10])]
      },
      { title: 'Long run', daysAgo: 2, duration: 70, likedBy: ['mayalifts', 'tomasg'], exercises: [distance('Running', 5, 0.5, 650)] }
    ]
  },
  {
    username: 'priyak',
    weeks: 7,
    missed: ['2-1'],
    plans: [
      {
        title: 'Home workout', daysAgo: 5, duration: 30, likedBy: ['deshawnruns'],
        exercises: [
          bodyweight('Push-Up', 'chest', [8, 7, 6], 1),
          lift('Kettlebell Swing', 'legs', 'kettlebell', 25, 10, [15, 15, 15], 4),
          lift('Goblet Squat', 'legs', 'kettlebell', 25, 10, [10, 10, 10], 4),
          timed('Jump Rope', 5)
        ]
      },
      {
        title: 'Lunch break circuit', daysAgo: 2, duration: 25, warmUp: false,
        exercises: [
          bodyweight('Lunges', 'legs', [12, 12, 12]),
          bodyweight('Sit-Ups', 'abs', [15, 15, 12]),
          timed('Rowing Machine', 8)
        ]
      }
    ]
  },
  {
    username: 'hankbarbell',
    weeks: 10,
    missed: ['5-0', '7-1'],
    templates: ['Squat and bench'],
    plans: [
      {
        title: 'Squat and bench', daysAgo: 6, duration: 72, likedBy: ['mayalifts', 'tomasg'],
        exercises: [
          lift('Barbell Squat', 'legs', 'barbell', 255, 5, [5, 5, 5]),
          lift('Bench Press', 'chest', 'barbell', 185, 5, [5, 5, 5], 2),
          bodyweight('Dips', 'arms', [10, 8, 8], 3)
        ]
      },
      {
        title: 'Deadlift and press', daysAgo: 3, duration: 65,
        exercises: [
          lift('Deadlift', 'back', 'barbell', 295, 10, [5, 3], 1),
          lift('Overhead Press', 'shoulders', 'barbell', 105, 5, [5, 5, 5], 3),
          bodyweight('Pull-Ups', 'back', [7, 6, 5], 3)
        ]
      }
    ]
  },
  {
    username: 'tomasg',
    weeks: 5,
    plans: [
      {
        title: 'Full body A', daysAgo: 4, duration: 42,
        exercises: [
          lift('Leg Press', 'legs', 'machine', 140, 10, [12, 10, 10]),
          lift('Dumbbell Bench Press', 'chest', 'dumbbell', 30, 5, [10, 10, 8], 2),
          lift('Seated Cable Row', 'back', 'machine', 70, 10, [12, 10, 10], 2)
        ]
      },
      {
        title: 'Full body B', daysAgo: 1, duration: 44, likedBy: ['mayalifts'],
        exercises: [
          lift('Barbell Squat', 'legs', 'barbell', 65, 10, [8, 8, 8]),
          lift('Lat Pulldown', 'back', 'machine', 60, 10, [10, 10, 10], 2),
          distance('Treadmill', 1, 0.1, 720)
        ]
      }
    ]
  }
]

const questions = [
  {
    by: 'tomasg', daysAgo: 27, category: 'weights', subcategory: 'legs', likedBy: ['mayalifts', 'priyak'],
    question: 'I just started squatting and my heels lift off the floor at the bottom. Is that a flexibility thing or am I doing something wrong?',
    answers: [
      { by: 'hankbarbell', hoursLater: 3, agree: ['tomasg', 'mayalifts'], text: 'Usually a bit of both. Drop the weight, widen your stance slightly and turn your toes out. Think about keeping your whole foot planted.' },
      { by: 'mayalifts', hoursLater: 9, agree: ['tomasg'], text: 'Goblet squats helped me a lot with this. Holding the weight in front makes it easier to sit back and stay balanced.' }
    ]
  },
  {
    by: 'priyak', daysAgo: 22, category: 'weights', subcategory: 'chest', likedBy: ['tomasg'],
    question: 'How do I get from 8 push-ups to 20? I work out at home and only have one kettlebell.',
    answers: [
      { by: 'mayalifts', hoursLater: 5, agree: ['priyak', 'deshawnruns'], text: 'Do more sets that stop a couple of reps short of your max, three or four days a week. When you run out, finish the set with your hands up on a bench or counter.' },
      { by: 'deshawnruns', hoursLater: 26, agree: ['priyak'], text: 'Write them down every time. Adding one rep a week doesn’t feel like much until you look back at where you started.' }
    ]
  },
  {
    by: 'deshawnruns', daysAgo: 18, category: 'cardio', subcategory: 'running', likedBy: ['priyak', 'tomasg', 'mayalifts'],
    question: 'My long run is around 8 miles now. Does anyone eat something during runs this long, or just before?',
    answers: [
      { by: 'priyak', hoursLater: 7, agree: ['deshawnruns'], text: 'Toast and a banana about an hour before is enough for me at that distance. I only bring food when I’ll be out much longer.' }
    ]
  },
  {
    by: 'mayalifts', daysAgo: 13, category: 'weights', subcategory: 'chest', likedBy: ['hankbarbell', 'tomasg'],
    question: 'My squat goes up almost every week but my bench barely moves. What got yours unstuck?',
    answers: [
      { by: 'hankbarbell', hoursLater: 2, agree: ['mayalifts', 'tomasg'], text: 'Smaller jumps. If your gym has 1.25 lb plates, use them. Bench goes up slower than squat for nearly everyone.' },
      { by: 'tomasg', hoursLater: 20, agree: [], text: 'Following this one, I’m going to need it in a few months.' },
      { by: 'priyak', hoursLater: 31, agree: ['mayalifts'], text: 'A second, lighter bench day each week did it for a friend of mine.' }
    ]
  },
  {
    by: 'hankbarbell', daysAgo: 9, category: 'cardio', subcategory: 'biking', likedBy: ['deshawnruns'],
    question: 'I’ve lifted for years and get winded on the stairs. What’s an easy way to add some cardio without hurting my lifting?',
    answers: [
      { by: 'deshawnruns', hoursLater: 4, agree: ['hankbarbell', 'priyak'], text: 'Two easy bike rides a week, 20 to 30 minutes, slow enough that you can still talk. Put them after lifting or on rest days.' }
    ]
  },
  {
    by: 'priyak', daysAgo: 5, likedBy: ['mayalifts', 'deshawnruns', 'hankbarbell'],
    question: 'How do you all keep going when work gets busy? I keep skipping my second workout of the week.',
    answers: [
      { by: 'tomasg', hoursLater: 6, agree: ['priyak'], text: 'I put it in my calendar like a meeting. Mornings are safer because nothing has gone wrong yet.' },
      { by: 'mayalifts', hoursLater: 11, agree: ['priyak', 'tomasg', 'deshawnruns'], text: 'On bad weeks I let myself do only the first exercise. Most of the time I end up doing the rest anyway.' }
    ]
  },
  {
    by: 'tomasg', daysAgo: 1, category: 'weights', subcategory: 'back', likedBy: [],
    question: 'Is there a real difference between lat pulldowns and assisted pull-ups if I can’t do a pull-up yet?',
    answers: []
  }
]

module.exports = { people, questions }
