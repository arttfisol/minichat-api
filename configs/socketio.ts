import { Server, Socket } from 'socket.io'
import type { Server as HTTPServer } from 'http'

import logs from './logs.js'
import User from '../server/models/user.js'

interface SocketData {
  userId: string
}

class SocketIO {
  private io: Server | null = null

  init(server: HTTPServer) {
    this.io = new Server(server, {
      cors: {
        origin: '*'
      }
    })

    this.io.use(async (socket: Socket, next) => {
      try {
        const userId = socket.handshake.headers['userid'] as string

        // no userid include in header
        if (!userId) {
          logs.warn(`Socket connection rejected: missing userid`)
          return next(new Error('Authentication error: userid is required'))
        }

        // check if user exists in the system
        const user = await User.findById(userId)
        if (!user) {
          logs.warn(`Socket connection rejected: user not found (${userId})`)
          return next(new Error('Authentication error: user not found'))
        }

        // save userId to socket data
        socket.data.userId = userId
        logs.info(`Socket connected: ${socket.id} (user: ${userId})`)
        
        next()
      } catch (error) {
        const msg = error instanceof Error ? error.message : 'Unknown error'
        logs.error(`Socket authentication error: ${msg}`)
        next(new Error('Authentication error'))
      }
    })

    this.io.on('connection', (socket: Socket<SocketData>) => {
      const userId = socket.data.userId

      socket.join(`user:${userId}`)

      socket.on('disconnect', () => {
        logs.info(`Socket disconnected: ${socket.id} (user: ${userId})`)
      })
    })

    logs.info('Socket.IO initialized')
  }

  send(userId: string, event: string, data: unknown) {
    if (!this.io) {
      logs.warn('Socket.IO not initialized')
      return
    }
    this.io.to(`user:${userId}`).emit(event, data)
  }
}

export default new SocketIO()