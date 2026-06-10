import React, { useState, useMemo } from 'react';
import {
  Box,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableSortLabel,
  IconButton,
  Checkbox,
  Skeleton,
  Card,
  CardContent,
  Typography,
  Chip,
  Tooltip,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import {
  Visibility as VisibilityIcon,
  Edit as EditIcon,
  Archive as ArchiveIcon,
  Inbox as InboxIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';
import type { Student } from '../../types';

interface StudentTableProps {
  students: Student[];
  loading: boolean;
  onView: (student: Student) => void;
  onEdit: (student: Student) => void;
  onArchive: (student: Student) => void;
  selectable?: boolean;
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
}

type SortField = 'fullName' | 'phone' | 'track' | 'registrationDate' | 'paymentCompleted' | 'coach';
type SortOrder = 'asc' | 'desc';

const StudentTable: React.FC<StudentTableProps> = ({
  students,
  loading,
  onView,
  onEdit,
  onArchive,
  selectable = false,
  selectedIds = [],
  onSelectionChange,
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [sortField, setSortField] = useState<SortField>('fullName');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const sortedStudents = useMemo(() => {
    const sorted = [...students].sort((a, b) => {
      let aVal: string | boolean;
      let bVal: string | boolean;

      switch (sortField) {
        case 'fullName':
          aVal = a.fullName.toLowerCase();
          bVal = b.fullName.toLowerCase();
          break;
        case 'phone':
          aVal = a.phone;
          bVal = b.phone;
          break;
        case 'track':
          aVal = a.track;
          bVal = b.track;
          break;
        case 'registrationDate':
          aVal = a.registrationDate;
          bVal = b.registrationDate;
          break;
        case 'paymentCompleted':
          aVal = a.paymentCompleted;
          bVal = b.paymentCompleted;
          break;
        case 'coach':
          aVal = a.coach?.fullName?.toLowerCase() || '';
          bVal = b.coach?.fullName?.toLowerCase() || '';
          break;
        default:
          return 0;
      }

      if (typeof aVal === 'boolean') {
        return sortOrder === 'asc'
          ? (aVal === bVal ? 0 : aVal ? 1 : -1)
          : (aVal === bVal ? 0 : aVal ? -1 : 1);
      }

      const cmp = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
      return sortOrder === 'asc' ? cmp : -cmp;
    });
    return sorted;
  }, [students, sortField, sortOrder]);

  const handleSelectAll = (checked: boolean) => {
    if (!onSelectionChange) return;
    onSelectionChange(checked ? students.map((s) => s.id) : []);
  };

  const handleSelectOne = (id: string, checked: boolean) => {
    if (!onSelectionChange) return;
    onSelectionChange(
      checked ? [...selectedIds, id] : selectedIds.filter((sid) => sid !== id)
    );
  };

  const allSelected = students.length > 0 && selectedIds.length === students.length;
  const someSelected = selectedIds.length > 0 && selectedIds.length < students.length;

  // Loading skeletons
  if (loading) {
    return (
      <Box>
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton
            key={i}
            variant="rectangular"
            height={56}
            sx={{ mb: 1, borderRadius: 1, bgcolor: 'rgba(116, 192, 252, 0.05)' }}
          />
        ))}
      </Box>
    );
  }

  // Empty state
  if (!students.length) {
    return (
      <EmptyState
        icon={<InboxIcon sx={{ fontSize: 64 }} />}
        title="No students found"
        subtitle="Try adjusting your search filters or add a new student"
      />
    );
  }

  // Mobile Card Layout
  if (isMobile) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {sortedStudents.map((student) => (
          <Card
            key={student.id}
            sx={{
              transition: 'transform 0.2s ease',
              '&:hover': { transform: 'translateY(-2px)' },
            }}
          >
            <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                {selectable && (
                  <Checkbox
                    size="small"
                    checked={selectedIds.includes(student.id)}
                    onChange={(e) => handleSelectOne(student.id, e.target.checked)}
                    sx={{ mt: -0.5, ml: -0.5, color: 'text.disabled' }}
                  />
                )}
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 0.5 }}>
                    {student.fullName}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary', mb: 1 }}>
                    {student.phone}
                  </Typography>

                  <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 1.5 }}>
                    <StatusBadge status={student.track} />
                    <StatusBadge
                      status={student.paymentCompleted ? 'ACTIVE' : 'DISABLED'}
                      label={student.paymentCompleted ? 'Paid' : 'Unpaid'}
                    />
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                      <Typography variant="caption" sx={{ color: 'text.disabled', display: 'block' }}>
                        {format(new Date(student.registrationDate), 'MMM dd, yyyy')}
                      </Typography>
                      {student.coach?.fullName && (
                        <Chip
                          label={student.coach.fullName}
                          size="small"
                          variant="outlined"
                          sx={{
                            mt: 0.5,
                            fontSize: '0.7rem',
                            height: 22,
                            borderColor: 'rgba(116, 192, 252, 0.2)',
                            color: 'text.secondary',
                          }}
                        />
                      )}
                    </Box>
                    <Box sx={{ display: 'flex', gap: 0.5 }}>
                      <IconButton size="small" onClick={() => onView(student)} sx={{ color: '#74C0FC' }}>
                        <VisibilityIcon fontSize="small" />
                      </IconButton>
                      <IconButton size="small" onClick={() => onEdit(student)} sx={{ color: '#FFC078' }}>
                        <EditIcon fontSize="small" />
                      </IconButton>
                      <IconButton size="small" onClick={() => onArchive(student)} sx={{ color: '#FF6B6B' }}>
                        <ArchiveIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </Box>
                </Box>
              </Box>
            </CardContent>
          </Card>
        ))}
      </Box>
    );
  }

  // Desktop Table Layout
  return (
    <Box sx={{ overflowX: 'auto' }}>
      <Table>
        <TableHead>
          <TableRow>
            {selectable && (
              <TableCell padding="checkbox" sx={{ borderColor: 'divider' }}>
                <Checkbox
                  size="small"
                  checked={allSelected}
                  indeterminate={someSelected}
                  onChange={(e) => handleSelectAll(e.target.checked)}
                  sx={{ color: 'text.disabled' }}
                />
              </TableCell>
            )}
            <TableCell sx={{ fontWeight: 600, color: 'text.secondary', borderColor: 'divider' }}>
              <TableSortLabel
                active={sortField === 'fullName'}
                direction={sortField === 'fullName' ? sortOrder : 'asc'}
                onClick={() => handleSort('fullName')}
              >
                Full Name
              </TableSortLabel>
            </TableCell>
            <TableCell sx={{ fontWeight: 600, color: 'text.secondary', borderColor: 'divider' }}>
              <TableSortLabel
                active={sortField === 'phone'}
                direction={sortField === 'phone' ? sortOrder : 'asc'}
                onClick={() => handleSort('phone')}
              >
                Phone
              </TableSortLabel>
            </TableCell>
            <TableCell sx={{ fontWeight: 600, color: 'text.secondary', borderColor: 'divider' }}>
              <TableSortLabel
                active={sortField === 'track'}
                direction={sortField === 'track' ? sortOrder : 'asc'}
                onClick={() => handleSort('track')}
              >
                Track
              </TableSortLabel>
            </TableCell>
            <TableCell sx={{ fontWeight: 600, color: 'text.secondary', borderColor: 'divider' }}>
              <TableSortLabel
                active={sortField === 'registrationDate'}
                direction={sortField === 'registrationDate' ? sortOrder : 'asc'}
                onClick={() => handleSort('registrationDate')}
              >
                Registration Date
              </TableSortLabel>
            </TableCell>
            <TableCell sx={{ fontWeight: 600, color: 'text.secondary', borderColor: 'divider' }}>
              <TableSortLabel
                active={sortField === 'paymentCompleted'}
                direction={sortField === 'paymentCompleted' ? sortOrder : 'asc'}
                onClick={() => handleSort('paymentCompleted')}
              >
                Payment
              </TableSortLabel>
            </TableCell>
            <TableCell sx={{ fontWeight: 600, color: 'text.secondary', borderColor: 'divider' }}>
              <TableSortLabel
                active={sortField === 'coach'}
                direction={sortField === 'coach' ? sortOrder : 'asc'}
                onClick={() => handleSort('coach')}
              >
                Coach
              </TableSortLabel>
            </TableCell>
            <TableCell sx={{ fontWeight: 600, color: 'text.secondary', borderColor: 'divider' }}>
              Actions
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {sortedStudents.map((student) => (
            <TableRow
              key={student.id}
              sx={{
                transition: 'background-color 0.2s ease',
                '&:hover': { bgcolor: 'rgba(116, 192, 252, 0.05)' },
                '& td': { borderColor: 'divider' },
                ...(selectedIds.includes(student.id) && {
                  bgcolor: 'rgba(116, 192, 252, 0.08)',
                }),
              }}
            >
              {selectable && (
                <TableCell padding="checkbox">
                  <Checkbox
                    size="small"
                    checked={selectedIds.includes(student.id)}
                    onChange={(e) => handleSelectOne(student.id, e.target.checked)}
                    sx={{ color: 'text.disabled' }}
                  />
                </TableCell>
              )}
              <TableCell sx={{ color: 'text.primary', fontWeight: 500 }}>
                {student.fullName}
              </TableCell>
              <TableCell sx={{ color: 'text.secondary', fontFamily: '"Inter", monospace' }}>
                {student.phone}
              </TableCell>
              <TableCell>
                <StatusBadge status={student.track} />
              </TableCell>
              <TableCell sx={{ color: 'text.secondary' }}>
                {format(new Date(student.registrationDate), 'MMM dd, yyyy')}
              </TableCell>
              <TableCell>
                <StatusBadge
                  status={student.paymentCompleted ? 'ACTIVE' : 'DISABLED'}
                  label={student.paymentCompleted ? 'Paid' : 'Unpaid'}
                />
              </TableCell>
              <TableCell sx={{ color: 'text.secondary' }}>
                {student.coach?.fullName || '—'}
              </TableCell>
              <TableCell>
                <Box sx={{ display: 'flex', gap: 0.5 }}>
                  <Tooltip title="View Profile">
                    <IconButton size="small" onClick={() => onView(student)} sx={{ color: '#74C0FC' }}>
                      <VisibilityIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Edit">
                    <IconButton size="small" onClick={() => onEdit(student)} sx={{ color: '#FFC078' }}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                  <Tooltip title="Archive">
                    <IconButton size="small" onClick={() => onArchive(student)} sx={{ color: '#FF6B6B' }}>
                      <ArchiveIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </Box>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  );
};

export default StudentTable;
