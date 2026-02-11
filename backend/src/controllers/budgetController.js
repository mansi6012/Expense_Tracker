import { Budget } from '../models/Budget.js'
import { getMonthlyTotal, clearReportCache } from '../services/reportService.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { sendSuccess, sendError } from '../utils/responseHelpers.js'
import budgetAlertService from '../services/budgetAlertService.js'

export const setBudget = asyncHandler(async (req, res) => {
  const { month, limit } = req.body
  if (!month || typeof limit !== 'number') {
    return sendError(res, 'month and numeric limit are required', 400)
  }
  const budget = await Budget.findOneAndUpdate({ userId: req.user._id, month }, { userId: req.user._id, limit }, { upsert: true, new: true })

  // Clear cache when budget is set
  await clearReportCache(req.user._id, month)

  const totalSpent = await getMonthlyTotal(month, req.user._id)
  const alertPayload = { month, totalSpent, limit, breached: totalSpent >= limit }

  // Check and trigger budget alerts
  await budgetAlertService.checkBudgetThreshold(
    req.user._id.toString(),
    totalSpent,
    limit,
    month
  )

  sendSuccess(res, { budget, alert: alertPayload })
})

export const getBudget = asyncHandler(async (req, res) => {
  const month = req.query.month
  if (!month) {
    return sendError(res, 'month query param is required', 400)
  }
  const budget = await Budget.findOne({ userId: req.user._id, month })
  const totalSpent = await getMonthlyTotal(month, req.user._id)
  sendSuccess(res, { budget, totalSpent })
})

export const getBudgetAlert = asyncHandler(async (req, res) => {
  const month = req.query.month
  if (!month) {
    return sendError(res, 'month query param is required', 400)
  }
  const budget = await Budget.findOne({ userId: req.user._id, month })
  const totalSpent = await getMonthlyTotal(month, req.user._id)
  const alertData = { month, totalSpent, limit: budget?.limit || 0, breached: budget ? totalSpent >= budget.limit : false }
  sendSuccess(res, alertData)
})
