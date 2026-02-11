import { createClient } from 'redis'

const redisClient = createClient({
  url: process.env.REDIS_URL,
  socket: {
    reconnectStrategy: (retries) => {
      // Reconnect after 500ms, max 10 retries
      if (retries > 10) {
        console.error('Redis: Max reconnection attempts reached')
        return new Error('Redis reconnection failed')
      }
      return 500
    }
  }
})

redisClient.on('error', (err) => {
  console.error('Redis Client Error:', err)
})

redisClient.on('connect', () => {
  console.log('📦 Redis connected successfully')
})

redisClient.on('reconnecting', () => {
  console.log('🔄 Redis reconnecting...')
})

// Connect to Redis
const connectRedis = async () => {
  try {
    if (!redisClient.isOpen) {
      await redisClient.connect()
    }
  } catch (error) {
    console.error('Failed to connect to Redis:', error.message)
    console.log('⚠️  Running without Redis cache')
  }
}

// Graceful shutdown
process.on('SIGINT', async () => {
  try {
    await redisClient.quit()
    console.log('Redis connection closed')
  } catch (error) {
    console.error('Error closing Redis connection:', error)
  }
})

export { redisClient, connectRedis }
