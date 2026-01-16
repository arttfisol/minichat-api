import request from 'supertest'
import app from '../configs/express.js'
import User from '../server/models/user.js'

describe('User API', () => {
    let userId: string
    let userName: string
    beforeEach(async () => {
        const datum = await User.create({
            _id: 'user1',
            name: 'Test User 1',
            createdAt: new Date(),
            updatedAt: new Date()
        })

        userId = datum._id
        userName = datum.name
    })

    describe('GET /users/me', () => {
        it('should return 401 if not authenticated', async () => {
            const response = await request(app)
                .get('/users/me')
                .set('userid', 'userId')
                .expect(401)

            expect(response.body.success).toBe(false)
            expect(response.body.message).toEqual('Unauthorized')
        })

        it('should get user info', async () => {
            const response = await request(app)
                .get('/users/me')
                .set('userid', userId)
                .expect(200)

            expect(response.body.success).toBe(true)
            expect(response.body.data).toHaveProperty('_id')
            expect(response.body.data._id).toEqual(userId)
            expect(response.body.data.name).toEqual(userName)
        })
    })

    describe('POST /users', () => {
        it('should return 400 if invalid body', async () => {
            const response = await request(app)
                .post('/users')
                .set('userid', userId)
                .send({})
                .expect(400)

            expect(response.body.success).toBe(false)
            expect(response.body.message).toEqual('Validation failed')
        })

        it('should return 409 if user already exists', async () => {
            const response = await request(app)
                .post('/users')
                .set('userid', userId)
                .send({ userId: 'user1', name: 'Test User 1' })
                .expect(409)

            expect(response.body.success).toBe(false)
            expect(response.body.message).toEqual('User already exists')
        })

        it('should create user', async () => {
            const response = await request(app)
                .post('/users')
                .set('userid', userId)
                .send({ userId: 'user', name: 'Test User' })
                .expect(200)

            expect(response.body.success).toBe(true)
            expect(response.body.data).toHaveProperty('_id')
            expect(response.body.data._id).toEqual('user')
            expect(response.body.data.name).toEqual('Test User')
        })
    })
})