// The sample users have fixed ids. The server and the sample data script use this file too, so they always agree
const PREFIX = '5a4d504c45000000000000'

export const sampleId = index => PREFIX + String(index + 1).padStart(2, '0')
const isSample = id => String(id).startsWith(PREFIX)

// the name to show next to a post, which says so when it isn't by a real person
export const authorOf = ({ user, username }) => isSample(user) ? `${username} (sample user)` : username
