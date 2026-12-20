import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Divider,
  IconButton,
  Snackbar,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import { ContentCopy } from '@mui/icons-material';
import apiClient from '../api/client';

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const dateFormatter = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

export default function OrderHistoryPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });

  useEffect(() => {
    let active = true;
    const loadOrders = async () => {
      setLoading(true);
      setError('');
      try {
        const response = await apiClient.get('/orders/my');
        if (active) setOrders(response.data);
      } catch (requestError) {
        if (active) {
          setError(requestError.response?.data?.message || 'Your order history could not be loaded.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadOrders();
    return () => { active = false; };
  }, []);

  const copyKey = async (key) => {
    try {
      await navigator.clipboard.writeText(key);
      setSnackbar({ open: true, message: 'License key copied.' });
    } catch {
      setSnackbar({ open: true, message: 'Could not copy the license key. Please select and copy it manually.' });
    }
  };

  return (
    <Container maxWidth="md" sx={{ py: { xs: 4, md: 6 } }}>
      <Typography variant="h3" component="h1" sx={{ fontSize: { xs: '2rem', md: '2.75rem' }, fontWeight: 750, mb: 4 }}>
        Order history
      </Typography>
      {loading ? (
        <Typography color="text.secondary">Loading your orders…</Typography>
      ) : error ? (
        <Alert severity="error">{error}</Alert>
      ) : orders.length ? (
        <Stack spacing={2}>
          {orders.map((order) => (
            <Card key={order.id}>
              <CardContent sx={{ p: { xs: 2, sm: 3 }, '&:last-child': { pb: { xs: 2, sm: 3 } } }}>
                <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" gap={1} sx={{ mb: 2 }}>
                  <Box>
                    <Typography variant="h6" component="h2" fontWeight={700}>Order #{order.id}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {order.createdAt ? dateFormatter.format(new Date(order.createdAt)) : 'Date unavailable'}
                    </Typography>
                  </Box>
                  <Stack direction="row" spacing={2} alignItems={{ sm: 'flex-start' }}>
                    <Typography variant="body2" color="text.secondary">{order.status}</Typography>
                    <Typography fontWeight={700}>{currency.format(Number(order.totalAmount))}</Typography>
                  </Stack>
                </Stack>
                <Divider />
                <Stack spacing={2} sx={{ pt: 2 }}>
                  {order.items.map((item, index) => (
                    <Box key={`${item.productId}-${index}`}>
                      <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" gap={0.5}>
                        <Typography fontWeight={600}>{item.productTitle}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {item.quantity} × {currency.format(Number(item.unitPrice))}
                        </Typography>
                      </Stack>
                      {item.digitalKey && (
                        <Stack
                          direction="row"
                          alignItems="center"
                          justifyContent="space-between"
                          spacing={1}
                          sx={{ mt: 1, p: 1.25, backgroundColor: '#121212', border: '1px solid', borderColor: 'divider', borderRadius: 1 }}
                        >
                          <Typography component="code" sx={{ fontFamily: 'monospace', overflowWrap: 'anywhere' }}>
                            {item.digitalKey}
                          </Typography>
                          <Tooltip title="Copy license key">
                            <IconButton size="small" aria-label="Copy license key" onClick={() => copyKey(item.digitalKey)}>
                              <ContentCopy fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      )}
                    </Box>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Stack>
      ) : (
        <Box sx={{ p: 4, border: '1px solid', borderColor: 'divider', borderRadius: 1, textAlign: 'center' }}>
          <Typography color="text.secondary">You have not placed any orders yet.</Typography>
          <Button component={RouterLink} to="/" variant="contained" sx={{ mt: 2 }}>Browse the store</Button>
        </Box>
      )}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((current) => ({ ...current, open: false }))}
        message={snackbar.message}
      />
    </Container>
  );
}
