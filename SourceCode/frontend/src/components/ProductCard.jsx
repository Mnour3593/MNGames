import { useState } from 'react';
import { AddShoppingCart } from '@mui/icons-material';
import { Button, Card, CardContent, CardMedia, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import StockBadge from './StockBadge';

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const [imageFailed, setImageFailed] = useState(false);
  const isGame = product.category === 'DIGITAL_GAME' || product.category === 'PHYSICAL_GAME';

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {product.imageUrl && !imageFailed ? (
        <CardMedia
          component="img"
          image={product.imageUrl}
          alt={product.title}
          onError={() => setImageFailed(true)}
          sx={{
            aspectRatio: isGame ? '2 / 3' : '4 / 3',
            objectFit: 'cover',
            backgroundColor: '#1C1C1C',
          }}
        />
      ) : (
        <Stack
          alignItems="center"
          justifyContent="center"
          sx={{
            aspectRatio: isGame ? '2 / 3' : '4 / 3',
            backgroundColor: '#1C1C1C',
            borderBottom: '1px solid',
            borderColor: 'divider',
            color: 'text.secondary',
            px: 2,
            textAlign: 'center',
          }}
        >
          <Typography variant="caption">{product.category.replaceAll('_', ' ')}</Typography>
        </Stack>
      )}
      <CardContent sx={{ display: 'flex', flex: 1, flexDirection: 'column', gap: 1.25 }}>
        <Typography
          component={RouterLink}
          to={`/products/${product.id}`}
          variant="h6"
          sx={{ color: 'text.primary', fontSize: '1rem', fontWeight: 650, textDecoration: 'none' }}
        >
          {product.title}
        </Typography>
        {(product.platform || product.genre || product.rating != null) && (
          <Typography variant="caption" color="text.secondary">
            {[product.platform, product.genre, product.rating != null ? `IGDB ${Number(product.rating).toFixed(1)}` : null]
              .filter(Boolean)
              .join(' · ')}
          </Typography>
        )}
        <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
          <Typography variant="subtitle1" fontWeight={700}>
            {currency.format(Number(product.price))}
          </Typography>
          <StockBadge stockQuantity={product.stockQuantity} />
        </Stack>
        <Button
          variant="contained"
          startIcon={<AddShoppingCart />}
          disabled={product.stockQuantity <= 0}
          onClick={() => addItem(product)}
          sx={{ mt: 'auto' }}
        >
          Add to Cart
        </Button>
      </CardContent>
    </Card>
  );
}
