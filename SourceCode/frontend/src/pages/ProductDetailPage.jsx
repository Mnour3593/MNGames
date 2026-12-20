import { useEffect, useState } from 'react';
import { Link as RouterLink, useLocation, useParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Container,
  Dialog,
  DialogContent,
  Divider,
  IconButton,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { AddShoppingCart, Close, Remove } from '@mui/icons-material';
import apiClient from '../api/client';
import StockBadge from '../components/StockBadge';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

function formatDate(value) {
  return value ? new Date(value).toLocaleDateString() : '';
}

function formatReleaseDate(value) {
  return value ? new Date(`${value}T00:00:00`).toLocaleDateString() : '';
}

function getYouTubeId(value) {
  if (!value) return null;

  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') return url.pathname.split('/').filter(Boolean)[0] || null;
    if (host !== 'youtube.com' && host !== 'm.youtube.com') return null;
    const queryId = url.searchParams.get('v');
    if (queryId) return queryId;
    return url.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/)?.[1] || null;
  } catch {
    return null;
  }
}

function InfoRow({ label, value }) {
  if (!value) return null;
  return (
    <Stack direction="row" justifyContent="space-between" gap={2}>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
      <Typography variant="body2" textAlign="right">{value}</Typography>
    </Stack>
  );
}

export default function ProductDetailPage() {
  const { id } = useParams();
  const location = useLocation();
  const { user } = useAuth();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [questionText, setQuestionText] = useState('');
  const [questionSubmitting, setQuestionSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [questionsError, setQuestionsError] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '' });
  const [imageFailed, setImageFailed] = useState(false);
  const [selectedScreenshot, setSelectedScreenshot] = useState('');
  const [trailerLoaded, setTrailerLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    const loadProduct = async () => {
      setLoading(true);
      setError('');
      setImageFailed(false);
      setTrailerLoaded(false);
      try {
        const response = await apiClient.get(`/products/${id}`);
        if (active) setProduct(response.data);
      } catch {
        if (active) setError('This product could not be loaded. Please try again.');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProduct();
    return () => { active = false; };
  }, [id]);

  useEffect(() => {
    let active = true;
    const loadQuestions = async () => {
      setQuestionsError('');
      try {
        const response = await apiClient.get(`/products/${id}/questions`);
        if (active) setQuestions(response.data);
      } catch {
        if (active) setQuestionsError('Questions could not be loaded. Please try again later.');
      }
    };

    loadQuestions();
    return () => { active = false; };
  }, [id]);

  const handleAskQuestion = async (event) => {
    event.preventDefault();
    const trimmedQuestion = questionText.trim();
    if (!trimmedQuestion || questionSubmitting) return;

    setQuestionSubmitting(true);
    try {
      const response = await apiClient.post(`/products/${id}/questions`, { questionText: trimmedQuestion });
      setQuestions((current) => [...current, response.data]);
      setQuestionText('');
      setSnackbar({ open: true, message: 'Your question was submitted.' });
    } catch (requestError) {
      setSnackbar({
        open: true,
        message: requestError.response?.data?.message || 'Your question could not be submitted. Please try again.',
      });
    } finally {
      setQuestionSubmitting(false);
    }
  };

  const handleAddToCart = () => {
    addItem(product, quantity);
    setSnackbar({ open: true, message: 'Added to cart.' });
  };

  if (loading) {
    return <Container maxWidth="lg" sx={{ py: 6 }}><Typography color="text.secondary">Loading product…</Typography></Container>;
  }

  if (error || !product) {
    return (
      <Container maxWidth="lg" sx={{ py: 6 }}>
        <Alert severity="error">{error || 'Product not found.'}</Alert>
        <Button component={RouterLink} to="/" sx={{ mt: 2 }}>Back to store</Button>
      </Container>
    );
  }

  const isGame = ['DIGITAL_GAME', 'PHYSICAL_GAME', 'DIGITAL_KEY'].includes(product.category);
  const imageRatio = isGame ? '3 / 4' : '4 / 3';
  const screenshots = product.screenshots
    ? product.screenshots.split(',').map((url) => url.trim()).filter(Boolean).slice(0, 2)
    : [];
  const videoId = getYouTubeId(product.trailerUrl);
  const trailerLink = videoId ? `https://www.youtube.com/watch?v=${videoId}` : product.trailerUrl;

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 3, md: 5 } }}>
      <Box
        component="header"
        sx={{
          position: 'relative',
          display: 'flex',
          minHeight: { xs: 180, md: 240 },
          alignItems: 'flex-end',
          mb: { xs: 3, md: 5 },
          overflow: 'hidden',
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 1,
          backgroundColor: 'background.paper',
          ...(product.bgImageUrl && {
            backgroundImage: `linear-gradient(rgba(18,18,18,0.58), rgba(18,18,18,0.82)), url("${product.bgImageUrl}")`,
            backgroundPosition: 'center',
            backgroundSize: 'cover',
          }),
        }}
      >
        <Stack spacing={0.5} sx={{ p: { xs: 2.5, md: 4 } }}>
          <Typography variant="overline" color="text.secondary">{product.category.replaceAll('_', ' ')}</Typography>
          <Typography variant="h3" component="h1" sx={{ fontSize: { xs: '2rem', md: '2.75rem' } }}>
            {product.title}
          </Typography>
        </Stack>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'minmax(220px, 0.8fr) minmax(0, 1.5fr) minmax(250px, 0.8fr)' },
          gap: { xs: 3, md: 4 },
          alignItems: 'start',
        }}
      >
        {product.imageUrl && !imageFailed ? (
          <Box
            component="img"
            src={product.imageUrl}
            alt={product.title}
            onError={() => setImageFailed(true)}
            sx={{
              display: 'block',
              width: '100%',
              maxHeight: { xs: 520, lg: 680 },
              aspectRatio: imageRatio,
              objectFit: 'cover',
              backgroundColor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1,
            }}
          />
        ) : (
          <Stack
            alignItems="center"
            justifyContent="center"
            sx={{
              width: '100%',
              aspectRatio: imageRatio,
              backgroundColor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1,
              color: 'text.secondary',
            }}
          >
            <Typography>{product.category.replaceAll('_', ' ')}</Typography>
          </Stack>
        )}

        <Stack spacing={2.5}>
          <Typography variant="h5" component="h2">About this product</Typography>
          {product.description && (
            <Typography color="text.secondary" sx={{ whiteSpace: 'pre-wrap', lineHeight: 1.75 }}>
              {product.description}
            </Typography>
          )}

          {screenshots.length > 0 && (
            <Box component="section">
              <Typography variant="h6" component="h3" sx={{ mb: 1.5 }}>Screenshots</Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 1.5 }}>
                {screenshots.map((url, index) => (
                  <Box
                    key={`${url}-${index}`}
                    component="button"
                    type="button"
                    aria-label={`Preview screenshot ${index + 1}`}
                    onClick={() => setSelectedScreenshot(url)}
                    sx={{
                      display: 'block',
                      width: '100%',
                      p: 0,
                      overflow: 'hidden',
                      cursor: 'pointer',
                      backgroundColor: 'background.paper',
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: 1,
                    }}
                  >
                    <Box
                      component="img"
                      src={url}
                      alt={`${product.title} screenshot ${index + 1}`}
                      loading="lazy"
                      sx={{ display: 'block', width: '100%', aspectRatio: '16 / 9', objectFit: 'cover' }}
                    />
                  </Box>
                ))}
              </Box>
            </Box>
          )}

          {product.trailerUrl && (
            <Box component="section">
              <Typography variant="h6" component="h3" sx={{ mb: 1.5 }}>Trailer</Typography>
              {videoId && !trailerLoaded && (
                <Button variant="outlined" onClick={() => setTrailerLoaded(true)}>
                  Watch Trailer
                </Button>
              )}
              {trailerLoaded && videoId && (
                <Box
                  component="iframe"
                  title={`${product.title} trailer`}
                  src={`https://www.youtube.com/embed/${videoId}?autoplay=1`}
                  referrerPolicy="strict-origin-when-cross-origin"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  sx={{
                    display: 'block',
                    width: '100%',
                    aspectRatio: '16 / 9',
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 1,
                  }}
                />
              )}
              {trailerLink && (
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1.25 }}>
                  {videoId && trailerLoaded ? 'Having trouble playing the trailer? ' : 'Watch it on YouTube: '}
                  <Box
                    component="a"
                    href={trailerLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ color: 'text.primary', textDecorationColor: 'divider' }}
                  >
                    Open on YouTube
                  </Box>
                </Typography>
              )}
            </Box>
          )}
        </Stack>

        <Stack
          component="aside"
          spacing={2}
          sx={{ p: { xs: 2, md: 2.5 }, backgroundColor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 1 }}
        >
          <Typography variant="h4" component="h2" fontWeight={700}>{currency.format(Number(product.price))}</Typography>
          <StockBadge stockQuantity={product.stockQuantity} />
          <Divider />
          <Stack spacing={1.25}>
            <InfoRow label="Platform" value={product.platform} />
            <InfoRow label="Genre" value={product.genre} />
            <InfoRow label="Release date" value={formatReleaseDate(product.releaseDate)} />
            <InfoRow label="Rating" value={product.rating != null ? `${Number(product.rating).toFixed(1)} / 10` : null} />
          </Stack>
          <Divider />
          <Stack direction="row" spacing={1.25} alignItems="center">
            <Button
              aria-label="Decrease quantity"
              variant="outlined"
              disabled={quantity <= 1}
              onClick={() => setQuantity((current) => current - 1)}
              sx={{ minWidth: 42 }}
            >
              <Remove />
            </Button>
            <TextField
              label="Quantity"
              type="number"
              value={quantity}
              onChange={(event) => {
                const next = Number(event.target.value);
                setQuantity(Math.max(1, Math.min(next || 1, product.stockQuantity || 1)));
              }}
              inputProps={{ min: 1, max: product.stockQuantity, 'aria-label': 'Quantity' }}
              sx={{ flex: 1 }}
            />
            <Button
              aria-label="Increase quantity"
              variant="outlined"
              disabled={quantity >= product.stockQuantity}
              onClick={() => setQuantity((current) => current + 1)}
              sx={{ minWidth: 42 }}
            >
              +
            </Button>
          </Stack>
          <Button
            variant="contained"
            size="large"
            startIcon={<AddShoppingCart />}
            disabled={product.stockQuantity <= 0}
            onClick={handleAddToCart}
          >
            Add to Cart
          </Button>
        </Stack>
      </Box>

      <Box component="section" sx={{ mt: { xs: 6, md: 8 } }}>
        <Typography variant="h4" component="h2" fontWeight={700} sx={{ mb: 3 }}>Product Q&amp;A</Typography>
        {questionsError && <Alert severity="error" sx={{ mb: 2 }}>{questionsError}</Alert>}
        {questions.length ? (
          <Stack divider={<Divider flexItem />} spacing={2}>
            {questions.map((question) => (
              <Box key={question.id} sx={{ py: 1 }}>
                <Typography fontWeight={650}>{question.questionText}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  Asked by {question.displayName || 'Customer'} · {formatDate(question.createdAt)}
                </Typography>
                {question.answerText ? (
                  <Box sx={{ mt: 1.5, pl: 2, borderLeft: '2px solid', borderColor: 'primary.main' }}>
                    <Typography>{question.answerText}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      Answered by {question.answeredBy || 'Store team'}{question.answeredAt ? ` · ${formatDate(question.answeredAt)}` : ''}
                    </Typography>
                  </Box>
                ) : (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>Awaiting an answer</Typography>
                )}
              </Box>
            ))}
          </Stack>
        ) : !questionsError ? (
          <Typography color="text.secondary">No questions yet. Be the first to ask.</Typography>
        ) : null}
        {user ? (
          <Stack component="form" spacing={1.5} onSubmit={handleAskQuestion} sx={{ mt: 3 }}>
            <TextField
              label="Ask a question"
              value={questionText}
              onChange={(event) => setQuestionText(event.target.value)}
              multiline
              minRows={2}
              required
              inputProps={{ maxLength: 2000 }}
            />
            <Button type="submit" variant="contained" disabled={questionSubmitting} sx={{ alignSelf: 'flex-start' }}>
              {questionSubmitting ? 'Submitting…' : 'Submit question'}
            </Button>
          </Stack>
        ) : (
          <Typography color="text.secondary" sx={{ mt: 3 }}>
            <Button component={RouterLink} to="/login" state={{ from: location }} sx={{ px: 0, mr: 0.5 }}>Sign in</Button>
            to ask a question.
          </Typography>
        )}
      </Box>

      <Dialog
        open={Boolean(selectedScreenshot)}
        onClose={() => setSelectedScreenshot('')}
        maxWidth="lg"
        fullWidth
      >
        <DialogContent sx={{ position: 'relative', p: 1 }}>
          <IconButton
            aria-label="Close screenshot preview"
            onClick={() => setSelectedScreenshot('')}
            sx={{ position: 'absolute', top: 8, right: 8, zIndex: 1, backgroundColor: 'rgba(18,18,18,0.8)' }}
          >
            <Close />
          </IconButton>
          {selectedScreenshot && (
            <Box
              component="img"
              src={selectedScreenshot}
              alt={`${product.title} screenshot preview`}
              sx={{ display: 'block', width: '100%', maxHeight: '80vh', objectFit: 'contain' }}
            />
          )}
        </DialogContent>
      </Dialog>
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((current) => ({ ...current, open: false }))}
        message={snackbar.message}
      />
    </Container>
  );
}
