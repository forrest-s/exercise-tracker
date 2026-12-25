function httpError(status, message) {
  const err = new Error(message)
  err.status = status
  return err
}

// finds a document or throws a 404, so routes never work with null
async function findOr404(Model, id, name) {
  const doc = await Model.findById(id)
  if (!doc) throw httpError(404, `${name} not found`)
  return doc
}

function requireOwner(doc, req) {
  if (String(doc.user) !== req.auth._id) throw httpError(403, 'You can only change your own posts')
}

// adds the user to a list of likes, or removes them if they are already on it
async function toggleUser(Model, doc, field, userId) {
  const liked = doc[field].some(id => String(id) === userId)
  return Model.findByIdAndUpdate(
    doc._id,
    { [liked ? '$pull' : '$addToSet']: { [field]: userId } },
    { returnDocument: 'after' }
  )
}

module.exports = { httpError, findOr404, requireOwner, toggleUser }
