'use client';

import { Box, Card, CardContent, Typography, Grid, Avatar, Chip } from '@mui/material';
import { People, Inventory2, TrendingUp, School } from '@mui/icons-material';
import { useAuthStore } from '@/store/authStore';
import Link from 'next/link';

const stats = [
  { label: 'Total Users', value: '208', icon: <People />, color: '#1a56db', bg: '#eff6ff', href: '/dashboard/users' },
  { label: 'Total Products', value: '194', icon: <Inventory2 />, color: '#7e3af2', bg: '#f5f3ff', href: '/dashboard/products' },
  { label: 'Active Sessions', value: '12', icon: <TrendingUp />, color: '#0694a2', bg: '#ecfeff', href: '#' },
  { label: 'Study Programs', value: '45', icon: <School />, color: '#e3a008', bg: '#fefce8', href: '#' },
];

export default function DashboardPage() {
  const { user } = useAuthStore();

  return (
    <Box>
      {/* Welcome */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={700}>
          Welcome back, {user?.firstName}! 👋
        </Typography>
        <Typography color="text.secondary" mt={0.5}>
          Here&apos;s what&apos;s happening in your admin panel today.
        </Typography>
      </Box>

      {/* Stats Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {stats.map((stat) => (
          <Grid item xs={12} sm={6} lg={3} key={stat.label}>
            <Card
              component={Link}
              href={stat.href}
              sx={{
                textDecoration: 'none', cursor: 'pointer',
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': { transform: 'translateY(-2px)', boxShadow: 4 },
              }}
            >
              <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 3 }}>
                <Avatar sx={{ bgcolor: stat.bg, color: stat.color, width: 52, height: 52 }}>
                  {stat.icon}
                </Avatar>
                <Box>
                  <Typography variant="h5" fontWeight={700}>{stat.value}</Typography>
                  <Typography variant="body2" color="text.secondary">{stat.label}</Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Quick Access */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} mb={2}>Quick Access</Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {[
                  { label: 'Manage Users', desc: 'View, search and manage all users', href: '/dashboard/users', chip: '208 users' },
                  { label: 'Manage Products', desc: 'Browse and filter all products', href: '/dashboard/products', chip: '194 products' },
                ].map((item) => (
                  <Box
                    key={item.label}
                    component={Link}
                    href={item.href}
                    sx={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider',
                      textDecoration: 'none', color: 'inherit',
                      '&:hover': { bgcolor: 'action.hover' },
                    }}
                  >
                    <Box>
                      <Typography fontWeight={600}>{item.label}</Typography>
                      <Typography variant="body2" color="text.secondary">{item.desc}</Typography>
                    </Box>
                    <Chip label={item.chip} size="small" color="primary" variant="outlined" />
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" fontWeight={700} mb={2}>Your Profile</Typography>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <Avatar src={user?.image} sx={{ width: 56, height: 56 }} />
                <Box>
                  <Typography fontWeight={700}>{user?.firstName} {user?.lastName}</Typography>
                  <Typography variant="body2" color="text.secondary">{user?.email}</Typography>
                  <Chip label="Admin" size="small" color="primary" sx={{ mt: 0.5 }} />
                </Box>
              </Box>
              <Typography variant="body2" color="text.secondary">
                Logged in via DummyJSON Auth API. Token stored in Zustand state with localStorage persistence.
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
