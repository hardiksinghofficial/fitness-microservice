import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Collapse,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { addActivity } from '../services/api';
import { ACTIVITY_META } from '../theme';
import { FlameIcon, PulseIcon } from './Icons';

const INITIAL_FORM = {
  type: 'RUNNING',
  duration: '',
  caloriesBurned: '',
  distanceKm: '',
  avgHeartRate: '',
};

const DURATION_PRESETS = [15, 30, 45, 60, 90];

const ActivityForm = ({ onActivityAdded }) => {
  const [activity, setActivity] = useState(INITIAL_FORM);
  const [showMetrics, setShowMetrics] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const durationNum = Number(activity.duration);
  const caloriesNum = Number(activity.caloriesBurned);
  const burnRate =
    durationNum > 0 && caloriesNum > 0 ? (caloriesNum / durationNum).toFixed(1) : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (durationNum <= 0 || caloriesNum <= 0) {
      setErrorMsg('Duration and calories burned must be greater than 0.');
      return;
    }

    setSubmitting(true);
    try {
      const userId = localStorage.getItem('userId');
      const additionalMetrics = {};
      if (activity.distanceKm !== '' && Number(activity.distanceKm) > 0) {
        additionalMetrics.distanceKm = Number(activity.distanceKm);
      }
      if (activity.avgHeartRate !== '' && Number(activity.avgHeartRate) > 0) {
        additionalMetrics.avgHeartRate = Number(activity.avgHeartRate);
      }

      await addActivity({
        type: activity.type,
        duration: durationNum,
        caloriesBurned: caloriesNum,
        additionalMetrics,
        userId,
      });

      setActivity(INITIAL_FORM);
      if (onActivityAdded) {
        onActivityAdded();
      }
    } catch (error) {
      console.error(error);
      setErrorMsg('Failed to save workout. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card sx={{ position: { md: 'sticky' }, top: { md: 88 } }}>
      <CardContent sx={{ p: 3 }}>
        <Stack direction="row" alignItems="center" spacing={1.25} sx={{ mb: 0.75 }}>
          <Box
            sx={{
              width: 36,
              height: 36,
              borderRadius: 2.5,
              display: 'grid',
              placeItems: 'center',
              bgcolor: 'primary.main',
              color: '#fff',
            }}
          >
            <PulseIcon size={18} />
          </Box>
          <Box>
            <Typography variant="h6" lineHeight={1.2}>
              Log Workout
            </Typography>
            <Typography variant="caption" color="text.secondary">
              AI Coach analyzes every session
            </Typography>
          </Box>
        </Stack>

        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2.5 }}>
          <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ mb: 1, display: 'block' }}>
            ACTIVITY TYPE
          </Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mb: 2.5 }}>
            {Object.entries(ACTIVITY_META).map(([key, meta]) => {
              const selected = activity.type === key;
              return (
                <Chip
                  key={key}
                  label={meta.label}
                  size="small"
                  clickable
                  onClick={() => setActivity({ ...activity, type: key })}
                  sx={{
                    fontWeight: 600,
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: selected ? meta.color : 'divider',
                    bgcolor: selected ? meta.bg : 'transparent',
                    color: selected ? meta.color : 'text.secondary',
                    transition: 'all 0.15s ease',
                    '&:hover': {
                      bgcolor: meta.bg,
                      borderColor: meta.color,
                    },
                  }}
                />
              );
            })}
          </Box>

          <Typography variant="caption" fontWeight={600} color="text.secondary" sx={{ mb: 0.75, display: 'block' }}>
            QUICK DURATION
          </Typography>
          <Stack direction="row" spacing={0.75} sx={{ mb: 1.5, flexWrap: 'wrap', gap: 0.75 }}>
            {DURATION_PRESETS.map((mins) => (
              <Chip
                key={mins}
                label={`${mins}m`}
                size="small"
                variant={Number(activity.duration) === mins ? 'filled' : 'outlined'}
                color={Number(activity.duration) === mins ? 'primary' : 'default'}
                onClick={() => setActivity({ ...activity, duration: String(mins) })}
                sx={{ borderRadius: 2, fontWeight: 600 }}
              />
            ))}
          </Stack>

          <TextField
            fullWidth
            required
            label="Duration (Minutes)"
            type="number"
            slotProps={{ htmlInput: { min: 1 } }}
            sx={{ mb: 2 }}
            value={activity.duration}
            onChange={(e) => setActivity({ ...activity, duration: e.target.value })}
          />

          <TextField
            fullWidth
            required
            label="Calories Burned (kcal)"
            type="number"
            slotProps={{ htmlInput: { min: 1 } }}
            sx={{ mb: 1.5 }}
            value={activity.caloriesBurned}
            onChange={(e) => setActivity({ ...activity, caloriesBurned: e.target.value })}
          />

          {burnRate && (
            <Box
              sx={{
                mb: 2,
                px: 1.5,
                py: 1,
                borderRadius: 2.5,
                bgcolor: 'action.hover',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Stack direction="row" alignItems="center" spacing={0.75}>
                <FlameIcon size={16} color="#F59E0B" />
                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                  Estimated Burn Rate
                </Typography>
              </Stack>
              <Typography variant="body2" fontWeight={700} color="warning.main">
                {burnRate} kcal/min
              </Typography>
            </Box>
          )}

          <Button
            type="button"
            size="small"
            variant="text"
            onClick={() => setShowMetrics((v) => !v)}
            sx={{ mb: 1, px: 0, color: 'text.secondary' }}
          >
            {showMetrics ? '− Hide optional metrics' : '+ Add distance / heart rate (optional)'}
          </Button>

          <Collapse in={showMetrics}>
            <Stack spacing={1.5} sx={{ mb: 2, pt: 0.5 }}>
              <TextField
                fullWidth
                size="small"
                label="Distance (km)"
                type="number"
                slotProps={{ htmlInput: { min: 0, step: '0.1' } }}
                value={activity.distanceKm}
                onChange={(e) => setActivity({ ...activity, distanceKm: e.target.value })}
              />
              <TextField
                fullWidth
                size="small"
                label="Avg Heart Rate (bpm)"
                type="number"
                slotProps={{ htmlInput: { min: 30, max: 240 } }}
                value={activity.avgHeartRate}
                onChange={(e) => setActivity({ ...activity, avgHeartRate: e.target.value })}
              />
            </Stack>
          </Collapse>

          {errorMsg && (
            <Alert severity="error" sx={{ mb: 2, borderRadius: 2.5 }}>
              {errorMsg}
            </Alert>
          )}

          <Button
            type="submit"
            fullWidth
            size="large"
            variant="contained"
            disabled={submitting}
            sx={{
              py: 1.3,
              fontWeight: 700,
              boxShadow: '0 8px 20px -6px rgba(16, 185, 129, 0.5)',
            }}
          >
            {submitting ? (
              <Stack direction="row" alignItems="center" spacing={1}>
                <CircularProgress size={18} color="inherit" />
                <span>Logging Workout...</span>
              </Stack>
            ) : (
              'Add Activity'
            )}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default ActivityForm;
