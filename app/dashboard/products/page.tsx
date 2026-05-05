'use client';

import { useEffect, useState, useCallback, useMemo, memo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Box, Card, CardContent, CardMedia, CardActionArea, Grid, Typography,
  TextField, Pagination, CircularProgress, Alert, Chip,
  InputAdornment, IconButton, Select, MenuItem, FormControl, InputLabel, Rating,
} from '@mui/material';
import { Search, Clear } from '@mui/icons-material';
import { useProductsStore, Product } from '@/store/productsStore';

const PAGE_SIZE = 12;

// Memoized product card — avoids re-render when parent re-renders
const ProductCard = memo(({ product }: { product: Product }) => (
  <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', transition: 'transform 0.2s, box-shadow 0.2s', '&:hover': { transform: 'translateY(-3px)', boxShadow: 4 } }}>
    <CardActionArea component={Link} href={`/dashboard/products/${product.id}`} sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}>
      <Box sx={{ position: 'relative', pt: '60%', bgcolor: '#f9fafb' }}>
        <Image
          src={product.thumbnail}
          alt={product.title}
          fill
          style={{ objectFit: 'contain', padding: 8 }}
          sizes="(max-width: 600px) 50vw, (max-width: 900px) 33vw, 25vw"
        />
      </Box>
      <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Chip
          label={product.category}
          size="small"
          variant="outlined"
          sx={{ alignSelf: 'flex-start', mb: 1, textTransform: 'capitalize', fontSize: '0.7rem' }}
        />
        <Typography variant="body2" fontWeight={700} gutterBottom sx={{ flex: 1, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {product.title}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mt: 1 }}>
          <Typography variant="h6" fontWeight={700} color="primary.main">
            ${product.price}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Rating value={product.rating} precision={0.5} size="small" readOnly />
            <Typography variant="caption" color="text.secondary">({product.rating})</Typography>
          </Box>
        </Box>
      </CardContent>
    </CardActionArea>
  </Card>
));
ProductCard.displayName = 'ProductCard';

export default function ProductsPage() {
  const {
    products, total, categories, isLoading, error,
    searchQuery, selectedCategory, currentPage,
    fetchProducts, fetchCategories, setSearchQuery, setSelectedCategory, setCurrentPage,
  } = useProductsStore();

  const [inputValue, setInputValue] = useState(searchQuery);

  const totalPages = useMemo(() => Math.ceil(total / PAGE_SIZE), [total]);

  // Load categories once
  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // Fetch products when filter/page changes
  useEffect(() => {
    fetchProducts(currentPage, searchQuery, selectedCategory);
  }, [currentPage, searchQuery, selectedCategory, fetchProducts]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchQuery(inputValue);
    }, 400);
    return () => clearTimeout(timer);
  }, [inputValue, setSearchQuery]);

  const handlePageChange = useCallback(
    (_: React.ChangeEvent<unknown>, page: number) => setCurrentPage(page),
    [setCurrentPage]
  );

  const handleCategoryChange = useCallback(
    (cat: string) => {
      setSelectedCategory(cat);
      setInputValue('');
      setSearchQuery('');
    },
    [setSelectedCategory, setSearchQuery]
  );

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" fontWeight={700}>Products</Typography>
        <Typography variant="body2" color="text.secondary">
          {total > 0 ? `${total} total products` : 'Loading...'}
        </Typography>
      </Box>

      {/* Filters */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
        <TextField
          size="small"
          placeholder="Search products..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          sx={{ flex: 1, minWidth: 200 }}
          InputProps={{
            startAdornment: <InputAdornment position="start"><Search fontSize="small" /></InputAdornment>,
            endAdornment: inputValue ? (
              <InputAdornment position="end">
                <IconButton size="small" onClick={() => { setInputValue(''); setSearchQuery(''); }}>
                  <Clear fontSize="small" />
                </IconButton>
              </InputAdornment>
            ) : null,
          }}
        />

        <FormControl size="small" sx={{ minWidth: 180 }}>
          <InputLabel>Category</InputLabel>
          <Select
            value={selectedCategory}
            label="Category"
            onChange={(e) => handleCategoryChange(e.target.value)}
          >
            <MenuItem value="">All Categories</MenuItem>
            {categories.map((cat) => (
              <MenuItem key={cat} value={cat} sx={{ textTransform: 'capitalize' }}>
                {cat.replace(/-/g, ' ')}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      {/* Loading */}
      {isLoading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      )}

      {/* Products Grid */}
      {!isLoading && (
        <Grid container spacing={2}>
          {products.map((product) => (
            <Grid item xs={6} sm={4} md={3} key={product.id}>
              <ProductCard product={product} />
            </Grid>
          ))}
        </Grid>
      )}

      {/* Pagination */}
      {!isLoading && totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
          <Pagination count={totalPages} page={currentPage} onChange={handlePageChange} color="primary" shape="rounded" />
        </Box>
      )}

      {/* Empty state */}
      {!isLoading && products.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography color="text.secondary">No products found.</Typography>
        </Box>
      )}
    </Box>
  );
}
