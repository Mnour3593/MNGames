import { useEffect, useMemo, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Container,
  MenuItem,
  Skeleton,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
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

const gameCategories = new Set(['DIGITAL_GAME', 'PHYSICAL_GAME', 'DIGITAL_KEY']);
const hardwareCategories = new Set(['CONSOLE', 'CONTROLLER']);
const gameGridColumns = 'repeat(auto-fill, minmax(min(100%, 190px), 1fr))';
const hardwareGridColumns = 'repeat(auto-fill, minmax(min(100%, 240px), 1fr))';

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

function ProductGrid({ products, columns = gameGridColumns }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: columns, alignItems: 'stretch', gap: 2 }}>
      {products.map((product) => <ProductCard key={product.id} product={product} />)}
    </Box>
  );
}

export default function StorefrontPage() {
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [platform, setPlatform] = useState('');
  const [genre, setGenre] = useState('');
  const [products, setProducts] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [catalogError, setCatalogError] = useState('');

  useEffect(() => {
    let active = true;
    apiClient.get('/products')
      .then((response) => {
        if (active) setCatalog(response.data);
      })
      .catch(() => {
        if (active) setCatalogError('Filter options and featured products could not be loaded.');
      });

    return () => { active = false; };
  }, []);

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
            ...(platform ? { platform } : {}),
            ...(genre ? { genre } : {}),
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

  const platforms = useMemo(
    () => [...new Set(catalog.map((product) => product.platform).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
    [catalog],
  );
  const genres = useMemo(
    () => [...new Set(catalog.map((product) => product.genre).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
    [catalog],
  );
  const featuredGame = useMemo(
    () => {
      const featuredGames = catalog.filter(
        (product) => gameCategories.has(product.category) && product.bgImageUrl,
      );
      const nierAutomata = featuredGames.find(
        (product) => product.title?.replace(/\s+/g, '').toLowerCase() === 'nier:automata',
      );

      return nierAutomata ?? featuredGames
        .filter((product) => product.rating != null)
        .sort((a, b) => Number(b.rating) - Number(a.rating))[0];
    },
    [catalog],
  );
  const showFeatured = !category && !search.trim() && !platform && !genre;
  const isAllCategory = !category;
  const games = products.filter((product) => gameCategories.has(product.category));
  const hardware = products.filter((product) => hardwareCategories.has(product.category));
  const otherProducts = products.filter(
    (product) => !gameCategories.has(product.category) && !hardwareCategories.has(product.category),
  );

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 4, md: 6 } }}>
      <Stack spacing={1} sx={{ mb: 4 }}>
        <Typography variant="h3" component="h1" sx={{ fontSize: { xs: '2rem', md: '2.75rem' } }}>
          Games and gear
        </Typography>
        <Typography color="text.secondary">Explore the latest games, consoles, and accessories.</Typography>
      </Stack>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'minmax(260px, 2fr) minmax(180px, 1fr) minmax(180px, 1fr)' },
          gap: 2,
          mb: 3,
        }}
      >
        <TextField
          label="Search products"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <TextField
          select
          label="Platform"
          value={platform}
          onChange={(event) => setPlatform(event.target.value)}
        >
          <MenuItem value="">All platforms</MenuItem>
          {platforms.map((option) => <MenuItem key={option} value={option}>{option}</MenuItem>)}
        </TextField>
        <TextField
          select
          label="Genre"
          value={genre}
          onChange={(event) => setGenre(event.target.value)}
        >
          <MenuItem value="">All genres</MenuItem>
          {genres.map((option) => <MenuItem key={option} value={option}>{option}</MenuItem>)}
        </TextField>
      </Box>

      <Tabs
        value={category}
        onChange={(_, value) => setCategory(value)}
        variant="scrollable"
        scrollButtons="auto"
        sx={{ mb: 3, borderBottom: '1px solid', borderColor: 'divider' }}
      >
        {categories.map((item) => <Tab key={item.value || 'all'} label={item.label} value={item.value} />)}
      </Tabs>

      {catalogError && <Alert severity="warning" sx={{ mb: 3 }}>{catalogError}</Alert>}
      {showFeatured && featuredGame && (
        <Box
          component="section"
          sx={{
            position: 'relative',
            display: 'flex',
            minHeight: { xs: 300, md: 360 },
            alignItems: 'flex-end',
            mb: 5,
            overflow: 'hidden',
            border: '1px solid',
            borderColor: 'divider',
            borderRadius: 1,
            backgroundImage: `linear-gradient(90deg, rgba(10,10,10,0.88), rgba(10,10,10,0.35)), url("${featuredGame.bgImageUrl}")`,
            backgroundPosition: 'center',
            backgroundSize: 'cover',
          }}
        >
          <Stack spacing={1.5} sx={{ maxWidth: 620, p: { xs: 3, md: 5 } }}>
            <Typography variant="overline" color="text.secondary">Featured game</Typography>
            <Typography variant="h3" component="h2" sx={{ fontSize: { xs: '2rem', md: '3rem' } }}>
              {featuredGame.title}
            </Typography>
            <Typography color="text.secondary">
              {[featuredGame.platform, `Rating ${Number(featuredGame.rating).toFixed(1)}/10`].filter(Boolean).join(' · ')}
            </Typography>
            <Stack direction="row" spacing={2} alignItems="center">
              <Typography variant="h6">{currency.format(Number(featuredGame.price))}</Typography>
              <Button component={RouterLink} to={`/products/${featuredGame.id}`} variant="contained">
                View Game
              </Button>
            </Stack>
          </Stack>
        </Box>
      )}

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
      {loading ? (
        <Box sx={{ display: 'grid', gridTemplateColumns: gameGridColumns, gap: 2 }}>
          {categories.slice(0, 4).map((item) => (
            <Skeleton key={item.value || 'loading'} variant="rectangular" height={360} sx={{ borderRadius: 1 }} />
          ))}
        </Box>
      ) : products.length > 0 ? (
        isAllCategory ? (
          <Stack spacing={5}>
            {games.length > 0 && (
              <Box component="section">
                <Typography variant="h4" component="h2" sx={{ mb: 2 }}>Games</Typography>
                <ProductGrid products={games} />
              </Box>
            )}
            {hardware.length > 0 && (
              <Box component="section">
                <Typography variant="h4" component="h2" sx={{ mb: 2 }}>Consoles &amp; Controllers</Typography>
                <ProductGrid products={hardware} columns={hardwareGridColumns} />
              </Box>
            )}
            {otherProducts.length > 0 && (
              <Box component="section">
                <Typography variant="h4" component="h2" sx={{ mb: 2 }}>Accessories &amp; Collectibles</Typography>
                <ProductGrid products={otherProducts} columns={hardwareGridColumns} />
              </Box>
            )}
          </Stack>
        ) : (
          <ProductGrid products={products} columns={category === 'CONSOLE' || category === 'CONTROLLER' ? hardwareGridColumns : gameGridColumns} />
        )
      ) : (
        <Typography color="text.secondary" sx={{ py: 6 }}>
          {error ? 'Unable to display products right now.' : 'No products match your filters.'}
        </Typography>
      )}
    </Container>
  );
}
