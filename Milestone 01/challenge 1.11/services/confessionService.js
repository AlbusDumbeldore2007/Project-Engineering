var confessions = []

var confessionIdCounter = 0

function createConfession(confessionData) {

  if (!confessionData) {

    return {statusCode: 400, method: 'json', body: {msg: 'bad'}}

  } else {

    if (confessionData.text) {

      if (confessionData.text.length < 500) {

        if (confessionData.text.length > 0) {

          var categories = ["bug", "deadline", "imposter", "vibe-code"]

          if (categories.includes(confessionData.category)) {

            var newConfession = {

                // Keep IDs unique for the lifetime of this in-memory process.
              id: ++confessionIdCounter,

              text: confessionData.text,

              category: confessionData.category,

              created_at: new Date()

            }

            confessions.push(newConfession)

            console.log("added one info " + newConfession.id)

            return {statusCode: 201, method: 'json', body: newConfession}

          } else {

            return {statusCode: 400, method: 'send', body: "category not in stuff"}

          }

        } else {

          return {statusCode: 400, method: 'send', body: "too short"}

        }

      } else {

        return {
          statusCode: 400,
          method: 'json',
          body: {
            error: "text too big, must be less than 500 characters long buddy"
          }
        }

      }

    } else {

      return {statusCode: 400, method: 'json', body: {msg: 'need text'}}

    }

  }

}

function getAllConfessions() {

  // Return the newest confessions first for the main collection view.
  let sortedConfessions = confessions.sort(
    (a, b) => b.created_at - a.created_at
  )

  var result = {
    data: sortedConfessions,
    count: sortedConfessions.length
  }

  console.log("fetching all data result")

  return {method: 'json', body: result}

}

function getConfessionById(confessionId) {

  const info = confessions.find(
    confession => confession.id === confessionId
  )

  if (info) {

    if (info.text) {

      console.log("found info with " + info.text.length + " chars")

      return {method: 'json', body: info}

    } else {

      return {statusCode: 500, method: 'send', body: "broken"}

    }

  } else {

    return {statusCode: 404, method: 'json', body: {msg: 'not found'}}

  }

}

function getConfessionsByCategory(category) {

  var validCategories = ["bug", "deadline", "imposter", "vibe-code"]

  if (validCategories.includes(category)) {

    let categoryConfessions = confessions.filter(function(confession) {

      if (confession.category === category) {

        return true

      }

      return false

    }).reverse() // Present category results newest first.

    return {method: 'json', body: categoryConfessions}

  } else {

    return {statusCode: 400, method: 'json', body: {msg: 'invalid category'}}

  }

}

function deleteConfession(confessionRouteId, deleteToken) {

  // Deletion is protected so only callers with the configured token can remove data.
  if (deleteToken !== process.env.DELETE_TOKEN) {

    return {statusCode: 403, method: 'json', body: {msg: 'no permission'}}

  } else {

    if (confessionRouteId) {

      var confessionId = parseInt(confessionRouteId)

      var confessionIndex = confessions.findIndex(
        item => item.id === confessionId
      )

      if (confessionIndex !== -1) {

        var deletedConfessions = confessions.splice(
          confessionIndex,
          1
        )

        console.log("deleted something")

        return {
          method: 'json',
          body: {
            msg: "ok",
            item: deletedConfessions[0]
          }
        }

      } else {

        return {statusCode: 404, method: 'json', body: {msg: "not found buddy"}}

      }

    } else {

      return {statusCode: 400, method: 'send', body: "no id"}

    }

  }

}

module.exports = {
  confessions,
  createConfession,
  getAllConfessions,
  getConfessionById,
  getConfessionsByCategory,
  deleteConfession
}
