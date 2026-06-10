import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  TextField,
  MenuItem,
  Chip,
  CircularProgress,
  List,
  ListItem,
  ListItemText,
} from '@mui/material';
import {
  SwapHoriz as SwapHorizIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import toast from 'react-hot-toast';
import coachService from '../../services/coach.service';
import studentService from '../../services/student.service';
import type { Student, Coach } from '../../types';

interface TransferDialogProps {
  open: boolean;
  onClose: () => void;
  selectedStudents: Student[];
  onTransferComplete: () => void;
}

const TransferDialog: React.FC<TransferDialogProps> = ({
  open,
  onClose,
  selectedStudents,
  onTransferComplete,
}) => {
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [targetCoachId, setTargetCoachId] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingCoaches, setLoadingCoaches] = useState(false);

  useEffect(() => {
    if (!open) return;

    const fetchCoaches = async () => {
      try {
        setLoadingCoaches(true);
        const res = await coachService.getAll();
        setCoaches(res || []);
      } catch {
        toast.error('Failed to load coaches');
      } finally {
        setLoadingCoaches(false);
      }
    };

    fetchCoaches();
    setTargetCoachId('');
  }, [open]);

  const handleTransfer = async () => {
    if (!targetCoachId) {
      toast.error('Please select a target coach');
      return;
    }

    try {
      setLoading(true);
      const studentIds = selectedStudents.map((s) => s.id);
      await studentService.transfer(studentIds, targetCoachId);
      toast.success(`Successfully transferred ${studentIds.length} student(s)`);
      onTransferComplete();
      onClose();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Transfer failed');
    } finally {
      setLoading(false);
    }
  };

  const targetCoach = coaches.find((c) => c.id === targetCoachId);

  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          background: 'rgba(22, 37, 53, 0.95)',
          backdropFilter: 'blur(16px)',
          border: '1px solid rgba(116, 192, 252, 0.15)',
          borderRadius: '16px',
        },
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <SwapHorizIcon sx={{ color: '#74C0FC' }} />
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Transfer Students
          </Typography>
        </Box>
      </DialogTitle>

      <DialogContent>
        <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
          Transfer {selectedStudents.length} student(s) to another coach
        </Typography>

        {/* Selected Students List */}
        <Box
          sx={{
            maxHeight: 180,
            overflowY: 'auto',
            mb: 3,
            bgcolor: 'rgba(11, 20, 30, 0.5)',
            borderRadius: 2,
            border: '1px solid rgba(116, 192, 252, 0.1)',
          }}
        >
          <List dense disablePadding>
            {selectedStudents.map((student) => (
              <ListItem key={student.id} sx={{ borderBottom: '1px solid rgba(116, 192, 252, 0.05)' }}>
                <PersonIcon sx={{ color: 'text.disabled', mr: 1.5, fontSize: 18 }} />
                <ListItemText
                  primary={student.fullName}
                  secondary={
                    <Box component="span" sx={{ display: 'flex', gap: 1, mt: 0.5 }}>
                      <Chip
                        label={student.track}
                        size="small"
                        sx={{
                          height: 20,
                          fontSize: '0.7rem',
                          bgcolor: 'rgba(116, 192, 252, 0.1)',
                          color: 'text.secondary',
                        }}
                      />
                      <Typography component="span" variant="caption" sx={{ color: 'text.disabled' }}>
                        Current: {student.coach?.fullName || 'Unassigned'}
                      </Typography>
                    </Box>
                  }
                  primaryTypographyProps={{ fontWeight: 500, fontSize: '0.875rem' }}
                />
              </ListItem>
            ))}
          </List>
        </Box>

        {/* Coach Selection */}
        <TextField
          fullWidth
          select
          label="Target Coach"
          value={targetCoachId}
          onChange={(e) => setTargetCoachId(e.target.value)}
          disabled={loadingCoaches}
          helperText={targetCoach ? `Currently has ${targetCoach.studentCount} student(s)` : undefined}
        >
          {loadingCoaches ? (
            <MenuItem disabled>
              <CircularProgress size={20} sx={{ mr: 1 }} /> Loading coaches...
            </MenuItem>
          ) : (
            coaches
              .filter((c) => c.status === 'ACTIVE')
              .map((coach) => (
                <MenuItem key={coach.id} value={coach.id}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
                    <span>{coach.fullName}</span>
                    <Typography component="span" variant="caption" sx={{ color: 'text.disabled', ml: 2 }}>
                      {coach.studentCount} students
                    </Typography>
                  </Box>
                </MenuItem>
              ))
          )}
        </TextField>
      </DialogContent>

      <DialogActions sx={{ p: 3, pt: 1 }}>
        <Button onClick={onClose} disabled={loading} color="secondary">
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleTransfer}
          disabled={loading || !targetCoachId}
          startIcon={loading ? <CircularProgress size={18} /> : <SwapHorizIcon />}
          sx={{
            bgcolor: '#74C0FC',
            '&:hover': { bgcolor: '#5BA8E0' },
          }}
        >
          {loading ? 'Transferring...' : 'Transfer'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default TransferDialog;
