import express from 'express'

import auth from '../middlewares/user.js'
import validate from '../../configs/validate.js'
import validator from '../validators/conversation.js'
import controller from '../controllers/conversation.js'

const router = express.Router()

// API new conversation
router.post('/', auth, validate(validator.create), controller.create)

// API get list conversations
router.get('/', auth, validate(validator.get), controller.get)

// API get messages in conversation
router.get('/:id/messages', auth, validate(validator.getMessages), controller.getMessages)

router.param('id', controller.load)

export default router