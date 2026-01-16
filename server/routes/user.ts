import express from 'express'

import auth from '../middlewares/user.js'
import validator from '../validators/user.js'
import controller from '../controllers/user.js'
import validate from '../../configs/validate.js'

const router = express.Router()

// API get user info
router.get('/me', auth, controller.get)
router.post('/', validate(validator.create), controller.create)

export default router