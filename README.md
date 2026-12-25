# Exercise Tracker

Log workouts, share them, and ask the community questions. Built with MongoDB, Express, React and Node.

## Run locally

You need Node 24 and a MongoDB database.

1. Copy `.env.example` to `.env` and fill it in.
2. `npm install`, then `npm start` to run the API on port 9000.
3. In another terminal, `cd client`, `npm install`, then `npm start` to run the client on port 3000.

`npm test` runs the API tests. They use a temporary MongoDB, downloaded on the first run.
`npm test --prefix client` tests the lifting math, such as plates per side and personal records.

## Sample data

`npm run sample-data` adds five made-up users with workouts, questions and answers to the database in
`MONGODB_URI`, and shows their password. `npm run sample-data -- remove` removes them again, along with any
answers to their questions. The content is in `scripts/sample-content.js`.

## Installing and offline use

`client/service-worker.js` lets the built app open without a connection and show the data it loaded last.
Saving needs a connection. It isn't used by the development server on port 3000. Browsers only allow it on
https and on localhost.

## Deploy on Render

| Setting | Value |
|---|---|
| Build command | `npm ci --omit=dev && npm run build` |
| Start command | `npm start` |
| Environment variables | `MONGODB_URI`, `SECRET` |

The server exits at startup if either variable is missing or the database can't be reached.
Render reads the Node version from `engines` in `package.json`; a `NODE_VERSION` variable overrides it.
Changing `SECRET` signs everyone out.
