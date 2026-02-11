import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { addExpenseRequest } from '../redux/expense/expenseSlice'
import { useToast } from '../contexts/ToastContext'

const ExpenseForm = () => {
  const dispatch = useDispatch()
  const { addToast } = useToast()
  const { currentMonth } = useSelector((state) => state.expense)
  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    category: '',
    date: new Date().toISOString().slice(0, 10),
    notes: ''
  })

  const categories = [
    { name: 'Food', icon: '🍔', color: 'from-orange-400 to-red-500' },
    { name: 'Transport', icon: '🚗', color: 'from-blue-400 to-cyan-500' },
    { name: 'Entertainment', icon: '🎬', color: 'from-purple-400 to-pink-500' },
    { name: 'Shopping', icon: '🛍️', color: 'from-yellow-400 to-orange-500' },
    { name: 'Bills', icon: '💡', color: 'from-green-400 to-teal-500' },
    { name: 'Health', icon: '⚕️', color: 'from-pink-400 to-rose-500' },
    { name: 'Other', icon: '📌', color: 'from-gray-400 to-slate-500' }
  ]

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.title || !formData.amount || !formData.category || !formData.date) {
      addToast({ message: 'Please fill all required fields', type: 'error' })
      return
    }
    dispatch(addExpenseRequest({ ...formData, amount: parseFloat(formData.amount) }))
    addToast({ message: 'Expense added successfully!', type: 'success' })
    setFormData({
      title: '',
      amount: '',
      category: '',
      date: new Date().toISOString().slice(0, 10),
      notes: ''
    })
  }

  return (
    <div className="glass rounded-2xl shadow-soft p-6 border border-white/20 backdrop-blur-xl card-hover">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-gradient-primary rounded-xl flex items-center justify-center shadow-lg">
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold gradient-text">Add New Expense</h2>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Title Input */}
        <div className="group">
          <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
            <span className="text-primary-600">📝</span> Title *
          </label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            className="w-full px-4 py-3 bg-white/50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-primary-500 focus:bg-white transition-all duration-300 shadow-sm hover:shadow-md"
            placeholder="e.g., Lunch at cafe"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Amount Input */}
          <div className="group">
            <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
              <span className="text-primary-600">💰</span> Amount *
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-semibold">₹</span>
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                step="0.01"
                min="0"
                className="w-full pl-8 pr-4 py-3 bg-white/50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-primary-500 focus:bg-white transition-all duration-300 shadow-sm hover:shadow-md"
                placeholder="0.00"
              />
            </div>
          </div>

          {/* Date Input */}
          <div className="group">
            <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
              <span className="text-primary-600">📅</span> Date *
            </label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-white/50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-primary-500 focus:bg-white transition-all duration-300 shadow-sm hover:shadow-md"
            />
          </div>
        </div>

        {/* Category Selection */}
        <div className="group">
          <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <span className="text-primary-600">🏷️</span> Category *
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {categories.map((cat) => (
              <button
                key={cat.name}
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, category: cat.name }))}
                className={`p-3 rounded-xl border-2 transition-all duration-300 flex flex-col items-center gap-1 ${
                  formData.category === cat.name
                    ? `bg-gradient-to-br ${cat.color} border-transparent text-white shadow-lg scale-105`
                    : 'bg-white/50 border-gray-200 hover:border-primary-300 hover:shadow-md'
                }`}
              >
                <span className="text-2xl">{cat.icon}</span>
                <span className="text-xs font-semibold">{cat.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Notes Textarea */}
        <div className="group">
          <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
            <span className="text-primary-600">📌</span> Notes (Optional)
          </label>
          <textarea
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            rows="3"
            className="w-full px-4 py-3 bg-white/50 border-2 border-gray-200 rounded-xl focus:outline-none focus:border-primary-500 focus:bg-white transition-all duration-300 shadow-sm hover:shadow-md resize-none"
            placeholder="Add any additional details..."
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="group relative w-full bg-gradient-primary text-white py-4 px-6 rounded-xl hover:shadow-glow transition-all duration-300 font-semibold text-lg overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700"></div>
          <span className="relative z-10 flex items-center justify-center gap-2">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Add Expense
          </span>
        </button>
      </form>
    </div>
  )
}

export default ExpenseForm
