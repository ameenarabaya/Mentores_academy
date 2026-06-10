import React, { useState } from 'react';
import {
  Box,
  Button,
  TextField,
  MenuItem,
  Checkbox,
  FormControlLabel,
  Typography,
  Card,
  CardContent,
  Grid,
  Divider,
  InputAdornment,
  IconButton,
  CircularProgress,
  useTheme,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Person as PersonIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  Home as HomeIcon,
  School as SchoolIcon,
  Hub as HubIcon,
  AccountBalance as AccountBalanceIcon,
} from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Student, Coach } from '../../types';
import { useAuth } from '../../context/AuthContext';

// ── Zod Validation Schema ───────────────────────────────────────────────────
const studentFormSchema = z.object({
  fullName: z.string().optional().default(''),
  phone: z.string().optional().default(''),
  email: z.string().optional().default(''),
  residence: z.string().optional().default(''),
  track: z.enum(['TRADING', 'AI', 'CYBERSECURITY']).optional().default('TRADING'),
  registrationDate: z.string().optional().default(''),
  paymentCompleted: z.boolean().optional().default(false),
  coachId: z.string().optional(),
  academyUsername: z.string().optional(),
  academyPassword: z.string().optional(),
  hubUsername: z.string().optional(),
  hubPassword: z.string().optional(),
  brokerUsername: z.string().optional(),
  brokerPassword: z.string().optional(),
});

type StudentFormData = z.infer<typeof studentFormSchema>;

interface StudentFormProps {
  initialData?: Student;
  onSubmit: (data: StudentFormData) => Promise<void>;
  loading: boolean;
  coaches?: Coach[];
}

const StudentForm: React.FC<StudentFormProps> = ({
  initialData,
  onSubmit,
  loading,
  coaches = [],
}) => {
  const { user } = useAuth();
  const theme = useTheme();
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  // Toggle visibility states for passwords
  const [showAcademyPass, setShowAcademyPass] = useState(false);
  const [showHubPass, setShowHubPass] = useState(false);
  const [showBrokerPass, setShowBrokerPass] = useState(false);

  // Set default values from initialData if present
  const defaultValues: StudentFormData = {
    fullName: initialData?.fullName || '',
    phone: initialData?.phone || '',
    email: initialData?.email || '',
    residence: initialData?.residence || '',
    track: initialData?.track || 'TRADING',
    registrationDate: initialData?.registrationDate
      ? new Date(initialData.registrationDate).toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0],
    paymentCompleted: initialData?.paymentCompleted || false,
    coachId: initialData?.coachId || '',
    academyUsername: initialData?.accounts?.academyUsername || '',
    academyPassword: '',
    hubUsername: initialData?.accounts?.hubUsername || '',
    hubPassword: '',
    brokerUsername: initialData?.accounts?.brokerUsername || '',
    brokerPassword: '',
  };

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<StudentFormData>({
    resolver: zodResolver(studentFormSchema),
    defaultValues,
  });

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate sx={{ maxWidth: 800, mx: 'auto', pb: 4 }}>
      <Grid container spacing={3}>
        {/* Section 1: Personal Info */}
        <Grid item xs={12}>
          <Card sx={{ backdropFilter: 'blur(12px)', border: '1px solid rgba(116,192,252,0.15)' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ color: '#fff', fontWeight: 600, mb: 2 }}>
                1. Personal Information
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="fullName"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label="Full Name"
                        error={!!errors.fullName}
                        helperText={errors.fullName?.message}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <PersonIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
                            </InputAdornment>
                          ),
                        }}
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="phone"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label="Phone Number"
                        error={!!errors.phone}
                        helperText={errors.phone?.message}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <PhoneIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
                            </InputAdornment>
                          ),
                        }}
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="email"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label="Email Address (Optional)"
                        error={!!errors.email}
                        helperText={errors.email?.message}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <EmailIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
                            </InputAdornment>
                          ),
                        }}
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="residence"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        fullWidth
                        label="Residence"
                        error={!!errors.residence}
                        helperText={errors.residence?.message}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <HomeIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
                            </InputAdornment>
                          ),
                        }}
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Section 2: Academic Info & Coach Assignment */}
        <Grid item xs={12}>
          <Card sx={{ backdropFilter: 'blur(12px)', border: '1px solid rgba(116,192,252,0.15)' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ color: '#fff', fontWeight: 600, mb: 2 }}>
                2. Academic Details & Setup
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="track"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        select
                        fullWidth
                        label="Learning Track"
                        error={!!errors.track}
                        helperText={errors.track?.message}
                      >
                        <MenuItem value="TRADING">Trading</MenuItem>
                        <MenuItem value="AI">AI (Artificial Intelligence)</MenuItem>
                        <MenuItem value="CYBERSECURITY">Cybersecurity</MenuItem>
                      </TextField>
                    )}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Controller
                    name="registrationDate"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        type="date"
                        fullWidth
                        label="Registration Date"
                        InputLabelProps={{ shrink: true }}
                        error={!!errors.registrationDate}
                        helperText={errors.registrationDate?.message}
                      />
                    )}
                  />
                </Grid>

                {isSuperAdmin && coaches.length > 0 && (
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name="coachId"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          select
                          fullWidth
                          label="Assigned Coach"
                          error={!!errors.coachId}
                          helperText={errors.coachId?.message}
                        >
                          <MenuItem value=""><em>None</em></MenuItem>
                          {coaches.map((coach) => (
                            <MenuItem key={coach.id} value={coach.id}>
                              {coach.fullName}
                            </MenuItem>
                          ))}
                        </TextField>
                      )}
                    />
                  </Grid>
                )}

                <Grid item xs={12} sm={6} sx={{ display: 'flex', alignItems: 'center' }}>
                  <Controller
                    name="paymentCompleted"
                    control={control}
                    render={({ field }) => (
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={field.value}
                            onChange={(e) => field.onChange(e.target.checked)}
                            color="success"
                          />
                        }
                        label="Payment Completed"
                        sx={{ ml: 0.5 }}
                      />
                    )}
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Section 3: External Accounts */}
        <Grid item xs={12}>
          <Card sx={{ backdropFilter: 'blur(12px)', border: '1px solid rgba(116,192,252,0.15)' }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ color: '#fff', fontWeight: 600, mb: 1 }}>
                3. External Accounts Credentials
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
                {initialData
                  ? 'Enter credentials for student platforms. Leave password fields empty to keep current passwords.'
                  : 'Enter initial credentials for platforms.'}
              </Typography>

              {/* Academy Card */}
              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <SchoolIcon sx={{ color: '#74C0FC' }} />
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#fff' }}>
                    Academy Platform
                  </Typography>
                </Box>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name="academyUsername"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          label="Username / Email"
                          placeholder="academy_user"
                        />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name="academyPassword"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          type={showAcademyPass ? 'text' : 'password'}
                          label="Password"
                          placeholder={initialData ? '•••••••• (unchanged)' : 'Enter password'}
                          InputProps={{
                            endAdornment: (
                              <InputAdornment position="end">
                                <IconButton
                                  onClick={() => setShowAcademyPass(!showAcademyPass)}
                                  edge="end"
                                  size="small"
                                >
                                  {showAcademyPass ? <VisibilityOff /> : <Visibility />}
                                </IconButton>
                              </InputAdornment>
                            ),
                          }}
                        />
                      )}
                    />
                  </Grid>
                </Grid>
              </Box>

              <Divider sx={{ my: 3, borderColor: 'rgba(116,192,252,0.1)' }} />

              {/* Mentors Hub Card */}
              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <HubIcon sx={{ color: '#74C0FC' }} />
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#fff' }}>
                    Mentors Hub
                  </Typography>
                </Box>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name="hubUsername"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          label="Username / Email"
                          placeholder="hub_user"
                        />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name="hubPassword"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          type={showHubPass ? 'text' : 'password'}
                          label="Password"
                          placeholder={initialData ? '•••••••• (unchanged)' : 'Enter password'}
                          InputProps={{
                            endAdornment: (
                              <InputAdornment position="end">
                                <IconButton
                                  onClick={() => setShowHubPass(!showHubPass)}
                                  edge="end"
                                  size="small"
                                >
                                  {showHubPass ? <VisibilityOff /> : <Visibility />}
                                </IconButton>
                              </InputAdornment>
                            ),
                          }}
                        />
                      )}
                    />
                  </Grid>
                </Grid>
              </Box>

              <Divider sx={{ my: 3, borderColor: 'rgba(116,192,252,0.1)' }} />

              {/* Broker Card */}
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <AccountBalanceIcon sx={{ color: '#74C0FC' }} />
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#fff' }}>
                    Trading Broker
                  </Typography>
                </Box>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name="brokerUsername"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          label="Username / Account ID"
                          placeholder="broker_12345"
                        />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name="brokerPassword"
                      control={control}
                      render={({ field }) => (
                        <TextField
                          {...field}
                          fullWidth
                          type={showBrokerPass ? 'text' : 'password'}
                          label="Password"
                          placeholder={initialData ? '•••••••• (unchanged)' : 'Enter password'}
                          InputProps={{
                            endAdornment: (
                              <InputAdornment position="end">
                                <IconButton
                                  onClick={() => setShowBrokerPass(!showBrokerPass)}
                                  edge="end"
                                  size="small"
                                >
                                  {showBrokerPass ? <VisibilityOff /> : <Visibility />}
                                </IconButton>
                              </InputAdornment>
                            ),
                          }}
                        />
                      )}
                    />
                  </Grid>
                </Grid>
              </Box>

            </CardContent>
          </Card>
        </Grid>

        {/* Submit Actions */}
        <Grid item xs={12}>
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            fullWidth
            sx={{
              py: 1.5,
              background: 'linear-gradient(135deg, #74C0FC, #339AF0)',
              color: '#0B141E',
              fontWeight: 700,
              fontSize: '1rem',
              boxShadow: '0 4px 20px rgba(116, 192, 252, 0.3)',
              '&:hover': {
                background: 'linear-gradient(135deg, #5BA8E0, #228BE6)',
              },
            }}
          >
            {loading ? (
              <CircularProgress size={24} sx={{ color: '#0B141E' }} />
            ) : initialData ? (
              'Save Changes'
            ) : (
              'Add Student'
            )}
          </Button>
        </Grid>
      </Grid>
    </Box>
  );
};

export default StudentForm;
