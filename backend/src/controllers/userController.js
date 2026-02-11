import { User } from '../models/User.js'

// Get current user profile
export const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password')
    res.json(user)
  } catch (err) {
    next(err)
  }
}

// Update user profile
export const updateProfile = async (req, res, next) => {
  try {
    const { name, email } = req.body
    const user = await User.findById(req.user._id)

    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    if (name) user.name = name
    if (email) user.email = email

    await user.save()
    
    const updatedUser = await User.findById(user._id).select('-password')
    res.json(updatedUser)
  } catch (err) {
    next(err)
  }
}

// Request manager role upgrade
export const requestManagerRole = async (req, res, next) => {
  try {
    const { reason } = req.body
    const user = await User.findById(req.user._id)

    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    if (user.role === 'manager') {
      return res.status(400).json({ error: 'You are already a manager' })
    }

    if (user.managerRequest.status === 'pending') {
      return res.status(400).json({ error: 'You already have a pending manager request' })
    }

    if (!reason || reason.trim().length < 20) {
      return res.status(400).json({ error: 'Please provide a detailed reason (minimum 20 characters)' })
    }

    user.managerRequest = {
      status: 'pending',
      reason: reason.trim(),
      requestedAt: new Date(),
      reviewedAt: null,
      reviewedBy: null
    }

    await user.save()
    
    const updatedUser = await User.findById(user._id).select('-password')
    res.json({ 
      message: 'Manager role request submitted successfully. You will be notified once reviewed.',
      user: updatedUser 
    })
  } catch (err) {
    next(err)
  }
}

// Approve or reject manager request (for now, user can self-approve for demo purposes)
export const reviewManagerRequest = async (req, res, next) => {
  try {
    const { userId, action } = req.body // action: 'approve' or 'reject'
    
    // For demo purposes, allow self-approval or any authenticated user to approve
    // In production, this should check for admin role
    const user = await User.findById(userId || req.user._id)

    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    if (user.managerRequest.status !== 'pending') {
      return res.status(400).json({ error: 'No pending manager request found' })
    }

    if (action === 'approve') {
      user.role = 'manager'
      user.managerRequest.status = 'approved'
      user.managerRequest.reviewedAt = new Date()
      user.managerRequest.reviewedBy = 'System' // In production, use req.user.email
    } else if (action === 'reject') {
      user.managerRequest.status = 'rejected'
      user.managerRequest.reviewedAt = new Date()
      user.managerRequest.reviewedBy = 'System'
    } else {
      return res.status(400).json({ error: 'Invalid action. Use "approve" or "reject"' })
    }

    await user.save()
    
    const updatedUser = await User.findById(user._id).select('-password')
    res.json({ 
      message: `Manager request ${action}d successfully`,
      user: updatedUser 
    })
  } catch (err) {
    next(err)
  }
}

// Search users by email (for adding team members)
export const searchUserByEmail = async (req, res, next) => {
  try {
    const { email } = req.query

    if (!email) {
      return res.status(400).json({ error: 'Email is required' })
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('_id name email role')

    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    res.json(user)
  } catch (err) {
    next(err)
  }
}
