const express = require('express');
const dotenv = require('dotenv');

// Загружаем переменные окружения
dotenv.config();

// Импортируем приложение
const app = require('./src/app');

const PORT = process.env.PORT || 3000;

// Запускаем сервер
app.listen(PORT, () => {
  console.log(`🚀 Сервер запущен на порту ${PORT}`);
  console.log(`📚 API доступен: http://localhost:${PORT}`);
});