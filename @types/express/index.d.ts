import type { HydratedDocument } from 'mongoose'

import { IUser } from '../../server/models/user.js'
import { IConversation } from '../../server/models/conversation.js'

// Extend Express
declare global {
    namespace Express {
        interface Request {
            conversation?: HydratedDocument<IConversation>
            user?: HydratedDocument<IUser>
        }
    }
}