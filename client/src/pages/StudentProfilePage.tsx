import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  IconButton,
  Button,
  Divider,
  Stack,
  Tooltip,
} from '@mui/material';
import {
  Edit as EditIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  ContentCopy as CopyIcon,
  Check as CheckIcon,
  Launch as LaunchIcon,
  School as SchoolIcon,
  Hub as HubIcon,
  AccountBalance as AccountBalanceIcon,
  Person as PersonIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  Home as HomeIcon,
  CalendarMonth as CalendarIcon,
  CreditCard as PaymentIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import PageHeader from '../components/common/PageHeader';
import StatusBadge from '../components/common/StatusBadge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import studentService from '../services/student.service';
import settingsService from '../services/settings.service';
import type { Student, SystemSettings } from '../types';

const StudentProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [student, setStudent] = useState<Student | null>(null);
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [loading, setLoading] = useState(true);

  // Per-field visibility toggles
  const [showAcademyPass, setShowAcademyPass] = useState(false);
  const [showHubPass, setShowHubPass] = useState(false);
  const [showBrokerPass, setShowBrokerPass] = useState(false);

  // Copied states for feedback (changes icon to green Check)
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    const fetchProfileData = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const [studentData, settingsData] = await Promise.all([
          studentService.getById(id),
          settingsService.get().catch((err) => {
            console.error('Failed to load system settings:', err);
            return null;
          }),
        ]);
        setStudent(studentData);
        if (settingsData) setSettings(settingsData);
      } catch (err: any) {
        console.error(err);
        toast.error(err?.response?.data?.message || 'Failed to load student profile');
        navigate('/students');
      } finally {
        setLoading(false);
      }
    };

    fetchProfileData();
  }, [id, navigate]);

  const handleCopy = (text: string | undefined, fieldKey: string) => {
    if (!text) {
      toast.error('No credential value to copy');
      return;
    }
    navigator.clipboard.writeText(text);
    setCopiedField(fieldKey);
    toast.success('Copied successfully');
    setTimeout(() => {
      setCopiedField(null);
    }, 2000);
  };

  const handleQuickLaunch = (url: string | undefined, platformName: string) => {
    if (!url) {
      toast.error(`Configure the ${platformName} URL in system settings first`);
      return;
    }
    // Check if the URL has a protocol
    const targetUrl = url.startsWith('http://') || url.startsWith('https://') ? url : `https://${url}`;
    window.open(targetUrl, '_blank');
  };

  if (loading) {
    return <LoadingSpinner fullPage />;
  }

  if (!student) {
    return (
      <Container maxWidth="lg" sx={{ py: 3 }}>
        <Typography variant="h6" color="error">
          Student profile not found.
        </Typography>
      </Container>
    );
  }

  const accounts = student.accounts;

  return (
    <Container maxWidth="lg" sx={{ py: 3 }} className="animate-fade-in-up">
      <PageHeader
        title={student.fullName}
        subtitle={`Student Profile — ID: ${student.id}`}
        backButton
        action={
          <Button
            variant="contained"
            startIcon={<EditIcon />}
            onClick={() => navigate(`/students/${student.id}/edit`)}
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
            Edit Profile
          </Button>
        }
      />

      <Grid container spacing={3} sx={{ mt: 1 }}>
        {/* Left Column: Personal and Academic Info */}
        <Grid item xs={12} md={5}>
          <Stack spacing={3}>
            {/* Personal Info Card */}
            <Card sx={{ backdropFilter: 'blur(12px)', border: '1px solid rgba(116,192,252,0.15)' }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ color: '#fff', fontWeight: 600, mb: 2.5 }}>
                  Personal Information
                </Typography>
                <Stack spacing={2}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <PersonIcon sx={{ color: '#74C0FC', opacity: 0.8 }} />
                    <Box>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                        Full Name
                      </Typography>
                      <Typography variant="body1" sx={{ color: '#fff', fontWeight: 500 }}>
                        {student.fullName}
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <PhoneIcon sx={{ color: '#74C0FC', opacity: 0.8 }} />
                    <Box>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                        Phone Number
                      </Typography>
                      <Typography variant="body1" sx={{ color: '#fff', fontWeight: 500 }}>
                        {student.phone}
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <EmailIcon sx={{ color: '#74C0FC', opacity: 0.8 }} />
                    <Box>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                        Email Address
                      </Typography>
                      <Typography variant="body1" sx={{ color: '#fff', fontWeight: 500 }}>
                        {student.email || '—'}
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <HomeIcon sx={{ color: '#74C0FC', opacity: 0.8 }} />
                    <Box>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                        Residence
                      </Typography>
                      <Typography variant="body1" sx={{ color: '#fff', fontWeight: 500 }}>
                        {student.residence}
                      </Typography>
                    </Box>
                  </Box>
                </Stack>
              </CardContent>
            </Card>

            {/* Academic Info Card */}
            <Card sx={{ backdropFilter: 'blur(12px)', border: '1px solid rgba(116,192,252,0.15)' }}>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ color: '#fff', fontWeight: 600, mb: 2.5 }}>
                  Academy & Enrollment
                </Typography>
                <Stack spacing={2}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <SchoolIcon sx={{ color: '#74C0FC', opacity: 0.8 }} />
                    <Box>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 0.5 }}>
                        Track
                      </Typography>
                      <StatusBadge status={student.track} />
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <CalendarIcon sx={{ color: '#74C0FC', opacity: 0.8 }} />
                    <Box>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                        Registration Date
                      </Typography>
                      <Typography variant="body1" sx={{ color: '#fff', fontWeight: 500 }}>
                        {format(new Date(student.registrationDate), 'MMMM dd, yyyy')}
                      </Typography>
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <PaymentIcon sx={{ color: '#74C0FC', opacity: 0.8 }} />
                    <Box>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 0.5 }}>
                        Payment Status
                      </Typography>
                      <StatusBadge
                        status={student.paymentCompleted ? 'ACTIVE' : 'DISABLED'}
                        label={student.paymentCompleted ? 'Paid' : 'Unpaid'}
                      />
                    </Box>
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <PersonIcon sx={{ color: '#74C0FC', opacity: 0.8 }} />
                    <Box>
                      <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                        Assigned Coach
                      </Typography>
                      <Typography variant="body1" sx={{ color: '#fff', fontWeight: 500 }}>
                        {student.coach?.fullName || 'Unassigned'}
                      </Typography>
                    </Box>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </Grid>

        {/* Right Column: Platform Accounts (Credentials Manager) */}
        <Grid item xs={12} md={7}>
          <Card sx={{ height: '100%', backdropFilter: 'blur(12px)', border: '1px solid rgba(116,192,252,0.15)' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ color: '#fff', fontWeight: 600, mb: 1 }}>
                External Accounts Setup
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 4 }}>
                Access credentials for students platforms and launch their configuration panels.
              </Typography>

              <Stack spacing={3.5}>
                {/* 1. Academy Platform */}
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Box
                        sx={{
                          p: 1,
                          borderRadius: '8px',
                          background: 'rgba(116, 192, 252, 0.1)',
                          display: 'flex',
                        }}
                      >
                        <SchoolIcon sx={{ color: '#74C0FC' }} />
                      </Box>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#fff' }}>
                        Academy Website
                      </Typography>
                    </Box>
                    <Button
                      size="small"
                      variant="outlined"
                      endIcon={<LaunchIcon sx={{ fontSize: 14 }} />}
                      onClick={() => handleQuickLaunch(settings?.academyUrl, 'Academy')}
                      sx={{
                        borderColor: 'rgba(116,192,252,0.3)',
                        color: '#74C0FC',
                        '&:hover': {
                          borderColor: '#74C0FC',
                          bgcolor: 'rgba(116,192,252,0.08)',
                        },
                      }}
                    >
                      Quick Launch
                    </Button>
                  </Box>
                  <Stack spacing={1.5} sx={{ pl: 6 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', bgcolor: '#0F1D2B', p: 1.5, borderRadius: '8px' }}>
                      <Box>
                        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                          Username / Email
                        </Typography>
                        <Typography variant="body2" sx={{ color: '#fff', fontWeight: 500 }}>
                          {accounts?.academyUsername || 'Not set'}
                        </Typography>
                      </Box>
                      {accounts?.academyUsername && (
                        <IconButton size="small" onClick={() => handleCopy(accounts.academyUsername, 'acad_user')} sx={{ color: 'text.secondary' }}>
                          {copiedField === 'acad_user' ? <CheckIcon sx={{ color: '#51CF66' }} /> : <CopyIcon fontSize="small" />}
                        </IconButton>
                      )}
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', bgcolor: '#0F1D2B', p: 1.5, borderRadius: '8px' }}>
                      <Box>
                        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                          Password
                        </Typography>
                        <Typography variant="body2" sx={{ color: '#fff', fontFamily: showAcademyPass ? 'inherit' : 'monospace', letterSpacing: showAcademyPass ? 'normal' : '0.2em', fontWeight: 500 }}>
                          {accounts?.academyPasswordEncrypted
                            ? showAcademyPass
                              ? accounts.academyPasswordEncrypted
                              : '••••••••'
                            : 'Not set'}
                        </Typography>
                      </Box>
                      {accounts?.academyPasswordEncrypted && (
                        <Stack direction="row" spacing={0.5}>
                          <IconButton size="small" onClick={() => setShowAcademyPass(!showAcademyPass)} sx={{ color: 'text.secondary' }}>
                            {showAcademyPass ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                          </IconButton>
                          <IconButton size="small" onClick={() => handleCopy(accounts.academyPasswordEncrypted, 'acad_pass')} sx={{ color: 'text.secondary' }}>
                            {copiedField === 'acad_pass' ? <CheckIcon sx={{ color: '#51CF66' }} /> : <CopyIcon fontSize="small" />}
                          </IconButton>
                        </Stack>
                      )}
                    </Box>
                  </Stack>
                </Box>

                <Divider sx={{ borderColor: 'rgba(116,192,252,0.1)' }} />

                {/* 2. Mentors Hub */}
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Box
                        sx={{
                          p: 1,
                          borderRadius: '8px',
                          background: 'rgba(116, 192, 252, 0.1)',
                          display: 'flex',
                        }}
                      >
                        <HubIcon sx={{ color: '#74C0FC' }} />
                      </Box>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#fff' }}>
                        Mentors Hub
                      </Typography>
                    </Box>
                    <Button
                      size="small"
                      variant="outlined"
                      endIcon={<LaunchIcon sx={{ fontSize: 14 }} />}
                      onClick={() => handleQuickLaunch(settings?.mentorsHubUrl, 'Mentors Hub')}
                      sx={{
                        borderColor: 'rgba(116,192,252,0.3)',
                        color: '#74C0FC',
                        '&:hover': {
                          borderColor: '#74C0FC',
                          bgcolor: 'rgba(116,192,252,0.08)',
                        },
                      }}
                    >
                      Quick Launch
                    </Button>
                  </Box>
                  <Stack spacing={1.5} sx={{ pl: 6 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', bgcolor: '#0F1D2B', p: 1.5, borderRadius: '8px' }}>
                      <Box>
                        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                          Username / Email
                        </Typography>
                        <Typography variant="body2" sx={{ color: '#fff', fontWeight: 500 }}>
                          {accounts?.hubUsername || 'Not set'}
                        </Typography>
                      </Box>
                      {accounts?.hubUsername && (
                        <IconButton size="small" onClick={() => handleCopy(accounts.hubUsername, 'hub_user')} sx={{ color: 'text.secondary' }}>
                          {copiedField === 'hub_user' ? <CheckIcon sx={{ color: '#51CF66' }} /> : <CopyIcon fontSize="small" />}
                        </IconButton>
                      )}
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', bgcolor: '#0F1D2B', p: 1.5, borderRadius: '8px' }}>
                      <Box>
                        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                          Password
                        </Typography>
                        <Typography variant="body2" sx={{ color: '#fff', fontFamily: showHubPass ? 'inherit' : 'monospace', letterSpacing: showHubPass ? 'normal' : '0.2em', fontWeight: 500 }}>
                          {accounts?.hubPasswordEncrypted
                            ? showHubPass
                              ? accounts.hubPasswordEncrypted
                              : '••••••••'
                            : 'Not set'}
                        </Typography>
                      </Box>
                      {accounts?.hubPasswordEncrypted && (
                        <Stack direction="row" spacing={0.5}>
                          <IconButton size="small" onClick={() => setShowHubPass(!showHubPass)} sx={{ color: 'text.secondary' }}>
                            {showHubPass ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                          </IconButton>
                          <IconButton size="small" onClick={() => handleCopy(accounts.hubPasswordEncrypted, 'hub_pass')} sx={{ color: 'text.secondary' }}>
                            {copiedField === 'hub_pass' ? <CheckIcon sx={{ color: '#51CF66' }} /> : <CopyIcon fontSize="small" />}
                          </IconButton>
                        </Stack>
                      )}
                    </Box>
                  </Stack>
                </Box>

                <Divider sx={{ borderColor: 'rgba(116,192,252,0.1)' }} />

                {/* 3. Trading Broker */}
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Box
                        sx={{
                          p: 1,
                          borderRadius: '8px',
                          background: 'rgba(116, 192, 252, 0.1)',
                          display: 'flex',
                        }}
                      >
                        <AccountBalanceIcon sx={{ color: '#74C0FC' }} />
                      </Box>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#fff' }}>
                        Trading Broker
                      </Typography>
                    </Box>
                    <Button
                      size="small"
                      variant="outlined"
                      endIcon={<LaunchIcon sx={{ fontSize: 14 }} />}
                      onClick={() => handleQuickLaunch(settings?.brokerUrl, 'Broker')}
                      sx={{
                        borderColor: 'rgba(116,192,252,0.3)',
                        color: '#74C0FC',
                        '&:hover': {
                          borderColor: '#74C0FC',
                          bgcolor: 'rgba(116,192,252,0.08)',
                        },
                      }}
                    >
                      Quick Launch
                    </Button>
                  </Box>
                  <Stack spacing={1.5} sx={{ pl: 6 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', bgcolor: '#0F1D2B', p: 1.5, borderRadius: '8px' }}>
                      <Box>
                        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                          Username / Account ID
                        </Typography>
                        <Typography variant="body2" sx={{ color: '#fff', fontWeight: 500 }}>
                          {accounts?.brokerUsername || 'Not set'}
                        </Typography>
                      </Box>
                      {accounts?.brokerUsername && (
                        <IconButton size="small" onClick={() => handleCopy(accounts.brokerUsername, 'broker_user')} sx={{ color: 'text.secondary' }}>
                          {copiedField === 'broker_user' ? <CheckIcon sx={{ color: '#51CF66' }} /> : <CopyIcon fontSize="small" />}
                        </IconButton>
                      )}
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', bgcolor: '#0F1D2B', p: 1.5, borderRadius: '8px' }}>
                      <Box>
                        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                          Password
                        </Typography>
                        <Typography variant="body2" sx={{ color: '#fff', fontFamily: showBrokerPass ? 'inherit' : 'monospace', letterSpacing: showBrokerPass ? 'normal' : '0.2em', fontWeight: 500 }}>
                          {accounts?.brokerPasswordEncrypted
                            ? showBrokerPass
                              ? accounts.brokerPasswordEncrypted
                              : '••••••••'
                            : 'Not set'}
                        </Typography>
                      </Box>
                      {accounts?.brokerPasswordEncrypted && (
                        <Stack direction="row" spacing={0.5}>
                          <IconButton size="small" onClick={() => setShowBrokerPass(!showBrokerPass)} sx={{ color: 'text.secondary' }}>
                            {showBrokerPass ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                          </IconButton>
                          <IconButton size="small" onClick={() => handleCopy(accounts.brokerPasswordEncrypted, 'broker_pass')} sx={{ color: 'text.secondary' }}>
                            {copiedField === 'broker_pass' ? <CheckIcon sx={{ color: '#51CF66' }} /> : <CopyIcon fontSize="small" />}
                          </IconButton>
                        </Stack>
                      )}
                    </Box>
                  </Stack>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Container>
  );
};

export default StudentProfilePage;
