'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import Link from 'next/link';
import {
  Box, Card, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Avatar, Typography, TextField, Pagination,
  CircularProgress, Alert, Chip, InputAdornment, IconButton,
  useMediaQuery, useTheme, Grid,
} from '@mui/material';
import { Search, Clear, OpenInNew } from '@mui/icons-material';
import { useUsersStore } from '@/store/usersStore';

export default function UsersPage() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const {
    users, total, isLoading, error, searchQuery, currentPage,
    fetchUsers, setSearchQuery, setCurrentPage,
  } = useUsersStore();

  const [inputValue, setInputValue] = useState(searchQuery);

  const totalPages = useMemo(() => Math.ceil(total / 10), [total]);

  // Fetch on mount and when page/search changes
  useEffect(() => {
    fetchUsers(currentPage, searchQuery);
  }, [currentPage, searchQuery, fetchUsers]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(inputValue);
    }, 400);
    return () => clearTimeout(timer);
  }, [inputValue, setSearchQuery]);

  const handlePageChange = useCallback(
    (_: React.ChangeEvent<unknown>, page: number) => {
      setCurrentPage(page);
    },
    [setCurrentPage]
  );

  const handleClearSearch = useCallback(() => {
    setInputValue('');
    setSearchQuery('');
  }, [setSearchQuery]);

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 3, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h5" fontWeight={700}>Users</Typography>
          <Typography variant="body2" color="text.secondary">
            {total > 0 ? `${total} total users` : 'Loading...'}
          </Typography>
        </Box>

        {/* Search */}
        <TextField
          size="small"
          placeholder="Search users..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          sx={{ width: { xs: '100%', sm: 280 } }}
          InputProps={{
            startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment>,
            endAdornment: inputValue ? (
              <InputAdornment position="end">
                <IconButton size="small" onClick={handleClearSearch}><Clear fontSize="small" /></IconButton>
              </InputAdornment>
            ) : null,
          }}
        />
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {/* Loading */}
      {isLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      )}

      {/* Desktop Table */}
      {!isLoading && !isMobile && (
        <Card>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>User</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Phone</TableCell>
                  <TableCell>Gender</TableCell>
                  <TableCell>Company</TableCell>
                  <TableCell align="center">View</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((user) => (
                  <TableRow
                    key={user.id}
                    hover
                    sx={{ '&:last-child td': { border: 0 }, cursor: 'pointer' }}
                  >
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        <Avatar src={user.image} sx={{ width: 36, height: 36 }} />
                        <Box>
                          <Typography variant="body2" fontWeight={600}>
                            {user.firstName} {user.lastName}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            @{user.username}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{user.email}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{user.phone}</Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={user.gender}
                        size="small"
                        color={user.gender === 'male' ? 'info' : 'secondary'}
                        variant="outlined"
                        sx={{ textTransform: 'capitalize' }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" noWrap sx={{ maxWidth: 150 }}>
                        {user.company?.name}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <IconButton
                        component={Link}
                        href={`/dashboard/users/${user.id}`}
                        size="small"
                        color="primary"
                      >
                        <OpenInNew fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      {/* Mobile Cards */}
      {!isLoading && isMobile && (
        <Grid container spacing={2}>
          {users.map((user) => (
            <Grid item xs={12} key={user.id}>
              <Card
                component={Link}
                href={`/dashboard/users/${user.id}`}
                sx={{ textDecoration: 'none', display: 'block', p: 2 }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                  <Avatar src={user.image} sx={{ width: 48, height: 48 }} />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography fontWeight={600}>{user.firstName} {user.lastName}</Typography>
                    <Typography variant="body2" color="text.secondary" noWrap>{user.email}</Typography>
                    <Typography variant="caption" color="text.secondary">{user.company?.name}</Typography>
                  </Box>
                  <Chip label={user.gender} size="small" sx={{ textTransform: 'capitalize' }} />
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Pagination */}
      {!isLoading && totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
          <Pagination
            count={totalPages}
            page={currentPage}
            onChange={handlePageChange}
            color="primary"
            shape="rounded"
          />
        </Box>
      )}

      {/* Empty state */}
      {!isLoading && users.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography color="text.secondary">No users found.</Typography>
        </Box>
      )}
    </Box>
  );
}
