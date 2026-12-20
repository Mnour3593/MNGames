import { useEffect, useState } from 'react';
import { Alert, Box, Container, Skeleton, Stack, Tab, Tabs, TextField, Typography } from '@mui/material';
import ProductCard from '../components/ProductCard';
import apiClient from '../api/client';

const categories = [
  { label: 'All', value: '' },
  { label: 'Digital Games', value: 'DIGITAL_GAME' },
  { label: 'Physical Games', value: 'PHYSICAL_GAME' },
  { label: 'Consoles', value: 'CONSOLE' },
  { label: 'Controllers', value: 'CONTROLLER' },
  { label: 'Accessories', value: 'ACCESSORY' },
  { label: 'Collectibles', value: 'COLLECTIBLE' },
];

export default function StorefrontPage() {
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [platform, setPlatform] = useState('');
  const [genre, setGenre] = useState('');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    const loadProducts = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await apiClient.get('/products', {
          params: {
            ...(category ? { category } : {}),
            ...(search.trim() ? { search: search.trim() } : {}),
            ...(platform.trim() ? { platform: platform.trim() } : {}),
            ...(genre.trim() ? { genre: genre.trim() } : {}),
          },
          signal: controller.signal,
        });

        if (active) setProducts(response.data);
      } catch (requestError) {
        if (active && requestError.name !== 'CanceledError') {
          setError('Products could not be loaded. Check your connection and try again.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProducts();
    return () => {
      active = false;
      controller.abort();
    };
  }, [category, genre, platform, search]);

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 4, md: 6 } }}>
      <Stack spacing={1} sx={{ mb: 4 }}>
        <Typography variant="h3" component="h1" sx={{ fontSize: { xs: '2rem', md: '2.75rem' }, fontWeight: 750 }}>
          Games and gear
        </Typography>
        <Typography color="text.secondary">Explore the latest games, consoles, and accessories.</Typography>
      </Stack>

      <TextField
        fullWidth
        label="Search products"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        sx={{ maxWidth: 560, mb: 3 }}
      />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 260px))' }, gap: 2, mb: 3 }}>
        <TextField
          label="Platform"
          value={platform}
          onChange={(event) => setPlatform(event.target.value)}
          inputProps={{ maxLength: 60 }}
        />
        <TextField
          label="Genre"
          value={genre}
          onChange={(event) => setGenre(event.target.value)}
          inputProps={{ maxLength: 60 }}
        />
      </Box>

      <Tabs
        value={category}
        onChange={(_, value) => setCategory(value)}
        variant="scrollable"
        scrollButtons="auto"
        sx={{ mb: 3, borderBottom: '1px solid', borderColor: 'divider' }}
      >
        {categories.map((item) => (
          <Tab key={item.value || 'all'} label={item.label} value={item.value} />
        ))}
      </Tabs>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
      {loading ? (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 220px), 1fr))', gap: 2 }}>
          {categories.slice(0, 4).map((item) => (
            <Skeleton key={item.value || 'loading'} variant="rectangular" height={360} sx={{ borderRadius: 1 }} />
          ))}
        </Box>
      ) : products.length > 0 ? (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 220px), 1fr))', gap: 2 }}>
          {products.map((product) => <ProductCard key={product.id} product={product} />)}
        </Box>
      ) : (
        <Typography color="text.secondary" sx={{ py: 6 }}>
          {error ? 'Unable to display products right now.' : 'No products match your search.'}
        </Typography>
      )}
    </Container>
  );
}
