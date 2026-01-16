class APIError extends Error {
    public readonly status: number
    public readonly isOperational: boolean

    constructor(
        message: string,
        status: number = 500,
        isOperational: boolean = true,
        stack?: string
    ) {
        super(message)

        // Set the prototype explicitly
        Object.setPrototypeOf(this, APIError.prototype)

        this.status = status
        this.isOperational = isOperational
        this.name = 'APIError'

        // Capture stack trace
        if (stack) {
            this.stack = stack
        } else {
            Error.captureStackTrace(this, this.constructor)
        }
    }

    // Helper methods สำหรับ HTTP status codes ที่ใช้บ่อย
    static badRequest(message: string = 'Bad Request'): APIError {
        return new APIError(message, 400)
    }

    static unauthorized(message: string = 'Unauthorized'): APIError {
        return new APIError(message, 401)
    }

    static forbidden(message: string = 'Forbidden'): APIError {
        return new APIError(message, 403)
    }

    static notFound(message: string = 'Not Found'): APIError {
        return new APIError(message, 404)
    }

    static conflict(message: string = 'Conflict'): APIError {
        return new APIError(message, 409)
    }

    static unprocessableEntity(message: string = 'Unprocessable Entity'): APIError {
        return new APIError(message, 422)
    }

    static internal(message: string = 'Internal Server Error'): APIError {
        return new APIError(message, 500)
    }

    // Convert to JSON
    toJSON() {
        return {
            name: this.name,
            message: this.message,
            status: this.status,
            stack: this.stack
        }
    }
}

export default APIError