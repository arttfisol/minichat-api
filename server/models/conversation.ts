import { Schema, model } from 'mongoose'

export interface IConversation {
    _id: number
    participants: string[]
    participantKey: string
    lastDesc?: string | null
    createdAt: Date
    updatedAt: Date
}

const conversationSchema = new Schema<IConversation>({
    _id: {
        type: Number,
        required: true
    },
    participants: {
        type: [String],
        required: true,
        validate: {
            validator: (v: string[]) => v.length === 2 && v.every(id => typeof id === 'string'),
            message: 'Participants must be two users'
        }
    },
    participantKey: {
        type: String,
        required: true
    },
    lastDesc: {
        type: String,
    },
    createdAt: {
        type: Date,
        required: true
    },
    updatedAt: {
        type: Date,
        required: true
    }
})

conversationSchema.pre('save', async function() {
    if (this.isNew && this.participants.length) {
        const temp = this.participants
        this.participantKey = temp.sort().join('|')
    }
    this.updatedAt = new Date()
})

conversationSchema.index({ participants: 1 })
conversationSchema.index({ participantKey: 1 }, { unique: true })

export default model('conversation', conversationSchema)