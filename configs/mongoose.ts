import mongoose from 'mongoose'
import config from './config.js'

class Mongoose {
    async init() {
        return mongoose.connect(config.mongoUri)
    }

    async disconnect() {
        return mongoose.disconnect()
    }
}

export default new Mongoose()