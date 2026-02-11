import { Expense } from '../models/Expense.js'
import { startEndOfMonth } from '../utils/date.js'
import cacheService from './cacheService.js'

export const getMonthlySummary = async (monthKey, userId) => {
  // Try to get from cache first
  const cacheKey = `report:summary:${userId}:${monthKey}`
  const cached = await cacheService.get(cacheKey)
  
  if (cached) {
    console.log(`📦 Cache HIT: Monthly summary for ${userId} - ${monthKey}`)
    return cached
  }

  console.log(`🔍 Cache MISS: Fetching monthly summary for ${userId} - ${monthKey}`)
  
  const { start, end } = startEndOfMonth(monthKey)
  const pipeline = [
    { $match: { userId, date: { $gte: start, $lte: end } } },
    {
      $group: {
        _id: '$category',
        total: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    },
    { $project: { category: '$_id', total: 1, count: 1, _id: 0 } },
    { $sort: { total: -1 } }
  ]

  const categories = await Expense.aggregate(pipeline)
  const totalSpent = categories.reduce((sum, c) => sum + c.total, 0)

  const summary = {
    month: monthKey,
    totalSpent,
    categories
  }

  // Cache for 5 minutes
  await cacheService.set(cacheKey, summary, 300)

  return summary
}

export const getMonthlyTotal = async (monthKey, userId) => {
  // Try to get from cache first
  const cacheKey = `report:total:${userId}:${monthKey}`
  const cached = await cacheService.get(cacheKey)
  
  if (cached !== null) {
    console.log(`📦 Cache HIT: Monthly total for ${userId} - ${monthKey}`)
    return cached
  }

  console.log(`🔍 Cache MISS: Fetching monthly total for ${userId} - ${monthKey}`)
  
  const { start, end } = startEndOfMonth(monthKey)
  const result = await Expense.aggregate([
    { $match: { userId, date: { $gte: start, $lte: end } } },
    { $group: { _id: null, total: { $sum: '$amount' } } }
  ])
  
  const total = result[0]?.total || 0
  
  // Cache for 5 minutes
  await cacheService.set(cacheKey, total, 300)
  
  return total
}

/**
 * Clear cache for user's reports
 */
export const clearReportCache = async (userId, monthKey = null) => {
  if (monthKey) {
    // Clear specific month cache
    await cacheService.delete(`report:summary:${userId}:${monthKey}`)
    await cacheService.delete(`report:total:${userId}:${monthKey}`)
  } else {
    // Clear all reports for user
    await cacheService.deletePattern(`report:*:${userId}:*`)
  }
  console.log(`🗑️  Cleared report cache for user ${userId}`)
}

