import { Link as RouterLink, NavLink, useNavigate } from 'react-router-dom';
import { AppBar, Box, Button, Container, Stack, Toolbar, Typography } from '@mui/material';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <AppBar position="static" color="transparent" elevation={0} sx={{ borderBottom: '1px solid', borderColor: 'divider' }}>
      <Container maxWidth="xl">
        <Toolbar disableGutters sx={{ minHeight: 72, gap: 4 }}>
          <Typography
            component={RouterLink}
            to="/"
            variant="h6"
            sx={{ color: 'text.primary', fontWeight: 800, textDecoration: 'none', whiteSpace: 'nowrap' }}
          >
            MN Games
          </Typography>
          <Stack direction="row" spacing={1} sx={{ flex: 1 }}>
            <Button component={NavLink} to="/" color="inherit">Store</Button>
            <Button component={NavLink} to="/cart" color="inherit">Cart ({itemCount})</Button>
            {user && <Button component={NavLink} to="/orders" color="inherit">Orders</Button>}
            {user?.role === 'ADMIN' && <Button component={NavLink} to="/admin" color="inherit">Admin</Button>}
          </Stack>
          <Stack direction="row" alignItems="center" spacing={1}>
            {user ? (
              <>
                <Box component="span" sx={{ color: 'text.secondary', display: { xs: 'none', sm: 'inline' } }}>
                  {user.displayName || user.email}
                </Box>
                <Button color="inherit" onClick={handleLogout}>Sign out</Button>
              </>
            ) : (
              <Button component={RouterLink} to="/login" color="inherit">Sign in</Button>
            )}
          </Stack>
        </Toolbar>
      </Container>
    </AppBar>
  );
}
