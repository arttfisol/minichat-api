import http from 'http'

import logs from './configs/logs.js'
import app from './configs/express.js'
import socketio from './configs/socketio.js'
import Mongoose from './configs/mongoose.js'
import { GracefulShutdownManager } from '@moebius/http-graceful-shutdown'

let server: http.Server
let isShuttingDown = false
let shutdownManager: GracefulShutdownManager

async function main() {
    try {
        logs.info('Start initializing dependencies...')
        await Promise.all([
            Mongoose.init()
        ])

        server = http.createServer(app)
        socketio.init(server)
        shutdownManager = new GracefulShutdownManager(server)

        server.listen(4040, () => {
            logs.info('Server is running on port 4040')
        })
    } catch (e: unknown) {
        if (e instanceof Error) {
            logs.error(e.message)
        } else {
            logs.error('An unknown error occurred')
        }
        process.exit(1)
    }
}

async function prepareToShutdown() {
    if (isShuttingDown) {
        logs.info('Received Duplicate Termination Signal, Ignore.')
        return
    }

    logs.info('Received Termination Signal, Preparing graceful shutdown process..')
    isShuttingDown = true

    shutdownManager.terminate(async () => {
        await Promise.all([
            new Promise((resolve) => {
                if (!server) {
                    resolve('Server')
                }

                server.close(() => {
                    logs.info('Server closed')
                    resolve('Server')
                })
            }),
            Mongoose.disconnect(),
        ])

        logs.info('No task left, Graceful shutdown finished!')
        process.exit(0)
    })

}

main()

process.on('SIGINT', prepareToShutdown)
process.on('SIGTERM', prepareToShutdown)