import type { Request, Response, NextFunction } from 'express'

import logs from '../../configs/logs.js'
import Message from '../models/message.js'
import User, { type IUser } from '../models/user.js'
import APIError from '../../configs/api-error.js'
import Conversation from '../models/conversation.js'

async function load(req: Request, res: Response, next: NextFunction) {
    try {
        const { id } = req.params
        const numId = Number(id)
        if (isNaN(numId) || !Number.isInteger(numId)) {
            throw APIError.badRequest('Conversation ID must be a valid number')
        }

        const conversation = await Conversation.findById(numId)
        if (!conversation) {
            throw APIError.notFound('Conversation not found')
        }
        req.conversation = conversation
        next()
    } catch (err) {
        const msg = err instanceof Error ? err.message : 'An unknown error occurred'
        logs.error(msg)
        return err instanceof APIError ? next(err) : next(APIError.internal(msg))
    }
}

async function create(req: Request, res: Response, next: NextFunction) {
    try {
        if (!req.user) {
            throw APIError.unauthorized('Unauthorized')
        }

        const { participantId } = req.body
        const userId = req.user._id
        if (participantId === userId) {
            throw APIError.badRequest('You cannot create a conversation with yourself')
        }

        const user = await User.findById(participantId)
        if (!user) {
            throw APIError.notFound('Participant not found')
        }

        const data = {
            _id: new Date().getTime(),
            participants: [participantId, userId],
            participantKey: [participantId, userId].sort().join('|'),
            createdAt: new Date(),
            updatedAt: new Date()
        }

        const conversation = await Conversation.create(data)

        const users: IUser[] = []
        await Promise.all(conversation.participants.map(async p => {
            const user = await User.findById(p)
            user && users.push(user)
        }))

        return res.status(200).json({
            success: true,
            data: {
                ...conversation.toObject(),
                users
            }
        })
    } catch (err) {
        const msg = err instanceof Error ? err.message : 'An unknown error occurred'
        if (msg.includes('E11000 duplicate key error collection')) {
            return next(APIError.conflict('Conversation already exists'))
        }
        logs.error(msg)
        return err instanceof APIError ? next(err) : next(APIError.internal(msg))
    }
}

async function get(req: Request, res: Response, next: NextFunction) {
    try {
        if (!req.user) {
            throw APIError.unauthorized('Unauthorized')
        }

        const limit = parseInt(req.query.limit as string) || 10
        const skip = parseInt(req.query.skip as string) || 0

        const conversations = await Conversation.find({ participants: { $in: [req.user._id] } })
            .sort({ updatedAt: -1 })
            .skip(skip)
            .limit(limit)
            .exec()

        const conversationsWithUsers = await Promise.all(
            conversations.map(async (conversation) => {
                const users: IUser[] = []
                await Promise.all(conversation.participants.map(async p => {
                    const user = await User.findById(p)
                    user && users.push(user)
                }))

                return {
                    ...conversation.toObject(),
                    users
                }
            })
        )

        const total = await Conversation.countDocuments({ participants: { $in: [req.user._id] } })
        return res.status(200).json({
            success: true,
            total,
            limit,
            skip,
            data: conversationsWithUsers
        })
    } catch (err) {
        const msg = err instanceof Error ? err.message : 'An unknown error occurred'
        logs.error(msg)
        return err instanceof APIError ? next(err) : next(APIError.internal(msg))
    }
}

async function getMessages(req: Request, res: Response, next: NextFunction) {
    try {
        if (!req.conversation) {
            throw APIError.notFound('Conversation not found')
        }

        const limit = parseInt(req.query.limit as string) || 10
        const skip = parseInt(req.query.skip as string) || 0

        const messages = await Message.find({ conversationId: req.conversation._id })
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)

        const total = await Message.countDocuments({ conversationId: req.conversation._id })
        return res.status(200).json({
            success: true,
            total,
            limit,
            skip,
            data: messages
        })
    } catch (err) {
        const msg = err instanceof Error ? err.message : 'An unknown error occurred'
        logs.error(msg)
        return err instanceof APIError ? next(err) : next(APIError.internal(msg))
    }
}

export default {
    get,
    load,
    create,
    getMessages
}