import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Container,
  TextField,
  MenuItem,
  Stack,
  TablePagination,
  Grid,
  alpha,
} from '@mui/material';
import {
  Add as AddIcon,
  FileDownload as ExportIcon,
  SwapHoriz as TransferIcon,
  Search as SearchIcon,
} from '@mui/icons-material';
import toast from 'react-hot-toast';
import PageHeader from '../components/common/PageHeader';
import StudentTable from '../components/students/StudentTable';
import TransferDialog from '../components/students/TransferDialog';
import ConfirmDialog from '../components/common/ConfirmDialog';
import studentService from '../services/student.service';
import exportService from '../services/export.service';
import { useAuth } from '../context/AuthContext';
import type { Student, PaginationMeta } from '../types';

const StudentsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState<PaginationMeta>({ page: 1, limit: 10, total: 0, totalPages: 0 });

  // Filters
  const [search, setSearch] = useState('');
  const [trackFilter, setTrackFilter] = useState('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Selection state
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Dialog states
  const [archiveTarget, setArchiveTarget] = useState<Student | null>(null);
  const [archiving, setArchiving] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const [exporting, setExporting] = useState(false);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  // Fetch student records
  const fetchStudents = useCallback(async () => {
    try {
      setLoading(true);
      const res = await studentService.getAll({
        page: meta.page,
        limit: meta.limit,
        search: debouncedSearch || undefined,
        track: trackFilter !== 'ALL' ? trackFilter : undefined,
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
      });
      setStudents(res.data || []);
      setMeta(res.meta || { page: 1, limit: 10, total: 0, totalPages: 0 });
    } catch (err: any) {
      console.error(err);
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  }, [meta.page, meta.limit, debouncedSearch, trackFilter, dateFrom, dateTo]);

  useEffect(() => {
    fetchStudents();
  }, [meta.page, meta.limit, debouncedSearch, trackFilter, dateFrom, dateTo]);

  // Reset page to 1 when filters change
  useEffect(() => {
    setMeta((prev) => ({ ...prev, page: 1 }));
    setSelectedIds([]);
  }, [debouncedSearch, trackFilter, dateFrom, dateTo]);

  const handlePageChange = (_event: unknown, newPage: number) => {
    setMeta((prev) => ({ ...prev, page: newPage + 1 })); // MUI TablePagination is 0-indexed, API is 1-indexed
  };

  const handleRowsPerPageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setMeta((prev) => ({ ...prev, limit: parseInt(event.target.value, 10), page: 1 }));
  };

  const handleArchiveConfirm = async () => {
    if (!archiveTarget) return;
    try {
      setArchiving(true);
      await studentService.archive(archiveTarget.id);
      toast.success('Student archived successfully');
      setArchiveTarget(null);
      setSelectedIds((prev) => prev.filter((id) => id !== archiveTarget.id));
      fetchStudents();
    } catch (err: any) {
      console.error(err);
      toast.error(err?.response?.data?.message || 'Failed to archive student');
    } finally {
      setArchiving(false);
    }
  };

  const handleExport = async () => {
    try {
      setExporting(true);
      await exportService.exportStudents();
      toast.success('Students exported successfully');
    } catch (err) {
      console.error(err);
      toast.error('Failed to export students');
    } finally {
      setExporting(false);
    }
  };

  const selectedStudents = students.filter((s) => selectedIds.includes(s.id));

  return (
    <Container maxWidth="lg" sx={{ py: 3 }} className="animate-fade-in-up">
      <PageHeader
        title="Students"
        subtitle="Manage and filter student profiles"
        action={
          <Stack direction="row" spacing={1.5}>
            {isSuperAdmin && selectedIds.length > 0 && (
              <Button
                variant="outlined"
                startIcon={<TransferIcon />}
                onClick={() => setTransferOpen(true)}
                sx={{
                  borderColor: '#74C0FC',
                  color: '#74C0FC',
                  '&:hover': {
                    borderColor: '#5BA8E0',
                    bgcolor: 'rgba(116, 192, 252, 0.08)',
                  },
                }}
              >
                Transfer ({selectedIds.length})
              </Button>
            )}

            {isSuperAdmin && (
              <Button
                variant="outlined"
                startIcon={<ExportIcon />}
                onClick={handleExport}
                disabled={exporting}
                sx={{
                  borderColor: 'rgba(116, 192, 252, 0.3)',
                  color: 'text.secondary',
                  '&:hover': {
                    borderColor: 'rgba(116, 192, 252, 0.6)',
                    bgcolor: 'rgba(116, 192, 252, 0.04)',
                  },
                }}
              >
                Export
              </Button>
            )}

            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate('/students/add')}
              sx={{
                background: 'linear-gradient(135deg, #74C0FC, #339AF0)',
                color: '#0B141E',
                fontWeight: 600,
                boxShadow: '0 4px 14px rgba(116, 192, 252, 0.3)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #5BA8E0, #228BE6)',
                },
              }}
            >
              Add Student
            </Button>
          </Stack>
        }
      />

      {/* Filter Row */}
      <Box
        sx={{
          mb: 3,
          p: 2.5,
          bgcolor: 'rgba(22, 37, 53, 0.7)',
          backdropFilter: 'blur(12px)',
          borderRadius: '16px',
          border: '1px solid rgba(116, 192, 252, 0.15)',
        }}
      >
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              size="small"
              label="Search Students"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Name or phone..."
              InputProps={{
                startAdornment: <SearchIcon sx={{ color: 'text.secondary', mr: 1, fontSize: 20 }} />,
              }}
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <TextField
              select
              fullWidth
              size="small"
              label="Learning Track"
              value={trackFilter}
              onChange={(e) => setTrackFilter(e.target.value)}
            >
              <MenuItem value="ALL">All Tracks</MenuItem>
              <MenuItem value="TRADING">Trading</MenuItem>
              <MenuItem value="AI">AI</MenuItem>
              <MenuItem value="CYBERSECURITY">Cybersecurity</MenuItem>
            </TextField>
          </Grid>
          <Grid item xs={6} sm={2.5}>
            <TextField
              type="date"
              fullWidth
              size="small"
              label="Registered From"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          <Grid item xs={6} sm={2.5}>
            <TextField
              type="date"
              fullWidth
              size="small"
              label="Registered To"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
        </Grid>
      </Box>

      {/* Student Table */}
      <Box
        sx={{
          bgcolor: 'rgba(22, 37, 53, 0.7)',
          backdropFilter: 'blur(12px)',
          borderRadius: '16px',
          border: '1px solid rgba(116, 192, 252, 0.15)',
          overflow: 'hidden',
          p: 2,
        }}
      >
        <StudentTable
          students={students}
          loading={loading}
          onView={(student) => navigate(`/students/${student.id}`)}
          onEdit={(student) => navigate(`/students/${student.id}/edit`)}
          onArchive={(student) => setArchiveTarget(student)}
          selectable={isSuperAdmin}
          selectedIds={selectedIds}
          onSelectionChange={setSelectedIds}
        />

        {!loading && students.length > 0 && (
          <TablePagination
            component="div"
            count={meta.total}
            page={meta.page - 1} // MUI TablePagination is 0-indexed, API is 1-indexed
            onPageChange={handlePageChange}
            rowsPerPage={meta.limit}
            onRowsPerPageChange={handleRowsPerPageChange}
            rowsPerPageOptions={[5, 10, 25, 50]}
            sx={{
              borderTop: '1px solid rgba(116, 192, 252, 0.15)',
              mt: 2,
              color: 'text.secondary',
            }}
          />
        )}
      </Box>

      {/* Archive Confirmation Dialog */}
      <ConfirmDialog
        open={!!archiveTarget}
        title="Archive Student"
        message={`Are you sure you want to archive ${archiveTarget?.fullName}? This student will be moved to the archive registry and can be restored by an administrator.`}
        confirmLabel="Archive"
        cancelLabel="Cancel"
        onConfirm={handleArchiveConfirm}
        onCancel={() => setArchiveTarget(null)}
        loading={archiving}
        variant="danger"
      />

      {/* Transfer Dialog (Admins Only) */}
      <TransferDialog
        open={transferOpen}
        onClose={() => setTransferOpen(false)}
        selectedStudents={selectedStudents}
        onTransferComplete={() => {
          setSelectedIds([]);
          fetchStudents();
        }}
      />
    </Container>
  );
};

export default StudentsPage;
