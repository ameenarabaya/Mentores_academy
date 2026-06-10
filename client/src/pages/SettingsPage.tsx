import { useState, useEffect } from 'react';
import {
  Box,
  Button,
  TextField,
  Typography,
  Card,
  CardContent,
  Stack,
  InputAdornment,
  Alert,
  CircularProgress,
  alpha,
} from '@mui/material';
import {
  School as SchoolIcon,
  Hub as HubIcon,
  AccountBalance as AccountBalanceIcon,
  SaveOutlined as SaveIcon,
  InfoOutlined as InfoIcon,
} from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';
import type { SystemSettings } from '../types';
import settingsService from '../services/settings.service';
import PageHeader from '../components/common/PageHeader';
import LoadingSpinner from '../components/common/LoadingSpinner';

// ── Schema ───────────────────────────────────────────────────────────────────

const settingsSchema = z.object({
  academyUrl: z.string().url('Please enter a valid URL').or(z.literal('')),
  mentorsHubUrl: z.string().url('Please enter a valid URL').or(z.literal('')),
  brokerUrl: z.string().url('Please enter a valid URL').or(z.literal('')),
});

type SettingsForm = z.infer<typeof settingsSchema>;

// ── URL Field Config ─────────────────────────────────────────────────────────

const urlFields: {
  name: keyof SettingsForm;
  label: string;
  placeholder: string;
  icon: React.ReactNode;
  gradient: string;
}[] = [
  {
    name: 'academyUrl',
    label: 'Academy Website URL',
    placeholder: 'https://academy.example.com',
    icon: <SchoolIcon sx={{ fontSize: 20 }} />,
    gradient: 'linear-gradient(135deg, #74C0FC, #339AF0)',
  },
  {
    name: 'mentorsHubUrl',
    label: 'Mentors Hub URL',
    placeholder: 'https://hub.example.com',
    icon: <HubIcon sx={{ fontSize: 20 }} />,
    gradient: 'linear-gradient(135deg, #B18CFE, #845EF7)',
  },
  {
    name: 'brokerUrl',
    label: 'Broker Platform URL',
    placeholder: 'https://broker.example.com',
    icon: <AccountBalanceIcon sx={{ fontSize: 20 }} />,
    gradient: 'linear-gradient(135deg, #51CF66, #37B24D)',
  },
];

// ── Component ────────────────────────────────────────────────────────────────

const SettingsPage = () => {
  const [pageLoading, setPageLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { isDirty },
  } = useForm<SettingsForm>({
    resolver: zodResolver(settingsSchema),
    defaultValues: { academyUrl: '', mentorsHubUrl: '', brokerUrl: '' },
  });

  // ── Fetch Settings ─────────────────────────────────────────────────────────

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const data = await settingsService.get();
        reset({
          academyUrl: data.academyUrl || '',
          mentorsHubUrl: data.mentorsHubUrl || '',
          brokerUrl: data.brokerUrl || '',
        });
      } catch {
        toast.error('Failed to load settings');
      } finally {
        setPageLoading(false);
      }
    };
    fetchSettings();
  }, [reset]);

  // ── Submit ─────────────────────────────────────────────────────────────────

  const onSubmit = async (data: SettingsForm) => {
    try {
      setSaving(true);
      await settingsService.update(data);
      toast.success('Settings updated successfully');
      reset(data);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  // ── Render ─────────────────────────────────────────────────────────────────

  if (pageLoading) return <LoadingSpinner />;

  return (
    <Box className="animate-fade-in-up">
      <PageHeader title="System Settings" subtitle="Manage global URLs for Quick Launch" />

      <Card
        className="animate-fade-in-up delay-100"
        sx={{
          maxWidth: 680,
          mt: 2,
        }}
      >
        <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={4}>
              {urlFields.map((field, index) => (
                <Box
                  key={field.name}
                  sx={{
                    animation: `fadeInUp 0.5s cubic-bezier(0.4,0,0.2,1) both`,
                    animationDelay: `${(index + 1) * 100}ms`,
                  }}
                >
                  {/* Field Header */}
                  <Stack direction="row" alignItems="center" spacing={1.5} mb={1.5}>
                    <Box
                      sx={{
                        width: 36,
                        height: 36,
                        borderRadius: '10px',
                        background: field.gradient,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        boxShadow: `0 4px 12px ${alpha(field.gradient.includes('#74C0FC') ? '#74C0FC' : field.gradient.includes('#B18CFE') ? '#B18CFE' : '#51CF66', 0.3)}`,
                      }}
                    >
                      {field.icon}
                    </Box>
                    <Typography variant="subtitle2" fontWeight={700} color="white">
                      {field.label}
                    </Typography>
                  </Stack>

                  <Controller
                    name={field.name}
                    control={control}
                    render={({ field: f, fieldState }) => (
                      <TextField
                        {...f}
                        placeholder={field.placeholder}
                        fullWidth
                        error={!!fieldState.error}
                        helperText={fieldState.error?.message}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <Typography
                                variant="caption"
                                sx={{
                                  color: '#6B7B8D',
                                  fontFamily: "'JetBrains Mono', monospace",
                                  fontSize: '0.75rem',
                                  fontWeight: 500,
                                }}
                              >
                                URL
                              </Typography>
                            </InputAdornment>
                          ),
                        }}
                      />
                    )}
                  />
                </Box>
              ))}

              {/* Save Button */}
              <Box
                sx={{
                  pt: 1,
                  animation: `fadeInUp 0.5s cubic-bezier(0.4,0,0.2,1) both`,
                  animationDelay: '400ms',
                }}
              >
                <Button
                  type="submit"
                  variant="contained"
                  disabled={saving || !isDirty}
                  startIcon={saving ? <CircularProgress size={18} color="inherit" /> : <SaveIcon />}
                  sx={{
                    background: 'linear-gradient(135deg, #74C0FC 0%, #339AF0 100%)',
                    fontWeight: 700,
                    px: 4,
                    py: 1.25,
                    fontSize: '0.9rem',
                    '&.Mui-disabled': {
                      background: 'rgba(116, 192, 252, 0.15)',
                      color: 'rgba(116, 192, 252, 0.4)',
                    },
                  }}
                >
                  {saving ? 'Saving...' : 'Save Settings'}
                </Button>
              </Box>
            </Stack>
          </form>
        </CardContent>
      </Card>

      {/* Info Alert */}
      <Alert
        severity="info"
        icon={<InfoIcon sx={{ color: '#74C0FC' }} />}
        className="animate-fade-in-up delay-300"
        sx={{
          maxWidth: 680,
          mt: 3,
          bgcolor: alpha('#74C0FC', 0.06),
          border: '1px solid rgba(116, 192, 252, 0.12)',
          borderRadius: '12px',
          color: '#A7B4C2',
          '& .MuiAlert-message': { color: '#A7B4C2' },
        }}
      >
        These URLs are used by Quick Launch buttons in student profiles to provide
        one-click access to external platforms.
      </Alert>
    </Box>
  );
};

export default SettingsPage;
