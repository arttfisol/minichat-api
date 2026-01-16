import { Schema, model } from 'mongoose'

export interface IUser {
    _id: string
    name: string
    createdAt: Date
    updatedAt: Date
}

const userSchema = new Schema<IUser>({
    _id: {
        type: String,
        required: true
    },
    name: {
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

export default model('user', userSchema)