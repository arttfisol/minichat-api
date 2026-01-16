import { Schema, model } from 'mongoose'

export interface IMessage {
    desc?: string | null
    media?: {
        base64: string
        mimeType: string
    } | null
    type: string
    conversationId: number
    senderId: string
    createdAt: Date
    updatedAt: Date
}

const messageSchema = new Schema<IMessage>({
    desc: {
        type: String
    },
    media: {
        base64: {
            type: String
        },
        mimeType: {
            type: String
        },
        _id: false,
    },
    type: {
        type: String,
        required: true
    },
    conversationId: {
        type: Number,
        required: true
    },
    senderId: {
        type: String,
        required: true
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

messageSchema.pre('save', async function() {
    if (this.media && (this.media.base64 || this.media.mimeType)) {
        if (!this.media.base64 || !this.media.mimeType) {
            throw new Error('Media must have both base64 and mimeType')
        }
    }
})

export default model('message', messageSchema)