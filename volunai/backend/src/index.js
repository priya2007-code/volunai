import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import authRoutes from './routes/auth.js'
import opportunityRoutes from './routes/opportunities.js'
import userRoutes from './routes/users.js'
import chatRoutes from './routes/chat.js'

dotenv.config()

const app = express()

app.use(cors({ origin: '*' }))
app.use(express.json())

app.use('/api/auth', authRoutes)
app.use('/api/opportunities', opportunityRoutes)
app.use('/api/users', userRoutes)
app.use('/api/chat', chatRoutes)

app.get('/api/health', (_, res) => res.json({ status: 'ok', time: new Date().toISOString() }))

const PORT = process.env.PORT || 3001
app.listen(PORT, () => {
  console.log(`VolunAI backend running on http://localhost:${PORT}`)
})
