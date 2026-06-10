import { type ReactNode } from 'react';
import { Box, Typography, IconButton } from '@mui/material';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import { useNavigate } from 'react-router-dom';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  backButton?: boolean;
}

const PageHeader = ({ title, subtitle, action, backButton }: PageHeaderProps) => {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        alignItems: { xs: 'flex-start', sm: 'center' },
        justifyContent: 'space-between',
        gap: 2,
        mb: 4,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        {backButton && (
          <IconButton
            onClick={() => navigate(-1)}
            sx={{
              color: 'text.secondary',
              bgcolor: 'rgba(116, 192, 252, 0.08)',
              border: '1px solid rgba(116, 192, 252, 0.12)',
              borderRadius: '10px',
              width: 40,
              height: 40,
              transition: 'all 0.2s ease',
              '&:hover': {
                bgcolor: 'rgba(116, 192, 252, 0.15)',
                color: 'primary.main',
              },
            }}
          >
            <ArrowBackRoundedIcon fontSize="small" />
          </IconButton>
        )}
        <Box>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 700,
              color: '#FFFFFF',
              letterSpacing: '-0.02em',
              fontSize: { xs: '1.5rem', md: '2rem' },
              lineHeight: 1.2,
            }}
          >
            {title}
          </Typography>
          {subtitle && (
            <Typography
              variant="body2"
              sx={{
                color: 'text.secondary',
                mt: 0.5,
                fontSize: '0.875rem',
              }}
            >
              {subtitle}
            </Typography>
          )}
        </Box>
      </Box>

      {action && (
        <Box sx={{ flexShrink: 0 }}>
          {action}
        </Box>
      )}
    </Box>
  );
};

export default PageHeader;
