import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { addExpenseRequest } from '../redux/expense/expenseSlice'
import { useToast } from '../contexts/ToastContext'

const ExpenseForm = ({ 
  onSubmit = null, 
  onCancel = null, 
  initialData = null, 
  isEditing = false 
}) => {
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
  const [quickAmount, setQuickAmount] = useState('')
  const [showQuickAdd, setShowQuickAdd] = useState(false)

  // Initialize form data when editing
  useEffect(() => {
    if (isEditing && initialData) {
      setFormData({
        title: initialData.title || '',
        amount: initialData.amount?.toString() || '',
        category: initialData.category || '',
        date: initialData.date?.slice(0, 10) || new Date().toISOString().slice(0, 10),
        notes: initialData.notes || ''
      })
    }
  }, [isEditing, initialData])

  const categories = [
    { name: 'Food', icon: '🍔', color: 'bg-orange-500', suggestions: ['Breakfast', 'Lunch', 'Dinner', 'Coffee', 'Snacks'] },
    { name: 'Transport', icon: '🚗', color: 'bg-violet-500', suggestions: ['Fuel', 'Taxi', 'Bus Fare', 'Parking', 'Toll'] },
    { name: 'Entertainment', icon: '🎬', color: 'bg-purple-500', suggestions: ['Movie', 'Concert', 'Games', 'Subscription'] },
    { name: 'Shopping', icon: '🛍️', color: 'bg-yellow-500', suggestions: ['Clothes', 'Electronics', 'Books', 'Groceries'] },
    { name: 'Bills', icon: '💡', color: 'bg-green-500', suggestions: ['Electricity', 'Internet', 'Phone', 'Water'] },
    { name: 'Health', icon: '⚕️', color: 'bg-pink-500', suggestions: ['Medicine', 'Doctor Visit', 'Gym', 'Insurance'] },
    { name: 'Other', icon: '📌', color: 'bg-gray-500', suggestions: ['Miscellaneous', 'Gift', 'Donation'] }
  ]

  const quickAmounts = [50, 100, 200, 500, 1000, 2000]

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleCategorySelect = (categoryName) => {
    setFormData((prev) => ({ ...prev, category: categoryName }))
  }

  const handleQuickAmount = (amount) => {
    setFormData((prev) => ({ ...prev, amount: amount.toString() }))
    setQuickAmount('')
  }

  const handleQuickExpense = (category, title, amount) => {
    const newExpense = {
      title,
      amount: parseFloat(amount),
      category,
      date: new Date().toISOString().slice(0, 10),
      notes: 'Quick expense entry'
    }
    dispatch(addExpenseRequest(newExpense))
    addToast({ message: `₹${amount} ${title} added to ${category}!`, type: 'success' })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!formData.title || !formData.amount || !formData.category || !formData.date) {
      addToast({ message: 'Please fill all required fields', type: 'error' })
      return
    }
    
    const expenseData = { ...formData, amount: parseFloat(formData.amount) }
    
    if (isEditing && onSubmit) {
      // Editing mode - use parent's submit handler
      onSubmit(expenseData)
      addToast({ message: 'Expense updated successfully!', type: 'success' })
    } else {
      // Add mode - dispatch action
      dispatch(addExpenseRequest(expenseData))
      addToast({ message: 'Expense added successfully!', type: 'success' })
      
      // Reset form only in add mode
      setFormData({
        title: '',
        amount: '',
        category: '',
        date: new Date().toISOString().slice(0, 10),
        notes: ''
      })
    }
  }

  return (
    <div className="glass rounded-2xl shadow-soft p-6 border border-white/20 backdrop-blur-xl card-hover">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-slate-600 rounded-xl flex items-center justify-center shadow-lg">
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-slate-800">
          {isEditing ? 'Edit Expense' : 'Add New Expense'}
        </h2>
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
                    ? `${cat.color} border-transparent text-white shadow-lg scale-105`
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

        {/* Submit Buttons */}
        <div className="flex gap-3">
          <button
            type="submit"
            className="group relative flex-1 bg-slate-600 text-white py-4 px-6 rounded-xl hover:shadow-lg hover:bg-slate-700 transition-all duration-300 font-semibold text-lg"
          >
            <span className="relative z-10 flex items-center justify-center gap-2">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isEditing ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                )}
              </svg>
              {isEditing ? 'Update Expense' : 'Add Expense'}
            </span>
          </button>
          
          {isEditing && onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="group relative px-6 py-4 bg-gray-500 text-white rounded-xl hover:shadow-lg hover:bg-gray-600 transition-all duration-300 font-semibold text-lg"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
                Cancel
              </span>
            </button>
          )}
        </div>
      </form>
    </div>
  )
}

export default ExpenseForm
