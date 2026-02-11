import { TeamExpense } from '../models/TeamExpense.js'
import { Team } from '../models/Team.js'
import { TeamBudget } from '../models/TeamBudget.js'
import { toMonthKey } from '../utils/date.js'
import cacheService from '../services/cacheService.js'
import budgetAlertService from'../services/budgetAlertService.js'

// List team expenses
export const listTeamExpenses = async (req, res, next) => {
  try {
    const { teamId } = req.params
    const monthKey = req.query.month

    // Verify team exists and user has access
    const team = await Team.findById(teamId)
    if (!team) {
      return res.status(404).json({ error: 'Team not found' })
    }

    if (!team.isManager(req.user._id) && !team.isMember(req.user._id)) {
      return res.status(403).json({ error: 'Access denied' })
    }

    const query = { teamId }
    if (monthKey) {
      const [year, month] = monthKey.split('-').map(Number)
      const start = new Date(Date.UTC(year, month - 1, 1))
      const end = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999))
      query.date = { $gte: start, $lte: end }
    }

    const expenses = await TeamExpense.find(query)
      .populate('createdBy', 'name email')
      .sort({ date: -1 })

    res.json(expenses)
  } catch (err) {
    next(err)
  }
}

// Create team expense
export const createTeamExpense = async (req, res, next) => {
  try {
    const { teamId } = req.params
    const { title, amount, category, date, notes } = req.body

    // Verify team exists and user has access
    const team = await Team.findById(teamId)
    if (!team) {
      return res.status(404).json({ error: 'Team not found' })
    }

    if (!team.isManager(req.user._id) && !team.isMember(req.user._id)) {
      return res.status(403).json({ error: 'Access denied' })
    }

    // Check if user has viewer role (viewers can't create expenses)
    const memberRole = team.getMemberRole(req.user._id)
    if (memberRole === 'viewer') {
      return res.status(403).json({ error: 'Viewers cannot create expenses' })
    }

    if (!title || !amount || !category || !date) {
      return res.status(400).json({ error: 'title, amount, category, date are required' })
    }

    const expense = await TeamExpense.create({
      teamId,
      createdBy: req.user._id,
      title,
      amount,
      category,
      date,
      notes,
      status: 'approved' // Auto-approve for now
    })

    await expense.populate('createdBy', 'name email')

    const monthKey = toMonthKey(date)

    // Clear team cache
    await clearTeamCache(teamId, monthKey)

    // Calculate total spent and check budget
    const totalSpent = await getTeamMonthlyTotal(monthKey, teamId)
    const budget = await TeamBudget.findOne({ teamId, month: monthKey })
    const alert = budget && totalSpent >= budget.limit

    // Check and trigger budget threshold alerts for team
    if (budget) {
      await budgetAlertService.checkTeamBudgetThreshold(
        teamId.toString(),
        totalSpent,
        budget.limit,
        monthKey
      )
    }

    res.status(201).json({ expense, totalSpent, budget, alert })
  } catch (err) {
    next(err)
  }
}

// Update team expense
export const updateTeamExpense = async (req, res, next) => {
  try {
    const { teamId, expenseId } = req.params
    const { title, amount, category, date, notes } = req.body

    // Verify team exists and user has access
    const team = await Team.findById(teamId)
    if (!team) {
      return res.status(404).json({ error: 'Team not found' })
    }

    const expense = await TeamExpense.findById(expenseId)
    if (!expense) {
      return res.status(404).json({ error: 'Expense not found' })
    }

    // Only creator or manager can update
    if (
      expense.createdBy.toString() !== req.user._id.toString() &&
      !team.isManager(req.user._id)
    ) {
      return res.status(403).json({ error: 'Access denied' })
    }

    if (title) expense.title = title
    if (amount !== undefined) expense.amount = amount
    if (category) expense.category = category
    if (date) expense.date = date
    if (notes !== undefined) expense.notes = notes

    const oldMonthKey = toMonthKey(expense.date)
    await expense.save()
    await expense.populate('createdBy', 'name email')

    const newMonthKey = date ? toMonthKey(date) : oldMonthKey

    // Clear cache for both old and new month if date changed
    await clearTeamCache(teamId, oldMonthKey)
    if (oldMonthKey !== newMonthKey) {
      await clearTeamCache(teamId, newMonthKey)
    }

    // Recalculate and check alerts
    const totalSpent = await getTeamMonthlyTotal(newMonthKey, teamId)
    const budget = await TeamBudget.findOne({ teamId, month: newMonthKey })

    if (budget) {
      await budgetAlertService.checkTeamBudgetThreshold(
        teamId.toString(),
        totalSpent,
        budget.limit,
        newMonthKey
      )
    }

    res.json(expense)
  } catch (err) {
    next(err)
  }
}

// Delete team expense
export const deleteTeamExpense = async (req, res, next) => {
  try {
    const { teamId, expenseId } = req.params

    // Verify team exists and user has access
    const team = await Team.findById(teamId)
    if (!team) {
      return res.status(404).json({ error: 'Team not found' })
    }

    const expense = await TeamExpense.findById(expenseId)
    if (!expense) {
      return res.status(404).json({ error: 'Expense not found' })
    }

    // Only creator or manager can delete
    if (
      expense.createdBy.toString() !== req.user._id.toString() &&
      !team.isManager(req.user._id)
    ) {
      return res.status(403).json({ error: 'Access denied' })
    }

    const monthKey = toMonthKey(expense.date)
    await expense.deleteOne()

    // Clear team cache
    await clearTeamCache(teamId, monthKey)

    // Recalculate and check alerts
    const totalSpent = await getTeamMonthlyTotal(monthKey, teamId)
    const budget = await TeamBudget.findOne({ teamId, month: monthKey })

    if (budget) {
      await budgetAlertService.checkTeamBudgetThreshold(
        teamId.toString(),
        totalSpent,
        budget.limit,
        monthKey
      )
    }

    res.json({ message: 'Expense deleted successfully' })
  } catch (err) {
    next(err)
  }
}

// Get team monthly summary
export const getTeamSummary = async (req, res, next) => {
  try {
    const { teamId } = req.params
    const monthKey = req.query.month || toMonthKey(new Date())

    // Verify team exists and user has access
    const team = await Team.findById(teamId)
    if (!team) {
      return res.status(404).json({ error: 'Team not found' })
    }

    if (!team.isManager(req.user._id) && !team.isMember(req.user._id)) {
      return res.status(403).json({ error: 'Access denied' })
    }

    const [year, month] = monthKey.split('-').map(Number)
    const start = new Date(Date.UTC(year, month - 1, 1))
    const end = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999))

    const expenses = await TeamExpense.find({
      teamId,
      date: { $gte: start, $lte: end }
    }).populate('createdBy', 'name email')

    const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0)
    
    // Category breakdown
    const byCategory = {}
    expenses.forEach(e => {
      byCategory[e.category] = (byCategory[e.category] || 0) + e.amount
    })

    // Member breakdown
    const byMember = {}
    expenses.forEach(e => {
      const memberId = e.createdBy._id.toString()
      const memberName = e.createdBy.name
      if (!byMember[memberId]) {
        byMember[memberId] = { name: memberName, total: 0, count: 0 }
      }
      byMember[memberId].total += e.amount
      byMember[memberId].count += 1
    })

    const budget = await TeamBudget.findOne({ teamId, month: monthKey })

    const summary = {
      month: monthKey,
      totalSpent,
      budget: budget?.limit || 0,
      remaining: budget ? budget.limit - totalSpent : 0,
      byCategory,
      byMember,
      expenseCount: expenses.length
    }

    res.json(summary)
  } catch (err) {
    next(err)
  }
}

// Set team budget
export const setTeamBudget = async (req, res, next) => {
  try {
    const { teamId } = req.params
    const { month, limit, categoryLimits } = req.body

    // Verify team exists and user is manager
    const team = await Team.findById(teamId)
    if (!team) {
      return res.status(404).json({ error: 'Team not found' })
    }

    if (!team.isManager(req.user._id)) {
      return res.status(403).json({ error: 'Only team manager can set budget' })
    }

    if (!month || limit === undefined) {
      return res.status(400).json({ error: 'month and limit are required' })
    }

    const budget = await TeamBudget.findOneAndUpdate(
      { teamId, month },
      { limit, categoryLimits: categoryLimits || [] },
      { upsert: true, new: true }
    )

    // Clear team cache when budget is set
    await clearTeamCache(teamId, month)

    // Check current spending and trigger alerts
    const totalSpent = await getTeamMonthlyTotal(month, teamId)
    await budgetAlertService.checkTeamBudgetThreshold(
      teamId.toString(),
      totalSpent,
      limit,
      month
    )

    res.json(budget)
  } catch (err) {
    next(err)
  }
}

// Get team budget
export const getTeamBudget = async (req, res, next) => {
  try {
    const { teamId } = req.params
    const monthKey = req.query.month || toMonthKey(new Date())

    // Verify team exists and user has access
    const team = await Team.findById(teamId)
    if (!team) {
      return res.status(404).json({ error: 'Team not found' })
    }

    if (!team.isManager(req.user._id) && !team.isMember(req.user._id)) {
      return res.status(403).json({ error: 'Access denied' })
    }

    const budget = await TeamBudget.findOne({ teamId, month: monthKey })
    res.json(budget || { teamId, month: monthKey, limit: 0, categoryLimits: [] })
  } catch (err) {
    next(err)
  }
}

// Helper function to get team monthly total (with caching)
async function getTeamMonthlyTotal(monthKey, teamId) {
  // Try cache first
  const cacheKey = `team:total:${teamId}:${monthKey}`
  const cached = await cacheService.get(cacheKey)
  
  if (cached !== null) {
    console.log(`📦 Cache HIT: Team total for ${teamId} - ${monthKey}`)
    return cached
  }

  console.log(`🔍 Cache MISS: Fetching team total for ${teamId} - ${monthKey}`)
  
  const [year, month] = monthKey.split('-').map(Number)
  const start = new Date(Date.UTC(year, month - 1, 1))
  const end = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999))

  const result = await TeamExpense.aggregate([
    {
      $match: {
        teamId: teamId,
        date: { $gte: start, $lte: end }
      }
    },
    {
      $group: {
        _id: null,
        total: { $sum: '$amount' }
      }
    }
  ])

  const total = result.length > 0 ? result[0].total : 0
  
  // Cache for 5 minutes
  await cacheService.set(cacheKey, total, 300)
  
  return total
}

// Helper function to clear team cache
async function clearTeamCache(teamId, monthKey = null) {
  if (monthKey) {
    await cacheService.delete(`team:total:${teamId}:${monthKey}`)
    await cacheService.delete(`team:summary:${teamId}:${monthKey}`)
  } else {
    await cacheService.deletePattern(`team:*:${teamId}:*`)
  }
  console.log(`🗑️  Cleared team cache for team ${teamId}`)
}

