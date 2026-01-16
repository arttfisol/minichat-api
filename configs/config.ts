import Joi from 'joi'
import dotenv from 'dotenv'

// load env
dotenv.config()

const configSchema = Joi.object({
    PORT: Joi.number().default(4040),
    MONGO_URI: Joi.string().required(),
}).unknown().required()

const { error, value: envVars } = configSchema.validate(process.env)

if (error) {
    throw new Error(`Config validation error: ${error.message}`)
}

const config = {
    env: envVars.NODE_ENV,
    port: envVars.PORT,
    mongoUri: envVars.MONGO_URI
}

export default config