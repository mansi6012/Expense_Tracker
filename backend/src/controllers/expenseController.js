import { Expense } from '../models/Expense.js'
import { Budget } from '../models/Budget.js'
import { getMonthlySummary, getMonthlyTotal } from '../services/reportService.js'
import { toMonthKey } from '../utils/date.js'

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

    const totalSpent = await getMonthlyTotal(monthKey, req.user._id)
    const budget = await Budget.findOne({ userId: req.user._id, month: monthKey })
    const alert = budget && totalSpent >= budget.limit

    res.status(201).json({ expense, totalSpent, budget, alert })
  } catch (err) {
    next(err)
  }
}
