import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Container,
  Divider,
  IconButton,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { DeleteOutline } from '@mui/icons-material';
import apiClient from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export default function CartPage() {
  const { user } = useAuth();
  const { items, updateQuantity, removeItem, clearCart } = useCart();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });
  const total = items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);

  const handleCheckout = async () => {
    if (!user) {
      navigate('/login', { state: { from: { pathname: '/cart' } } });
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await apiClient.post('/orders', items.map(({ id, quantity }) => ({ productId: id, quantity })));
      clearCart();
      navigate('/orders', { replace: true });
    } catch (requestError) {
      const message = requestError.response?.data?.message
        || (requestError.response?.status === 409
          ? 'There is not enough stock to complete this order. Update your cart and try again.'
          : 'Checkout failed. Please check your connection and try again.');
      setError(message);
      setSnackbar({ open: true, message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: { xs: 4, md: 6 } }}>
      <Typography variant="h3" component="h1" sx={{ fontSize: { xs: '2rem', md: '2.75rem' }, fontWeight: 750, mb: 4 }}>
        Your cart
      </Typography>
      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}
      {!items.length ? (
        <Box sx={{ p: 4, border: '1px solid', borderColor: 'divider', borderRadius: 1, textAlign: 'center' }}>
          <Typography color="text.secondary">Your cart is empty.</Typography>
          <Button component={RouterLink} to="/" variant="contained" sx={{ mt: 2 }}>Browse the store</Button>
        </Box>
      ) : (
        <>
          <Stack divider={<Divider flexItem />} spacing={0}>
            {items.map((item) => (
              <Stack key={item.id} direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }} sx={{ py: 2.5 }}>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography component={RouterLink} to={`/products/${item.id}`} color="text.primary" fontWeight={650} sx={{ textDecoration: 'none' }}>
                    {item.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    {currency.format(Number(item.price))} each · {item.stockQuantity} available
                  </Typography>
                </Box>
                <TextField
                  label="Quantity"
                  type="number"
                  size="small"
                  value={item.quantity}
                  onChange={(event) => updateQuantity(item.id, event.target.value)}
                  inputProps={{ min: 1, max: item.stockQuantity, 'aria-label': `Quantity for ${item.title}` }}
                  sx={{ width: 115 }}
                />
                <Typography sx={{ minWidth: 90, textAlign: { sm: 'right' } }} fontWeight={650}>
                  {currency.format(Number(item.price) * item.quantity)}
                </Typography>
                <IconButton aria-label={`Remove ${item.title}`} onClick={() => removeItem(item.id)}>
                  <DeleteOutline />
                </IconButton>
              </Stack>
            ))}
          </Stack>
          <Divider />
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ py: 3 }}>
            <Typography variant="h6">Total</Typography>
            <Typography variant="h5" fontWeight={750}>{currency.format(total)}</Typography>
          </Stack>
          <Button variant="contained" size="large" fullWidth disabled={submitting} onClick={handleCheckout}>
            {submitting ? 'Processing order…' : user ? 'Checkout' : 'Sign in to checkout'}
          </Button>
          {!user && (
            <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ mt: 1.5 }}>
              Sign in is required to place your order.
            </Typography>
          )}
        </>
      )}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar((current) => ({ ...current, open: false }))}
        message={snackbar.message}
      />
    </Container>
  );
}
