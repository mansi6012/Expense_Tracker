import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PropTypes from 'prop-types'
import { AppBar, Toolbar, Typography, Avatar, IconButton, Menu, MenuItem, Box, Divider } from '@mui/material'
import { Person, Logout } from '@mui/icons-material'
import ProfileSettings from './ProfileSettings'
import ConfirmDialog from './ConfirmDialog'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'

const Header = ({ title, subtitle, user, children }) => {
  const navigate = useNavigate()
  const { logout } = useAuth()
  const { addToast } = useToast()
  const [anchorEl, setAnchorEl] = useState(null)
  const [showProfileSettings, setShowProfileSettings] = useState(false)
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
  }

  const getInitials = (name) => {
    if (!name) return 'U'
    const names = name.trim().split(' ')
    if (names.length === 1) return names[0].charAt(0).toUpperCase()
    return (names[0].charAt(0) + names[names.length - 1].charAt(0)).toUpperCase()
  }

  return (
    <>
      <AppBar 
        position="static" 
        elevation={0}
        sx={{ 
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        }}
      >
        <Toolbar sx={{ 
          flexDirection: { xs: 'column', sm: 'row' }, 
          py: { xs: 2.5, sm: 2 }, 
          gap: { xs: 2, sm: 0 },
          minHeight: { xs: 'auto', sm: '80px' }
        }}>
          <Box sx={{ flex: 1, width: '100%' }}>
            <Typography 
              variant="h4" 
              component="h1" 
              sx={{ 
                fontWeight: 700, 
                color: 'white',
                textShadow: '0 2px 10px rgba(0,0,0,0.1)',
                display: 'flex',
                alignItems: 'center',
                gap: 1.5
              }}
            >
              <Box 
                sx={{ 
                  display: 'inline-flex',
                  p: 0.8,
                  borderRadius: 2,
                  background: 'rgba(255, 255, 255, 0.15)',
                  backdropFilter: 'blur(10px)',
                }}
              >
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </Box>
              {title}
            </Typography>
            {subtitle && (
              <Typography 
                variant="body2" 
                sx={{ 
                  mt: 0.5, 
                  color: 'rgba(255, 255, 255, 0.9)',
                  fontWeight: 500,
                  letterSpacing: '0.3px'
                }}
              >
                {subtitle}
              </Typography>
            )}
          </Box>
          <Box sx={{ 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: { xs: 'stretch', sm: 'flex-end' }, 
            gap: 1.5, 
            width: { xs: '100%', sm: 'auto' } 
          }}>
            <Box sx={{ alignSelf: { xs: 'flex-end', sm: 'auto' } }}>
              <IconButton
                onMouseEnter={handleMenuOpen}
                sx={{ 
                  p: 0,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'scale(1.05)',
                  }
                }}
              >
                <Avatar
                  sx={{
                    width: 44,
                    height: 44,
                    bgcolor: 'white',
                    color: '#667eea',
                    fontWeight: 700,
                    fontSize: '1.1rem',
                    border: '3px solid rgba(255, 255, 255, 0.3)',
                    boxShadow: '0 4px 14px rgba(0, 0, 0, 0.15)',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      boxShadow: '0 6px 20px rgba(0, 0, 0, 0.25)',
                      transform: 'translateY(-2px)',
                    }
                  }}
                >
                  {getInitials(user?.name)}
                </Avatar>
              </IconButton>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleMenuClose}
                MenuListProps={{
                  onMouseLeave: handleMenuClose
                }}
                PaperProps={{
                  elevation: 8,
                  sx: { 
                    minWidth: 240, 
                    mt: 1.5,
                    borderRadius: 2,
                    overflow: 'hidden',
                    background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)',
                  }
                }}
              >
                <Box sx={{ 
                  px: 2.5, 
                  py: 2,
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                }}>
                  <Typography variant="body1" sx={{ fontWeight: 700, color: 'white' }}>
                    {user?.name}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.9)', display: 'block', mt: 0.5 }}>
                    {user?.email}
                  </Typography>
                  <Box 
                    sx={{ 
                      mt: 1,
                      px: 1.5,
                      py: 0.5,
                      background: 'rgba(255, 255, 255, 0.2)',
                      borderRadius: 1,
                      display: 'inline-block',
                      backdropFilter: 'blur(10px)',
                    }}
                  >
                    <Typography variant="caption" sx={{ fontWeight: 600, color: 'white' }}>
                      {user?.role === 'manager' ? '👔 Manager' : '👤 User'}
                    </Typography>
                  </Box>
                </Box>
                <Divider />
                <MenuItem
                  onClick={() => {
                    setShowProfileSettings(true)
                    handleMenuClose()
                  }}
                  sx={{
                    py: 1.5,
                    px: 2.5,
                    '&:hover': {
                      background: 'linear-gradient(90deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%)',
                    }
                  }}
                >
                  <Person fontSize="small" sx={{ mr: 1.5, color: '#667eea' }} />
                  <Typography variant="body2" fontWeight={500}>Profile Settings</Typography>
                </MenuItem>
                <MenuItem
                  onClick={() => {
                    setShowLogoutConfirm(true)
                    handleMenuClose()
                  }}
                  sx={{ 
                    py: 1.5,
                    px: 2.5,
                    '&:hover': {
                      background: 'linear-gradient(90deg, rgba(239, 68, 68, 0.1) 0%, rgba(220, 38, 38, 0.1) 100%)',
                    }
                  }}
                >
                  <Logout fontSize="small" sx={{ mr: 1.5, color: '#ef4444' }} />
                  <Typography variant="body2" fontWeight={500} color="error">Logout</Typography>
                </MenuItem>
              </Menu>
            </Box>
            {children}
          </Box>
        </Toolbar>
      </AppBar>

      {/* Profile Settings Modal */}
      <ProfileSettings
        isOpen={showProfileSettings}
        onClose={() => setShowProfileSettings(false)}
      />

      {/* Logout Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showLogoutConfirm}
        onClose={() => setShowLogoutConfirm(false)}
        onConfirm={() => {
          logout()
          addToast({ message: 'Logged out successfully', type: 'success' })
          setShowLogoutConfirm(false)
        }}
        title="Logout Confirmation"
        message="Are you sure you want to logout? You'll need to login again to access your account."
        confirmText="Yes, Logout"
        cancelText="Cancel"
        confirmColor="red"
      />
    </>
  )
}

Header.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  user: PropTypes.shape({
    name: PropTypes.string,
    email: PropTypes.string,
    role: PropTypes.string
  }),
  children: PropTypes.node
}

export default Header
