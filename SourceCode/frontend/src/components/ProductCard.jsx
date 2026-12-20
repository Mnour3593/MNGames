import { useState } from 'react';
import { AddShoppingCart } from '@mui/icons-material';
import { Button, Card, CardActionArea, CardContent, CardMedia, Stack, Typography } from '@mui/material';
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
  const isGame = ['DIGITAL_GAME', 'PHYSICAL_GAME', 'DIGITAL_KEY'].includes(product.category);

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', transition: 'border-color 150ms ease', '&:hover': { borderColor: '#6B7280' } }}>
      <CardActionArea
        component={RouterLink}
        to={`/products/${product.id}`}
        sx={{ display: 'flex', flex: 1, flexDirection: 'column', alignItems: 'stretch', justifyContent: 'flex-start' }}
      >
        {product.imageUrl && !imageFailed ? (
          <CardMedia
            component="img"
            image={product.imageUrl}
            alt={product.title}
            onError={() => setImageFailed(true)}
            sx={{ aspectRatio: isGame ? '3 / 4' : '4 / 3', objectFit: 'cover', backgroundColor: '#1C1C1C' }}
          />
        ) : (
          <Stack
            alignItems="center"
            justifyContent="center"
            sx={{
              aspectRatio: isGame ? '3 / 4' : '4 / 3',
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
        <CardContent sx={{ display: 'flex', width: '100%', flex: 1, flexDirection: 'column', gap: 1.25 }}>
          <Typography
            variant="h6"
            sx={{
              color: 'text.primary',
              fontSize: '1rem',
              fontWeight: 650,
              lineHeight: 1.4,
              minHeight: '2.8em',
              display: '-webkit-box',
              WebkitBoxOrient: 'vertical',
              WebkitLineClamp: 2,
              overflow: 'hidden',
            }}
          >
            {product.title}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ minHeight: '1.5em' }}>
            {[product.platform, product.genre, product.rating != null ? `${Number(product.rating).toFixed(1)}/10` : null]
              .filter(Boolean)
              .join(' · ')}
          </Typography>
          <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1} sx={{ mt: 'auto' }}>
            <Typography variant="subtitle1" fontWeight={700}>
              {currency.format(Number(product.price))}
            </Typography>
            <StockBadge stockQuantity={product.stockQuantity} />
          </Stack>
        </CardContent>
      </CardActionArea>
      <CardContent sx={{ pt: 0 }}>
        <Button
          variant="contained"
          startIcon={<AddShoppingCart />}
          disabled={product.stockQuantity <= 0}
          onClick={() => addItem(product)}
          fullWidth
        >
          Add to Cart
        </Button>
      </CardContent>
    </Card>
  );
}
