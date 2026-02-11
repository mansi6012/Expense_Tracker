import { Expense } from '../models/Expense.js'
import { Budget } from '../models/Budget.js'
import { getMonthlySummary, getMonthlyTotal, clearReportCache } from '../services/reportService.js'
import { toMonthKey } from '../utils/date.js'
import budgetAlertService from '../services/budgetAlertService.js'

export const listExpenses = async (req, res, next) => {
  try {
    const monthKey = req.query.month
    const query = { userId: req.user._id }
    if (monthKey) {
      const [year, month] = monthKey.split('-').map(Number)
      const start = new Date(Date.UTC(year, month - 1, 1))
      const end = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999))
      query.date = { $gte: start, $lte: end }
    }
    const expenses = await Expense.find(query).sort({ date: -1 })
    res.json(expenses)
  } catch (err) {
    next(err)
  }
}

export const createExpense = async (req, res, next) => {
  try {
    const { title, amount, category, date, notes } = req.body
    if (!title || !amount || !category || !date) {
      return res.status(400).json({ error: 'title, amount, category, date are required' })
    }

    const expense = await Expense.create({ userId: req.user._id, title, amount, category, date, notes })
    const monthKey = toMonthKey(date)

    // Clear cached reports for this user and month
    await clearReportCache(req.user._id, monthKey)

    const totalSpent = await getMonthlyTotal(monthKey, req.user._id)
    const budget = await Budget.findOne({ userId: req.user._id, month: monthKey })
    const alert = budget && totalSpent >= budget.limit

    // Check and trigger budget threshold alerts
    if (budget) {
      await budgetAlertService.checkBudgetThreshold(
        req.user._id.toString(),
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

export const updateExpense = async (req, res, next) => {
  try {
    const { id } = req.params
    const { title, amount, category, date, notes } = req.body

    const expense = await Expense.findOne({ _id: id, userId: req.user._id })
    if (!expense) {
      return res.status(404).json({ error: 'Expense not found' })
    }

    const oldMonthKey = toMonthKey(expense.date)
    
    // Update expense
    expense.title = title || expense.title
    expense.amount = amount !== undefined ? amount : expense.amount
    expense.category = category || expense.category
    expense.date = date || expense.date
    expense.notes = notes !== undefined ? notes : expense.notes
    await expense.save()

    const newMonthKey = toMonthKey(expense.date)

    // Clear cache for both old and new month if date changed
    await clearReportCache(req.user._id, oldMonthKey)
    if (oldMonthKey !== newMonthKey) {
      await clearReportCache(req.user._id, newMonthKey)
    }

    // Recalculate totals and check alerts
    const totalSpent = await getMonthlyTotal(newMonthKey, req.user._id)
    const budget = await Budget.findOne({ userId: req.user._id, month: newMonthKey })

    if (budget) {
      await budgetAlertService.checkBudgetThreshold(
        req.user._id.toString(),
        totalSpent,
        budget.limit,
        newMonthKey
      )
    }

    res.json({ expense, totalSpent, budget })
  } catch (err) {
    next(err)
  }
}

export const deleteExpense = async (req, res, next) => {
  try {
    const { id } = req.params

    const expense = await Expense.findOne({ _id: id, userId: req.user._id })
    if (!expense) {
      return res.status(404).json({ error: 'Expense not found' })
    }

    const monthKey = toMonthKey(expense.date)
    await expense.deleteOne()

    // Clear cached reports
    await clearReportCache(req.user._id, monthKey)

    // Recalculate and check alerts
    const totalSpent = await getMonthlyTotal(monthKey, req.user._id)
    const budget = await Budget.findOne({ userId: req.user._id, month: monthKey })

    if (budget) {
      await budgetAlertService.checkBudgetThreshold(
        req.user._id.toString(),
        totalSpent,
        budget.limit,
        monthKey
      )
    }

    res.json({ message: 'Expense deleted', totalSpent, budget })
  } catch (err) {
    next(err)
  }
}
