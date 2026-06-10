import { type ReactNode, type ReactElement } from 'react';
import { Box, Typography } from '@mui/material';

interface EmptyStateProps {
  icon?: ReactElement;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

const EmptyState = ({ icon, title, subtitle, action }: EmptyStateProps) => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        py: { xs: 6, md: 10 },
        px: 3,
        textAlign: 'center',
        animation: 'fadeInUp 0.6s cubic-bezier(0.4, 0, 0.2, 1) both',
        '@keyframes fadeInUp': {
          from: {
            opacity: 0,
            transform: 'translate3d(0, 24px, 0)',
          },
          to: {
            opacity: 1,
            transform: 'translate3d(0, 0, 0)',
          },
        },
      }}
    >
      {icon && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 88,
            height: 88,
            borderRadius: '50%',
            bgcolor: 'rgba(116, 192, 252, 0.08)',
            border: '1px solid rgba(116, 192, 252, 0.12)',
            mb: 3,
            '& .MuiSvgIcon-root': {
              fontSize: 40,
              color: '#6B7B8D',
            },
          }}
        >
          {icon}
        </Box>
      )}

      <Typography
        variant="h6"
        sx={{
          fontWeight: 600,
          color: '#FFFFFF',
          mb: 1,
          letterSpacing: '-0.01em',
        }}
      >
        {title}
      </Typography>

      <Typography
        variant="body2"
        sx={{
          color: 'text.secondary',
          maxWidth: 360,
          lineHeight: 1.7,
          mb: action ? 3 : 0,
        }}
      >
        {subtitle}
      </Typography>

      {action && <Box>{action}</Box>}
    </Box>
  );
};

export default EmptyState;
