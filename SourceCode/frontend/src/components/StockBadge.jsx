import { Chip } from '@mui/material';

export default function StockBadge({ stockQuantity }) {
  const isOutOfStock = stockQuantity <= 0;
  const isLowStock = stockQuantity > 0 && stockQuantity <= 5;
  const color = isOutOfStock ? '#B85C5C' : isLowStock ? '#D6A53A' : '#4CAF50';

  return (
    <Chip
      size="small"
      label={isOutOfStock ? 'Out of Stock' : isLowStock ? 'Low Stock' : 'In Stock'}
      sx={{
        display: 'inline-flex',
        width: 'fit-content',
        maxWidth: '100%',
        height: 24,
        border: `1px solid ${color}66`,
        borderRadius: 1,
        backgroundColor: `${color}1A`,
        color,
        fontWeight: 700,
        '& .MuiChip-label': {
          px: 1,
          fontSize: '0.65rem',
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
        },
      }}
    />
  );
}
