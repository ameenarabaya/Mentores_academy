import { Box, CircularProgress, Typography } from '@mui/material';

interface LoadingSpinnerProps {
  fullPage?: boolean;
  size?: number;
}

const LoadingSpinner = ({ fullPage = false, size }: LoadingSpinnerProps) => {
  if (!fullPage) {
    return (
      <CircularProgress
        size={size ?? 24}
        sx={{ color: 'primary.main' }}
      />
    );
  }

  return (
    <Box
      sx={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: '#0B141E',
        zIndex: 9999,
        gap: 2.5,
      }}
    >
      <Box
        sx={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <CircularProgress
          size={size ?? 56}
          thickness={3}
          sx={{
            color: 'primary.main',
            filter: 'drop-shadow(0 0 12px rgba(116, 192, 252, 0.4))',
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            width: (size ?? 56) + 24,
            height: (size ?? 56) + 24,
            borderRadius: '50%',
            border: '1px solid rgba(116, 192, 252, 0.1)',
            animation: 'pulse 2s ease-in-out infinite',
            '@keyframes pulse': {
              '0%, 100%': { opacity: 0.3, transform: 'scale(1)' },
              '50%': { opacity: 0.8, transform: 'scale(1.08)' },
            },
          }}
        />
      </Box>
      <Typography
        variant="body2"
        sx={{
          color: 'text.secondary',
          letterSpacing: '0.1em',
          fontWeight: 500,
          textTransform: 'uppercase',
          fontSize: '0.75rem',
        }}
      >
        Loading...
      </Typography>
    </Box>
  );
};

export default LoadingSpinner;
