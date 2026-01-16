import express from 'express'
import userRouter from './user.js'
import messageRouter from './message.js'
import conversationRouter from './conversation.js'

const router = express.Router()

router.use('/users', userRouter)
router.use('/messages', messageRouter)
router.use('/conversations', conversationRouter)

export default router