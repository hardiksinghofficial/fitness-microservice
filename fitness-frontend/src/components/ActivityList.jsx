import {
  Box,
  Card,
  CardContent,
  Chip,
  FormControl,
  Grid,
  InputAdornment,
  MenuItem,
  Select,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { ACTIVITY_META } from '../theme';
import { ArrowRightIcon, ClockIcon, FlameIcon, SearchIcon, SparklesIcon } from './Icons';

const ActivityList = ({ activities = [], loading = false }) => {
  const navigate = useNavigate();
  const [filterType, setFilterType] = useState('ALL');
  const [sortBy, setSortBy] = useState('NEWEST');
  const [searchQuery, setSearchQuery] = useState('');

  const availableTypes = useMemo(() => {
    const types = Array.from(new Set(activities.map((a) => a.type).filter(Boolean)));
    return ['ALL', ...types];
  }, [activities]);

  const filteredActivities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = activities.filter((a) => {
      if (filterType !== 'ALL' && a.type !== filterType) return false;
      if (q) {
        const metaLabel = (ACTIVITY_META[a.type]?.label || a.type || '').toLowerCase();
        const matchesType = metaLabel.includes(q) || (a.type || '').toLowerCase().includes(q);
        const matchesMetric = JSON.stringify(a.additionalMetrics || {}).toLowerCase().includes(q);
        if (!matchesType && !matchesMetric) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'CALORIES') return (b.caloriesBurned || 0) - (a.caloriesBurned || 0);
      if (sortBy === 'DURATION') return (b.duration || 0) - (a.duration || 0);
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return sortBy === 'OLDEST' ? timeA - timeB : timeB - timeA;
    });
  }, [activities, filterType, sortBy, searchQuery]);

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        justifyContent="space-between"
        alignItems={{ xs: 'stretch', sm: 'center' }}
        sx={{ mb: 2 }}
      >
        <TextField
          size="small"
          placeholder="Search workouts..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon size={16} />
                </InputAdornment>
              ),
            },
          }}
          sx={{ minWidth: { sm: 220 } }}
        />

        <FormControl size="small" sx={{ minWidth: 165 }}>
          <Select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <MenuItem value="NEWEST">Newest First</MenuItem>
            <MenuItem value="OLDEST">Oldest First</MenuItem>
            <MenuItem value="CALORIES">Most Calories</MenuItem>
            <MenuItem value="DURATION">Longest Duration</MenuItem>
          </Select>
        </FormControl>
      </Stack>

      {availableTypes.length > 1 && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mb: 2.5 }}>
          {availableTypes.map((type) => {
            const active = filterType === type;
            const meta = ACTIVITY_META[type];
            return (
              <Chip
                key={type}
                label={type === 'ALL' ? `All (${activities.length})` : meta?.label || type}
                size="small"
                clickable
                onClick={() => setFilterType(type)}
                sx={{
                  fontWeight: 600,
                  borderRadius: 2,
                  border: '1px solid',
                  borderColor: active ? meta?.color || 'primary.main' : 'divider',
                  bgcolor: active ? meta?.bg || 'action.selected' : 'transparent',
                  color: active ? meta?.color || 'primary.main' : 'text.secondary',
                }}
              />
            );
          })}
        </Box>
      )}

      {loading ? (
        <Grid container spacing={2}>
          {[1, 2, 3, 4].map((n) => (
            <Grid key={n} size={{ xs: 12, sm: 6 }}>
              <Card>
                <CardContent>
                  <Skeleton variant="rounded" width={90} height={24} sx={{ mb: 1.5 }} />
                  <Skeleton variant="text" width="60%" height={30} />
                  <Skeleton variant="text" width="80%" />
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      ) : filteredActivities.length === 0 ? (
        <Card>
          <CardContent sx={{ py: 6, textAlign: 'center' }}>
            <Box
              sx={{
                width: 52,
                height: 52,
                mx: 'auto',
                mb: 1.5,
                borderRadius: '50%',
                bgcolor: 'action.hover',
                display: 'grid',
                placeItems: 'center',
                color: 'primary.main',
              }}
            >
              <SparklesIcon size={24} />
            </Box>
            <Typography variant="h6" gutterBottom>
              {activities.length === 0 ? 'No workouts logged yet' : 'No matching workouts'}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {activities.length === 0
                ? 'Log your first session on the left to unlock AI coaching insights.'
                : 'Try clearing your search or switching the activity filter.'}
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Grid container spacing={2}>
          {filteredActivities.map((activity) => {
            const meta = ACTIVITY_META[activity.type] || ACTIVITY_META.OTHER;
            const rate =
              activity.duration > 0
                ? (activity.caloriesBurned / activity.duration).toFixed(1)
                : null;
            const metrics = activity.additionalMetrics || {};

            return (
              <Grid key={activity.id} size={{ xs: 12, sm: 6 }}>
                <Card
                  onClick={() => navigate(`/activities/${activity.id}`)}
                  sx={{
                    height: '100%',
                    cursor: 'pointer',
                    position: 'relative',
                    overflow: 'hidden',
                    transition: 'transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      borderColor: meta.color,
                      boxShadow: `0 16px 32px -12px ${meta.bg}`,
                    },
                  }}
                >
                  <Box sx={{ height: 4, width: '100%', bgcolor: meta.color }} />
                  <CardContent sx={{ p: 2.5 }}>
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      alignItems="center"
                      sx={{ mb: 1.5 }}
                    >
                      <Chip
                        label={meta.label}
                        size="small"
                        sx={{
                          fontWeight: 700,
                          bgcolor: meta.bg,
                          color: meta.color,
                          borderRadius: 2,
                        }}
                      />
                      {activity.createdAt && (
                        <Typography variant="caption" color="text.secondary">
                          {new Date(activity.createdAt).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </Typography>
                      )}
                    </Stack>

                    <Stack direction="row" spacing={2.5} sx={{ mb: 2 }}>
                      <Box>
                        <Stack direction="row" alignItems="center" spacing={0.5} color="text.secondary">
                          <ClockIcon size={14} />
                          <Typography variant="caption">Duration</Typography>
                        </Stack>
                        <Typography variant="h6" fontWeight={800}>
                          {activity.duration}{' '}
                          <Typography component="span" variant="caption" color="text.secondary">
                            min
                          </Typography>
                        </Typography>
                      </Box>

                      <Box>
                        <Stack direction="row" alignItems="center" spacing={0.5} color="text.secondary">
                          <FlameIcon size={14} color="#F59E0B" />
                          <Typography variant="caption">Burned</Typography>
                        </Stack>
                        <Typography variant="h6" fontWeight={800}>
                          {activity.caloriesBurned}{' '}
                          <Typography component="span" variant="caption" color="text.secondary">
                            kcal
                          </Typography>
                        </Typography>
                      </Box>

                      {rate && (
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            Pace
                          </Typography>
                          <Typography variant="h6" fontWeight={800}>
                            {rate}
                            <Typography component="span" variant="caption" color="text.secondary">
                              /m
                            </Typography>
                          </Typography>
                        </Box>
                      )}
                    </Stack>

                    {(metrics.distanceKm || metrics.avgHeartRate) && (
                      <Stack direction="row" spacing={1} sx={{ mb: 1.5, flexWrap: 'wrap', gap: 0.75 }}>
                        {metrics.distanceKm && (
                          <Chip label={`${metrics.distanceKm} km`} size="small" variant="outlined" />
                        )}
                        {metrics.avgHeartRate && (
                          <Chip label={`${metrics.avgHeartRate} bpm`} size="small" variant="outlined" />
                        )}
                      </Stack>
                    )}

                    <Stack
                      direction="row"
                      alignItems="center"
                      justifyContent="space-between"
                      sx={{
                        pt: 1.5,
                        borderTop: '1px solid',
                        borderColor: 'divider',
                        color: 'primary.main',
                      }}
                    >
                      <Stack direction="row" alignItems="center" spacing={0.75}>
                        <SparklesIcon size={15} />
                        <Typography variant="caption" fontWeight={700}>
                          AI Coach Insights
                        </Typography>
                      </Stack>
                      <ArrowRightIcon size={16} />
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}
    </Box>
  );
};

export default ActivityList;
