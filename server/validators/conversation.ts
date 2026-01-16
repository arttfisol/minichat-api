import { Joi } from 'express-validation'

interface ValidationSchema {
    body?: object
    query?: object
    params?: object
}

const create: ValidationSchema = {
    body: Joi.object({
        participantId: Joi.string().required()
    })
}

const get: ValidationSchema = {
    query: Joi.object({
        limit: Joi.number().integer().min(0).max(50).default(10),
        skip: Joi.number().integer().min(0).default(0)
    })
}

const getMessages: ValidationSchema = {
    query: Joi.object({
        limit: Joi.number().integer().min(0).max(50).default(10),
        skip: Joi.number().integer().min(0).default(0)
    }),
    params: Joi.object({
        id: Joi.number().required()
    })
}

export default {
    get,
    create,
    getMessages
}