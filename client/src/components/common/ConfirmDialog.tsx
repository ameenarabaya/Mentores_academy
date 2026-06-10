import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  CircularProgress,
} from '@mui/material';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
  variant?: 'danger' | 'default';
}

const ConfirmDialog = ({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
  loading = false,
  variant = 'default',
}: ConfirmDialogProps) => {
  const isDanger = variant === 'danger';
  const accentColor = isDanger ? '#FF6B6B' : '#74C0FC';

  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : onCancel}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          background: 'rgba(22, 37, 53, 0.92)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: `1px solid ${isDanger ? 'rgba(255, 107, 107, 0.25)' : 'rgba(116, 192, 252, 0.15)'}`,
          borderRadius: '16px',
          boxShadow: `0 24px 64px rgba(0, 0, 0, 0.5), 0 0 0 1px ${isDanger ? 'rgba(255, 107, 107, 0.08)' : 'rgba(116, 192, 252, 0.05)'}`,
          overflow: 'hidden',
        },
      }}
      slotProps={{
        backdrop: {
          sx: {
            backgroundColor: 'rgba(0, 0, 0, 0.6)',
            backdropFilter: 'blur(4px)',
          },
        },
      }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          pb: 1,
          pt: 3,
          px: 3,
        }}
      >
        {isDanger && (
          <WarningAmberRoundedIcon
            sx={{
              color: '#FF6B6B',
              fontSize: 28,
              filter: 'drop-shadow(0 0 8px rgba(255, 107, 107, 0.4))',
            }}
          />
        )}
        <Typography
          variant="h6"
          sx={{
            fontWeight: 700,
            color: '#FFFFFF',
            letterSpacing: '-0.01em',
          }}
        >
          {title}
        </Typography>
      </DialogTitle>

      <DialogContent sx={{ px: 3, pb: 1 }}>
        <Typography
          variant="body1"
          sx={{
            color: 'text.secondary',
            lineHeight: 1.7,
            fontSize: '0.95rem',
          }}
        >
          {message}
        </Typography>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 3, pt: 2, gap: 1.5 }}>
        <Button
          onClick={onCancel}
          disabled={loading}
          variant="outlined"
          sx={{
            color: 'text.secondary',
            borderColor: 'rgba(116, 192, 252, 0.2)',
            borderRadius: '10px',
            px: 3,
            '&:hover': {
              borderColor: 'rgba(116, 192, 252, 0.4)',
              bgcolor: 'rgba(116, 192, 252, 0.05)',
              transform: 'none',
              boxShadow: 'none',
            },
          }}
        >
          {cancelLabel}
        </Button>
        <Button
          onClick={onConfirm}
          disabled={loading}
          variant="contained"
          sx={{
            bgcolor: accentColor,
            color: isDanger ? '#FFFFFF' : '#0B141E',
            borderRadius: '10px',
            px: 3,
            fontWeight: 700,
            minWidth: 100,
            '&:hover': {
              bgcolor: isDanger ? '#e55a5a' : '#5BA8E0',
              boxShadow: `0 4px 20px ${isDanger ? 'rgba(255, 107, 107, 0.4)' : 'rgba(116, 192, 252, 0.4)'}`,
            },
            '&.Mui-disabled': {
              bgcolor: isDanger ? 'rgba(255, 107, 107, 0.4)' : 'rgba(116, 192, 252, 0.4)',
              color: isDanger ? 'rgba(255,255,255,0.6)' : 'rgba(11, 20, 30, 0.6)',
            },
          }}
        >
          {loading ? (
            <CircularProgress size={22} sx={{ color: isDanger ? '#fff' : '#0B141E' }} />
          ) : (
            confirmLabel
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default ConfirmDialog;
