import { Chip } from '@mui/material';

export default function StockBadge({ stockQuantity }) {
  const isOutOfStock = stockQuantity <= 0;
  const isLowStock = stockQuantity > 0 && stockQuantity <= 5;

  return (
    <Chip
      size="small"
      label={isOutOfStock ? 'Out of Stock' : isLowStock ? 'Low Stock' : 'In Stock'}
      color={isOutOfStock ? 'error' : isLowStock ? 'warning' : 'success'}
      sx={{ borderRadius: 1, fontWeight: 600 }}
    />
  );
}
