import { Box, Card, CardContent, Typography, Avatar, Divider } from '@mui/material';
import {
  EmailRounded as EmailIcon,
  BadgeRounded as BadgeIcon,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/common/StatusBadge';
import PageHeader from '../components/common/PageHeader';

const ProfilePage = () => {
  const { user } = useAuth();

  const initials = user?.fullName
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) ?? '';

  return (
    <Box
      sx={{
        animation: 'fadeInUp 0.5s cubic-bezier(0.4, 0, 0.2, 1) both',
        '@keyframes fadeInUp': {
          from: { opacity: 0, transform: 'translate3d(0, 20px, 0)' },
          to: { opacity: 1, transform: 'translate3d(0, 0, 0)' },
        },
      }}
    >
      <PageHeader title="Profile" subtitle="Your account information" />

      <Card sx={{ maxWidth: 520 }}>
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          {/* Avatar + Name */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              mb: 4,
            }}
          >
            <Avatar
              sx={{
                width: 88,
                height: 88,
                bgcolor: 'rgba(116, 192, 252, 0.15)',
                color: '#74C0FC',
                fontSize: '1.8rem',
                fontWeight: 700,
                mb: 2,
                border: '2px solid rgba(116, 192, 252, 0.25)',
                boxShadow: '0 8px 32px rgba(116, 192, 252, 0.15)',
              }}
            >
              {initials}
            </Avatar>
            <Typography
              variant="h5"
              sx={{
                fontWeight: 700,
                color: '#FFFFFF',
                letterSpacing: '-0.01em',
                textAlign: 'center',
              }}
            >
              {user?.fullName}
            </Typography>
            <Box sx={{ mt: 1 }}>
              <StatusBadge status={user?.role === 'SUPER_ADMIN' ? 'ACTIVE' : 'AI'} label={user?.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Coach'} />
            </Box>
          </Box>

          <Divider sx={{ borderColor: 'rgba(116, 192, 252, 0.08)', mb: 3 }} />

          {/* Info Rows */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <InfoRow
              icon={<BadgeIcon />}
              label="Full Name"
              value={user?.fullName ?? '—'}
            />
            <InfoRow
              icon={<EmailIcon />}
              label="Email"
              value={user?.email ?? '—'}
            />
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

interface InfoRowProps {
  icon: React.ReactElement;
  label: string;
  value: string;
}

const InfoRow = ({ icon, label, value }: InfoRowProps) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      gap: 2,
      p: 2,
      borderRadius: '12px',
      bgcolor: 'rgba(11, 20, 30, 0.5)',
      border: '1px solid rgba(116, 192, 252, 0.06)',
    }}
  >
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: 40,
        height: 40,
        borderRadius: '10px',
        bgcolor: 'rgba(116, 192, 252, 0.08)',
        color: '#74C0FC',
        flexShrink: 0,
        '& .MuiSvgIcon-root': {
          fontSize: 20,
        },
      }}
    >
      {icon}
    </Box>
    <Box sx={{ minWidth: 0 }}>
      <Typography
        sx={{
          fontSize: '0.7rem',
          color: '#6B7B8D',
          fontWeight: 600,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          mb: 0.25,
        }}
      >
        {label}
      </Typography>
      <Typography
        sx={{
          fontSize: '0.95rem',
          color: '#FFFFFF',
          fontWeight: 500,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {value}
      </Typography>
    </Box>
  </Box>
);

export default ProfilePage;
