'use client';

import { useEffect, useState, memo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import {
  Box, Card, CardContent, Grid, Typography, Chip, CircularProgress,
  Alert, Button, Rating, Divider, IconButton, LinearProgress,
} from '@mui/material';
import {
  ArrowBack, ArrowBackIos, ArrowForwardIos, Inventory,
  LocalShipping, AssignmentReturn, VerifiedUser,
} from '@mui/icons-material';
import { useProductsStore } from '@/store/productsStore';

// Memoized spec row
const SpecRow = memo(({ label, value }: { label: string; value: string | number }) => (
  <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 1, borderBottom: '1px solid', borderColor: 'divider' }}>
    <Typography variant="body2" color="text.secondary">{label}</Typography>
    <Typography variant="body2" fontWeight={600}>{value}</Typography>
  </Box>
));
SpecRow.displayName = 'SpecRow';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { selectedProduct, isLoading, error, fetchProductById } = useProductsStore();
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    if (params.id) {
      fetchProductById(Number(params.id));
      setActiveImage(0);
    }
  }, [params.id, fetchProductById]);

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!selectedProduct) return null;

  const p = selectedProduct;
  const discountedPrice = (p.price * (1 - p.discountPercentage / 100)).toFixed(2);

  return (
    <Box>
      <Button startIcon={<ArrowBack />} onClick={() => router.push('/dashboard/products')} sx={{ mb: 3 }}>
        Back to Products
      </Button>

      <Grid container spacing={3}>
        {/* Image Carousel */}
        <Grid item xs={12} md={5}>
          <Card>
            <Box sx={{ position: 'relative', pt: '80%', bgcolor: '#f9fafb' }}>
              <Image
                src={p.images?.[activeImage] || p.thumbnail}
                alt={p.title}
                fill
                style={{ objectFit: 'contain', padding: 16 }}
                sizes="(max-width: 900px) 100vw, 40vw"
              />
              {/* Prev/Next arrows */}
              {p.images?.length > 1 && (
                <>
                  <IconButton
                    onClick={() => setActiveImage((i) => (i - 1 + p.images.length) % p.images.length)}
                    sx={{ position: 'absolute', left: 8, top: '50%', transform: 'translateY(-50%)', bgcolor: 'white', boxShadow: 2, '&:hover': { bgcolor: 'white' } }}
                    size="small"
                  >
                    <ArrowBackIos fontSize="small" />
                  </IconButton>
                  <IconButton
                    onClick={() => setActiveImage((i) => (i + 1) % p.images.length)}
                    sx={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', bgcolor: 'white', boxShadow: 2, '&:hover': { bgcolor: 'white' } }}
                    size="small"
                  >
                    <ArrowForwardIos fontSize="small" />
                  </IconButton>
                </>
              )}
            </Box>

            {/* Thumbnail strip */}
            {p.images?.length > 1 && (
              <Box sx={{ display: 'flex', gap: 1, p: 2, overflowX: 'auto' }}>
                {p.images.map((img: string, i: number) => (
                  <Box
                    key={i}
                    onClick={() => setActiveImage(i)}
                    sx={{
                      flexShrink: 0, width: 60, height: 60, position: 'relative',
                      borderRadius: 1, overflow: 'hidden', cursor: 'pointer',
                      border: '2px solid', borderColor: activeImage === i ? 'primary.main' : 'divider',
                    }}
                  >
                    <Image src={img} alt={`${p.title} ${i + 1}`} fill style={{ objectFit: 'contain' }} sizes="60px" />
                  </Box>
                ))}
              </Box>
            )}
          </Card>
        </Grid>

        {/* Product Info */}
        <Grid item xs={12} md={7}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
                <Chip label={p.category} size="small" color="primary" sx={{ textTransform: 'capitalize' }} />
                {p.tags?.map((tag: string) => (
                  <Chip key={tag} label={tag} size="small" variant="outlined" />
                ))}
              </Box>

              <Typography variant="h5" fontWeight={700} mb={1}>{p.title}</Typography>
              {p.brand && (
                <Typography variant="body2" color="text.secondary" mb={2}>by {p.brand}</Typography>
              )}

              {/* Rating */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <Rating value={p.rating} precision={0.5} readOnly size="small" />
                <Typography variant="body2" fontWeight={600}>{p.rating}</Typography>
                <Typography variant="body2" color="text.secondary">/ 5</Typography>
              </Box>

              {/* Price */}
              <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1.5, mb: 2 }}>
                <Typography variant="h4" fontWeight={700} color="primary.main">
                  ${discountedPrice}
                </Typography>
                <Typography variant="body1" sx={{ textDecoration: 'line-through', color: 'text.secondary' }}>
                  ${p.price}
                </Typography>
                <Chip label={`-${p.discountPercentage.toFixed(0)}%`} size="small" color="error" />
              </Box>

              {/* Stock */}
              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="body2" color="text.secondary">Stock</Typography>
                  <Typography variant="body2" fontWeight={600}>{p.stock} left</Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={Math.min(p.stock, 100)}
                  color={p.stock < 20 ? 'error' : p.stock < 50 ? 'warning' : 'success'}
                  sx={{ height: 6, borderRadius: 3 }}
                />
                <Chip
                  label={p.availabilityStatus}
                  size="small"
                  color={p.availabilityStatus === 'In Stock' ? 'success' : 'warning'}
                  sx={{ mt: 1 }}
                />
              </Box>

              <Typography variant="body2" color="text.secondary" mb={3}>{p.description}</Typography>

              <Divider sx={{ mb: 2 }} />

              {/* Info chips */}
              <Grid container spacing={2}>
                {[
                  { icon: <LocalShipping fontSize="small" />, label: 'Shipping', value: p.shippingInformation },
                  { icon: <AssignmentReturn fontSize="small" />, label: 'Return', value: p.returnPolicy },
                  { icon: <VerifiedUser fontSize="small" />, label: 'Warranty', value: p.warrantyInformation },
                  { icon: <Inventory fontSize="small" />, label: 'Weight', value: `${p.weight}g` },
                ].map((item) => (
                  <Grid item xs={12} sm={6} key={item.label}>
                    <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
                      <Box sx={{ color: 'primary.main', mt: 0.2 }}>{item.icon}</Box>
                      <Box>
                        <Typography variant="caption" color="text.secondary">{item.label}</Typography>
                        <Typography variant="body2" fontWeight={500}>{item.value}</Typography>
                      </Box>
                    </Box>
                  </Grid>
                ))}
              </Grid>

              {/* Dimensions */}
              {p.dimensions && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Typography variant="subtitle2" fontWeight={700} mb={1}>Dimensions (cm)</Typography>
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    {Object.entries(p.dimensions).map(([k, v]) => (
                      <Box key={k} sx={{ textAlign: 'center', flex: 1, p: 1.5, bgcolor: 'background.default', borderRadius: 2 }}>
                        <Typography variant="h6" fontWeight={700}>{String(v)}</Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'capitalize' }}>{k}</Typography>
                      </Box>
                    ))}
                  </Box>
                </>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
