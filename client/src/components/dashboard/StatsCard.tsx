import React from 'react';
import { Card, CardContent, Box, Typography } from '@mui/material';

interface StatsCardProps {
  title: string;
  value: number;
  icon: React.ReactElement;
  color?: string;
  delay?: number;
}

const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  icon,
  color = '#74C0FC',
  delay = 0,
}) => {
  return (
    <Card
      className="animate-fade-in-up"
      sx={{
        animationDelay: `${delay}ms`,
        position: 'relative',
        overflow: 'hidden',
        cursor: 'default',
        transition: 'transform 0.3s ease, box-shadow 0.3s ease',
        '&:hover': {
          transform: 'translateY(-4px) scale(1.02)',
          boxShadow: `0 12px 40px rgba(0, 0, 0, 0.3), 0 0 20px ${color}22`,
        },
      }}
    >
      {/* Subtle gradient overlay */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: '120px',
          height: '120px',
          background: `radial-gradient(circle at top right, ${color}15, transparent 70%)`,
          pointerEvents: 'none',
        }}
      />

      <CardContent sx={{ p: 3, '&:last-child': { pb: 3 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Box>
            <Typography
              variant="h3"
              sx={{
                color,
                fontSize: '2.5rem',
                fontWeight: 800,
                lineHeight: 1.1,
                textShadow: `0 0 20px ${color}80`,
                fontFamily: '"Inter", sans-serif',
              }}
            >
              {value.toLocaleString()}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                color: 'text.secondary',
                mt: 1,
                fontSize: '0.875rem',
                fontWeight: 500,
                letterSpacing: '0.02em',
              }}
            >
              {title}
            </Typography>
          </Box>

          <Box
            sx={{
              color,
              opacity: 0.25,
              '& .MuiSvgIcon-root': {
                fontSize: '3rem',
              },
            }}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default StatsCard;
