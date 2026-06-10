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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Typography,
  Card,
  CardContent,
  Stack,
  useMediaQuery,
  useTheme,
  alpha,
} from '@mui/material';
import {
  FilterList as FilterIcon,
  AccessTime as TimeIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import type { AuditLog, PaginationMeta } from '../types';
import auditService from '../services/audit.service';
import PageHeader from '../components/common/PageHeader';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';

// ── Action Definitions ───────────────────────────────────────────────────────

const ACTION_OPTIONS = [
  'All',
  'LOGIN',
  'LOGOUT',
  'CREATE',
  'UPDATE',
  'ARCHIVE',
  'RESTORE',
  'TRANSFER',
  'UPDATE_STATUS',
  'RESET_PASSWORD',
] as const;

type ActionColor = 'default' | 'primary' | 'success' | 'warning' | 'error' | 'info' | 'secondary';

const getActionColor = (action: string): { bg: string; text: string; mui: ActionColor } => {
  switch (action) {
    case 'LOGIN':
    case 'LOGOUT':
      return { bg: 'rgba(116, 192, 252, 0.12)', text: '#74C0FC', mui: 'info' };
    case 'CREATE':
      return { bg: 'rgba(81, 207, 102, 0.12)', text: '#51CF66', mui: 'success' };
    case 'UPDATE':
    case 'UPDATE_STATUS':
    case 'RESET_PASSWORD':
      return { bg: 'rgba(255, 192, 120, 0.12)', text: '#FFC078', mui: 'warning' };
    case 'ARCHIVE':
      return { bg: 'rgba(255, 107, 107, 0.12)', text: '#FF6B6B', mui: 'error' };
    case 'RESTORE':
      return { bg: 'rgba(81, 207, 102, 0.12)', text: '#51CF66', mui: 'success' };
    case 'TRANSFER':
      return { bg: 'rgba(177, 140, 254, 0.12)', text: '#B18CFE', mui: 'secondary' };
    default:
      return { bg: 'rgba(167, 180, 194, 0.12)', text: '#A7B4C2', mui: 'default' };
  }
};

const formatLabel = (action: string) => action.replace(/_/g, ' ');

// ── Component ────────────────────────────────────────────────────────────────

const AuditLogsPage = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState<PaginationMeta>({ page: 1, limit: 15, total: 0, totalPages: 0 });
  const [actionFilter, setActionFilter] = useState('All');

  const fetchLogs = useCallback(async () => {
    try {
      setLoading(true);
      const params: { page: number; limit: number; action?: string } = {
        page: meta.page,
        limit: meta.limit,
      };
      if (actionFilter !== 'All') params.action = actionFilter;
      const res = await auditService.getAll(params);
      setLogs(res.data || []);
      if (res.meta) setMeta((prev) => ({ ...prev, ...res.meta }));
    } catch {
      toast.error('Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  }, [meta.page, meta.limit, actionFilter]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  // Reset to page 1 when filter changes
  useEffect(() => {
    setMeta((prev) => ({ ...prev, page: 1 }));
  }, [actionFilter]);

  const handlePageChange = (_: unknown, newPage: number) => {
    setMeta((prev) => ({ ...prev, page: newPage + 1 }));
  };

  const handleRowsPerPageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMeta((prev) => ({ ...prev, limit: parseInt(e.target.value, 10), page: 1 }));
  };

  const formatTimestamp = (dateStr: string) => {
    try {
      return format(new Date(dateStr), 'PPpp');
    } catch {
      return dateStr;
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
    py: 1.75,
  };

  // ── Action Chip ────────────────────────────────────────────────────────────

  const ActionChip = ({ action }: { action: string }) => {
    const color = getActionColor(action);
    return (
      <Chip
        label={formatLabel(action)}
        size="small"
        sx={{
          bgcolor: color.bg,
          color: color.text,
          fontWeight: 700,
          fontSize: '0.72rem',
          letterSpacing: '0.03em',
          border: `1px solid ${alpha(color.text, 0.2)}`,
          height: 26,
        }}
      />
    );
  };

  // ── Mobile Card ────────────────────────────────────────────────────────────

  const renderMobileCard = (log: AuditLog, index: number) => (
    <Card
      key={log.id}
      sx={{
        mb: 2,
        animation: `fadeInUp 0.5s cubic-bezier(0.4,0,0.2,1) both`,
        animationDelay: `${index * 60}ms`,
      }}
    >
      <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={1.5}>
          <Box>
            <Typography variant="subtitle2" fontWeight={700} color="white">
              {log.user?.fullName || '—'}
            </Typography>
            <Stack direction="row" alignItems="center" spacing={0.5} mt={0.5}>
              <TimeIcon sx={{ fontSize: 13, color: '#6B7B8D' }} />
              <Typography variant="caption" color="text.disabled">
                {formatTimestamp(log.createdAt)}
              </Typography>
            </Stack>
          </Box>
          <ActionChip action={log.action} />
        </Stack>

        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <Chip
            label={log.entityType}
            size="small"
            variant="outlined"
            sx={{
              borderColor: 'rgba(116, 192, 252, 0.2)',
              color: '#A7B4C2',
              fontSize: '0.72rem',
              height: 24,
            }}
          />
          {log.entityId && (
            <Chip
              label={`ID: ${log.entityId.slice(0, 8)}…`}
              size="small"
              sx={{
                bgcolor: 'rgba(116, 192, 252, 0.06)',
                color: '#6B7B8D',
                fontSize: '0.72rem',
                height: 24,
              }}
            />
          )}
          {log.ipAddress && (
            <Chip
              label={log.ipAddress}
              size="small"
              sx={{
                bgcolor: 'rgba(116, 192, 252, 0.06)',
                color: '#6B7B8D',
                fontSize: '0.72rem',
                height: 24,
              }}
            />
          )}
        </Stack>
      </CardContent>
    </Card>
  );

  // ── Main Render ────────────────────────────────────────────────────────────

  return (
    <Box className="animate-fade-in-up">
      <PageHeader title="Audit Logs" subtitle="System activity history" />

      {/* Filter Row */}
      <Box className="animate-fade-in-up delay-100" sx={{ mb: 3, mt: 1 }}>
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel id="action-filter-label" sx={{ color: '#6B7B8D' }}>
            <Stack direction="row" alignItems="center" spacing={0.5} component="span">
              <FilterIcon sx={{ fontSize: 16 }} />
              <span>Action Type</span>
            </Stack>
          </InputLabel>
          <Select
            labelId="action-filter-label"
            value={actionFilter}
            label="Action Type__"
            onChange={(e) => setActionFilter(e.target.value)}
            sx={{
              bgcolor: '#0F1D2B',
              '& .MuiOutlinedInput-notchedOutline': {
                borderColor: 'rgba(116, 192, 252, 0.15)',
              },
              '&:hover .MuiOutlinedInput-notchedOutline': {
                borderColor: 'rgba(116, 192, 252, 0.3)',
              },
            }}
          >
            {ACTION_OPTIONS.map((opt) => (
              <MenuItem key={opt} value={opt}>
                {opt === 'All' ? 'All Actions' : formatLabel(opt)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {loading ? (
        <LoadingSpinner />
      ) : logs.length === 0 ? (
        <EmptyState
          title="No audit logs"
          subtitle={actionFilter !== 'All' ? 'No logs match the selected filter' : 'System activity will appear here'}
        />
      ) : isMobile ? (
        <Box>
          {logs.map((log, i) => renderMobileCard(log, i))}
          <TablePagination
            component="div"
            count={meta.total}
            page={meta.page - 1}
            onPageChange={handlePageChange}
            rowsPerPage={meta.limit}
            onRowsPerPageChange={handleRowsPerPageChange}
            rowsPerPageOptions={[10, 15, 25, 50]}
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
                  <TableCell sx={headerCellSx}>User</TableCell>
                  <TableCell sx={headerCellSx}>Action</TableCell>
                  <TableCell sx={headerCellSx}>Entity Type</TableCell>
                  <TableCell sx={headerCellSx}>Entity ID</TableCell>
                  <TableCell sx={headerCellSx}>Timestamp</TableCell>
                  <TableCell sx={headerCellSx}>IP Address</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {logs.map((log, index) => (
                  <TableRow
                    key={log.id}
                    sx={{
                      animation: `fadeInUp 0.4s cubic-bezier(0.4,0,0.2,1) both`,
                      animationDelay: `${(index + 1) * 40}ms`,
                      '&:hover': { bgcolor: 'rgba(116, 192, 252, 0.04)' },
                      transition: 'background 0.2s',
                    }}
                  >
                    <TableCell sx={bodyCellSx}>
                      <Typography fontWeight={600} color="white" fontSize="0.875rem">
                        {log.user?.fullName || '—'}
                      </Typography>
                    </TableCell>
                    <TableCell sx={bodyCellSx}>
                      <ActionChip action={log.action} />
                    </TableCell>
                    <TableCell sx={bodyCellSx}>
                      <Chip
                        label={log.entityType}
                        size="small"
                        variant="outlined"
                        sx={{
                          borderColor: 'rgba(116, 192, 252, 0.2)',
                          color: '#A7B4C2',
                          fontSize: '0.75rem',
                          height: 24,
                        }}
                      />
                    </TableCell>
                    <TableCell sx={bodyCellSx}>
                      <Typography
                        color="text.disabled"
                        fontSize="0.8rem"
                        fontFamily="'JetBrains Mono', monospace"
                      >
                        {log.entityId ? `${log.entityId.slice(0, 8)}…` : '—'}
                      </Typography>
                    </TableCell>
                    <TableCell sx={bodyCellSx}>
                      <Typography color="text.secondary" fontSize="0.82rem">
                        {formatTimestamp(log.createdAt)}
                      </Typography>
                    </TableCell>
                    <TableCell sx={bodyCellSx}>
                      <Typography
                        color="text.disabled"
                        fontSize="0.8rem"
                        fontFamily="'JetBrains Mono', monospace"
                      >
                        {log.ipAddress || '—'}
                      </Typography>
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
            rowsPerPageOptions={[10, 15, 25, 50]}
            sx={{
              color: '#A7B4C2',
              '.MuiTablePagination-selectIcon': { color: '#6B7B8D' },
              mt: 1,
            }}
          />
        </Box>
      )}
    </Box>
  );
};

export default AuditLogsPage;
