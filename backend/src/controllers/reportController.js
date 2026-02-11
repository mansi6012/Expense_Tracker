import { getMonthlySummary } from '../services/reportService.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { sendSuccess, sendError } from '../utils/responseHelpers.js'

export const getSummary = asyncHandler(async (req, res) => {
  const month = req.query.month
  if (!month) {
    return sendError(res, 'month query param is required', 400)
  }

  const summary = await getMonthlySummary(month, req.user._id)

  sendSuccess(res, summary)
})
