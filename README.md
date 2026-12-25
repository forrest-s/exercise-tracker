# Exercise Tracker

A workout logbook. Write down every set, see what you lifted last time, and share workouts with others.

**Try it:** https://exercise-tracker-vbmc.onrender.com. Choose **Try the demo** to look around without an account. The
first visit can take about a minute while the server wakes up.

<p>
  <img src="docs/home.png" width="240" alt="Home page with the best lift of the week drawn as a loaded barbell, and the latest workouts">
  <img src="docs/log.png" width="240" alt="Logging barbell squats, with each set next to the one from last time">
  <img src="docs/progress.png" width="240" alt="Chart of the heaviest barbell squat over nine weeks">
</p>

## Features

- **Logging:** write down sets one by one next to what you did last time, with a drawing of the plates to load
- **Cardio:** distance, time and pace
- **Faster starts:** repeat an earlier workout, or start one from a template
- **Progress:** charts and personal records for every exercise
- **Community:** share workouts, and ask and answer questions
- **Exercise list:** search almost 1,000 exercises by name or muscle group
- **Rest timer**, pounds or kilograms, and light and dark themes
- **Installable:** add it to a phone's home screen, and open it without a connection

## Built with

- **Client:** React, React Router, TanStack Query, Tailwind CSS, Vite
- **Server:** Node, Express, MongoDB with Mongoose, Zod
- **Tests:** Node's test runner, on GitHub Actions for every pull request

## Run it locally

You need [Node 24](https://nodejs.org).

### Quick look, without a database

```
npm install
npm run build
npm run local
```

Open http://localhost:9000 and choose **Try the demo**, or log in as one of the sample users it lists to save things
too. It comes with their workouts, questions and the exercise list. The database is temporary, so everything is gone
when it stops.

### Development

You also need a MongoDB database.

1. Copy `.env.example` to `.env` and fill it in.
2. Run `npm install`, then `npm run import-exercises` to fill the exercise list.
3. Run `npm start` for the API on port 9000. Restart it after changing server code.
4. In another terminal, run `npm install --prefix client`, then `npm start --prefix client`.
5. Open http://localhost:3000.

## Commands

| Command | What it does |
|---|---|
| `npm start` | Runs the server, which also serves the built client |
| `npm run build` | Installs the client's packages and builds it |
| `npm run local` | Runs the built app with a temporary database and sample data |
| `npm test` | Tests the API and scripts, with a temporary database that is downloaded the first time |
| `npm test --prefix client` | Tests the client's calculations, such as plates per side and records |
| `npm run lint --prefix client` | Checks the client code |

These work on the database in `MONGODB_URI`, and print its name first:

| Command | What it does |
|---|---|
| `npm run import-exercises` | Fills or updates the exercise list |
| `npm run sample-data` | Adds five made-up users with workouts and questions, and shows their password once |
| `npm run sample-data -- remove` | Removes them, everything they posted, and all answers to their questions |
| `npm run unused-accounts` | Lists accounts that never saved, posted or liked anything. It changes nothing |

To use another database than the one in `.env`, such as the live one, set `MONGODB_URI` in the terminal first. In
PowerShell:

```powershell
$env:MONGODB_URI = Read-Host "MONGODB_URI"
```

Close that terminal afterward, so later commands don't use that database.

## Deploy on Render

| Setting | Value |
|---|---|
| Build command | `npm ci --omit=dev && npm run build` |
| Start command | `npm start` |
| Environment variables | `MONGODB_URI`, `SECRET` |

- Run `npm run import-exercises` on the live database once, or there are no exercises to pick.
- Run `npm run sample-data` on it too, for the demo. Without the sample users, the demo button only shows a message.
- `SECRET` signs the login tokens. Use a long random value. Changing it signs everyone out.
- The server stops at startup if a variable is missing or it can't reach the database.
- The Node version comes from `engines` in `package.json`, unless `NODE_VERSION` is set on Render.

## Where things are

| Path | What is in it |
|---|---|
| `client/src/pages` | One file per page |
| `client/src` | Calculations, units, themes and API calls |
| `client/service-worker.js` | Opens the app offline and keeps the data it loaded last. Saving needs a connection |
| `routes`, `models`, `lib` | The API, database models, and shared code such as validation |
| `scripts` | The commands above, and the sample data |
| `test` | API and script tests |

Weights and distances are always stored in pounds and miles, and converted in the client.

The service worker is only in the built app, not in the development server on port 3000.

## The demo

**Try the demo** logs in as the sample user `mayalifts`, without a password. The server refuses every change from a demo
login (`lib/demo.js`). Each demo login also moves the sample workouts forward, so the latest one was always yesterday.
Posts by sample users are labeled in the community.

## Exercise data

The exercises come from [wger](https://wger.de) and its contributors, shared under
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) and
[CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). The import keeps only the English name, muscle
group and equipment.

Importing again overwrites changes to the exercises from wger. Exercises you add to the `catalog-exercises`
collection without an `id` are kept.
