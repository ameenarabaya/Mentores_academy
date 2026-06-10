import { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Tooltip,
  Typography,
  InputAdornment,
  Card,
  CardContent,
  Stack,
  Chip,
  useMediaQuery,
  useTheme,
  CircularProgress,
  alpha,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Block as BlockIcon,
  CheckCircle as CheckCircleIcon,
  LockReset as LockResetIcon,
  Visibility,
  VisibilityOff,
  PersonOutline as PersonIcon,
  EmailOutlined as EmailIcon,
  LockOutlined as LockIcon,
  Groups as GroupsIcon,
} from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import type { Coach } from '../types';
import coachService from '../services/coach.service';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import ConfirmDialog from '../components/common/ConfirmDialog';

// ── Schemas ──────────────────────────────────────────────────────────────────

const addCoachSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const editCoachSchema = z.object({
  fullName: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
});

const resetPasswordSchema = z.object({
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type AddCoachForm = z.infer<typeof addCoachSchema>;
type EditCoachForm = z.infer<typeof editCoachSchema>;
type ResetPasswordForm = z.infer<typeof resetPasswordSchema>;

// ── Glassmorphism Dialog Styles ──────────────────────────────────────────────

const glassDialogSx = {
  '& .MuiDialog-paper': {
    background: 'rgba(22, 37, 53, 0.92)',
    backdropFilter: 'blur(24px)',
    WebkitBackdropFilter: 'blur(24px)',
    border: '1px solid rgba(116, 192, 252, 0.15)',
    borderRadius: '16px',
    boxShadow: '0 24px 80px rgba(0, 0, 0, 0.5)',
    maxWidth: 460,
    width: '100%',
  },
};

const dialogTitleSx = {
  pb: 1,
  pt: 3,
  px: 3,
  fontSize: '1.25rem',
  fontWeight: 700,
  color: '#fff',
};

const dialogActionsSx = {
  px: 3,
  pb: 3,
  pt: 1,
  gap: 1,
};

// ── Component ────────────────────────────────────────────────────────────────

const CoachesPage = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [loading, setLoading] = useState(true);

  // Dialog states
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [toggleConfirm, setToggleConfirm] = useState(false);

  const [selectedCoach, setSelectedCoach] = useState<Coach | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Password visibility
  const [showAddPw, setShowAddPw] = useState(false);
  const [showResetPw, setShowResetPw] = useState(false);

  // ── Forms ──────────────────────────────────────────────────────────────────

  const addForm = useForm<AddCoachForm>({
    resolver: zodResolver(addCoachSchema),
    defaultValues: { fullName: '', email: '', password: '' },
  });

  const editForm = useForm<EditCoachForm>({
    resolver: zodResolver(editCoachSchema),
    defaultValues: { fullName: '', email: '' },
  });

  const resetForm = useForm<ResetPasswordForm>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '' },
  });

  // ── Fetch ──────────────────────────────────────────────────────────────────

  const fetchCoaches = useCallback(async () => {
    try {
      setLoading(true);
      const res = await coachService.getAll();
      setCoaches(res || []);
    } catch {
      toast.error('Failed to load coaches');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCoaches();
  }, [fetchCoaches]);

  // ── Handlers ───────────────────────────────────────────────────────────────

  const handleAddSubmit = async (data: AddCoachForm) => {
    try {
      setSubmitting(true);
      await coachService.create(data);
      toast.success('Coach added successfully');
      setAddOpen(false);
      addForm.reset();
      setShowAddPw(false);
      fetchCoaches();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to add coach');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditSubmit = async (data: EditCoachForm) => {
    if (!selectedCoach) return;
    try {
      setSubmitting(true);
      await coachService.update(selectedCoach.id, data);
      toast.success('Coach updated successfully');
      setEditOpen(false);
      editForm.reset();
      setSelectedCoach(null);
      fetchCoaches();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to update coach');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!selectedCoach) return;
    try {
      setSubmitting(true);
      const newStatus = selectedCoach.status === 'ACTIVE' ? 'DISABLED' : 'ACTIVE';
      await coachService.updateStatus(selectedCoach.id, newStatus);
      toast.success(`Coach ${newStatus === 'ACTIVE' ? 'enabled' : 'disabled'} successfully`);
      setToggleConfirm(false);
      setSelectedCoach(null);
      fetchCoaches();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to update status');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (data: ResetPasswordForm) => {
    if (!selectedCoach) return;
    try {
      setSubmitting(true);
      await coachService.resetPassword(selectedCoach.id, data.password);
      toast.success('Password reset successfully');
      setResetOpen(false);
      resetForm.reset();
      setShowResetPw(false);
      setSelectedCoach(null);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to reset password');
    } finally {
      setSubmitting(false);
    }
  };

  const openEdit = (coach: Coach) => {
    setSelectedCoach(coach);
    editForm.reset({ fullName: coach.fullName, email: coach.email });
    setEditOpen(true);
  };

  const openToggle = (coach: Coach) => {
    setSelectedCoach(coach);
    setToggleConfirm(true);
  };

  const openReset = (coach: Coach) => {
    setSelectedCoach(coach);
    resetForm.reset({ password: '' });
    setShowResetPw(false);
    setResetOpen(true);
  };

  // ── Table Row Styles ──────────────────────────────────────────────────────

  const tableContainerSx = {
    background: 'rgba(22, 37, 53, 0.7)',
    backdropFilter: 'blur(12px)',
    border: '1px solid rgba(116, 192, 252, 0.15)',
    borderRadius: '16px',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
    overflow: 'hidden',
  };

  const headerCellSx = {
    fontWeight: 700,
    color: '#A7B4C2',
    fontSize: '0.8rem',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.08em',
    borderBottom: '1px solid rgba(116, 192, 252, 0.1)',
    py: 2,
    background: 'rgba(11, 20, 30, 0.4)',
  };

  const bodyCellSx = {
    borderBottom: '1px solid rgba(116, 192, 252, 0.06)',
    py: 2,
  };

  // ── Render Actions ─────────────────────────────────────────────────────────

  const renderActions = (coach: Coach) => (
    <Stack direction="row" spacing={0.5}>
      <Tooltip title="Edit Coach" arrow>
        <IconButton
          size="small"
          onClick={() => openEdit(coach)}
          sx={{ color: '#74C0FC', '&:hover': { bgcolor: alpha('#74C0FC', 0.1) } }}
        >
          <EditIcon fontSize="small" />
        </IconButton>
      </Tooltip>
      <Tooltip title={coach.status === 'ACTIVE' ? 'Disable Coach' : 'Enable Coach'} arrow>
        <IconButton
          size="small"
          onClick={() => openToggle(coach)}
          sx={{
            color: coach.status === 'ACTIVE' ? '#FF6B6B' : '#51CF66',
            '&:hover': {
              bgcolor: coach.status === 'ACTIVE' ? alpha('#FF6B6B', 0.1) : alpha('#51CF66', 0.1),
            },
          }}
        >
          {coach.status === 'ACTIVE' ? <BlockIcon fontSize="small" /> : <CheckCircleIcon fontSize="small" />}
        </IconButton>
      </Tooltip>
      <Tooltip title="Reset Password" arrow>
        <IconButton
          size="small"
          onClick={() => openReset(coach)}
          sx={{ color: '#FFC078', '&:hover': { bgcolor: alpha('#FFC078', 0.1) } }}
        >
          <LockResetIcon fontSize="small" />
        </IconButton>
      </Tooltip>
    </Stack>
  );

  // ── Mobile Card ────────────────────────────────────────────────────────────

  const renderMobileCard = (coach: Coach, index: number) => (
    <Card
      key={coach.id}
      className="animate-fade-in-up"
      sx={{
        mb: 2,
        animation: `fadeInUp 0.5s cubic-bezier(0.4,0,0.2,1) both`,
        animationDelay: `${index * 80}ms`,
      }}
    >
      <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={2}>
          <Box>
            <Typography variant="subtitle1" fontWeight={700} color="white">
              {coach.fullName}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
              {coach.email}
            </Typography>
          </Box>
          <StatusBadge status={coach.status} />
        </Stack>

        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Chip
            icon={<GroupsIcon sx={{ fontSize: 16 }} />}
            label={`${coach.studentCount} Students`}
            size="small"
            sx={{
              bgcolor: alpha('#74C0FC', 0.12),
              color: '#74C0FC',
              fontWeight: 600,
              '& .MuiChip-icon': { color: '#74C0FC' },
            }}
          />
          {renderActions(coach)}
        </Stack>
      </CardContent>
    </Card>
  );

  // ── Main Render ────────────────────────────────────────────────────────────

  if (loading) return <LoadingSpinner />;

  return (
    <Box className="animate-fade-in-up">
      <PageHeader
        title="Coaches"
        subtitle="Manage coaching staff"
        action={
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              addForm.reset();
              setShowAddPw(false);
              setAddOpen(true);
            }}
            sx={{
              background: 'linear-gradient(135deg, #74C0FC 0%, #339AF0 100%)',
              fontWeight: 700,
              px: 3,
            }}
          >
            Add Coach
          </Button>
        }
      />

      {coaches.length === 0 ? (
        <EmptyState
          title="No coaches yet"
          subtitle="Add your first coach to get started"
        />
      ) : isMobile ? (
        <Box sx={{ mt: 2 }}>
          {coaches.map((coach, i) => renderMobileCard(coach, i))}
        </Box>
      ) : (
        <TableContainer sx={tableContainerSx} className="animate-fade-in-up delay-100">
          <Table>
            <TableHead>
              <TableRow>
                <TableCell sx={headerCellSx}>Coach Name</TableCell>
                <TableCell sx={headerCellSx}>Email</TableCell>
                <TableCell sx={headerCellSx} align="center">Students</TableCell>
                <TableCell sx={headerCellSx} align="center">Status</TableCell>
                <TableCell sx={headerCellSx} align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {coaches.map((coach, index) => (
                <TableRow
                  key={coach.id}
                  sx={{
                    animation: `fadeInUp 0.4s cubic-bezier(0.4,0,0.2,1) both`,
                    animationDelay: `${(index + 1) * 60}ms`,
                    '&:hover': { bgcolor: 'rgba(116, 192, 252, 0.04)' },
                    transition: 'background 0.2s',
                  }}
                >
                  <TableCell sx={bodyCellSx}>
                    <Stack direction="row" alignItems="center" spacing={1.5}>
                      <Box
                        sx={{
                          width: 36,
                          height: 36,
                          borderRadius: '10px',
                          background: `linear-gradient(135deg, ${alpha('#74C0FC', 0.2)}, ${alpha('#339AF0', 0.1)})`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: '1px solid rgba(116, 192, 252, 0.15)',
                        }}
                      >
                        <PersonIcon sx={{ fontSize: 18, color: '#74C0FC' }} />
                      </Box>
                      <Typography fontWeight={600} color="white" fontSize="0.9rem">
                        {coach.fullName}
                      </Typography>
                    </Stack>
                  </TableCell>
                  <TableCell sx={bodyCellSx}>
                    <Typography color="text.secondary" fontSize="0.875rem">
                      {coach.email}
                    </Typography>
                  </TableCell>
                  <TableCell sx={bodyCellSx} align="center">
                    <Chip
                      label={coach.studentCount}
                      size="small"
                      sx={{
                        bgcolor: alpha('#74C0FC', 0.1),
                        color: '#74C0FC',
                        fontWeight: 700,
                        minWidth: 40,
                      }}
                    />
                  </TableCell>
                  <TableCell sx={bodyCellSx} align="center">
                    <StatusBadge status={coach.status} />
                  </TableCell>
                  <TableCell sx={bodyCellSx} align="right">
                    {renderActions(coach)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* ── Add Coach Dialog ─────────────────────────────────────────────── */}
      <Dialog open={addOpen} onClose={() => !submitting && setAddOpen(false)} sx={glassDialogSx}>
        <DialogTitle sx={dialogTitleSx}>Add New Coach</DialogTitle>
        <DialogContent sx={{ px: 3, py: 2 }}>
          <Typography variant="body2" color="text.secondary" mb={3}>
            Create a new coaching account with login credentials.
          </Typography>
          <form id="add-coach-form" onSubmit={addForm.handleSubmit(handleAddSubmit)}>
            <Stack spacing={2.5}>
              <Controller
                name="fullName"
                control={addForm.control}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    label="Full Name"
                    fullWidth
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PersonIcon sx={{ color: '#6B7B8D', fontSize: 20 }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                )}
              />
              <Controller
                name="email"
                control={addForm.control}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    label="Email Address"
                    type="email"
                    fullWidth
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <EmailIcon sx={{ color: '#6B7B8D', fontSize: 20 }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                )}
              />
              <Controller
                name="password"
                control={addForm.control}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    label="Password"
                    type={showAddPw ? 'text' : 'password'}
                    fullWidth
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LockIcon sx={{ color: '#6B7B8D', fontSize: 20 }} />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            size="small"
                            onClick={() => setShowAddPw((p) => !p)}
                            edge="end"
                            sx={{ color: '#6B7B8D' }}
                          >
                            {showAddPw ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                )}
              />
            </Stack>
          </form>
        </DialogContent>
        <DialogActions sx={dialogActionsSx}>
          <Button onClick={() => setAddOpen(false)} disabled={submitting} sx={{ color: '#A7B4C2' }}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="add-coach-form"
            variant="contained"
            disabled={submitting}
            sx={{
              background: 'linear-gradient(135deg, #74C0FC, #339AF0)',
              minWidth: 100,
            }}
          >
            {submitting ? <CircularProgress size={22} color="inherit" /> : 'Add Coach'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Edit Coach Dialog ────────────────────────────────────────────── */}
      <Dialog open={editOpen} onClose={() => !submitting && setEditOpen(false)} sx={glassDialogSx}>
        <DialogTitle sx={dialogTitleSx}>Edit Coach</DialogTitle>
        <DialogContent sx={{ px: 3, py: 2 }}>
          <Typography variant="body2" color="text.secondary" mb={3}>
            Update coach profile information.
          </Typography>
          <form id="edit-coach-form" onSubmit={editForm.handleSubmit(handleEditSubmit)}>
            <Stack spacing={2.5}>
              <Controller
                name="fullName"
                control={editForm.control}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    label="Full Name"
                    fullWidth
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PersonIcon sx={{ color: '#6B7B8D', fontSize: 20 }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                )}
              />
              <Controller
                name="email"
                control={editForm.control}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    label="Email Address"
                    type="email"
                    fullWidth
                    error={!!fieldState.error}
                    helperText={fieldState.error?.message}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <EmailIcon sx={{ color: '#6B7B8D', fontSize: 20 }} />
                        </InputAdornment>
                      ),
                    }}
                  />
                )}
              />
            </Stack>
          </form>
        </DialogContent>
        <DialogActions sx={dialogActionsSx}>
          <Button onClick={() => setEditOpen(false)} disabled={submitting} sx={{ color: '#A7B4C2' }}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="edit-coach-form"
            variant="contained"
            disabled={submitting}
            sx={{
              background: 'linear-gradient(135deg, #74C0FC, #339AF0)',
              minWidth: 100,
            }}
          >
            {submitting ? <CircularProgress size={22} color="inherit" /> : 'Save Changes'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Reset Password Dialog ────────────────────────────────────────── */}
      <Dialog open={resetOpen} onClose={() => !submitting && setResetOpen(false)} sx={glassDialogSx}>
        <DialogTitle sx={dialogTitleSx}>Reset Password</DialogTitle>
        <DialogContent sx={{ px: 3, py: 2 }}>
          <Typography variant="body2" color="text.secondary" mb={3}>
            Set a new password for <strong style={{ color: '#74C0FC' }}>{selectedCoach?.fullName}</strong>.
          </Typography>
          <form id="reset-pw-form" onSubmit={resetForm.handleSubmit(handleResetPassword)}>
            <Controller
              name="password"
              control={resetForm.control}
              render={({ field, fieldState }) => (
                <TextField
                  {...field}
                  label="New Password"
                  type={showResetPw ? 'text' : 'password'}
                  fullWidth
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockIcon sx={{ color: '#6B7B8D', fontSize: 20 }} />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          size="small"
                          onClick={() => setShowResetPw((p) => !p)}
                          edge="end"
                          sx={{ color: '#6B7B8D' }}
                        >
                          {showResetPw ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              )}
            />
          </form>
        </DialogContent>
        <DialogActions sx={dialogActionsSx}>
          <Button onClick={() => setResetOpen(false)} disabled={submitting} sx={{ color: '#A7B4C2' }}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="reset-pw-form"
            variant="contained"
            disabled={submitting}
            sx={{
              background: 'linear-gradient(135deg, #FFC078, #FF922B)',
              '&:hover': { boxShadow: '0 4px 14px rgba(255, 192, 120, 0.4)' },
              minWidth: 100,
            }}
          >
            {submitting ? <CircularProgress size={22} color="inherit" /> : 'Reset Password'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Toggle Status Confirm ────────────────────────────────────────── */}
      <ConfirmDialog
        open={toggleConfirm}
        title={selectedCoach?.status === 'ACTIVE' ? 'Disable Coach' : 'Enable Coach'}
        message={
          selectedCoach?.status === 'ACTIVE'
            ? `Are you sure you want to disable "${selectedCoach?.fullName}"? They will no longer be able to log in.`
            : `Are you sure you want to enable "${selectedCoach?.fullName}"? They will regain login access.`
        }
        onConfirm={handleToggleStatus}
        onCancel={() => {
          setToggleConfirm(false);
          setSelectedCoach(null);
        }}
        loading={submitting}
        variant={selectedCoach?.status === 'ACTIVE' ? 'danger' : 'default'}
      />
    </Box>
  );
};

export default CoachesPage;
