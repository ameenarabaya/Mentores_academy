import { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  TextField,
  InputAdornment,
  IconButton,
  Tooltip,
  Typography,
  Card,
  CardContent,
  Stack,
  Chip,
  useMediaQuery,
  useTheme,
  alpha,
} from '@mui/material';
import {
  Search as SearchIcon,
  RestoreFromTrash as RestoreIcon,
  ArchiveOutlined as ArchiveIcon,
  PhoneOutlined as PhoneIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import type { Student, PaginationMeta } from '../types';
import api from '../services/api';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';
import ConfirmDialog from '../components/common/ConfirmDialog';

const ArchivePage = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState<PaginationMeta>({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [search, setSearch] = useState('');
  const [searchDebounce, setSearchDebounce] = useState('');

  // Restore dialog
  const [restoreTarget, setRestoreTarget] = useState<Student | null>(null);
  const [restoring, setRestoring] = useState(false);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setSearchDebounce(search), 400);
    return () => clearTimeout(timer);
  }, [search]);

  // Fetch
  const fetchArchive = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/archive', {
        params: { page: meta.page, limit: meta.limit, search: searchDebounce || undefined },
      });
      setStudents(res.data.data);
      if (res.data.meta) setMeta(res.data.meta);
    } catch {
      toast.error('Failed to load archived students');
    } finally {
      setLoading(false);
    }
  }, [meta.page, meta.limit, searchDebounce]);

  useEffect(() => {
    fetchArchive();
  }, [fetchArchive]);

  // Reset to page 1 on search
  useEffect(() => {
    setMeta((prev) => ({ ...prev, page: 1 }));
  }, [searchDebounce]);

  const handleRestore = async () => {
    if (!restoreTarget) return;
    try {
      setRestoring(true);
      await api.post(`/archive/${restoreTarget.id}/restore`);
      toast.success(`"${restoreTarget.fullName}" restored successfully`);
      setRestoreTarget(null);
      fetchArchive();
    } catch {
      toast.error('Failed to restore student');
    } finally {
      setRestoring(false);
    }
  };

  const handlePageChange = (_: unknown, newPage: number) => {
    setMeta((prev) => ({ ...prev, page: newPage + 1 }));
  };

  const handleRowsPerPageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMeta((prev) => ({ ...prev, limit: parseInt(e.target.value, 10), page: 1 }));
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '—';
    try {
      return format(new Date(dateStr), 'PP');
    } catch {
      return '—';
    }
  };

  // ── Styles ─────────────────────────────────────────────────────────────────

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

  // ── Mobile Card ────────────────────────────────────────────────────────────

  const renderMobileCard = (student: Student, index: number) => (
    <Card
      key={student.id}
      sx={{
        mb: 2,
        animation: `fadeInUp 0.5s cubic-bezier(0.4,0,0.2,1) both`,
        animationDelay: `${index * 80}ms`,
      }}
    >
      <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={1.5}>
          <Box flex={1}>
            <Typography variant="subtitle1" fontWeight={700} color="white">
              {student.fullName}
            </Typography>
            <Stack direction="row" alignItems="center" spacing={0.5} mt={0.5}>
              <PhoneIcon sx={{ fontSize: 14, color: '#6B7B8D' }} />
              <Typography variant="body2" color="text.secondary">
                {student.phone}
              </Typography>
            </Stack>
          </Box>
          <StatusBadge status={student.track} />
        </Stack>

        <Stack direction="row" spacing={1} flexWrap="wrap" mb={2}>
          <Chip
            label={`Coach: ${student.coach?.fullName || '—'}`}
            size="small"
            sx={{ bgcolor: alpha('#74C0FC', 0.1), color: '#74C0FC', fontSize: '0.75rem' }}
          />
          <Chip
            label={`Archived: ${formatDate((student as any).deletedAt || student.createdAt)}`}
            size="small"
            sx={{ bgcolor: alpha('#FF6B6B', 0.1), color: '#FF6B6B', fontSize: '0.75rem' }}
          />
        </Stack>

        <Box display="flex" justifyContent="flex-end">
          <Tooltip title="Restore Student" arrow>
            <IconButton
              size="small"
              onClick={() => setRestoreTarget(student)}
              sx={{
                color: '#51CF66',
                bgcolor: alpha('#51CF66', 0.1),
                '&:hover': { bgcolor: alpha('#51CF66', 0.2) },
                borderRadius: '10px',
                px: 1.5,
              }}
            >
              <RestoreIcon fontSize="small" sx={{ mr: 0.5 }} />
              <Typography variant="caption" fontWeight={700} color="inherit">
                Restore
              </Typography>
            </IconButton>
          </Tooltip>
        </Box>
      </CardContent>
    </Card>
  );

  // ── Main Render ────────────────────────────────────────────────────────────

  return (
    <Box className="animate-fade-in-up">
      <PageHeader title="Archive" subtitle="Archived students can be restored" />

      {/* Search Bar */}
      <Box
        sx={{
          mb: 3,
          mt: 1,
        }}
        className="animate-fade-in-up delay-100"
      >
        <TextField
          placeholder="Search archived students..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          fullWidth
          size="small"
          sx={{ maxWidth: 420 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: '#6B7B8D', fontSize: 20 }} />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      {loading ? (
        <LoadingSpinner />
      ) : students.length === 0 ? (
        <EmptyState
          title="No archived students"
          subtitle={search ? 'No results match your search' : 'Archived students will appear here'}
        />
      ) : isMobile ? (
        <Box>
          {students.map((s, i) => renderMobileCard(s, i))}
          <TablePagination
            component="div"
            count={meta.total}
            page={meta.page - 1}
            onPageChange={handlePageChange}
            rowsPerPage={meta.limit}
            onRowsPerPageChange={handleRowsPerPageChange}
            rowsPerPageOptions={[5, 10, 25]}
            sx={{
              color: '#A7B4C2',
              '.MuiTablePagination-selectIcon': { color: '#6B7B8D' },
            }}
          />
        </Box>
      ) : (
        <Box className="animate-fade-in-up delay-200">
          <TableContainer sx={tableContainerSx}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell sx={headerCellSx}>Student Name</TableCell>
                  <TableCell sx={headerCellSx}>Phone</TableCell>
                  <TableCell sx={headerCellSx}>Track</TableCell>
                  <TableCell sx={headerCellSx}>Archived Date</TableCell>
                  <TableCell sx={headerCellSx}>Original Coach</TableCell>
                  <TableCell sx={headerCellSx} align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {students.map((student, index) => (
                  <TableRow
                    key={student.id}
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
                            background: `linear-gradient(135deg, ${alpha('#FF6B6B', 0.15)}, ${alpha('#FF6B6B', 0.06)})`,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            border: '1px solid rgba(255, 107, 107, 0.15)',
                          }}
                        >
                          <ArchiveIcon sx={{ fontSize: 18, color: '#FF6B6B' }} />
                        </Box>
                        <Typography fontWeight={600} color="white" fontSize="0.9rem">
                          {student.fullName}
                        </Typography>
                      </Stack>
                    </TableCell>
                    <TableCell sx={bodyCellSx}>
                      <Typography color="text.secondary" fontSize="0.875rem">
                        {student.phone}
                      </Typography>
                    </TableCell>
                    <TableCell sx={bodyCellSx}>
                      <StatusBadge status={student.track} />
                    </TableCell>
                    <TableCell sx={bodyCellSx}>
                      <Typography color="text.secondary" fontSize="0.875rem">
                        {formatDate((student as any).deletedAt || student.createdAt)}
                      </Typography>
                    </TableCell>
                    <TableCell sx={bodyCellSx}>
                      <Typography color="text.secondary" fontSize="0.875rem">
                        {student.coach?.fullName || '—'}
                      </Typography>
                    </TableCell>
                    <TableCell sx={bodyCellSx} align="right">
                      <Tooltip title="Restore Student" arrow>
                        <IconButton
                          size="small"
                          onClick={() => setRestoreTarget(student)}
                          sx={{
                            color: '#51CF66',
                            '&:hover': { bgcolor: alpha('#51CF66', 0.1) },
                          }}
                        >
                          <RestoreIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            component="div"
            count={meta.total}
            page={meta.page - 1}
            onPageChange={handlePageChange}
            rowsPerPage={meta.limit}
            onRowsPerPageChange={handleRowsPerPageChange}
            rowsPerPageOptions={[5, 10, 25]}
            sx={{
              color: '#A7B4C2',
              '.MuiTablePagination-selectIcon': { color: '#6B7B8D' },
              mt: 1,
            }}
          />
        </Box>
      )}

      {/* Restore Confirm Dialog */}
      <ConfirmDialog
        open={!!restoreTarget}
        title="Restore Student"
        message={`Are you sure you want to restore "${restoreTarget?.fullName}"? They will be moved back to the active students list.`}
        onConfirm={handleRestore}
        onCancel={() => setRestoreTarget(null)}
        loading={restoring}
      />
    </Box>
  );
};

export default ArchivePage;
