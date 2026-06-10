import { Box, Typography, IconButton, Avatar } from '@mui/material';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

interface HeaderProps {
  onMenuToggle: () => void;
}

const routeTitleMap: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/students': 'Students',
  '/students/add': 'Add Student',
  '/coaches': 'Coaches',
  '/archive': 'Archive',
  '/audit-logs': 'Audit Logs',
  '/settings': 'System Settings',
  '/profile': 'Profile',
};

const getPageTitle = (pathname: string): string => {
  // Try exact match first
  if (routeTitleMap[pathname]) return routeTitleMap[pathname];

  // Check for dynamic routes like /students/:id or /students/:id/edit
  if (/^\/students\/[^/]+\/edit$/.test(pathname)) return 'Edit Student';
  if (/^\/students\/[^/]+$/.test(pathname)) return 'Student Details';

  // Fallback to closest parent match
  const segments = pathname.split('/').filter(Boolean);
  while (segments.length > 0) {
    const path = '/' + segments.join('/');
    if (routeTitleMap[path]) return routeTitleMap[path];
    segments.pop();
  }

  return 'Dashboard';
};

const Header = ({ onMenuToggle }: HeaderProps) => {
  const { user } = useAuth();
  const location = useLocation();

  const pageTitle = getPageTitle(location.pathname);

  const initials = user?.fullName
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) ?? '';

  return (
    <Box
      component="header"
      sx={{
        height: 64,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        px: { xs: 2, md: 3 },
        position: 'sticky',
        top: 0,
        zIndex: 100,
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        bgcolor: 'rgba(11, 20, 30, 0.7)',
        borderBottom: '1px solid rgba(116, 192, 252, 0.06)',
      }}
    >
      {/* Left: Hamburger (mobile) + Page Title */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <IconButton
          onClick={onMenuToggle}
          sx={{
            display: { xs: 'flex', md: 'none' },
            color: '#A7B4C2',
            borderRadius: '10px',
            p: 1,
            '&:hover': {
              bgcolor: 'rgba(116, 192, 252, 0.08)',
              color: '#FFFFFF',
            },
          }}
        >
          <MenuRoundedIcon />
        </IconButton>

        <Typography
          variant="h6"
          sx={{
            fontWeight: 700,
            color: '#FFFFFF',
            letterSpacing: '-0.01em',
            fontSize: { xs: '1rem', md: '1.15rem' },
          }}
        >
          {pageTitle}
        </Typography>
      </Box>

      {/* Right: User info */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box
          sx={{
            textAlign: 'right',
            display: { xs: 'none', sm: 'block' },
          }}
        >
          <Typography
            sx={{
              fontSize: '0.85rem',
              fontWeight: 600,
              color: '#FFFFFF',
              lineHeight: 1.3,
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

        <Avatar
          sx={{
            width: 38,
            height: 38,
            bgcolor: 'rgba(116, 192, 252, 0.15)',
            color: '#74C0FC',
            fontSize: '0.82rem',
            fontWeight: 700,
            border: '1px solid rgba(116, 192, 252, 0.2)',
            cursor: 'default',
          }}
        >
          {initials}
        </Avatar>
      </Box>
    </Box>
  );
};

export default Header;
