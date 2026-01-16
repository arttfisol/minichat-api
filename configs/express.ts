import cors from 'cors'
import helmet from 'helmet'
import bodyParser from 'body-parser'
import compression from 'compression'
import morgan, { type StreamOptions } from 'morgan'
import { ValidationError } from 'express-validation'
import express, { type NextFunction, type Request, type Response } from 'express'

import logs from './logs.js'
import APIError from './api-error.js'
import router from '../server/routes/index.js'

const logFormat = ':remote-addr :method :url :status :res[content-length] - :response-time ms'

const app = express()

app.use(bodyParser.json({
  limit: '20mb'
}))

app.use(bodyParser.urlencoded({
  extended: true
}))

app.use(compression())
app.use(helmet())
app.use(cors())
app.use(morgan(logFormat, { stream: logs.stream as StreamOptions }))

app.use('/', router)

app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
  // check if the error is a Joi validation error
  if (err instanceof ValidationError) {
    return res.status(err.statusCode).json({
      success: false,
      message: 'Validation failed',
      errors: err.details
    })
  } else if (!(err instanceof APIError)) {
    const apiError = APIError.internal()
    return next(apiError)
  }

  return next(err)
})

app.use((_req: Request, res: Response) => {
  return res.status(404).json({
    success: false,
    message: 'Not found'
  })
})

// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  let status = 500
  let message = 'Internal Server Error'

  if (err instanceof APIError) {
    status = err.status
    message = err.message
  } else if (err instanceof Error) {
    status = 500
    message = err.message
  }

  return res.status(status).json({
    success: false,
    message: message
  })
})

export default app
