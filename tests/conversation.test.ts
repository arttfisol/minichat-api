import request from 'supertest'
import app from '../configs/express.js'
import User from '../server/models/user.js'
import Message from '../server/models/message.js'
import Conversation from '../server/models/conversation.js'

describe('Conversation API', () => {
    let user1Id: string
    let user2Id: string

    beforeEach(async () => {
        const user1 = await User.create({
            _id: 'user1',
            name: 'Test User 1',
            createdAt: new Date(),
            updatedAt: new Date()
        })

        const user2 = await User.create({
            _id: 'user2',
            name: 'Test User 2',
            createdAt: new Date(),
            updatedAt: new Date()
        })

        user1Id = user1._id
        user2Id = user2._id
    })

    describe('POST /conversations', () => {
        it('should return 401 if not authenticated', async () => {
            const response = await request(app)
                .post('/conversations')
                .send({ participantId: user2Id })
                .expect(401)

            expect(response.body.success).toBe(false)
            expect(response.body.message).toEqual('Unauthorized')
        })

        it('should return 400 if invalid body', async () => {
            const response = await request(app)
                .post('/conversations')
                .set('userid', user1Id)
                .send({})
                .expect(400)

            expect(response.body.success).toBe(false)
            expect(response.body.message).toEqual('Validation failed')
        })

        it('should return 404 if participant not found', async () => {
            const response = await request(app)
                .post('/conversations')
                .set('userid', user1Id)
                .send({ participantId: 'non-existent-user' })
                .expect(404)

            expect(response.body.success).toBe(false)
            expect(response.body.message).toEqual('Participant not found')
        })

        it('should return 409 if conversation already exists', async () => {
            await request(app)
                .post('/conversations')
                .set('userid', user1Id)
                .send({ participantId: user2Id })
                .expect(200)

            const response = await request(app)
                .post('/conversations')
                .set('userid', user1Id)
                .send({ participantId: user2Id })
                .expect(409)

            expect(response.body.success).toBe(false)
            expect(response.body.message).toEqual('Conversation already exists')
        })

        it('should return 400 if trying to create conversation with self', async () => {
            const response = await request(app)
                .post('/conversations')
                .set('userid', user1Id)
                .send({ participantId: user1Id })
                .expect(400)

            expect(response.body.message).toEqual('You cannot create a conversation with yourself')
        })

        it('should create a new conversation', async () => {
            const response = await request(app)
                .post('/conversations')
                .set('userid', user1Id)
                .send({
                    participantId: user2Id
                })
                .expect(200)

            expect(response.body.success).toBe(true)
            expect(response.body.data).toHaveProperty('_id')
            expect(response.body.data.participants).toHaveLength(2)
            expect(response.body.data.participants).toContain(user1Id)
            expect(response.body.data.participants).toContain(user2Id)
            expect(response.body.data.users).toHaveLength(2)
        })
    })

    describe('GET /conversations', () => {
        beforeEach(async () => {
            const now = new Date()
            for (let i = 0; i < 30; i++) {
                const userId = `user-${i + 1}`
                now.setSeconds(now.getSeconds() + i + 1)
                await Conversation.create({
                    _id: now.getTime(),
                    participants: [user1Id, userId],
                    participantKey: [user1Id, userId].sort().join('|'),
                    createdAt: now,
                    updatedAt: now
                })

                await User.create({
                    _id: userId,
                    name: `Test User ${i + 1}`,
                    createdAt: now,
                    updatedAt: now
                })
            }
        })

        it('should return 404 for non-existent userid', async () => {
            const response = await request(app)
                .get('/conversations')
                .set('userid', 'user1Id')
                .expect(401)

            expect(response.body.success).toBe(false)
            expect(response.body.message).toEqual('Unauthorized')
        })

        it('should get list of conversations (default limit and skip)', async () => {
            const response = await request(app)
                .get('/conversations')
                .set('userid', user1Id)
                .expect(200)

            expect(response.body.success).toBe(true)
            expect(response.body.data).toBeInstanceOf(Array)
            expect(response.body.data.length).toBe(10)
            for (const conversation of response.body.data) {
                expect(conversation.users).toHaveLength(2)
            }
        })

        it('should support pagination', async () => {
            const response = await request(app)
                .get('/conversations?limit=12&skip=10')
                .set('userid', user1Id)
                .expect(200)

            expect(response.body.success).toBe(true)
            expect(response.body.data).toBeInstanceOf(Array)
            expect(response.body.data.length).toEqual(12)
            for (const conversation of response.body.data) {
                expect(conversation.users).toHaveLength(2)
            }
        })
    })

    describe('GET /conversations/:id/messages', () => {
        let conversationId: number

        beforeEach(async () => {
            const now = new Date()
            const conversation = await Conversation.create({
                _id: now.getTime(),
                participants: [user1Id, user2Id],
                participantKey: [user1Id, user2Id].sort().join('|'),
                createdAt: now,
                updatedAt: now
            })
            conversationId = conversation._id

            for (let i = 0; i < 30; i++) {
                await Message.create({
                    desc: `text ${i + 1}`,
                    type: 'text',
                    conversationId: conversationId,
                    senderId: user1Id,
                    createdAt: new Date(),
                    updatedAt: new Date()
                })
            }
        })

        it('should return 400 for invalid conversationId (type)', async () => {
            const fakeId = '507f1f77bcf86cd799439011'

            const response = await request(app)
                .get(`/conversations/${fakeId}/messages`)
                .set('userid', user1Id)
                .expect(400)

            expect(response.body.success).toBe(false)
            expect(response.body.message).toEqual('Conversation ID must be a valid number')
        })

        it('should return 404 for non-existent conversation', async () => {
            const fakeId = '11111111111'

            const response = await request(app)
                .get(`/conversations/${fakeId}/messages`)
                .set('userid', user1Id)
                .expect(404)

            expect(response.body.success).toBe(false)
            expect(response.body.message).toEqual('Conversation not found')
        })

        it('should get messages in conversation', async () => {
            const response = await request(app)
                .get(`/conversations/${conversationId}/messages`)
                .set('userid', user1Id)
                .expect(200)

            expect(response.body.success).toBe(true)
            expect(response.body.data).toBeInstanceOf(Array)
        })
    })
})