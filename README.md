# Minichat API Service

Real-time messaging API with Socket.IO, Express, MongoDB, and TypeScript.
<br/><br/>
## Prerequisites
- Docker
- Docker Compose
- npx
<br/><br/>
## Getting Started

### Clone & setup
```
git clone https://github.com/arttfisol/minichat

cd minichat
```

### Create .env file (optional)
This API run on port `4040` and connects to mongodb DB `minichat` with port `27017` by default. (you can run without .env file)

You can override this by creating a `.env` file:
```
cat << EOF > .env
NODE_ENV=development
PORT=4040
MONGO_PORT=27017
MONGO_DB_NAME=minichat
EOF
```

### Running the Service
```
docker-compose up --build -d
```

### Seed data (if you need to)
add initial user, conversation and message
- userId (string): 1 - 18
- conversation: between 1 with 2-15, 6 with 1-15 (except themself)
- message:
  - conversation 1 and 2 : 6 messages
  - conversation 6 and 7 : 25 messages

```
docker exec -it minichat-app node /app/dist/scripts/seed.js
```
<br/><br/>
## Other step
### Stop service
```
docker-compose down
```

### Log
```
docker-compose logs -f app
```
 
## Technical Stack
- **Framework:** Express.JS
- **Language:** TypeScript
- **Database:** MongoDB (with Mongoose)
- **Real-time:** Socket.IO Client
- **Loggin:** Winston
- **Testing:** Jest
- **Deployment:** Docker
## Project Structure

```
minichat/
├── @types/
│   └── express/
│       └── index.d.ts          # TypeScript type extensions for Express
├── configs/
│   ├── api-error.ts            # API error handling configuration
│   ├── config.ts               # Environment & app configuration
│   ├── express.ts              # Express app setup
│   ├── logs.ts                 # Winston logger configuration
│   ├── mongoose.ts             # MongoDB connection setup
│   ├── socketio.ts             # Socket.IO setup
│   └── validate.ts             # Validation middleware config
├── server/
│   ├── controllers/
│   │   ├── conversation.ts     # Conversation business logic
│   │   ├── message.ts          # Message business logic
│   │   └── user.ts             # User business logic
│   ├── middlewares/
│   │   └── user.ts             # User authentication middleware
│   ├── models/
│   │   ├── conversation.ts     # Conversation schema & model
│   │   ├── message.ts          # Message schema & model
│   │   └── user.ts             # User schema & model
│   ├── routes/
│   │   ├── index.ts            # Main router
│   │   ├── conversation.ts     # Conversation routes
│   │   ├── message.ts          # Message routes
│   │   └── user.ts             # User routes
│   └── validators/
│       ├── conversation.ts     # Conversation request validators
│       ├── message.ts          # Message request validators
│       └── user.ts             # User request validators
├── scripts/
│   └── seed.ts                 # Database seeding script
├── tests/
│   ├── setup.ts                # Jest test configuration
│   ├── conversation.test.ts    # Conversation tests
│   ├── message.test.ts         # Message tests
│   └── user.test.ts            # User tests
├── logs/                       # Application logs
├── coverage/                   # Test coverage reports
├── index.ts                    # Application entry point
├── package.json                # Dependencies & scripts
├── tsconfig.json              # TypeScript configuration
├── jest.config.js             # Jest test configuration
├── Dockerfile                 # Docker image definition
├── docker-compose.yml         # Docker Compose setup
└── README.md                  # Documentation
```
<br/><br/>
# API Spec
### Users
- `GET /users/me` - Get current user info
  - Header: `userid: string`
- `POST /users` - Create user
  - Body: `{ userId: string, name: string }`

### Conversations
- `POST /conversations` - Create new conversation
  - Header: `userid: string`
  - Body: `{ "participantId": string }`
- `GET /conversations` - List conversations
  - Header: `userid: string`
  - Query: `?limit=10&skip=0` (both are optional)
- `GET /conversations/:id/messages` - Get messages in conversation
  - Query: `?limit=20&skip=0`
  - Param: `id: string` (conversationId)

### Messages
- `POST /messages` - Send message
  - Header: `userid: string`
  - Body: `{ "conversationId": string, "type": stirng, "body": string }`

<br/><br/>

# Socket.IO

Connect to `http://localhost:4040` with:

const socket = io('http://localhost:4040', {
  extraHeaders: { userid: 'user123' }
})

<br/><br/>

# Run unit test

```
npm install
npm test
npm run test:coverage
```
