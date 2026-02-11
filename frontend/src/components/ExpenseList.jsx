import { useState, useCallback } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { updateExpenseRequest, deleteExpenseRequest } from '../redux/expense/expenseSlice'  
import VirtualList from './VirtualList'
import Modal from './Modal'
import ExpenseForm from './ExpenseForm'
import ConfirmDialog from './ConfirmDialog'
import SearchFilter from './SearchFilter'
import ExportExpenses from './ExportExpenses'
import { formatDate, getCategoryColor } from '../utils/formatters'

const ExpenseList = () => {
  const dispatch = useDispatch()
  const { expenses, loading } = useSelector((state) => state.expense)
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editingExpense, setEditingExpense] = useState(null)
  const [expenseToDelete, setExpenseToDelete] = useState(null)
  const [filteredExpenses, setFilteredExpenses] = useState(expenses || [])
  const [isExportModalOpen, setIsExportModalOpen] = useState(false)

  // Handle filtered expenses from SearchFilter
  const handleFilteredExpenses = useCallback((filtered) => {
    setFilteredExpenses(filtered)
  }, [])

  // Get unique categories for filter dropdown
  const categories = [...new Set(expenses?.map(exp => exp.category) || [])]

  const categoryIcons = {
    'Food': '🍔',
    'Transport': '🚗',
    'Entertainment': '🎬',
    'Shopping': '🛍️',
    'Bills': '💡',
    'Health': '⚕️',
    'Other': '📌'
  }

  // Edit expense handlers
  const handleEditClick = (expense) => {
    setEditingExpense(expense)
    setIsEditModalOpen(true)
  }

  const handleEditSubmit = (data) => {
    dispatch(updateExpenseRequest({ 
      id: editingExpense._id, 
      data 
    }))
    setIsEditModalOpen(false)
    setEditingExpense(null)
  }

  const handleEditCancel = () => {
    setIsEditModalOpen(false)
    setEditingExpense(null)
  }

  // Delete expense handlers
  const handleDeleteClick = (expense) => {
    setExpenseToDelete(expense)
  }

  const handleDeleteConfirm = () => {
    dispatch(deleteExpenseRequest({ id: expenseToDelete._id }))
    setExpenseToDelete(null)
  }

  const handleDeleteCancel = () => {
    setExpenseToDelete(null)
  }

  if (loading) {
    return (
      <div className="glass rounded-2xl shadow-soft p-6 border border-white/20 backdrop-blur-xl">
        <div className="flex items-center justify-center py-8">
          <div className="spinner"></div>
        </div>
      </div>
    )
  }

  if (!expenses || expenses.length === 0) {
    return (
      <div className="space-y-6">
        {/* Search Filter - Show even with no expenses */}
        <SearchFilter 
          expenses={[]} 
          onFilteredExpenses={handleFilteredExpenses}
          categories={categories}
        />
        <div className="glass rounded-2xl shadow-soft p-6 border border-white/20 backdrop-blur-xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-slate-600 rounded-xl flex items-center justify-center shadow-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-slate-800">Recent Expenses</h2>
          </div>
          <div className="text-center py-12">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
            </div>
            <p className="text-gray-500 font-medium">No expenses found</p>
            <p className="text-gray-400 text-sm mt-1">Start by adding your first expense!</p>
          </div>
        </div>
      </div>
    )
  }

  const renderExpenseItem = (expense) => (
    <div className="group bg-white/60 hover:bg-white border border-gray-100 rounded-xl p-4 transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 flex-1">
          {/* Category Icon */}
          <div className={`w-12 h-12 rounded-xl ${getCategoryColor(expense.category)} flex items-center justify-center flex-shrink-0 shadow-md`}>
            <span className="text-2xl">{categoryIcons[expense.category] || '📌'}</span>
          </div>
          
          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <h3 className="font-bold text-gray-800 text-base truncate">{expense.title}</h3>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${getCategoryColor(expense.category)} shadow-sm`}>
                {expense.category}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="font-medium">{formatDate(expense.date)}</span>
            </div>
            {expense.notes && (
              <p className="text-sm text-gray-600 line-clamp-2">{expense.notes}</p>
            )}
          </div>
        </div>

        <div className="flex flex-col items-end gap-2">
          {/* Amount */}
          <div className="text-2xl font-bold text-slate-600">
            ₹{expense.amount.toFixed(2)}
          </div>
          
          {/* Action Buttons */}
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <button
              onClick={() => handleEditClick(expense)}
              className="w-8 h-8 bg-blue-100 hover:bg-blue-200 text-blue-600 rounded-lg flex items-center justify-center transition-all duration-300 hover:scale-105"
              title="Edit expense"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <button
              onClick={() => handleDeleteClick(expense)}
              className="w-8 h-8 bg-red-100 hover:bg-red-200 text-red-600 rounded-lg flex items-center justify-center transition-all duration-300 hover:scale-105"
              title="Delete expense"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  )

  const totalAmount = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0)

  return (
    <>
      <div className="space-y-6">
        {/* Search & Filter Component */}
        <SearchFilter 
          expenses={expenses || []} 
          onFilteredExpenses={handleFilteredExpenses}
          categories={categories}
        />
        
        {/* Expenses List */}
        <div className="glass rounded-2xl shadow-soft border border-white/20 backdrop-blur-xl overflow-hidden card-hover">
        {/* Header */}
        <div className="bg-slate-700 p-6">
          <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center shadow-lg">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Recent Expenses</h2>
              <p className="text-violet-300 text-sm mt-0.5">
                {filteredExpenses.length} of {expenses.length} expense{filteredExpenses.length !== 1 ? 's' : ''}
              </p>
            </div>
          </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setIsExportModalOpen(true)}
              disabled={filteredExpenses.length === 0}
              className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center hover:bg-white/30 disabled:bg-white/10 disabled:cursor-not-allowed transition-all shadow-lg"
              title="Export expenses"
            >
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </button>
            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center hover:bg-white/30 transition-all shadow-lg"
              aria-label={isCollapsed ? 'Expand' : 'Collapse'}
            >
              <svg
                className={`w-6 h-6 text-white transform transition-transform duration-300 ${isCollapsed ? 'rotate-180' : ''}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>
        </div>
        
        {/* Total Amount */}
        <div className="mt-4 p-4 bg-white/10 backdrop-blur-md rounded-xl border border-white/20">
          <p className="text-black/80 text-sm font-medium mb-1">Total Filtered Amount</p>
          <p className="text-3xl font-bold text-black/70">₹{totalAmount.toFixed(2)}</p>
        </div>
      </div>

      {/* Expenses List */}
      {!isCollapsed && (
        <div className="p-6">
          {filteredExpenses.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <p className="text-gray-500 font-medium">No matching expenses found</p>
              <p className="text-gray-400 text-sm mt-1">Try adjusting your search filters</p>
            </div>
          ) : filteredExpenses.length > 10 ? (
            <VirtualList
              items={filteredExpenses}
              itemHeight={100}
              containerHeight={500}
              renderItem={renderExpenseItem}
            />
          ) : (
            <div className="space-y-3">
              {filteredExpenses.map((expense) => (
                <div key={expense._id}>
                  {renderExpenseItem(expense)}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      </div>
      
      {/* Export Modal */}
      <Modal 
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        title=""
        size="large"
      >
        <ExportExpenses
          expenses={expenses || []}
          filteredExpenses={filteredExpenses}
          onClose={() => setIsExportModalOpen(false)}
        />
      </Modal>

      {/* Edit Expense Modal */}
      <Modal 
        isOpen={isEditModalOpen}
        onClose={handleEditCancel}
        title="Edit Expense"
      >
        <ExpenseForm
          onSubmit={handleEditSubmit}
          onCancel={handleEditCancel}
          initialData={editingExpense}
          isEditing={true}
        />
      </Modal>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={expenseToDelete !== null}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        title="Delete Expense"
        message={`Are you sure you want to delete "${expenseToDelete?.title}"? This action cannot be undone.`}
        confirmText="Yes, Delete"
        cancelText="Cancel"
        confirmColor="red"
      />
      </>
  )
}

export default ExpenseList
