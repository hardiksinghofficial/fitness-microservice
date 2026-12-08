import {
  Alert,
  AppBar,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  CssBaseline,
  Grid,
  IconButton,
  Snackbar,
  Stack,
  ThemeProvider,
  Toolbar,
  Tooltip,
  Typography,
} from '@mui/material';
import { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { AuthContext } from 'react-oauth2-code-pkce';
import { useDispatch } from 'react-redux';
import { BrowserRouter as Router, Navigate, Route, Routes, useNavigate } from 'react-router';
import { setCredentials, logout as logoutAction } from './store/authSlice';
import { getActivities } from './services/api';
import { ACTIVITY_META, buildTheme } from './theme';
import ActivityForm from './components/ActivityForm';
import ActivityList from './components/ActivityList';
import ActivityDetail from './components/ActivityDetail';
import {
  ClockIcon,
  FlameIcon,
  LogoutIcon,
  MoonIcon,
  PulseIcon,
  ShieldIcon,
  SparklesIcon,
  SunIcon,
  TrophyIcon,
} from './components/Icons';

const getInitialThemeMode = () => {
  const saved = localStorage.getItem('themeMode');
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

const ActivitiesPage = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toastOpen, setToastOpen] = useState(false);

  const loadActivities = useCallback(async () => {
    try {
      const response = await getActivities();
      setActivities(response.data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const response = await getActivities();
        if (active) setActivities(response.data || []);
      } catch (error) {
        console.error(error);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const totalWorkouts = activities.length;
    const totalMinutes = activities.reduce((sum, a) => sum + (a.duration || 0), 0);
    const totalCalories = activities.reduce((sum, a) => sum + (a.caloriesBurned || 0), 0);
    const avgRate = totalMinutes > 0 ? (totalCalories / totalMinutes).toFixed(1) : '0.0';
    return { totalWorkouts, totalMinutes, totalCalories, avgRate };
  }, [activities]);

  const handleActivityAdded = () => {
    setToastOpen(true);
    loadActivities();
  };

  return (
    <Box>
      <Box sx={{ mb: 3.5 }}>
        <Typography variant="h4" gutterBottom>
          Your Fitness Dashboard
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Track workouts, monitor calorie burn, and unlock personalized Gemini AI insights.
        </Typography>
      </Box>

      <Grid container spacing={2} sx={{ mb: 3.5 }}>
        <Grid size={{ xs: 6, md: 3 }}>
          <Card>
            <CardContent sx={{ p: 2.25 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="caption" fontWeight={700} color="text.secondary">
                  WORKOUTS
                </Typography>
                <TrophyIcon size={18} color="#10B981" />
              </Stack>
              <Typography variant="h4" sx={{ mt: 1 }}>
                {stats.totalWorkouts}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 6, md: 3 }}>
          <Card>
            <CardContent sx={{ p: 2.25 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="caption" fontWeight={700} color="text.secondary">
                  ACTIVE TIME
                </Typography>
                <ClockIcon size={18} color="#0EA5E9" />
              </Stack>
              <Typography variant="h4" sx={{ mt: 1 }}>
                {stats.totalMinutes}
                <Typography component="span" variant="body2" color="text.secondary">
                  {' '}
                  m
                </Typography>
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 6, md: 3 }}>
          <Card>
            <CardContent sx={{ p: 2.25 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="caption" fontWeight={700} color="text.secondary">
                  CALORIES
                </Typography>
                <FlameIcon size={18} color="#F59E0B" />
              </Stack>
              <Typography variant="h4" sx={{ mt: 1 }}>
                {stats.totalCalories.toLocaleString()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 6, md: 3 }}>
          <Card>
            <CardContent sx={{ p: 2.25 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography variant="caption" fontWeight={700} color="text.secondary">
                  AVG INTENSITY
                </Typography>
                <SparklesIcon size={18} color="#818CF8" />
              </Stack>
              <Typography variant="h4" sx={{ mt: 1 }}>
                {stats.avgRate}
                <Typography component="span" variant="body2" color="text.secondary">
                  {' '}
                  kcal/m
                </Typography>
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {activities.length > 0 && (
        <Card sx={{ mb: 3.5 }}>
          <CardContent sx={{ py: 2, px: 2.5 }}>
            <Typography variant="caption" fontWeight={700} color="text.secondary" sx={{ mb: 1, display: 'block' }}>
              ACTIVITY MIX
            </Typography>
            <Box sx={{ display: 'flex', height: 10, borderRadius: 99, overflow: 'hidden', gap: 0.4 }}>
              {Object.entries(
                activities.reduce((acc, a) => {
                  acc[a.type] = (acc[a.type] || 0) + 1;
                  return acc;
                }, {})
              ).map(([type, count]) => {
                const meta = ACTIVITY_META[type] || ACTIVITY_META.OTHER;
                return (
                  <Tooltip key={type} title={`${meta.label}: ${count}`}>
                    <Box
                      sx={{
                        flex: count,
                        bgcolor: meta.color,
                        borderRadius: 99,
                      }}
                    />
                  </Tooltip>
                );
              })}
            </Box>
          </CardContent>
        </Card>
      )}

      <Grid container spacing={3} alignItems="flex-start">
        <Grid size={{ xs: 12, md: 4 }}>
          <ActivityForm onActivityAdded={handleActivityAdded} />
        </Grid>
        <Grid size={{ xs: 12, md: 8 }}>
          <ActivityList activities={activities} loading={loading} />
        </Grid>
      </Grid>

      <Snackbar
        open={toastOpen}
        autoHideDuration={4000}
        onClose={() => setToastOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setToastOpen(false)}
          severity="success"
          variant="filled"
          sx={{ borderRadius: 2.5 }}
        >
          Workout logged! AI Coach is generating insights.
        </Alert>
      </Snackbar>
    </Box>
  );
};

const Navbar = ({ tokenData, mode, onToggleTheme, onLogout }) => {
  const navigate = useNavigate();
  const displayName =
    tokenData?.given_name || tokenData?.preferred_username || tokenData?.email || 'Athlete';
  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <AppBar
      position="sticky"
      elevation={0}
      color="transparent"
      sx={{
        backdropFilter: 'blur(14px)',
        bgcolor: mode === 'dark' ? 'rgba(11, 15, 25, 0.78)' : 'rgba(244, 247, 251, 0.82)',
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ justifyContent: 'space-between', minHeight: 68 }}>
          <Stack
            direction="row"
            alignItems="center"
            spacing={1.25}
            onClick={() => navigate('/activities')}
            sx={{ cursor: 'pointer' }}
          >
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: 2.5,
                display: 'grid',
                placeItems: 'center',
                background: 'linear-gradient(135deg, #10B981, #4F46E5)',
                color: '#fff',
              }}
            >
              <PulseIcon size={20} />
            </Box>
            <Box>
              <Typography variant="h6" lineHeight={1.1}>
                PulseFit
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' } }}>
                AI Fitness Tracker
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" alignItems="center" spacing={1.25}>
            <Chip
              avatar={
                <Avatar sx={{ bgcolor: 'primary.main', color: '#fff', fontSize: 12, fontWeight: 700 }}>
                  {initials}
                </Avatar>
              }
              label={displayName}
              variant="outlined"
              sx={{ display: { xs: 'none', sm: 'inline-flex' }, fontWeight: 600 }}
            />

            <Tooltip title={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
              <IconButton
                onClick={onToggleTheme}
                aria-label="Toggle theme"
                sx={{
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 2.5,
                }}
              >
                {mode === 'dark' ? <SunIcon size={18} /> : <MoonIcon size={18} />}
              </IconButton>
            </Tooltip>

            <Button
              variant="outlined"
              color="inherit"
              size="small"
              startIcon={<LogoutIcon size={16} />}
              onClick={onLogout}
              sx={{ borderColor: 'divider' }}
            >
              Logout
            </Button>
          </Stack>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

function App() {
  const { token, tokenData, logIn, logOut } = useContext(AuthContext);
  const dispatch = useDispatch();
  const [mode, setMode] = useState(getInitialThemeMode);

  const theme = useMemo(() => buildTheme(mode), [mode]);

  const toggleTheme = () => {
    setMode((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      localStorage.setItem('themeMode', next);
      return next;
    });
  };

  useEffect(() => {
    if (token && tokenData) {
      dispatch(setCredentials({ token, user: tokenData }));
    }
  }, [token, tokenData, dispatch]);

  const handleLogout = () => {
    dispatch(logoutAction());
    logOut();
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        {!token ? (
          <Box
            sx={{
              minHeight: '100vh',
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              px: 2,
              background:
                mode === 'dark'
                  ? 'radial-gradient(circle at 18% 20%, rgba(16, 185, 129, 0.16), transparent 42%), radial-gradient(circle at 82% 80%, rgba(99, 102, 241, 0.18), transparent 45%), #0B0F19'
                  : 'radial-gradient(circle at 18% 20%, rgba(16, 185, 129, 0.14), transparent 42%), radial-gradient(circle at 82% 80%, rgba(79, 70, 229, 0.12), transparent 45%), #F4F7FB',
            }}
          >
            <Tooltip title={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
              <IconButton
                onClick={toggleTheme}
                aria-label="Toggle theme"
                sx={{
                  position: 'absolute',
                  top: 20,
                  right: 20,
                  border: '1px solid',
                  borderColor: 'divider',
                  bgcolor: 'background.paper',
                }}
              >
                {mode === 'dark' ? <SunIcon size={18} /> : <MoonIcon size={18} />}
              </IconButton>
            </Tooltip>

            <Card sx={{ maxWidth: 480, width: '100%' }}>
              <CardContent sx={{ p: { xs: 3, sm: 4.5 }, textAlign: 'center' }}>
                <Box
                  sx={{
                    width: 56,
                    height: 56,
                    mx: 'auto',
                    mb: 2.5,
                    borderRadius: 3.5,
                    display: 'grid',
                    placeItems: 'center',
                    background: 'linear-gradient(135deg, #10B981, #4F46E5)',
                    color: '#fff',
                    boxShadow: '0 12px 24px -8px rgba(16, 185, 129, 0.5)',
                  }}
                >
                  <PulseIcon size={28} />
                </Box>

                <Chip
                  label="AI-Powered Microservices"
                  size="small"
                  color="primary"
                  variant="outlined"
                  sx={{ mb: 1.5, fontWeight: 600 }}
                />

                <Typography variant="h4" gutterBottom>
                  PulseFit Tracker
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                  Log every workout, monitor your performance trends, and get tailored recovery &
                  training coaching powered by Gemini AI.
                </Typography>

                <Stack direction="row" spacing={1} justifyContent="center" sx={{ mb: 3.5, flexWrap: 'wrap', gap: 1 }}>
                  <Chip icon={<ShieldIcon size={14} />} label="PKCE Secured" size="small" />
                  <Chip icon={<SparklesIcon size={14} />} label="Gemini AI Coach" size="small" />
                  <Chip icon={<FlameIcon size={14} />} label="Live Metrics" size="small" />
                </Stack>

                <Button
                  fullWidth
                  variant="contained"
                  size="large"
                  onClick={() => logIn()}
                  sx={{
                    py: 1.4,
                    fontSize: '1rem',
                    fontWeight: 700,
                    background: 'linear-gradient(135deg, #10B981, #059669)',
                    boxShadow: '0 12px 24px -8px rgba(16, 185, 129, 0.55)',
                  }}
                >
                  Sign In to Continue
                </Button>
              </CardContent>
            </Card>
          </Box>
        ) : (
          <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Navbar
              tokenData={tokenData}
              mode={mode}
              onToggleTheme={toggleTheme}
              onLogout={handleLogout}
            />
            <Container maxWidth="lg" sx={{ py: { xs: 3, sm: 4 }, flexGrow: 1 }}>
              <Routes>
                <Route path="/activities" element={<ActivitiesPage />} />
                <Route path="/activities/:id" element={<ActivityDetail />} />
                <Route path="/" element={<Navigate to="/activities" replace />} />
              </Routes>
            </Container>
          </Box>
        )}
      </Router>
    </ThemeProvider>
  );
}

export default App;
