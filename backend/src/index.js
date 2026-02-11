import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import { connectDb } from './config/db.js'
import { connectRedis } from './config/redis.js'
import authRoutes from './routes/authRoutes.js'
import expenseRoutes from './routes/expenseRoutes.js'
import teamRoutes from './routes/teamRoutes.js'
import { errorHandler } from './middleware/errorHandler.js'

const app = express()

// Middleware
app.use(morgan('dev'))
app.use(cors({
  origin: (process.env.CORS_ORIGINS || 'http://localhost:5173').split(',').map((o) => o.trim()),
  credentials: true
}))
app.options("*", cors())

app.use(express.json())

// Routes
app.get('/', (req, res) => res.json({ status: 'OK', service: 'Expense Tracker API' }))
app.use('/api/auth', authRoutes)
app.use('/api', expenseRoutes)
app.use('/api/teams', teamRoutes)

// Error handler
app.use(errorHandler)

// Start server
const start = async () => {
  await connectDb()
  await connectRedis()
  const port = process.env.PORT || 5000
  app.listen(port, () => {
    console.log(`Server running on port ${port}`)
  })
}

start()
