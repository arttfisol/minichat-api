import { validate } from 'express-validation'
import type { RequestHandler } from 'express'

interface ValidationSchema {
    body?: object
    query?: object
    params?: object
    headers?: object
    cookies?: object
    signedCookies?: object
}

function validateSchema(s: ValidationSchema): RequestHandler {
    return validate(s, { context: true }, { allowUnknown: true, convert: true }) as unknown as RequestHandler
}

export default validateSchema