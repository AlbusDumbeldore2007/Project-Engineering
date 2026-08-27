require('dotenv').config()

const express = require('express')

const confessionRoutes = require('./routes/confessionRoutes')

const confessionService = require('./services/confessionService')

var app = express()

app.use(express.json())

var confessions = confessionService.confessions

app.use('/api/v1/confessions', confessionRoutes)

app.listen(process.env.PORT, function() {

  var startStr = 'running on ' + process.env.PORT

  console.log(startStr)

})

if (confessions.length > 500) {

  console.log("too many")

}