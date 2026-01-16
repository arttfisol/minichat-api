import dotenv from 'dotenv'
import mongoose from 'mongoose'

import User from '../server/models/user.js'
import Message from '../server/models/message.js'
import Conversation from '../server/models/conversation.js'

// Load env
dotenv.config()

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/minichat'

// seed user
const users = [
  { _id: '1', name: 'James Anderson' },
  { _id: '2', name: 'Emma Thompson' },
  { _id: '3', name: 'Michael Roberts' },
  { _id: '4', name: 'Sarah Mitchell' },
  { _id: '5', name: 'David Cooper' },
  { _id: '6', name: 'Jessica Williams' },
  { _id: '7', name: 'Christopher Bennett' },
  { _id: '8', name: 'Amanda Foster' },
  { _id: '9', name: 'Ryan Martinez' },
  { _id: '10', name: 'Lauren Campbell' },
  { _id: '11', name: 'William Johnson' },
  { _id: '12', name: 'Olivia Davis' },
  { _id: '13', name: 'James Wilson' },
  { _id: '14', name: 'Sophia Thompson' },
  { _id: '15', name: 'Benjamin Harris' },
  { _id: '16', name: 'Ava Martinez' },
  { _id: '17', name: 'Daniel Garcia' },
  { _id: '18', name: 'Mia Rodriguez' },
]

// seed conversation
const conversations = [
  // user 1
  { _id: 1768559290102, participants: ['1', '2'] },
  { _id: 1768559290103, participants: ['1', '3'] },
  { _id: 1768559290104, participants: ['1', '4'] },
  { _id: 1768559290105, participants: ['1', '5'] },
  { _id: 1768559290106, participants: ['1', '6'] },
  { _id: 1768559290107, participants: ['1', '7'] },
  { _id: 1768559290108, participants: ['1', '8'] },
  { _id: 1768559290109, participants: ['1', '9'] },
  { _id: 1768559290110, participants: ['1', '10'] },
  { _id: 1768559290111, participants: ['1', '11'] },
  { _id: 1768559290112, participants: ['1', '12'] },
  { _id: 1768559290113, participants: ['1', '13'] },
  { _id: 1768559290114, participants: ['1', '14'] },
  { _id: 1768559290115, participants: ['1', '15'] },
  // { _id: 1768559290116, participants: ['1', '16'] },
  // { _id: 1768559290117, participants: ['1', '17'] },
  // { _id: 1768559290118, participants: ['1', '18'] },
  
  // user 6
  { _id: 1768559409602, participants: ['6', '2'] },
  { _id: 1768559409603, participants: ['6', '3'] },
  { _id: 1768559409604, participants: ['6', '4'] },
  { _id: 1768559409605, participants: ['6', '5'] },
  { _id: 1768559409607, participants: ['6', '7'] },
  { _id: 1768559409608, participants: ['6', '8'] },
  { _id: 1768559409609, participants: ['6', '9'] },
  { _id: 1768559409610, participants: ['6', '10'] },
  { _id: 1768559409611, participants: ['6', '11'] },
  { _id: 1768559409612, participants: ['6', '12'] },
  { _id: 1768559409613, participants: ['6', '13'] },
  { _id: 1768559409614, participants: ['6', '14'] },
  { _id: 1768559409615, participants: ['6', '15'] },
  // { _id: 1768559409616, participants: ['6', '16'] },
  // { _id: 1768559409617, participants: ['6', '17'] },
  // { _id: 1768559409618, participants: ['6', '18'] },

]

// seed message
const messages = [
  // user 1 & user 2
  { type: 'text', conversationId: 1768559290102, senderId: '1', desc: 'Hey, how are you doing today?' },
  { type: 'text', conversationId: 1768559290102, senderId: '2', desc: 'I\'ll be there in five minutes' },
  { type: 'text', conversationId: 1768559290102, senderId: '2', desc: 'Can we meet up later this afternoon?' },
  { type: 'text', conversationId: 1768559290102, senderId: '1', desc: 'That sounds like a great idea!' },
  { type: 'text', conversationId: 1768559290102, senderId: '1', desc: 'I\'m running a bit late, sorry about that.' },
  { type: 'text', conversationId: 1768559290102, senderId: '2', desc: 'Did you see the email I sent you yesterday?' },

  // user 6 & user 7
  { type: 'text', conversationId: 1768559409607, senderId: '6', desc: 'Perfect, see you soon!' },
  { type: 'text', conversationId: 1768559409607, senderId: '6', desc: 'I\'m not sure about this plan, can we discuss it more?' },
  { type: 'text', conversationId: 1768559409607, senderId: '7', desc: 'Thanks for your help with everything.' },
  { type: 'text', conversationId: 1768559409607, senderId: '6', desc: 'Let me know when you\'re free to talk.' },
  { type: 'text', conversationId: 1768559409607, senderId: '7', desc: 'The meeting has been rescheduled to next Tuesday at three.' },
  { type: 'text', conversationId: 1768559409607, senderId: '6', desc: 'I completely forgot about our appointment today, my apologies.' },
  { type: 'text', conversationId: 1768559409607, senderId: '7', desc: 'That\'s absolutely hilarious!' },
  { type: 'text', conversationId: 1768559409607, senderId: '6', desc: 'Could you please send me the document when you get a chance?' },
  { type: 'text', conversationId: 1768559409607, senderId: '6', desc: 'I\'ll take care of it right away.' },
  { type: 'text', conversationId: 1768559409607, senderId: '7', desc: 'What do you think about going to the new restaurant downtown tonight?' },
  { type: 'text', conversationId: 1768559409607, senderId: '7', desc: 'No problem at all, happy to help!' },
  { type: 'text', conversationId: 1768559409607, senderId: '7', desc: 'I\'m working from home today so just message me if you need anything.' },
  { type: 'text', conversationId: 1768559409607, senderId: '6', desc: 'Great job on the presentation!' },
  { type: 'text', conversationId: 1768559409607, senderId: '7', desc: 'Can you call me back when you\'re available?' },
  { type: 'text', conversationId: 1768559409607, senderId: '6', desc: 'I really appreciate your support.' },
  { type: 'text', conversationId: 1768559409607, senderId: '7', desc: 'We should definitely catch up soon, it\'s been too long since we last talked.' },
  { type: 'text', conversationId: 1768559409607, senderId: '6', desc: 'That\'s wonderful news, congratulations!' },
  { type: 'text', conversationId: 1768559409607, senderId: '6', desc: 'I\'m almost done with the report.' },
  { type: 'text', conversationId: 1768559409607, senderId: '7', desc: 'Would you mind if we postponed our meeting until tomorrow morning instead?' },
  { type: 'text', conversationId: 1768559409607, senderId: '7', desc: 'Sure thing, no worries!' },
  { type: 'text', conversationId: 1768559409607, senderId: '7', desc: 'I just finished lunch, want to grab coffee?' },
  { type: 'text', conversationId: 1768559409607, senderId: '7', desc: 'Sounds good, let me check my schedule first.' },
  { type: 'text', conversationId: 1768559409607, senderId: '6', desc: 'Did you hear about the new project starting next month?' },
  { type: 'text', conversationId: 1768559409607, senderId: '7', desc: 'I can\'t believe it\'s already Friday, this week flew by!' },
  { type: 'text', conversationId: 1768559409607, senderId: '6', desc: 'Thanks again for covering my shift yesterday, I owe you one.' },
]

async function seed() {
  try {
    console.log('Starting seed process...')
    console.log(`Connecting to MongoDB: ${MONGO_URI}`)

    await mongoose.connect(MONGO_URI)
    console.log('Connected to MongoDB\n')

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Conversation.deleteMany({}),
      Message.deleteMany({})
    ])
    console.log('Deleted Existing data')

    // Create users
    const now = new Date()
    const createdUsers = await User.insertMany(
      users.map(user => ({
        ...user,
        createdAt: now,
        updatedAt: now
      }))
    )
    console.log(`Created ${createdUsers.length} users`)

    // Create conversations
    for (const conversation of conversations) {
      const participantKey = conversation.participants.sort().join('|')
      now.setSeconds(now.getSeconds() + 1)
      await Conversation.create({
        _id: conversation._id,
        participants: conversation.participants,
        participantKey,
        createdAt: now,
        updatedAt: now
      })
    }
    console.log(`Created ${conversations.length} conversations`)

    // Create messages for each conversation
    let count = 0
    for (const message of messages) {
      const now = new Date()
      now.setMinutes(now.getMinutes() + count++)
      await Message.create({
        type: message.type,
        conversationId: message.conversationId,
        senderId: message.senderId,
        desc: message.desc,
        createdAt: now,
        updatedAt: now
      })

      await Conversation.updateOne(
        { _id: message.conversationId },
        {
          lastDesc: message.desc,
          updatedAt: now
        }
      )
    }

    console.log(`Created ${messages.length} messages`)
  } catch (error) {
    console.error('Seed failed:', error)
    process.exit(1)
  } finally {
    await mongoose.disconnect()
    console.log('\nDisconnected from MongoDB')
    process.exit(0)
  }
}

// Run seed
seed()