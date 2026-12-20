import { useEffect, useState } from 'react';
import { Link as RouterLink, useLocation, useParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Container,
  Divider,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { AddShoppingCart, Remove } from '@mui/icons-material';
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

  useEffect(() => {
    let active = true;
    const loadProduct = async () => {
      setLoading(true);
      setError('');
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
    addItem(product);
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

  const isGame = product.category === 'DIGITAL_GAME' || product.category === 'PHYSICAL_GAME';
  const imageRatio = isGame ? '2 / 3' : '4 / 3';
  const screenshots = product.screenshots
    ? product.screenshots.split(',').map((url) => url.trim()).filter(Boolean)
    : [];

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
      {product.bgImageUrl && (
        <Box
          component="img"
          src={product.bgImageUrl}
          alt=""
          sx={{ display: 'block', width: '100%', maxHeight: 360, aspectRatio: '16 / 6', objectFit: 'cover', mb: { xs: 4, md: 6 }, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}
        />
      )}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'minmax(0, 0.9fr) minmax(0, 1.1fr)' }, gap: { xs: 4, md: 7 }, alignItems: 'start' }}>
        {product.imageUrl && !imageFailed ? (
          <Box
            component="img"
            src={product.imageUrl}
            alt={product.title}
            onError={() => setImageFailed(true)}
            sx={{ width: '100%', maxHeight: { xs: 520, md: 680 }, aspectRatio: imageRatio, objectFit: 'cover', backgroundColor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 1 }}
          />
        ) : (
          <Stack alignItems="center" justifyContent="center" sx={{ aspectRatio: imageRatio, backgroundColor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 1, color: 'text.secondary' }}>
            <Typography>{product.category.replaceAll('_', ' ')}</Typography>
          </Stack>
        )}

        <Stack spacing={2.5}>
          <Typography variant="overline" color="text.secondary">{product.category.replaceAll('_', ' ')}</Typography>
          <Typography variant="h3" component="h1" sx={{ fontSize: { xs: '2rem', md: '2.75rem' }, fontWeight: 750, lineHeight: 1.15 }}>
            {product.title}
          </Typography>
          <Typography variant="h5" fontWeight={700}>{currency.format(Number(product.price))}</Typography>
          <StockBadge stockQuantity={product.stockQuantity} />
          {(product.platform || product.genre || product.releaseDate || product.rating != null) && (
            <Stack direction="row" flexWrap="wrap" useFlexGap gap={1} divider={<Typography color="text.secondary">·</Typography>}>
              {product.platform && <Typography color="text.secondary">{product.platform}</Typography>}
              {product.genre && <Typography color="text.secondary">{product.genre}</Typography>}
              {product.releaseDate && <Typography color="text.secondary">Released {formatReleaseDate(product.releaseDate)}</Typography>}
              {product.rating != null && <Typography color="text.secondary">IGDB {Number(product.rating).toFixed(1)}</Typography>}
            </Stack>
          )}
          {product.description && <Typography color="text.secondary" sx={{ whiteSpace: 'pre-wrap' }}>{product.description}</Typography>}
          {product.trailerUrl && (
            <Button component="a" href={product.trailerUrl} target="_blank" rel="noreferrer" variant="outlined" sx={{ alignSelf: 'flex-start' }}>
              Watch trailer
            </Button>
          )}
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Button
              aria-label="Decrease quantity"
              variant="outlined"
              disabled={quantity <= 1}
              onClick={() => setQuantity((current) => current - 1)}
              sx={{ minWidth: 44 }}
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
              sx={{ width: 100 }}
            />
            <Button
              aria-label="Increase quantity"
              variant="outlined"
              disabled={quantity >= product.stockQuantity}
              onClick={() => setQuantity((current) => current + 1)}
              sx={{ minWidth: 44 }}
            >
              +
            </Button>
          </Stack>
          <Button
            variant="contained"
            size="large"
            startIcon={<AddShoppingCart />}
            disabled={product.stockQuantity <= 0}
            onClick={() => {
              addItem(product, quantity);
              setSnackbar({ open: true, message: 'Added to cart.' });
            }}
          >
            Add to Cart
          </Button>
        </Stack>
      </Box>

      {screenshots.length > 0 && (
        <Box component="section" sx={{ mt: { xs: 6, md: 9 } }}>
          <Typography variant="h4" component="h2" fontWeight={700} sx={{ mb: 3 }}>Screenshots</Typography>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 2 }}>
            {screenshots.map((url, index) => (
              <Box
                key={`${url}-${index}`}
                component="img"
                src={url}
                alt={`${product.title} screenshot ${index + 1}`}
                loading="lazy"
                sx={{ display: 'block', width: '100%', aspectRatio: '16 / 9', objectFit: 'cover', backgroundColor: 'background.paper', border: '1px solid', borderColor: 'divider', borderRadius: 1 }}
              />
            ))}
          </Box>
        </Box>
      )}

      <Box component="section" sx={{ mt: { xs: 6, md: 9 } }}>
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
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((current) => ({ ...current, open: false }))}
        message={snackbar.message}
      />
    </Container>
  );
}
