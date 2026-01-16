import request from 'supertest'
import app from '../configs/express.js'
import User from '../server/models/user.js'
import Conversation from '../server/models/conversation.js'

describe('Message API', () => {
    let userId: string
    let conversationId: number

    beforeEach(async () => {
        const datum = await User.create({
            _id: 'user1',
            name: 'Test User 1',
            createdAt: new Date(),
            updatedAt: new Date()
        })
        userId = datum._id

        const conversation = await Conversation.create({
            _id: new Date().getTime(),
            participants: [userId, 'user2'],
            participantKey: [userId, 'user2'].sort().join('|'),
            createdAt: new Date(),
            updatedAt: new Date()
        })
        conversationId = conversation._id
    })

    describe('POST /messages', () => {
        it('should return 401 if not authenticated', async () => {
            const response = await request(app)
                .post('/messages')
                .send({
                    conversationId: 1,
                    body: 'test',
                    type: 'text',
                    media: {
                        base64: 'test',
                        mimeType: 'image/png'
                    }
                })
                .expect(401)

            expect(response.body.success).toBe(false)
            expect(response.body.message).toEqual('Unauthorized')
        })

        it('should return 400 if invalid body', async () => {
            const response = await request(app)
                .post('/messages')
                .set('userid', userId)
                .send({})
                .expect(400)

            expect(response.body.success).toBe(false)
            expect(response.body.message).toEqual('Validation failed')
        })

        it('should return 400 if invalid message type', async () => {
            const response = await request(app)
                .post('/messages')
                .set('userid', userId)
                .send({
                    conversationId: conversationId,
                    body: 'test',
                    type: 'invalid',
                })
                .expect(400)

            expect(response.body.success).toBe(false)
            expect(response.body.message).toEqual('Validation failed')
        })

        it('should return 404 if conversation not found', async () => {
            const response = await request(app)
                .post('/messages')
                .set('userid', userId)
                .send({
                    conversationId: conversationId + 1,
                    body: 'test',
                    type: 'text',
                })
                .expect(404)

            expect(response.body.success).toBe(false)
            expect(response.body.message).toEqual('Conversation not found')
        })

        it('should return 404 if conversation not found', async () => {
            await User.create({
                _id: 'non-existent-user',
                name: 'non-existent-user',
                createdAt: new Date(),
                updatedAt: new Date()
            })

            const response = await request(app)
                .post('/messages')
                .set('userid', 'non-existent-user')
                .send({
                    conversationId: conversationId,
                    body: 'test',
                    type: 'text',
                })
                .expect(403)

            expect(response.body.success).toBe(false)
            expect(response.body.message).toEqual('Forbidden')
        })

        it('should create a new message', async () => {
            const response = await request(app)
                .post('/messages')
                .set('userid', userId)
                .send({
                    conversationId: conversationId,
                    body: 'test',
                    type: 'text',
                })
                .expect(200)

            expect(response.body.success).toBe(true)
            expect(response.body.data).toHaveProperty('_id')
            expect(response.body.data.desc).toEqual('test')
            expect(response.body.data.type).toEqual('text')
            expect(response.body.data.conversationId).toEqual(conversationId)
            expect(response.body.data.senderId).toEqual(userId)
        })
    })
})