'use client';

import { useEffect, memo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Box, Card, CardContent, Grid, Typography, Avatar, Chip,
  CircularProgress, Alert, Button, Divider,
} from '@mui/material';
import {
  ArrowBack, Email, Phone, Cake, LocationOn,
  Business, Person, Badge,
} from '@mui/icons-material';
import { useUsersStore } from '@/store/usersStore';

// Memoized detail row to avoid re-renders
const DetailRow = memo(({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) => (
  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, py: 1 }}>
    <Box sx={{ color: 'primary.main', mt: 0.3 }}>{icon}</Box>
    <Box>
      <Typography variant="caption" color="text.secondary" display="block">{label}</Typography>
      <Typography variant="body2" fontWeight={500}>{value || '—'}</Typography>
    </Box>
  </Box>
));
DetailRow.displayName = 'DetailRow';

export default function UserDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { selectedUser, isLoading, error, fetchUserById } = useUsersStore();

  useEffect(() => {
    if (params.id) {
      fetchUserById(Number(params.id));
    }
  }, [params.id, fetchUserById]);

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!selectedUser) return null;

  const u = selectedUser;

  return (
    <Box>
      {/* Back button */}
      <Button
        startIcon={<ArrowBack />}
        onClick={() => router.push('/dashboard/users')}
        sx={{ mb: 3 }}
      >
        Back to Users
      </Button>

      <Grid container spacing={3}>
        {/* Profile card */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent sx={{ textAlign: 'center', p: 4 }}>
              <Avatar
                src={u.image}
                sx={{ width: 96, height: 96, mx: 'auto', mb: 2, boxShadow: 3 }}
              />
              <Typography variant="h6" fontWeight={700}>
                {u.firstName} {u.lastName}
              </Typography>
              <Typography variant="body2" color="text.secondary" mb={2}>
                @{u.username}
              </Typography>
              <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1, flexWrap: 'wrap' }}>
                <Chip
                  label={u.gender}
                  size="small"
                  color={u.gender === 'male' ? 'info' : 'secondary'}
                  sx={{ textTransform: 'capitalize' }}
                />
                <Chip label={`Age ${u.age}`} size="small" variant="outlined" />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Details */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} mb={2}>Contact Info</Typography>
              <Grid container spacing={1}>
                <Grid item xs={12} sm={6}>
                  <DetailRow icon={<Email fontSize="small" />} label="Email" value={u.email} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <DetailRow icon={<Phone fontSize="small" />} label="Phone" value={u.phone} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <DetailRow icon={<Cake fontSize="small" />} label="Birth Date" value={u.birthDate} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <DetailRow
                    icon={<LocationOn fontSize="small" />}
                    label="Location"
                    value={`${u.address?.city}, ${u.address?.state}, ${u.address?.country}`}
                  />
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />

              <Typography variant="h6" fontWeight={700} mb={2}>Work Info</Typography>
              <Grid container spacing={1}>
                <Grid item xs={12} sm={6}>
                  <DetailRow icon={<Business fontSize="small" />} label="Company" value={u.company?.name} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <DetailRow icon={<Badge fontSize="small" />} label="Title" value={u.company?.title} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <DetailRow icon={<Person fontSize="small" />} label="Department" value={u.company?.department} />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <DetailRow icon={<Person fontSize="small" />} label="Username" value={u.username} />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
