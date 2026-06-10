import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  TextField,
  MenuItem,
  Skeleton,
  Card,
  CardContent,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  InputAdornment,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import Grid from '@mui/material/Grid2';
import {
  People as PeopleIcon,
  TrendingUp as TrendingUpIcon,
  ShowChart as ShowChartIcon,
  Psychology as PsychologyIcon,
  Security as SecurityIcon,
  Search as SearchIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import dashboardService from '../services/dashboard.service';
import studentService from '../services/student.service';
import StatsCard from '../components/dashboard/StatsCard';
import TrackChart from '../components/dashboard/TrackChart';
import StatusBadge from '../components/common/StatusBadge';
import type { DashboardStats, ChartData, Student } from '../types';

const TRACK_OPTIONS = ['ALL', 'TRADING', 'AI', 'CYBERSECURITY'] as const;

const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingChart, setLoadingChart] = useState(true);

  // Live search state
  const [search, setSearch] = useState('');
  const [trackFilter, setTrackFilter] = useState<string>('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [searchResults, setSearchResults] = useState<Student[]>([]);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoadingStats(true);
        setLoadingChart(true);

        const [statsRes, chartRes] = await Promise.all([
          dashboardService.getStats(),
          dashboardService.getChartData(),
        ]);

        if (statsRes) setStats(statsRes);
        if (chartRes) setChartData(chartRes);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoadingStats(false);
        setLoadingChart(false);
      }
    };

    fetchDashboard();
  }, []);

  const fetchSearchResults = useCallback(async () => {
    const hasFilters = search.trim() || trackFilter !== 'ALL' || dateFrom || dateTo;
    if (!hasFilters) {
      setSearchResults([]);
      setHasSearched(false);
      return;
    }

    try {
      setLoadingSearch(true);
      setHasSearched(true);
      const params: Record<string, string> = { limit: '10' };
      if (search.trim()) params.search = search.trim();
      if (trackFilter !== 'ALL') params.track = trackFilter;
      if (dateFrom) params.dateFrom = dateFrom;
      if (dateTo) params.dateTo = dateTo;

      const res = await studentService.getAll(params);
      setSearchResults(res.data || []);
    } catch (err) {
      console.error('Search failed:', err);
      setSearchResults([]);
    } finally {
      setLoadingSearch(false);
    }
  }, [search, trackFilter, dateFrom, dateTo]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(fetchSearchResults, 300);
    return () => clearTimeout(timer);
  }, [fetchSearchResults]);

  const roleSubtitle =
    user?.role === 'SUPER_ADMIN'
      ? 'Here\'s an overview of your academy'
      : 'Here\'s your coaching dashboard';

  return (
    <Box sx={{ pb: 4 }}>
      {/* Welcome Section */}
      <Box className="animate-fade-in-up" sx={{ mb: 4 }}>
        <Typography
          variant={isMobile ? 'h5' : 'h4'}
          sx={{ fontWeight: 700, color: 'text.primary', mb: 0.5 }}
        >
          Welcome, {user?.fullName} 👋
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary' }}>
          {roleSubtitle}
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {loadingStats ? (
          Array.from({ length: 5 }).map((_, i) => (
            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }} key={i}>
              <Card>
                <CardContent sx={{ p: 3 }}>
                  <Skeleton variant="text" width="60%" height={48} />
                  <Skeleton variant="text" width="80%" height={20} sx={{ mt: 1 }} />
                </CardContent>
              </Card>
            </Grid>
          ))
        ) : stats ? (
          <>
            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
              <StatsCard
                title="Total Students"
                value={stats.totalStudents}
                icon={<PeopleIcon />}
                color="#74C0FC"
                delay={0}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
              <StatsCard
                title="New This Month"
                value={stats.newThisMonth}
                icon={<TrendingUpIcon />}
                color="#51CF66"
                delay={100}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
              <StatsCard
                title="Trading"
                value={stats.tradingCount}
                icon={<ShowChartIcon />}
                color="#51CF66"
                delay={200}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
              <StatsCard
                title="AI"
                value={stats.aiCount}
                icon={<PsychologyIcon />}
                color="#74C0FC"
                delay={300}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
              <StatsCard
                title="Cybersecurity"
                value={stats.cybersecurityCount}
                icon={<SecurityIcon />}
                color="#FFC078"
                delay={400}
              />
            </Grid>
          </>
        ) : null}
      </Grid>

      {/* Chart Section */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, md: 8 }}>
          {loadingChart ? (
            <Card>
              <CardContent sx={{ p: 3 }}>
                <Skeleton variant="text" width="40%" height={32} sx={{ mb: 2 }} />
                <Skeleton variant="circular" width={240} height={240} sx={{ mx: 'auto' }} />
              </CardContent>
            </Card>
          ) : (
            <TrackChart data={chartData} />
          )}
        </Grid>

        {/* Quick Info Panel */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card
            className="animate-fade-in-up"
            sx={{ animationDelay: '600ms', height: '100%' }}
          >
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                Quick Summary
              </Typography>
              {stats && (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
                  {[
                    { label: 'Trading', value: stats.tradingCount, color: '#51CF66' },
                    { label: 'AI', value: stats.aiCount, color: '#74C0FC' },
                    { label: 'Cybersecurity', value: stats.cybersecurityCount, color: '#FFC078' },
                  ].map((item) => {
                    const pct = stats.totalStudents
                      ? Math.round((item.value / stats.totalStudents) * 100)
                      : 0;
                    return (
                      <Box key={item.label}>
                        <Box
                          sx={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            mb: 1,
                          }}
                        >
                          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                            {item.label}
                          </Typography>
                          <Typography variant="body2" sx={{ color: item.color, fontWeight: 600 }}>
                            {item.value} ({pct}%)
                          </Typography>
                        </Box>
                        <Box
                          sx={{
                            height: 6,
                            borderRadius: 3,
                            bgcolor: 'rgba(116, 192, 252, 0.1)',
                            overflow: 'hidden',
                          }}
                        >
                          <Box
                            sx={{
                              height: '100%',
                              width: `${pct}%`,
                              bgcolor: item.color,
                              borderRadius: 3,
                              transition: 'width 1s ease-out',
                            }}
                          />
                        </Box>
                      </Box>
                    );
                  })}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Live Search Section */}
      <Card className="animate-fade-in-up" sx={{ animationDelay: '700ms' }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
            Quick Student Search
          </Typography>

          {/* Filters */}
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search students..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon sx={{ color: 'text.disabled' }} />
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField
                fullWidth
                size="small"
                select
                value={trackFilter}
                onChange={(e) => setTrackFilter(e.target.value)}
                label="Track"
              >
                {TRACK_OPTIONS.map((t) => (
                  <MenuItem key={t} value={t}>
                    {t === 'ALL' ? 'All Tracks' : t}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 6, sm: 6, md: 3 }}>
              <TextField
                fullWidth
                size="small"
                type="date"
                label="From"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Grid>
            <Grid size={{ xs: 6, sm: 6, md: 3 }}>
              <TextField
                fullWidth
                size="small"
                type="date"
                label="To"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                slotProps={{ inputLabel: { shrink: true } }}
              />
            </Grid>
          </Grid>

          {/* Results Table */}
          {loadingSearch ? (
            <Box>
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} variant="rectangular" height={48} sx={{ mb: 1, borderRadius: 1 }} />
              ))}
            </Box>
          ) : hasSearched && searchResults.length === 0 ? (
            <Box
              sx={{
                textAlign: 'center',
                py: 4,
                color: 'text.disabled',
              }}
            >
              <Typography variant="body1">No students found matching your criteria</Typography>
            </Box>
          ) : searchResults.length > 0 ? (
            <Box sx={{ overflowX: 'auto' }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600, color: 'text.secondary', borderColor: 'divider' }}>
                      Name
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, color: 'text.secondary', borderColor: 'divider' }}>
                      Phone
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, color: 'text.secondary', borderColor: 'divider' }}>
                      Track
                    </TableCell>
                    <TableCell sx={{ fontWeight: 600, color: 'text.secondary', borderColor: 'divider' }}>
                      Date
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {searchResults.map((student) => (
                    <TableRow
                      key={student.id}
                      sx={{
                        '&:hover': { bgcolor: 'rgba(116, 192, 252, 0.05)' },
                        '& td': { borderColor: 'divider' },
                      }}
                    >
                      <TableCell sx={{ color: 'text.primary', fontWeight: 500 }}>
                        {student.fullName}
                      </TableCell>
                      <TableCell sx={{ color: 'text.secondary' }}>{student.phone}</TableCell>
                      <TableCell>
                        <StatusBadge status={student.track} />
                      </TableCell>
                      <TableCell sx={{ color: 'text.secondary' }}>
                        {format(new Date(student.registrationDate), 'MMM dd, yyyy')}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          ) : (
            <Box sx={{ textAlign: 'center', py: 4, color: 'text.disabled' }}>
              <SearchIcon sx={{ fontSize: 48, mb: 1, opacity: 0.3 }} />
              <Typography variant="body1">
                Use the filters above to search for students
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default DashboardPage;
