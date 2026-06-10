import { Chip } from '@mui/material';

type BadgeStatus = 'ACTIVE' | 'DISABLED' | 'paid' | 'unpaid' | 'TRADING' | 'AI' | 'CYBERSECURITY';

interface StatusBadgeProps {
  status: BadgeStatus;
  label?: string;
}

const colorMap: Record<BadgeStatus, { color: string; bg: string; label: string }> = {
  ACTIVE: {
    color: '#51CF66',
    bg: 'rgba(81, 207, 102, 0.12)',
    label: 'Active',
  },
  DISABLED: {
    color: '#FF6B6B',
    bg: 'rgba(255, 107, 107, 0.12)',
    label: 'Disabled',
  },
  paid: {
    color: '#51CF66',
    bg: 'rgba(81, 207, 102, 0.12)',
    label: 'Paid',
  },
  unpaid: {
    color: '#FF6B6B',
    bg: 'rgba(255, 107, 107, 0.12)',
    label: 'Unpaid',
  },
  TRADING: {
    color: '#51CF66',
    bg: 'rgba(81, 207, 102, 0.12)',
    label: 'Trading',
  },
  AI: {
    color: '#74C0FC',
    bg: 'rgba(116, 192, 252, 0.12)',
    label: 'AI',
  },
  CYBERSECURITY: {
    color: '#FFC078',
    bg: 'rgba(255, 192, 120, 0.12)',
    label: 'Cybersecurity',
  },
};

const StatusBadge = ({ status, label }: StatusBadgeProps) => {
  const config = colorMap[status];
  const displayLabel = label ?? config.label;

  return (
    <Chip
      label={displayLabel}
      size="small"
      sx={{
        bgcolor: config.bg,
        color: config.color,
        fontWeight: 600,
        fontSize: '0.75rem',
        letterSpacing: '0.03em',
        height: 26,
        borderRadius: '8px',
        border: `1px solid ${config.color}22`,
        px: 0.5,
        '& .MuiChip-label': {
          px: 1,
          display: 'flex',
          alignItems: 'center',
          gap: 0.75,
        },
        '&::before': {
          content: '""',
          display: 'inline-block',
          width: 6,
          height: 6,
          borderRadius: '50%',
          bgcolor: config.color,
          ml: 1,
          boxShadow: `0 0 6px ${config.color}80`,
          flexShrink: 0,
        },
      }}
    />
  );
};

export default StatusBadge;
