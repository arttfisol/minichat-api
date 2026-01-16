import type { Request, Response, NextFunction } from 'express'

import User from '../models/user.js'
import APIError from '../../configs/api-error.js'

async function auth(req: Request, _res: Response, next: NextFunction) {
    const userId = req.headers.userid as string
    if (!userId) {
        return next(APIError.unauthorized('Unauthorized'))
    }

    const user = await User.findById(userId)
    if (!user) {
        return next(APIError.unauthorized('Unauthorized'))
    }

    req.user = user
    next()
}

export default auth