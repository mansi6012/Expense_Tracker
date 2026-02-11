import { redisClient } from '../config/redis.js'

/**
 * Cache Service for Redis operations
 */
class CacheService {
  /**
   * Get cached data
   * @param {string} key - Cache key
   * @returns {Promise<any|null>} Cached data or null
   */
  async get(key) {
    try {
      if (!redisClient.isOpen) {
        return null
      }
      const data = await redisClient.get(key)
      return data ? JSON.parse(data) : null
    } catch (error) {
      console.error(`Cache GET error for key ${key}:`, error.message)
      return null
    }
  }

  /**
   * Set cache data with expiration
   * @param {string} key - Cache key
   * @param {any} value - Data to cache
   * @param {number} ttl - Time to live in seconds (default: 300 = 5 minutes)
   */
  async set(key, value, ttl = 300) {
    try {
      if (!redisClient.isOpen) {
        return false
      }
      await redisClient.setEx(key, ttl, JSON.stringify(value))
      return true
    } catch (error) {
      console.error(`Cache SET error for key ${key}:`, error.message)
      return false
    }
  }

  /**
   * Delete cached data
   * @param {string} key - Cache key
   */
  async delete(key) {
    try {
      if (!redisClient.isOpen) {
        return false
      }
      await redisClient.del(key)
      return true
    } catch (error) {
      console.error(`Cache DELETE error for key ${key}:`, error.message)
      return false
    }
  }

  /**
   * Delete all keys matching a pattern
   * @param {string} pattern - Key pattern (e.g., "report:*")
   */
  async deletePattern(pattern) {
    try {
      if (!redisClient.isOpen) {
        return false
      }
      const keys = await redisClient.keys(pattern)
      if (keys.length > 0) {
        await redisClient.del(keys)
      }
      return true
    } catch (error) {
      console.error(`Cache DELETE PATTERN error for ${pattern}:`, error.message)
      return false
    }
  }

  /**
   * Check if key exists
   * @param {string} key - Cache key
   * @returns {Promise<boolean>}
   */
  async exists(key) {
    try {
      if (!redisClient.isOpen) {
        return false
      }
      const result = await redisClient.exists(key)
      return result === 1
    } catch (error) {
      console.error(`Cache EXISTS error for key ${key}:`, error.message)
      return false
    }
  }

  /**
   * Increment a counter
   * @param {string} key - Cache key
   * @returns {Promise<number>} New value
   */
  async increment(key) {
    try {
      if (!redisClient.isOpen) {
        return 0
      }
      return await redisClient.incr(key)
    } catch (error) {
      console.error(`Cache INCREMENT error for key ${key}:`, error.message)
      return 0
    }
  }

  /**
   * Set expiration time for a key
   * @param {string} key - Cache key
   * @param {number} seconds - Expiration in seconds
   */
  async expire(key, seconds) {
    try {
      if (!redisClient.isOpen) {
        return false
      }
      await redisClient.expire(key, seconds)
      return true
    } catch (error) {
      console.error(`Cache EXPIRE error for key ${key}:`, error.message)
      return false
    }
  }
}

export default new CacheService()
