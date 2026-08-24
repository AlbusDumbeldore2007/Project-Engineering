const confessionService = require('../services/confessionService')

function sendResult(res, result) {

  if (result.statusCode) {

    res.status(result.statusCode)

  }

  if (result.method === 'send') {

    res.send(result.body)

  } else {

    res.json(result.body)

  }

}

function createConfession(req, res) {

  sendResult(res, confessionService.createConfession(req.body))

}

function getAllConfessions(req, res) {

  sendResult(res, confessionService.getAllConfessions())

}

function getConfessionById(req, res) {

  var confessionId = parseInt(req.params.id)

  sendResult(res, confessionService.getConfessionById(confessionId))

}

function getConfessionsByCategory(req, res) {

  var category = req.params.cat

  sendResult(res, confessionService.getConfessionsByCategory(category))

}

function deleteConfession(req, res) {

  var confessionRouteId = req.params.id
  var deleteToken = req.headers['x-delete-token']

  sendResult(
    res,
    confessionService.deleteConfession(confessionRouteId, deleteToken)
  )

}

module.exports = {
  createConfession,
  getAllConfessions,
  getConfessionById,
  getConfessionsByCategory,
  deleteConfession
}
