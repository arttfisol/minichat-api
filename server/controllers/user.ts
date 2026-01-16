import type { Request, Response, NextFunction } from 'express'

import User from '../models/user.js'
import logs from '../../configs/logs.js'
import APIError from '../../configs/api-error.js'

async function get(req: Request, res: Response, next: NextFunction) {
    try {
        if (!req.user) {
            return next(APIError.unauthorized('Unauthorized'))
        }

        return res.status(200).json({
            success: true,
            data: req.user
        })
    } catch (error) {
        const msg = error instanceof Error ? error.message : 'An unknown error occurred'
        logs.error(msg)
        next(APIError.internal(msg))
    }
}

async function create(req: Request, res: Response, next: NextFunction) {
    try {
        const { userId, name } = req.body
        const now = new Date()
        const user = await User.create({ _id: userId, name, createdAt: now, updatedAt: now })
        return res.status(200).json({ success: true, data: user })
    } catch (error) {
        const msg = error instanceof Error ? error.message : 'An unknown error occurred'
        if (msg.includes('E11000 duplicate key error collection')) {
            return next(APIError.conflict('User already exists'))
        }
        logs.error(msg)
        next(APIError.internal(msg))
    }
}

export default {
    get,
    create
}