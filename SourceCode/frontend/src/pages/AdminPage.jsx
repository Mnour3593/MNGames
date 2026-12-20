import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Container,
  MenuItem,
  Paper,
  Skeleton,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tab,
  Tabs,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import apiClient from '../api/client';

const categories = [
  { value: 'DIGITAL_GAME', label: 'Digital Game' },
  { value: 'PHYSICAL_GAME', label: 'Physical Game' },
  { value: 'CONSOLE', label: 'Console' },
  { value: 'CONTROLLER', label: 'Controller' },
  { value: 'ACCESSORY', label: 'Accessory' },
  { value: 'COLLECTIBLE', label: 'Collectible' },
];

const initialProduct = {
  title: '',
  description: '',
  category: 'DIGITAL_GAME',
  price: '',
  stockQuantity: '',
  imageUrl: '',
  platform: '',
  genre: '',
  releaseDate: '',
  rating: '',
  bgImageUrl: '',
  screenshots: '',
  trailerUrl: '',
};

function optionalValue(value) {
  const trimmed = value.trim();
  return trimmed || null;
}

function requestMessage(error, fallback) {
  return error.response?.data?.message || fallback;
}

function formatDate(value) {
  return value ? new Date(value).toLocaleString() : '';
}

function AddProductForm({ onCreated, notify }) {
  const [form, setForm] = useState(initialProduct);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const stockQuantity = Number(form.stockQuantity);
    const price = Number(form.price);
    if (!form.title.trim() || !Number.isFinite(price) || price <= 0
      || form.stockQuantity.trim() === '' || !Number.isInteger(stockQuantity) || stockQuantity < 0) {
      notify('Enter a title, a price greater than zero, and a whole-number stock quantity of zero or more.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const response = await apiClient.post('/admin/products', {
        ...form,
        title: form.title.trim(),
        description: form.description.trim(),
        price,
        stockQuantity,
        imageUrl: form.imageUrl.trim(),
        platform: optionalValue(form.platform),
        genre: optionalValue(form.genre),
        releaseDate: optionalValue(form.releaseDate),
        rating: form.rating.trim() ? Number(form.rating) : null,
        bgImageUrl: optionalValue(form.bgImageUrl),
        screenshots: optionalValue(form.screenshots),
        trailerUrl: optionalValue(form.trailerUrl),
      });
      onCreated(response.data);
      setForm(initialProduct);
      notify('Product added successfully.', 'success');
    } catch (error) {
      notify(requestMessage(error, 'Product could not be added. Please try again.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 }, maxWidth: 760 }}>
      <Stack component="form" spacing={2} onSubmit={handleSubmit}>
        <Typography variant="h6" component="h2">Add Product</Typography>
        <TextField
          name="title"
          label="Product title"
          value={form.title}
          onChange={handleChange}
          required
          inputProps={{ maxLength: 255 }}
        />
        <TextField
          name="description"
          label="Description"
          value={form.description}
          onChange={handleChange}
          multiline
          minRows={3}
        />
        <TextField
          name="category"
          label="Category"
          value={form.category}
          onChange={handleChange}
          select
          required
        >
          {categories.map((category) => (
            <MenuItem key={category.value} value={category.value}>{category.label}</MenuItem>
          ))}
        </TextField>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
          <TextField
            name="price"
            label="Price (USD)"
            value={form.price}
            onChange={handleChange}
            type="number"
            required
            inputProps={{ min: 0.01, step: 0.01 }}
          />
          <TextField
            name="stockQuantity"
            label="Stock quantity"
            value={form.stockQuantity}
            onChange={handleChange}
            type="number"
            required
            inputProps={{ min: 0, step: 1 }}
          />
        </Box>
        <TextField
          name="imageUrl"
          label="Image URL (optional)"
          value={form.imageUrl}
          onChange={handleChange}
          type="url"
        />
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
          <TextField
            name="platform"
            label="Platform (optional)"
            value={form.platform}
            onChange={handleChange}
            inputProps={{ maxLength: 60 }}
          />
          <TextField
            name="genre"
            label="Genre (optional)"
            value={form.genre}
            onChange={handleChange}
            inputProps={{ maxLength: 60 }}
          />
          <TextField
            name="releaseDate"
            label="Release date (optional)"
            value={form.releaseDate}
            onChange={handleChange}
            type="date"
            InputLabelProps={{ shrink: true }}
          />
          <TextField
            name="rating"
            label="IGDB rating (optional)"
            value={form.rating}
            onChange={handleChange}
            type="number"
            inputProps={{ min: 0, max: 99.9, step: 0.1 }}
          />
        </Box>
        <TextField
          name="bgImageUrl"
          label="Background image URL (optional)"
          value={form.bgImageUrl}
          onChange={handleChange}
          inputProps={{ maxLength: 500 }}
        />
        <TextField
          name="screenshots"
          label="Screenshots (comma-separated local URLs)"
          value={form.screenshots}
          onChange={handleChange}
          multiline
          minRows={2}
        />
        <TextField
          name="trailerUrl"
          label="Trailer URL (optional)"
          value={form.trailerUrl}
          onChange={handleChange}
          inputProps={{ maxLength: 500 }}
        />
        <Button type="submit" variant="contained" disabled={submitting} sx={{ alignSelf: 'flex-start' }}>
          {submitting ? 'Adding…' : 'Add Product'}
        </Button>
      </Stack>
    </Paper>
  );
}

function StockTable({ products, loading, error, stockDrafts, onStockChange, onSave, savingIds }) {
  if (loading) {
    return (
      <Stack spacing={1} aria-label="Loading products">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} variant="rounded" height={56} />
        ))}
      </Stack>
    );
  }

  return (
    <Stack spacing={2}>
      {error && <Alert severity="error">{error}</Alert>}
      {products.length === 0 && !error ? (
        <Typography color="text.secondary">No products are available to update.</Typography>
      ) : products.length > 0 ? (
        <TableContainer component={Paper} variant="outlined">
          <Table size="small" aria-label="Product stock">
            <TableHead>
              <TableRow>
                <TableCell>Product</TableCell>
                <TableCell>Category</TableCell>
                <TableCell sx={{ width: 150 }}>Stock</TableCell>
                <TableCell align="right" sx={{ width: 110 }}>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell>{product.title}</TableCell>
                  <TableCell>{product.category.replaceAll('_', ' ')}</TableCell>
                  <TableCell>
                    <TextField
                      size="small"
                      type="number"
                      value={stockDrafts[product.id] ?? product.stockQuantity}
                      onChange={(event) => onStockChange(product.id, event.target.value)}
                      inputProps={{ min: 0, step: 1, 'aria-label': `Stock quantity for ${product.title}` }}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      variant="outlined"
                      disabled={savingIds.has(product.id)}
                      onClick={() => onSave(product)}
                    >
                      {savingIds.has(product.id) ? 'Saving…' : 'Save'}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ) : null}
    </Stack>
  );
}

function QuestionList({ questions, loading, error, filter, onFilterChange, answerDrafts, onAnswerChange, onSave, savingIds }) {
  const visibleQuestions = filter === 'unanswered'
    ? questions.filter((question) => !question.answerText?.trim())
    : questions;

  return (
    <Stack spacing={2}>
      <ToggleButtonGroup
        exclusive
        size="small"
        value={filter}
        onChange={(_, value) => value && onFilterChange(value)}
        aria-label="Filter questions"
      >
        <ToggleButton value="all">All</ToggleButton>
        <ToggleButton value="unanswered">Unanswered</ToggleButton>
      </ToggleButtonGroup>
      {error && <Alert severity="error">{error}</Alert>}
      {loading ? (
        <Stack spacing={1} aria-label="Loading questions">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} variant="rounded" height={150} />
          ))}
        </Stack>
      ) : visibleQuestions.length ? (
        <Stack spacing={2}>
          {visibleQuestions.map((question) => (
            <Paper key={question.id} variant="outlined" sx={{ p: { xs: 2, sm: 2.5 } }}>
              <Stack spacing={1.5}>
                <Box>
                  <Typography variant="subtitle1" fontWeight={650}>{question.productTitle}</Typography>
                  <Typography sx={{ mt: 0.5 }}>{question.questionText}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    Asked by {question.displayName || 'Customer'}
                    {question.createdAt ? ` · ${formatDate(question.createdAt)}` : ''}
                  </Typography>
                </Box>
                <Stack
                  component="form"
                  direction={{ xs: 'column', sm: 'row' }}
                  alignItems={{ sm: 'flex-start' }}
                  spacing={1.5}
                  onSubmit={(event) => {
                    event.preventDefault();
                    onSave(question);
                  }}
                >
                  <TextField
                    fullWidth
                    label="Reply"
                    value={answerDrafts[question.id] ?? question.answerText ?? ''}
                    onChange={(event) => onAnswerChange(question.id, event.target.value)}
                    multiline
                    minRows={2}
                    required
                    inputProps={{ maxLength: 2000 }}
                  />
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={savingIds.has(question.id) || !(answerDrafts[question.id] ?? question.answerText ?? '').trim()}
                    sx={{ minWidth: 135, whiteSpace: 'nowrap' }}
                  >
                    {savingIds.has(question.id) ? 'Saving…' : question.answerText ? 'Update Reply' : 'Send Reply'}
                  </Button>
                </Stack>
              </Stack>
            </Paper>
          ))}
        </Stack>
      ) : error ? null : (
        <Typography color="text.secondary">
          {filter === 'unanswered' ? 'There are no unanswered questions.' : 'There are no product questions yet.'}
        </Typography>
      )}
    </Stack>
  );
}

export default function AdminPage() {
  const [tab, setTab] = useState(0);
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState('');
  const [stockDrafts, setStockDrafts] = useState({});
  const [savingStockIds, setSavingStockIds] = useState(() => new Set());
  const [questions, setQuestions] = useState([]);
  const [questionsLoading, setQuestionsLoading] = useState(true);
  const [questionsError, setQuestionsError] = useState('');
  const [answerDrafts, setAnswerDrafts] = useState({});
  const [savingQuestionIds, setSavingQuestionIds] = useState(() => new Set());
  const [questionFilter, setQuestionFilter] = useState('all');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const notify = (message, severity = 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  useEffect(() => {
    let active = true;
    apiClient.get('/products')
      .then(({ data }) => {
        if (!active) return;
        setProducts(data);
        setStockDrafts(Object.fromEntries(data.map((product) => [product.id, String(product.stockQuantity)])));
      })
      .catch((error) => {
        if (active) setProductsError(requestMessage(error, 'Products could not be loaded. Please try again.'));
      })
      .finally(() => {
        if (active) setProductsLoading(false);
      });

    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    apiClient.get('/admin/questions')
      .then(({ data }) => {
        if (!active) return;
        setQuestions(data);
        setAnswerDrafts(Object.fromEntries(data.map((question) => [question.id, question.answerText || ''])));
      })
      .catch((error) => {
        if (active) setQuestionsError(requestMessage(error, 'Questions could not be loaded. Please try again.'));
      })
      .finally(() => {
        if (active) setQuestionsLoading(false);
      });

    return () => { active = false; };
  }, []);

  const handleProductCreated = (product) => {
    setProducts((current) => [product, ...current.filter((item) => item.id !== product.id)]);
    setStockDrafts((current) => ({ ...current, [product.id]: String(product.stockQuantity) }));
  };

  const handleStockSave = async (product) => {
    const stockText = String(stockDrafts[product.id] ?? product.stockQuantity);
    const stockQuantity = Number(stockText);
    if (!stockText.trim() || !Number.isInteger(stockQuantity) || stockQuantity < 0) {
      notify('Stock quantity must be a whole number of zero or more.', 'error');
      return;
    }

    setSavingStockIds((current) => new Set(current).add(product.id));
    try {
      const response = await apiClient.patch(`/admin/products/${product.id}/stock`, { stockQuantity });
      setProducts((current) => current.map((item) => (item.id === product.id ? response.data : item)));
      setStockDrafts((current) => ({ ...current, [product.id]: String(response.data.stockQuantity) }));
      notify(`Stock updated for ${product.title}.`, 'success');
    } catch (error) {
      notify(requestMessage(error, `Stock could not be updated for ${product.title}.`), 'error');
    } finally {
      setSavingStockIds((current) => {
        const next = new Set(current);
        next.delete(product.id);
        return next;
      });
    }
  };

  const handleAnswerSave = async (question) => {
    const answerText = (answerDrafts[question.id] ?? question.answerText ?? '').trim();
    if (!answerText) {
      notify('Enter a reply before saving.', 'error');
      return;
    }

    setSavingQuestionIds((current) => new Set(current).add(question.id));
    try {
      const response = await apiClient.patch(`/admin/questions/${question.id}/answer`, { answerText });
      setQuestions((current) => current.map((item) => (item.id === question.id ? response.data : item)));
      setAnswerDrafts((current) => ({ ...current, [question.id]: response.data.answerText }));
      notify('Reply saved successfully.', 'success');
    } catch (error) {
      notify(requestMessage(error, 'Reply could not be saved. Please try again.'), 'error');
    } finally {
      setSavingQuestionIds((current) => {
        const next = new Set(current);
        next.delete(question.id);
        return next;
      });
    }
  };

  return (
    <Container maxWidth="xl" sx={{ py: { xs: 4, md: 6 } }}>
      <Typography variant="h4" component="h1" fontWeight={750} sx={{ mb: 3 }}>Admin</Typography>
      <Tabs
        value={tab}
        onChange={(_, value) => setTab(value)}
        aria-label="Admin tools"
        sx={{ mb: 3, borderBottom: '1px solid', borderColor: 'divider' }}
      >
        <Tab label="Add Product" />
        <Tab label="Modify Stock" />
        <Tab label="Respond to Questions" />
      </Tabs>
      <Box role="tabpanel">
        {tab === 0 && <AddProductForm onCreated={handleProductCreated} notify={notify} />}
        {tab === 1 && (
          <StockTable
            products={products}
            loading={productsLoading}
            error={productsError}
            stockDrafts={stockDrafts}
            onStockChange={(id, value) => setStockDrafts((current) => ({ ...current, [id]: value }))}
            onSave={handleStockSave}
            savingIds={savingStockIds}
          />
        )}
        {tab === 2 && (
          <QuestionList
            questions={questions}
            loading={questionsLoading}
            error={questionsError}
            filter={questionFilter}
            onFilterChange={setQuestionFilter}
            answerDrafts={answerDrafts}
            onAnswerChange={(id, value) => setAnswerDrafts((current) => ({ ...current, [id]: value }))}
            onSave={handleAnswerSave}
            savingIds={savingQuestionIds}
          />
        )}
      </Box>
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4500}
        onClose={() => setSnackbar((current) => ({ ...current, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbar((current) => ({ ...current, open: false }))}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
}
