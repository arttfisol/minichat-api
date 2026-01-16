import { Joi } from 'express-validation'

interface ValidationSchema {
    body?: object
    query?: object
    params?: object
}

const create: ValidationSchema = {
    body: Joi.object({
        userId: Joi.string().required(),
        name: Joi.string().required()
    })
}

export default {
    create
}