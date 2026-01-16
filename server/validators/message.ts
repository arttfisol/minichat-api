import { Joi } from 'express-validation'

interface ValidationSchema {
    body?: object
    query?: object
    params?: object
}

const send: ValidationSchema = {
    body: Joi.object({
        conversationId: Joi.number().required(),
        body: Joi.string().required(),
        type: Joi.string().valid('text', 'image', 'audio', 'video').required(),
        media: Joi.object({
            base64: Joi.string().required(),
            mimeType: Joi.string().required()
        })
    })
}

export default {
    send
}