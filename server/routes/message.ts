import express from 'express'

import auth from '../middlewares/user.js'
import validate from '../../configs/validate.js'
import validator from '../validators/message.js'
import controller from '../controllers/message.js'

const router = express.Router()

// API send message
router.post('/', auth, validate(validator.send), controller.send)

export default router