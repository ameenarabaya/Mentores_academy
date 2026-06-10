import {
  Box,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Divider,
  IconButton,
  Avatar,
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  PersonAdd as PersonAddIcon,
  Groups as GroupsIcon,
  Archive as ArchiveIcon,
  History as HistoryIcon,
  Settings as SettingsIcon,
  Logout as LogoutIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

interface NavItem {
  label: string;
  icon: React.ReactElement;
  path: string;
}

const adminMenu: NavItem[] = [
  { label: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
  { label: 'Students', icon: <PeopleIcon />, path: '/students' },
  { label: 'Add Student', icon: <PersonAddIcon />, path: '/students/add' },
  { label: 'Coaches', icon: <GroupsIcon />, path: '/coaches' },
  { label: 'Archive', icon: <ArchiveIcon />, path: '/archive' },
  { label: 'Audit Logs', icon: <HistoryIcon />, path: '/audit-logs' },
  { label: 'System Settings', icon: <SettingsIcon />, path: '/settings' },
];

const coachMenu: NavItem[] = [
  { label: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
  { label: 'Students', icon: <PeopleIcon />, path: '/students' },
  { label: 'Add Student', icon: <PersonAddIcon />, path: '/students/add' },
];

const Sidebar = ({ open: _open, onClose }: SidebarProps) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const menuItems = user?.role === 'SUPER_ADMIN' ? adminMenu : coachMenu;

  const isActive = (path: string) => {
    if (path === '/students' && location.pathname === '/students') return true;
    if (path === '/students/add' && location.pathname === '/students/add') return true;
    if (path !== '/students' && path !== '/students/add') {
      return location.pathname.startsWith(path);
    }
    return false;
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const initials = user?.fullName
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) ?? '';

  const content = (
    <Box
      sx={{
        width: 280,
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: '#0B141E',
        borderRight: '1px solid rgba(116, 192, 252, 0.08)',
        position: 'relative',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          width: '2px',
          height: '100%',
          background: 'linear-gradient(180deg, transparent, rgba(116, 192, 252, 0.3) 30%, rgba(116, 192, 252, 0.3) 70%, transparent)',
          opacity: 0.6,
        },
      }}
    >
      {/* Logo Section */}
      <Box
        sx={{
          px: 3,
          py: 3.5,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
        }}
      >
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #74C0FC 0%, #339AF0 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 16px rgba(116, 192, 252, 0.3)',
            flexShrink: 0,
          }}
        >
          <Typography
            sx={{
              color: '#0B141E',
              fontWeight: 800,
              fontSize: '1.1rem',
              lineHeight: 1,
            }}
          >
            M
          </Typography>
        </Box>
        <Box>
          <Typography
            sx={{
              fontWeight: 800,
              fontSize: '0.95rem',
              color: '#FFFFFF',
              letterSpacing: '0.12em',
              lineHeight: 1.2,
            }}
          >
            MENTORS
          </Typography>
          <Typography
            sx={{
              fontWeight: 600,
              fontSize: '0.65rem',
              color: '#74C0FC',
              letterSpacing: '0.2em',
              lineHeight: 1.2,
            }}
          >
            ACADEMY
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ borderColor: 'rgba(116, 192, 252, 0.08)', mx: 2 }} />

      {/* Navigation Items */}
      <Box sx={{ flex: 1, py: 2, overflowY: 'auto' }}>
        <List sx={{ px: 1.5 }} disablePadding>
          {menuItems.map((item) => {
            const active = isActive(item.path);
            return (
              <ListItem key={item.path} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  component={Link}
                  to={item.path}
                  onClick={onClose}
                  sx={{
                    borderRadius: '10px',
                    px: 2,
                    py: 1.25,
                    position: 'relative',
                    transition: 'all 0.2s ease',
                    bgcolor: active ? 'rgba(116, 192, 252, 0.12)' : 'transparent',
                    '&::before': active
                      ? {
                          content: '""',
                          position: 'absolute',
                          left: 0,
                          top: '50%',
                          transform: 'translateY(-50%)',
                          width: 3,
                          height: '60%',
                          borderRadius: '0 4px 4px 0',
                          bgcolor: '#74C0FC',
                          boxShadow: '0 0 8px rgba(116, 192, 252, 0.5)',
                        }
                      : {},
                    '&:hover': {
                      bgcolor: active
                        ? 'rgba(116, 192, 252, 0.15)'
                        : 'rgba(116, 192, 252, 0.06)',
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 40,
                      color: active ? '#74C0FC' : '#6B7B8D',
                      transition: 'color 0.2s ease',
                      '& .MuiSvgIcon-root': {
                        fontSize: 22,
                      },
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{
                      fontSize: '0.875rem',
                      fontWeight: active ? 600 : 500,
                      color: active ? '#74C0FC' : '#A7B4C2',
                      letterSpacing: '0.01em',
                    }}
                  />
                  {active && (
                    <Box
                      sx={{
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        bgcolor: '#74C0FC',
                        boxShadow: '0 0 8px rgba(116, 192, 252, 0.6)',
                      }}
                    />
                  )}
                </ListItemButton>
              </ListItem>
            );
          })}
        </List>
      </Box>

      {/* Bottom Section */}
      <Box sx={{ mt: 'auto' }}>
        <Divider sx={{ borderColor: 'rgba(116, 192, 252, 0.08)', mx: 2 }} />

        <Box sx={{ p: 2 }}>
          {/* Profile Link */}
          <ListItemButton
            component={Link}
            to="/profile"
            onClick={onClose}
            sx={{
              borderRadius: '10px',
              px: 1.5,
              py: 1.25,
              mb: 1,
              '&:hover': {
                bgcolor: 'rgba(116, 192, 252, 0.06)',
              },
            }}
          >
            <Avatar
              sx={{
                width: 36,
                height: 36,
                bgcolor: 'rgba(116, 192, 252, 0.15)',
                color: '#74C0FC',
                fontSize: '0.8rem',
                fontWeight: 700,
                mr: 1.5,
                border: '1px solid rgba(116, 192, 252, 0.2)',
              }}
            >
              {initials}
            </Avatar>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography
                sx={{
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  color: '#FFFFFF',
                  lineHeight: 1.3,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {user?.fullName}
              </Typography>
              <Typography
                sx={{
                  fontSize: '0.7rem',
                  color: '#6B7B8D',
                  lineHeight: 1.3,
                }}
              >
                {user?.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Coach'}
              </Typography>
            </Box>
          </ListItemButton>

          {/* Logout Button */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              px: 1,
            }}
          >
            <IconButton
              onClick={handleLogout}
              sx={{
                color: '#6B7B8D',
                borderRadius: '10px',
                p: 1,
                transition: 'all 0.2s ease',
                '&:hover': {
                  color: '#FF6B6B',
                  bgcolor: 'rgba(255, 107, 107, 0.08)',
                },
              }}
            >
              <LogoutIcon fontSize="small" />
            </IconButton>
          </Box>
        </Box>
      </Box>
    </Box>
  );

  return <>{content}</>;
};

export default Sidebar;
