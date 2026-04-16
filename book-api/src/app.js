const express = require('express');
const authRoutes = require('./routes/auth');
const bookRoutes = require('./routes/books');
const reviewRoutes = require('./routes/reviews');
const adminRoutes = require('./routes/admin');

const app = express();

// Middleware для парсинга JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Простой маршрут для проверки работы API
app.get('/', (req, res) => {
  res.json({ 
    message: 'Book API работает!',
    endpoints: {
      auth: '/api/auth',
      books: '/api/books',
      admin: '/api/admin'
    }
  });
});

// Маршруты
app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/books', reviewRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/admin', adminRoutes);

// Обработка ошибок 404
app.use((req, res) => {
  res.status(404).json({ message: 'Маршрут не найден' });
});

// Глобальный обработчик ошибок
app.use((err, req, res, next) => {
  console.error('❌ Ошибка:', err.stack);
  res.status(500).json({ message: 'Внутренняя ошибка сервера', error: err.message });
});

module.exports = app;