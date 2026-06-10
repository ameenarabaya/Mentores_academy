import { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  CircularProgress,
  IconButton,
  InputAdornment,
} from '@mui/material';
import {
  EmailRounded as EmailIcon,
  VisibilityRounded as VisibilityIcon,
  VisibilityOffRounded as VisibilityOffIcon,
  LockRounded as LockIcon,
} from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

type LoginFormData = z.infer<typeof loginSchema>;

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  // Redirect if already authenticated (must be in useEffect, not during render)
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  if (isAuthenticated) {
    return null;
  }

  const onSubmit = async (data: LoginFormData) => {
    try {
      await login(data.email, data.password);
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Login failed. Please try again.';
      toast.error(message);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: '#0B141E',
        position: 'relative',
        overflow: 'hidden',
        px: 2,
      }}
    >
      {/* Background glow effects */}
      <Box
        sx={{
          position: 'absolute',
          top: '30%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '600px',
          height: '600px',
          background: 'radial-gradient(circle, rgba(116, 192, 252, 0.08) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />
      <Box
        sx={{
          position: 'absolute',
          bottom: '-10%',
          right: '-5%',
          width: '400px',
          height: '400px',
          background: 'radial-gradient(circle, rgba(51, 154, 240, 0.05) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      {/* Login Card */}
      <Card
        sx={{
          maxWidth: 420,
          width: '100%',
          position: 'relative',
          zIndex: 1,
          animation: 'loginFadeIn 0.7s cubic-bezier(0.4, 0, 0.2, 1) both',
          '@keyframes loginFadeIn': {
            from: {
              opacity: 0,
              transform: 'translate3d(0, 30px, 0) scale(0.97)',
            },
            to: {
              opacity: 1,
              transform: 'translate3d(0, 0, 0) scale(1)',
            },
          },
        }}
      >
        <CardContent sx={{ p: { xs: 3.5, sm: 5 } }}>
          {/* Logo */}
          <Box sx={{ textAlign: 'center', mb: 5 }}>
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 56,
                height: 56,
                borderRadius: '16px',
                background: 'linear-gradient(135deg, #74C0FC 0%, #339AF0 100%)',
                boxShadow: '0 8px 32px rgba(116, 192, 252, 0.3)',
                mb: 3,
              }}
            >
              <Typography
                sx={{
                  color: '#0B141E',
                  fontWeight: 900,
                  fontSize: '1.5rem',
                  lineHeight: 1,
                }}
              >
                M
              </Typography>
            </Box>

            <Typography
              variant="h4"
              sx={{
                fontWeight: 800,
                color: '#FFFFFF',
                letterSpacing: '0.15em',
                mb: 0.5,
                fontSize: { xs: '1.3rem', sm: '1.5rem' },
              }}
            >
              MENTORS{' '}
              <Box
                component="span"
                sx={{ color: '#74C0FC' }}
              >
                ACADEMY
              </Box>
            </Typography>

            <Typography
              variant="body2"
              sx={{
                color: '#6B7B8D',
                letterSpacing: '0.08em',
                fontSize: '0.8rem',
                fontWeight: 500,
              }}
            >
              Student Management System
            </Typography>
          </Box>

          {/* Form */}
          <Box
            component="form"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}
          >
            <TextField
              {...register('email')}
              label="Email Address"
              type="email"
              autoComplete="email"
              fullWidth
              error={!!errors.email}
              helperText={errors.email?.message}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailIcon sx={{ color: '#6B7B8D', fontSize: 20 }} />
                    </InputAdornment>
                  ),
                },
              }}
            />

            <TextField
              {...register('password')}
              label="Password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              fullWidth
              error={!!errors.password}
              helperText={errors.password?.message}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockIcon sx={{ color: '#6B7B8D', fontSize: 20 }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword((prev) => !prev)}
                        edge="end"
                        size="small"
                        sx={{ color: '#6B7B8D' }}
                      >
                        {showPassword ? (
                          <VisibilityOffIcon fontSize="small" />
                        ) : (
                          <VisibilityIcon fontSize="small" />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />

            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={isSubmitting}
              sx={{
                mt: 1,
                py: 1.5,
                bgcolor: '#74C0FC',
                color: '#0B141E',
                fontWeight: 700,
                fontSize: '0.95rem',
                letterSpacing: '0.03em',
                borderRadius: '10px',
                position: 'relative',
                overflow: 'hidden',
                '&:hover': {
                  bgcolor: '#5BA8E0',
                  boxShadow: '0 8px 32px rgba(116, 192, 252, 0.4)',
                },
                '&.Mui-disabled': {
                  bgcolor: 'rgba(116, 192, 252, 0.4)',
                  color: 'rgba(11, 20, 30, 0.6)',
                },
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  top: '-50%',
                  left: '-50%',
                  width: '200%',
                  height: '200%',
                  background:
                    'linear-gradient(45deg, transparent 30%, rgba(255,255,255,0.08) 50%, transparent 70%)',
                  transition: 'transform 0.6s ease',
                  transform: 'translateX(-100%)',
                },
                '&:hover::after': {
                  transform: 'translateX(100%)',
                },
              }}
            >
              {isSubmitting ? (
                <CircularProgress size={24} sx={{ color: '#0B141E' }} />
              ) : (
                'Sign In'
              )}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default LoginPage;
