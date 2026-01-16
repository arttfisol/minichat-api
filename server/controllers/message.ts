import type { Request, Response, NextFunction } from 'express'

import logs from '../../configs/logs.js'
import Message from '../models/message.js'
import SocketIO from '../../configs/socketio.js'
import APIError from '../../configs/api-error.js'
import Conversation from '../models/conversation.js'

async function send(req: Request, res: Response, next: NextFunction) {
    try {
        if (!req.user) {
            throw APIError.unauthorized('Unauthorized')
        }

        const { conversationId, body, type } = req.body

        const conversation = await Conversation.findById(conversationId)
        if (!conversation) {
            throw APIError.notFound('Conversation not found')
        }

        // Check if the user is a participant of the conversation
        const userId = req.user._id
        if (!conversation.participants.includes(userId)) {
            throw APIError.forbidden('Forbidden')
        }

        const data = {
            type,
            conversationId,
            senderId: userId,
            createdAt: new Date(),
            updatedAt: new Date()
        }
        const message = new Message(data)

        switch (type) {
            case 'text':
                message.desc = conversation.lastDesc = body
                break
            case 'image':
            case 'audio':
            case 'video':
                message.media = {
                    base64: req.body.media.base64,
                    mimeType: req.body.media.mimeType
                }
                conversation.lastDesc = '[Media]'
                break
            default:
                throw APIError.badRequest('Invalid message type')
        }
        await message.save()
        await conversation.save()

        for (const participant of conversation.participants) {
            SocketIO.send(participant, 'new_message', message)
        }

        return res.status(200).json({
            success: true,
            data: message
        })
    } catch (err) {
        const msg = err instanceof Error ? err.message : 'An unknown error occurred'
        logs.error(msg)
        return err instanceof APIError ? next(err) : next(APIError.internal(msg))
    }
}

export default {
    send
}