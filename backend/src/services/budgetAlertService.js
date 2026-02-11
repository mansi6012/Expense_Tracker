import { redisClient } from '../config/redis.js'
import cacheService from './cacheService.js'

/**
 * Budget Alert Service
 * Handles budget threshold alerts using Redis pub/sub
 */
class BudgetAlertService {
  constructor() {
    this.ALERT_CHANNEL = 'budget:alerts'
    this.ALERT_THRESHOLD = parseFloat(process.env.BUDGET_ALERT_THRESHOLD) || 0.8 // Default 80%
  }

  /**
   * Check if budget threshold is exceeded and trigger alert
   * @param {string} userId - User ID
   * @param {number} totalSpent - Total spent amount
   * @param {number} budgetLimit - Budget limit
   * @param {string} month - Budget month
   */
  async checkBudgetThreshold(userId, totalSpent, budgetLimit, month) {
    try {
      if (!budgetLimit || budgetLimit <= 0) {
        return null
      }

      const percentage = (totalSpent / budgetLimit) * 100
      const alertKey = `budget:alert:${userId}:${month}`

      // Get previous alert status
      const previousAlert = await cacheService.get(alertKey)

      let alertType = null
      let shouldAlert = false

      // Determine alert type based on threshold
      if (percentage >= 100) {
        alertType = 'exceeded'
        shouldAlert = !previousAlert || previousAlert.type !== 'exceeded'
      } else if (percentage >= 90) {
        alertType = 'critical'
        shouldAlert = !previousAlert || (previousAlert.type !== 'critical' && previousAlert.type !== 'exceeded')
      } else if (percentage >= this.ALERT_THRESHOLD * 100) {
        alertType = 'warning'
        shouldAlert = !previousAlert || previousAlert.type === null
      }

      if (shouldAlert && alertType) {
        const alert = {
          userId,
          month,
          totalSpent,
          budgetLimit,
          percentage: percentage.toFixed(2),
          type: alertType,
          timestamp: new Date().toISOString(),
          message: this.getAlertMessage(alertType, percentage, totalSpent, budgetLimit)
        }

        // Store alert status in Redis (expires after 30 days)
        await cacheService.set(alertKey, alert, 30 * 24 * 60 * 60)

        // Publish alert to Redis pub/sub
        await this.publishAlert(alert)

        return alert
      }

      return null
    } catch (error) {
      console.error('Budget alert check error:', error.message)
      return null
    }
  }

  /**
   * Get alert message based on type
   */
  getAlertMessage(type, percentage, totalSpent, budgetLimit) {
    const remaining = budgetLimit - totalSpent
    
    switch (type) {
      case 'exceeded':
        return `🚨 BUDGET ALERT! You've exceeded your monthly budget by ₹${Math.abs(remaining).toFixed(2)}!`
      case 'critical':
        return `🚨 Critical Warning: You've used ${percentage.toFixed(0)}% of your monthly budget!`
      case 'warning':
        return `⚠️ Budget Warning: You've used ${percentage.toFixed(0)}% of your monthly budget`
      default:
        return `Budget update: ${percentage.toFixed(0)}% used`
    }
  }

  /**
   * Publish alert to Redis pub/sub
   */
  async publishAlert(alert) {
    try {
      if (!redisClient.isOpen) {
        return false
      }
      await redisClient.publish(this.ALERT_CHANNEL, JSON.stringify(alert))
      console.log(`📣 Budget alert published for user ${alert.userId}: ${alert.type}`)
      return true
    } catch (error) {
      console.error('Alert publish error:', error.message)
      return false
    }
  }

  /**
   * Subscribe to budget alerts
   * @param {Function} callback - Callback function to handle alerts
   */
  async subscribeToAlerts(callback) {
    try {
      const subscriber = redisClient.duplicate()
      await subscriber.connect()

      await subscriber.subscribe(this.ALERT_CHANNEL, (message) => {
        try {
          const alert = JSON.parse(message)
          callback(alert)
        } catch (error) {
          console.error('Alert parse error:', error.message)
        }
      })

      console.log(`📡 Subscribed to budget alerts channel`)
      return subscriber
    } catch (error) {
      console.error('Alert subscription error:', error.message)
      return null
    }
  }

  /**
   * Get user's alert history for a month
   */
  async getAlertHistory(userId, month) {
    try {
      const alertKey = `budget:alert:${userId}:${month}`
      return await cacheService.get(alertKey)
    } catch (error) {
      console.error('Get alert history error:', error.message)
      return null
    }
  }

  /**
   * Clear alert for user and month
   */
  async clearAlert(userId, month) {
    try {
      const alertKey = `budget:alert:${userId}:${month}`
      await cacheService.delete(alertKey)
      return true
    } catch (error) {
      console.error('Clear alert error:', error.message)
      return false
    }
  }

  /**
   * Check team budget threshold
   */
  async checkTeamBudgetThreshold(teamId, totalSpent, budgetLimit, month) {
    try {
      if (!budgetLimit || budgetLimit <= 0) {
        return null
      }

      const percentage = (totalSpent / budgetLimit) * 100
      const alertKey = `budget:alert:team:${teamId}:${month}`

      const previousAlert = await cacheService.get(alertKey)

      let alertType = null
      let shouldAlert = false

      if (percentage >= 100) {
        alertType = 'exceeded'
        shouldAlert = !previousAlert || previousAlert.type !== 'exceeded'
      } else if (percentage >= 90) {
        alertType = 'critical'
        shouldAlert = !previousAlert || (previousAlert.type !== 'critical' && previousAlert.type !== 'exceeded')
      } else if (percentage >= this.ALERT_THRESHOLD * 100) {
        alertType = 'warning'
        shouldAlert = !previousAlert || previousAlert.type === null
      }

      if (shouldAlert && alertType) {
        const alert = {
          teamId,
          month,
          totalSpent,
          budgetLimit,
          percentage: percentage.toFixed(2),
          type: alertType,
          timestamp: new Date().toISOString(),
          message: this.getAlertMessage(alertType, percentage, totalSpent, budgetLimit)
        }

        await cacheService.set(alertKey, alert, 30 * 24 * 60 * 60)
        await this.publishAlert({ ...alert, isTeam: true })

        return alert
      }

      return null
    } catch (error) {
      console.error('Team budget alert check error:', error.message)
      return null
    }
  }
}

export default new BudgetAlertService()
